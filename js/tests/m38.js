export default {
'nosql-landscape': [
  ['m', 'What does a pure key-value store know about the value?', ['All its fields', 'Nothing, it is opaque', 'Only the first field', 'Its Java class'], 1, 'Therefore it cannot search in it; only the key leads to the value.'],
  ['m', 'Which question is a wide-column store built for?', ['The sum over all rows', 'Paths of unknown length', 'A sorted range within one partition', 'Full-text search'], 2, 'Partition key to the node, clustering key to the range.'],
  ['m', 'What is a columnar database such as ClickHouse good at?', ['Reading single rows by key', 'Many small updates', 'Following edges', 'Sums over few columns of very many rows'], 3, 'It stores columns separately. Do not confuse it with wide column.'],
  ['m', 'What does a document store offer in addition to key-value?', ['Queries and indexes on fields inside', 'Foreign keys', 'Joins over any number of tables', 'A fixed schema'], 0, 'The store understands the structure of the document.'],
  ['m', 'When is a graph database worthwhile?', ['For every relationship', 'For paths over several or an unknown number of steps', 'For reports', 'For sessions'], 1, 'For one or two steps tables with indexes are enough.'],
  ['m', 'Where does NoSQL modelling begin?', ['With the normal forms', 'With the product', 'With the access patterns', 'With the class diagram'], 2, 'The structure follows from the questions and their frequency.'],
  ['m', 'What is the price of denormalising?', ['Slow reads', 'More joins', 'No indexes', 'All copies must be updated on a change'], 3, 'Reading becomes cheap, changing expensive.'],
  ['m', 'Three replicas: which combination guarantees that a read meets the last confirmed write?', ['W = 2, R = 2', 'W = 1, R = 1', 'W = 1, R = 2', 'W = 2, R = 1'], 0, 'Only 2 + 2 is greater than 3.'],
  ['m', 'What does CAP say?', ['Only two of three properties are ever possible', 'During a network partition you choose between consistency and availability', 'NoSQL is always available', 'Consistency costs money'], 1, 'Without a partition both are possible.'],
  ['m', 'What does PACELC add to CAP?', ['Costs', 'Security', 'Without a partition you choose between latency and consistency', 'The number of replicas'], 2, 'Waiting for a majority costs time also in normal operation.'],
  ['m', 'What does eventual consistency promise?', ['Reads are always current', 'Writes never fail', 'At most one second of delay', 'Without new writes all copies become equal at some point'], 3, 'It says nothing about how long that takes.'],
  ['m', 'What is the danger with last write wins?', ['One of two simultaneous changes is lost without an error', 'Deadlocks', 'Double rows', 'Slow writes'], 0, 'And with inaccurate clocks it can even be the later one.'],
  ['m', 'What should be embedded in a document?', ['Everything', 'Parts that are limited and read together with the whole', 'Shared master data', 'Lists that grow without limit'], 1, 'Such as the lines of an order.'],
  ['m', '“NoSQL has no schema.” What is more accurate?', ['It is true', 'The schema is in the index', 'The schema is in the code that reads the data', 'The schema is in the driver'], 2, 'Every reader must cope with old forms of the data.'],
  ['m', 'What is meant by a source of truth?', ['The fastest store', 'The newest store', 'The cache', 'The one store from which all copies can be rebuilt'], 3, 'Caches and search indexes are derived from it.'],
  ['m', 'What can PostgreSQL use for documents with changing attributes?', ['`jsonb` with a GIN index', 'Only `varchar`', 'Nothing', 'A view'], 0, 'That often makes a second database unnecessary.'],
  ['m', 'A user saves and then sees the old value. What is the likely cause?', ['A lost update', 'The read came from a replica that lags behind', 'A deadlock', 'A missing index'], 1, 'Read your own writes from the leader for a short time.'],
  ['m', 'In a system with a leader: who accepts writes?', ['Every node', 'The nearest node', 'Only the leader', 'The client'], 2, 'The others copy; if it fails, a new one is elected.'],
  ['m', 'Which requirement clearly speaks for a relational database?', ['A cache for prices', 'Search with typing errors', 'A billion messages by room', 'Payments with rules over several tables'], 3, 'Transactions, constraints and changing questions.'],
  ['m', 'Why does an order often contain a copy of the price?', ['It must show the price at the time of purchase', 'For faster sorting', 'Because of the index', 'Because joins are forbidden'], 0, 'Here the copy is even the technically correct solution.'],
  ['o', `Map<String, String> kv = new HashMap<>(Map.of("order:1", "ana;120", "order:2", "ben;40", "order:3", "ana;60"));
int touched = 0, sum = 0;
for (String v : kv.values()) { touched++; if (v.startsWith("ana;")) sum += Integer.parseInt(v.split(";")[1]); }
System.out.println(touched + " " + sum);`, ['2 180', '3 180', '3 220', '1 120'], 1, 'Without knowledge of the content every value must be read.'],
  ['o', `for (int[] p : new int[][] {{3, 1, 1}, {3, 2, 2}, {5, 3, 2}, {5, 3, 3}})
    System.out.print((p[1] + p[2] > p[0]) + " ");`, ['false true true true', 'true true true true', 'false true false true', 'false false false true'], 2, 'N, W, R: 2 > 3 no, 4 > 3 yes, 5 > 5 no, 6 > 5 yes.'],
  ['o', `Map<String, TreeMap<String, Integer>> wide = new TreeMap<>();
String[][] rows = {{"ana", "2026-12-05", "3"}, {"ben", "2026-12-02", "2"}, {"ana", "2026-12-01", "1"}};
for (String[] r : rows) wide.computeIfAbsent(r[0], k -> new TreeMap<>()).put(r[1], Integer.parseInt(r[2]));
System.out.println(wide.get("ana").lastEntry().getValue() + " " + wide.get("ana").headMap("2026-12-05").size());`, ['1 2', '3 2', '1 1', '3 1'], 3, 'Within the partition the rows are sorted by day.'],
  ['o', `record V(String text, long time) { }
class Main {
    static V merge(V a, V b) { return b.time() > a.time() ? b : a; }
    public static void main(String[] args) {
        V first = new V("A", 105), second = new V("B", 104);
        System.out.println(merge(first, second).text() + merge(second, first).text());
    }
}`, ['AA', 'BB', 'AB', 'BA'], 0, 'The order of arrival does not matter, only the timestamp.'],
  ['o', `Map<String, Set<String>> g = Map.of("ben", Set.of("tea"), "tea", Set.of("ana", "ben"), "ana", Set.of("tea", "cup"));
Set<String> seen = new TreeSet<>(Set.of("ben")), front = new TreeSet<>(seen);
for (int step = 0; step < 3; step++) {
    Set<String> next = new TreeSet<>();
    for (String n : front) next.addAll(g.getOrDefault(n, Set.of()));
    next.removeAll(seen);
    seen.addAll(next);
    front = next;
}
System.out.println(front + " " + seen.size());`, ['[tea] 2', '[cup] 4', '[ana] 3', '[cup, tea] 4'], 1, 'ben → tea → ana → cup.'],
  ['o', `int[] replica = {1, 1, 1};
int w = 2;
for (int i = 0; i < w; i++) replica[i] = 2;
int stale = 0;
for (int i = 0; i < 3; i++) if (replica[i] == 1) stale++;
System.out.println(stale + " of 3 reads with R = 1 are old");`, ['0 of 3 reads with R = 1 are old', '2 of 3 reads with R = 1 are old', '1 of 3 reads with R = 1 are old', '3 of 3 reads with R = 1 are old'], 2, 'The third replica has not received the write yet.'],
  ['o', `int counter = 10;
int a = counter + 1, b = counter + 1;      // two replicas each add 1 to the old value
int lastWriteWins = Math.max(a, b);
int asEvents = 10 + 1 + 1;
System.out.println(lastWriteWins + " " + asEvents);`, ['12 12', '11 11', '12 11', '11 12'], 3, 'Calculated values are lost with last write wins, added events are not.'],
  ['o', `List<Integer> commentBytes = Collections.nCopies(50_000, 200);
long article = 2_000 + commentBytes.stream().mapToLong(i -> i).sum();
System.out.println(article / 1_000_000 + " MB, reference: " + 2_000 / 1_000 + " KB");`, ['10 MB, reference: 2 KB', '1 MB, reference: 2 KB', '100 MB, reference: 2 KB', '10 MB, reference: 10 KB'], 0, 'Embedded comments travel with every read of the article.'],
  ['o', `Map<String, Integer> truth = new TreeMap<>(Map.of("tea", 5));
Map<String, Integer> copy = new TreeMap<>(truth);
truth.put("tea", 6);
truth.put("cup", 1);
String before = copy.toString();
copy = new TreeMap<>(truth);                 // rebuild
System.out.println(before + " " + copy);`, ['{cup=1, tea=6} {cup=1, tea=6}', '{tea=5} {cup=1, tea=6}', '{tea=6} {cup=1, tea=6}', '{tea=5} {tea=5}'], 1, 'A derived store lags behind and can be created anew from the source.'],
  ['o', `Map<String, Object> v1 = Map.of("name", "Ana"), v2 = Map.of("name", "Ben", "phone", "123");
for (Map<String, Object> d : List.of(v1, v2)) System.out.print(d.getOrDefault("phone", "unknown") + " ");`, ['null 123', 'unknown unknown', 'unknown 123', 'An exception'], 2, 'The reader tolerates documents without the new field.'],
  ['o', `int joins = 1 + 3 * 1;                    // 1 query for the order, 3 for lines, address, payments
int document = 1;
System.out.println(joins * 2 + " ms / " + document * 2 + " ms");`, ['4 ms / 2 ms', '6 ms / 2 ms', '8 ms / 4 ms', '8 ms / 2 ms'], 3, 'Four round trips of 2 ms against one.'],
  ['o', `List<String> nodes = List.of("A", "B", "C", "D", "E");
Set<String> left = Set.of("A", "B"), right = Set.of("C", "D", "E");
int majority = nodes.size() / 2 + 1;
System.out.println((left.size() >= majority) + " " + (right.size() >= majority));`, ['false true', 'true true', 'true false', 'false false'], 0, 'During a partition only the side with the majority may accept writes.'],
  ['t', 'Which NoSQL data models are there, and what is each suited to?', 'Key-value stores such as Redis find a value by its key and do not look inside; ideal for sessions, caches and counters. Document stores such as MongoDB store JSON-like aggregates and can index the fields inside; good for catalogues, content and objects that are read as a whole.\nWide-column stores such as Cassandra distribute partitions over many machines and keep rows sorted in them; good for messages and measurements with an enormous write load. Graph databases such as Neo4j follow edges; good for fraud patterns, permissions and networks. Each model is very fast at one kind of question and poor at the others. So I first write down the access patterns, and often the relational database already answers them well enough.'],
  ['t', 'SQL or NoSQL: how do you decide?', 'I begin with the requirements: which questions, how often, how much data, which consistency, and how likely are new questions. If the rules span several entities or the questions still change, a relational database is right; it provides joins, constraints and transactions, and one PostgreSQL server goes a long way.\nI choose something else for a concrete reason: latency below a millisecond, a shape such as full text or paths, or a write load beyond one machine with few known questions. And I say what is lost: joins, foreign keys, flexible queries. The costs of a second system include operation, backups, know-how and synchronisation. That is why I often start with PostgreSQL including jsonb and add a second store later as a derived copy.'],
  ['t', 'Explain the CAP theorem and a common misunderstanding.', 'CAP deals with a replicated system during a network partition. If two groups of nodes cannot reach each other, a request to the smaller group can either be refused, then the data remain consistent, or be answered, then the state may differ. Both at the same time is not possible.\nThe misunderstanding is “choose two of three”. Partitions cannot be deselected; they happen. And when the network works, a system can be both consistent and available, so CAP says nothing about everyday operation. PACELC is more helpful there: without a partition you choose between latency and consistency. In addition many systems are adjustable per request, for example with write concern or quorum. So I describe the behaviour on failure instead of attaching a label such as CP or AP.'],
  ['t', 'How do quorums work with N, W and R?', 'N is the number of copies of a piece of data, W the number of replicas that must confirm a write, R the number asked when reading. If W + R > N, the two groups share at least one replica, so a read sees the last confirmed write, recognised by the newest version. With N = 3, W = 2 and R = 2 are typical; one node may fail, and both work on.\nW = 3 makes writing sensitive, since each failure blocks it. W = 1 and R = 1 is quick but can return old values. The guarantee is not perfect: with simultaneous writes a rule such as last write wins decides, and a write that reached only one replica may still show up later although it was reported as failed. For real compare-and-set you need consensus such as Paxos or Raft.'],
  ['t', 'What does “design for access patterns” mean in practice?', 'I write a table: question, frequency, expected latency, freshness. For example: order by id, 500 per second; the latest ten orders of a customer, 200 per second; all open orders of a day, once per hour. For each frequent question the store should need one step, so I choose the key or document accordingly: orders under the customer, sorted by date in descending order.\nThe rare question may be more expensive or goes to another system, such as a report database. The same order can thus exist several times; for each copy I note who updates it. The disadvantage is that a new question often requires a new structure and a migration. If the list of questions is still open, that is a strong argument for a relational database.'],
  ['t', 'When do you embed in a document, and when do you refer?', 'I embed if the part belongs to the whole, is practically always read with it, and its number is limited: order lines, addresses of the order, settings. Then one access is enough, and a change to the document is atomic. I refer if the part has a life of its own, is used by several, or grows without limit: customers, articles, comments.\nIn between is the copy of a few fields: the order contains customerId and the name. For documents such as invoices the copy is even desired, since it records the state at that time. For other data I must update it, preferably through events. The most common mistake is an array that grows for years; sooner or later every read moves megabytes, or the size limit is reached.'],
  ['t', 'What is eventual consistency, and how do you deal with it in an application?', 'It means that copies may differ for a time, but become equal if no further writes arrive. It occurs with asynchronous replication, caches, search indexes and events between services, thus also in a “purely relational” architecture with read replicas.\nIn the application I first separate: decisions such as “is there still stock?” or “does the balance suffice?” run on the leader with a condition when writing. Displays may be old. For the user’s own changes I read from the leader for a short time or show the value just entered. Consumers of events are idempotent and check versions, so that an old event does not overwrite a newer state. And I measure the lag, since “eventually” may otherwise become minutes unnoticed.'],
  ['t', 'What are the costs of polyglot persistence?', 'Every further store needs operation: installation or a managed service, backups that have been tested, updates, monitoring, access rights, and people who know its behaviour under load. Added to this are test environments and the fact that a failure of each individual one can affect the application.\nThe larger item is synchronisation. The same data live in several places without a common transaction. I need one source of truth, an outbox or change data capture, idempotent consumers and a way to rebuild a copy completely. It is worthwhile if a store solves a proven problem much better, such as search or a cache for load peaks. As a precaution or out of interest in the technology it is not. First I check whether PostgreSQL with jsonb, full text, partitions or SKIP LOCKED is sufficient.'],
  ['t', 'Why are clocks a problem in distributed databases?', 'Without a leader there is no natural order of writes. Many systems therefore use timestamps, and the greater one wins. But clocks of different servers deviate by milliseconds, sometimes by seconds, and may be set back. Then a write that really came later can have a smaller timestamp and be discarded silently.\nRemedies: synchronise clocks strictly and monitor them, that reduces the probability. Do not store values calculated from an old state, but add events or use conditions when writing. Use logical clocks or version vectors, which recognise simultaneity instead of hiding it; then the application must merge. Or order all writes through a leader or consensus, as MongoDB and etcd do. Google Spanner uses special clocks with a known error and waits it out.'],
  ['t', 'How would you store data for a messenger?', 'Accounts, contacts and payments are relational: little data, many rules. The message history has one main question, the latest messages of a conversation, and a very high write load. For that I choose a wide-column store with the partition key (conversation, month) and the time in descending order as the clustering key; the month limits the size of a partition.\nWho is online is short-lived and belongs into Redis with an expiry time. Search in messages is a separate index filled by events. Pictures lie in object storage, only the address in the message. Before that I estimate: with a thousand messages per second PostgreSQL with partitioned tables would be entirely sufficient, and the team saves itself a cluster. I would mention this simple variant first in an interview.'],
  ['c', 'Read quorum', 'Write `record Ver(String value, long time)` and `class Replicas` with the constructor `Replicas(int n)`, `void write(String value, long time, java.util.List<Integer> reached)` (only the replicas named receive the value; a replica keeps the value with the greater time) and `String read(java.util.List<Integer> asked)`. `read` returns the newest value of the replicas asked and **repairs** those among them that were older or empty. Nobody has a value: `null`.',
    `import java.util.*;

record Ver(String value, long time) { }
class Replicas {
    private final Ver[] data;
    Replicas(int n) { data = new Ver[n]; }
    void write(String value, long time, List<Integer> reached) { for (int i : reached) data[i] = new Ver(value, time); }
    String read(List<Integer> asked) { Ver v = data[asked.get(0)]; return v == null ? null : v.value(); }
}`,
    `Replicas r = new Replicas(3);
checkEq(null, r.read(List.of(0, 1, 2)), "empty");
r.write("old", 1, List.of(0, 1, 2)); r.write("new", 2, List.of(0, 1));
checkEq("old", r.read(List.of(2)), "one lagging replica");
checkEq("new", r.read(List.of(2, 1)), "quorum");
checkEq("new", r.read(List.of(2)), "replica 2 was repaired");
r.write("late", 1, List.of(0));
checkEq("new", r.read(List.of(0)), "an older write does not win");`,
    `import java.util.*;

record Ver(String value, long time) { }
class Replicas {
    private final Ver[] data;
    Replicas(int n) { data = new Ver[n]; }
    private void put(int i, Ver v) { if (data[i] == null || v.time() > data[i].time()) data[i] = v; }
    void write(String value, long time, List<Integer> reached) { for (int i : reached) put(i, new Ver(value, time)); }
    String read(List<Integer> asked) {
        Ver best = null;
        for (int i : asked) if (data[i] != null && (best == null || data[i].time() > best.time())) best = data[i];
        if (best == null) return null;
        for (int i : asked) put(i, best);
        return best.value();
    }
}`],
  ['c', 'A document store with an index', 'Write `class Docs` with `void put(int id, java.util.Map<String, String> doc)`, `void index(String field)`, `java.util.List<Integer> find(String field, String value)` (ids ascending) and `int touched()`: the number of documents that the **last** `find` looked at. With an index these are only the hits, without one all documents. `put` with an existing id replaces the document, and the index must follow. Documents without the field are not in the index.',
    `import java.util.*;

class Docs {
    private final Map<Integer, Map<String, String>> docs = new TreeMap<>();
    private int touched;
    void put(int id, Map<String, String> doc) { docs.put(id, doc); }
    void index(String field) { }
    List<Integer> find(String field, String value) {
        touched = docs.size();
        return docs.entrySet().stream().filter(e -> value.equals(e.getValue().get(field))).map(Map.Entry::getKey).toList();
    }
    int touched() { return touched; }
}`,
    `Docs d = new Docs();
for (int i = 1; i <= 10; i++) d.put(i, Map.of("city", i % 5 == 0 ? "Pune" : "Goa"));
checkEq(List.of(5, 10), d.find("city", "Pune"), "without an index"); checkEq(10, d.touched(), "all touched");
d.index("city");
checkEq(List.of(5, 10), d.find("city", "Pune"), "with an index"); checkEq(2, d.touched(), "only hits");
d.put(5, Map.of("city", "Goa")); d.put(3, Map.of("city", "Pune")); d.put(11, Map.of("name", "x"));
checkEq(List.of(3, 10), d.find("city", "Pune"), "index follows"); checkEq(List.of(), d.find("city", "Oslo"), "no hit"); checkEq(0, d.touched(), "nothing touched");`,
    `import java.util.*;

class Docs {
    private final Map<Integer, Map<String, String>> docs = new TreeMap<>();
    private final Map<String, Map<String, TreeSet<Integer>>> indexes = new HashMap<>();
    private int touched;
    void put(int id, Map<String, String> doc) {
        Map<String, String> old = docs.put(id, doc);
        indexes.forEach((field, ix) -> {
            if (old != null && old.get(field) != null) ix.get(old.get(field)).remove(id);
            if (doc.get(field) != null) ix.computeIfAbsent(doc.get(field), k -> new TreeSet<>()).add(id);
        });
    }
    void index(String field) {
        Map<String, TreeSet<Integer>> ix = new HashMap<>();
        docs.forEach((id, doc) -> { if (doc.get(field) != null) ix.computeIfAbsent(doc.get(field), k -> new TreeSet<>()).add(id); });
        indexes.put(field, ix);
    }
    List<Integer> find(String field, String value) {
        var ix = indexes.get(field);
        if (ix != null) {
            List<Integer> hits = List.copyOf(ix.getOrDefault(value, new TreeSet<>()));
            touched = hits.size();
            return hits;
        }
        touched = docs.size();
        return docs.entrySet().stream().filter(e -> value.equals(e.getValue().get(field))).map(Map.Entry::getKey).toList();
    }
    int touched() { return touched; }
}`],
  ['c', 'Recommendations in a graph', 'Write `class Graph` with `void bought(String user, String item)` and `java.util.List<String> recommend(String user, int n)`. Recommended are items that **others** bought who share at least one item with the user, without those the user already has. Order: number of such other users who bought the item (descending), then name. At most `n`.',
    `import java.util.*;

class Graph {
    private final Map<String, Set<String>> items = new TreeMap<>();
    void bought(String user, String item) { items.computeIfAbsent(user, k -> new TreeSet<>()).add(item); }
    List<String> recommend(String user, int n) {
        Set<String> all = new TreeSet<>();
        items.values().forEach(all::addAll);
        return all.stream().limit(n).toList();
    }
}`,
    `Graph g = new Graph();
String[][] b = {{"ben", "tea"}, {"ana", "tea"}, {"ana", "pot"}, {"ana", "cup"}, {"cleo", "tea"}, {"cleo", "pot"}, {"dan", "bike"}, {"dan", "lamp"}};
for (String[] x : b) g.bought(x[0], x[1]);
checkEq(List.of("pot", "cup"), g.recommend("ben", 5), "pot twice, cup once, nothing from dan");
checkEq(List.of("pot"), g.recommend("ben", 1), "limit");
checkEq(List.of(), g.recommend("dan", 5), "nobody shares anything");
checkEq(List.of(), g.recommend("nobody", 5), "unknown user");`,
    `import java.util.*;

class Graph {
    private final Map<String, Set<String>> items = new TreeMap<>();
    void bought(String user, String item) { items.computeIfAbsent(user, k -> new TreeSet<>()).add(item); }
    List<String> recommend(String user, int n) {
        Set<String> own = items.getOrDefault(user, Set.of());
        Map<String, Integer> count = new TreeMap<>();
        items.forEach((u, its) -> {
            if (u.equals(user) || Collections.disjoint(its, own)) return;
            for (String i : its) if (!own.contains(i)) count.merge(i, 1, Integer::sum);
        });
        return count.entrySet().stream()
            .sorted(Map.Entry.<String, Integer>comparingByValue().reversed().thenComparing(Map.Entry.comparingByKey()))
            .limit(n).map(Map.Entry::getKey).toList();
    }
}`],
],
'redis-java': [
  ['m', 'Why is `INCR` safe with many clients?', ['Because of a lock in the client', 'Commands run one after the other in one thread', 'Because of transactions', 'It is not safe'], 1, 'Each individual command is atomic.'],
  ['m', 'What is wrong with `KEYS *` in production?', ['It returns only 100 keys', 'It deletes the TTL', 'It blocks the server for all clients', 'It is not sorted'], 2, 'O(n) in the only command thread. Use SCAN.'],
  ['m', 'Which type suits a ranking of players?', ['List', 'Set', 'Hash', 'Sorted set'], 3, 'ZINCRBY, ZREVRANGE and ZREVRANK in O(log n).'],
  ['m', 'What does `TTL` return for a key without an expiry?', ['-1', '0', '-2', 'null'], 0, '-2 means that the key does not exist.'],
  ['m', 'What happens to the TTL with a plain `SET` on an existing key?', ['It stays', 'It is removed', 'It is doubled', 'SET fails'], 1, 'Give EX again or use KEEPTTL.'],
  ['m', 'Cache-aside: what do you do after a change in the database?', ['Write the new value into the cache before the commit', 'Nothing', 'Delete the key after the commit', 'Empty the whole cache'], 2, 'Deleting is harmless in any order; overwriting can leave an older value.'],
  ['m', 'What is a cache stampede?', ['Too many keys', 'Requests for missing rows', 'Memory is full', 'Many requests load the same expired key at the same time'], 3, 'Let only one load, or refresh early.'],
  ['m', 'What helps against cache penetration?', ['Caching “does not exist” for a short time', 'A longer TTL', 'More replicas', 'A bigger pool'], 0, 'Otherwise every request for a missing id reaches the database.'],
  ['m', 'Why should lifetimes get a random part?', ['For security', 'So that not all keys expire at the same time', 'To save memory', 'Because of the cluster'], 1, 'Otherwise an avalanche hits the database after an import.'],
  ['m', 'What do `NX` and `PX` mean in `SET lock:a t NX PX 5000`?', ['New XML, protocol X', 'No expiry, private', 'Only if missing, lifetime in milliseconds', 'Next, previous'], 2, 'Both in one command, so no lock can remain forever.'],
  ['m', 'Why is a lock released with a Lua script?', ['Lua is faster', 'Because of the encryption', 'DEL is forbidden', 'Comparing the token and deleting must be one step'], 3, 'Between GET and DEL the lock could change its owner.'],
  ['m', 'What does a fencing token protect against?', ['A late write by an owner whose lock has expired', 'Hackers', 'Loss of the lock key', 'Deadlocks'], 0, 'The resource refuses smaller numbers than the highest seen.'],
  ['m', 'What does `MULTI … EXEC` not offer?', ['Execution without interruption', 'A rollback if a command fails', 'Several commands', 'Results'], 1, 'The successful commands remain.'],
  ['m', 'What is the purpose of a pipeline?', ['Atomicity', 'Encryption', 'Fewer round trips', 'Compression'], 2, 'Other clients can get in between; it is not a transaction.'],
  ['m', 'Which client does Spring Boot use by default for Redis?', ['Jedis', 'Redisson', 'JRedis', 'Lettuce'], 3, 'One connection shared by all threads, based on Netty.'],
  ['m', 'What is the default of `maxmemory-policy`?', ['`noeviction`', '`allkeys-lru`', '`volatile-ttl`', '`allkeys-random`'], 0, 'With full memory, writes fail. Set an LRU or LFU policy for caches.'],
  ['m', 'AOF with `appendfsync everysec`: what can be lost on a crash?', ['Nothing', 'About one second of writes', 'Everything since the last snapshot', 'All keys with a TTL'], 1, 'RDB alone loses everything since the last snapshot.'],
  ['m', 'Difference between Pub/Sub and Streams?', ['None', 'Pub/Sub is newer', 'Streams store messages, Pub/Sub does not', 'Streams are only for logs'], 2, 'With Pub/Sub whoever is not listening misses the message.'],
  ['m', 'What does a hash tag as in `{user7}:cart` do?', ['Encrypts the key', 'Sets the type', 'Sets a TTL', 'Puts all keys with user7 into the same slot of the cluster'], 3, 'Only then do commands with several keys work.'],
  ['m', 'Why no Java serialisation for cached values?', ['Unreadable, fragile when classes change, and a security risk', 'It is not supported', 'It is too short', 'It has no TTL'], 0, 'JSON or strings, plus a version in the key.'],
  ['o', `Map<String, Integer> score = new HashMap<>(Map.of("ana", 10, "ben", 30, "cleo", 20));
score.merge("ana", 25, Integer::sum);
List<String> order = score.entrySet().stream().sorted(Map.Entry.<String, Integer>comparingByValue().reversed()).map(Map.Entry::getKey).toList();
System.out.println(order.subList(0, 2) + " " + (order.indexOf("cleo") + 1));`, ['[ben, cleo] 2', '[ana, ben] 3', '[ben, ana] 3', '[ana, cleo] 2'], 1, 'ZINCRBY, ZREVRANGE 0 1 and ZREVRANK + 1.'],
  ['o', `Deque<String> list = new ArrayDeque<>();
for (String s : List.of("a", "b", "c")) list.addFirst(s);     // LPUSH a b c
String job = list.removeLast();                               // RPOP
System.out.println(job + " " + list);`, ['c [b, a]', 'a [b, c]', 'a [c, b]', 'c [a, b]'], 2, 'Push left, pop right: first in, first out.'],
  ['o', `Map<String, long[]> store = new HashMap<>();          // value, expires at
long now = 0;
store.put("k", new long[] {1, now + 300});
store.put("k", new long[] {2, Long.MAX_VALUE});            // plain SET
now = 1000;
long[] e = store.get("k");
System.out.println(e[1] > now ? e[0] : "expired");`, ['1', 'expired', 'null', '2'], 3, 'The plain SET removed the expiry, so the key lives on.'],
  ['o', `Map<String, String> cache = new HashMap<>(), db = Map.of("tea", "4.50");
int loads = 0;
for (String k : List.of("tea", "x", "tea", "x", "x")) {
    if (cache.get(k) == null) { loads++; cache.put(k, db.get(k)); }
}
System.out.println(loads);`, ['4', '2', '5', '3'], 0, 'null in the cache looks like a miss: tea once, x three times. A marker value is missing.'],
  ['o', `LinkedHashMap<String, Integer> lru = new LinkedHashMap<>(16, 0.75f, true) {
    protected boolean removeEldestEntry(Map.Entry<String, Integer> e) { return size() > 2; }
};
lru.put("a", 1); lru.put("b", 2); lru.get("a"); lru.put("c", 3);
System.out.println(lru.keySet());`, ['[b, c]', '[a, c]', '[a, b]', '[a, b, c]'], 1, 'a was just used, so b is the least recently used key.'],
  ['o', `Map<String, String> r = new HashMap<>();
System.out.print((r.putIfAbsent("lock", "A") == null) + " ");
System.out.print((r.putIfAbsent("lock", "B") == null) + " ");
r.remove("lock");                                       // expired
System.out.print((r.putIfAbsent("lock", "B") == null) + " ");
System.out.println(r.remove("lock", "A") + " " + r.get("lock"));`, ['true false true true null', 'true true true false B', 'true false true false B', 'true false false false A'], 2, 'A can no longer release the lock, since the token is B’s.'],
  ['o', `long highest = 0;
StringBuilder log = new StringBuilder();
for (long token : new long[] {1, 3, 2, 3, 4}) {
    if (token < highest) { log.append('x'); continue; }
    highest = token;
    log.append(token);
}
System.out.println(log);`, ['1334', '13x4', '13234', '13x34'], 3, 'Only the late token 2 is refused.'],
  ['o', `TreeMap<Integer, String> window = new TreeMap<>();
int allowed = 0;
for (int t : new int[] {0, 10, 20, 65, 66, 71}) {
    window.headMap(t - 60, true).clear();
    if (window.size() < 3) { window.put(t, "r"); allowed++; }
}
System.out.println(allowed);`, ['5', '6', '3', '4'], 0, 'Three at first; at 65 the 0 has gone (allowed); at 66 the window is full; at 71 the 10 has gone.'],
  ['o', `int requests = 100, roundTrip = 1;                     // ms
int single = requests * roundTrip;
int pipeline = roundTrip;
System.out.println(single + " " + pipeline + " " + single / pipeline);`, ['100 100 1', '100 1 100', '1 100 0', '200 2 100'], 1, 'A pipeline waits only once.'],
  ['o', `Map<String, Integer> r = new TreeMap<>(Map.of("n", 6));
List<Runnable> tx = List.of(() -> r.merge("n", 1, Integer::sum), () -> { throw new IllegalStateException("WRONGTYPE"); }, () -> r.put("m", 1));
int failed = 0;
for (Runnable c : tx) try { c.run(); } catch (IllegalStateException e) { failed++; }
System.out.println(r + " " + failed);`, ['{n=6} 1', '{n=7} 1', '{m=1, n=7} 1', '{m=1, n=6} 0'], 2, 'MULTI/EXEC runs everything; there is no rollback.'],
  ['o', `List<String> stream = List.of("1-1", "2-1", "3-1");
Map<String, String> pending = new LinkedHashMap<>();
pending.put(stream.get(0), "c1"); pending.put(stream.get(1), "c1"); pending.put(stream.get(2), "c2");
pending.remove("1-1");                                 // XACK
System.out.println(pending.keySet().stream().filter(k -> pending.get(k).equals("c1")).toList() + " " + stream.size());`, ['[1-1, 2-1] 3', '[2-1] 2', '[] 3', '[2-1] 3'], 3, 'XACK removes from the pending list, not from the stream.'],
  ['o', `int ttl = 600;
Random random = new Random(1);
Set<Integer> ttls = new HashSet<>();
boolean ok = true;
for (int i = 0; i < 1000; i++) { int t = ttl + random.nextInt(121) - 60; ttls.add(t); ok &= t >= 540 && t <= 660; }
System.out.println(ok + " " + (ttls.size() > 50));`, ['true true', 'true false', 'false true', 'false false'], 0, 'The expiry is spread over two minutes instead of one second.'],
  ['t', 'Which Redis data types do you know, and what do you use them for?', 'String for cached values and counters with INCR. Hash for objects whose fields are changed individually, such as a shopping cart with HINCRBY. List as a simple queue with LPUSH and BRPOP. Set for unique members and intersections, for example friends who are online. Sorted set for rankings, time windows and scheduled jobs, since the members are always sorted by score.\nStream for events with several workers and confirmation. In addition HyperLogLog for approximate numbers of unique visitors with 12 KB, bitmaps for yes/no per user, and geodata. The principle is: let the server do the operation instead of loading a value, changing it and writing it back. That saves round trips and is atomic, so no simultaneous change is lost.'],
  ['t', 'Explain cache-aside and how you keep the cache correct.', 'When reading, the application first asks Redis. On a miss it loads from the database and stores the value with a lifetime. When writing, it changes the database and, after the commit, deletes the key; the next reader fetches the new state. Deleting is better than overwriting, since two writers could overtake each other and the older value would stay.\nA small race remains: a reader has loaded the old value, the writer deletes, then the reader stores the old one. The lifetime limits that; for critical data I read from the database directly. If deletion fails, for example since Redis is briefly gone, an outbox event can catch up. The deletion must come after the commit, in Spring with TransactionalEventListener, otherwise a reader stores the old state again before the commit.'],
  ['t', 'What are stampede, penetration and avalanche, and what do you do about them?', 'Stampede: a popular key expires, and hundreds of requests calculate the same expensive result. I let only one load, with a short lock using SET NX PX or within an instance with a loading cache such as Caffeine; the others wait or receive the old value. Refreshing shortly before the expiry also works.\nPenetration: requests for ids that do not exist pass the cache each time. I store a marker for “does not exist” with a short lifetime and validate ids beforehand; a Bloom filter is possible for large amounts. Avalanche: very many keys expire at once or Redis fails completely. A random part in the lifetime spreads it out, and for the failure I need timeouts, a limit on parallel database loads and a load test with an empty cache.'],
  ['t', 'How do you implement a distributed lock with Redis, and how safe is it?', 'I take the lock with SET lock:x token NX PX 30000, where the token is random. NX ensures there is only one owner, PX that a crashed owner does not block forever. I release it with a Lua script that compares the token and deletes, so that I never remove somebody else’s lock. Redisson offers this ready-made with automatic renewal.\nIt is not completely safe. After a long pause the owner can still write although the lock has expired, and with asynchronous replication a failover can lose the lock. That is why the protected resource must check for itself: a fencing token that rises with each lock, a version column or a unique constraint. I use Redis locks to avoid double work, for example with scheduled jobs. If correctness depends on it, the database decides.'],
  ['t', 'Compare Jedis, Lettuce and Redisson.', 'Jedis is a small, synchronous client with one method per command. A single connection is not thread-safe, so RedisClient or JedisPooled with a pool is used. Lettuce is based on Netty; all threads share one connection, and there are synchronous, asynchronous and reactive interfaces. Spring Boot uses it by default, mostly through StringRedisTemplate and Spring Cache.\nRedisson has a different aim: distributed Java objects such as RLock, RMap, RSemaphore and RRateLimiter, with a renewing lock and local caches. It is heavier and hides which commands are run. My choice: in Spring, Lettuce for caching and simple commands; Redisson if I need locks or collections and do not want to write Lua scripts myself. With all of them I set short timeouts and avoid Java serialisation.'],
  ['t', 'How does Redis persist data, and what can be lost?', 'RDB writes a complete snapshot at intervals. It is compact and starts quickly, but upon a crash everything since the last snapshot is missing. AOF records each write command; with appendfsync everysec it is written to disk every second, so about one second can be lost, with always practically nothing, but considerably more slowly. Both can be combined, and that is recommended for data that matter.\nReplication is asynchronous. If the leader fails after confirming a write but before copying it, the write is gone after the failover. WAIT reduces this risk but does not remove it. So for me Redis is a cache and a place for data that can be recreated or whose loss is tolerable, such as sessions. Orders and money belong into a database with synchronous durability.'],
  ['t', 'What happens when Redis runs out of memory?', 'If maxmemory is set, maxmemory-policy decides. With noeviction, the default, writing commands fail with an OOM error, reading continues. For a cache I set allkeys-lru or allkeys-lfu; Redis then discards keys that were used least recently or least often, approximately, by taking samples. The volatile variants only consider keys with a lifetime.\nWithout maxmemory the operating system may kill the process. I therefore plan reserves, since snapshots need additional memory through copy-on-write. Then I look for causes: keys without a lifetime, giant collections (redis-cli --bigkeys), values that are too large. Sessions and cache do not belong into the same instance, since the policy cannot tell them apart and might throw out sessions. Monitoring evicted_keys and the hit rate shows whether the cache is too small.'],
  ['t', 'How do you build a rate limiter with Redis?', 'The simplest is a fixed window: INCR limit:user:minute, and with the first call EXPIRE 60. Above the limit I answer with 429. Both commands belong into a Lua script, since otherwise a crash between them leaves a key without an expiry. The disadvantage: at the change of the minute twice as many requests may pass within a short time.\nMore precise is the sliding window with a sorted set: remove entries older than a minute, count, add if below the limit, everything in one script. It costs memory per request. A token bucket as a hash with number of tokens and time of last refill needs little memory and permits short bursts. In Java there are ready-made ones, such as Bucket4j or Redisson. And I decide what happens if Redis is down: usually let requests through and raise an alarm.'],
  ['t', 'Redis cache or local cache with Caffeine: when which?', 'A local cache lies in the heap of the application: access in nanoseconds, no network, no serialisation. But each instance has its own copy; after a change they differ until expiry, and after a restart it is empty. It suits small, rarely changed data such as configuration and countries, and extremely popular keys.\nRedis is shared by all instances: a change is visible to everybody, the cache survives a deployment, and there is room for more. In return each access costs a round trip of perhaps half a millisecond, plus conversion to JSON, and there is one more system that can fail. Often I combine both: Caffeine with a few seconds in front of Redis, with invalidation by Pub/Sub if necessary. First I measure whether the database query is a problem at all.'],
  ['t', 'What are Redis Streams, and how do they differ from Kafka?', 'A stream is an append-only log in Redis. Producers add entries with XADD. A consumer group distributes them among consumers; each entry remains pending until XACK. If a consumer dies, another one takes over its pending entries with XAUTOCLAIM. The delivery is at least once, so processing must be idempotent.\nKafka has the same basic idea but is designed for size: partitions across many brokers, retention for days on disk, high throughput, synchronous replication, and a large ecosystem. Streams lie in memory; I limit them with MAXLEN, and replication is asynchronous. I take Streams if Redis is already present, the amount is moderate and an occasional loss upon failover is tolerable. For central events between services with replay I take Kafka.'],
  ['c', 'Strings with expiry', 'Write `class ExpiringStore` with `void tick(long millis)` (moves the own clock forward), `void set(String key, String value)` (removes an existing expiry), `void setEx(String key, String value, long millis)`, `String get(String key)`, `long ttl(String key)` (`-2` missing, `-1` without expiry, otherwise remaining millis) and `long incr(String key)` (missing = 0; keeps the expiry). A key is gone as soon as the remaining time is 0.',
    `import java.util.*;

class ExpiringStore {
    private final Map<String, String> data = new HashMap<>();
    void tick(long millis) { }
    void set(String key, String value) { data.put(key, value); }
    void setEx(String key, String value, long millis) { data.put(key, value); }
    String get(String key) { return data.get(key); }
    long ttl(String key) { return data.containsKey(key) ? -1 : -2; }
    long incr(String key) { long n = Long.parseLong(data.getOrDefault(key, "0")) + 1; data.put(key, "" + n); return n; }
}`,
    `ExpiringStore s = new ExpiringStore();
checkEq(-2L, s.ttl("a"), "missing"); s.set("a", "1"); checkEq(-1L, s.ttl("a"), "no expiry");
s.setEx("a", "5", 100); s.tick(40); checkEq(60L, s.ttl("a"), "remaining");
checkEq(6L, s.incr("a"), "incr"); checkEq(60L, s.ttl("a"), "incr keeps the expiry");
s.tick(60); checkEq(null, s.get("a"), "gone at 0"); checkEq(-2L, s.ttl("a"), "gone"); checkEq(1L, s.incr("a"), "starts at 0 again"); checkEq(-1L, s.ttl("a"), "new key without expiry");
s.setEx("b", "x", 10); s.set("b", "y"); s.tick(50); checkEq("y", s.get("b"), "set removes the expiry");`,
    `import java.util.*;

class ExpiringStore {
    private record Entry(String value, long until) { }
    private final Map<String, Entry> data = new HashMap<>();
    private long now;
    void tick(long millis) { now += millis; }
    void set(String key, String value) { data.put(key, new Entry(value, Long.MAX_VALUE)); }
    void setEx(String key, String value, long millis) { data.put(key, new Entry(value, now + millis)); }
    private Entry live(String key) {
        Entry e = data.get(key);
        if (e != null && e.until() <= now) { data.remove(key); return null; }
        return e;
    }
    String get(String key) { Entry e = live(key); return e == null ? null : e.value(); }
    long ttl(String key) {
        Entry e = live(key);
        return e == null ? -2 : e.until() == Long.MAX_VALUE ? -1 : e.until() - now;
    }
    long incr(String key) {
        Entry e = live(key);
        long n = (e == null ? 0 : Long.parseLong(e.value())) + 1;
        data.put(key, new Entry("" + n, e == null ? Long.MAX_VALUE : e.until()));
        return n;
    }
}`],
  ['c', 'Cache-aside with “nothing”', 'Write `class CacheAside` with the constructor `CacheAside(java.util.function.Function<String, String> db)`, `java.util.Optional<String> get(String key)`, `void evict(String key)`, `int hits()` and `int loads()`. A missing row (`null` from the database) is remembered as well, so that a second request does not load. If the database throws an exception, it is passed on and **nothing** is stored.',
    `import java.util.*;
import java.util.function.*;

class CacheAside {
    private final Function<String, String> db;
    private final Map<String, String> cache = new HashMap<>();
    private int hits, loads;
    CacheAside(Function<String, String> db) { this.db = db; }
    Optional<String> get(String key) {
        String v = cache.get(key);
        if (v != null) { hits++; return Optional.of(v); }
        loads++;
        v = db.apply(key);
        cache.put(key, v);
        return Optional.ofNullable(v);
    }
    void evict(String key) { }
    int hits() { return hits; }
    int loads() { return loads; }
}`,
    `Map<String, String> db = new HashMap<>(Map.of("tea", "4.50"));
boolean[] down = {false};
CacheAside c = new CacheAside(k -> { if (down[0]) throw new IllegalStateException("down"); return db.get(k); });
checkEq(Optional.of("4.50"), c.get("tea"), "load"); c.get("tea"); checkEq(1, c.loads(), "one load"); checkEq(1, c.hits(), "one hit");
checkEq(Optional.empty(), c.get("x"), "missing"); checkEq(Optional.empty(), c.get("x"), "missing again"); checkEq(2, c.loads(), "nothing is remembered too"); checkEq(2, c.hits(), "counts as a hit");
db.put("tea", "4.90"); c.evict("tea"); checkEq(Optional.of("4.90"), c.get("tea"), "after evict");
db.put("x", "1"); c.evict("x"); checkEq(Optional.of("1"), c.get("x"), "evict also removes the marker");
down[0] = true; boolean thrown = false;
try { c.get("new"); } catch (IllegalStateException e) { thrown = true; }
check(thrown, "exception is passed on"); down[0] = false; db.put("new", "7");
checkEq(Optional.of("7"), c.get("new"), "error was not stored");`,
    `import java.util.*;
import java.util.function.*;

class CacheAside {
    private final Function<String, String> db;
    private final Map<String, Optional<String>> cache = new HashMap<>();
    private int hits, loads;
    CacheAside(Function<String, String> db) { this.db = db; }
    Optional<String> get(String key) {
        Optional<String> v = cache.get(key);
        if (v != null) { hits++; return v; }
        loads++;
        v = Optional.ofNullable(db.apply(key));
        cache.put(key, v);
        return v;
    }
    void evict(String key) { cache.remove(key); }
    int hits() { return hits; }
    int loads() { return loads; }
}`],
  ['c', 'Lock with token and fence', 'Write `class Locks` with `void tick(long millis)`, `long tryLock(String name, String owner, long millis)` (returns a fencing number that rises by 1 with **every** lock granted, across all names, starting at 1; `-1` if the lock is held, even by the same owner) and `boolean unlock(String name, String owner)` (only if the owner still holds it). An expired lock counts as free.',
    `import java.util.*;

class Locks {
    private final Map<String, String> owners = new HashMap<>();
    void tick(long millis) { }
    long tryLock(String name, String owner, long millis) { owners.put(name, owner); return 1; }
    boolean unlock(String name, String owner) { return owners.remove(name) != null; }
}`,
    `Locks l = new Locks();
checkEq(1L, l.tryLock("r", "A", 100), "A gets it"); checkEq(-1L, l.tryLock("r", "B", 100), "held"); checkEq(-1L, l.tryLock("r", "A", 100), "not reentrant");
checkEq(2L, l.tryLock("other", "B", 100), "other name, next number");
l.tick(100); checkEq(3L, l.tryLock("r", "B", 100), "expired, B gets it");
check(!l.unlock("r", "A"), "A may not release"); checkEq(-1L, l.tryLock("r", "C", 5), "B still holds it");
check(l.unlock("r", "B"), "B releases"); check(!l.unlock("r", "B"), "only once"); checkEq(4L, l.tryLock("r", "C", 5), "free again");
l.tick(5); check(!l.unlock("r", "C"), "expired before the release");`,
    `import java.util.*;

class Locks {
    private record Lock(String owner, long until) { }
    private final Map<String, Lock> held = new HashMap<>();
    private long now, fence;
    void tick(long millis) { now += millis; }
    private Lock live(String name) {
        Lock l = held.get(name);
        return l != null && l.until() > now ? l : null;
    }
    long tryLock(String name, String owner, long millis) {
        if (live(name) != null) return -1;
        held.put(name, new Lock(owner, now + millis));
        return ++fence;
    }
    boolean unlock(String name, String owner) {
        Lock l = live(name);
        if (l == null || !l.owner().equals(owner)) return false;
        held.remove(name);
        return true;
    }
}`],
],
'mongodb-java': [
  ['m', 'What is atomic in MongoDB without a transaction?', ['A whole collection', 'Changes to one document', 'Every pipeline', 'Nothing'], 1, 'All operators in one updateOne take effect together.'],
  ['m', 'How large may a document be?', ['1 MB', '4 MB', '16 MB', 'Unlimited'], 2, 'A growing array reaches the limit sooner or later.'],
  ['m', 'Which filter finds orders in which **the same** line has sku tea and quantity 1?', ['Two conditions with `and`', '`in`', '`all`', '`elemMatch`'], 3, 'Two separate conditions may be met by different elements.'],
  ['m', 'What does `eq("status", null)` find?', ['Documents with null and those without the field', 'Only those with null', 'Only those without the field', 'Nothing'], 0, 'To distinguish them use exists or type.'],
  ['m', 'What does `matchedCount = 0` mean with a filter on the expected state?', ['An error in the syntax', 'Someone else was faster, or there is no such document', 'The index is missing', 'The write was not confirmed'], 1, 'The condition protects against double execution.'],
  ['m', 'What does `$unwind` do?', ['Sorts', 'Groups', 'Creates one document per array element', 'Deletes the array'], 2, 'Like flatMap in a stream.'],
  ['m', 'Why does `$match` belong at the beginning of a pipeline?', ['The syntax demands it', '`$group` would fail', 'It is a matter of style', 'There it can use an index and reduces the work of all later stages'], 3, 'After other stages only intermediate results are left.'],
  ['m', 'What does `$lookup` return if nothing matches?', ['The document with an empty array', 'No document', 'null', 'An error'], 0, 'It behaves like a left join.'],
  ['m', 'What does the ESR rule say about compound indexes?', ['Exact, Short, Range', 'Equality, Sort, Range', 'Every Sort Reversed', 'Equality, Shard, Replica'], 1, 'Thus the index supplies the order and no sort in memory is needed.'],
  ['m', 'What does `COLLSCAN` in the `explain` output mean?', ['An index is used', 'A covered query', 'The whole collection is read', 'A sharded query'], 2, 'You want to see IXSCAN and few documents examined.'],
  ['m', 'What does the default write concern `majority` guarantee?', ['All nodes have the write', 'The write is on disk of the primary', 'Nothing', 'The write survives the failure of the primary'], 3, 'The newly elected primary comes from the majority.'],
  ['m', 'What does the driver use as `_id` if you do not provide one?', ['An `ObjectId`', 'A rising number', 'A UUID', 'The hash of the document'], 0, '12 bytes beginning with the time in seconds.'],
  ['m', 'What does `save()` in Spring Data MongoDB do with an existing document?', ['Changes only modified fields', 'Replaces the whole document', 'Throws an exception', 'Inserts a second one'], 1, 'Changes by others to other fields are lost without @Version.'],
  ['m', 'What does Spring Data MongoDB **not** have, unlike JPA?', ['Repositories', '`@Version`', 'Dirty checking', 'Derived queries'], 2, 'Without save or update nothing is written.'],
  ['m', 'Which array should not be embedded?', ['Order lines', 'Three phone numbers', 'Tags of an article', 'All log entries of a device'], 3, 'It has no upper limit.'],
  ['m', 'How do you prevent duplicates with simultaneous upserts?', ['With a unique index', 'With `$lookup`', 'With `sort`', 'Upsert is always safe'], 0, 'Otherwise both can find nothing and insert.'],
  ['m', 'What is suitable for amounts of money in BSON?', ['`double`', '`Decimal128` or whole cents', '`string`', '`date`'], 1, 'double cannot represent 0.10 exactly.'],
  ['m', 'What is a multikey index?', ['An index over several fields', 'A unique index', 'An index on an array field with one entry per element', 'An index on two collections'], 2, 'So lines.sku = tea is found quickly.'],
  ['m', 'Which shard key is bad?', ['Customer id', 'Hash of the order id', 'Tenant and customer', 'The creation date'], 3, 'All new documents land on the same shard.'],
  ['m', 'What happens if a transaction covers three collections?', ['It works on a replica set, but costs more and is limited in time', 'It is impossible', 'It is the normal case', 'It needs JTA'], 0, 'If it is needed constantly, the document boundaries are wrong.'],
  ['o', `List<Map<String, Object>> lines = List.of(Map.of("sku", "tea", "qty", 2), Map.of("sku", "pot", "qty", 1));
boolean two = lines.stream().anyMatch(l -> l.get("sku").equals("tea")) && lines.stream().anyMatch(l -> l.get("qty").equals(1));
boolean elem = lines.stream().anyMatch(l -> l.get("sku").equals("tea") && l.get("qty").equals(1));
System.out.println(two + " " + elem);`, ['true true', 'true false', 'false false', 'false true'], 1, 'The difference between two conditions and elemMatch.'],
  ['o', `Map<String, Object> doc = new TreeMap<>(Map.of("status", "OPEN", "version", 0));
int[] matched = new int[2];
for (int i = 0; i < 2; i++)
    if (doc.get("status").equals("OPEN")) { matched[i] = 1; doc.put("status", "PAID"); doc.merge("version", 1, (a, b) -> (Integer) a + (Integer) b); }
System.out.println(Arrays.toString(matched) + " " + doc.get("version"));`, ['[1, 1] 2', '[0, 1] 1', '[1, 0] 1', '[1, 0] 2'], 2, 'The second attempt no longer finds the expected state.'],
  ['o', `List<List<String>> orders = List.of(List.of("tea", "pot"), List.of("tea"), List.of());
Map<String, Long> n = orders.stream().flatMap(List::stream).collect(Collectors.groupingBy(s -> s, TreeMap::new, Collectors.counting()));
System.out.println(n);`, ['{pot=1, tea=1}', '{=1, pot=1, tea=2}', '{pot=2, tea=1}', '{pot=1, tea=2}'], 3, '$unwind plus $group; an empty array produces no document.'],
  ['o', `Object a = 5, b = "5";
List<Object> values = List.of(a, b, 5);
System.out.println(values.stream().filter(v -> v.equals(5)).count());`, ['2', '3', '1', '0'], 0, 'As in BSON the type is part of the value.'],
  ['o', `int docs = 1000, open = 10, lines = 3;
int matchFirst = docs + open * lines;
int unwindFirst = docs * lines + docs * lines;
System.out.println(matchFirst + " " + unwindFirst);`, ['1000 3000', '1030 6000', '1030 3000', '1300 6000'], 1, 'Documents touched by $match and $unwind in either order.'],
  ['o', `Map<String, Object> stored = new TreeMap<>(Map.of("name", "Ana", "city", "Pune"));
Map<String, Object> a = new TreeMap<>(stored), b = new TreeMap<>(stored);
a.put("name", "Anna"); stored = a;                       // save() by A
b.put("city", "Goa"); stored = b;                        // save() by B
System.out.println(stored);`, ['{city=Goa, name=Anna}', '{city=Pune, name=Anna}', '{city=Goa, name=Ana}', '{city=Pune, name=Ana}'], 2, 'Replacing whole documents loses A’s change; $set on one field would not.'],
  ['o', `Deque<Integer> latest = new ArrayDeque<>();
for (int c = 1; c <= 7; c++) { latest.addLast(c); while (latest.size() > 3) latest.removeFirst(); }
System.out.println(latest);`, ['[1, 2, 3]', '[7, 6, 5]', '[4, 5, 6]', '[5, 6, 7]'], 3, '$push with $slice: -3 keeps the latest three.'],
  ['o', `record Row(String city, int day, int total) { }
class Main {
    public static void main(String[] args) {
        var index = new java.util.ArrayList<>(java.util.List.of(new Row("Pune", 2, 50), new Row("Goa", 9, 90), new Row("Pune", 5, 10), new Row("Pune", 4, 80)));
        index.sort(java.util.Comparator.comparing(Row::city).thenComparing(Row::day, java.util.Comparator.reverseOrder()));
        System.out.println(index.stream().filter(r -> r.city().equals("Pune") && r.total() >= 50).map(Row::day).toList());
    }
}`, ['[4, 2]', '[2, 4]', '[5, 4, 2]', '[9, 4, 2]'], 0, 'Equality, then sort: the index already supplies the newest first.'],
  ['o', `Map<Integer, String> byId = new TreeMap<>(Map.of(1, "Pune"));
String old = byId.putIfAbsent(9, "Goa");
String again = byId.putIfAbsent(9, "Delhi");
System.out.println(old + " " + again + " " + byId.size());`, ['Goa Delhi 3', 'null Goa 2', 'null null 2', 'Goa Goa 2'], 1, 'Like an upsert with $setOnInsert: the second call changes nothing.'],
  ['o', `String id = "65a000000000000000000001";
long seconds = Long.parseLong(id.substring(0, 8), 16);
System.out.println(id.length() / 2 + " " + java.time.Instant.ofEpochSecond(seconds).toString().substring(0, 7));`, ['24 2024-01', '12 1970-01', '12 2024-01', '8 2024-01'], 2, 'The first four of the twelve bytes are the time.'],
  ['o', `Map<String, Object> v1 = new HashMap<>(Map.of("name", "Ana"));
Integer points = (Integer) v1.get("points");
try { int p = (Integer) v1.get("points"); System.out.println(p); }
catch (NullPointerException e) { System.out.println(points + " NPE"); }`, ['0', 'null 0', '0 NPE', 'null NPE'], 3, 'An old document without the new field: a primitive component fails, a wrapper is null.'],
  ['o', `int nodes = 3, majority = nodes / 2 + 1;
for (int alive = 3; alive >= 1; alive--) System.out.print((alive >= majority) + " ");`, ['true true false', 'true true true', 'true false false', 'false true true'], 0, 'With one of three nodes there is no primary any more, so no writes.'],
  ['t', 'How do you change a document safely when several users write simultaneously?', 'The best way is an update operator with the expected state in the filter: updateOne where _id = 2 and status = OPEN, set status = PAID, inc version. The change takes place on the server and is atomic for the document. If matchedCount is 0, someone else was faster, and I load and decide anew.\nIf the change needs logic in Java or comes from a form, I load the document with its version and replace it only if the version is still the same. Spring Data does this with @Version and throws an OptimisticLockingFailureException. What I avoid is load, change, save without a condition, since save replaces the whole document and overwrites changes to other fields. A transaction is only necessary if several documents must change together.'],
  ['t', 'Explain the aggregation pipeline by means of an example.', 'I want the sold pieces per article from paid orders. Stage one is $match with status PAID; it can use an index and reduces the amount. Then $unwind on lines creates one document per line. $group with _id = $lines.sku and sum of $lines.qty adds up. Finally $sort in descending order and $limit 10.\nIt corresponds to filter, flatMap, groupingBy and sorted in a Java stream or to where, join, group by and order by in SQL. The order matters: if I unwind first, all orders are expanded and only then filtered. Each stage may use 100 MB of memory before it writes to disk. With $lookup I can add data from another collection, for which its field must be indexed. I develop such pipelines step by step in Compass and check them with explain.'],
  ['t', 'When do you embed, and when do you reference in MongoDB?', 'I embed what is always read together with the parent, belongs only to it and has an upper limit: order lines, addresses, options of a product. The advantage is one read and an atomic change. I reference what is shared, changed separately, or grows without limit: customers, comments, events.\nThere are intermediate forms. The subset pattern keeps the latest ten comments in the article and all of them in their own collection. The extended reference copies the few fields needed for display, such as the customer’s name. The bucket pattern collects measurements of an hour in one document. For each copy I need an answer to who updates it. The question that decides most cases is: can I name an upper limit for this array? If not, it does not belong into the document.'],
  ['t', 'How do you design indexes in MongoDB?', 'I start from the most frequent queries. For a compound index I follow ESR: first fields that are compared for equality, then the sort field, then the range. For orders of a city with a status, newest first, above a sum: city, status, created descending, total. Thus the index supplies the order, and no sort in memory is required.\nI check with explain executionStats: IXSCAN instead of COLLSCAN, totalDocsExamined close to nReturned, no SORT stage. One index serves queries on its leading fields too, so I avoid separate ones. Partial indexes contain only relevant documents, such as open orders; TTL indexes delete old ones. Each index costs memory and time when writing, so I remove unused ones, which $indexStats shows. For array fields there is one entry per element, which can become large.'],
  ['t', 'What does MongoDB offer in terms of transactions and consistency?', 'Changes to one document are always atomic, including nested parts. Since version 4.0 there are transactions over several documents on replica sets, since 4.2 on sharded clusters, with snapshot isolation. They have a limit of 60 seconds by default, cost additional coordination, and must be repeated on transient errors; withTransaction of the driver does this.\nThe write concern determines when a write counts as confirmed; majority is the default and survives the change of the primary. The read concern determines what I may see, for example only data confirmed by the majority. Reading goes to the primary unless I permit secondaries, which may lag. My rule: draw document boundaries so that one operation affects one document, and use transactions for the few exceptions, such as a transfer between two accounts.'],
  ['t', 'What are the differences between Spring Data JPA and Spring Data MongoDB?', 'They look alike: repositories, derived queries, @Id, @Version, paging. Underneath they behave differently. JPA has a persistence context: loaded entities are observed, and changes are written at the flush. MongoDB has none of this; I must call save or an update, and each findById creates a new object.\nsave replaces the whole document, whereas JPA sends an UPDATE for the row. Relationships are embedded or kept as an id; @DBRef exists but causes further queries and is rarely a good idea. There is no Flyway for the structure by default; I create indexes in a migration, since automatic creation is switched off. @Transactional needs a MongoTransactionManager bean and a replica set. For updates of single fields and pipelines I use MongoTemplate.'],
  ['t', 'How do you deal with schema changes in MongoDB?', 'The database accepts any form, so the code must cope with old documents. For a new optional field I make sure that reading works without it: wrapper type or default in the constructor. For larger changes I add a schemaVersion. The reading code understands the old and the new form, and writing always creates the new one, so documents migrate gradually upon being saved.\nFor the rest a background job migrates in portions, and only when no old documents remain do I remove the old reading code. Tools such as Mongock run such migrations in a controlled way, like Flyway. Additionally I can define a JSON schema validator for the collection, which refuses documents of the wrong form; it is a good protection against typing errors in field names and wrong types such as "5" instead of 5.'],
  ['t', 'How do replica set and sharding differ?', 'A replica set consists of several copies of the same data. One primary takes the writes, the secondaries copy its oplog. It serves availability: if the primary fails, the majority elects a new one within seconds. It does not increase the write capacity, since every node has everything.\nSharding divides the data by a shard key among several replica sets and so increases storage and write capacity. Queries with the shard key go to one shard, all others to every one. The key must have many values, distribute evenly and occur in the most frequent queries. A rising key such as the date makes one shard hot; hashing helps, but destroys range queries. Since sharding makes operation considerably more complicated, I first use better indexes, a larger server and archiving.'],
  ['t', 'When would you choose PostgreSQL with jsonb instead of MongoDB?', 'If most data are relational and only some attributes are variable. Then the fixed fields are columns with types and foreign keys, and the rest lies in a jsonb column with a GIN index. I keep joins, transactions over everything, and one database in operation. For many projects this is enough.\nMongoDB plays to its strengths if the documents themselves are the main thing: deeply nested, changed at individual points with operators, evaluated with pipelines, distributed over shards. In PostgreSQL changing a small part of a jsonb value writes the whole value again, statistics for the planner within JSON are weak, and horizontal distribution needs extensions. I also ask what the team knows and what already exists. An additional database just for a flexible column is rarely justified.'],
  ['t', 'How do you use MongoDB as a job queue, and what should you watch?', 'A job document has a status, a due time and an owner. A worker fetches with findOneAndUpdate: filter status = NEW and due <= now, sorted by due, set status = RUNNING, owner and lockedUntil, and gets the document back. Since the operation is atomic, no two workers get the same job. After processing it sets DONE.\nIf a worker crashes, the job remains in RUNNING; so the filter also includes jobs whose lockedUntil has passed. Thus a job can run twice, and processing must be idempotent. I count attempts and put a job aside after five. An index on status and due is necessary, and a TTL index removes finished jobs. For notifications without polling there are change streams. With a high load or several consumers per message I use a real broker.'],
  ['c', 'Update operators', 'Write `class Doc` with the constructor `Doc(java.util.Map<String, Object> fields)`, `java.util.Map<String, Object> fields()` and `boolean update(java.util.Map<String, Object> filter, java.util.Map<String, Object> set, java.util.Map<String, Integer> inc)`. All filter fields must be equal, otherwise nothing is changed and the result is `false`. `inc` treats a missing field as 0; if an `inc` field is not an `Integer`, throw an `IllegalArgumentException` with the field name as the message, and change **nothing** (atomic).',
    `import java.util.*;

class Doc {
    private final Map<String, Object> fields;
    Doc(Map<String, Object> fields) { this.fields = new TreeMap<>(fields); }
    Map<String, Object> fields() { return fields; }
    boolean update(Map<String, Object> filter, Map<String, Object> set, Map<String, Integer> inc) {
        fields.putAll(set);
        inc.forEach((k, v) -> fields.put(k, (Integer) fields.get(k) + v));
        return true;
    }
}`,
    `Doc d = new Doc(Map.of("status", "OPEN", "n", 1));
check(d.update(Map.of("status", "OPEN"), Map.of("status", "PAID"), Map.of("version", 1, "n", 2)), "matches");
checkEq("{n=3, status=PAID, version=1}", new TreeMap<>(d.fields()).toString(), "after the update");
check(!d.update(Map.of("status", "OPEN"), Map.of("n", 99), Map.of()), "no match"); checkEq(3, d.fields().get("n"), "unchanged");
check(!d.update(Map.of("missing", 1), Map.of(), Map.of()), "missing field does not match");
String msg = "";
try { d.update(Map.of(), Map.of("n", 50), Map.of("status", 1)); } catch (IllegalArgumentException e) { msg = e.getMessage(); }
checkEq("status", msg, "wrong type"); checkEq(3, d.fields().get("n"), "nothing was changed");`,
    `import java.util.*;

class Doc {
    private Map<String, Object> fields;
    Doc(Map<String, Object> fields) { this.fields = new TreeMap<>(fields); }
    Map<String, Object> fields() { return fields; }
    boolean update(Map<String, Object> filter, Map<String, Object> set, Map<String, Integer> inc) {
        for (var f : filter.entrySet()) if (!f.getValue().equals(fields.get(f.getKey()))) return false;
        Map<String, Object> next = new TreeMap<>(fields);
        next.putAll(set);
        for (var i : inc.entrySet()) {
            Object old = next.getOrDefault(i.getKey(), 0);
            if (!(old instanceof Integer n)) throw new IllegalArgumentException(i.getKey());
            next.put(i.getKey(), n + i.getValue());
        }
        fields = next;
        return true;
    }
}`],
  ['c', 'A small pipeline', 'Write `class Pipe` with `static Pipe of(java.util.List<java.util.Map<String, Object>> docs)`, `Pipe match(String field, Object value)`, `Pipe unwind(String field)` (documents without the field or with an empty list disappear), `Pipe groupSum(String by, String sum)` (documents `{_id, sum}` ordered by the string of `_id`; `sum` as `Integer`) and `java.util.List<java.util.Map<String, Object>> list()`. The input documents must not be changed.',
    `import java.util.*;

class Pipe {
    private final List<Map<String, Object>> docs;
    private Pipe(List<Map<String, Object>> docs) { this.docs = docs; }
    static Pipe of(List<Map<String, Object>> docs) { return new Pipe(docs); }
    Pipe match(String field, Object value) { return this; }
    Pipe unwind(String field) { return this; }
    Pipe groupSum(String by, String sum) { return this; }
    List<Map<String, Object>> list() { return docs; }
}`,
    `List<Map<String, Object>> in = List.of(
    Map.of("status", "PAID", "sku", List.of("tea", "pot"), "qty", 2), Map.of("status", "PAID", "sku", List.of("tea"), "qty", 5),
    Map.of("status", "OPEN", "sku", List.of("tea"), "qty", 9), Map.of("status", "PAID", "sku", List.of(), "qty", 1), Map.of("status", "PAID", "qty", 1));
checkEq(4, Pipe.of(in).match("status", "PAID").list().size(), "match");
checkEq(3, Pipe.of(in).match("status", "PAID").unwind("sku").list().size(), "unwind drops empty and missing");
checkEq(List.of(Map.of("_id", "pot", "sum", 2), Map.of("_id", "tea", "sum", 7)), Pipe.of(in).match("status", "PAID").unwind("sku").groupSum("sku", "qty").list(), "group");
checkEq(List.of("tea", "pot"), in.get(0).get("sku"), "input unchanged"); checkEq(List.of(), Pipe.of(in).match("status", "X").groupSum("sku", "qty").list(), "empty");`,
    `import java.util.*;

class Pipe {
    private final List<Map<String, Object>> docs;
    private Pipe(List<Map<String, Object>> docs) { this.docs = docs; }
    static Pipe of(List<Map<String, Object>> docs) { return new Pipe(docs); }
    Pipe match(String field, Object value) { return new Pipe(docs.stream().filter(d -> value.equals(d.get(field))).toList()); }
    Pipe unwind(String field) {
        List<Map<String, Object>> out = new ArrayList<>();
        for (var d : docs) if (d.get(field) instanceof List<?> l) for (Object x : l) {
            Map<String, Object> copy = new HashMap<>(d);
            copy.put(field, x);
            out.add(copy);
        }
        return new Pipe(out);
    }
    Pipe groupSum(String by, String sum) {
        Map<String, Object> ids = new TreeMap<>();
        Map<String, Integer> sums = new HashMap<>();
        for (var d : docs) {
            String k = String.valueOf(d.get(by));
            ids.put(k, d.get(by));
            sums.merge(k, (Integer) d.get(sum), Integer::sum);
        }
        List<Map<String, Object>> out = new ArrayList<>();
        ids.forEach((k, id) -> { Map<String, Object> m = new HashMap<>(); m.put("_id", id); m.put("sum", sums.get(k)); out.add(m); });
        return new Pipe(out);
    }
    List<Map<String, Object>> list() { return docs; }
}`],
  ['c', 'Buckets for measurements', 'Write `class Buckets` with the constructor `Buckets(int max)`, `void add(String sensor, int value)`, `int documents()` and `double average(String sensor)`. Per sensor the measurements are collected in documents with at most `max` values; a new document begins only when the last one of this sensor is full. Each document stores `count` and `sum`, so that `average` does not need the individual values. Unknown sensor: `0.0`.',
    `import java.util.*;

class Buckets {
    private final List<Integer> values = new ArrayList<>();
    Buckets(int max) { }
    void add(String sensor, int value) { values.add(value); }
    int documents() { return values.size(); }
    double average(String sensor) { return values.stream().mapToInt(i -> i).average().orElse(0); }
}`,
    `Buckets b = new Buckets(3);
for (int i = 1; i <= 7; i++) b.add("s1", i);
checkEq(3, b.documents(), "3 + 3 + 1"); b.add("s2", 100); checkEq(4, b.documents(), "own document per sensor");
b.add("s1", 8); b.add("s1", 9); checkEq(4, b.documents(), "the open one is filled up"); b.add("s1", 10); checkEq(5, b.documents(), "a new one");
checkEq(5.5, b.average("s1"), "average"); checkEq(100.0, b.average("s2"), "other sensor"); checkEq(0.0, b.average("?"), "unknown");`,
    `import java.util.*;

class Buckets {
    private static class Bucket { int count; long sum; }
    private final Map<String, List<Bucket>> bySensor = new HashMap<>();
    private final int max;
    Buckets(int max) { this.max = max; }
    void add(String sensor, int value) {
        List<Bucket> l = bySensor.computeIfAbsent(sensor, k -> new ArrayList<>());
        if (l.isEmpty() || l.getLast().count == max) l.add(new Bucket());
        Bucket b = l.getLast();
        b.count++;
        b.sum += value;
    }
    int documents() { return bySensor.values().stream().mapToInt(List::size).sum(); }
    double average(String sensor) {
        long n = 0, sum = 0;
        for (Bucket b : bySensor.getOrDefault(sensor, List.of())) { n += b.count; sum += b.sum; }
        return n == 0 ? 0.0 : (double) sum / n;
    }
}`],
],
'elasticsearch-java': [
  ['m', 'What does an inverted index map?', ['Document to words', 'Term to documents', 'Id to JSON', 'Query to result'], 1, 'Like the index at the end of a book.'],
  ['m', 'What does the english analyzer do with “The Running Shoes”?', ['the, running, shoes', 'The Running Shoes', 'run, shoe', 'running shoes'], 2, 'Lower case, without filler words, reduced to the stem.'],
  ['m', 'Why does a `term` query for “Running” find nothing in a `text` field?', ['term is case-insensitive', 'The field is too long', 'The refresh is missing', 'The index contains the analysed term, and term does not analyse the input'], 3, 'Use match for text fields.'],
  ['m', 'Which field type suits status, brand and part numbers?', ['`keyword`', '`text`', '`object`', '`float`'], 0, 'Stored unchanged, for exact filters, sorting and aggregations.'],
  ['m', 'What raises the BM25 score of a term?', ['It occurs in many documents', 'It is rare in the index', 'The document is long', 'It is short'], 1, 'The idf is greater for rare terms.'],
  ['m', 'What does saturation mean with BM25?', ['The index is full', 'Every occurrence counts the same', 'Further occurrences bring less and less', 'Long texts are excluded'], 2, 'The tenth “shoe” hardly changes the score.'],
  ['m', 'Where does the condition “price ≤ 100” belong in a `bool` query?', ['`must`', '`should`', '`must_not`', '`filter`'], 3, 'Only yes or no: no score, cacheable.'],
  ['m', 'What does `should` do next to a `must`?', ['Raises the score of documents that match', 'Excludes documents', 'Is ignored', 'Sorts'], 0, 'It is optional as soon as a must or filter is present.'],
  ['m', 'What does `fuzziness: AUTO` permit for a word with five letters?', ['No error', 'One edit', 'Two edits', 'Any number'], 1, '0–2 characters: 0, 3–5: 1, more: 2.'],
  ['m', 'A document has just been saved and is not found in a search. Why?', ['It was refused', 'The shard is missing', 'The refresh, by default every second, is still to come', 'The score is 0'], 2, 'A get by id would already return it.'],
  ['m', 'What is the limit of `from + size` by default?', ['100', '1,000', '100,000', '10,000'], 3, 'Beyond that use search_after.'],
  ['m', 'What does `search_after` need?', ['A sort with a unique last field', 'A scroll id', 'The page number', 'A keyword query'], 0, 'Otherwise documents with equal values are skipped or repeated.'],
  ['m', 'The bulk request answers with HTTP 200. What must you still check?', ['Nothing', '`errors()` and the individual items', 'The refresh', 'The number of shards'], 1, 'Individual documents may have been refused.'],
  ['m', 'What is a dual write?', ['Two replicas', 'Two fields for one text', 'Writing to the database and the index without a common transaction', 'A bulk request'], 2, 'After an error in between both differ.'],
  ['m', 'How do you change the analyzer of an existing field?', ['With `PUT _mapping`', 'With a restart', 'Not at all, ever', 'New index with a new mapping, reindex, switch the alias'], 3, 'Existing terms were produced with the old analyzer.'],
  ['m', 'Why does the application use an alias instead of the index name?', ['It can be switched atomically to a new index', 'It is shorter', 'It is faster', 'It saves shards'], 0, 'Including the way back if something is wrong.'],
  ['m', 'Why are the counts of a `terms` aggregation sometimes imprecise?', ['Because of the refresh', 'Each shard supplies only its top values', 'Because of rounding', 'Because of the analyzer'], 1, 'A larger shard_size improves it.'],
  ['m', 'What happens on an update of a document in Lucene?', ['The segment is changed', 'Only the field is overwritten', 'The old one is marked as deleted, the new one written into a new segment', 'The index is rebuilt'], 2, 'Segments are immutable; merges clean up later.'],
  ['m', 'What is dynamic mapping dangerous for?', ['Speed of `match`', 'The refresh', 'Replicas', 'Wrongly guessed types and thousands of fields'], 3, 'Set dynamic to strict or false.'],
  ['m', 'What should be the document id in the index?', ['The id from the database', 'A new UUID', 'The time', 'The name'], 0, 'Then repeating an event overwrites instead of duplicating.'],
  ['o', `List<String> docs = List.of("red shoe", "blue shoe", "red pot");
Map<String, List<Integer>> index = new TreeMap<>();
for (int i = 0; i < docs.size(); i++) for (String w : docs.get(i).split(" ")) index.computeIfAbsent(w, k -> new ArrayList<>()).add(i);
System.out.println(index);`, ['{red=[0, 2], blue=[1], shoe=[0, 1], pot=[2]}', '{blue=[1], pot=[2], red=[0, 2], shoe=[0, 1]}', '{blue=[2], pot=[3], red=[1, 3], shoe=[1, 2]}', '{0=[red, shoe], 1=[blue, shoe], 2=[red, pot]}'], 1, 'Sorted terms, each with its ascending list.'],
  ['o', `Set<Integer> red = new TreeSet<>(Set.of(0, 2, 5)), shoe = new TreeSet<>(Set.of(0, 1, 5, 7));
Set<Integer> and = new TreeSet<>(red), or = new TreeSet<>(red);
and.retainAll(shoe);
or.addAll(shoe);
System.out.println(and + " " + or.size());`, ['[0, 5] 7', '[0, 1, 2, 5, 7] 2', '[0, 5] 5', '[0] 5'], 2, 'operator and: intersection; or: union.'],
  ['o', `Function<String, List<String>> analyze = s -> Arrays.stream(s.toLowerCase().split("[^a-z]+")).filter(w -> !w.isEmpty()).toList();
Set<String> index = new TreeSet<>(analyze.apply("Red Running-Shoes!"));
System.out.println(index.contains("Running") + " " + index.containsAll(analyze.apply("RUNNING shoes")));`, ['true true', 'true false', 'false false', 'false true'], 3, 'term without an analyzer finds nothing, match with the same one does.'],
  ['o', `double k = 1.2;
StringBuilder sb = new StringBuilder();
for (int tf : new int[] {1, 2, 10, 100}) sb.append(Math.round(100 * tf / (tf + k))).append(' ');
System.out.println(sb.toString().trim());`, ['45 63 89 99', '45 90 100 100', '1 2 10 100', '99 89 63 45'], 0, 'Saturation: the value approaches 100 and never exceeds it.'],
  ['o', `int n = 1000;
for (int df : new int[] {1, 100, 900}) System.out.print(Math.round(10 * Math.log(1 + (n - df + 0.5) / (df + 0.5))) / 10.0 + " ");`, ['0.1 2.3 6.5 ', '6.5 2.3 0.1 ', '6.5 6.5 6.5 ', '1.0 0.1 0.0 '], 1, 'The rarer the term, the greater its idf.'],
  ['o', `int shards = 5, from = 9_990, size = 10;
System.out.println(shards * (from + size) + " " + shards * size);`, ['10000 10', '50000 10', '50000 50', '49950 50'], 2, 'Hits to be merged with from/size and with search_after.'],
  ['o', `record P(int price, String sku) { }
class Main {
    public static void main(String[] args) {
        var all = java.util.List.of(new P(10, "a"), new P(10, "b"), new P(10, "c"), new P(20, "d"));
        var last = new P(10, "b");
        System.out.println(all.stream().filter(p -> p.price() > last.price()).map(P::sku).toList() + " "
            + all.stream().filter(p -> p.price() > last.price() || p.price() == last.price() && p.sku().compareTo(last.sku()) > 0).map(P::sku).toList());
    }
}`, ['[c, d] [c, d]', '[d] [d]', '[d] [b, c, d]', '[d] [c, d]'], 3, 'Without the unique second field c is lost.'],
  ['o', `List<Map<String, Integer>> shards = List.of(Map.of("a", 10, "b", 9, "c", 8), Map.of("d", 10, "e", 9, "c", 8));
Map<String, Integer> merged = new TreeMap<>();
for (var s : shards) s.entrySet().stream().sorted(Map.Entry.<String, Integer>comparingByValue().reversed()).limit(2).forEach(e -> merged.merge(e.getKey(), e.getValue(), Integer::sum));
System.out.println(merged.containsKey("c") + " " + merged.get("a"));`, ['false 10', 'true 10', 'true 16', 'false 9'], 0, 'c is the most frequent with 16, but in third place on both shards.'],
  ['o', `static boolean oneEdit(String a, String b) {
    for (int i = 0; i + 1 < a.length(); i++)
        if ((a.substring(0, i) + a.charAt(i + 1) + a.charAt(i) + a.substring(i + 2)).equals(b)) return true;
    return false;
}
System.out.println(oneEdit("sheo", "shoe") + " " + oneEdit("seho", "shoe"));`, ['true true', 'true false', 'false true', 'false false'], 1, 'Swapping two neighbours is one step; the second needs two.'],
  ['o', `Map<Integer, Integer> version = new TreeMap<>();
Map<Integer, String> index = new TreeMap<>();
Object[][] events = {{1, 1, "tea"}, {1, 3, "green tea"}, {1, 2, "teaa"}, {1, 3, "green tea"}};
int applied = 0;
for (Object[] e : events) if ((Integer) e[1] > version.getOrDefault((Integer) e[0], 0)) { version.put((Integer) e[0], (Integer) e[1]); index.put((Integer) e[0], (String) e[2]); applied++; }
System.out.println(index.get(1) + " " + applied);`, ['teaa 3', 'green tea 4', 'green tea 2', 'tea 1'], 2, 'External version: late and repeated events have no effect.'],
  ['o', `Map<String, String> alias = new HashMap<>(Map.of("products", "products_v1"));
Map<String, Integer> size = Map.of("products_v1", 100, "products_v2", 100);
String before = alias.get("products");
if (size.get("products_v2").equals(size.get("products_v1"))) alias.put("products", "products_v2");
System.out.println(before + " → " + alias.get("products"));`, ['products_v2 → products_v1', 'products → products_v2', 'products_v1 → products_v1', 'products_v1 → products_v2'], 3, 'The application only knows the alias.'],
  ['o', `List<String> buffer = new ArrayList<>(), searchable = new ArrayList<>();
Map<Integer, String> byId = new HashMap<>();
buffer.add("tea"); byId.put(1, "tea");
String first = searchable.contains("tea") + "/" + (byId.get(1) != null);
searchable.addAll(buffer); buffer.clear();               // refresh
System.out.println(first + " " + searchable.contains("tea"));`, ['false/true true', 'true/true true', 'false/false true', 'false/true false'], 0, 'get by id at once, search only after the refresh.'],
  ['t', 'How does an inverted index work, and why is it faster than LIKE?', 'When indexing, the analyzer breaks the text into terms. For each term the index keeps a sorted list of the documents that contain it, together with frequency and positions. Upon a search the term is looked up in the sorted dictionary, and the list is already the answer. For several words the sorted lists are intersected or merged.\nLIKE with a leading percent sign cannot use a B-tree index, since the beginning is unknown; the database has to read every row and search in every text. The effort rises with the total amount of text, with the inverted index mainly with the number of hits. In addition there are things LIKE cannot do: word forms, typing errors, relevance. In return the index must be maintained, and a change means deleting and adding again.'],
  ['t', 'What is the difference between `text` and `keyword`, and between `match` and `term`?', 'A text field passes through an analyzer: the content is split, put into lower case, and perhaps reduced to its stem. A keyword field is stored as a whole. match analyses the search text with the analyzer of the field and then searches for the terms. term takes the input unchanged.\nSo match belongs to text, term to keyword. term on a text field is the classic mistake: the index contains run, I am looking for Running, no hit, no error. The other way round, sorting and grouping do not work on text, since only individual terms are available. If I need both, for example a product name for searching and sorting, I create a multi-field: name as text and name.raw as keyword. The decision must be made beforehand, since the mapping of existing fields cannot be changed.'],
  ['t', 'How is relevance calculated, and how do you improve it?', 'By default with BM25. For each search term three things count: how rare it is in the index, how often it occurs in the document with a decreasing effect, and how long the field is compared to the average. The values are added over all terms. The number only serves to sort within a search; it is not a percentage.\nTo improve it I first look at real searches, especially those without hits or without a click. Then come simple means: the right analyzer, synonyms, a higher weight for the title than the description, a phrase as should for a bonus, business signals such as availability through function_score. With explain I see how a score arises. I measure each change against a list of searches with expected results, since what improves one search can worsen ten others. Semantic search with vectors can be added as a second source.'],
  ['t', 'How do you keep a search index in step with the database?', 'The database is the source of truth, the index a derived copy. Writing both in one method is a dual write: if the second one fails or the transaction is rolled back, they differ permanently. Therefore in the same transaction I write an entry into an outbox table. A worker reads it, updates the index and only then marks it as done. Alternatively Debezium reads the log of the database.\nBoth deliver at least once and possibly late. So I use the database id as the document id, and an external version, so that repetitions and overtaken events do no harm. The user sees changes after a short delay; I take this into account in the interface. For safety there is a job which compares numbers or checksums, and a complete rebuild into a new index behind an alias.'],
  ['t', 'Why is deep pagination expensive, and what do you do instead?', 'With from = 9,990 and size = 10 each shard must determine its best 10,000 hits, since it does not know which ones are among them globally. The coordinating node receives all of them, sorts and discards nearly everything. The effort rises with the page number and the number of shards, therefore Elasticsearch refuses beyond 10,000.\nInstead I use search_after: I sort by the desired field plus a unique one and hand over the values of the last hit. Each page then costs the same. For a stable view while the index is changing I open a point in time. This does not permit jumping to page 500, but hardly anyone needs that; “next” and good filters are enough. For complete exports I go through the data with search_after and a point in time, or take them straight from the database.'],
  ['t', 'How do you design the mapping of a product index?', 'I go through the fields by use. What people search for in words becomes text with the right language analyzer: name, description. What is filtered, sorted or counted exactly becomes keyword: brand, category, sku. The name receives a subfield raw as keyword. Prices are numbers, best as scaled_float or in cents, dates are date. What is only displayed can be excluded from the index with index: false.\nVariable attributes come as nested objects with name and value or as a flattened field, so that not hundreds of fields arise. I set dynamic to strict, so that typing errors are noticed. I give the index a version, products_v1, and the application uses the alias products, since sooner or later I will have to change the mapping. The definition is kept in the repository and is created by a migration, not automatically by the first document.'],
  ['t', 'What are segments, refresh, flush and merge?', 'A Lucene index consists of immutable segments. New documents first go into a buffer in memory and at the same time into the translog. A refresh, by default every second, turns the buffer into a new searchable segment; that is why a search does not see a new document at once. A flush writes the segments durably to disk and empties the translog.\nDeleted documents are only marked. Merges combine small segments into larger ones in the background and leave out the deleted ones. This design permits searching without locks and good caching, but makes many small updates expensive, since each one rewrites the entire document. In practice: use bulk, do not call refresh with each request, extend the refresh interval during mass imports, and do not put fast-changing counters into the index.'],
  ['t', 'When is PostgreSQL full-text search enough, and when do you take Elasticsearch?', 'PostgreSQL offers tsvector with a GIN index, stemming in several languages, ranking and, with pg_trgm, similarity for typing errors. For internal applications and some hundreds of thousands of texts this is enough, and it has a great advantage: the index is updated in the same transaction, so there is no synchronisation and no second system.\nElasticsearch is worthwhile if search is a core function: fine control of relevance, synonyms, suggestions while typing, facets over many attributes, many languages, very large amounts, or logs with time-based evaluation. In return I take on a cluster with memory requirements, version changes, and the task of keeping it in step. My way: start with PostgreSQL, hide search behind an interface, measure with real users, and switch when a concrete requirement demands it.'],
  ['t', 'How do you sensibly test code that uses a search engine?', 'I separate two things. The building of requests from filters of the user interface I test as a unit: the Java client can print the request as JSON, and I compare the essential parts. That is quick and needs no server. Whether the search really finds the right things depends on analyzer and mapping, so I test it against a real Elasticsearch with Testcontainers in the version used in production.\nThere I create the index with the real mapping, insert a small collection of documents, call refresh, and check cases such as word forms, typing errors, umlauts, empty search and filters. For relevance I check order, not score values, since these depend on the whole index. In addition I test the error paths: search engine unreachable, bulk with one invalid document. A mock of the client would only confirm my assumptions.'],
  ['t', 'What is hybrid search?', 'BM25 finds documents that contain the words of the search. It is precise for names and part numbers, but does not know that “sneaker” and “running shoe” are similar. Semantic search turns text into vectors with a model and looks for the nearest neighbours; it finds similar meanings but is unreliable with exact terms and numbers.\nHybrid search runs both and combines the lists. Since the scores are not comparable, reciprocal rank fusion is often used: each document receives 1 / (60 + rank) from each list, and the sum decides. Elasticsearch and OpenSearch offer this built in, as they can store vectors with an HNSW index. The costs are the calculation of the vectors, memory, and an additional model whose version must match for documents and queries. I introduce it only if evaluated searches show that synonyms are not enough.'],
  ['c', 'An inverted index', 'Write `class InvertedIndex` with `void add(int id, String text)`, `void remove(int id)`, `java.util.List<Integer> all(String query)` (documents with **all** words) and `java.util.List<Integer> any(String query)` (at least one), both ascending. Words are separated by everything except letters and digits and compared in lower case. `add` with an existing id replaces the document. An empty query finds nothing.',
    `import java.util.*;

class InvertedIndex {
    private final Map<String, Set<Integer>> index = new HashMap<>();
    void add(int id, String text) { for (String w : text.split(" ")) index.computeIfAbsent(w, k -> new TreeSet<>()).add(id); }
    void remove(int id) { }
    List<Integer> all(String query) { return any(query); }
    List<Integer> any(String query) {
        Set<Integer> out = new TreeSet<>();
        for (String w : query.split(" ")) out.addAll(index.getOrDefault(w, Set.of()));
        return List.copyOf(out);
    }
}`,
    `InvertedIndex x = new InvertedIndex();
x.add(3, "Red Shoes!"); x.add(1, "red tea-pot"); x.add(2, "blue shoes");
checkEq(List.of(1, 3), x.any("RED"), "case and order"); checkEq(List.of(3), x.all("shoes, red"), "all words"); checkEq(List.of(1, 2, 3), x.any("red shoes"), "any word");
checkEq(List.of(1), x.all("pot"), "split at the hyphen"); checkEq(List.of(), x.all("red moon"), "one word missing");
checkEq(List.of(), x.all(" !"), "empty query"); checkEq(List.of(), x.any(""), "empty query any");
x.add(1, "green cup"); checkEq(List.of(3), x.any("red"), "replaced"); x.remove(3); checkEq(List.of(), x.any("red"), "removed"); x.remove(99); checkEq(List.of(2), x.any("shoes"), "others remain");`,
    `import java.util.*;

class InvertedIndex {
    private final Map<String, Set<Integer>> index = new HashMap<>();
    private static List<String> words(String text) {
        return Arrays.stream(text.toLowerCase(Locale.ROOT).split("[^\\\\p{L}\\\\p{N}]+")).filter(w -> !w.isEmpty()).toList();
    }
    void add(int id, String text) {
        remove(id);
        for (String w : words(text)) index.computeIfAbsent(w, k -> new TreeSet<>()).add(id);
    }
    void remove(int id) { index.values().forEach(s -> s.remove(id)); }
    List<Integer> all(String query) {
        Set<Integer> out = null;
        for (String w : words(query)) {
            Set<Integer> docs = index.getOrDefault(w, Set.of());
            if (out == null) out = new TreeSet<>(docs); else out.retainAll(docs);
        }
        return out == null ? List.of() : List.copyOf(out);
    }
    List<Integer> any(String query) {
        Set<Integer> out = new TreeSet<>();
        for (String w : words(query)) out.addAll(index.getOrDefault(w, Set.of()));
        return List.copyOf(out);
    }
}`],
  ['c', 'Next page with search_after', 'Write `record Hit(String id, int price)` and `class Pages` with `static java.util.List<Hit> page(java.util.List<Hit> all, Hit after, int size)`. Sorted by price ascending, then id. `after == null` means the first page, otherwise only hits **after** this one follow. The given list is unsorted and must not be changed.',
    `import java.util.*;

record Hit(String id, int price) { }
class Pages {
    static List<Hit> page(List<Hit> all, Hit after, int size) {
        return all.stream().filter(h -> after == null || h.price() > after.price()).limit(size).toList();
    }
}`,
    `List<Hit> all = List.of(new Hit("c", 10), new Hit("a", 20), new Hit("b", 10), new Hit("a", 10), new Hit("z", 5));
List<Hit> p1 = Pages.page(all, null, 2);
checkEq(List.of(new Hit("z", 5), new Hit("a", 10)), p1, "first page");
List<Hit> p2 = Pages.page(all, p1.get(1), 2);
checkEq(List.of(new Hit("b", 10), new Hit("c", 10)), p2, "equal prices are not lost");
List<Hit> p3 = Pages.page(all, p2.get(1), 2);
checkEq(List.of(new Hit("a", 20)), p3, "last page"); checkEq(List.of(), Pages.page(all, p3.get(0), 2), "end");
checkEq(List.of(new Hit("b", 10)), Pages.page(all, new Hit("aa", 10), 1), "the hit itself need no longer exist");`,
    `import java.util.*;

record Hit(String id, int price) { }
class Pages {
    static List<Hit> page(List<Hit> all, Hit after, int size) {
        Comparator<Hit> order = Comparator.comparingInt(Hit::price).thenComparing(Hit::id);
        return all.stream().filter(h -> after == null || order.compare(h, after) > 0).sorted(order).limit(size).toList();
    }
}`],
  ['c', 'Combining two result lists', 'Write `class Fusion` with `static java.util.List<String> rrf(java.util.List<java.util.List<String>> lists, int k, int size)` (reciprocal rank fusion). Each document receives `1.0 / (k + rank)` from each list in which it occurs; the rank begins at 1. Sort by the sum in descending order, ties by name, at most `size`.',
    `import java.util.*;

class Fusion {
    static List<String> rrf(List<List<String>> lists, int k, int size) {
        Set<String> out = new LinkedHashSet<>();
        lists.forEach(out::addAll);
        return out.stream().limit(size).toList();
    }
}`,
    `checkEq(List.of("b", "a", "d", "c"), Fusion.rrf(List.of(List.of("a", "b", "c"), List.of("b", "d")), 60, 10), "b is in both lists");
checkEq(List.of("b"), Fusion.rrf(List.of(List.of("a", "b", "c"), List.of("b", "d")), 60, 1), "size");
checkEq(List.of("x", "y"), Fusion.rrf(List.of(List.of("y"), List.of("x")), 60, 5), "tie by name");
checkEq(List.of(), Fusion.rrf(List.of(List.of(), List.of()), 60, 5), "empty");
checkEq(List.of("p", "q", "r"), Fusion.rrf(List.of(List.of("p", "q", "r")), 0, 5), "one list keeps its order");`,
    `import java.util.*;

class Fusion {
    static List<String> rrf(List<List<String>> lists, int k, int size) {
        Map<String, Double> score = new TreeMap<>();
        for (List<String> l : lists) for (int i = 0; i < l.size(); i++) score.merge(l.get(i), 1.0 / (k + i + 1), Double::sum);
        return score.entrySet().stream()
            .sorted(Map.Entry.<String, Double>comparingByValue().reversed().thenComparing(Map.Entry.comparingByKey()))
            .limit(size).map(Map.Entry::getKey).toList();
    }
}`],
],
'cassandra-dynamodb': [
  ['m', 'What does the partition key decide?', ['The sort order', 'On which node the data lie', 'The data type', 'The consistency'], 1, 'Its hash is the position on the ring.'],
  ['m', 'What does the clustering key do?', ['Chooses the data centre', 'Encrypts rows', 'Sorts the rows within a partition', 'Replaces the partition key'], 2, 'So ranges and “the newest n” are cheap.'],
  ['m', 'What does `primary key ((room, day), sent_at)` mean?', ['Three clustering columns', 'room is the partition key, day sorts', 'Two tables', 'room and day together form the partition key'], 3, 'The inner brackets contain the partition key.'],
  ['m', 'What does `ALLOW FILTERING` signify?', ['The query may read the whole table', 'An index is created', 'Filters become faster', 'The result is sorted'], 0, 'For requests this is almost always a design mistake.'],
  ['m', 'What do you pay for with a DynamoDB `Scan` and a filter?', ['Only for the hits', 'For all items read', 'Nothing', 'Only for the first page'], 1, 'The filter works after reading.'],
  ['m', 'What does `INSERT` do in Cassandra if the row exists?', ['It fails', 'It waits', 'It overwrites', 'It creates a duplicate'], 2, 'Every write is an upsert. IF NOT EXISTS checks, with Paxos.'],
  ['m', 'What is a tombstone?', ['A failed node', 'An empty partition', 'An old snapshot', 'A marker for deleted data'], 3, 'It is read along until it is cleaned up after gc_grace_seconds.'],
  ['m', 'Why is Cassandra unsuitable for queues?', ['Deleted entries at the front remain as tombstones and slow down reading', 'It cannot sort', 'It has no TTL', 'It loses messages'], 0, 'Each poll steps over thousands of markers.'],
  ['m', 'What is a hot partition?', ['One in memory', 'One that receives most of the load', 'A new one', 'One with a TTL'], 1, 'More machines do not help, since a partition lies on one node and its copies.'],
  ['m', 'What helps if one partition is too busy with writes?', ['A larger page', 'A secondary index', 'A suffix in the partition key', 'ALLOW FILTERING'], 2, 'The load is spread; reading must collect the parts.'],
  ['m', 'What helps if a partition keeps growing?', ['ALL as the level', 'More replicas', 'A batch', 'A period such as the day in the partition key'], 3, 'Guideline in Cassandra: below 100 MB.'],
  ['m', 'What is the advantage of consistent hashing over `hash % n`?', ['With a new node only a small part of the keys moves', 'It is random', 'It needs no hash', 'It sorts'], 0, 'With % n almost everything changes its place.'],
  ['m', 'Replication factor 3, writing and reading with `QUORUM`: how many nodes may fail?', ['None', 'One', 'Two', 'Three'], 1, 'Two of three must answer.'],
  ['m', 'What does `LOCAL_QUORUM` mean?', ['Only the own node', 'All data centres', 'A majority in the own data centre', 'A quorum without the network'], 2, 'So no request waits for another continent.'],
  ['m', 'What does a write timeout in Cassandra mean?', ['Nothing was written', 'Everything was written', 'The cluster is down', 'The result is unknown'], 3, 'Only repeat idempotent statements.'],
  ['m', 'How many `CqlSession` objects should an application have?', ['One per cluster', 'One per request', 'One per table', 'One per thread'], 0, 'It is expensive, thread-safe and manages the connections.'],
  ['m', 'Why prepared statements with the Cassandra driver?', ['They are mandatory', 'Parsed once, and the driver knows the partition key for routing', 'They are cached results', 'They change the consistency'], 1, 'Token-aware routing saves a hop.'],
  ['m', 'How large may an item be in DynamoDB?', ['16 MB', '1 MB', '400 KB', '64 KB'], 2, '1 MB is the limit of a query page.'],
  ['m', 'What is true for a global secondary index in DynamoDB?', ['It is strongly consistent', 'It is free', 'It must have the same partition key', 'It has its own key and is eventually consistent'], 3, 'It is a copy maintained asynchronously.'],
  ['m', 'What corresponds to `IF NOT EXISTS` in DynamoDB?', ['A condition with `attribute_not_exists(PK)`', '`Scan`', 'A TTL', 'A global index'], 0, 'Otherwise PutItem overwrites.'],
  ['o', `Map<String, TreeMap<Integer, String>> t = new TreeMap<>();
for (int i = 1; i <= 5; i++) t.computeIfAbsent("room" + i % 2, k -> new TreeMap<>()).put(i, "m" + i);
System.out.println(t.get("room1").descendingMap().values().stream().limit(2).toList());`, ['[m1, m3]', '[m5, m3]', '[m5, m4]', '[m3, m5]'], 1, 'Partition room1 contains 1, 3, 5; the newest first.'],
  ['o', `Map<String, String> row = new HashMap<>();
row.put("ana", "Pune");
row.put("ana", "Goa");
String third = row.putIfAbsent("ana", "Delhi");
System.out.println(row.size() + " " + row.get("ana") + " " + (third == null));`, ['2 Goa false', '1 Delhi true', '1 Goa false', '1 Pune false'], 2, 'INSERT overwrites, IF NOT EXISTS is refused.'],
  ['o', `int moved = 0;
for (int h = 0; h < 20; h++) if (h % 4 != h % 5) moved++;
System.out.println(moved + " of 20");`, ['4 of 20', '5 of 20', '20 of 20', '16 of 20'], 3, 'hash % n: 80 % move with a fifth node.'],
  ['o', `NavigableMap<Integer, String> ring = new TreeMap<>(Map.of(100, "A", 200, "B", 300, "C"));
StringBuilder sb = new StringBuilder();
for (int token : new int[] {50, 100, 250, 350}) {
    var e = ring.ceilingEntry(token);
    sb.append(e == null ? ring.firstEntry().getValue() : e.getValue());
}
System.out.println(sb);`, ['AACA', 'AABC', 'ABCA', 'AACC'], 0, 'The next node on the ring; behind the last one it begins again.'],
  ['o', `Map<String, Integer> load = new TreeMap<>();
for (int i = 0; i < 1000; i++) load.merge("today#" + i % 8, 1, Integer::sum);
System.out.println(load.size() + " " + Collections.max(load.values()));`, ['1 1000', '8 125', '8 1000', '125 8'], 1, 'The suffix divides the load of one key among eight partitions.'],
  ['o', `TreeMap<Integer, String> p = new TreeMap<>();
for (int i = 1; i <= 100; i++) p.put(i, "x");
for (int i = 1; i <= 90; i++) p.put(i, null);            // tombstones
int read = 0;
for (String v : p.values()) { read++; if (v != null) break; }
System.out.println(read);`, ['1', '90', '91', '100'], 2, 'Queue pattern: 90 markers before the first real entry.'],
  ['o', `record Cell(String v, long t) { }
class Main {
    public static void main(String[] args) {
        Cell c = new Cell("a", 5);
        for (Cell n : new Cell[] {new Cell("b", 3), new Cell(null, 7), new Cell("c", 6)}) if (n.t() > c.t()) c = n;
        System.out.println(c.v());
    }
}`, ['a', 'b', 'c', 'null'], 3, 'The delete with time 7 wins over the later arriving write with time 6.'],
  ['o', `int perDay = 50_000, bytes = 1_000;
long day = (long) perDay * bytes / 1_000_000, year = day * 365;
System.out.println(day + " MB " + (day < 100) + ", " + year + " MB " + (year < 100));`, ['50 MB true, 18250 MB false', '50 MB true, 1825 MB false', '500 MB false, 18250 MB false', '5 MB true, 1825 MB false'], 0, 'With the day in the key the partition stays small, without it grows.'],
  ['o', `NavigableMap<String, Integer> sk = new TreeMap<>(Map.of("ORDER#2026-12-05#88", 40, "ORDER#2026-12-22#91", 60, "PROFILE", 0, "ADDRESS#1", 0));
var orders = sk.subMap("ORDER#", true, "ORDER#\\uffff", true);
System.out.println(orders.size() + " " + orders.lastEntry().getValue());`, ['2 40', '2 60', '3 60', '4 0'], 1, 'begins_with on the sort key, the newest one is last.'],
  ['o', `int items = 10_000, hits = 10;
double units = items / 2 * 1.0;               // two items of 2 KB per read unit
System.out.println(units + " units for " + hits + " hits");`, ['10.0 units for 10 hits', '10000.0 units for 10 hits', '5000.0 units for 10 hits', '5.0 units for 10 hits'], 2, 'A scan with a filter pays for everything read.'],
  ['o', `int n = 3;
for (int[] wr : new int[][] {{1, 1}, {2, 2}, {3, 1}}) {
    int maxDown = n - Math.max(wr[0], wr[1]);
    System.out.print((wr[0] + wr[1] > n) + "/" + maxDown + " ");
}`, ['true/2 true/1 true/0 ', 'false/1 true/1 true/1 ', 'false/2 true/2 true/0 ', 'false/2 true/1 true/0 '], 3, 'QUORUM combines overlap with the loss of one node.'],
  ['o', `Map<String, Integer> counter = new HashMap<>();
Set<String> events = new HashSet<>();
for (int attempt = 0; attempt < 2; attempt++) {           // retry after a timeout
    counter.merge("likes", 1, Integer::sum);
    events.add("like:ana:post7");
}
System.out.println(counter.get("likes") + " " + events.size());`, ['2 1', '1 1', '2 2', '1 2'], 0, 'A counter is not idempotent, a row with a natural key is.'],
  ['t', 'Explain partition key and clustering key with an example.', 'For a chat I create messages with primary key ((room), sent_at, id). room is the partition key: its hash determines the nodes on which all messages of the room lie. sent_at and id are clustering columns: they sort the rows within the partition, here in descending order. The query for the last 50 messages of a room goes to one node and reads 50 rows lying next to each other.\nConsequences: each efficient query must give the partition key completely, ranges are possible on the clustering columns from left to right, and the entire primary key is unique, thus the id against equal times. So that a room does not grow without limit I add the day to the partition key. In DynamoDB the terms are partition key and sort key, with the same meaning.'],
  ['t', 'How do you proceed when modelling for Cassandra or DynamoDB?', 'I start with a list of queries including frequency and size, not with entities. For each query I look for a table: what is compared with = becomes the partition key, what is sorted or compared as a range becomes the clustering key. If two queries need different keys, there are two tables with partly the same data.\nThen I calculate: how many rows and bytes per partition, how many requests per second on the most popular key. Above about 100 MB I add a period, with too much load a suffix. I decide how the copies are kept equal, for example by a logged batch or events, and what happens on a repeated write. If during this I notice that questions are still open or that rules span several rows, I recommend a relational database.'],
  ['t', 'What is a hot partition, and how do you fix it?', 'A partition that receives much more load than others. Since it lies on one node and its copies, it limits the throughput, however large the cluster is. Causes are keys with few values, such as status or date, or a popular value, such as a celebrity. In DynamoDB I recognise it by throttling although the table has capacity, in Cassandra by one node with high latency.\nThe best solution is a better key with many evenly used values. If the key must remain, I spread it: date#0 to date#15, chosen by the hash of the order id. Reading then asks 16 partitions in parallel and merges. For popular reads a cache helps. For individual large customers I can use the suffix only for them. The price is always more complicated reading, so I choose the number of parts as small as possible.'],
  ['t', 'What are tombstones, and when do they become a problem?', 'Cassandra never changes files, so a delete writes a marker with a timestamp. It hides older values until compaction removes both. It must stay for at least gc_grace_seconds, by default ten days, so that a node which was offline receives the deletion during repair; otherwise the deleted row could come back.\nIt becomes a problem when a query has to step over many markers. The typical case is a queue: append at the back, delete at the front; each read begins with thousands of tombstones, and above 100,000 the query is aborted. Setting columns to null and expired TTL values also create them. Remedies: do not use the queue pattern, give data that expire together a period in the partition key, delete whole partitions, and use TimeWindowCompactionStrategy with a TTL.'],
  ['t', 'Which consistency levels do you use in Cassandra, and why?', 'By default LOCAL_QUORUM for writing and reading with three copies per data centre. Two of three replicas answer; the sets overlap, so I read what was last confirmed, and one node may fail. The request stays in its own data centre and does not wait for another region.\nONE suits data where speed is more important than freshness, such as measurements. ALL is practically never sensible, since a single failure blocks everything. For “only if not yet present” there are lightweight transactions with Paxos at the level SERIAL; they cost several round trips. It should be noted that a timeout when writing does not mean failure: the value may have reached some replicas and appear later. So I design writes to be idempotent, with keys and timestamps from the client if necessary, and repeat them.'],
  ['t', 'Explain consistent hashing and virtual nodes.', 'Nodes and keys are mapped onto the same ring of hash values. A key belongs to the next node in clockwise direction, the copies to the following ones. If a node is added, it takes over only the section in front of it; all other keys stay where they are. With hash modulo n, on the other hand, almost every key would change its node as soon as n changes, which would mean moving nearly all data.\nWith one point per node the sections would be of very different sizes, and a failure would load only one neighbour. Therefore each physical node gets many virtual ones, for example 16 or 256 tokens. The distribution becomes even, stronger machines can receive more, and in the case of a failure the load is spread over all. It is used in Cassandra, DynamoDB, in distributed caches and in load balancers.'],
  ['t', 'What is single-table design in DynamoDB?', 'Several types of entity are placed in one table with neutral key names PK and SK. A customer has PK = CUSTOMER#7 and SK = PROFILE, their orders the same PK and SK = ORDER#date#id. One query for the PK returns the customer and orders together, which replaces a join; with begins_with I get only the orders, with scanIndexForward false the newest first. Global secondary indexes with GSI1PK and GSI1SK open up further ways in.\nThe advantages are few round trips and one capacity for everything. The disadvantages: the table is hard to understand, evaluations are difficult, and a new access pattern may require rewriting all items. I use it if the patterns are well known and latency matters. For small services with two or three entities, separate tables are clearer and entirely in order.'],
  ['t', 'Compare Cassandra and DynamoDB.', 'Both distribute data by a partition key, sort within the partition and expect tables that are designed for queries. DynamoDB is a managed service of AWS: no servers, automatic partitions, payment per request or reserved capacity, conditions when writing are cheap, transactions up to 100 items. In return you are bound to AWS, items have at most 400 KB, and costs rise directly with the number of requests.\nCassandra is open source and runs anywhere, also across several clouds, with consistency adjustable per statement. You need people for operation, repair, compaction and capacity, or buy it as a managed service. With a constantly high load its own cluster can be much cheaper. In AWS, with a small team and fluctuating load, I choose DynamoDB; with several data centres of your own or very high constant load, Cassandra or ScyllaDB.'],
  ['t', 'What must you pay attention to with the Cassandra Java driver?', 'One CqlSession per application; it is thread-safe and manages the connections to all nodes. I set the local data centre explicitly. I prepare statements once at the start and only bind values; this avoids parsing and permits routing directly to a replica. Results are loaded page by page while iterating, so a loop over a large result can hide many requests.\nFor many keys I send asynchronous queries with limited parallelism instead of a long IN. I use batches only for the same partition or for keeping copies equal, not for speed. I mark statements as idempotent, since only then does the driver repeat them or start speculative executions. I choose timeouts and the consistency level through profiles in the configuration. And with unset values I leave the column unset instead of binding null, since null writes a tombstone.'],
  ['t', 'How do you organise several databases in one application?', 'For each kind of data I determine an owner. Orders belong to PostgreSQL, the message history to Cassandra; the search index and the cache are copies. Changes spread from the owner through events, which I write in the same transaction with an outbox. The consumers are idempotent and check versions, so that repetitions and wrong order do no harm.\nIn the code each access is behind an interface in domain language, for example MessageHistory.latest. That keeps driver types out of the logic, permits an in-memory implementation for tests, and a later exchange. I do not use distributed transactions; for processes over several stores I plan intermediate states and compensation. For operation I need backups of the owners, a tested procedure for rebuilding the copies, and metrics for their delay. And I regularly ask whether each store is still needed.'],
  ['c', 'Partition with a clustering key', 'Write `class WideTable` with `void upsert(String pk, String ck, String value, long time)`, `void delete(String pk, String ck, long time)`, `java.util.List<String> latest(String pk, int limit)` (values, clustering key **descending**, without deleted ones) and `int read()`: rows touched by the last `latest`, including tombstones. The greater time wins; with equal times the existing cell stays. A delete can also arrive before the write.',
    `import java.util.*;

class WideTable {
    private final Map<String, TreeMap<String, String>> data = new HashMap<>();
    void upsert(String pk, String ck, String value, long time) { data.computeIfAbsent(pk, k -> new TreeMap<>()).put(ck, value); }
    void delete(String pk, String ck, long time) { data.get(pk).remove(ck); }
    List<String> latest(String pk, int limit) { return data.getOrDefault(pk, new TreeMap<>()).descendingMap().values().stream().limit(limit).toList(); }
    int read() { return 0; }
}`,
    `WideTable t = new WideTable();
for (int i = 1; i <= 5; i++) t.upsert("r", "0" + i, "m" + i, 10);
checkEq(List.of("m5", "m4"), t.latest("r", 2), "newest first"); checkEq(2, t.read(), "two rows");
t.upsert("r", "05", "old", 3); t.upsert("r", "05", "same", 10); checkEq(List.of("m5"), t.latest("r", 1), "greater time wins");
t.delete("r", "05", 11); t.delete("r", "04", 11); checkEq(List.of("m3"), t.latest("r", 1), "deleted ones are skipped"); checkEq(3, t.read(), "tombstones are read");
t.delete("r", "09", 20); t.upsert("r", "09", "late", 15); checkEq(List.of("m3", "m2", "m1"), t.latest("r", 9), "delete before the write");
checkEq(List.of(), t.latest("nope", 3), "unknown partition"); checkEq(0, t.read(), "nothing read");`,
    `import java.util.*;

class WideTable {
    private record Cell(String value, long time) { }
    private final Map<String, TreeMap<String, Cell>> data = new HashMap<>();
    private int read;
    void upsert(String pk, String ck, String value, long time) {
        data.computeIfAbsent(pk, k -> new TreeMap<>()).merge(ck, new Cell(value, time), (a, b) -> b.time() > a.time() ? b : a);
    }
    void delete(String pk, String ck, long time) { upsert(pk, ck, null, time); }
    List<String> latest(String pk, int limit) {
        read = 0;
        List<String> out = new ArrayList<>();
        for (Cell c : data.getOrDefault(pk, new TreeMap<>()).descendingMap().values()) {
            if (out.size() == limit) break;
            read++;
            if (c.value() != null) out.add(c.value());
        }
        return out;
    }
    int read() { return read; }
}`],
  ['c', 'A hash ring', 'Write `class HashRing` with `void addNode(String name, int... tokens)`, `void removeNode(String name)` and `java.util.List<String> replicas(int token, int n)`. The first replica is the node with the smallest token **≥** the given one (after the end it begins again from the front); then follow the next **different** nodes on the ring. At most `n`, fewer if there are fewer nodes.',
    `import java.util.*;

class HashRing {
    private final TreeMap<Integer, String> ring = new TreeMap<>();
    void addNode(String name, int... tokens) { for (int t : tokens) ring.put(t, name); }
    void removeNode(String name) { }
    List<String> replicas(int token, int n) { return ring.tailMap(token, true).values().stream().limit(n).toList(); }
}`,
    `HashRing r = new HashRing();
checkEq(List.of(), r.replicas(5, 2), "empty ring");
r.addNode("A", 100, 400); r.addNode("B", 200, 300); r.addNode("C", 500);
checkEq(List.of("A"), r.replicas(100, 1), "equal token"); checkEq(List.of("B", "A", "C"), r.replicas(150, 3), "B lies twice in a row");
checkEq(List.of("A", "B"), r.replicas(501, 2), "over the end"); checkEq(List.of("C", "A", "B"), r.replicas(450, 9), "not more than there are nodes");
r.removeNode("B"); checkEq(List.of("A", "C"), r.replicas(150, 2), "without B");`,
    `import java.util.*;

class HashRing {
    private final TreeMap<Integer, String> ring = new TreeMap<>();
    void addNode(String name, int... tokens) { for (int t : tokens) ring.put(t, name); }
    void removeNode(String name) { ring.values().removeIf(name::equals); }
    List<String> replicas(int token, int n) {
        Set<String> out = new LinkedHashSet<>(ring.tailMap(token, true).values());
        out.addAll(ring.headMap(token, false).values());
        return out.stream().limit(n).toList();
    }
}`],
  ['c', 'Spreading a hot key', 'Write `class Sharded` with the constructor `Sharded(int parts)`, `String keyFor(String key, String id)` (`key + "#" + Math.floorMod(id.hashCode(), parts)`), `void add(String key, String id, int time)`, `java.util.List<String> latest(String key, int n)` (ids with the greatest times first, ties by id) and `int partitionsRead()`: number of partitions that the last `latest` had to ask (always all parts). From each part at most `n` entries may be fetched; `int fetched()` returns their sum.',
    `import java.util.*;

class Sharded {
    private final Map<String, List<String>> data = new HashMap<>();
    Sharded(int parts) { }
    String keyFor(String key, String id) { return key; }
    void add(String key, String id, int time) { data.computeIfAbsent(keyFor(key, id), k -> new ArrayList<>()).add(id); }
    List<String> latest(String key, int n) { return data.getOrDefault(key, List.of()).stream().limit(n).toList(); }
    int partitionsRead() { return 1; }
    int fetched() { return 0; }
}`,
    `Sharded s = new Sharded(4);
checkEq("today#" + Math.floorMod("x7".hashCode(), 4), s.keyFor("today", "x7"), "key");
for (int i = 0; i < 40; i++) s.add("today", "x" + i, i);
s.add("other", "y", 999);
checkEq(List.of("x39", "x38", "x37"), s.latest("today", 3), "merged"); checkEq(4, s.partitionsRead(), "asks all parts"); check(s.fetched() <= 12 && s.fetched() >= 3, "at most n per part, but " + s.fetched());
s.add("today", "a", 39); checkEq(List.of("a", "x39"), s.latest("today", 2), "tie by id"); checkEq(List.of(), s.latest("empty", 2), "unknown key"); checkEq(0, s.fetched(), "nothing fetched");`,
    `import java.util.*;

class Sharded {
    private record Row(String id, int time) { }
    private static final Comparator<Row> NEWEST = Comparator.comparingInt(Row::time).reversed().thenComparing(Row::id);
    private final Map<String, TreeSet<Row>> data = new HashMap<>();
    private final int parts;
    private int read, fetched;
    Sharded(int parts) { this.parts = parts; }
    String keyFor(String key, String id) { return key + "#" + Math.floorMod(id.hashCode(), parts); }
    void add(String key, String id, int time) { data.computeIfAbsent(keyFor(key, id), k -> new TreeSet<>(NEWEST)).add(new Row(id, time)); }
    List<String> latest(String key, int n) {
        read = 0;
        List<Row> all = new ArrayList<>();
        for (int p = 0; p < parts; p++) {
            read++;
            data.getOrDefault(key + "#" + p, new TreeSet<>(NEWEST)).stream().limit(n).forEach(all::add);
        }
        fetched = all.size();
        return all.stream().sorted(NEWEST).limit(n).map(Row::id).toList();
    }
    int partitionsRead() { return read; }
    int fetched() { return fetched; }
}`],
],
};
