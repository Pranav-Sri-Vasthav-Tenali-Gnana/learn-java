export default {
'distributed-fundamentals': [
  ['m', 'Which outcome does a remote call have that a local call does not?', ['Unknown: no answer arrives', 'An exception', 'A null result', 'A wrong type'], 0, 'The work may or may not have been done; the caller cannot tell.'],
  ['m', 'What is meant by “partial failure”?', ['One part of the system fails while the others go on', 'A method that throws sometimes', 'A test that fails in one of ten runs', 'A transaction that is rolled back'], 0, 'In one process everything stops together; in a distributed system it does not.'],
  ['m', 'Which of these is one of the eight fallacies?', ['Latency is zero', 'Memory is infinite', 'Threads are free', 'Disks never fail'], 0, 'The fallacies are about networks: reliable, zero latency, infinite bandwidth, secure and so on.'],
  ['m', 'A loop makes 200 remote calls of 0.5 ms each, one after another. How long does it take?', ['0.5 ms', '10 ms', '100 ms', '2 s'], 2, '200 × 0.5 ms; one call for all ids would take about one round trip.'],
  ['m', 'What does the P in CAP stand for?', ['Performance', 'Persistence', 'Priority', 'Partition tolerance'], 3, 'The system goes on although messages between nodes are lost.'],
  ['m', 'What does C mean in CAP?', ['Linearizability: reads see the latest completed write', 'Constraints of the database hold', 'All nodes have the same configuration', 'Commits are durable'], 0, 'The C of ACID is something else: valid data according to the constraints.'],
  ['m', 'A cut-off replica returns 503 instead of possibly old data. What has it chosen?', ['Availability', 'Latency', 'Consistency', 'Durability'], 2, 'CP behaviour: better no answer than a wrong one.'],
  ['m', 'What does PACELC add to CAP?', ['A third kind of failure', 'A proof that partitions are rare', 'Rules for encryption', 'The choice between latency and consistency when there is no partition'], 3, 'Else: L or C. Waiting for copies costs time with every write.'],
  ['m', 'N = 3. Which setting always lets a read find the latest confirmed write?', ['W = 1, R = 1', 'W = 1, R = 2', 'W = 2, R = 1', 'W = 2, R = 2'], 3, 'Only 2 + 2 is greater than 3, so both groups share a node.'],
  ['m', 'What is the disadvantage of W = N?', ['Reads may be stale', 'One dead node stops all writes', 'Reads must ask all nodes', 'Versions are no longer needed'], 1, 'Every node must confirm, so each one is a single point of failure for writes.'],
  ['m', 'How many failures do 5 nodes survive with majority voting?', ['1', '2', '3', '4'], 1, 'The majority is 3, so two may be missing.'],
  ['m', 'Why does a fourth node bring nothing for fault tolerance?', ['Four is not a prime number', 'The majority rises to 3, so still only one may fail', 'The leader has too much work', 'Raft allows only odd numbers'], 1, 'Even numbers are allowed but cost a node without surviving more.'],
  ['m', 'Which clock do you use to measure a duration?', ['System.nanoTime()', 'Instant.now()', 'System.currentTimeMillis()', 'LocalDateTime.now()'], 0, 'It is monotonic. The others follow the wall clock, which can be set.'],
  ['m', 'What is wrong with “last write wins” by wall clock?', ['It needs too much memory', 'It is too slow', 'With clocks that differ, the newer write can be thrown away', 'It does not work with NTP'], 2, 'The machine with the fast clock wins, whatever really came later.'],
  ['m', 'What does a node do with its Lamport counter when a message arrives?', ['Nothing', 'Sets it to the received value', 'Adds the received value', 'max(own, received) + 1'], 3, 'So the receipt always has a higher number than the sending.'],
  ['m', 'Two vector clocks: A = [3, 1], B = [2, 2]. What follows?', ['A happened before B', 'B happened before A', 'They are concurrent', 'One of them is invalid'], 2, 'Each is larger in one place, so neither knows the other.'],
  ['m', 'What does a fencing token protect against?', ['Password theft', 'A former lock holder that writes after its lock has expired', 'Too many requests', 'Lost messages'], 1, 'The storage rejects tokens smaller than the highest one seen.'],
  ['m', 'Where must the fencing token be checked?', ['In the client before writing', 'In the lock service', 'In the storage that is written to', 'In the load balancer'], 2, 'A client can pause right after its own check.'],
  ['m', 'What happens to participants of 2PC if the coordinator dies after “prepare”?', ['They commit', 'They roll back at once', 'They stay in doubt and keep their locks', 'They elect a new one automatically'], 2, 'Whoever has voted yes may not decide alone any more.'],
  ['m', 'Three instances of a service must not sell a seat twice. What is the simplest safe solution?', ['synchronized', 'A ReentrantLock in a @Bean', 'A longer timeout', 'A conditional UPDATE or a unique index'], 3, 'The common database already decides who is first; JVM locks are only valid within one JVM.'],
  ['o', `int n = 5;
int majority = n / 2 + 1;
System.out.println(majority + " " + (n - majority));`, ['2 3', '3 2', '3 3', '2 2'], 1, 'Integer division: 5 / 2 is 2, plus 1 gives 3, so 2 may fail.'],
  ['o', `Map<String, Integer> done = new HashMap<>();
int[] balance = {100};
for (int attempt = 0; attempt < 3; attempt++)
    done.computeIfAbsent("key-1", k -> { balance[0] -= 30; return balance[0]; });
System.out.println(balance[0] + " " + done.get("key-1"));`, ['10 10', '70 10', '70 70', '10 70'], 2, 'The booking runs only for the first attempt; the repeats find the stored answer.'],
  ['o', `int[] balance = {100};
for (int attempt = 0; attempt < 3; attempt++) {
    String key = "key-" + attempt;
    Set<String> done = new HashSet<>();
    if (done.add(key)) balance[0] -= 30;
}
System.out.println(balance[0]);`, ['70', '100', '40', '10'], 3, 'A new key per attempt (and a new memory) protects against nothing: three bookings.'],
  ['o', `int counter = 4;
int received = 9;
counter = Math.max(counter, received) + 1;
counter++;
System.out.println(counter);`, ['11', '10', '6', '14'], 0, 'The receipt makes it 10, the next own event 11.'],
  ['o', `import java.util.*;
public class Main {
    static String compare(int[] a, int[] b) {
        boolean less = false, more = false;
        for (int i = 0; i < a.length; i++) { less |= a[i] < b[i]; more |= a[i] > b[i]; }
        return less && more ? "concurrent" : less ? "before" : more ? "after" : "equal";
    }
    public static void main(String[] args) {
        System.out.println(compare(new int[]{2, 0}, new int[]{2, 1}) + " " + compare(new int[]{3, 0}, new int[]{2, 1}));
    }
}`, ['before after', 'after concurrent', 'before concurrent', 'concurrent before'], 2, '[2,0] is contained in [2,1]; [3,0] and [2,1] are each larger in one place.'],
  ['o', `long highest = 0;
StringBuilder log = new StringBuilder();
for (long token : new long[]{33, 34, 33, 35}) {
    if (token < highest) { log.append("x"); continue; }
    highest = token;
    log.append("o");
}
System.out.println(log + " " + highest);`, ['ooxo 35', 'oooo 35', 'ooxx 34', 'oxxo 35'], 0, 'The second 33 comes from the old holder and is rejected.'],
  ['o', `Map<String, long[]> replicas = new TreeMap<>();
replicas.put("A", new long[]{2, 70});
replicas.put("B", new long[]{2, 70});
replicas.put("C", new long[]{1, 100});
long[] best = {0, 0};
for (String node : List.of("C", "B"))
    if (replicas.get(node)[0] > best[0]) best = replicas.get(node);
System.out.println(best[1]);`, ['100', '70', '170', '0'], 1, 'The read quorum {C, B} contains one node with version 2; the highest version wins.'],
  ['o', `double one = 0.99;
double all = Math.pow(one, 5);
double any = 1 - Math.pow(1 - one, 2);
System.out.println(Math.round(all * 100) + " " + Math.round(any * 10000));`, ['99 9900', '95 9801', '94 9999', '95 9999'], 3, 'Five needed in series: 0.951. Two that can replace each other: 0.9999.'],
  ['o', `long[][] writes = {{120, 1}, {80, 2}};
long[] kept = {0, 0};
for (long[] w : writes) if (w[0] > kept[0]) kept = w;
System.out.println(kept[1]);`, ['1', '2', '0', '3'], 0, 'Write 2 came later, but from a machine whose clock is slow: last write wins keeps write 1.'],
  ['o', `Deque<String> replies = new ArrayDeque<>(List.of("timeout", "timeout", "ok"));
int calls = 0;
String r;
do { r = replies.poll(); calls++; } while (r.equals("timeout") && calls < 2);
System.out.println(r + " " + calls);`, ['ok 3', 'timeout 2', 'timeout 3', 'ok 2'], 1, 'The limit of two attempts is reached before the third call would have succeeded.'],
  ['o', `import java.util.*;
public class Main {
    record Event(int lamport, String node) {}
    public static void main(String[] args) {
        var events = new ArrayList<>(List.of(new Event(2, "B"), new Event(1, "C"), new Event(2, "A")));
        events.sort(Comparator.comparingInt(Event::lamport).thenComparing(Event::node));
        StringBuilder sb = new StringBuilder();
        for (Event e : events) sb.append(e.node());
        System.out.println(sb);
    }
}`, ['BCA', 'ABC', 'CBA', 'CAB'], 3, 'Number first, node name as the tie-breaker: a total order that all nodes compute alike.'],
  ['o', `int n = 3, overlapAlways = 0;
for (int w = 1; w <= n; w++)
    for (int r = 1; r <= n; r++)
        if (w + r > n) overlapAlways++;
System.out.println(overlapAlways);`, ['3', '6', '9', '4'], 1, '(1,3), (2,2), (2,3), (3,1), (3,2), (3,3).'],
  ['t', 'Why is a remote call fundamentally different from a local one?', 'A local call returns or throws, and caller and callee fail together. A remote call can also stay without an answer, and then the caller does not know whether the request was lost, the work was done and the answer lost, or the other side is only slow. It is also slower by five to eight orders of magnitude, and its arguments have to be serialised.\nTherefore each remote call needs a timeout, a decision about what to do with “unknown”, and an operation that can be repeated safely. An interface that hides the network (such as early remote objects) leads to code with too many small calls and without error handling.'],
  ['t', 'Explain CAP to a colleague who says “we picked CA”.', 'CAP says that a system which replicates data cannot be both linearizable and fully available while the network between its nodes is cut. Partitions are not a feature that one can leave out: cables, switches and long GC pauses cause them. So “CA” only describes a system without distribution, such as a single database, or one which has not thought about the case.\nThe useful question is what each operation does during a partition. A transfer should fail (consistency), a product page should show data from the replica (availability). Outside partitions one can have both, at the price of latency, which is the point PACELC adds.'],
  ['t', 'What does idempotency mean, and how do you implement it for a payment endpoint?', 'An operation is idempotent if carrying it out several times has the same effect as once. Setting a value is by nature, adding is not. For a payment the client creates a key per business operation, for example a UUID stored with the order, and sends the same one with every retry.\nThe server inserts the key into a table with a unique index **in the same transaction** as the booking. If the insertion fails, the operation has already been done, and the stored answer is returned. The same key with other content should be rejected. Keys are kept as long as retries can arrive, usually at least a day.'],
  ['t', 'What are session guarantees, and how would you provide “read your writes” with replicas?', 'Session guarantees lie between linearizable and eventual: they hold for one user, not for everybody. Read your writes means that after my change I never see the old state; monotonic reads means that time does not run backwards for me on reloading.\nOne way is to send reads of a user to the leader for some seconds after a write. More precise is a version: the write returns the log position, the client sends it with the next read, and a replica answers only when it has got that far, otherwise it waits briefly or passes the request to the leader. Binding a user to one replica gives monotonic reads, as long as this replica lives.'],
  ['t', 'Why must one not order events of several machines by their time stamps?', 'Each machine has its own clock, and they differ by milliseconds, after a failure of NTP by much more; corrections can even make a clock jump back. So an event with a smaller stamp may have happened later. With “last write wins” this silently deletes data, and log files show an answer before its question.\nAlternatives are a single place that gives numbers (the log of a leader, a sequence in the database, an offset in a Kafka partition), Lamport counters for an order that respects causes, or version vectors when conflicts have to be recognised. The time stamp stays useful for people and for coarse ranges.'],
  ['t', 'Compare Lamport clocks and vector clocks.', 'Both count events instead of measuring time. A Lamport clock is one number per node; a message carries it, and the receiver continues with the maximum plus one. If a could have influenced b, then L(a) < L(b). The converse is not valid, so one cannot see from two numbers whether the events were independent.\nA vector clock has one counter per node and merges by taking the maximum in each place. If one vector is larger or equal everywhere, its event knows the other; if not, both are concurrent. This finds true conflicts, but the size grows with the number of writers. Lamport is enough for a common order, vectors for detecting conflicts.'],
  ['t', 'How does Raft make sure that there are not two leaders who both commit?', 'Time is divided into numbered terms. A candidate needs the votes of a majority, and each node votes only once per term, so at most one leader per term can exist. An old leader that wakes up may still believe in its role, but its messages carry an old term and are rejected by all who have seen the newer one.\nIt also cannot commit anything: for this it needs a majority, and that has moved on. In addition, voters refuse candidates whose log is less up to date than their own, so the new leader has all committed entries. The basis for everything is that two majorities always share a node.'],
  ['t', 'What is a fencing token, and why is a lock with an expiry not sufficient without one?', 'A lock service gives the lock for a limited time so that a crashed holder does not block it for ever. But a holder can also just pause, through garbage collection or a slow network, and continue after the expiry, while another already holds the lock. Then two write at the same time, and no check in the client prevents it, since the pause may come after the check.\nWith each grant the lock service gives a growing number. The holder sends it with every write, and the storage remembers the highest and rejects smaller ones. So the protected resource itself must take part, for example with `WHERE token <= ?` in the update.'],
  ['t', 'Why are two-phase commits avoided between microservices?', 'In 2PC all participants first prepare and hold their locks until the coordinator announces the result. If it fails in between, they are in doubt and may neither commit nor roll back; rows stay locked. Each participant must be reachable for any commit, so the availabilities multiply, and the additional round trips and disk writes lengthen the time during which locks are held.\nBesides, many building blocks do not support XA: HTTP services, Kafka, most NoSQL stores. The alternative is a local transaction in each service, events through an outbox, and a saga with compensations. One gives up isolation: intermediate states become visible and must have a name, such as “pending”.'],
  ['t', 'Which consistency would you choose for the parts of a web shop, and why?', 'The product catalogue and ratings may come from a cache or replica, eventual consistency is fine: a price that is some seconds old hurts nobody if the order checks it again. The basket should be available at any time, conflicts can be merged by taking the union. The customer should see their own orders at once: read your writes.\nStock and payment need one deciding place: a conditional update in the database of the service, better an error than a double sale of the last piece. Between order and payment a short-lived “pending” is acceptable. So the choice is made per operation, by the cost of a wrong answer against the cost of none.'],
  ['c', 'Idempotent receiver', 'Write `class Inbox` with constructor `Inbox(int capacity)` and `<T> T handle(String key, String body, java.util.function.Supplier<T> work)`. The first call with a key runs `work` and remembers its result; repeats with the same key **and** body return the remembered result without running it (also if it is `null`). The same key with another body throws `IllegalArgumentException`. If `work` throws, nothing is remembered and the exception goes on. At most `capacity` keys are kept; the one **inserted** first is forgotten first.', `class Inbox {
    Inbox(int capacity) { }
    <T> T handle(String key, String body, java.util.function.Supplier<T> work) { return work.get(); }
}`, `Inbox in = new Inbox(2);
int[] runs = {0};
checkEq("r1", in.handle("k1", "a", () -> "r" + ++runs[0]), "first call works");
checkEq("r1", in.handle("k1", "a", () -> "r" + ++runs[0]), "repeat gets the same answer");
checkEq(1, runs[0], "work ran once");
try { in.handle("k1", "other", () -> "x"); check(false, "other body must be refused"); } catch (IllegalArgumentException e) { check(true, "refused"); }
try { in.handle("k2", "b", () -> { throw new IllegalStateException("db"); }); check(false, "must throw"); } catch (IllegalStateException e) { checkEq("db", e.getMessage(), "original exception"); }
checkEq("ok", in.handle("k2", "b", () -> "ok"), "a failure is not remembered");
checkEq("r1", in.handle("k1", "a", () -> "new"), "still there (and reading does not refresh it)");
in.handle("k3", "c", () -> { runs[0]++; return null; });
in.handle("k3", "c", () -> { runs[0]++; return null; });
checkEq(2, runs[0], "a null result is remembered too");
checkEq("again", in.handle("k1", "a", () -> "again"), "k1 was the oldest and is forgotten");`, `class Inbox {
    private record Done(String body, Object result) {}
    private final int capacity;
    private final java.util.LinkedHashMap<String, Done> done = new java.util.LinkedHashMap<>();
    Inbox(int capacity) { this.capacity = capacity; }
    @SuppressWarnings("unchecked")
    synchronized <T> T handle(String key, String body, java.util.function.Supplier<T> work) {
        Done d = done.get(key);
        if (d != null) {
            if (!d.body().equals(body)) throw new IllegalArgumentException("key used with another body: " + key);
            return (T) d.result();
        }
        T result = work.get();
        done.put(key, new Done(body, result));
        if (done.size() > capacity) done.remove(done.keySet().iterator().next());
        return result;
    }
}`],
  ['c', 'Vector clock', 'Write an immutable `class VClock` with a constructor without arguments, `VClock tick(String node)`, `VClock merge(VClock other)` (maximum per node, no tick), `int get(String node)` (0 if unknown) and `String compare(VClock other)`: `"EQUAL"`, `"BEFORE"` (this is known to the other), `"AFTER"` or `"CONCURRENT"`.', `class VClock {
    VClock tick(String node) { return this; }
    VClock merge(VClock other) { return other; }
    int get(String node) { return 0; }
    String compare(VClock other) { return "EQUAL"; }
}`, `VClock zero = new VClock();
VClock a1 = zero.tick("A"), a2 = a1.tick("A");
checkEq(0, zero.get("A"), "immutable");
checkEq(2, a2.get("A"), "two ticks");
checkEq("BEFORE", a1.compare(a2), "a1 before a2");
checkEq("AFTER", a2.compare(a1), "a2 after a1");
VClock b = zero.tick("B").merge(a1).tick("B");
checkEq(2, b.get("B"), "B ticks");
checkEq(1, b.get("A"), "B knows a1");
checkEq("BEFORE", a1.compare(b), "a1 before b");
checkEq("CONCURRENT", a2.compare(b), "a2 and b are independent");
checkEq("CONCURRENT", b.compare(a2), "and vice versa");
VClock m = a2.merge(b);
checkEq("AFTER", m.compare(a2), "merged knows a2");
checkEq("AFTER", m.compare(b), "merged knows b");
checkEq("EQUAL", m.compare(b.merge(a2)), "merge is commutative");
checkEq("BEFORE", zero.compare(b), "zero before everything");`, `class VClock {
    private final java.util.Map<String, Integer> counts;
    VClock() { this(java.util.Map.of()); }
    private VClock(java.util.Map<String, Integer> counts) { this.counts = counts; }
    VClock tick(String node) {
        var c = new java.util.HashMap<>(counts);
        c.merge(node, 1, Integer::sum);
        return new VClock(c);
    }
    VClock merge(VClock other) {
        var c = new java.util.HashMap<>(counts);
        other.counts.forEach((k, v) -> c.merge(k, v, Math::max));
        return new VClock(c);
    }
    int get(String node) { return counts.getOrDefault(node, 0); }
    private boolean covers(VClock o) { return o.counts.entrySet().stream().allMatch(e -> get(e.getKey()) >= e.getValue()); }
    String compare(VClock other) {
        boolean ge = covers(other), le = other.covers(this);
        return ge && le ? "EQUAL" : le ? "BEFORE" : ge ? "AFTER" : "CONCURRENT";
    }
}`],
  ['c', 'Quorum register with read repair', 'Write `class Register` with constructor `Register(int nodes, int w, int r)`, `void down(int node)`, `void up(int node)`, `void write(String value)`, `String read()` and `String at(int node)` (local copy, `null` at the beginning). `write` takes the highest version **ever given** plus 1 and stores the value on **all** living nodes; with fewer than `w` living nodes it throws `IllegalStateException` and stores nothing. `read` asks the first `r` living nodes by number (too few: `IllegalStateException`), returns the value with the highest version, and writes it to those asked nodes that were behind (read repair). A node that is down keeps its old copy.', `class Register {
    private String value;
    Register(int nodes, int w, int r) { }
    void down(int node) { }
    void up(int node) { }
    void write(String value) { this.value = value; }
    String read() { return value; }
    String at(int node) { return value; }
}`, `Register x = new Register(3, 2, 2);
checkEq(null, x.read(), "empty");
x.write("v1");
checkEq("v1", x.at(2), "all living nodes get it");
x.down(0);
x.write("v2");
checkEq("v1", x.at(0), "node 0 was down");
x.up(0); x.down(2);
checkEq("v2", x.read(), "nodes 0 and 1 overlap with the write");
checkEq("v2", x.at(0), "read repair");
x.down(1);
try { x.write("v3"); check(false, "only one node lives"); } catch (IllegalStateException e) { check(true, "refused"); }
checkEq("v2", x.at(0), "nothing stored by a refused write");
try { x.read(); check(false, "read needs two"); } catch (IllegalStateException e) { check(true, "refused"); }
Register weak = new Register(3, 1, 1);
weak.write("a");
weak.down(0); weak.write("b"); weak.up(0);
checkEq("a", weak.read(), "W + R <= N: a stale read is possible");
weak.write("c");
checkEq("c", weak.read(), "a new write reaches node 0");`, `class Register {
    private final int w, r;
    private final String[] values; private final long[] versions; private final boolean[] dead;
    private long last;
    Register(int nodes, int w, int r) { this.w = w; this.r = r; values = new String[nodes]; versions = new long[nodes]; dead = new boolean[nodes]; }
    void down(int node) { dead[node] = true; }
    void up(int node) { dead[node] = false; }
    private java.util.List<Integer> living() {
        java.util.List<Integer> l = new java.util.ArrayList<>();
        for (int i = 0; i < dead.length; i++) if (!dead[i]) l.add(i);
        return l;
    }
    void write(String value) {
        var l = living();
        if (l.size() < w) throw new IllegalStateException("only " + l.size() + " nodes");
        last++;
        for (int i : l) { values[i] = value; versions[i] = last; }
    }
    String read() {
        var l = living();
        if (l.size() < r) throw new IllegalStateException("only " + l.size() + " nodes");
        var asked = l.subList(0, r);
        int best = asked.get(0);
        for (int i : asked) if (versions[i] > versions[best]) best = i;
        for (int i : asked) if (versions[i] < versions[best]) { values[i] = values[best]; versions[i] = versions[best]; }
        return values[best];
    }
    String at(int node) { return values[node]; }
}`],
],

'monolith-to-microservices': [
  ['m', 'What does a monolith offer without additional work?', ['One local transaction over several functions', 'Separate releases of its parts', 'Different languages per function', 'Isolation of memory leaks'], 0, 'All parts share one process and one database connection.'],
  ['m', 'Can a monolith be scaled horizontally?', ['No, only microservices can', 'Only with Kubernetes', 'Yes, several copies behind a load balancer if it keeps no state', 'Only up to two copies'], 2, 'What you cannot do is scale a single part of it.'],
  ['m', 'What is the usual cause of pain in an old monolith?', ['Missing boundaries between its parts', 'Java itself', 'The relational database', 'The single process'], 0, 'Everything calls everything; a network in between does not change this.'],
  ['m', 'How is a modular monolith cut?', ['By layer: controllers, services, repositories', 'By developer', 'By business function', 'By file size'], 2, 'Then a change to one function stays in one module.'],
  ['m', 'What is a module for Spring Modulith by default?', ['Each class with @Service', 'Each Maven module', 'Each JAR', 'Each direct sub-package of the application’s package'], 3, 'Its base package is the interface, deeper packages are internal.'],
  ['m', 'Which two things does `ApplicationModules.verify()` complain about?', ['Slow tests and long methods', 'Missing Javadoc and unused imports', 'Open transactions and N+1 queries', 'Use of internal types of another module, and cycles'], 3, 'It also checks allowedDependencies if they are declared.'],
  ['m', 'How do you expose an additional package of a module in Spring Modulith?', ['@NamedInterface', '@Primary', '@Public', '@Export'], 0, 'It stands on the package (package-info.java) or on types.'],
  ['m', 'Which property makes a service a microservice?', ['Fewer than 1 000 lines', 'It runs in Docker', 'It is written with Spring Boot', 'It can be released without others'], 3, 'Together with one business task and own data.'],
  ['m', 'Another team wants to read your service’s tables for a report. What do you offer?', ['A read-only database user', 'An API or events from which they build their own copy', 'A dump of the password', 'A shared entity library'], 1, 'Direct access makes your schema a public contract.'],
  ['m', 'Ten services with 99.9 % each are all needed for one request. What is the total?', ['99.9 %', 'About 99.0 %', '99.99 %', 'About 90 %'], 1, '0.999 to the power of 10.'],
  ['m', 'Each call is slow in 1 % of cases, a page needs 10 calls. How many pages are slow?', ['1 %', '0.1 %', 'About 10 %', '100 %'], 2, '1 − 0.99^10 = 9.6 %; parallel calls do not change this.'],
  ['m', 'Which is a good reason for a separate service?', ['The code is untidy', 'It handles card data and falls under PCI DSS', 'The team would like to learn Go', 'The class has 500 lines'], 1, 'The smaller the part under strict rules, the smaller the audit.'],
  ['m', 'What is a distributed monolith?', ['A monolith with several copies', 'A monolith in the cloud', 'Services which can only be changed and released together', 'A monolith with a message broker'], 2, 'All costs of distribution, none of the benefits.'],
  ['m', 'Why are pure entity services (`address-service`) usually a bad cut?', ['Every business process needs several of them synchronously', 'Entities cannot be sent as JSON', 'They need too little memory', 'JPA forbids it'], 0, 'The logic sits elsewhere, and each step is a network call.'],
  ['m', 'What should be sent as an event rather than asked by a call?', ['The price for a basket that is being displayed', 'Whether a password is correct', 'The current stock before a reservation', 'The news that an order was placed'], 3, 'The sender needs no answer and need not know the listeners.'],
  ['m', 'What happens in the strangler fig pattern?', ['The old system is switched off, then the new one is written', 'A proxy redirects function after function to new code', 'All tables are copied in one night', 'The monolith is run in a container'], 1, 'With a way back at every step.'],
  ['m', 'What is “branch by abstraction”?', ['A Git branch per service', 'An abstract class for all entities', 'An interface with old and new implementation, chosen by a flag', 'A test technique'], 2, 'Both live on the main branch until the old one is deleted.'],
  ['m', 'What is the most dangerous way to keep two databases in step during a migration?', ['Change data capture', 'An outbox', 'Events with an idempotent receiver', 'Writing to both from the same method'], 3, 'Without a common transaction, one write will fail some day.'],
  ['m', 'Two services change together with nearly every feature. What is the best repair?', ['Merge them', 'A shared library', 'A longer release meeting', 'A faster network'], 0, 'They are one thing by business logic.'],
  ['m', 'What must exist before the first microservice goes live?', ['A service mesh', 'Automatic deployment, central logs, tracing and monitoring', 'Event sourcing', 'At least ten teams'], 1, 'Without them each error becomes a search in several places.'],
  ['o', `double a = 1;
for (int i = 0; i < 5; i++) a *= 0.9;
System.out.println(Math.round(a * 100));`, ['90', '59', '45', '50'], 1, '0.9^5 = 0.59: five parts in a row are much worse than one.'],
  ['o', `Map<String, Set<String>> uses = new TreeMap<>();
uses.put("order", Set.of("stock"));
uses.put("stock", Set.of("order"));
uses.put("payment", Set.of("order"));
for (String m : uses.keySet())
    for (String t : uses.get(m))
        if (uses.getOrDefault(t, Set.of()).contains(m)) System.out.print(m + "-" + t + " ");`, ['order-stock ', 'payment-order ', 'order-stock stock-order ', 'stock-order payment-order '], 2, 'The cycle is found from both sides; payment only uses order.'],
  ['o', `String from = "shop.order.Orders", to = "shop.stock.internal.Shelf";
String base = "shop.";
String mFrom = from.substring(base.length()).split("\\\\.")[0];
String[] parts = to.substring(base.length()).split("\\\\.");
boolean internal = parts.length > 2;
System.out.println(!mFrom.equals(parts[0]) && internal);`, ['true', 'false', 'stock', 'It throws an exception'], 0, 'Other module and a deeper package: a violation of the boundary.'],
  ['o', `int percent = 30, fresh = 0;
for (int user = 0; user < 1000; user++)
    if (user % 100 < percent) fresh++;
System.out.println(fresh);`, ['30', '700', '1000', '300'], 3, 'A stable share by user number: the same users always see the new version.'],
  ['o', `import java.util.*;
public class Main {
    interface Stock { int free(String sku); }
    public static void main(String[] args) {
        Stock old = s -> 5;
        Stock fresh = s -> { throw new IllegalStateException("down"); };
        Stock safe = s -> { try { return fresh.free(s); } catch (RuntimeException e) { return old.free(s); } };
        System.out.println(safe.free("lamp"));
    }
}`, ['down', '0', '5', 'It throws an exception'], 2, 'The caller knows only the interface; the fallback stays inside.'],
  ['o', `List<String> db1 = new ArrayList<>(), db2 = new ArrayList<>();
for (String id : List.of("a", "b", "c")) {
    try {
        db1.add(id);
        if (id.equals("b")) throw new IllegalStateException("network");
        db2.add(id);
    } catch (IllegalStateException e) { /* logged */ }
}
System.out.println(db1.size() + " " + db2);`, ['3 [a, c]', '2 [a, c]', '3 [a, b, c]', '2 [a]'], 0, 'The dual write: the first database has b, the second will never get it.'],
  ['o', `int[] callMs = {20, 30, 200};
int sum = 0, max = 0;
for (int c : callMs) { sum += c; max = Math.max(max, c); }
System.out.println(sum + " " + max);`, ['200 250', '250 200', '250 30', '83 200'], 1, 'One after another: the sum. In parallel: the slowest call decides.'],
  ['o', `Map<String, Integer> release = new TreeMap<>();
String[][] features = {{"order", "customer"}, {"order", "customer"}, {"stock"}, {"order", "customer", "stock"}};
for (String[] f : features)
    if (f.length > 1) release.merge(f[0] + "+" + f[1], 1, Integer::sum);
System.out.println(release);`, ['{customer+order=3}', '{order+customer=2}', '{order+customer=3, order+stock=1}', '{order+customer=3}'], 3, 'Three of four features change both: order and customer belong together.'],
  ['o', `import java.util.*;
import java.util.function.*;
public class Main {
    record OrderPlaced(int id) {}
    public static void main(String[] args) {
        List<Consumer<OrderPlaced>> listeners = new ArrayList<>();
        StringBuilder log = new StringBuilder();
        listeners.add(e -> log.append("stock").append(e.id()).append(' '));
        listeners.add(e -> log.append("mail").append(e.id()).append(' '));
        listeners.forEach(l -> l.accept(new OrderPlaced(7)));
        System.out.println(log.toString().trim());
    }
}`, ['stock7', 'mail7 stock7', 'stock7 mail7', '7 7'], 2, 'The sender does not know its listeners; a new one needs no change there.'],
  ['o', `long minutes = 30L * 24 * 60;
System.out.println(minutes / 1000 + " " + minutes / 100);`, ['43 432', '43 4320', '4 43', '432 43'], 0, '0.1 % of a month is 43 minutes, 1 % is 432 minutes.'],
  ['o', `Map<String, Integer> oldTable = Map.of("lamp", 4, "sofa", 2), newTable = Map.of("lamp", 4, "sofa", 3);
List<String> diff = new ArrayList<>();
for (String k : new TreeSet<>(oldTable.keySet()))
    if (!oldTable.get(k).equals(newTable.get(k))) diff.add(k);
System.out.println(diff);`, ['[lamp]', '[sofa]', '[]', '[lamp, sofa]'], 1, 'Comparing before switching shows the difference while the old side still counts.'],
  ['o', `Map<String, String> routes = new LinkedHashMap<>();
routes.put("/stock", "new");
routes.put("/", "monolith");
StringBuilder sb = new StringBuilder();
for (String path : List.of("/stock/7", "/orders/1", "/stocktaking"))
    for (var r : routes.entrySet())
        if (path.startsWith(r.getKey())) { sb.append(r.getValue()).append(' '); break; }
System.out.println(sb.toString().trim());`, ['new monolith monolith', 'monolith monolith monolith', 'new new new', 'new monolith new'], 3, 'A bare prefix also catches /stocktaking: a typical mistake in a strangler proxy.'],
  ['t', 'Monolith or microservices for a new product? Justify.', 'For a new product with one team I would take a modular monolith. The domain is still being understood, so the boundaries will move, and within one process that costs minutes. A local transaction, refactoring by the IDE and one stack trace make a small team fast, and copies behind a load balancer cover the load for a long time.\nI would cut by business function, keep the tables of the modules separate, and check the boundaries in the build with Spring Modulith or ArchUnit. A part becomes a service when a force can be named: a second team, very different load, special rules. Then the extraction is prepared, since the wall already exists.'],
  ['t', 'What is a modular monolith, and how do you prevent its boundaries from eroding?', 'It is one deployable application whose code is divided by business functions. Each module has a small public interface and hides the rest; others use only the interface or react to its events. Each table belongs to one module, and there are no joins or foreign keys across the border.\nErosion is prevented by a check in the build: package-private classes, separate Maven modules, module-info, ArchUnit rules or `ApplicationModules.verify()`. The last finds access to internals and cycles between modules. Reviews alone are not enough, since under time pressure someone always takes the short way, and nobody sees it in the diff.'],
  ['t', 'How do you recognise a distributed monolith, and what do you do about it?', 'Signs are releases in a fixed order, features that nearly always change several services, a shared database or a library with common entities, and requests that run through many services synchronously. If one is down, nothing works, so the advantages are missing while latency, failure and operation cost are fully there.\nFirst look at the history: which services change together? Those are merged, or the border is moved so that one ability lies in one service. Shared tables get one owner, others receive events. Shared entity libraries are replaced by each side’s own DTOs, and chains of calls by local copies.'],
  ['t', 'Why should each service have its own database, and what does this cost?', 'If two services share tables, every change to the schema is a change for both, and locks and slow queries of one hit the other. The independence of the release, the actual reason for services, is gone. With its own schema, a service may change its model freely as long as its API stays the same.\nThe costs are real: no join across services, no common transaction, no foreign key. One needs API composition or local copies fed by events, and accepts that they lag behind. Processes over several services need a saga. Where strict consistency between two parts is essential, they should better stay in one service.'],
  ['t', 'Describe how you extract the stock function from a monolith.', 'First I draw the border inside the monolith: a `StockPort` interface, no foreign access to the tables, no joins, no foreign key, and an event instead of the common transaction. All this can be delivered in small steps. Then the service is built with its own database, which gets the data by copy and events, while the monolith remains the owner.\nIn a trial run both are asked and compared, the old result counts. After that a flag sends 5 % of the reads to the service, then all, finally the writes; from now on the service is the owner. Each step can be taken back. At the end the old code and the old tables are deleted.'],
  ['t', 'What effects do synchronous call chains have on latency and availability?', 'Latency adds up along the chain. More important are the percentiles: if each of ten calls is slow in 1 % of cases, almost 10 % of the pages are affected. Availability multiplies: ten services with 99.9 % give 99.0 %, that is seven hours instead of 43 minutes a month.\nBesides, a slow service occupies threads of all its callers, so the failure spreads backwards. Counter-measures are fewer synchronous hops, events for everything that may happen later, local copies for reading, and for the remaining calls timeouts, a circuit breaker and a sensible fallback.'],
  ['t', 'When would you use events and when synchronous calls between services?', 'I call synchronously if the answer is needed to go on, and the user is waiting: a price, a login, a check of the limit. An event suits news about something that has happened, whose effects may follow: send a mail, reserve stock, update statistics. The sender does not depend on whether the receivers are up, and new ones can be added.\nEvents cost overview: the process is spread over many listeners, and the data are only consistent later. For flows with several steps and compensations an orchestrator is clearer. And an event that asks for an answer straight away is only a call with more delay.'],
  ['t', 'Which role does the size of the organisation play in the architecture?', 'Services are primarily a means for many teams to work without waiting for each other. With one team there is nobody to be independent of; services then only bring network calls, versioned contracts and more pipelines. With four teams on one release train, on the other hand, a separation along the teams gives a lot.\nThis matches Conway’s law: systems mirror the communication of the organisation. So one decides on the cut of teams and services together. A practical size is a few services per team, plus a platform team when there are many, so that not everybody has to build pipelines, tracing and templates again.'],
  ['t', 'What is the difference between a shared library and a shared service, and which risks does a shared library have?', 'A shared library is compiled into each service, a shared service is called over the network. Libraries are good for technical, stable things: logging format, tracing, a client with sensible timeouts. They cost no hop and each service updates when it wants.\nThey become dangerous when they contain domain classes, above all entities. Then every change to the model forces all to update, possibly at the same time, and the services are coupled through the back door. Better is for each service to have its own DTO with just those fields that it needs, although some lines are written twice. Duplication is cheaper here than the wrong coupling.'],
  ['t', 'Your manager wants microservices because “the code is chaotic”. What do you answer?', 'Chaos means that the boundaries are missing. If one distributes such code, the same dependencies are still there, but each one is now a network call that can fail, and moving a border needs two teams and a versioned interface. So the state would become worse and more expensive.\nI would propose to first divide the monolith into modules, with a test for the boundaries, and to measure: which modules change together, where do teams get in each other’s way, which part has special load? After a few months we have either a tidy application that is good enough, or one or two clear candidates for extraction, and at the same time have built up the pipeline and monitoring.'],
  ['c', 'Check the module boundaries', 'A small Modulith: write `class Modules` with constructor `Modules(String base)` (e.g. `"shop"`) and `java.util.List<String> verify(java.util.Map<String, java.util.List<String>> uses)`; the map goes from a type name to the types it uses. The module of `shop.order.x.Y` is `order`; a type directly in `shop.order` is public, deeper ones are internal. Types outside the base or directly in it are ignored. Report `"order -> stock.internal.Shelf"` (module, then the target without the base) for each use of an internal type of **another** module, sorted and without duplicates. After these, for each pair of modules that use each other **directly**, `"cycle: order, stock"` (names sorted, pairs sorted).', `class Modules {
    Modules(String base) { }
    java.util.List<String> verify(java.util.Map<String, java.util.List<String>> uses) { return java.util.List.of(); }
}`, `Modules m = new Modules("shop");
checkEq(List.of(), m.verify(Map.of("shop.order.Orders", List.of("shop.stock.Stock", "java.util.List"))), "public type is fine");
checkEq(List.of("order -> stock.internal.Shelf"), m.verify(Map.of("shop.order.web.Ctl", List.of("shop.stock.internal.Shelf", "shop.order.internal.X"))), "own internals are allowed");
Map<String, List<String>> uses = new HashMap<>();
uses.put("shop.stock.Stock", List.of("shop.order.Orders"));
uses.put("shop.order.Orders", List.of("shop.stock.Stock", "shop.pay.db.Tx"));
uses.put("shop.order.Other", List.of("shop.pay.db.Tx"));
uses.put("shop.pay.Pay", List.of("shop.order.Orders"));
uses.put("shop.ShopApplication", List.of("shop.stock.internal.Shelf"));
checkEq(List.of("order -> pay.db.Tx", "cycle: order, pay", "cycle: order, stock"), m.verify(uses), "both kinds, no duplicates");
checkEq(List.of(), m.verify(Map.of("shopping.order.A", List.of("shop.stock.internal.Shelf"))), "shopping is not shop");`, `class Modules {
    private final String prefix;
    Modules(String base) { prefix = base + "."; }
    private String module(String type) {
        if (!type.startsWith(prefix)) return null;
        String rest = type.substring(prefix.length());
        int dot = rest.indexOf('.');
        return dot < 0 ? null : rest.substring(0, dot);
    }
    java.util.List<String> verify(java.util.Map<String, java.util.List<String>> uses) {
        var internals = new java.util.TreeSet<String>();
        var edges = new java.util.HashSet<String>();
        uses.forEach((from, targets) -> {
            String a = module(from);
            if (a == null) return;
            for (String to : targets) {
                String b = module(to);
                if (b == null || b.equals(a)) continue;
                edges.add(a + ", " + b);
                String rest = to.substring(prefix.length());
                if (rest.indexOf('.') != rest.lastIndexOf('.')) internals.add(a + " -> " + rest);
            }
        });
        var cycles = new java.util.TreeSet<String>();
        for (String e : edges) {
            String[] p = e.split(", ");
            if (p[0].compareTo(p[1]) < 0 && edges.contains(p[1] + ", " + p[0])) cycles.add("cycle: " + e);
        }
        var out = new java.util.ArrayList<String>(internals);
        out.addAll(cycles);
        return out;
    }
}`],
  ['c', 'Strangler router', 'Write `class Strangler` with constructor `Strangler(String fallback)`, `void route(String prefix, String target, int percent)` and `String target(String path, int user)`. A prefix matches whole path segments only: `/stock` matches `/stock` and `/stock/7`, not `/stocktaking`. The **longest** matching prefix decides. The target is used if `user % 100 < percent`, otherwise the fallback. Calling `route` again for a prefix replaces it. A percentage outside 0–100 throws `IllegalArgumentException`.', `class Strangler {
    Strangler(String fallback) { }
    void route(String prefix, String target, int percent) { }
    String target(String path, int user) { return ""; }
}`, `Strangler s = new Strangler("old");
checkEq("old", s.target("/stock/1", 0), "no route yet");
s.route("/stock", "stock-service", 100);
checkEq("stock-service", s.target("/stock", 99), "exact");
checkEq("stock-service", s.target("/stock/7", 99), "below");
checkEq("old", s.target("/stocktaking", 0), "whole segments only");
s.route("/stock/reports", "reports", 5);
checkEq("reports", s.target("/stock/reports/2026", 104), "user 104 is in the 5 %");
checkEq("old", s.target("/stock/reports", 5), "user 5 is not, and the shorter prefix does not count");
s.route("/stock", "stock-service", 0);
checkEq("old", s.target("/stock/7", 0), "switched back");
try { s.route("/x", "y", 101); check(false, "101 %"); } catch (IllegalArgumentException e) { check(true, "refused"); }`, `class Strangler {
    private record Route(String target, int percent) {}
    private final String fallback;
    private final java.util.Map<String, Route> routes = new java.util.HashMap<>();
    Strangler(String fallback) { this.fallback = fallback; }
    void route(String prefix, String target, int percent) {
        if (percent < 0 || percent > 100) throw new IllegalArgumentException("percent " + percent);
        routes.put(prefix, new Route(target, percent));
    }
    String target(String path, int user) {
        for (String p = path; !p.isEmpty(); p = p.substring(0, p.lastIndexOf('/'))) {
            Route r = routes.get(p);
            if (r != null) return user % 100 < r.percent() ? r.target() : fallback;
        }
        return fallback;
    }
}`],
  ['c', 'What should be merged?', 'Given is the history of the features: for each one the set of services that had to change. Write `class Coupling` with `static java.util.List<String> merge(java.util.List<java.util.Set<String>> features, double limit)`. For a pair (a, b), the coupling is *features that change both* divided by *features that change a or b*. Return all pairs with coupling ≥ limit as `"a+b 0.75"` (names sorted, two decimals with a point), the strongest first, ties by name.', `class Coupling {
    static java.util.List<String> merge(java.util.List<java.util.Set<String>> features, double limit) { return java.util.List.of(); }
}`, `List<Set<String>> f = List.of(Set.of("order", "customer"), Set.of("order", "customer"), Set.of("customer", "order", "stock"), Set.of("stock"), Set.of("order"));
checkEq(List.of("customer+order 0.75"), Coupling.merge(f, 0.5), "3 of 4");
checkEq(List.of("customer+order 0.75", "customer+stock 0.25", "order+stock 0.20"), Coupling.merge(f, 0.01), "sorted by strength");
checkEq(List.of("a+b 1.00", "b+c 0.50", "a+c 0.50").stream().sorted().toList().size(), Coupling.merge(List.of(Set.of("a", "b"), Set.of("a", "b", "c")), 0.1).size(), "three pairs");
checkEq(List.of("a+b 1.00", "a+c 0.50", "b+c 0.50"), Coupling.merge(List.of(Set.of("a", "b"), Set.of("a", "b", "c")), 0.1), "ties by name");
checkEq(List.of(), Coupling.merge(List.of(), 0.1), "no history");`, `class Coupling {
    private record Pair(String name, double value) {}
    static java.util.List<String> merge(java.util.List<java.util.Set<String>> features, double limit) {
        var names = new java.util.TreeSet<String>();
        features.forEach(names::addAll);
        var list = new java.util.ArrayList<>(names);
        var pairs = new java.util.ArrayList<Pair>();
        for (int i = 0; i < list.size(); i++)
            for (int j = i + 1; j < list.size(); j++) {
                String a = list.get(i), b = list.get(j);
                long both = features.stream().filter(s -> s.contains(a) && s.contains(b)).count();
                long any = features.stream().filter(s -> s.contains(a) || s.contains(b)).count();
                double v = (double) both / any;
                if (both > 0 && v >= limit) pairs.add(new Pair(a + "+" + b, v));
            }
        pairs.sort(java.util.Comparator.comparingDouble((Pair p) -> -p.value()).thenComparing(Pair::name));
        return pairs.stream().map(p -> p.name() + String.format(java.util.Locale.ROOT, " %.2f", p.value())).toList();
    }
}`],
],

'ddd-tactical-java': [
  ['m', 'When are two value objects equal?', ['If they have the same id', 'If they are the same object in memory', 'If their content is the same', 'Never'], 2, 'They have no identity; a record gives this equality for free.'],
  ['m', 'Where does the check of a value object belong?', ['In the compact constructor of the record', 'In the controller', 'In the repository', 'In a trigger'], 0, 'Then an invalid value cannot exist anywhere.'],
  ['m', 'What does an entity’s `equals` compare?', ['The id', 'All fields', 'The version', 'The hash of the JSON'], 0, 'Order 17 remains the same order after a change.'],
  ['m', 'What is meant by “primitive obsession”?', ['Avoiding boxing', 'Using int instead of long', 'Using String and long for things that deserve a type', 'Too many static methods'], 2, 'IBAN, e-mail and amount as own types cannot be mixed up.'],
  ['m', 'What is the task of the aggregate root?', ['It loads the other aggregates', 'It maps the tables', 'It starts the transaction', 'It is the only way in and protects the rules of the group'], 3, 'Parts are changed only through it.'],
  ['m', 'What decides on what belongs in one aggregate?', ['The tables', 'The number of fields', 'The screens', 'A rule that must hold at any moment'], 3, 'Invariants draw the border, nothing else.'],
  ['m', 'Why does `lines()` return `List.copyOf(lines)`?', ['It is faster', 'Otherwise callers could change the list past the rules', 'JPA requires it', 'To sort the list'], 1, 'order.lines().clear() would go round every check.'],
  ['m', 'How does an aggregate refer to another one?', ['By its id', 'By an object with FetchType.EAGER', 'By a static field', 'By a join table'], 0, 'So loading, locking and later separation stay independent.'],
  ['m', 'How many aggregates should a transaction change?', ['All that are affected', 'At most ten', 'One', 'None'], 2, 'The others follow by an event, shortly after.'],
  ['m', 'How do you notice that somebody else has changed the aggregate in the meantime?', ['With synchronized', 'With a version number that is checked on saving', 'With the time stamp of the client', 'Not at all'], 1, 'In JPA by @Version: optimistic locking.'],
  ['m', 'Is there a repository for order lines?', ['Yes, one per table', 'Only with JDBC', 'Yes, but only for reading and writing', 'No, one per aggregate root'], 3, 'Otherwise lines could be changed without the order’s rules.'],
  ['m', 'Where does the interface of the repository belong?', ['In the domain', 'In the package of the database code', 'In the controller', 'In a shared library'], 0, 'The implementation depends on the domain, not the other way round.'],
  ['m', 'What is a good name for a domain event?', ['PlaceOrder', 'OrderService', 'OrderPlaced', 'OrderDto'], 2, 'Past tense: it has happened. PlaceOrder would be a command.'],
  ['m', 'Why does the aggregate not send its events to Kafka itself?', ['Kafka cannot send objects', 'It would depend on infrastructure, and the transaction is not committed yet', 'Because of the speed', 'Records cannot be serialised'], 1, 'It collects them; the application publishes them after saving.'],
  ['m', 'An entity with AbstractAggregateRoot is changed in a transaction, without `save`. What happens?', ['The change and the event are lost', 'An exception', 'The event is published at commit', 'The change is written, the event is not published'], 3, 'Dirty checking writes; publishing is tied to the repository method.'],
  ['m', 'What belongs in the application service?', ['Business rules', 'The sequence: load, call a method, save; plus the transaction', 'SQL', 'The calculation of discounts'], 1, 'An if with business meaning should move into the domain.'],
  ['m', 'What is a domain service for?', ['Rules that belong to no single object', 'Access to the database', 'HTTP calls', 'Logging'], 0, 'Such as a transfer between two accounts or shipping costs.'],
  ['m', 'What is an anemic domain model?', ['A model with too few tables', 'A model without tests', 'Entities with only getters and setters, rules in services', 'A model without inheritance'], 2, 'Data and rules are separated, and the rules get repeated.'],
  ['m', 'When are plain getters and setters sufficient?', ['Never', 'For master data without rules', 'For payments', 'In every microservice'], 1, 'Without invariants there is nothing to protect.'],
  ['m', 'What does JPA need, although the domain does not?', ['A public setter per field', 'An interface per entity', 'A numeric id', 'A constructor without arguments (may be protected)'], 3, 'Field access makes setters unnecessary.'],
  ['o', `import java.util.*;
public class Main {
    record Money(long cents, String currency) {}
    static class Account { final int id; Account(int id) { this.id = id; } }
    public static void main(String[] args) {
        System.out.println(new Money(5, "EUR").equals(new Money(5, "EUR")) + " " + new Account(1).equals(new Account(1)));
    }
}`, ['true true', 'false false', 'true false', 'false true'], 2, 'The record compares its content; the class has not overridden equals.'],
  ['o', `import java.util.*;
public class Main {
    record Quantity(int value) {
        Quantity { if (value < 1) throw new IllegalArgumentException("quantity " + value); }
        Quantity minus(int n) { return new Quantity(value - n); }
    }
    public static void main(String[] args) {
        Quantity q = new Quantity(3);
        q.minus(1);
        try { q.minus(3); } catch (IllegalArgumentException e) { System.out.print(e.getMessage() + ", "); }
        System.out.println(q.value());
    }
}`, ['quantity 0, 3', 'quantity 0, 2', '2', 'quantity -1, 2'], 0, 'minus returns a new value; q remains 3, and 0 is refused.'],
  ['o', `import java.util.*;
public class Main {
    static class Order {
        private final List<String> lines = new ArrayList<>(List.of("lamp"));
        List<String> lines() { return lines; }
        int size() { return lines.size(); }
    }
    public static void main(String[] args) {
        Order o = new Order();
        o.lines().clear();
        System.out.println(o.size());
    }
}`, ['1', '0', 'It throws an exception', 'null'], 1, 'The inner list has been handed out, so everybody can go past the rules.'],
  ['o', `import java.util.*;
public class Main {
    static class Order {
        private final List<String> lines = new ArrayList<>(List.of("lamp"));
        List<String> lines() { return List.copyOf(lines); }
        void add(String s) { lines.add(s); }
    }
    public static void main(String[] args) {
        Order o = new Order();
        List<String> before = o.lines();
        o.add("sofa");
        System.out.println(before.size() + " " + o.lines().size());
    }
}`, ['2 2', '1 1', '2 1', '1 2'], 3, 'copyOf is a snapshot, not a view.'],
  ['o', `import java.util.*;
public class Main {
    static class Order {
        final List<String> events = new ArrayList<>();
        void place() { events.add("placed"); }
        List<String> pull() { var e = List.copyOf(events); events.clear(); return e; }
    }
    public static void main(String[] args) {
        Order o = new Order();
        o.place();
        System.out.println(o.pull() + " " + o.pull());
    }
}`, ['[placed] []', '[placed] [placed]', '[] []', '[placed, placed] []'], 0, 'Fetching empties the list, so nothing is published twice.'],
  ['o', `import java.util.*;
public class Main {
    static class Row { long version = 3; String status = "DRAFT"; }
    static boolean save(Row r, long expected, String status) {
        if (r.version != expected) return false;
        r.version++; r.status = status; return true;
    }
    public static void main(String[] args) {
        Row r = new Row();
        long ana = r.version, ben = r.version;
        System.out.println(save(r, ana, "PLACED") + " " + save(r, ben, "CANCELLED") + " " + r.status);
    }
}`, ['true true CANCELLED', 'true false PLACED', 'false true CANCELLED', 'true false CANCELLED'], 1, 'Ben saves with the old version and must load again.'],
  ['o', `import java.util.*;
public class Main {
    static class Customer {
        Integer id; Customer(Integer id) { this.id = id; }
        @Override public boolean equals(Object o) { return o instanceof Customer c && Objects.equals(id, c.id); }
        @Override public int hashCode() { return Objects.hashCode(id); }
    }
    public static void main(String[] args) {
        Customer c = new Customer(null);
        Set<Customer> set = new HashSet<>(Set.of(c));
        c.id = 42;                       // given by the database on insert
        System.out.println(set.contains(c) + " " + set.size());
    }
}`, ['true 1', 'false 0', 'false 1', 'true 0'], 2, 'The hash code changed inside the set: a reason to create ids in the domain.'],
  ['o', `import java.util.*;
public class Main {
    enum Status { DRAFT, PLACED, SHIPPED }
    static Status status = Status.DRAFT;
    static void go(Status from, Status to) {
        if (status != from) throw new IllegalStateException(status + " -> " + to);
        status = to;
    }
    public static void main(String[] args) {
        go(Status.DRAFT, Status.PLACED);
        try { go(Status.DRAFT, Status.SHIPPED); } catch (IllegalStateException e) { System.out.println(e.getMessage()); }
    }
}`, ['DRAFT -> SHIPPED', 'PLACED -> PLACED', 'PLACED -> DRAFT', 'PLACED -> SHIPPED'], 3, 'The rule for the transition is in one place and names the current state.'],
  ['o', `int limit = 1000;
List<Integer> orders = new ArrayList<>();
int seenByA = orders.stream().mapToInt(x -> x).sum();
int seenByB = orders.stream().mapToInt(x -> x).sum();
if (seenByA + 700 <= limit) orders.add(700);
if (seenByB + 700 <= limit) orders.add(700);
System.out.println(orders.stream().mapToInt(x -> x).sum());`, ['1400', '700', '1000', '0'], 0, 'Both checked an old sum; the rule has no owner that could notice.'],
  ['o', `import java.util.*;
public class Main {
    record Money(long cents, String cur) {
        Money plus(Money o) {
            if (!cur.equals(o.cur)) throw new IllegalArgumentException(cur + "+" + o.cur);
            return new Money(cents + o.cents, cur);
        }
    }
    public static void main(String[] args) {
        try {
            System.out.println(List.of(new Money(1, "EUR"), new Money(2, "EUR"), new Money(3, "USD")).stream().reduce(new Money(0, "EUR"), Money::plus));
        } catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }
    }
}`, ['Money[cents=6, cur=EUR]', 'EUR+USD', 'USD+EUR', 'Money[cents=3, cur=EUR]'], 1, 'The value object stops adding apples and pears, wherever it happens.'],
  ['o', `import java.util.*;
public class Main {
    record OrderId(int value) {}
    record CustomerId(int value) {}
    public static void main(String[] args) {
        Map<Object, String> m = new HashMap<>();
        m.put(new OrderId(1), "order");
        m.put(new CustomerId(1), "customer");
        System.out.println(m.size() + " " + m.get(new OrderId(1)));
    }
}`, ['1 customer', '2 customer', '2 order', '1 order'], 2, 'Records of different types are never equal, even with the same content.'],
  ['o', `import java.util.*;
public class Main {
    record Period(int from, int to) {
        Period { if (from > to) { int t = from; from = to; to = t; } }
        boolean overlaps(Period o) { return from <= o.to && o.from <= to; }
    }
    public static void main(String[] args) {
        Period p = new Period(9, 5);
        System.out.println(p + " " + p.overlaps(new Period(1, 5)));
    }
}`, ['Period[from=9, to=5] false', 'Period[from=5, to=9] false', 'Period[from=9, to=5] true', 'Period[from=5, to=9] true'], 3, 'The compact constructor may also normalise; day 5 lies in both.'],
  ['t', 'Explain the difference between entity and value object with examples.', 'An entity has an identity which remains through all changes: a customer who moves is the same customer. Its equality is based on the id, and it changes through methods with business names. A value object is described only by its content: an amount, an address, a period. Two with the same content are interchangeable, and instead of a change a new one is created.\nIn Java value objects are records, with the check in the compact constructor. What is what depends on the context: for a shop an address is a value, for a land registry it is an entity with a history. When in doubt I take a value object, since it is simpler to test, share and cache.'],
  ['t', 'What is an aggregate, and how do you find its borders?', 'An aggregate is a group of objects that is changed, saved and locked as a unit. One of them is the root; outside code only talks to it, and it guarantees the invariants of the group. A draft order with its lines and total is an example.\nI find the border by asking which rules must hold at every moment, not from the tables or screens. Only what such a rule holds together goes inside. Everything else gets its own aggregate and is referred to by id, with the rest following by events. If two users often collide although they work on different things, the aggregate is too large.'],
  ['t', 'Why should a transaction change only one aggregate?', 'The aggregate is the unit of consistency and locking. If a transaction changes several, it holds more locks for longer, conflicts and deadlocks become more frequent, and the aggregates are tied together: they can no longer be moved to different databases or services.\nInstead, the first aggregate is saved together with an event, and further transactions react to it. The state between is visible, so I ask the business how long that is acceptable; usually seconds are no problem. If it is really not acceptable, it is a sign that a common invariant exists and that the border is drawn wrongly. In a monolith an exception can be right, but it should be a conscious one.'],
  ['t', 'How do you implement domain events with Spring Data, and what must you watch out for?', 'The entity extends `AbstractAggregateRoot` (or has methods with `@DomainEvents` and `@AfterDomainEventPublication`) and calls `registerEvent` in its business method. When a save or delete method of the repository is called, Spring Data publishes the collected events through the ApplicationEventPublisher and clears the list.\nWithout such a call, that is with dirty checking alone, nothing is published. Besides, publishing happens inside the transaction: an ordinary `@EventListener` runs before the commit. For mails and messages I take `@TransactionalEventListener`, and if the event must not be lost, an outbox or the publication registry of Spring Modulith.'],
  ['t', 'What is an anemic domain model, why is it criticised, and when is it fine?', 'In an anemic model, entities only have getters and setters, and services contain all rules. That is procedural code with classes: the object cannot protect itself, each service must know all rules, and copies of the same condition drift apart. Tests need the service with all its dependencies.\nOne improves it step by step by moving decisions to the data: `order.cancel()` instead of reading and setting the status. Setters that are no longer used disappear. If there are no rules, as in the management of master data or in a pure data transfer, the simple form is right, and rich objects would only be ceremony.'],
  ['t', 'Should domain classes carry JPA annotations?', 'I start with one class for both. With field access, a protected constructor, UUID ids, records as embeddables and references by id, JPA disturbs the domain only little, and I keep dirty checking and avoid a mapper. The annotations are metadata; the rules can still be tested without a database.\nSeparate classes are worth it when the schema is old and does not match the domain, when several stores are used, or when the domain is complex and long-lived. The price is a second set of classes, a mapper and more care with versions and changed parts. An alternative is Spring Data JDBC, which stores whole aggregates and does without lazy loading.'],
  ['t', 'What is the difference between a domain service and an application service?', 'A domain service contains business logic that does not fit into one entity or value object, for example calculating shipping costs or a transfer between two accounts. It has no state, uses only domain types and knows neither transaction nor HTTP.\nAn application service describes a use case: check permission, open the transaction, load aggregates, call a domain method, save, publish. It should be thin and contain no business decisions. In Spring it is the class with `@Service` and `@Transactional`. If I find conditions such as “if the customer has premium status” there, I move them into the domain, where they can be tested without a container.'],
  ['t', 'Why are repositories for reading lists and reports often the wrong tool?', 'A repository in the sense of DDD delivers whole aggregates, since these are to be changed and must check their rules. A table with 500 orders needs only four columns of each. Loading 500 aggregates with all lines costs memory and queries, and possibly brings N+1 problems, without any rule being needed.\nFor reading I therefore use queries that return projections or DTOs directly, by JPQL, SQL or jOOQ. This separation of writing and reading is the simplest form of CQRS, without a second database. The write model can then stay small, and the queries can be optimised for the screens without touching the domain.'],
  ['t', 'A customer must not have open orders above a limit. How do you model this?', 'The rule covers several orders, so a check within a single order cannot guarantee it. A query for the sum followed by an insert fails if two orders arrive at once: both see the old sum, and as different rows are inserted, no version conflict occurs.\nI give the rule an owner: an aggregate `CreditAccount` with limit and open amount and a method `reserve`. Two simultaneous reservations change the same row, the optimistic lock stops the second, which loads again and is then refused. If the orders are in another service, the reservation is a step of the saga, with a release as compensation. The alternative would be serializable isolation, at a higher price.'],
  ['t', 'Which advantages do own types for ids and values bring, and what do they cost?', 'With `OrderId` and `CustomerId` the compiler finds mixed up arguments that would otherwise only be noticed in production. Rules such as the format of an IBAN or adding only the same currency are in one place, and the signature explains itself. With records this takes one line per type.\nThe costs are at the borders: JSON, JPA and URLs need conversion. Jackson can write a record with one field as a simple value with `@JsonValue`, JPA uses `@Embeddable` or an `AttributeConverter`, Spring MVC a converter. Memory hardly matters. I introduce them for ids and for values with rules, not for each text field.'],
  ['c', 'Money', 'Write `record Money(long cents, String currency)` with these rules: negative amounts and a `null` currency are refused with `IllegalArgumentException`; `plus` and `minus` refuse another currency with `IllegalArgumentException`, and `minus` also a negative result. `java.util.List<Money> split(int parts)` divides without losing a cent: the first ones get one cent more; `parts < 1` is refused.', `record Money(long cents, String currency) {
    Money plus(Money o) { return new Money(cents + o.cents, currency); }
    Money minus(Money o) { return new Money(cents - o.cents, currency); }
    java.util.List<Money> split(int parts) { return java.util.Collections.nCopies(parts, new Money(cents / parts, currency)); }
}`, `Money ten = new Money(1000, "EUR");
checkEq(new Money(1500, "EUR"), ten.plus(new Money(500, "EUR")), "plus");
checkEq(new Money(0, "EUR"), ten.minus(ten), "minus to zero");
Runnable[] bad = {() -> new Money(-1, "EUR"), () -> new Money(1, null), () -> ten.plus(new Money(1, "USD")), () -> ten.minus(new Money(1, "USD")), () -> ten.minus(new Money(1001, "EUR")), () -> ten.split(0)};
for (int i = 0; i < bad.length; i++)
    try { bad[i].run(); check(false, "case " + i + " must be refused"); } catch (IllegalArgumentException e) { check(true, "case " + i); }
checkEq(List.of(new Money(334, "EUR"), new Money(333, "EUR"), new Money(333, "EUR")), ten.split(3), "no cent is lost");
checkEq(1000L, ten.split(7).stream().mapToLong(Money::cents).sum(), "sum of 7 parts");
checkEq(List.of(new Money(1, "EUR"), new Money(0, "EUR")), new Money(1, "EUR").split(2), "more parts than cents");`, `record Money(long cents, String currency) {
    Money {
        if (cents < 0) throw new IllegalArgumentException("negative amount: " + cents);
        if (currency == null) throw new IllegalArgumentException("currency is missing");
    }
    private void same(Money o) { if (!currency.equals(o.currency)) throw new IllegalArgumentException(currency + " and " + o.currency); }
    Money plus(Money o) { same(o); return new Money(cents + o.cents, currency); }
    Money minus(Money o) { same(o); return new Money(cents - o.cents, currency); }
    java.util.List<Money> split(int parts) {
        if (parts < 1) throw new IllegalArgumentException("parts " + parts);
        java.util.List<Money> out = new java.util.ArrayList<>();
        for (int i = 0; i < parts; i++) out.add(new Money(cents / parts + (i < cents % parts ? 1 : 0), currency));
        return out;
    }
}`],
  ['c', 'Aggregate: a hotel booking', 'Write the aggregate `class RoomCalendar` with constructor `RoomCalendar(int room)`, `int book(int from, int to, String guest)` (nights `from` up to but not including `to`; returns the booking number 1, 2, …), `void cancel(int booking)`, `java.util.List<String> bookings()` and `java.util.List<String> pullEvents()`. Invariant: no two bookings overlap (`IllegalStateException`); `from >= to` is an `IllegalArgumentException`; cancelling something unknown or already cancelled is an `IllegalStateException`. `bookings()` is unmodifiable and sorted by start: `"3-5 Ana"`. Events: `"RoomBooked 1"`, `"BookingCancelled 1"`; fetching empties them. A refused action leaves no trace, not even a used number.', `class RoomCalendar {
    RoomCalendar(int room) { }
    int book(int from, int to, String guest) { return 1; }
    void cancel(int booking) { }
    java.util.List<String> bookings() { return new java.util.ArrayList<>(); }
    java.util.List<String> pullEvents() { return new java.util.ArrayList<>(); }
}`, `RoomCalendar r = new RoomCalendar(12);
checkEq(1, r.book(5, 8, "Ben"), "first number");
checkEq(2, r.book(3, 5, "Ana"), "day of departure = day of arrival is allowed");
checkEq(List.of("3-5 Ana", "5-8 Ben"), r.bookings(), "sorted");
int[][] clash = {{4, 6}, {1, 20}, {6, 7}, {7, 9}};
for (int[] c : clash) try { r.book(c[0], c[1], "X"); check(false, c[0] + "-" + c[1] + " overlaps"); } catch (IllegalStateException e) { check(true, "refused"); }
try { r.book(9, 9, "X"); check(false, "no night"); } catch (IllegalArgumentException e) { check(true, "refused"); }
checkEq(List.of("RoomBooked 1", "RoomBooked 2"), r.pullEvents(), "events only for successes");
checkEq(List.of(), r.pullEvents(), "emptied");
r.cancel(1);
checkEq(3, r.book(6, 9, "Cem"), "free again, next number");
try { r.cancel(1); check(false, "twice"); } catch (IllegalStateException e) { check(true, "refused"); }
try { r.cancel(99); check(false, "unknown"); } catch (IllegalStateException e) { check(true, "refused"); }
checkEq(List.of("BookingCancelled 1", "RoomBooked 3"), r.pullEvents(), "order of events");
try { r.bookings().clear(); check(false, "must be unmodifiable"); } catch (UnsupportedOperationException e) { check(true, "read-only"); }
checkEq(List.of("3-5 Ana", "6-9 Cem"), r.bookings(), "end state");`, `class RoomCalendar {
    private record Booking(int no, int from, int to, String guest) {}
    private final int room;
    private final java.util.TreeMap<Integer, Booking> byStart = new java.util.TreeMap<>();
    private final java.util.List<String> events = new java.util.ArrayList<>();
    private int last;
    RoomCalendar(int room) { this.room = room; }
    int book(int from, int to, String guest) {
        if (from >= to) throw new IllegalArgumentException(from + "-" + to);
        var before = byStart.lowerEntry(to);
        if (before != null && before.getValue().to() > from) throw new IllegalStateException("room " + room + " is taken");
        byStart.put(from, new Booking(++last, from, to, guest));
        events.add("RoomBooked " + last);
        return last;
    }
    void cancel(int booking) {
        if (!byStart.values().removeIf(b -> b.no() == booking)) throw new IllegalStateException("no booking " + booking);
        events.add("BookingCancelled " + booking);
    }
    java.util.List<String> bookings() { return byStart.values().stream().map(b -> b.from() + "-" + b.to() + " " + b.guest()).toList(); }
    java.util.List<String> pullEvents() { var e = java.util.List.copyOf(events); events.clear(); return e; }
}`],
  ['c', 'Repository with optimistic locking', 'Write `class Accounts` as a repository in memory for the given `class Account { final int id; long version; int balance; … }` (it is part of your code). `java.util.Optional<Account> byId(int id)` returns an **independent copy**; `void save(Account a)`: version 0 means new (an existing id: `IllegalStateException`), otherwise the version must be the stored one (`java.util.ConcurrentModificationException`). After success the stored and the passed object have the version + 1. Changes to objects without `save` have no effect. And `static void retry(int attempts, Runnable work)` in `Accounts` repeats only on `ConcurrentModificationException`; after the last attempt it goes on to the caller.', `class Account {
    final int id; long version; int balance;
    Account(int id, int balance) { this.id = id; this.balance = balance; }
}
class Accounts {
    private final java.util.Map<Integer, Account> rows = new java.util.HashMap<>();
    java.util.Optional<Account> byId(int id) { return java.util.Optional.ofNullable(rows.get(id)); }
    void save(Account a) { rows.put(a.id, a); }
    static void retry(int attempts, Runnable work) { work.run(); }
}`, `Accounts repo = new Accounts();
Account n = new Account(1, 100);
repo.save(n);
checkEq(1L, n.version, "version after the first save");
n.balance = 0;
checkEq(100, repo.byId(1).get().balance, "no change without save");
Account a = repo.byId(1).get(), b = repo.byId(1).get();
a.balance -= 30; repo.save(a);
b.balance -= 50;
try { repo.save(b); check(false, "stale"); } catch (ConcurrentModificationException e) { check(true, "refused"); }
checkEq(70, repo.byId(1).get().balance, "Ana’s change stays");
checkEq(2L, repo.byId(1).get().version, "version 2");
try { repo.save(new Account(1, 5)); check(false, "id exists"); } catch (IllegalStateException e) { check(true, "refused"); }
check(repo.byId(9).isEmpty(), "unknown id");
int[] runs = {0};
Accounts.retry(3, () -> { Account x = repo.byId(1).get(); if (++runs[0] == 1) { Account y = repo.byId(1).get(); y.balance -= 1; repo.save(y); } x.balance -= 10; repo.save(x); });
checkEq(2, runs[0], "second attempt succeeds");
checkEq(59, repo.byId(1).get().balance, "both changes are in");
runs[0] = 0;
try { Accounts.retry(3, () -> { runs[0]++; throw new ConcurrentModificationException(); }); check(false, "must give up"); } catch (ConcurrentModificationException e) { checkEq(3, runs[0], "three attempts"); }
runs[0] = 0;
try { Accounts.retry(3, () -> { runs[0]++; throw new IllegalStateException("limit"); }); check(false, "goes on"); } catch (IllegalStateException e) { checkEq(1, runs[0], "no repeat for business errors"); }`, `class Account {
    final int id; long version; int balance;
    Account(int id, int balance) { this.id = id; this.balance = balance; }
}
class Accounts {
    private final java.util.Map<Integer, Account> rows = new java.util.HashMap<>();
    private static Account copy(Account a) { Account c = new Account(a.id, a.balance); c.version = a.version; return c; }
    java.util.Optional<Account> byId(int id) { return java.util.Optional.ofNullable(rows.get(id)).map(Accounts::copy); }
    void save(Account a) {
        Account now = rows.get(a.id);
        if (a.version == 0 && now != null) throw new IllegalStateException("id " + a.id + " exists");
        if (a.version != 0 && (now == null || now.version != a.version)) throw new java.util.ConcurrentModificationException("stale " + a.id);
        a.version++;
        rows.put(a.id, copy(a));
    }
    static void retry(int attempts, Runnable work) {
        for (int i = 1; ; i++)
            try { work.run(); return; }
            catch (java.util.ConcurrentModificationException e) { if (i >= attempts) throw e; }
    }
}`],
],

'ddd-strategic': [
  ['m', 'What is a bounded context?', ['A Spring ApplicationContext', 'A transaction border', 'A network segment', 'The area in which a model and its words have one meaning'], 3, 'Outside this border the same word may mean something else.'],
  ['m', 'What is the best sign of a border between contexts?', ['A table has more than 20 columns', 'A class is in another package', 'The same word means something different', 'A method is long'], 2, 'Language shows the seams earlier than code.'],
  ['m', 'What do two contexts share when both know the same customer?', ['The id, and events with simple data', 'The JPA entity', 'The table', 'The repository'], 0, 'Each has its own model around the common id.'],
  ['m', 'What does “ubiquitous language” demand?', ['English in all documents', 'One glossary for the whole company', 'UML diagrams', 'The same words in conversation, code and tests within one context'], 3, 'It is valid inside a context, not everywhere.'],
  ['m', 'What do people stick on the wall first in event storming?', ['Classes', 'Tables', 'Events in the past tense', 'Services'], 2, 'In the order of time; borders and commands follow later.'],
  ['m', 'Which subdomain should you rather buy than build?', ['The core domain', 'A generic one, such as login', 'A supporting one with many special rules', 'None'], 1, 'It is the same everywhere and gives no advantage.'],
  ['m', 'Where is tactical DDD with aggregates most worthwhile?', ['In the core domain', 'In every module', 'In the management of country codes', 'In the mail service'], 0, 'Effort belongs where the complexity and the profit are.'],
  ['m', 'What does “upstream” mean in a context map?', ['The one who calls', 'The larger service', 'The side whose decisions affect the other', 'The newer system'], 2, 'Influence counts, not the direction of the HTTP call.'],
  ['m', 'A small shop uses the API of a big bank exactly as it is, in its own code too. What is this called?', ['Partnership', 'Conformist', 'Shared kernel', 'Open host service'], 1, 'No influence and no translation: the foreign model is taken over.'],
  ['m', 'What does an anti-corruption layer do?', ['It encrypts messages', 'It checks permissions', 'It repairs broken databases', 'It translates a foreign model into your own'], 3, 'So foreign names and codes stay outside.'],
  ['m', 'Which three parts make up an anti-corruption layer in Java?', ['Port, adapter, translator', 'Controller, service, repository', 'Entity, DTO, mapper', 'Publisher, broker, consumer'], 0, 'The port speaks the language of the domain.'],
  ['m', 'The ERP delivers an unknown status code. What should the translator do?', ['Map it to ACTIVE', 'Return null', 'Report an error with the code', 'Ignore the customer'], 2, 'A guessed default becomes a wrong decision that nobody notices.'],
  ['m', 'What is a published language?', ['The glossary in the wiki', 'A documented exchange format such as OpenAPI, Protobuf or Avro', 'The programming language of the team', 'The log format'], 1, 'It is a contract and deliberately differs from the inner model.'],
  ['m', 'Why is the internal domain event not sent out as it is?', ['It is too large', 'Records cannot be serialised', 'Brokers do not allow it', 'It would make the inner model a contract with others'], 3, 'After a mapping, the inside can change freely.'],
  ['m', 'What belongs in a shared kernel at most?', ['All entities', 'Small stable values such as Money or an id', 'The status enums of all services', 'The repositories'], 1, 'Each change needs both teams, so it must be rare.'],
  ['m', 'What does Conway’s law say?', ['Systems mirror the communication of the organisation', 'Software doubles every two years', 'Nine women cannot deliver a baby in one month', 'Every program grows until it reads mail'], 0, 'Teams by layer produce layers.'],
  ['m', 'What is the inverse Conway manoeuvre?', ['Dissolving teams', 'Letting the database team design the services', 'Forming teams the way the architecture should look', 'Documenting the org chart in code'], 2, 'The law is used on purpose.'],
  ['m', 'How large may a microservice be at most, as a rule of thumb?', ['1 000 lines', 'One bounded context', 'One table', 'One developer'], 1, 'With two contexts it speaks two languages.'],
  ['m', 'An order status has 23 values. What do you suspect?', ['The enum is too short', 'A missing index', 'A wrong JDK version', 'Several life cycles in one column'], 3, 'Order and consignment, for example, have their own states.'],
  ['m', 'How do you prevent somebody from bypassing the anti-corruption layer?', ['With an ArchUnit test in the build', 'With a comment', 'With a longer class name', 'With a private constructor of the domain class'], 0, 'No class outside the adapter may depend on the foreign package.'],
  ['o', `String german = "1.500,00";
long cents = Long.parseLong(german.replace(".", "").replace(",", ""));
System.out.println(cents);`, ['1500', '15000', '150000', 'It throws an exception'], 2, 'Point and comma removed gives 150000, the amount in cents.'],
  ['o', `Map<String, String> codes = Map.of("A", "ACTIVE", "G", "BLOCKED");
System.out.println(codes.getOrDefault("X", "ACTIVE") + " " + codes.get("X"));`, ['ACTIVE null', 'null ACTIVE', 'BLOCKED null', 'It throws an exception'], 0, 'The convenient default makes an unknown code an active customer.'],
  ['o', `String kndnr = "0004711 ";
System.out.println(Integer.parseInt(kndnr.strip()) + " " + String.format("%07d", 42));`, ['0004711 42', '4711 0000042', '4711 42', 'It throws an exception'], 1, 'Without strip, parseInt would fail because of the space.'],
  ['o', `import java.util.*;
public class Main {
    record Buyer(int id, int limit) {}
    record Recipient(int id, String city) {}
    public static void main(String[] args) {
        Object a = new Buyer(4, 100), b = new Recipient(4, "Cork");
        System.out.println(a.equals(b) + " " + (((Buyer) a).id() == ((Recipient) b).id()));
    }
}`, ['true true', 'false false', 'true false', 'false true'], 3, 'Two models of the same person: connected by the id, not by equality.'],
  ['o', `import java.util.*;
public class Main {
    sealed interface Credit {}
    record Granted(int limit) implements Credit {}
    record Refused(String why) implements Credit {}
    static String place(Credit c, int total) {
        return switch (c) {
            case Granted g when g.limit() >= total -> "ok";
            case Granted g -> "over by " + (total - g.limit());
            case Refused r -> r.why();
        };
    }
    public static void main(String[] args) {
        System.out.println(place(new Granted(100), 100) + ", " + place(new Granted(100), 130) + ", " + place(new Refused("blocked"), 1));
    }
}`, ['ok, over by 30, blocked', 'over by 0, over by 30, blocked', 'ok, ok, blocked', 'ok, over by 130, blocked'], 0, 'The domain works with its own words, without any code from the foreign system.'],
  ['o', `Map<String, String> owner = new TreeMap<>(Map.of("sales", "red", "shipping", "blue", "support", "red", "billing", "blue"));
Map<String, List<String>> teams = new TreeMap<>();
owner.forEach((context, team) -> teams.computeIfAbsent(team, k -> new ArrayList<>()).add(context));
System.out.println(teams);`, ['{red=[sales, support], blue=[billing, shipping]}', '{blue=[shipping, billing], red=[support, sales]}', '{blue=[billing, shipping], red=[sales, support]}', '{sales=red, shipping=blue}'], 2, 'A team may have several contexts, but each context has exactly one team.'],
  ['o', `Map<String, Set<String>> words = new TreeMap<>();
String[][] said = {{"sales", "customer", "limit"}, {"support", "customer", "ticket"}, {"shipping", "recipient", "parcel"}};
for (String[] s : said)
    for (int i = 1; i < s.length; i++)
        words.computeIfAbsent(s[i], k -> new TreeSet<>()).add(s[0]);
words.forEach((w, c) -> { if (c.size() > 1) System.out.println(w + " " + c); });`, ['ticket [support]', 'customer [sales, support]', 'recipient [shipping]', 'customer [sales, shipping, support]'], 1, 'A word used in several departments is a candidate for two meanings.'],
  ['o', `import java.util.*;
public class Main {
    record Internal(int order, String secretNote) {}
    record PublishedV1(int orderId) {}
    static PublishedV1 map(Internal e) { return new PublishedV1(e.order()); }
    public static void main(String[] args) {
        System.out.println(map(new Internal(17, "margin 40 %")));
    }
}`, ['Internal[order=17, secretNote=margin 40 %]', 'PublishedV1[order=17]', 'PublishedV1[orderId=17, secretNote=margin 40 %]', 'PublishedV1[orderId=17]'], 3, 'The mapping at the border keeps internal things inside.'],
  ['o', `import java.util.*;
public class Main {
    interface CreditCheck { boolean ok(int customer); }
    static String place(CreditCheck c, int customer) { return c.ok(customer) ? "accepted" : "refused"; }
    public static void main(String[] args) {
        System.out.println(place(id -> id != 13, 13) + " " + place(id -> true, 13));
    }
}`, ['refused accepted', 'accepted refused', 'refused refused', 'accepted accepted'], 0, 'With a port, the domain is tested with a lambda instead of an ERP.'],
  ['o', `List<String> events = List.of("OrderPlaced", "OrderPaid", "ConsignmentPacked", "ConsignmentSent", "TicketOpened");
String last = "";
int seams = 0;
for (String e : events) {
    String noun = e.replaceAll("(?<=[a-z])[A-Z].*", "");
    if (!last.isEmpty() && !noun.equals(last)) seams++;
    last = noun;
}
System.out.println(seams);`, ['1', '3', '2', '4'], 2, 'Order → Consignment → Ticket: the word changes twice.'],
  ['o', `Map<String, List<String>> feeds = Map.of("sales", List.of("shipping", "support"), "shipping", List.of("support"));
Map<String, Integer> upstream = new TreeMap<>();
feeds.values().forEach(l -> l.forEach(d -> upstream.merge(d, 1, Integer::sum)));
System.out.println(upstream);`, ['{sales=2, shipping=1}', '{shipping=1, support=2}', '{shipping=2, support=1}', '{sales=0, support=3}'], 1, 'Support depends on two contexts, sales on none.'],
  ['o', `String validTo = "20260131";
LocalDate d = LocalDate.parse(validTo, DateTimeFormatter.BASIC_ISO_DATE);
System.out.println(d + " " + d.isBefore(LocalDate.of(2026, 1, 31)));`, ['20260131 true', '2026-01-31 true', '20260131 false', '2026-01-31 false'], 3, 'On the last day the limit is still valid: isBefore excludes equality.'],
  ['t', 'Why does one common data model for the whole company fail?', 'Each department uses the same words for different things and needs other data and rules. A common class `Customer` collects the fields of all, most of them empty or misunderstood by others, and each change must be agreed on by all users. The model describes nobody correctly, but blocks everybody.\nBounded contexts accept the difference: sales has a buyer with a limit, shipping a recipient with an address. They are connected by an id and by events. Some data exist twice, but each model is small, has a clear owner and can change at its own pace. A common model is only sensible for a small, stable exchange format.'],
  ['t', 'How do you find bounded contexts in an existing application?', 'I listen for the language first: which words have several meanings, where does an order become a consignment, which columns are used by only one department? Event storming with the experts puts the events in the order of time, and the seams show where word, department or person in charge change, or where something waits for a long time.\nThen I look for technical traces: classes with groups of fields that different users need, status enums with many values, files that always change together in the version history. From this comes a first draft, which I try out with packages and a Modulith test, before anything becomes a service. The borders will still move.'],
  ['t', 'Explain core, supporting and generic subdomains and what follows from them.', 'The core domain is what the company differs in from its competitors, for example the route planning of a delivery service. Here it pays to have a rich model, the best developers and close work with the experts. A supporting subdomain is necessary but brings no advantage; a simple solution, often CRUD, is sufficient.\nGeneric subdomains are the same everywhere: login, invoicing, sending mail. These one buys or takes from open source. The distinction directs the budget: without it, teams often write their own login and neglect the core. It also protects against using aggregates and events where a form with a table would do.'],
  ['t', 'What is an anti-corruption layer, and when would you do without one?', 'It is a translation layer at the border to a foreign system. The domain defines a port in its own words; an adapter calls the system, and a translator turns foreign types, codes and formats into own ones. So the foreign model does not spread, the system can be exchanged, and the domain can be tested with a fake. Unknown codes are reported.\nIt costs classes and mappings. If the foreign model is good and stable, or a standard of the industry, or the application is only a thin surface over this system, one may take it over as a conformist. For an old ERP or an external service that may change, the layer nearly always pays off.'],
  ['t', 'What relationships between contexts do you know, and what do they mean for the teams?', 'In a partnership two teams plan and release together. With customer–supplier, the downstream team can bring its wishes into the planning of the upstream one. A conformist has no influence and takes over the foreign model; with an anti-corruption layer he translates it instead. A shared kernel is a small common piece of code that is changed only by agreement.\nAn open host service offers many users one documented API with a published language. Separate ways means doing without integration. The names describe power and communication, not technology. So the map shows where delays and conflicts will arise, for instance if an important service depends on a team that has other goals.'],
  ['t', 'What does Conway’s law mean for a move to microservices?', 'The structure of a system follows the communication of those who build it. If teams are divided by technology, services end up as layers: a front-end, a logic and a data service, and every feature needs all teams. New technology alone does not change that.\nTherefore teams and services have to be cut together: a stream-aligned team is responsible for a business ability from the user interface to the data and operates it. Each context belongs to exactly one team. A platform team takes over what is common, such as pipelines and monitoring. If the organisation does not want to change, a modular monolith is probably the more honest solution.'],
  ['t', 'What is the difference between a domain event and an integration event?', 'A domain event is part of the inner model: it is created in the aggregate, uses domain types, and stays in the same process and often in the same transaction. It can be renamed at any time, as the compiler finds all users.\nAn integration event leaves the context and is a contract with others. It contains only simple types and the data the receivers need, has a version and a schema, and changes compatibly. Between the two there is a mapping, and mostly an outbox, so that it is sent exactly if the transaction was committed. Whoever publishes domain events directly loses the freedom to restructure his own model.'],
  ['t', 'When is duplicating code between services better than a common library?', 'If the code means something different in the two contexts, or will develop differently, duplication is right: two DTOs with the same three fields only look the same by chance today. A library would couple the releases, since each change must suit all, and with domain classes the services grow together again.\nA library is good for stable, technical things without business knowledge: tracing, a log format, an HTTP client with timeouts, perhaps `Money`. The test question is whether all users would want a change at the same moment. If not, I copy. Ten lines twice cost less than the coordination of two teams for years.'],
  ['t', 'Your service must work with a legacy system whose tables you may read directly. What do you do?', 'Direct access is tempting, but it makes the foreign schema part of my code: each change there breaks me without a warning, and column names and codes flow into the domain. If there is an API or events, I prefer these. If there are none, I put the SQL behind a port, in one adapter with a translator, and an ArchUnit test makes sure that nobody else uses the tables.\nBetter still is a separate read copy, filled by change data capture or a nightly export, so that my queries do not burden the old system and it can be down. I never write into the foreign tables, since the rules of the old application would be bypassed.'],
  ['t', 'How do you convince a sceptical team that strategic DDD is worthwhile without introducing the whole of DDD?', 'I start with a concrete pain, for instance the status with 23 values or the shared library that nobody dares to touch. In a two-hour workshop we put the events on a wall and mark where words change. Usually it is seen at once that two departments mean different things by the same word, and this explains several bugs at a stroke.\nThen I propose a small step: two packages with their own classes, one event between them, a test for the border. No framework, no new infrastructure. If this gets easier to change, the next step follows. Terms such as aggregate or context map come only when the team needs a word for something that it has already seen.'],
  ['c', 'Translator for a legacy feed', 'Write `class Feed` with `static java.util.List<String> translate(java.util.List<String> lines, java.util.List<String> problems)`. A line looks like `"0004711;A;1.500,00;20271231"` (number, status, amount, valid until). Result per good line: `"4711 ACTIVE 150000 2027-12-31"`. Status: `A` → ACTIVE, `G` → BLOCKED. The date `00000000` → `-`. Fields may have spaces around them. Bad lines (wrong number of fields, unknown status, broken number, amount or date) do **not** stop the rest; for each one `problems` gets `"line N"` (from 1).', `class Feed {
    static java.util.List<String> translate(java.util.List<String> lines, java.util.List<String> problems) {
        java.util.List<String> out = new java.util.ArrayList<>();
        for (String l : lines) out.add(l.replace(";", " "));
        return out;
    }
}`, `List<String> p = new ArrayList<>();
checkEq(List.of("4711 ACTIVE 150000 2027-12-31"), Feed.translate(List.of("0004711;A;1.500,00;20271231"), p), "a good line");
checkEq(List.of("12 BLOCKED 0 -"), Feed.translate(List.of("0000012 ; G;0,00 ;00000000"), p), "spaces, no date");
checkEq(List.of(), p, "no problems so far");
var out = Feed.translate(List.of("1;A;1,00;20260101", "2;X;1,00;20260101", "3;A;1,00", "x;A;1,00;20260101", "5;A;abc;20260101", "6;A;1,00;20260231x", "7;A;1.234.567,89;20260228"), p);
checkEq(List.of("1 ACTIVE 100 2026-01-01", "7 ACTIVE 123456789 2026-02-28"), out, "the good ones come through");
checkEq(List.of("line 2", "line 3", "line 4", "line 5", "line 6"), p, "each bad one is reported");
p.clear();
Feed.translate(List.of("1;A;1,5;20260101"), p);
checkEq(List.of("line 1"), p, "the amount must have two decimals, otherwise 1,5 becomes 15 cents");`, `class Feed {
    static java.util.List<String> translate(java.util.List<String> lines, java.util.List<String> problems) {
        java.util.List<String> out = new java.util.ArrayList<>();
        for (int i = 0; i < lines.size(); i++)
            try { out.add(one(lines.get(i))); }
            catch (RuntimeException e) { problems.add("line " + (i + 1)); }
        return out;
    }
    private static String one(String line) {
        String[] f = line.split(";", -1);
        if (f.length != 4) throw new IllegalArgumentException("fields: " + f.length);
        for (int i = 0; i < 4; i++) f[i] = f[i].strip();
        String status = switch (f[1]) {
            case "A" -> "ACTIVE";
            case "G" -> "BLOCKED";
            default -> throw new IllegalArgumentException("status " + f[1]);
        };
        if (!f[2].matches("[0-9.]+,[0-9]{2}")) throw new IllegalArgumentException("amount " + f[2]);
        long cents = Long.parseLong(f[2].replace(".", "").replace(",", ""));
        String date = f[3].equals("00000000") ? "-" : java.time.LocalDate.parse(f[3], java.time.format.DateTimeFormatter.BASIC_ISO_DATE).toString();
        return Integer.parseInt(f[0]) + " " + status + " " + cents + " " + date;
    }
}`],
  ['c', 'Two life cycles', 'Separate the overloaded status. Write `class Orders` with `void place(int order, int parcels)`, `void pay(int order)`, `void deliver(int order, int parcel)` (parcel from 1), `void cancel(int order)` and `String status(int order)`. An order is `PLACED`, `PAID` or `CANCELLED`; its parcels are created when it is paid. `status` returns `"PLACED"`, `"CANCELLED"`, or for a paid order `"PAID, 1/2 delivered"`. Not allowed (→ `IllegalStateException`): paying twice or after cancelling, delivering before the payment, delivering the same or an unknown parcel twice, cancelling once a parcel is delivered, placing the same number twice, unknown orders.', `class Orders {
    private final java.util.Map<Integer, String> status = new java.util.HashMap<>();
    void place(int order, int parcels) { status.put(order, "PLACED"); }
    void pay(int order) { status.put(order, "PAID"); }
    void deliver(int order, int parcel) { status.put(order, "DELIVERED"); }
    void cancel(int order) { status.put(order, "CANCELLED"); }
    String status(int order) { return status.get(order); }
}`, `Orders o = new Orders();
java.util.function.BiConsumer<String, Runnable> refused = (what, r) -> { try { r.run(); check(false, what + " must be refused"); } catch (IllegalStateException e) { check(true, what); } };
o.place(1, 2);
checkEq("PLACED", o.status(1), "placed");
refused.accept("deliver before payment", () -> o.deliver(1, 1));
o.pay(1);
checkEq("PAID, 0/2 delivered", o.status(1), "paid");
refused.accept("pay twice", () -> o.pay(1));
o.deliver(1, 2);
checkEq("PAID, 1/2 delivered", o.status(1), "one parcel");
refused.accept("same parcel", () -> o.deliver(1, 2));
refused.accept("parcel 3", () -> o.deliver(1, 3));
refused.accept("parcel 0", () -> o.deliver(1, 0));
refused.accept("cancel after delivery", () -> o.cancel(1));
o.deliver(1, 1);
checkEq("PAID, 2/2 delivered", o.status(1), "all");
o.place(2, 1); o.pay(2); o.cancel(2);
checkEq("CANCELLED", o.status(2), "paid, nothing delivered: may be cancelled");
refused.accept("deliver a cancelled one", () -> o.deliver(2, 1));
refused.accept("pay a cancelled one", () -> o.pay(2));
refused.accept("cancel twice", () -> o.cancel(2));
refused.accept("same number", () -> o.place(1, 1));
refused.accept("unknown", () -> o.status(99));`, `class Orders {
    private enum State { PLACED, PAID, CANCELLED }
    private static class Order { final int parcels; State state = State.PLACED; final java.util.Set<Integer> delivered = new java.util.HashSet<>(); Order(int p) { parcels = p; } }
    private final java.util.Map<Integer, Order> orders = new java.util.HashMap<>();
    private Order get(int no) { return java.util.Optional.ofNullable(orders.get(no)).orElseThrow(() -> new IllegalStateException("no order " + no)); }
    private static void require(boolean ok, String why) { if (!ok) throw new IllegalStateException(why); }
    void place(int order, int parcels) { require(orders.putIfAbsent(order, new Order(parcels)) == null, "exists"); }
    void pay(int order) { Order o = get(order); require(o.state == State.PLACED, "is " + o.state); o.state = State.PAID; }
    void deliver(int order, int parcel) {
        Order o = get(order);
        require(o.state == State.PAID, "is " + o.state);
        require(parcel >= 1 && parcel <= o.parcels, "no parcel " + parcel);
        require(o.delivered.add(parcel), "already delivered");
    }
    void cancel(int order) {
        Order o = get(order);
        require(o.state != State.CANCELLED && o.delivered.isEmpty(), "too late");
        o.state = State.CANCELLED;
    }
    String status(int order) {
        Order o = get(order);
        return o.state == State.PAID ? "PAID, " + o.delivered.size() + "/" + o.parcels + " delivered" : o.state.name();
    }
}`],
  ['c', 'Read the context map', 'Write `class ContextMap` with `void feeds(String upstream, String downstream, String relation)`, `java.util.Set<String> affectedBy(String context)` (all contexts that lie downstream directly or indirectly, without itself, sorted), but the influence **stops** at the relation `"ACL"`: the context with the ACL is itself affected (it has to adapt its translator), nothing behind it. And `java.util.List<String> cycles()`: all contexts that lie downstream of themselves (here every relation counts, also ACL), sorted.', `class ContextMap {
    void feeds(String upstream, String downstream, String relation) { }
    java.util.Set<String> affectedBy(String context) { return java.util.Set.of(); }
    java.util.List<String> cycles() { return java.util.List.of(); }
}`, `ContextMap m = new ContextMap();
m.feeds("catalog", "sales", "CUSTOMER_SUPPLIER");
m.feeds("sales", "shipping", "PUBLISHED");
m.feeds("shipping", "support", "CONFORMIST");
m.feeds("erp", "sales", "ACL");
checkEq(new TreeSet<>(Set.of("sales", "shipping", "support")), m.affectedBy("catalog"), "indirect too");
checkEq(new TreeSet<>(Set.of("sales")), m.affectedBy("erp"), "the ACL stops it");
checkEq(new TreeSet<>(), m.affectedBy("support"), "nobody behind support");
checkEq("[sales, shipping, support]", m.affectedBy("catalog").toString(), "sorted");
checkEq(List.of(), m.cycles(), "no cycle yet");
m.feeds("support", "sales", "ACL");
checkEq(List.of("sales", "shipping", "support"), m.cycles(), "a cycle");
checkEq("[sales, support]", m.affectedBy("shipping").toString(), "without itself, and it ends");
m.feeds("catalog", "shipping", "CONFORMIST");
checkEq("[sales, shipping, support]", m.affectedBy("catalog").toString(), "two ways");`, `class ContextMap {
    private record Edge(String to, String relation) {}
    private final java.util.Map<String, java.util.List<Edge>> edges = new java.util.TreeMap<>();
    void feeds(String upstream, String downstream, String relation) { edges.computeIfAbsent(upstream, k -> new java.util.ArrayList<>()).add(new Edge(downstream, relation)); }
    private java.util.Set<String> reach(String from, boolean stopAtAcl) {
        var seen = new java.util.TreeSet<String>();
        var expanded = new java.util.HashSet<String>();
        var todo = new java.util.ArrayDeque<String>(java.util.List.of(from));
        while (!todo.isEmpty()) {
            String c = todo.poll();
            if (!expanded.add(c)) continue;
            for (Edge e : edges.getOrDefault(c, java.util.List.of())) {
                seen.add(e.to());
                if (!(stopAtAcl && e.relation().equals("ACL"))) todo.add(e.to());
            }
        }
        return seen;
    }
    java.util.Set<String> affectedBy(String context) { var r = reach(context, true); r.remove(context); return r; }
    java.util.List<String> cycles() { return edges.keySet().stream().filter(c -> reach(c, false).contains(c)).toList(); }
}`],
],

'saga-outbox-cqrs-java': [
  ['m', 'What does a saga consist of?', ['One transaction over several databases', 'A chain of retries', 'A lock per service', 'Local transactions with compensations'], 3, 'Each step commits on its own; the way back consists of new actions.'],
  ['m', 'T1, T2 succeed, T3 fails. What runs?', ['C1, C2', 'C3, C2, C1', 'Only C3', 'C2, C1'], 3, 'Reverse order; T3 has not had an effect, so it needs no compensation.'],
  ['m', 'What is the pivot of a saga?', ['The first step', 'The slowest step', 'The compensation', 'The step after which there is no way back, only forward'], 3, 'Before it steps are compensable, after it retriable.'],
  ['m', 'Where does “send the parcel” belong in the sequence?', ['After the payment', 'At the very beginning', 'Before reserving the stock', 'Anywhere'], 0, 'It cannot be taken back, so it comes after the pivot.'],
  ['m', 'What distinguishes orchestration from choreography?', ['It needs no messages', 'It is always synchronous', 'One component knows the sequence and sends commands', 'It works without a database'], 2, 'In choreography, each one reacts to events and nobody knows the whole.'],
  ['m', 'When do you prefer choreography?', ['With ten steps and deadlines', 'With two or three simple reactions', 'When the state of each order must be visible in one place', 'With many compensations'], 1, 'Loose coupling is worth it as long as the flow remains easy to overlook.'],
  ['m', 'Why does the orchestrator store its state in a table?', ['For statistics', 'Because of the speed', 'So that it can go on after a restart', 'Because Spring requires it'], 2, 'Otherwise a deployment leaves half-finished orders behind.'],
  ['m', 'Which letter of ACID does a saga lack?', ['I: isolation', 'A: atomicity in the end', 'C: consistency in the end', 'D: durability'], 0, 'Others see intermediate states.'],
  ['m', 'What is a semantic lock?', ['A row lock', 'A mutex in Redis', 'A synchronized method', 'A state such as PENDING that marks something as in progress'], 3, 'Others can take it into account; nothing is blocked technically.'],
  ['m', 'The release arrives before the delayed reservation. What does the stock service do?', ['Ignore the release', 'Remember the release and refuse the reservation later', 'Reduce the stock', 'Throw away both messages'], 1, 'Without this tombstone the late reservation would remain for ever.'],
  ['m', 'What is the dual write problem?', ['Two threads write the same field', 'A row is written twice', 'Two systems are written without a common commit, and one write can fail', 'Two services share a table'], 2, 'Such as database and broker, or database and cache.'],
  ['m', 'Does `@TransactionalEventListener(AFTER_COMMIT)` guarantee that the message is sent?', ['No, the process can die between commit and sending', 'Yes, always', 'Only with Kafka', 'Only with @Async'], 0, 'The event then existed only in memory.'],
  ['m', 'What does the outbox relay do first?', ['Mark, then send', 'Send, wait for the confirmation, then mark', 'Delete, then send', 'Send and mark at the same moment'], 1, 'The other order could lose messages.'],
  ['m', 'What delivery guarantee does an outbox give?', ['At most once', 'Exactly once', 'At least once', 'None'], 2, 'Duplicates are possible; the receiver sorts them out by the id.'],
  ['m', 'What is `for update skip locked` good for in a relay?', ['It speeds up a single relay', 'It sorts the rows', 'It deletes sent rows', 'Several relays take different rows without waiting'], 3, 'Rows locked by another one are simply skipped.'],
  ['m', 'Where does the inbox entry of the receiver belong?', ['In the same transaction as its work', 'In a cache', 'In a second transaction afterwards', 'In the broker'], 0, 'Otherwise there is again a gap between work and memory.'],
  ['m', 'What does CQRS mean at its simplest level?', ['Two databases', 'Kafka between services', 'Aggregates for changing, projections for reading, same tables', 'Event sourcing'], 2, 'This costs nothing and is nearly always sensible.'],
  ['m', 'What do you have to expect with a separate read model?', ['It is always locked', 'It lags behind the writing side', 'It cannot be rebuilt', 'It needs XA'], 1, 'Show the user the result of their command directly, for example.'],
  ['m', 'What is stored in event sourcing?', ['The current state', 'Only errors', 'State and SQL statements', 'All events, from which the state is calculated'], 3, 'The state is a fold over the history.'],
  ['m', 'How do you prevent two writers from continuing the same old state in an event store?', ['Unique key (stream, sequence number)', 'synchronized', 'A time stamp', 'Sorting on reading'], 0, 'The second one fails and must decide again.'],
  ['o', `Deque<String> done = new ArrayDeque<>();
StringBuilder log = new StringBuilder();
for (String step : List.of("reserve", "charge", "ship")) {
    if (step.equals("ship")) { while (!done.isEmpty()) log.append("undo-").append(done.pop()).append(' '); break; }
    done.push(step);
}
System.out.println(log.toString().trim());`, ['undo-reserve undo-charge', 'undo-charge undo-reserve', 'undo-ship undo-charge undo-reserve', 'undo-charge'], 1, 'A stack gives the reverse order; the failed step is not included.'],
  ['o', `int[] free = {4};
Map<Integer, String> res = new HashMap<>(Map.of(17, "RESERVED"));
for (int i = 0; i < 2; i++)
    if ("RESERVED".equals(res.put(17, "RELEASED"))) free[0]++;
System.out.println(free[0]);`, ['4', '6', '5', '3'], 2, 'put returns the old value; the second time it is RELEASED and nothing is added.'],
  ['o', `int free = 4;
for (String msg : List.of("release 17", "release 17")) free++;
System.out.println(free);`, ['6', '5', '4', '2'], 0, 'Without a key, each duplicate invents a lamp.'],
  ['o', `Map<Integer, String> res = new HashMap<>();
StringBuilder log = new StringBuilder();
for (String m : List.of("release", "reserve")) {
    if (m.equals("release")) res.put(17, "RELEASED");
    else log.append(res.putIfAbsent(17, "RESERVED") == null ? "reserved" : "refused");
}
System.out.println(log + " " + res.get(17));`, ['reserved RESERVED', 'refused RESERVED', 'reserved RELEASED', 'refused RELEASED'], 3, 'The tombstone of the early release stops the late reservation.'],
  ['o', `List<String> db = new ArrayList<>(), broker = new ArrayList<>();
for (int id = 1; id <= 3; id++) {
    db.add("o" + id);
    if (id == 2) continue;          // the process dies here and is restarted
    broker.add("o" + id);
}
System.out.println(db.size() - broker.size());`, ['0', '1', '2', '3'], 1, 'Order 2 is saved, but nobody was told: the dual write.'],
  ['o', `List<Integer> outbox = new ArrayList<>(List.of(1, 2, 3)), broker = new ArrayList<>();
Set<Integer> sent = new HashSet<>();
for (int run = 1; run <= 2; run++)
    for (int id : outbox) {
        if (sent.contains(id)) continue;
        broker.add(id);
        if (run == 1 && id == 2) break;      // dies after sending, before marking
        sent.add(id);
    }
System.out.println(broker);`, ['[1, 2, 3]', '[1, 2, 1, 2, 3]', '[1, 2, 2, 3]', '[1, 3]'], 2, 'Message 2 was sent but not marked, so it is sent again.'],
  ['o', `Set<Integer> inbox = new HashSet<>();
int parcels = 0;
for (int id : List.of(1, 2, 2, 3, 1))
    if (inbox.add(id)) parcels++;
System.out.println(parcels);`, ['3', '5', '2', '4'], 0, 'add returns false for an id that is already known.'],
  ['o', `import java.util.*;
public class Main {
    sealed interface Event {}
    record Deposited(int amount) implements Event {}
    record Withdrew(int amount) implements Event {}
    public static void main(String[] args) {
        List<Event> events = List.of(new Deposited(100), new Withdrew(30), new Deposited(5));
        int balance = 0;
        for (Event e : events) balance += switch (e) { case Deposited(int a) -> a; case Withdrew(int a) -> -a; };
        System.out.println(balance + " " + events.size());
    }
}`, ['135 3', '75 3', '70 2', '75 1'], 1, 'The state is a fold over all events; the events themselves remain.'],
  ['o', `int snapshotSeq = 100, snapshotBalance = 700;
int[] later = {+50, -20, +5};
int balance = snapshotBalance;
for (int e : later) balance += e;
System.out.println((snapshotSeq + later.length) + " " + balance);`, ['103 35', '100 735', '3 735', '103 735'], 3, 'Only the events after the snapshot have to be read.'],
  ['o', `import java.util.*;
public class Main {
    record Row(int order, String customer, boolean paid, String tracking) {}
    static Map<Integer, Row> view = new TreeMap<>();
    static void on(String type, int order, String data) {
        Row r = view.getOrDefault(order, new Row(order, null, false, null));
        view.put(order, switch (type) {
            case "Placed" -> new Row(order, data, r.paid(), r.tracking());
            case "Paid" -> new Row(order, r.customer(), true, r.tracking());
            default -> new Row(order, r.customer(), r.paid(), data);
        });
    }
    public static void main(String[] args) {
        on("Paid", 17, ""); on("Placed", 17, "Ana");
        System.out.println(view.get(17));
    }
}`, ['Row[order=17, customer=Ana, paid=false, tracking=null]', 'Row[order=17, customer=null, paid=true, tracking=null]', 'Row[order=17, customer=Ana, paid=true, tracking=null]', 'null'], 2, 'Written this way, the projection copes with events of different services arriving in another order.'],
  ['o', `Map<String, Integer> size = new HashMap<>(Map.of("acc", 4));
int seenByA = size.get("acc"), seenByB = size.get("acc");
StringBuilder sb = new StringBuilder();
for (int seen : new int[]{seenByA, seenByB})
    sb.append(size.replace("acc", seen, seen + 1) ? "ok " : "conflict ");
System.out.println(sb + "" + size.get("acc"));`, ['ok conflict 5', 'ok ok 6', 'ok ok 5', 'conflict conflict 4'], 0, 'replace(key, old, new) is the compare-and-set that the unique sequence number gives in the database.'],
  ['o', `Set<Integer> paid = new TreeSet<>(Set.of(1, 2, 3, 4)), shipped = Set.of(1, 3);
paid.removeAll(shipped);
System.out.println("alarm " + paid);`, ['alarm [1, 3]', 'alarm [2, 4]', 'alarm []', 'alarm [1, 2, 3, 4]'], 1, 'Reconciliation: paid but not shipped.'],
  ['t', 'Explain the saga pattern with an example, including the order of the steps.', 'A saga replaces a transaction across services by a sequence of local transactions. For an order: reserve stock, charge the card, create the consignment, send the mail. If charging fails, the reservation is released by a compensation, and the order is marked as rejected. A compensation is a new action, for the reservation had been committed and visible.\nSteps that can be compensated come first, then the pivot, here the payment, which decides about success. After it come only steps that can be repeated until they succeed. So nobody needs to call back a parcel. All messages carry the order number and are handled idempotently, since they may arrive several times.'],
  ['t', 'Orchestration or choreography: how do you decide?', 'With choreography, services react to each other’s events. It is loose, and new listeners do not affect the sender. But the sequence is nowhere to be read, and with branches, deadlines and compensations it becomes confusing, up to cycles. It suits short flows and pure reactions such as statistics or mail.\nAn orchestrator sends commands and stores the state of each saga. One sees where an order is, can monitor deadlines, and changes the sequence in one place. It must not draw the business rules of the others to itself. I take it from about four steps on, or as soon as money and compensations are involved; between contexts I still publish events.'],
  ['t', 'What happens to isolation in a saga, and what can you do about it?', 'After each local commit others see the intermediate state: a reserved article, a booking that will later be taken back. Another saga can decide on its basis, so there are lost updates and dirty reads at the level of business logic.\nCounter-measures are semantic locks, that is states such as PENDING with a time limit, which other operations take into account; commutative changes in place of absolute values; reading again and checking the version before the critical step; and ordering the steps so that the risky one comes late. The user interface should show the intermediate state honestly. If none of this is acceptable, the data belong into one service with one transaction.'],
  ['t', 'What is the dual write problem, and how does the outbox solve it?', 'If an application writes to its database and then sends a message, it can die in between; then the state exists without the message. In the opposite order, a message may exist for something that was rolled back. No exception handling helps, because the process is no longer there, and the broker does not take part in the database transaction.\nWith the outbox, the message is stored as a row in the same database and the same transaction as the change. A relay reads unsent rows, sends them and marks them after the confirmation. If it dies in between, it sends again. So nothing is lost, duplicates are possible, and the receivers have to recognise them by the message id.'],
  ['t', 'How do you make a message consumer idempotent?', 'Best is an operation that is idempotent by nature, such as “set status to paid” or an upsert by business key. Where this is not possible, the receiver keeps an inbox table with the message id as the primary key. It inserts the id and does its work in **one** transaction; if the insert fails because of the unique key, the message was already processed and is only acknowledged.\nIt is important that memory and work are committed together: a cache or a separate transaction leaves a gap again. External effects, such as a call to a payment provider, need an idempotency key there. Old entries are deleted after a time that is longer than any possible repetition.'],
  ['t', 'What is CQRS, and when is it exaggerated?', 'CQRS separates the model for changes from that for queries. Writing goes through aggregates that check rules; reading takes a shape that suits the screen. At the simplest level both use the same tables, and only the code differs. At higher levels there are own read tables or another store, fed by events.\nThat helps if queries combine data of several services, or reading and writing have very different load. The price is delay, more code and the need to rebuild and monitor the projections. For a normal application with one database, projections by SQL are sufficient; building a second store with Kafka for a list of 5 000 rows is exaggerated.'],
  ['t', 'What are the advantages and disadvantages of event sourcing?', 'All changes are stored as facts in order; the state is calculated from them. So there is a complete audit, each earlier state can be reconstructed, and new evaluations can be built from old events. Writing is simple appending, conflicts are found by the sequence number.\nOn the other side, every query needs a projection, long streams need snapshots, and events of old versions have to be readable for years, by upcasting. Deleting personal data conflicts with unchangeability and needs tricks such as encryption with a key per person. The team must learn a new way of thinking. I would use it for single contexts whose history has business value, such as accounts, not for everything.'],
  ['t', 'How do you test a saga?', 'First the normal way and each business refusal: no stock, payment refused. Then the technical failures, systematically: the orchestrator is stopped after each step, before and after storing the state, and restarted; at the end an invariant must hold, for example “either parcel and payment, or neither, and the stock is right”.\nBesides, every message is delivered twice, and answers arrive late or in another order, in particular the compensation before the delayed step. These tests run fast with fakes in memory, since services are behind ports. In addition a few tests with real database and broker in containers, and in production a reconciliation job as a last check.'],
  ['t', 'How do polling, change data capture and Spring Modulith differ as ways to empty an outbox?', 'With polling, a scheduled job reads unsent rows, sends them and marks them. It is little code, works with every database, adds a delay up to the interval, and causes a small constant load. Several instances share the work with `skip locked`.\nChange data capture, for example with Debezium, reads the transaction log of the database. It is fast and needs no queries, but Kafka Connect must be operated, and the database must allow access to the log. Spring Modulith stores a publication per listener in the transaction, processes it after the commit, can repeat open ones and send events to a broker with `@Externalized`. For Spring applications it is the least effort.'],
  ['t', 'A compensation fails permanently. What do you do?', 'A compensation is retriable by definition: it is repeated with growing intervals until it succeeds. For technical failures this is enough. So it should be built in such a way that it can hardly be refused for business reasons: releasing a reservation should never depend on the opening hours.\nIf it does not succeed after an agreed time, the saga goes into a state such as `NEEDS_ATTENTION`, and a person receives a task with all information and a way to continue or close it. An alarm on the age of open sagas is necessary, since otherwise nobody notices. There is no compensation for compensations; whoever plans this makes the system harder to understand, not more reliable.'],
  ['c', 'A saga runner', 'Write `class Saga` with `Saga step(String name, java.util.function.BooleanSupplier action, Runnable compensation)` (`compensation == null`: nothing to undo) and `java.util.List<String> run()`. The steps run in order. If an action returns `false` or throws a `RuntimeException`, the compensations of the **successful** steps run in reverse order; one that throws is tried up to 3 times, then the entry `"STUCK name"` is noted and the others still run. Protocol: `"name ok"`, `"name failed"`, `"undo name"`, `"STUCK name"`.', `class Saga {
    Saga step(String name, java.util.function.BooleanSupplier action, Runnable compensation) { return this; }
    java.util.List<String> run() { return java.util.List.of(); }
}`, `List<String> fx = new ArrayList<>();
checkEq(List.of("a ok", "b ok"), new Saga().step("a", () -> true, () -> fx.add("ua")).step("b", () -> true, null).run(), "all good");
checkEq(List.of(), fx, "no compensation on success");
checkEq(List.of("a ok", "b ok", "c failed", "undo b", "undo a"), new Saga().step("a", () -> true, () -> fx.add("ua")).step("b", () -> true, () -> fx.add("ub")).step("c", () -> false, () -> fx.add("uc")).step("d", () -> { fx.add("d"); return true; }, null).run(), "reverse order, d never runs");
checkEq(List.of("ub", "ua"), fx, "c is not compensated");
checkEq(List.of("a ok", "n ok", "x failed", "undo a"), new Saga().step("a", () -> true, () -> {}).step("n", () -> true, null).step("x", () -> { throw new IllegalStateException("timeout"); }, () -> {}).run(), "an exception is a failure; null has no entry");
int[] tries = {0, 0};
checkEq(List.of("a ok", "b ok", "x failed", "STUCK b", "undo a"), new Saga()
    .step("a", () -> true, () -> { if (++tries[0] < 3) throw new RuntimeException("net"); })
    .step("b", () -> true, () -> { tries[1]++; throw new RuntimeException("net"); })
    .step("x", () -> false, null).run(), "retry, stuck, go on");
checkEq("3 3", tries[0] + " " + tries[1], "three attempts each");`, `class Saga {
    private record Step(String name, java.util.function.BooleanSupplier action, Runnable undo) {}
    private final java.util.List<Step> steps = new java.util.ArrayList<>();
    Saga step(String name, java.util.function.BooleanSupplier action, Runnable compensation) { steps.add(new Step(name, action, compensation)); return this; }
    java.util.List<String> run() {
        java.util.List<String> log = new java.util.ArrayList<>();
        java.util.Deque<Step> done = new java.util.ArrayDeque<>();
        for (Step s : steps) {
            boolean ok;
            try { ok = s.action().getAsBoolean(); } catch (RuntimeException e) { ok = false; }
            log.add(s.name() + (ok ? " ok" : " failed"));
            if (!ok) {
                while (!done.isEmpty()) { Step d = done.pop(); if (d.undo() != null) log.add(undo(d) ? "undo " + d.name() : "STUCK " + d.name()); }
                break;
            }
            done.push(s);
        }
        return log;
    }
    private static boolean undo(Step s) {
        for (int i = 0; i < 3; i++) try { s.undo().run(); return true; } catch (RuntimeException e) { /* try again */ }
        return false;
    }
}`],
  ['c', 'Outbox relay', 'Write `class Relay` with constructor `Relay(java.util.function.Consumer<String> broker, int batch)`, `long add(String key, String payload)` (ids 1, 2, …), `int run()` and `java.util.List<Long> open()`. `run` sends open rows by id, at most `batch` successful ones, as `"id|key|payload"`, and returns the number of successes. If the broker throws for a row, the row stays open, and later rows with the **same key** are skipped in this run (order per key!); rows with other keys go on. After 3 failed runs a row counts as dead: it leaves `open()`, appears in `java.util.List<Long> dead()`, and its key is free again for the next run.', `class Relay {
    Relay(java.util.function.Consumer<String> broker, int batch) { }
    long add(String key, String payload) { return 0; }
    int run() { return 0; }
    java.util.List<Long> open() { return java.util.List.of(); }
    java.util.List<Long> dead() { return java.util.List.of(); }
}`, `List<String> got = new ArrayList<>();
Set<String> broken = new HashSet<>();
Relay r = new Relay(m -> { if (broken.contains(m.split("\\\\|")[2])) throw new IllegalStateException("no"); got.add(m); }, 10);
checkEq(1L, r.add("a", "p1"), "first id");
r.add("b", "p2"); r.add("a", "p3");
checkEq(3, r.run(), "all three");
checkEq(List.of("1|a|p1", "2|b|p2", "3|a|p3"), got, "in order");
checkEq(0, r.run(), "marked as sent");
got.clear(); broken.add("bad");
r.add("a", "bad"); r.add("a", "p5"); r.add("b", "p6");
checkEq(1, r.run(), "only the other key");
checkEq(List.of("6|b|p6"), got, "p5 must not overtake");
checkEq(List.of(4L, 5L), r.open(), "both stay open");
r.run(); checkEq(List.of(), r.dead(), "two failures");
checkEq(0, r.run(), "third failure");
checkEq(List.of(4L), r.dead(), "dead now");
checkEq(1, r.run(), "p5 is free");
checkEq(List.of(), r.open(), "nothing open");
Relay small = new Relay(got::add, 2);
for (int i = 0; i < 5; i++) small.add("k", "x");
checkEq("2 2 1 0", small.run() + " " + small.run() + " " + small.run() + " " + small.run(), "batches");`, `class Relay {
    private static class Row { final long id; final String key, payload; int failures; Row(long id, String key, String payload) { this.id = id; this.key = key; this.payload = payload; } }
    private final java.util.function.Consumer<String> broker; private final int batch;
    private final java.util.List<Row> open = new java.util.ArrayList<>();
    private final java.util.List<Long> dead = new java.util.ArrayList<>();
    private long last;
    Relay(java.util.function.Consumer<String> broker, int batch) { this.broker = broker; this.batch = batch; }
    long add(String key, String payload) { open.add(new Row(++last, key, payload)); return last; }
    int run() {
        int sent = 0;
        var blocked = new java.util.HashSet<String>();
        for (var it = open.iterator(); it.hasNext() && sent < batch; ) {
            Row r = it.next();
            if (blocked.contains(r.key)) continue;
            try { broker.accept(r.id + "|" + r.key + "|" + r.payload); it.remove(); sent++; }
            catch (RuntimeException e) {
                blocked.add(r.key);
                if (++r.failures == 3) { it.remove(); dead.add(r.id); }
            }
        }
        return sent;
    }
    java.util.List<Long> open() { return open.stream().map(r -> r.id).toList(); }
    java.util.List<Long> dead() { return java.util.List.copyOf(dead); }
}`],
  ['c', 'Event store with projection', 'Write `class EventStore` with `void append(String stream, int expected, String... events)` (`expected` = number of events so far; otherwise `java.util.ConcurrentModificationException`, and nothing is written), `java.util.List<String> read(String stream, int from)` (from index `from`), and `void subscribe(java.util.function.BiConsumer<String, String> projection)`: a new projection first receives **all** old events in the global order of writing, then each new one after it has been stored. A projection that throws must neither prevent the writing nor disturb the others; it gets no further events.', `class EventStore {
    private final java.util.Map<String, java.util.List<String>> streams = new java.util.HashMap<>();
    void append(String stream, int expected, String... events) { streams.computeIfAbsent(stream, k -> new java.util.ArrayList<>()).addAll(java.util.List.of(events)); }
    java.util.List<String> read(String stream, int from) { return streams.get(stream); }
    void subscribe(java.util.function.BiConsumer<String, String> projection) { }
}`, `EventStore s = new EventStore();
s.append("a", 0, "opened", "+100");
s.append("b", 0, "opened");
s.append("a", 2, "-30");
checkEq(List.of("-30"), s.read("a", 2), "from index 2");
checkEq(List.of(), s.read("zzz", 0), "unknown stream");
try { s.append("a", 2, "x", "y"); check(false, "conflict"); } catch (ConcurrentModificationException e) { check(true, "refused"); }
checkEq(3, s.read("a", 0).size(), "nothing written on conflict");
List<String> log = new ArrayList<>();
s.subscribe((st, e) -> log.add(st + ":" + e));
checkEq(List.of("a:opened", "a:+100", "b:opened", "a:-30"), log, "replay in global order");
int[] calls = {0};
s.subscribe((st, e) -> { if (++calls[0] == 5) throw new IllegalStateException("bug"); });
List<String> later = new ArrayList<>();
s.subscribe((st, e) -> later.add(e));
s.append("b", 1, "+5", "+6");
checkEq(6, log.size(), "new events arrive");
checkEq(6, later.size(), "others are not disturbed");
checkEq(5, calls[0], "the broken one is taken out");
checkEq(List.of("opened", "+5", "+6"), s.read("b", 0), "written in spite of the bug");
try { s.read("b", 0).clear(); } catch (UnsupportedOperationException e) { /* fine */ }
checkEq(3, s.read("b", 0).size(), "history cannot be changed from outside");`, `class EventStore {
    private record Entry(String stream, String event) {}
    private final java.util.List<Entry> log = new java.util.ArrayList<>();
    private final java.util.List<java.util.function.BiConsumer<String, String>> projections = new java.util.ArrayList<>();
    void append(String stream, int expected, String... events) {
        int size = read(stream, 0).size();
        if (size != expected) throw new java.util.ConcurrentModificationException("expected " + expected + ", is " + size);
        var fresh = java.util.Arrays.stream(events).map(e -> new Entry(stream, e)).toList();
        log.addAll(fresh);
        projections.removeIf(p -> !feed(p, fresh));
    }
    java.util.List<String> read(String stream, int from) { return log.stream().filter(e -> e.stream().equals(stream)).skip(from).map(Entry::event).toList(); }
    void subscribe(java.util.function.BiConsumer<String, String> projection) { if (feed(projection, java.util.List.copyOf(log))) projections.add(projection); }
    private static boolean feed(java.util.function.BiConsumer<String, String> p, java.util.List<Entry> entries) {
        try { for (Entry e : entries) p.accept(e.stream(), e.event()); return true; }
        catch (RuntimeException e) { return false; }
    }
}`],
],

'service-contracts': [
  ['m', 'What belongs to the contract of a service?', ['Only the URL', 'Only the OpenAPI file', 'The source code', 'Structure, meaning and promises about operation'], 3, 'Whether an amount is in cents is not in the type, but it is part of the agreement.'],
  ['m', 'What does Hyrum’s law say?', ['Every observable behaviour will be relied on by somebody', 'APIs double every two years', 'Every service needs three versions', 'Documentation is always out of date'], 0, 'With enough users, even the undocumented becomes a contract.'],
  ['m', 'What does “backward compatible” mean?', ['The old reader understands new data', 'One can go back to the old version', 'Both use the same library', 'The new reader understands old data'], 3, 'Forward compatible is the opposite direction.'],
  ['m', 'Why do you need both directions during a rolling update?', ['Because Kubernetes demands it', 'Because of the logs', 'Because the database is locked', 'Because old and new instances run at the same time'], 3, 'Each may receive data from the other.'],
  ['m', 'Which change to a response is safe for a tolerant reader?', ['A new field', 'Removing a field', 'Another type', 'A new meaning for the same field'], 0, 'Unknown fields are ignored.'],
  ['m', 'Which change to a request is safe?', ['A new required field', 'A smaller range of values', 'A new optional field', 'A required field gets another type'], 2, 'Old clients simply do not send it.'],
  ['m', 'A response gets a new enum value. What happens with a Jackson reader without precautions?', ['The field becomes null', 'The whole message fails', 'The first constant is taken', 'The value is ignored'], 1, 'InvalidFormatException; from a queue it becomes a poison message.'],
  ['m', 'What does `@JsonEnumDefaultValue` need in order to work?', ['Nothing else', 'An abstract method', 'Bean Validation', 'The feature READ_UNKNOWN_ENUM_VALUES_USING_DEFAULT_VALUE'], 3, 'The annotation alone has no effect.'],
  ['m', 'What does Jackson 3 do with unknown fields by default?', ['It throws an exception', 'It ignores them', 'It stores them in a map', 'It logs a warning'], 1, 'In Jackson 2, the plain ObjectMapper failed on them.'],
  ['m', 'A field that you need is missing in the JSON. Where should this be noticed?', ['Three services further on', 'In the database', 'At the border, when reading', 'Never'], 2, 'For example in the compact constructor of the record.'],
  ['m', 'What is the order in “expand and contract”?', ['Offer both, switch the consumers, remove the old one', 'Remove, add, switch', 'Switch the consumers, then add', 'All at once at night'], 0, 'Each release is compatible with the one before it.'],
  ['m', 'When is a new API version really needed?', ['With every release', 'For each new field', 'When the documentation changes', 'When the meaning changes in a way that cannot be expressed by adding'], 3, 'Compatible changes need no version.'],
  ['m', 'How should an old version live on next to the new one?', ['As a copy of the whole service', 'As a thin translation onto the new model', 'With its own database', 'Not tested any more'], 1, 'Then the logic exists only once.'],
  ['m', 'What is the weakness of large end-to-end tests?', ['They are too fast', 'They test only the structure', 'They are slow, unstable, and check only one combination of versions', 'They need no environment'], 2, 'They also report late and to the wrong team.'],
  ['m', 'Who formulates the expectations in consumer-driven contracts?', ['The consumer', 'The provider', 'The architect', 'The database administrator'], 0, 'So the provider knows who needs which field.'],
  ['m', 'What does the provider do with the contract?', ['It starts it as a stub', 'It replays the requests against its real service', 'It publishes it on the website', 'It generates its database'], 1, 'The stub is for the consumer.'],
  ['m', 'Why does a contract contain patterns such as “integer” rather than the value 5?', ['Because JSON has no numbers', 'Because it is shorter', 'So that it does not break when data change', 'Because Pact demands it'], 2, 'What matters is what the consumer relies on.'],
  ['m', 'What does Pact’s `can-i-deploy` answer?', ['Whether the tests are fast enough', 'Whether the pod has enough memory', 'Whether the code is formatted', 'Whether this version fits with the versions in the target environment'], 3, 'The broker knows which pairs have been verified.'],
  ['m', 'What can a service mesh **not** do for you?', ['Know whether a POST may be repeated', 'Encrypt the traffic', 'Send 5 % to a new version', 'Collect metrics'], 0, 'This is knowledge of the application.'],
  ['m', 'The client code makes 3 attempts, the mesh as well. How many calls reach a failing service at most?', ['3', '6', '9', '27'], 2, 'They multiply; so retry on one level only.'],
  ['o', `Map<String, Object> json = Map.of("sku", "lamp", "quantity", 5);
Object qty = json.get("qty");
int n = qty == null ? 0 : (int) qty;
System.out.println(n);`, ['5', '0', 'null', 'It throws an exception'], 1, 'The renamed field is quietly read as 0, which looks like “sold out”.'],
  ['o', `Map<String, Object> json = Map.of("sku", "lamp", "quantity", 5);
Object v = json.containsKey("quantity") ? json.get("quantity") : json.get("qty");
Map<String, Object> old = Map.of("sku", "lamp", "qty", 7);
Object w = old.containsKey("quantity") ? old.get("quantity") : old.get("qty");
System.out.println(v + " " + w);`, ['5 null', 'null 7', '5 7', '7 5'], 2, 'During the migration the reader understands both names.'],
  ['o', `import java.util.*;
public class Main {
    enum Status { PLACED, PAID, UNKNOWN }
    static Status parse(String s) {
        return Arrays.stream(Status.values()).filter(x -> x.name().equals(s)).findFirst().orElse(Status.UNKNOWN);
    }
    public static void main(String[] args) {
        System.out.println(parse("PAID") + " " + parse("SHIPPED"));
    }
}`, ['PAID UNKNOWN', 'PAID SHIPPED', 'PAID null', 'It throws an exception'], 0, 'A new value becomes UNKNOWN; nothing falls over.'],
  ['o', `import java.util.*;
public class Main {
    enum Status { PLACED, PAID }
    public static void main(String[] args) {
        try { System.out.println(Status.valueOf("SHIPPED")); }
        catch (IllegalArgumentException e) { System.out.println("message lost"); }
    }
}`, ['null', 'SHIPPED', 'PLACED', 'message lost'], 3, 'valueOf throws for unknown names.'],
  ['o', `Set<String> before = Set.of("PLACED", "PAID"), after = Set.of("PLACED", "PAID", "SHIPPED");
boolean safeAsRequest = after.containsAll(before);
boolean safeAsResponse = before.containsAll(after);
System.out.println(safeAsRequest + " " + safeAsResponse);`, ['true true', 'true false', 'false true', 'false false'], 1, 'Accepting more is safe, sending more is not.'],
  ['o', `Set<String> needs = Set.of("sku", "quantity");
List<Set<String>> versions = List.of(Set.of("sku", "qty"), Set.of("sku", "qty", "quantity"), Set.of("sku", "quantity"));
StringBuilder sb = new StringBuilder();
for (Set<String> v : versions) sb.append(v.containsAll(needs) ? "ok " : "stop ");
System.out.println(sb.toString().trim());`, ['ok ok stop', 'stop stop ok', 'stop ok ok', 'ok ok ok'], 2, 'The consumer that has switched works from the expand version on.'],
  ['o', `Map<String, Set<String>> uses = new TreeMap<>();
uses.put("order", Set.of("sku", "quantity"));
uses.put("website", Set.of("sku", "shelf"));
Set<String> free = new TreeSet<>(Set.of("sku", "quantity", "shelf", "fax", "color"));
uses.values().forEach(free::removeAll);
System.out.println(free);`, ['[color, fax]', '[quantity, shelf]', '[sku]', '[]'], 0, 'Contracts show which fields may change freely.'],
  ['o', `int code = 3, mesh = 3, calls = 0;
for (int i = 0; i < code; i++)
    for (int j = 0; j < mesh; j++)
        calls++;
System.out.println(calls);`, ['6', '3', '27', '9'], 3, 'Retries on two levels multiply the load on a service that is already struggling.'],
  ['o', `double one = 0.99;
int services = 20;
System.out.println(Math.round(Math.pow(one, services) * 100) + " %");`, ['99 %', '82 %', '80 %', '20 %'], 1, 'If each service is stable in 99 % of the runs, every fifth or sixth common run is red.'],
  ['o', `import java.util.*;
public class Main {
    record View(String sku, int quantity) {
        View { Objects.requireNonNull(sku, "sku is missing"); }
    }
    public static void main(String[] args) {
        try { new View(null, 5); System.out.println("accepted"); }
        catch (NullPointerException e) { System.out.println(e.getMessage()); }
    }
}`, ['accepted', 'null', 'sku is missing', 'View[sku=null, quantity=5]'], 2, 'The error is noticed at the border, with a clear message.'],
  ['o', `List<String> calls = List.of("order qty", "website quantity", "order qty", "partner qty");
Map<String, Integer> old = new TreeMap<>();
for (String c : calls) {
    String[] p = c.split(" ");
    if (p[1].equals("qty")) old.merge(p[0], 1, Integer::sum);
}
System.out.println(old);`, ['{order=2, partner=1}', '{order=1, partner=1}', '{website=1}', '{order=2, website=1}'], 0, 'Measuring shows who still uses the old field, also outside your own repositories.'],
  ['o', `Map<String, String> v1 = Map.of("price", "int"), v2 = Map.of("price", "string");
String result = v1.keySet().equals(v2.keySet()) ? "same fields" : "other fields";
System.out.println(result + ", " + (v1.equals(v2) ? "compatible" : "type changed"));`, ['other fields, type changed', 'same fields, type changed', 'same fields, compatible', 'other fields, compatible'], 1, 'A check of names only is not enough; the type also belongs to the contract.'],
  ['t', 'Explain backward and forward compatibility with an example for events.', 'Backward compatible means that a new reader can process old data; forward compatible, that an old reader can process new data. If the event `OrderPlaced` gets an optional field `couponCode`, both hold: new readers find no value in old events and use a default, old readers ignore the field in new events.\nWith events both matter, because producers and consumers are updated in any order, and old events remain in the topic for a long time and may be read again. A new required field without a default breaks the first direction, removing a needed field breaks the second. A schema registry can check this on registering, in the mode FULL for both.'],
  ['t', 'Why is the same change safe in a request but dangerous in a response?', 'What counts is who reads. In a request the provider is the reader and the clients are old. It may accept more, for instance further values or optional fields, since no old client sends them. It must not demand more, as old clients do not know about it.\nIn a response the consumers are the readers. The provider may add fields, which tolerant readers ignore, but must not remove any or send values which the old ones do not know. So a further enum value is harmless in a request and breaks readers in a response. For this reason tools compare both directions separately, and types that are used in both should be separated.'],
  ['t', 'Describe how to rename a field in an API that ten teams use.', 'I do it in three steps. First the provider sends both fields and accepts both in requests; the old one is marked as deprecated in the OpenAPI file and by a header with an end date. This release is compatible, nobody needs to act at once.\nThen the teams switch, each with its own release. By contracts or by logs with the client name I see who still uses the old field, and remind them. Only when nobody is left, or the announced date has come, the old field is removed, perhaps after a short trial switch-off. During the whole time each version can be rolled back. A single common release would be a risk for all ten teams.'],
  ['t', 'What is a tolerant reader, and where does tolerance end?', 'A tolerant reader takes only what it needs from a message and ignores the rest. In Java it has its own small record with a few fields instead of generated classes for the complete schema. New fields, another order or additional enum values do not disturb it, if there is a value for unknown ones.\nTolerance ends where data are needed that are missing or have an impossible form. This has to be reported at once at the border, with a clear message, rather than letting null or 0 wander through the system. An unknown status should not be treated as a known one either. So: generous with what is superfluous, strict with what is necessary.'],
  ['t', 'How do consumer-driven contracts work, and what do they not replace?', 'Each consumer describes by examples which requests it sends and which parts of the response it needs. From this a stub is created against which the client is tested, and a verification that runs in the provider’s pipeline against its real service. If the provider removes a field that somebody needs, its build turns red before the release.\nThey do not replace functional tests of the provider, since they do not check whether the content is right, nor monitoring or a few end-to-end tests of the most important paths. They also do not help with unknown external users, who write no contracts. And they need discipline: only what is needed, with patterns in place of exact values.'],
  ['t', 'Why not just test all services together in one environment?', 'A common environment with many services is rarely stable, as all teams use it for unfinished states. Tests through many services take long, fail for unrelated reasons, and the search for the cause costs hours. With twenty services that are each fine in 99 % of cases, almost every fifth run fails.\nBesides, they check just one combination of versions, while in production others will meet. Contract tests check each pair separately, in seconds, and the broker knows for which versions this holds. I would keep a handful of end-to-end tests for paths such as the checkout, and test in production with canary releases and monitoring.'],
  ['t', 'When do you introduce a new version of an API, and how do you run two at the same time?', 'Only for a change that cannot be made compatible, above all if the meaning changes: one address becomes several, net becomes gross. Additions need no new version. The version is in the path, a header or the media type; in Spring 7 the mapping has a `version` attribute for this.\nThe logic should exist only once. The controller of the old version translates requests and responses to the new model. Both have tests and documentation, and the use of the old one is measured. An end date is announced from the start, with `Deprecation` and `Sunset`. For external partners it is long, often a year or more, for internal teams a few weeks.'],
  ['t', 'What does a service mesh do, and when is it worthwhile?', 'A mesh moves network functions out of the application into proxies next to the services or on the node, controlled centrally. It gives mutual TLS with identities, uniform metrics, timeouts and retries, and the splitting of traffic for canary releases, independent of the programming language.\nIt costs latency, memory, operation and know-how. It is worthwhile with many services in several languages and strict security demands. For a handful of Spring services, libraries and the platform are enough. In any case, business knowledge remains in the code: which calls may be repeated, what a fallback looks like, whether versions are compatible. And retries should be configured at one level only.'],
  ['t', 'A colleague says: “Nobody uses this field, I have searched all repositories.” What do you answer?', 'The search only finds users whose code we have. Partners, evaluations, scripts and mobile apps with old versions are missing, and generic access, such as passing on the whole JSON, is not found either. What counts is what happens at run time.\nI would measure for some weeks who calls the resource, by client name or token, and ask those. Then the field is marked as deprecated with a date, and shortly before it is left out on trial for a few minutes. If nobody reports and the errors at the consumers do not rise, it is removed, with the possibility of bringing it back quickly. For internal consumers, contracts would show at once whether someone needs it.'],
  ['t', 'How do you ensure in the pipeline that no breaking change is released by mistake?', 'The first level is a comparison of schemas: the OpenAPI, Protobuf or Avro file is compared with the last released state, and the build fails on breaking changes, separately for requests and responses. For events the schema registry does this when a schema is registered.\nThe second level are contracts for the important consumers, verified in the provider’s build; a question to the broker, whether this version fits with those in production, comes directly before the deployment. The third level is a canary release with observation of the error rates of the consumers. An intended break needs an explicit exception in the pipeline, so that it is a decision and not an accident.'],
  ['c', 'Compatibility check', 'Write `class Compat` with `static java.util.List<String> check(boolean response, java.util.Map<String, String> before, java.util.Map<String, String> after)`. A field maps to its type; a `?` at the end means optional (`"int?"`). Report breaking changes, sorted by field: response: `"x removed"`, `"x may be missing"` (required → optional); request: `"x required"` (new required, or optional → required); both: `"x int -> string"` (base type changed, then no further message for this field). Everything else is safe.', `class Compat {
    static java.util.List<String> check(boolean response, java.util.Map<String, String> before, java.util.Map<String, String> after) {
        java.util.List<String> out = new java.util.ArrayList<>();
        for (String f : new java.util.TreeSet<>(before.keySet())) if (!after.containsKey(f)) out.add(f + " removed");
        return out;
    }
}`, `var v1 = Map.of("sku", "string", "qty", "int", "note", "string?");
checkEq(List.of(), Compat.check(true, v1, v1), "same");
checkEq(List.of(), Compat.check(true, v1, Map.of("sku", "string", "qty", "int", "note", "string?", "shelf", "string")), "response: new field");
checkEq(List.of("shelf required"), Compat.check(false, v1, Map.of("sku", "string", "qty", "int", "note", "string?", "shelf", "string")), "request: new required field");
checkEq(List.of(), Compat.check(false, v1, Map.of("sku", "string", "qty", "int", "note", "string?", "shelf", "string?")), "request: new optional field");
checkEq(List.of("qty removed"), Compat.check(true, v1, Map.of("sku", "string", "quantity", "int", "note", "string?")), "response: rename");
checkEq(List.of("quantity required"), Compat.check(false, v1, Map.of("sku", "string", "quantity", "int", "note", "string?")), "request: rename");
checkEq(List.of("note required"), Compat.check(false, v1, Map.of("sku", "string", "qty", "int?", "note", "string")), "request: optional becomes required");
checkEq(List.of("qty may be missing"), Compat.check(true, v1, Map.of("sku", "string", "qty", "int?", "note", "string")), "response: the other way round");
checkEq(List.of("qty int -> string", "sku string -> int"), Compat.check(true, v1, Map.of("sku", "int", "qty", "string?", "note", "string?")), "types, sorted, one message each");`, `class Compat {
    private static boolean optional(String t) { return t.endsWith("?"); }
    private static String base(String t) { return optional(t) ? t.substring(0, t.length() - 1) : t; }
    static java.util.List<String> check(boolean response, java.util.Map<String, String> before, java.util.Map<String, String> after) {
        java.util.List<String> out = new java.util.ArrayList<>();
        var names = new java.util.TreeSet<>(before.keySet());
        names.addAll(after.keySet());
        for (String f : names) {
            String a = before.get(f), b = after.get(f);
            if (a == null) { if (!response && !optional(b)) out.add(f + " required"); }
            else if (b == null) { if (response) out.add(f + " removed"); }
            else if (!base(a).equals(base(b))) out.add(f + " " + base(a) + " -> " + base(b));
            else if (response && !optional(a) && optional(b)) out.add(f + " may be missing");
            else if (!response && optional(a) && !optional(b)) out.add(f + " required");
        }
        return out;
    }
}`],
  ['c', 'can-i-deploy', 'A small contract broker: write `class Broker` with `void verified(String consumer, String consumerVersion, String provider, String providerVersion, boolean ok)`, `void deployed(String service, String version)` (replaces the former version) and `java.util.List<String> canDeploy(String service, String version)`. The result lists the obstacles, sorted: for each service in production with which `service` has **ever** exchanged a contract (in either role, any version), the pair (this version, its version in production) must have been verified successfully; otherwise `"stock 2.3: failed"` or `"stock 2.3: not verified"`. The last result of a pair counts. Services that are not in production do not matter.', `class Broker {
    void verified(String consumer, String consumerVersion, String provider, String providerVersion, boolean ok) { }
    void deployed(String service, String version) { }
    java.util.List<String> canDeploy(String service, String version) { return java.util.List.of(); }
}`, `Broker b = new Broker();
checkEq(List.of(), b.canDeploy("order", "1.8"), "alone in the world");
b.verified("order", "1.8", "stock", "2.3", true);
checkEq(List.of(), b.canDeploy("order", "1.8"), "stock is not in production");
b.deployed("stock", "2.3");
checkEq(List.of(), b.canDeploy("order", "1.8"), "verified");
checkEq(List.of("stock 2.3: not verified"), b.canDeploy("order", "1.9"), "new version, nobody has checked");
b.verified("order", "1.9", "stock", "2.3", false);
checkEq(List.of("stock 2.3: failed"), b.canDeploy("order", "1.9"), "checked and broken");
b.verified("order", "1.9", "stock", "2.3", true);
checkEq(List.of(), b.canDeploy("order", "1.9"), "the last result counts");
b.deployed("order", "1.8"); b.deployed("website", "7");
b.verified("website", "7", "stock", "2.4", false);
b.verified("order", "1.8", "stock", "2.4", true);
checkEq(List.of("website 7: failed"), b.canDeploy("stock", "2.4"), "the provider asks too");
checkEq(List.of("order 1.8: not verified", "website 7: not verified"), b.canDeploy("stock", "2.5"), "sorted");
b.deployed("mail", "1");
checkEq(List.of("order 1.8: not verified", "website 7: not verified"), b.canDeploy("stock", "2.5"), "mail has no contract with stock");
b.deployed("order", "1.9"); b.verified("order", "1.9", "stock", "2.5", true);
checkEq(List.of("website 7: not verified"), b.canDeploy("stock", "2.5"), "deployed replaces");`, `class Broker {
    private final java.util.Map<String, Boolean> results = new java.util.HashMap<>();
    private final java.util.Map<String, java.util.Set<String>> partners = new java.util.HashMap<>();
    private final java.util.Map<String, String> production = new java.util.HashMap<>();
    private static String key(String a, String av, String b, String bv) { return a + "@" + av + "|" + b + "@" + bv; }
    void verified(String consumer, String consumerVersion, String provider, String providerVersion, boolean ok) {
        results.put(key(consumer, consumerVersion, provider, providerVersion), ok);
        results.put(key(provider, providerVersion, consumer, consumerVersion), ok);
        partners.computeIfAbsent(consumer, k -> new java.util.TreeSet<>()).add(provider);
        partners.computeIfAbsent(provider, k -> new java.util.TreeSet<>()).add(consumer);
    }
    void deployed(String service, String version) { production.put(service, version); }
    java.util.List<String> canDeploy(String service, String version) {
        java.util.List<String> out = new java.util.ArrayList<>();
        for (String p : partners.getOrDefault(service, java.util.Set.of())) {
            String live = production.get(p);
            if (live == null) continue;
            Boolean ok = results.get(key(service, version, p, live));
            if (ok == null) out.add(p + " " + live + ": not verified");
            else if (!ok) out.add(p + " " + live + ": failed");
        }
        return out;
    }
}`],
  ['c', 'Upcaster chain', 'Old events have to remain readable. Write `class Upcaster` with `Upcaster from(int version, java.util.function.UnaryOperator<java.util.Map<String, Object>> step)` (lifts from `version` to `version + 1`) and `java.util.Map<String, Object> read(java.util.Map<String, Object> event)`. The version is in the field `"v"` (missing = 1). `read` applies the steps one after another up to the newest version (highest registered + 1; without steps: 1) and sets `"v"`. The passed map must not be changed (it may be unmodifiable), each step gets its own **mutable** copy. A missing step on the way → `IllegalStateException`. An event that is **newer** than known is returned unchanged in content (forward compatible).', `class Upcaster {
    Upcaster from(int version, java.util.function.UnaryOperator<java.util.Map<String, Object>> step) { return this; }
    java.util.Map<String, Object> read(java.util.Map<String, Object> event) { return event; }
}`, `Upcaster u = new Upcaster()
    .from(1, m -> { m.put("quantity", m.remove("qty")); return m; })
    .from(2, m -> { m.put("cents", (int) m.remove("euros") * 100); return m; });
Map<String, Object> old = Map.of("sku", "lamp", "qty", 5, "euros", 3);
checkEq(Map.of("v", 3, "sku", "lamp", "quantity", 5, "cents", 300), u.read(old), "two steps from version 1");
checkEq(Map.of("v", 3, "sku", "lamp", "quantity", 5, "cents", 700), u.read(Map.of("v", 2, "sku", "lamp", "quantity", 5, "euros", 7)), "one step");
Map<String, Object> now = new HashMap<>(Map.of("v", 3, "sku", "x"));
checkEq(Map.of("v", 3, "sku", "x"), u.read(now), "current");
checkEq(Map.of("v", 9, "sku", "x", "new", true), u.read(Map.of("v", 9, "sku", "x", "new", true)), "from the future");
Map<String, Object> mutable = new HashMap<>(Map.of("qty", 1, "euros", 1));
u.read(mutable);
checkEq(Map.of("qty", 1, "euros", 1), mutable, "the original is untouched");
try { new Upcaster().from(1, m -> m).from(3, m -> m).read(Map.of()); check(false, "step 2 is missing"); } catch (IllegalStateException e) { check(true, "reported"); }
checkEq(Map.of("v", 1, "a", 1), new Upcaster().read(Map.of("a", 1)), "without steps");`, `class Upcaster {
    private final java.util.TreeMap<Integer, java.util.function.UnaryOperator<java.util.Map<String, Object>>> steps = new java.util.TreeMap<>();
    Upcaster from(int version, java.util.function.UnaryOperator<java.util.Map<String, Object>> step) { steps.put(version, step); return this; }
    java.util.Map<String, Object> read(java.util.Map<String, Object> event) {
        int newest = steps.isEmpty() ? 1 : steps.lastKey() + 1;
        int v = (int) event.getOrDefault("v", 1);
        java.util.Map<String, Object> m = new java.util.HashMap<>(event);
        for (; v < newest; v++) {
            var step = steps.get(v);
            if (step == null) throw new IllegalStateException("no step from version " + v);
            m = new java.util.HashMap<>(step.apply(m));
        }
        m.put("v", v);
        return m;
    }
}`],
],

};
