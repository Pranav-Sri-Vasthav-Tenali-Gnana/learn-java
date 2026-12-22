import { lesson } from '../mk.js';

export default {
'nosql-landscape': lesson({
  min: 24,
  learn: ['Name the four NoSQL data models and what each is good at', 'Start from the questions and not from the product', 'Explain replication, partitioning and quorums', 'Say what CAP states, and what it does not', 'Decide between embedding and referencing', 'Justify a second database, or do without it'],
  met: ['Model', 'Asked by', 'Typical product'],
  boxes: [['app', 'Application', 'code', 'its questions'], ['kv', 'Key-value', 'key', 'Redis'], ['doc', 'Document', 'doc', 'MongoDB'], ['wide', 'Wide column / graph', 'grid', 'Cassandra, Neo4j']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'DATA', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why would you leave the relational database?',
      p: ['A relational database answers questions that nobody thought of when the tables were created. It joins, groups, checks foreign keys and keeps transactions over many rows. For most applications it is the right first choice, and PostgreSQL on one good server carries many thousands of transactions per second. So the question is not “SQL or NoSQL”, but what exactly you do not get from it.',
        'There are three honest answers: an access that needs **less than a millisecond**, such as sessions; a **shape** of data that does not fit into tables, such as full text or deep networks; or an amount of **writes** that one machine cannot take. Each of the four NoSQL families gives up something in order to be very good at one of these. This module shows what you gain, what you lose, and how it looks from Java.'],
      c: ['key', 'NoSQL is a trade: fewer questions, but these very fast or on very many machines.'], on: ['app'], o: { mem: { c: ['latency?', 'shape?', 'write volume?'], hl: [] } }, note: 'first the question, then the data model, then the product', m: ['relational', 'anything', 'PostgreSQL'], hub: [['sql', 'sql-vs-nosql'], ['sql', 'nosql-types']] },
    { tag: 'CONCEPT', n: 'Key-value', h: 'A HashMap over the network',
      p: ['The store knows the key; the value is a piece of text or bytes that it does not look into. `get order:2` costs one step, no matter whether there are a thousand or a billion entries. In the first program the question “all orders of ana” touches **every** value, since only the application can read them.',
        'So all knowledge lies in the key: `cart:ana`, `session:8f3c`, `price:v1:tea`. If you need a second way in, you maintain a second entry yourself, for example a set `orders:ana` with ids. Redis extends the model: its values can be lists, sets, hashes and sorted sets on which the server works. Typical uses are caches, sessions, counters, rate limits and shopping carts.'],
      c: ['key', 'Key-value: one question, “what belongs to this key?”, always equally fast.'], on: ['app', 'kv'], f: [['app', 'kv', 'good', 'get cart:ana']], o: { mem: { c: ['cart:ana → {tea: 5}', 'session:8f3c → …', 'price:v1:tea → 4.50'], hl: [0] } }, note: 'key-value    orders of ana        touched 3 (every value read and parsed)', m: ['key-value', 'key', 'Redis, Memcached'] },
    { tag: 'CONCEPT', n: 'Document', h: 'What is read together is stored together',
      p: ['A document is a JSON-like tree with fields, lists and nested objects. Unlike with key-value the store **understands** the content: it can index `lines.sku`, filter, sort and change single fields. An order with its lines is one document, so loading it takes one access, where the relational model needs a join over two tables.',
        'Documents of one collection may have different fields; the second order in the program has `gift: true` without any `ALTER TABLE`. That is pleasant for products with changing attributes. But the schema has not vanished, it has moved into the code: every reader must cope with old documents. If the data are strongly connected in several directions, you duplicate or join in the application.'],
      c: ['key', 'Document: an aggregate as one unit, with indexes on the fields inside.'], on: ['app', 'doc'], f: [['app', 'doc', 'good', 'find lines.sku = tea']], o: { mem: { c: ['{_id: 1, lines: [tea, pot]}', '{_id: 2, lines: [tea], gift: true}'], hl: [] } }, note: 'orders.countDocuments(Filters.eq("lines.sku", "pot"))', m: ['document', 'any indexed field', 'MongoDB'] },
    { tag: 'CONCEPT', n: 'Wide column', h: 'Partitions with sorted rows inside',
      p: ['The name is misleading; think of `Map<PartitionKey, SortedMap<ClusteringKey, Row>>`. The partition key decides on which machine the data lie, the clustering key sorts them there. “The newest ten orders of ana” is therefore a single jump and then a short sequential read. In the program `firstEntry()` does it.',
        'Everything else is difficult: a search without the partition key must ask all machines. In return, new machines add capacity for reading **and** writing almost linearly, and the loss of one is not noticed. Cassandra, ScyllaDB, HBase and, with a closely related model, DynamoDB belong here. Typical: messages, measurements, event histories, feeds. Do not confuse it with **columnar** databases such as ClickHouse, which store columns separately for analysis.'],
      c: ['warn', 'Wide column is not columnar: Cassandra finds rows by key, ClickHouse sums up columns.'], on: ['app', 'wide'], f: [['app', 'wide', 'good', 'pk = ana, newest first']], o: { mem: { c: ['ana │ 12-05 │ 12-01', 'ben │ 12-02'], hl: [0] } }, note: 'where customer = ? order by day desc limit 10', m: ['wide column', 'partition + range', 'Cassandra, DynamoDB'] },
    { tag: 'CONCEPT', n: 'Graph', h: 'When the connection is the content',
      p: ['Nodes and edges, both with properties. The question “who bought the same as ben, and what else did they buy?” follows edges: ben → tea → ana → pot, cup. In SQL each step is another self-join; with three or more steps of unknown length that becomes unwieldy, even though recursive CTEs can do it.',
        'Graph databases such as Neo4j store the neighbours directly at the node, so one step costs about the same regardless of the total size. Uses: fraud rings, permissions with inheritance, networks, knowledge graphs. If your questions stop after one or two steps, tables with indexes are sufficient. The standard language since 2024 is **GQL** (ISO), closely related to Neo4j’s Cypher.'],
      c: ['tip', 'Graph database: worthwhile from about three steps, or if the depth is unknown.'], on: ['app', 'wide'], f: [['app', 'wide', 'good', 'follow edges']], o: { mem: { c: ['ben', 'tea', 'ana', 'pot, cup'], hl: [3] } }, note: 'MATCH (:User {name:"ben"})-[:BOUGHT]->()<-[:BOUGHT]-(u)-[:BOUGHT]->(p) RETURN p', m: ['graph', 'path', 'Neo4j'] },
    { tag: 'THEORY', n: 'Shape and question', h: 'You design for the query, not for the data',
      p: ['Relational modelling asks: what facts are there, and how do I store each exactly once? The questions come later. In the NoSQL families it is reversed: first the list of accesses with their frequency, then a structure in which each frequent access needs one step. A new question can mean a new table and a migration of all data.',
        'That is why the same facts are often stored several times: the order under the customer, under the day, under the article. **Denormalising** makes reading cheap and changing expensive, since all copies must be kept equal, mostly without a common transaction. So write down for each copy who updates it and how old it may become. If you do not know the questions yet, take the relational database.'],
      c: ['key', 'Relational: data first. NoSQL: access patterns first.'], on: ['app', 'kv', 'doc', 'wide'], o: { mem: { c: ['order by id', 'orders of a customer', 'orders of a day'], hl: [] } }, note: 'access pattern → frequency → structure', m: ['all', 'known questions', '—'],
      table: [['', 'Relational', 'Key-value', 'Document', 'Wide column', 'Graph'], ['Unit', 'row', 'value', 'document', 'partition', 'node, edge'], ['Finds by', 'anything', 'key', 'fields', 'partition + range', 'paths'], ['Joins', 'yes', 'no', 'limited', 'no', 'edges'], ['Transactions', 'over everything', 'limited', '1 document, more at a price', '1 partition', 'yes'], ['Grows by', 'bigger server, replicas', 'sharding', 'sharding', 'adding nodes', 'bigger server']] },
    { tag: 'THEORY', n: 'Replication', h: 'Copies for failure and for reading',
      p: ['Each serious store keeps data on several machines. With a **leader** (MongoDB, Redis, PostgreSQL) all writes go to one node, and the others copy. Simple, but a copy lags behind, and when the leader fails, a new one must be elected; writes that had not been copied can be lost.',
        'Without a leader (Cassandra) each replica accepts writes. The client decides how many must answer: `W` when writing, `R` when reading. If `W + R > N`, the two sets overlap, and at least one of the machines asked knows the newest value. The third program shows it with three replicas: 1/1 and 2/1 return the old value, 2/2, 3/1 and 1/3 the new one.'],
      c: ['key', 'W + R > N: reading and writing meet on at least one replica.'], on: ['wide'], f: [['app', 'wide', 'good', 'W = 2, R = 2']], o: { mem: { c: ['replica 1: new', 'replica 2: new', 'replica 3: old'], hl: [0, 1] } }, note: '2 2  true   new        2 1  false  old', m: ['leader / leaderless', 'W and R', 'MongoDB / Cassandra'], hub: [['sys', 'leaderless-quorums']] },
    { tag: 'PROBLEM', n: 'Stale reads', h: 'Saved, reloaded, gone',
      p: ['A user changes their address, the page reloads, and the old address is there. The write went to the leader, the read to a replica that is 200 ms behind. Nothing is broken; this is **eventual consistency**: if nobody writes any more, all copies become equal at some point.',
        'The application must deal with it: read your own writes from the leader, for example for a few seconds after a change; show the value just entered; or choose stronger settings for this one access. Dangerous are decisions based on old data: “is there still stock?” must never be answered by a lagging copy. Also with PostgreSQL and read replicas you have exactly this problem, so it is not a peculiarity of NoSQL.'],
      c: ['warn', 'Do not decide anything on the basis of a replica that may lag behind.'], bad: ['wide'], on: ['app'], f: [['app', 'wide', 'bad', 'read from replica 3']], o: { mem: { c: ['leader: new address', 'replica: old address (200 ms)'], hl: [1] } }, note: 'read-your-own-writes: read from the leader after a change', m: ['replica', '—', 'all with replication'] },
    { tag: 'THEORY', n: 'CAP', h: 'A statement about the network failure, nothing more',
      p: ['If the network between the replicas breaks (P), a store must choose: refuse some requests in order to remain consistent (C), or answer everywhere and accept different states (A). You cannot “do without P”, since networks do break. In normal operation both are possible, and CAP says nothing about it.',
        'More useful in daily life is the extension **PACELC**: *else*, that is without a failure, you choose between latency and consistency. Waiting for a majority costs milliseconds. Labels such as “MongoDB is CP, Cassandra is AP” are crude, since both are adjustable per request. In an interview, describe the behaviour: “with a majority as write concern, the smaller part of the cluster refuses writes”.'],
      c: ['key', 'CAP: during a partition, consistent or available. Otherwise: consistent or fast.'], on: ['doc', 'wide'], f: [['doc', 'wide', 'bad', 'partition']], o: { mem: { c: ['CP: “no majority, please wait”', 'AP: “here is what I know”'], hl: [] } }, note: 'PACELC: if P then A or C, else L or C', m: ['—', '—', '—'], hub: [['sys', 'linearizability-cap']] },
    { tag: 'PROBLEM', n: 'Clocks', h: 'Last write wins, but which one was the last?',
      p: ['If two replicas accept different values, somebody has to decide. Cassandra takes the value with the higher timestamp for each column. The last lines of the program show the catch: server B writes one second later, but its clock is slow, so its timestamp is smaller. A’s older value stays, B’s is silently discarded.',
        'Therefore: synchronised clocks are mandatory, and values that are calculated from an old state do not belong into last write wins, since one of two increments is lost. Alternatives are counters provided by the store, a condition when writing (`IF version = 3`), or adding rows instead of changing them. MongoDB avoids the problem through the leader, which orders all writes.'],
      c: ['warn', 'Last write wins = one of two simultaneous changes disappears without an error.'], bad: ['wide'], f: [['app', 'wide', 'bad', '104 < 105']], o: { mem: { c: ['A: time 105', 'B: time 104 (slow clock)', 'winner: A'], hl: [2] } }, note: 'last write wins: from server A', m: ['leaderless', 'timestamp', 'Cassandra'], hub: [['sys', 'clocks-ordering']] },
    { tag: 'TRADE-OFF', n: 'Embed or refer', h: 'Two questions decide',
      p: ['Do the parts live and die with the whole, and is their number limited? Then embed: order lines, addresses of an order, settings of a user. Are they used independently or do they grow without limit? Then refer with an id: comments on a famous article, the customer of an order.',
        'In between lies the **copy**: the order contains the customer’s name and the price at the time of purchase. For invoices this is even right, since they must not change later. For a profile picture you accept that old posts show the old one, or you update them in the background. Exactly the same consideration applies to JPA aggregates and to JSON columns in PostgreSQL, so it pays off to learn it once.'],
      c: ['tip', 'Embed what is read together and limited. Refer to what is shared or grows.'], on: ['doc'], o: { mem: { c: ['order { lines [ ] }  ✓', 'article { comments [∞] }  ✗', 'order { customerId, name copy }'], hl: [0] } }, note: 'limited + belongs to it → embed', m: ['document', '—', '—'],
      table: [['Criterion', 'Embed', 'Refer'], ['Read together', 'always', 'sometimes'], ['Number', 'limited (tens)', 'unlimited'], ['Changed', 'with the whole', 'on its own'], ['Shared', 'no', 'by many'], ['Atomic change', 'yes, one document', 'needs a transaction']] },
    { tag: 'CASE', n: 'One more database?', h: 'What a second store really costs',
      p: ['A shop has PostgreSQL. The team wants MongoDB for product attributes, Redis for sessions, Elasticsearch for the search, a graph for recommendations. Each addition means operation, backups, updates, monitoring, knowledge in the team, and above all **synchronisation**: the same product now lives in three places.',
        'PostgreSQL can often do it well enough: `jsonb` with a GIN index for attributes, full-text search, `SKIP LOCKED` for queues, recursive CTEs, extensions for vectors and geodata. A sensible sequence: PostgreSQL alone, then Redis when latency or load demands it, then a search engine when search is a core function. And one store is the **source of truth**; the others are derived from it and can be rebuilt.'],
      c: ['key', 'One source of truth. Everything else can be deleted and rebuilt.'], on: ['app', 'kv'], dim: ['wide'], f: [['app', 'kv', 'good', 'derived']], o: { mem: { c: ['PostgreSQL = truth', 'Redis = copy', 'Elasticsearch = copy'], hl: [0] } }, note: 'products.attributes jsonb + gin index', m: ['polyglot', '—', 'as few as possible'] },
    { tag: 'INTERVIEW', n: 'In the interview', h: '“SQL or NoSQL for this system?”',
      p: ['Do not answer with a product. Ask: which reads and writes, how often, how large, how consistent? Then: “I start with PostgreSQL, because the access patterns are still changing and orders need transactions. For the message history with a million writes per second and a single question, the last messages of a room, I take a wide-column store with the room as the partition key.”',
        'Common traps: “NoSQL is faster”: only for the prepared access. “NoSQL has no schema”: it is in the code. “NoSQL has no transactions”: MongoDB and DynamoDB do have them, with limits. “SQL does not scale”: replicas, partitioning and distributed SQL databases such as CockroachDB contradict this. Whoever names what is *lost* appears more experienced than those who list advantages.'],
      c: ['tip', 'Access patterns → volume → consistency → model → product, in this order.'], on: ['app'], o: { mem: { c: ['patterns', 'volume', 'consistency', 'model', 'product'], hl: [0] } }, note: 'name what you give up', m: ['—', '—', '—'],
      table: [['Requirement', 'Good first idea'], ['Orders, payments, stock', 'relational'], ['Session, cache, rate limit', 'Redis'], ['Catalogue with changing attributes', 'jsonb or MongoDB'], ['Billions of messages by room', 'Cassandra, DynamoDB'], ['Search with typing errors', 'Elasticsearch'], ['Reports over billions of rows', 'columnar: ClickHouse, BigQuery'], ['Fraud ring over many steps', 'graph']] },
    { tag: 'RECAP', n: 'Rules', h: 'The landscape on one page',
      p: ['Four models, four questions: the key, the document with its fields, the sorted partition, the path. Each is excellent at its question and weak at the others. Copies lag behind, quorums overlap when `W + R > N`, and last write wins loses one of two simultaneous changes.',
        'The next four lessons go into the individual products from Java: Redis with its data types and locks, MongoDB with pipelines, Elasticsearch with the inverted index, and Cassandra and DynamoDB, where the key decides everything.'],
      c: ['key', 'Start relational, add a store for a proven reason, keep one truth.'], on: ['app', 'kv', 'doc', 'wide'], o: { mem: { c: ['key', 'document', 'partition', 'path'], hl: [] } }, note: 'next: Redis from Java', m: ['—', '—', '—'],
      table: [['Rule', 'Reason'], ['First the access patterns', 'the structure follows from them'], ['Relational as a default', 'answers new questions'], ['W + R > N', 'reads see the last confirmed write'], ['No decision on a lagging replica', 'it can be old'], ['Embed what is limited and read together', 'one access, one atomic change'], ['One source of truth', 'copies can be rebuilt']] },
  ],
  code: { title: 'JAVA', name: 'FourShapes.java', note: 'Plain Java: the same three orders in four data models. The number shows how many records each question has to touch.', src: `import java.util.*;
import java.util.stream.*;

record Line(String sku, int qty) { }
record Order(int id, String customer, String day, List<Line> lines) { }

public class Main {
  static final List<Order> ORDERS = List.of(
      new Order(1, "ana", "2026-12-01", List.of(new Line("tea", 2), new Line("pot", 1))),
      new Order(2, "ben", "2026-12-02", List.of(new Line("tea", 5))),
      new Order(3, "ana", "2026-12-05", List.of(new Line("cup", 4))));

  public static void main(String[] args) {
    // 1. key-value: the store knows the key, the value is opaque text
    Map<String, String> kv = new HashMap<>();
    for (Order o : ORDERS) kv.put("order:" + o.id(), o.customer() + ";" + o.day() + ";" + o.lines());
    System.out.println("key-value    get order:2          touched 1   " + kv.get("order:2"));
    long parsed = kv.values().stream().filter(v -> v.startsWith("ana;")).count();
    System.out.println("key-value    orders of ana        touched " + kv.size() + "   found " + parsed + " (every value read and parsed)");

    // 2. document: the store understands the fields and can index them
    Map<Integer, Order> docs = ORDERS.stream().collect(Collectors.toMap(Order::id, o -> o));
    Map<String, List<Integer>> skuIndex = new TreeMap<>();
    for (Order o : ORDERS) for (Line l : o.lines()) skuIndex.computeIfAbsent(l.sku(), k -> new ArrayList<>()).add(o.id());
    List<Integer> hit = skuIndex.get("tea");
    System.out.println("document     lines.sku = tea      touched " + hit.size() + "   " + hit.stream().map(docs::get).map(Order::customer).toList());

    // 3. wide column: partition key → rows sorted by a clustering key
    Map<String, NavigableMap<String, Integer>> byCustomer = new TreeMap<>();
    for (Order o : ORDERS) byCustomer.computeIfAbsent(o.customer(), k -> new TreeMap<>(Comparator.reverseOrder())).put(o.day(), o.id());
    System.out.println("wide column  newest order of ana  touched 1   " + byCustomer.get("ana").firstEntry());

    // 4. graph: nodes and edges, questions follow the edges
    Map<String, Set<String>> edges = new TreeMap<>();
    for (Order o : ORDERS) for (Line l : o.lines()) {
      edges.computeIfAbsent(o.customer(), k -> new TreeSet<>()).add(l.sku());
      edges.computeIfAbsent(l.sku(), k -> new TreeSet<>()).add(o.customer());
    }
    Set<String> own = edges.get("ben"), others = new TreeSet<>(), ideas = new TreeSet<>();
    for (String sku : own) others.addAll(edges.get(sku));
    others.remove("ben");
    for (String c : others) ideas.addAll(edges.get(c));
    ideas.removeAll(own);
    System.out.println("graph        who bought ben's tea also bought  " + ideas);
  }
}`, out: `key-value    get order:2          touched 1   ben;2026-12-02;[Line[sku=tea, qty=5]]
key-value    orders of ana        touched 3   found 2 (every value read and parsed)
document     lines.sku = tea      touched 2   [ana, ben]
wide column  newest order of ana  touched 1   2026-12-05=3
graph        who bought ben's tea also bought  [cup, pot]` },
  codes: [{ title: 'JAVA', name: 'ThreeStores.java', lib: 'Jedis 8.1, MongoDB driver 5.13, JDBC with H2 (jedis-mock, mongo-java-server)', note: 'The real drivers against small servers inside the JVM. jedis-mock and mongo-java-server speak the protocol of Redis and MongoDB; they are meant for tests.', src: `import com.github.fppt.jedismock.RedisServer;
import com.mongodb.client.MongoClients;
import com.mongodb.client.model.Filters;
import de.bwaldvogel.mongo.MongoServer;
import de.bwaldvogel.mongo.backend.memory.MemoryBackend;
import java.sql.DriverManager;
import java.util.*;
import org.bson.Document;
import redis.clients.jedis.RedisClient;

public class Main {
  public static void main(String[] args) throws Exception {
    // relational: two tables, a join, any question is possible
    try (var con = DriverManager.getConnection("jdbc:h2:mem:shop"); var st = con.createStatement()) {
      st.execute("create table orders(id int primary key, customer varchar(20) not null)");
      st.execute("create table line(order_id int references orders, sku varchar(20), qty int)");
      st.execute("insert into orders values (1, 'ana'), (2, 'ben')");
      st.execute("insert into line values (1, 'tea', 2), (1, 'pot', 1), (2, 'tea', 5)");
      try (var rs = st.executeQuery("select l.sku, sum(l.qty) from orders o join line l on l.order_id = o.id group by l.sku order by 1")) {
        while (rs.next()) System.out.println("SQL    " + rs.getString(1) + " sold " + rs.getInt(2));
      }
    }

    // document: the order is one object, the lines are inside
    var mongo = new MongoServer(new MemoryBackend());
    try (var client = MongoClients.create(mongo.bindAndGetConnectionString())) {
      var orders = client.getDatabase("shop").getCollection("orders");
      orders.insertOne(Document.parse("{_id: 1, customer: 'ana', lines: [{sku: 'tea', qty: 2}, {sku: 'pot', qty: 1}]}"));
      orders.insertOne(Document.parse("{_id: 2, customer: 'ben', lines: [{sku: 'tea', qty: 5}], gift: true}"));   // an extra field, no ALTER TABLE
      System.out.println("Mongo  " + orders.find(Filters.eq("_id", 1)).first().toJson());
      System.out.println("Mongo  orders with a pot: " + orders.countDocuments(Filters.eq("lines.sku", "pot")));
    }
    mongo.shutdownNow();

    // key-value: only the key can be asked for
    var redis = RedisServer.newRedisServer().start();
    try (var r = RedisClient.create(redis.getHost(), redis.getBindPort())) {
      r.hset("cart:ana", new TreeMap<>(Map.of("tea", "2")));
      r.hincrBy("cart:ana", "tea", 3);
      r.expire("cart:ana", 1800);
      System.out.println("Redis  cart:ana " + r.hgetAll("cart:ana") + ", lives another " + r.ttl("cart:ana") + " s");
    }
    redis.stop();
  }
}`, out: `SQL    pot sold 1
SQL    tea sold 7
Mongo  {"_id": 1, "customer": "ana", "lines": [{"sku": "tea", "qty": 2}, {"sku": "pot", "qty": 1}]}
Mongo  orders with a pot: 1
Redis  cart:ana {tea=5}, lives another 1800 s` }, { title: 'JAVA', name: 'Quorum.java', note: 'Plain Java: three replicas, a write that reaches only W of them, and a read that asks R of them.', noviz: true, src: `import java.util.*;

record Versioned(String value, long time) { }

class Replica {
  final Map<String, Versioned> data = new HashMap<>();
  void put(String key, Versioned v) {
    data.merge(key, v, (a, b) -> b.time() > a.time() ? b : a);             // last write wins
  }
}

class Cluster {
  final List<Replica> replicas = new ArrayList<>();
  Cluster(int n) { for (int i = 0; i < n; i++) replicas.add(new Replica()); }

  // the write is acknowledged after w replicas; the others get it later
  Runnable write(String key, Versioned v, int w) {
    for (int i = 0; i < w; i++) replicas.get(i).put(key, v);
    return () -> replicas.forEach(r -> r.put(key, v));                     // replication catches up
  }
  // worst case: the read asks the r replicas at the other end
  String read(String key, int r) {
    return replicas.reversed().stream().limit(r).map(x -> x.data.get(key)).filter(Objects::nonNull)
        .max(Comparator.comparingLong(Versioned::time)).map(Versioned::value).orElse("nothing");
  }
}

public class Main {
  public static void main(String[] args) {
    int n = 3;
    System.out.println("W R  W+R>N  read right after the write  later");
    for (int[] wr : new int[][] {{1, 1}, {2, 1}, {2, 2}, {3, 1}, {1, 3}}) {
      var c = new Cluster(n);
      c.write("price", new Versioned("old", 1), n);
      Runnable catchUp = c.write("price", new Versioned("new", 2), wr[0]);
      String first = c.read("price", wr[1]);
      catchUp.run();
      System.out.printf("%d %d  %-5b  %-26s  %s%n", wr[0], wr[1], wr[0] + wr[1] > n, first, c.read("price", wr[1]));
    }
    var c = new Cluster(1);
    c.write("price", new Versioned("from server A", 105), 1);
    c.write("price", new Versioned("from server B, one second later", 104), 1);   // B's clock is slow
    System.out.println("last write wins: " + c.read("price", 1));
  }
}`, out: `W R  W+R>N  read right after the write  later
1 1  false  old                         new
2 1  false  old                         new
2 2  true   new                         new
3 1  true   new                         new
1 3  true   new                         new
last write wins: from server A` }],
  quiz: [['Three replicas, `W = 2`, `R = 1`. What can a read return right after a confirmed write?', ['Always the new value', 'Possibly the old value', 'An error', 'Both values'], 1, '2 + 1 is not greater than 3: the one replica asked may be the third.'],
    ['What does a wide-column store find fastest?', ['The sum of one column over all rows', 'Rows containing a word', 'A range of rows within one partition', 'Paths between nodes'], 2, 'The partition key leads to the machine, the clustering key to the sorted range.'],
    ['Which list should not be embedded in a document?', ['Lines of an order', 'Settings of a user', 'Addresses of an order', 'All comments on a popular article'], 3, 'It grows without limit; the document would become larger with each comment.']],
  cheat: ['Key-value: by key. Document: by fields. Wide column: partition + range. Graph: paths.', 'NoSQL: design for the access patterns.', 'W + R > N → the read meets the last confirmed write.', 'CAP: only during a partition; otherwise latency vs consistency.', 'Last write wins loses simultaneous changes.', 'Embed: limited, read together. Refer: shared, growing.', 'One source of truth, the rest is derived.']
}),
'redis-java': lesson({
  min: 28,
  learn: ['Choose the right Redis data type', 'Use cache-aside with expiry and invalidation', 'Prevent stampede, penetration and avalanche', 'Build a lock with a token and name its limits', 'Compare Jedis, Lettuce and Redisson', 'Explain persistence, eviction, cluster and Streams'],
  met: ['Command', 'Cost', 'Watch out'],
  boxes: [['app', 'Application', 'code', 'Jedis / Lettuce'], ['r', 'Redis', 'bolt', 'one thread, memory'], ['disk', 'Disk', 'folder', 'RDB / AOF'], ['db', 'Database', 'db', 'source of truth']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'KEYS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Data structures that all your servers share',
      p: ['Five instances of an application each have their own heap. A `HashMap` with sessions, a counter for a rate limit, a list of the best players: each instance would have its own version. Redis is the place outside: a server that keeps data structures in **memory** and offers them over the network, in a fraction of a millisecond plus the network time.',
        'So it is more than a cache. Its commands are the methods of `Map`, `Deque`, `Set` and `TreeSet`, only atomic and visible to all. Most mistakes arise because one forgets that Redis is limited by memory, that it can lose the last second on a crash, and that data in it are copies. This lesson uses the real client against a small Redis server inside the JVM.'],
      c: ['key', 'Redis = shared data structures in memory, with atomic commands.'], on: ['app', 'r'], f: [['app', 'r', 'good', '< 1 ms']], o: { mem: { c: ['session:8f3c', 'visits', 'score'], hl: [] } }, note: 'redis.incrBy("visits", 9)', m: ['GET / SET', 'O(1)', 'memory is finite'], hub: [['sys', 'cache-patterns']] },
    { tag: 'CONCEPT', n: 'One thread', h: 'Commands run one after the other',
      p: ['Redis executes commands in a single thread; additional threads only help with network and background work. Therefore each command is **atomic** without any lock: `INCR` from a hundred clients never loses anything. And therefore a slow command stops everybody.',
        '`KEYS *` with ten million keys blocks the server for seconds; use `SCAN`, which returns small portions. Large collections are a similar trap: `HGETALL` on a hash with a million fields, or `DEL` of a huge set (`UNLINK` frees the memory in the background). In return, single commands are so quick that one core manages over 100,000 per second. The bottleneck is usually the network: collect commands in a **pipeline** instead of waiting for each answer.'],
      c: ['warn', 'Never KEYS in production: SCAN. Large values block everybody.'], on: ['r'], bad: ['app'], f: [['app', 'r', 'bad', 'KEYS *']], o: { mem: { c: ['INCR', 'GET', 'KEYS * ▮▮▮▮▮▮', 'GET waits'], hl: [2] } }, note: 'try (var p = redis.pipelined()) { p.incr("a"); p.incr("b"); p.sync(); }', m: ['SCAN, UNLINK', 'O(n) commands', 'blocks everybody'] },
    { tag: 'CONCEPT', n: 'Data types', h: 'Five plus one that you use all the time',
      p: ['The first program goes through them. **String**: text or number, `INCR`. **Hash**: an object with fields, `HINCRBY` changes one of them. **List**: `LPUSH` and `RPOP` make a queue. **Set**: unique members, `SINTER` calculates “friends who are online” on the server. **Sorted set**: members with a score, always sorted. **Stream**: a log with ids.',
        'The gain comes from letting the server do the work. Instead of loading a JSON object, changing one field and storing it again (and losing a simultaneous change), you send `HINCRBY user:7 logins 1`. A key has exactly one type; `LPUSH` on a number gives `WRONGTYPE`. There are also bitmaps, HyperLogLog for counting unique visitors with about 0.8 % error in 12 KB, and geodata.'],
      c: ['key', 'Do not transport the whole object: change it on the server with the right command.'], on: ['r'], o: { mem: { c: ['String', 'Hash', 'List', 'Set', 'Sorted set', 'Stream'], hl: [] } }, note: 'WRONGTYPE Operation against a key holding the wrong kind of value', m: ['per type', 'mostly O(1), O(log n)', 'one type per key'],
      table: [['Type', 'Like in Java', 'Commands', 'Use'], ['String', 'AtomicLong, String', 'GET SET INCR', 'cache, counter'], ['Hash', 'Map<String, String>', 'HSET HINCRBY', 'object, cart'], ['List', 'Deque', 'LPUSH RPOP BLPOP', 'simple queue'], ['Set', 'HashSet', 'SADD SINTER', 'tags, unique'], ['Sorted set', 'TreeSet by score', 'ZADD ZRANGE', 'ranking, time window'], ['Stream', 'append-only log', 'XADD XREADGROUP', 'events with workers']] },
    { tag: 'CASE', n: 'Sorted set', h: 'Ranking and sliding window with one structure',
      p: ['A ranking: `ZINCRBY score 25 ana`, `ZREVRANGE score 0 1 WITHSCORES` for the best two, `ZREVRANK` for the place. Each costs O(log n), also with ten million players. In SQL the place would be a `count(*)` over everybody who is better.',
        'The second classic is the **sliding window** for a rate limit: member = request id, score = time. Remove everything older than one minute (`ZREMRANGEBYSCORE`), count (`ZCARD`), add. Since these are three commands, another client could get in between; so they belong into a Lua script or `MULTI`. Also scheduled jobs work this way: score = due time, and a worker fetches everything with a score up to now.'],
      c: ['tip', 'Whenever you need “the top n” or “everything between two times”: a sorted set.'], on: ['app', 'r'], f: [['app', 'r', 'good', 'ZREVRANGE']], o: { mem: { c: ['ana 35', 'ben 30', 'cleo 20'], hl: [0, 1] } }, note: 'top 2 [[ana,35.0], [ben,30.0]], cleo is number 3', m: ['ZADD, ZREVRANGE', 'O(log n)', 'limit the size'] },
    { tag: 'CONCEPT', n: 'TTL', h: 'Every cache key needs an end',
      p: ['`SETEX code:ana 300 4711` sets value and lifetime in one command. `TTL` answers with the remaining seconds, `-1` for “lives forever”, `-2` for “does not exist”. If you send `SET` and `EXPIRE` separately and crash in between, the key stays forever.',
        'The trap from the program: a plain `SET` on an existing key **removes** the lifetime; afterwards `TTL` is -1. `INCR` and `HSET` keep it; `SET … KEEPTTL` does so too. Expired keys are not deleted at the exact second: Redis checks upon access and additionally takes random samples in the background, so memory may be released later. You never get to see an expired value though.'],
      c: ['warn', 'SET without EX deletes an existing expiry.'], on: ['r'], o: { mem: { c: ['code:ana ttl 300', 'SET → ttl -1'], hl: [1] } }, note: 'after a plain SET the ttl is -1', m: ['SET k v EX 300', 'O(1)', 'SET clears the TTL'] },
    { tag: 'SOLUTION', n: 'Cache-aside', h: 'Look, load, store, and delete on change',
      p: ['The standard pattern: ask Redis; if there is nothing, load from the database and store with a lifetime. In the second program a hundred reads cause **one** load. On a change: first commit in the database, then **delete** the key. The next reader fetches the new state.',
        'Why delete and not overwrite? Two writers can overtake each other between database and cache, and then the older value stays in the cache. Deleting is harmless in any order, apart from a small race: a reader loads the old value, the writer commits and deletes, the reader stores the old value. The lifetime limits this. If the deletion fails, the lifetime helps too. In Spring this is `@Cacheable` and `@CacheEvict`.'],
      c: ['key', 'Commit first, then delete the key. The TTL is the safety net.'], on: ['app', 'r', 'db'], f: [['app', 'r', 'good', '1. get: miss'], ['app', 'db', 'good', '2. select']], o: { mem: { c: ['100 reads', '1 load', 'del price:v1:tea on change'], hl: [1] } }, note: 'redis.setex(key, 600, row);   …   redis.del(key);', m: ['GET, SETEX, DEL', '1 load per TTL', 'race of old values'], hub: [['sys', 'cache-invalidation']] },
    { tag: 'PROBLEM', n: 'Three accidents', h: 'Stampede, penetration, avalanche',
      p: ['**Stampede**: a popular key expires, and a thousand requests calculate the same thing at the same time. Remedy: only one may load (a short lock with `SET NX PX`), the others wait briefly or get the old value. Or refresh shortly before the expiry. **Penetration**: someone asks for ids that do not exist; every request reaches the database. Remedy: store “nothing” with a short lifetime, as in the program with `∅`: a hundred requests, one load.',
        '**Avalanche**: after a restart or a mass import all keys expire at the same minute. Remedy: scatter the lifetime randomly by 10 to 20 %. And if Redis itself is down? Then all the load hits the database. Set short timeouts, limit the parallel loads, and test whether the database survives without the cache; if not, Redis is no longer a cache but a critical system.'],
      c: ['warn', 'Test it: does the application survive if Redis is empty or gone?'], bad: ['db'], on: ['app'], f: [['app', 'db', 'bad', '1,000 × the same']], o: { mem: { c: ['stampede → one loads', 'penetration → cache “nothing”', 'avalanche → random TTL'], hl: [] } }, note: '100 reads of a missing row, loads: 2', m: ['SET NX PX', '—', 'Redis down'], hub: [['sys', 'cache-stampede']] },
    { tag: 'SOLUTION', n: 'A lock', h: 'SET NX PX with a token, and Lua for the release',
      p: ['A nightly report must run on only one of five instances. `SET lock:report token-A NX PX 80`: *only if missing*, with a lifetime in milliseconds, in one command. If the owner dies, the lock frees itself. The token is a random value per owner.',
        'The token is needed when releasing. In the program A is too slow, its lock expires, B gets it. If A now simply sent `DEL`, it would delete **B’s** lock. So: “delete only if the value is mine”, and comparison and deletion must be one step. That is what the Lua script does; Redis runs scripts atomically. A receives `false`, the lock still belongs to B. Redis 8.4 adds a conditional delete as a command, but the script works everywhere.'],
      c: ['key', 'Lock = NX + PX + own token. Release = compare and delete in one step.'], on: ['app', 'r'], f: [['app', 'r', 'good', 'SET NX PX']], o: { mem: { c: ['lock:report = token-B', 'A: unlock → false', 'B: unlock → true'], hl: [0] } }, note: 'if redis.call("get", KEYS[1]) == ARGV[1] then return redis.call("del", KEYS[1]) else return 0 end', m: ['SET k token NX PX', 'O(1)', 'token when releasing'] },
    { tag: 'PROBLEM', n: 'Its limits', h: 'A lock with an expiry can have two owners',
      p: ['A holds the lock and stands still for two seconds: garbage collection, a slow network. The lock expires, B gets it and writes. A wakes up, believes it still has it, and writes as well. No lifetime is long enough to rule this out. In addition Redis copies asynchronously: if the leader fails right after `SET`, the replica does not know the lock.',
        'The remedy is a **fencing token**: with each lock a number goes up, and the resource refuses writes with a smaller number than the highest seen. The third program shows it: A’s late write returns `false`. In a database that is a version column. So use Redis locks to save double *work*, not to guarantee *correctness*; for that, a constraint, a version or a row lock is responsible.'],
      c: ['warn', 'A distributed lock saves work. Correctness must be checked where the data are written.'], bad: ['app'], on: ['db'], f: [['app', 'db', 'bad', 'token 1 < 2']], o: { mem: { c: ['A: token 1, asleep', 'B: token 2, writes', 'A writes → refused'], hl: [2] } }, note: 'if (token < highest) return false;', m: ['INCR fence', '—', 'two owners'] },
    { tag: 'CONCEPT', n: 'Atomic steps', h: 'MULTI, WATCH and Lua',
      p: ['Several commands as a unit: `MULTI … EXEC` runs them without anyone in between. But there is **no rollback**: if the second command fails because of a wrong type, the first one remains. And you cannot use a result inside, since the answers come only after `EXEC`. With `WATCH key` you get optimistic locking: if someone changes the key, `EXEC` does nothing and you try again.',
        'If a decision is needed in the middle (“only if there are fewer than 100”), write a Lua script or a function. It runs on the server as one command, so keep it short. In a cluster all keys involved must lie in the same slot. A pipeline, on the other hand, is *not* atomic; it only saves round trips.'],
      c: ['key', 'Pipeline: fewer round trips. MULTI: nobody in between. Lua: decisions on the server.'], on: ['r'], o: { mem: { c: ['MULTI', 'INCR n', 'GET k', 'EXEC → [7, v]'], hl: [3] } }, note: 'try (var tx = redis.multi()) { var n = tx.incr("n"); tx.exec(); n.get(); }', m: ['MULTI / EVAL', '1 unit', 'no rollback'] },
    { tag: 'TRADE-OFF', n: 'Three clients', h: 'Jedis, Lettuce, Redisson',
      p: ['**Jedis**: simple and synchronous, one method per command. A single `Jedis` connection is not thread-safe; `RedisClient` (previously `JedisPooled`) contains a pool and is. **Lettuce**: based on Netty, one connection is shared by all threads, also asynchronous and reactive. It is the default in Spring Boot; you use it through `StringRedisTemplate`.',
        '**Redisson** offers objects instead of commands: `RLock`, `RMap`, `RRateLimiter`. Its lock renews itself in the background (watchdog, 30 seconds) as long as the owner lives, and releases correctly. For caching in Spring Boot, Lettuce with Spring Cache is sufficient. Take care with serialisation: the default of `RedisTemplate` is Java serialisation, which is unreadable and delicate; choose JSON or strings, and put a version into the key (`price:v1:`).'],
      c: ['tip', 'Spring Boot: Lettuce + StringRedisTemplate. Need locks and collections: Redisson.'], on: ['app'], o: { mem: { c: ['Jedis: pool', 'Lettuce: one shared connection', 'Redisson: RLock, RMap'], hl: [1] } }, note: 'spring.data.redis.timeout=200ms', m: ['—', '—', 'no JDK serialisation'],
      table: [['', 'Jedis', 'Lettuce', 'Redisson'], ['Style', 'synchronous', 'sync, async, reactive', 'Java objects'], ['Threads', 'pool of connections', 'shared connection', 'shared connections'], ['Spring Boot', 'optional', 'default', 'own starter'], ['Lock', 'by hand', 'by hand', 'RLock with watchdog']] },
    { tag: 'CONCEPT', n: 'Loss and eviction', h: 'What happens on a crash and when memory is full?',
      p: ['Two kinds of persistence: **RDB** writes a snapshot every few minutes, compact, but everything since then is lost. **AOF** logs each write; with `appendfsync everysec` at most about one second is missing. Usually both are used. As a pure cache Redis needs neither. Replication is asynchronous, so a failover can also lose confirmed writes.',
        'When `maxmemory` is reached, `maxmemory-policy` decides. The default is `noeviction`: writes fail with an error. For a cache set `allkeys-lru` or `allkeys-lfu`; Redis then discards keys that are used rarely (approximately, by sampling). The third program does it exactly with a `LinkedHashMap` in access order. Do not put sessions and cache into the same instance, since the eviction does not know which is which.'],
      c: ['warn', 'Default is noeviction: a full cache then gives errors on writing.'], on: ['r', 'disk'], f: [['r', 'disk', 'good', 'AOF: every second']], o: { mem: { c: ['RDB: snapshot', 'AOF: log', 'allkeys-lru'], hl: [2] } }, note: 'maxmemory 2gb   maxmemory-policy allkeys-lru', m: ['—', '—', 'up to 1 s is lost'] },
    { tag: 'CONCEPT', n: 'Streams, Pub/Sub', h: 'Messages with and without memory',
      p: ['**Pub/Sub** is a radio: whoever is listening hears it, whoever is not has missed it. No storage, no confirmation. Suitable for “invalidate your local cache”. **Streams** store entries with ids. A consumer group distributes them among workers; each entry must be confirmed with `XACK`, otherwise it stays in the list of pending ones, and another worker can take it over with `XAUTOCLAIM`.',
        'The fourth tab shows such a worker. Delivery is *at least once*, so processing must be idempotent. Limit the length with `XADD … MAXLEN ~ 100000`, since everything lies in memory. For millions of messages with long retention Kafka is the better tool; Streams are attractive if Redis already exists and the amounts are moderate.'],
      c: ['key', 'Pub/Sub forgets immediately. Streams remember until XACK, and beyond.'], on: ['app', 'r'], f: [['r', 'app', 'good', 'XREADGROUP']], o: { mem: { c: ['1-1 ✓ acked', '2-1 pending (c1)', '3-1 new'], hl: [1] } }, note: 'XREADGROUP GROUP billing c1 COUNT 10 BLOCK 2000 STREAMS orders >', m: ['XADD, XACK', 'O(1)', 'at least once'] },
    { tag: 'INTERVIEW', n: 'In the interview', h: '“How would you use Redis here?”',
      p: ['Say what is stored under which key, with which type and which lifetime: “`price:v1:{sku}`, string with JSON, ten minutes ± 20 %, deleted after the commit.” Then what happens on a miss, on a change, and if Redis fails. That is three sentences and more than most candidates offer.',
        'Scaling: **Sentinel** switches over to a replica; **Cluster** distributes 16,384 slots over several leaders. Commands with several keys work only within one slot, which you force with a hash tag: `{user7}:cart` and `{user7}:orders`. A single very popular key (hot key) is not helped by a cluster, but by a small local cache in front. On licences: since 2024 there is the fork **Valkey** (BSD), compatible with Redis 7.2; Redis 8 is also available under the AGPL.'],
      c: ['tip', 'Key, type, lifetime, invalidation, failure: five points for every use.'], on: ['app', 'r', 'db'], o: { mem: { c: ['key', 'type', 'TTL', 'invalidation', 'failure'], hl: [] } }, note: '{user7}:cart and {user7}:orders → same slot', m: ['—', '—', '—'],
      table: [['Question', 'Answer'], ['Why so fast?', 'memory, simple structures, no locks between threads'], ['Is INCR safe with many clients?', 'yes, commands are atomic'], ['Does MULTI roll back?', 'no'], ['KEYS or SCAN?', 'SCAN'], ['Redis as the only database?', 'only if the loss of the last second is acceptable'], ['Redis or a local cache?', 'local is faster, Redis is shared; often both']] },
    { tag: 'RECAP', n: 'Rules', h: 'Redis without regret',
      p: ['Choose the type according to the question, let the server do the work, and give each cache key a lifetime. Cache-aside with deletion after the commit, a random part in the lifetime, and a value for “does not exist”. A lock needs a token, and the data need their own protection.',
        'The next lesson turns to a store that is meant to be the source of truth: MongoDB with documents, update operators and pipelines.'],
      c: ['key', 'Everything in Redis may vanish. If that is not acceptable, it belongs elsewhere.'], on: ['app', 'r', 'db'], o: { mem: { c: ['type', 'TTL', 'token', 'policy'], hl: [] } }, note: 'next: MongoDB from Java', m: ['—', '—', '—'],
      table: [['Task', 'Means'], ['Cache', 'String/Hash + EX, delete after the commit'], ['Counter, rate limit', 'INCR + EXPIRE in Lua, or a sorted set'], ['Ranking', 'sorted set'], ['Lock', 'SET NX PX + token + Lua'], ['Events', 'Stream with a group, XACK'], ['Full memory', 'allkeys-lru / lfu'], ['Many keys', 'SCAN, pipeline']] },
  ],
  code: { title: 'JAVA', name: 'RedisTypes.java', lib: 'Jedis 8.1 (jedis-mock)', note: 'The real Jedis client against jedis-mock, a small Redis server in the JVM for tests. With a real Redis only host and port change.', src: `import com.github.fppt.jedismock.RedisServer;
import java.util.*;
import redis.clients.jedis.*;
import redis.clients.jedis.exceptions.JedisDataException;
import redis.clients.jedis.params.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var server = RedisServer.newRedisServer().start();
    try (var redis = RedisClient.create(server.getHost(), server.getBindPort())) {      // thread-safe, with a pool inside
      // String: text, number or bytes
      redis.set("page:home", "<html>");
      redis.incr("visits");
      System.out.println("visits " + redis.incrBy("visits", 9));

      // Hash: an object with fields
      redis.hset("user:7", new TreeMap<>(Map.of("name", "Ana", "logins", "1")));
      redis.hincrBy("user:7", "logins", 1);
      System.out.println("user:7 " + new TreeMap<>(redis.hgetAll("user:7")));

      // List: a queue, push left and pop right
      redis.lpush("jobs", "a", "b", "c");
      System.out.println("next job " + redis.rpop("jobs") + ", waiting " + redis.lrange("jobs", 0, -1));

      // Set: members without duplicates
      redis.sadd("online", "ana", "ben", "ana");
      redis.sadd("friends:ana", "ben", "cleo");
      System.out.println("friends online " + redis.sinter("online", "friends:ana"));

      // Sorted set: members with a score, always in order
      redis.zadd("score", Map.of("ana", 10.0, "ben", 30.0, "cleo", 20.0));
      redis.zincrby("score", 25, "ana");
      System.out.println("top 2 " + redis.zrevrangeWithScores("score", 0, 1) + ", cleo is number " + (redis.zrevrank("score", "cleo") + 1));

      // Stream: an append-only log with ids
      redis.xadd("orders", XAddParams.xAddParams().id("1-1"), Map.of("total", "120"));
      redis.xadd("orders", XAddParams.xAddParams().id("2-1"), Map.of("total", "40"));
      System.out.println("stream " + redis.xrange("orders", "1-1", "+"));

      // time to live
      redis.setex("code:ana", 300, "4711");
      System.out.println("ttl " + redis.ttl("code:ana") + ", without expiry " + redis.ttl("visits") + ", missing key " + redis.ttl("nope"));
      redis.set("code:ana", "9999");
      System.out.println("after a plain SET the ttl is " + redis.ttl("code:ana"));

      try { redis.lpush("visits", "x"); } catch (JedisDataException e) { System.out.println(e.getMessage()); }
    }
    server.stop();
  }
}`, out: `visits 10
user:7 {logins=2, name=Ana}
next job a, waiting [c, b]
friends online [ben]
top 2 [[ana,35.0], [ben,30.0]], cleo is number 3
stream [1-1 {total=120}, 2-1 {total=40}]
ttl 300, without expiry -1, missing key -2
after a plain SET the ttl is -1
WRONGTYPE Operation against a key holding the wrong kind of value` },
  codes: [{ title: 'JAVA', name: 'CacheAside.java', lib: 'Jedis 8.1 (jedis-mock)', note: 'Cache-aside, invalidation, a lock with a token and the Lua script that releases it.', src: `import com.github.fppt.jedismock.RedisServer;
import java.util.*;
import java.util.function.Function;
import redis.clients.jedis.RedisClient;
import redis.clients.jedis.params.SetParams;

class PriceCache {
  static final String NOTHING = "∅";                                       // remembers that there is no such row
  static final String UNLOCK = """
      if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end""";
  private final RedisClient redis;
  private final Function<String, String> db;
  int loads;
  PriceCache(RedisClient redis, Function<String, String> db) { this.redis = redis; this.db = db; }

  Optional<String> price(String sku) {
    String key = "price:v1:" + sku, hit = redis.get(key);
    if (hit == null) {
      loads++;
      String row = db.apply(sku);
      hit = row == null ? NOTHING : row;
      redis.setex(key, row == null ? 30 : 600, hit);
    }
    return hit.equals(NOTHING) ? Optional.empty() : Optional.of(hit);
  }
  void changed(String sku) { redis.del("price:v1:" + sku); }               // after the commit: delete, do not overwrite

  String tryLock(String name, String token, long millis) {
    return redis.set("lock:" + name, token, SetParams.setParams().nx().px(millis));
  }
  boolean unlock(String name, String token) {
    return redis.eval(UNLOCK, List.of("lock:" + name), List.of(token)).equals(1L);
  }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var server = RedisServer.newRedisServer().start();
    try (var redis = RedisClient.create(server.getHost(), server.getBindPort())) {
      Map<String, String> table = new HashMap<>(Map.of("tea", "4.50"));
      var cache = new PriceCache(redis, table::get);

      for (int i = 0; i < 100; i++) cache.price("tea");
      System.out.println("100 reads, database loads: " + cache.loads);
      for (int i = 0; i < 100; i++) cache.price("no-such-thing");
      System.out.println("100 reads of a missing row, loads: " + cache.loads);

      table.put("tea", "4.90");
      System.out.println("changed in the database, cache says " + cache.price("tea").orElse("-"));
      cache.changed("tea");
      System.out.println("after the invalidation " + cache.price("tea").orElse("-"));

      System.out.println("A locks: " + cache.tryLock("report", "token-A", 80));
      System.out.println("B locks: " + cache.tryLock("report", "token-B", 5000));
      Thread.sleep(200);                                                   // A is too slow, its lock expires
      System.out.println("B locks: " + cache.tryLock("report", "token-B", 5000));
      System.out.println("A unlocks: " + cache.unlock("report", "token-A") + ", the lock belongs to " + redis.get("lock:report"));
      System.out.println("B unlocks: " + cache.unlock("report", "token-B"));
    }
    server.stop();
  }
}`, out: `100 reads, database loads: 1
100 reads of a missing row, loads: 2
changed in the database, cache says 4.50
after the invalidation 4.90
A locks: OK
B locks: null
B locks: OK
A unlocks: false, the lock belongs to token-B
B unlocks: true` }, { title: 'JAVA', name: 'MiniRedis.java', note: 'Plain Java: expiry on access, eviction of the least recently used key, and a fencing token that stops a late writer.', src: `import java.util.*;

class MiniRedis {
  private record Entry(String value, long expiresAt) { }
  private final LinkedHashMap<String, Entry> data = new LinkedHashMap<>(16, 0.75f, true);     // access order
  private final int maxKeys;
  long now;                                                                // our clock, so the output is always the same
  int evicted, expired;
  MiniRedis(int maxKeys) { this.maxKeys = maxKeys; }

  void set(String key, String value, long ttl) {
    data.put(key, new Entry(value, ttl == 0 ? Long.MAX_VALUE : now + ttl));
    while (data.size() > maxKeys) { data.remove(data.keySet().iterator().next()); evicted++; }
  }
  String get(String key) {
    Entry e = data.get(key);
    if (e == null) return null;
    if (e.expiresAt() <= now) { data.remove(key); expired++; return null; }          // removed only when somebody asks
    return e.value();
  }
  boolean setIfAbsent(String key, String value, long ttl) {
    if (get(key) != null) return false;
    set(key, value, ttl);
    return true;
  }
  long incr(String key) {
    long n = Long.parseLong(Objects.requireNonNullElse(get(key), "0")) + 1;
    set(key, "" + n, 0);
    return n;
  }
  Set<String> keys() { return data.keySet(); }
}

class Storage {                                                            // the resource that the lock protects
  long highest;
  String content = "-";
  boolean write(String text, long token) {
    if (token < highest) return false;                                     // a newer owner has already been here
    highest = token;
    content = text;
    return true;
  }
}

public class Main {
  public static void main(String[] args) {
    var r = new MiniRedis(3);
    r.set("a", "1", 0); r.set("b", "2", 100); r.set("c", "3", 0);
    r.get("a");
    r.set("d", "4", 0);
    System.out.println("keys " + r.keys() + ", evicted " + r.evicted);
    r.set("e", "5", 100);
    r.now = 100;
    System.out.println("e → " + r.get("e") + ", keys " + r.keys() + ", expired " + r.expired);

    var locks = new MiniRedis(10);
    var storage = new Storage();
    locks.setIfAbsent("lock", "A", 50);
    long tokenA = locks.incr("fence");
    locks.now = 60;                                                        // A stands still: garbage collection, network
    System.out.println("B gets the lock: " + locks.setIfAbsent("lock", "B", 50));
    long tokenB = locks.incr("fence");
    System.out.println("B writes: " + storage.write("from B", tokenB));
    System.out.println("A wakes up and writes: " + storage.write("from A", tokenA) + ", content " + storage.content);
  }
}`, out: `keys [c, a, d], evicted 1
e → null, keys [a, d], expired 1
B gets the lock: true
B writes: true
A wakes up and writes: false, content from B` }, { title: 'JAVA', name: 'OrderWorker.java', note: 'Needs a real Redis: consumer groups are missing in jedis-mock, so this tab was not run.', norun: true, src: `import java.util.*;
import redis.clients.jedis.*;
import redis.clients.jedis.params.*;
import redis.clients.jedis.resps.StreamEntry;

class OrderWorker {
  private final RedisClient redis;
  private final String name;
  OrderWorker(RedisClient redis, String name) { this.redis = redis; this.name = name; }

  void createGroup() {
    redis.xgroupCreate("orders", "billing", new StreamEntryID("0-0"), true);           // XGROUP CREATE orders billing 0-0 MKSTREAM
  }

  void poll() {
    var batch = redis.xreadGroup("billing", name,
        XReadGroupParams.xReadGroupParams().count(10).block(2000),
        Map.of("orders", StreamEntryID.XREADGROUP_UNDELIVERED_ENTRY));                 // XREADGROUP … STREAMS orders >
    if (batch == null) return;                                                         // nothing for two seconds
    for (var stream : batch)
      for (StreamEntry e : stream.getValue()) {
        bill(e.getFields());                                                           // must be idempotent
        redis.xack("orders", "billing", e.getID());                                    // without XACK it stays pending
      }
  }

  void bill(Map<String, String> order) { /* … */ }
}` }],
  quiz: [['A key has a TTL of 300 seconds. What does a plain `SET` with a new value do?', ['The TTL stays', 'The TTL is removed', 'The TTL starts again at 300', 'An error'], 1, 'Use SET … EX again or KEEPTTL.'],
    ['Why does a lock need a random token?', ['For encryption', 'So that the key is unique', 'So that only the owner releases it', 'For sorting'], 2, 'After the expiry the lock can already belong to someone else.'],
    ['Requests for ids that do not exist all reach the database. What helps?', ['A longer TTL for existing rows', 'KEYS *', 'More replicas', 'Caching “nothing” for a short time'], 3, 'That is cache penetration.']],
  cheat: ['Commands are atomic, one after the other: no KEYS, no giant values.', 'String, Hash, List, Set, Sorted set, Stream.', 'SET k v EX 600; a plain SET removes the TTL.', 'Cache-aside: commit, then DEL. Random part in the TTL.', 'Stampede → one loads; penetration → cache “nothing”.', 'Lock: SET NX PX + token, release with Lua; fencing token for correctness.', 'maxmemory-policy allkeys-lru for caches (default: noeviction).', 'Pub/Sub forgets, Streams need XACK.']
}),
'mongodb-java': lesson({
  min: 27,
  learn: ['Store and query documents with the Java driver', 'Change documents atomically with update operators', 'Read and write aggregation pipelines', 'Design indexes by the ESR rule', 'Weigh embedding against referencing', 'Use Spring Data MongoDB, transactions and write concern sensibly'],
  met: ['Operation', 'Works on', 'Watch out'],
  boxes: [['app', 'Application', 'code', 'driver, records'], ['p', 'Primary', 'db', 'all writes'], ['s', 'Secondary', 'layers', 'copies'], ['ix', 'Index', 'search', 'B-tree']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'DOCUMENTS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'An order as one object, not as five tables',
      p: ['An order consists of a head, lines, an address and payments. In Java it is **one** object graph. In a relational database it becomes four tables, and JPA is busy taking it apart and putting it together again. MongoDB stores the graph as it is: one document, one read, one write.',
        'That is convenient as long as the order really is the unit with which you work. As soon as you ask across it (“which articles are bought together in Pune?”), you need the aggregation pipeline, and if many documents have to change together, transactions with a price. This lesson uses the official driver against an in-memory server. What that server cannot do, transactions and `explain`, is described, not shown.'],
      c: ['key', 'A document is an aggregate: read together, changed together, atomic.'], on: ['app', 'p'], f: [['app', 'p', 'good', '1 document']], o: { mem: { c: ['{_id: 1, city: Pune, lines: [ … ]}'], hl: [0] } }, note: 'orders.find(eq("_id", 1)).first()', m: ['find by _id', '1 document', '—'], hub: [['sql', 'nosql-types']] },
    { tag: 'CONCEPT', n: 'BSON', h: 'JSON with types and a size limit',
      p: ['Documents are stored as **BSON**: a binary form with additional types such as `int32`, `int64`, `decimal128`, `date`, `ObjectId`. The type belongs to the value: in the program `5` and `"5"` are different, and the search for 5 finds one of two. For money use `Decimal128` or whole cents, never `double`.',
        'Every document has an `_id`, unique and indexed. If you do not supply one, the driver generates an `ObjectId`: 12 bytes, of which the first four are the time in seconds, so it sorts roughly by creation. A document may have at most **16 MB**; that is a lot for an order and quickly reached by a list that grows without limit. Field names are stored in every document, so short names do save something, but compression makes this mostly unimportant.'],
      c: ['warn', 'The number 5 and the text "5" are different values. Nobody checks unless you do.'], on: ['p'], o: { mem: { c: ['{v: 5}', '{v: "5"}'], hl: [0] } }, note: 'v = 5 finds     1 of 2', m: ['insert', 'BSON', '16 MB'] },
    { tag: 'CONCEPT', n: 'Queries', h: 'A filter is a document as well',
      p: ['`Filters.and(eq("city", "Pune"), ne("status", "PAID"))` is only a comfortable way to write `{$and: [{city: "Pune"}, {status: {$ne: "PAID"}}]}`, as the program shows. Paths with a dot reach into nested objects and arrays: `lines.sku` means “any line has this sku”.',
        'The most frequent mistake lies in arrays. `lines.sku = tea` **and** `lines.qty = 1` finds order 1, although no line has both: one element fulfils the first, another one the second condition. If you mean the same element, you need `elemMatch`. A second trap: `eq("status", null)` finds documents with null *and* those without the field. And a projection should limit the fields, as in SQL.'],
      c: ['warn', 'Two conditions on one array element: elemMatch.'], on: ['app', 'p'], f: [['app', 'p', 'good', 'filter']], o: { mem: { c: ['[tea 2] [pot 1]', 'tea ∧ 1 → found ✗', 'elemMatch → 0 ✓'], hl: [1] } }, note: 'tea and qty 1:  1   ·   one line both:  0', m: ['find', 'filter document', 'elemMatch'] },
    { tag: 'SOLUTION', n: 'Update operators', h: 'Change on the server, with a condition',
      p: ['`set`, `inc`, `push`, `pull`, `unset` change fields without loading the document. All changes in one `updateOne` are **atomic** for this document. The filter can contain the expected state: `_id = 2 and status = OPEN`. In the program the first payment matches one document, the second matches none: double payment prevented without a lock.',
        'That is the same idea as the atomic `UPDATE … where` in SQL, and it is the most important technique with MongoDB. Loading, changing in Java and `replaceOne`, on the other hand, brings the lost update back; for that you need a version, see below. `upsert(true)` inserts if nothing is found; with simultaneous upserts only a unique index prevents duplicates. `findOneAndUpdate` additionally returns the document, ideal for numbers and job queues.'],
      c: ['key', 'Put the expected state into the filter. matchedCount = 0 means: somebody was faster.'], on: ['app', 'p'], f: [['app', 'p', 'good', 'updateOne']], o: { mem: { c: ['OPEN → PAID: matched 1', 'again: matched 0'], hl: [1] } }, note: 'updateOne(and(eq("_id", 2), eq("status", "OPEN")), set("status", "PAID"))', m: ['updateOne', '1 document, atomic', 'check the count'] },
    { tag: 'CONCEPT', n: 'Records', h: 'Documents as Java records',
      p: ['`getCollection("orders", Order.class)` works directly with records: the driver maps the components to fields, nested records and lists included, `@BsonId` marks the id. Thus queries return typed objects, and in the pipeline you go back to `Document` where the shape is a different one.',
        'Think about evolution: old documents do not have a new component. For a reference type you get `null`, for an `int` a failure when reading. So use wrapper types or a default in the compact constructor for new fields, or migrate the data. A field `schemaVersion` helps with larger conversions: the code reads both forms and writes only the new one. That the database accepts everything means that you must know what is in it.'],
      c: ['tip', 'New fields: tolerate their absence when reading.'], on: ['app'], o: { mem: { c: ['v1 {name}', 'v2 {name, phone}', 'the code reads both'], hl: [2] } }, note: 'db.getCollection("orders", Order.class)', m: ['find', 'record', 'missing fields'] },
    { tag: 'CONCEPT', n: 'Pipeline', h: 'Stages like a Java stream',
      p: ['`aggregate` sends a list of stages; each takes documents and passes documents on. `$match` = `filter`, `$project` = `map`, `$unwind` = `flatMap` over an array, `$group` = `groupingBy`, `$sort` and `$limit` as usual. In the program: paid orders, one document per line, sum per article.',
        'The order decides about the work. The third program counts: `match` first touches 1,040 documents, `unwind` first 4,020, with the same result. In addition only a `$match` or `$sort` **at the beginning** can use an index. MongoDB moves some stages forward by itself, but do not rely on it. A stage may use 100 MB of memory; beyond that it writes to disk (`allowDiskUse`, on by default since version 6).'],
      c: ['key', '$match first: less work, and only there the index helps.'], on: ['p', 'ix'], f: [['ix', 'p', 'good', '$match']], o: { mem: { c: ['1000', '$match → 10', '$unwind → 20', '$group → 2'], hl: [1] } }, note: 'documents touched 1040   ·   documents touched 4020', m: ['aggregate', 'stages', 'order'],
      table: [['Stage', 'SQL', 'Java stream'], ['$match', 'where / having', 'filter'], ['$project, $set', 'select', 'map'], ['$unwind', 'join with the lines', 'flatMap'], ['$group', 'group by', 'collect(groupingBy)'], ['$sort, $limit', 'order by, limit', 'sorted, limit'], ['$lookup', 'left join', '—']] },
    { tag: 'CONCEPT', n: '$lookup', h: 'A join, but not a habit',
      p: ['`$lookup` fetches matching documents from another collection and puts them into an **array**, also if there is only one: `c: [{_id: ana, city: Pune}]`. It corresponds to a left join: without a match the array is empty. The field searched for in the other collection needs an index, otherwise it is searched through completely for each document.',
        'A `$lookup` here and there is fine. If every page needs three, the data model is relational, and a relational database would do it better: with a planner that chooses the order and with foreign keys that guarantee the target exists. In MongoDB nobody prevents you from deleting a customer who still has orders. Often a small copy, the name in the order, makes the join unnecessary.'],
      c: ['warn', 'Many $lookups = the wrong model or the wrong database.'], on: ['p', 'ix'], f: [['p', 'ix', 'good', 'by _id']], o: { mem: { c: ['order 3, customer: ana', 'c: [{ana, Pune}]'], hl: [1] } }, note: 'lookup("customers", "customer", "_id", "c")', m: ['$lookup', '2 collections', 'index on the target'] },
    { tag: 'THEORY', n: 'Indexes', h: 'Equality, sort, range',
      p: ['Indexes are B-trees as in SQL, and the rules are the same: the leading fields must be in the query. For the order in a compound index remember **ESR**: first fields with *equality*, then the *sort*, then the *range*. For “open orders in Pune from 100 euros, newest first”: `{city: 1, status: 1, created: -1, total: 1}`.',
        'If the range came before the sort, the results would have to be sorted in memory. An index on an array field (**multikey**) has one entry for each element. There are also unique, partial, text, geo and TTL indexes; the latter delete documents after a time. Check with `explain("executionStats")`: `IXSCAN` instead of `COLLSCAN`, and `totalDocsExamined` close to `nReturned`. Every index costs on writing.'],
      c: ['key', 'ESR: Equality, Sort, Range.'], on: ['ix'], f: [['app', 'ix', 'good', 'IXSCAN']], o: { mem: { c: ['E: city, status', 'S: created', 'R: total'], hl: [0] } }, note: 'createIndex(compoundIndex(ascending("city", "status"), descending("created"), ascending("total")))', m: ['createIndex', 'B-tree', 'costs on writing'] },
    { tag: 'PROBLEM', n: 'Growing arrays', h: 'A document that never stops growing',
      p: ['A forum stores all comments in the article: `push("comments", …)`. Wonderful with ten. With 50,000 every read of the article moves megabytes, every change writes the whole document again, simultaneous comments fight for the same document, and at 16 MB it is over.',
        'Solutions: comments as their own collection with `articleId` and an index; in the article only the newest ten and a counter, which `push` with `$slice` can maintain (**subset pattern**). For measurements the **bucket pattern**: one document per sensor and hour with a limited number of values; time series collections do this automatically. The rule is short: an array may be embedded if you can name its upper limit.'],
      c: ['warn', 'No array without a known upper limit.'], bad: ['p'], f: [['app', 'p', 'bad', '50,000 comments']], o: { mem: { c: ['article 2 KB', '+ comments 9 MB', 'limit 16 MB'], hl: [1] } }, note: 'pushEach("latest", List.of(c), new PushOptions().slice(-10))', m: ['push', 'whole document', '16 MB'] },
    { tag: 'SOLUTION', n: 'Version', h: 'Optimistic locking by hand',
      p: ['If a document is loaded, edited and replaced, two users can overwrite each other. The second program protects itself: `replaceOne(_id = 3 and version = 0, … version 1)`. The first save finds the document, the second one does not: `false`. It is the same `where version = ?` as in JPA.',
        'Spring Data MongoDB does it for you: `@Version Long version` in the document class, and `save` throws an `OptimisticLockingFailureException`. The same caution as in the last module applies: after a conflict, load anew, and let the version travel with the form. For single fields an update operator with a condition is simpler and quicker than load and replace.'],
      c: ['key', 'Replace only with the version in the filter.'], on: ['app', 'p'], f: [['app', 'p', 'good', 'version = 0'], ['s', 'p', 'bad', 'version = 0 ✗']], o: { mem: { c: ['first save true', 'second save false'], hl: [1] } }, note: 'replaceOne(and(eq("_id", id), eq("version", v)), next).getMatchedCount() == 1', m: ['replaceOne', 'version', 'lost update'] },
    { tag: 'CONCEPT', n: 'Replica set', h: 'Who has confirmed the write?',
      p: ['In production there are at least three nodes: one **primary** takes all writes, the secondaries copy its log (oplog). If it fails, the majority elects a new one within seconds; the driver notices it and repeats a write once (`retryWrites`). With **write concern** `majority`, the default since version 5, a write is only confirmed when the majority has it, and it survives the change.',
        'With `w: 1` it is faster, but a write that only the old primary knew is rolled back after the change. Reading goes to the primary by default. `secondaryPreferred` relieves it, at the price of old data. Transactions over several documents exist since version 4.0 with a replica set; they cost more, are limited to 60 seconds, and are the exception, since a good document rarely needs them.'],
      c: ['key', 'w: majority survives the failure of the primary.'], on: ['p', 's'], f: [['p', 's', 'good', 'oplog']], o: { mem: { c: ['primary ✓', 'secondary 1 ✓', 'secondary 2 …'], hl: [0, 1] } }, note: 'session.withTransaction(() -> { … })', m: ['w: majority', '2 of 3', 'secondary reads lag'], hub: [['sys', 'replication-lag']] },
    { tag: 'CONCEPT', n: 'Spring Data', h: 'Repository, template, and what they hide',
      p: ['`interface OrderRepository extends MongoRepository<Order, Integer>` gives you `findById`, `save` and derived queries such as `findByCityAndStatus`. `@Document("orders")`, `@Id`, `@Version`, `@Indexed` describe the mapping. For update operators and pipelines use `MongoTemplate`: `updateFirst(query, new Update().inc("version", 1), Order.class)`.',
        'The traps differ from JPA: there is **no** persistence context, no dirty checking and no lazy loading; without `save` nothing is written. `save` replaces the **whole** document, so simultaneous changes of other fields are lost without `@Version`. A field `_class` with the class name is stored; renaming the class matters then. Automatic index creation is off by default; create indexes in a migration. `@Transactional` needs a `MongoTransactionManager` bean.'],
      c: ['warn', 'save() replaces the whole document. For one field: MongoTemplate with Update.'], on: ['app', 'p'], o: { mem: { c: ['repository.save → whole document', 'template.updateFirst → 1 field'], hl: [1] } }, note: 'List<Order> findByCityAndStatus(String city, String status);', m: ['MongoRepository', 'whole document', 'no dirty checking'],
      table: [['', 'Spring Data JPA', 'Spring Data MongoDB'], ['Changes are written', 'at the flush, by themselves', 'only with save / update'], ['Unit', 'entity + relationships', 'document'], ['Lazy loading', 'yes', 'no (only @DBRef lazy)'], ['Schema', 'Flyway', 'code, validator, indexes by migration'], ['@Version', 'yes', 'yes']] },
    { tag: 'INTERVIEW', n: 'In the interview', h: '“When MongoDB, when PostgreSQL?”',
      p: ['For MongoDB: the data are aggregates with a changing shape (catalogue, CMS, configurations, events), they are mostly read by id or by a few fields, and sharding is foreseeable. For PostgreSQL: many relationships, rules across several rows, changing reports. With `jsonb` it can also store documents, and one database less is an argument.',
        'Follow-ups: “Is MongoDB ACID?” Yes for one document always, for several with transactions. “How do you choose a shard key?” High cardinality, evenly distributed, contained in the most frequent queries; a rising key such as the date sends all new documents to one shard. “What does `_id` cost?” An index that always exists. “How do you avoid duplicates with upsert?” A unique index.'],
      c: ['tip', 'Name the aggregate, its size limit and the three most frequent queries.'], on: ['app', 'p', 'ix'], o: { mem: { c: ['aggregate', 'upper limit', 'queries', 'indexes'], hl: [] } }, note: 'shard key: high cardinality, even, in the query', m: ['—', '—', '—'],
      table: [['Question', 'Answer'], ['Atomic without a transaction?', 'one document'], ['Two conditions on one line?', 'elemMatch'], ['Largest document?', '16 MB'], ['Default write concern?', 'majority (since 5.0)'], ['Index order?', 'equality, sort, range'], ['Foreign keys?', 'none, the application checks']] },
    { tag: 'RECAP', n: 'Rules', h: 'Documents with discipline',
      p: ['Embed what belongs together and is limited. Change with operators and put the expected state into the filter. `$match` first, index by ESR, a unique index against duplicates, a version against overwriting, `majority` against loss.',
        'MongoDB finds documents by exact values and ranges. As soon as people type words into a search field, with mistakes and in various forms, a different index is needed: the inverted one. That is the next lesson.'],
      c: ['key', 'The freedom of the schema is your responsibility.'], on: ['app', 'p', 's', 'ix'], o: { mem: { c: ['embed', 'operators', 'ESR', 'version'], hl: [] } }, note: 'next: Elasticsearch from Java', m: ['—', '—', '—'],
      table: [['Task', 'Means'], ['Change one field', 'updateOne with set / inc'], ['Prevent double execution', 'expected state in the filter'], ['Evaluate', 'aggregate, $match first'], ['Avoid duplicates', 'unique index'], ['Edit in a form', 'version in the filter'], ['Unlimited list', 'own collection'], ['Several documents', 'transaction, as an exception']] },
  ],
  code: { title: 'JAVA', name: 'MongoCrud.java', lib: 'MongoDB driver 5.13 (mongo-java-server)', note: 'The real driver against mongo-java-server, an in-memory server for tests. It has no transactions and no explain.', src: `import com.mongodb.MongoWriteException;
import com.mongodb.client.*;
import com.mongodb.client.model.*;
import de.bwaldvogel.mongo.MongoServer;
import de.bwaldvogel.mongo.backend.memory.MemoryBackend;
import java.util.*;
import org.bson.Document;
import static com.mongodb.client.model.Filters.*;
import static com.mongodb.client.model.Updates.*;

public class Main {
  public static void main(String[] args) {
    var server = new MongoServer(new MemoryBackend());
    try (MongoClient client = MongoClients.create(server.bindAndGetConnectionString())) {        // one per application
      MongoCollection<Document> orders = client.getDatabase("shop").getCollection("orders");
      orders.insertMany(List.of(
          Document.parse("{_id: 1, city: 'Pune', status: 'PAID', lines: [{sku: 'tea', qty: 2}, {sku: 'pot', qty: 1}]}"),
          Document.parse("{_id: 2, city: 'Delhi', status: 'OPEN', lines: [{sku: 'tea', qty: 5}]}"),
          Document.parse("{_id: 3, city: 'Pune', status: 'OPEN', lines: [], note: 'gift'}")));

      System.out.println("filter as JSON: " + and(eq("city", "Pune"), ne("status", "PAID")).toBsonDocument().toJson());
      System.out.println("open in Pune:   " + orders.find(and(eq("city", "Pune"), ne("status", "PAID"))).first().toJson());

      // arrays: two conditions may be met by two different elements
      System.out.println("tea and qty 1:  " + orders.countDocuments(and(eq("lines.sku", "tea"), eq("lines.qty", 1))));
      System.out.println("one line both:  " + orders.countDocuments(elemMatch("lines", and(eq("sku", "tea"), eq("qty", 1)))));

      // update operators change fields on the server, atomically for one document
      var r = orders.updateOne(and(eq("_id", 2), eq("status", "OPEN")),
          combine(set("status", "PAID"), inc("version", 1), push("lines", new Document("sku", "cup").append("qty", 1))));
      System.out.println("first pay:      matched " + r.getMatchedCount());
      r = orders.updateOne(and(eq("_id", 2), eq("status", "OPEN")), set("status", "PAID"));
      System.out.println("second pay:     matched " + r.getMatchedCount());
      System.out.println("order 2:        " + orders.find(eq("_id", 2)).first().toJson());

      // upsert and unique index
      orders.updateOne(eq("_id", 9), set("city", "Goa"), new UpdateOptions().upsert(true));
      System.out.println("documents:      " + orders.countDocuments());
      var users = client.getDatabase("shop").getCollection("users");
      users.createIndex(Indexes.ascending("email"), new IndexOptions().unique(true));
      users.insertOne(new Document("email", "a@x.org"));
      try { users.insertOne(new Document("email", "a@x.org")); }
      catch (MongoWriteException e) { System.out.println("second insert:  code " + e.getError().getCode() + ", " + e.getError().getCategory()); }

      // no schema: the type is part of the value
      var mixed = client.getDatabase("shop").getCollection("mixed");
      mixed.insertMany(List.of(new Document("v", 5), new Document("v", "5")));
      System.out.println("v = 5 finds     " + mixed.countDocuments(eq("v", 5)) + " of 2");
    }
    server.shutdownNow();
  }
}`, out: `filter as JSON: {"$and": [{"city": "Pune"}, {"status": {"$ne": "PAID"}}]}
open in Pune:   {"_id": 3, "city": "Pune", "status": "OPEN", "lines": [], "note": "gift"}
tea and qty 1:  1
one line both:  0
first pay:      matched 1
second pay:     matched 0
order 2:        {"_id": 2, "city": "Delhi", "status": "PAID", "lines": [{"sku": "tea", "qty": 5}, {"sku": "cup", "qty": 1}], "version": 1}
documents:      4
second insert:  code 11000, DUPLICATE_KEY
v = 5 finds     1 of 2` },
  codes: [{ title: 'JAVA', name: 'MongoAggregation.java', lib: 'MongoDB driver 5.13 (mongo-java-server)', note: 'Records as documents, an aggregation pipeline, a join with $lookup and optimistic locking by hand.', src: `import com.mongodb.client.*;
import com.mongodb.client.model.*;
import de.bwaldvogel.mongo.MongoServer;
import de.bwaldvogel.mongo.backend.memory.MemoryBackend;
import java.util.*;
import org.bson.Document;
import org.bson.codecs.pojo.annotations.BsonId;
import static com.mongodb.client.model.Accumulators.sum;
import static com.mongodb.client.model.Aggregates.*;
import static com.mongodb.client.model.Filters.*;

public class Main {
  public record Line(String sku, int qty, int cents) { }
  public record Order(@BsonId int id, String customer, String status, List<Line> lines, int version) { }

  static boolean save(MongoCollection<Order> orders, Order o) {
    var next = new Order(o.id(), o.customer(), o.status(), o.lines(), o.version() + 1);
    return orders.replaceOne(and(eq("_id", o.id()), eq("version", o.version())), next).getMatchedCount() == 1;
  }

  public static void main(String[] args) {
    var server = new MongoServer(new MemoryBackend());
    try (var client = MongoClients.create(server.bindAndGetConnectionString())) {
      var db = client.getDatabase("shop");
      var orders = db.getCollection("orders", Order.class);                // records need no configuration
      orders.insertMany(List.of(
          new Order(1, "ana", "PAID", List.of(new Line("tea", 2, 450), new Line("pot", 1, 2000)), 0),
          new Order(2, "ben", "PAID", List.of(new Line("tea", 4, 450)), 0),
          new Order(3, "ana", "OPEN", List.of(new Line("cup", 6, 300)), 0)));
      System.out.println(orders.find(eq("_id", 2)).first());

      var raw = db.getCollection("orders");
      System.out.println("pieces per article, paid orders");
      raw.aggregate(List.of(
          match(eq("status", "PAID")),                                     // first filter: can use an index
          unwind("$lines"),                                                // one document per line
          group("$lines.sku", sum("pieces", "$lines.qty"), sum("orders", 1)),
          sort(Sorts.descending("pieces"))))
          .forEach(d -> System.out.println("  " + d.toJson()));

      db.getCollection("customers").insertMany(List.of(new Document("_id", "ana").append("city", "Pune"), new Document("_id", "ben").append("city", "Goa")));
      System.out.println("with the customer");
      raw.aggregate(List.of(
          match(eq("status", "OPEN")),
          lookup("customers", "customer", "_id", "c"),
          project(Projections.include("customer", "c"))))
          .forEach(d -> System.out.println("  " + d.toJson()));

      Order a = orders.find(eq("_id", 3)).first(), b = orders.find(eq("_id", 3)).first();
      System.out.println("first save " + save(orders, a) + ", second save " + save(orders, b));
    }
    server.shutdownNow();
  }
}`, out: `Order[id=2, customer=ben, status=PAID, lines=[Line[sku=tea, qty=4, cents=450]], version=0]
pieces per article, paid orders
  {"_id": "tea", "pieces": 6, "orders": 2}
  {"_id": "pot", "pieces": 1, "orders": 1}
with the customer
  {"_id": 3, "customer": "ana", "c": [{"_id": "ana", "city": "Pune"}]}
first save true, second save false` }, { title: 'JAVA', name: 'MiniPipeline.java', note: 'Plain Java: a pipeline is a list of functions from a list of documents to a list of documents. The order of the stages decides about the work.', noviz: true, src: `import java.util.*;
import java.util.function.*;
import java.util.stream.*;

public class Main {
  static int touched;
  interface Stage extends UnaryOperator<List<Map<String, Object>>> { }

  static Stage match(String field, Object value) {
    return docs -> docs.stream().peek(d -> touched++).filter(d -> value.equals(d.get(field))).toList();
  }
  static Stage unwind(String field) {
    return docs -> docs.stream().flatMap(d -> ((List<?>) d.get(field)).stream().map(x -> {
      touched++;
      Map<String, Object> copy = new TreeMap<>(d);
      copy.put(field, x);
      return copy;
    })).toList();
  }
  static Stage countBy(String field) {
    return docs -> docs.stream().peek(d -> touched++)
        .collect(Collectors.groupingBy(d -> d.get(field), TreeMap::new, Collectors.counting())).entrySet().stream()
        .map(e -> { Map<String, Object> d = new TreeMap<>(); d.put("_id", e.getKey()); d.put("n", e.getValue()); return d; }).toList();
  }
  static List<Map<String, Object>> aggregate(List<Map<String, Object>> docs, Stage... stages) {
    touched = 0;
    for (Stage s : stages) docs = s.apply(docs);
    return docs;
  }

  public static void main(String[] args) {
    List<Map<String, Object>> orders = new ArrayList<>();
    for (int i = 1; i <= 1000; i++)
      orders.add(new TreeMap<>(Map.of("_id", i, "status", i % 100 == 0 ? "OPEN" : "PAID", "skus", List.of("tea", i % 2 == 0 ? "pot" : "cup"))));
    var good = aggregate(orders, match("status", "OPEN"), unwind("skus"), countBy("skus"));
    System.out.println(good + "  documents touched " + touched);
    var bad = aggregate(orders, unwind("skus"), match("status", "OPEN"), countBy("skus"));
    System.out.println(bad + "  documents touched " + touched);
    System.out.println("same result: " + good.equals(bad));
  }
}`, out: `[{_id=pot, n=10}, {_id=tea, n=10}]  documents touched 1040
[{_id=pot, n=10}, {_id=tea, n=10}]  documents touched 4020
same result: true` }],
  quiz: [['Which orders does `lines.sku = tea and lines.qty = 1` find?', ['Those with a line “tea, 1”', 'Those in which any line has tea and any line has quantity 1', 'None, the syntax is wrong', 'Those with exactly one line'], 1, 'Different elements may fulfil the conditions; use elemMatch for the same one.'],
    ['`updateOne(_id = 2 and status = OPEN, set status PAID)` returns matched 0. What does it mean?', ['The server is down', 'It was changed twice', 'The order is no longer open (or does not exist)', 'The index is missing'], 2, 'The expected state in the filter prevents double execution.'],
    ['Where can `$match` use an index?', ['Everywhere', 'After `$group`', 'Only with `$lookup`', 'At the beginning of the pipeline'], 3, 'After other stages the documents are only intermediate results.']],
  cheat: ['One document = atomic, at most 16 MB.', 'Same array element: elemMatch.', 'updateOne with the expected state in the filter; check matchedCount.', 'Pipeline: $match first, $unwind = flatMap, $group = group by.', 'Index: Equality, Sort, Range.', 'No array without an upper limit.', 'Spring Data: save() replaces everything, no dirty checking.', 'w: majority is the default since 5.0.']
}),
'elasticsearch-java': lesson({
  min: 26,
  learn: ['Explain the inverted index', 'Know what an analyzer does, and why it must match on both sides', 'Read a BM25 score', 'Write bool queries with must and filter', 'Use aggregations and deep pagination correctly', 'Keep the search index in step with the database'],
  met: ['Part', 'Example', 'Watch out'],
  boxes: [['app', 'Application', 'code', 'Java client'], ['an', 'Analyzer', 'filter', 'text → terms'], ['ix', 'Inverted index', 'search', 'term → documents'], ['db', 'Database', 'db', 'source of truth']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'TERMS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“runing shoe” should find “Red Running Shoes”',
      p: ['A customer types `runing shoe`. The database has `Red Running Shoes`. `where name like \'%runing shoe%\'` finds nothing: wrong case, wrong form, a typing error, and because of the leading `%` no ordinary index helps, so each search reads the whole table. And even if it found something: which of 500 hits belongs at the top?',
        'A search engine answers precisely this: it breaks text into **terms**, keeps a list of documents for each term, and calculates how well each hit fits. Elasticsearch and OpenSearch are servers around the library **Lucene**. The first program uses Lucene directly, so everything essential runs here without a server; the third one rebuilds it in 40 lines and arrives at the same numbers.'],
      c: ['key', 'A search engine finds words, tolerates errors, and sorts by relevance.'], on: ['app', 'db'], f: [['app', 'db', 'bad', 'like %…%']], o: { mem: { c: ['runing shoe', 'Red Running Shoes'], hl: [] } }, note: 'where name like \'%runing shoe%\'   → full scan, 0 rows', m: ['LIKE', '%…%', 'full scan'], hub: [['sys', 'inverted-index']] },
    { tag: 'CONCEPT', n: 'Inverted index', h: 'The index at the end of a book',
      p: ['Normally a document leads to its words. Inverted, a **word leads to its documents**: `shoe → [0, 1, 3]`. The search for a word is a lookup in a sorted dictionary, and the search for two words is the intersection or union of two sorted lists. This stays fast with many millions of documents.',
        'For each entry Lucene also stores the frequency in the document and the positions; this is what makes phrases possible (“run directly followed by shoe”). The index consists of **segments** that are never changed. New documents form new segments, deleted ones are only marked, and in the background small segments are merged. An update is therefore deleting and adding again, which is why a search index is a poor place for a counter that changes every second.'],
      c: ['key', 'Term → sorted list of documents, with frequency and position.'], on: ['ix'], o: { mem: { c: ['run → [0, 1]', 'shoe → [0, 1, 3]', 'tea → [2]'], hl: [1] } }, note: 'fast[1] hill[1] polish[3] pot[2] red[0] road[1] run[0, 1] shoe[0, 1, 3] tea[2]', m: ['postings', 'shoe → 3 documents', 'segments do not change'] },
    { tag: 'CONCEPT', n: 'Analyzer', h: 'How text becomes terms',
      p: ['An analyzer is a small pipeline: a tokenizer splits, filters change. The `standard` analyzer makes `The Running Shoes for 2 runners!` into `the, running, shoes, for, 2, runners`: split and in lower case. The `english` one additionally removes filler words and reduces to the stem: `run, shoe, 2, runner`.',
        'Stemming follows rules and does not know meanings: `running` becomes `run`, `runners` becomes `runner`, which is another term. Every language needs its own analyzer. Synonyms (`tv, television`) and n-grams for “search as you type” are further filters. Try your texts with the `_analyze` endpoint; most questions of the kind “why is this not found?” are answered there.'],
      c: ['tip', 'Nothing found? First look at the terms, with _analyze.'], on: ['an'], f: [['app', 'an', 'good', 'text'], ['an', 'ix', 'good', 'terms']], o: { mem: { c: ['The Running Shoes', '→ running, shoes', '→ run, shoe'], hl: [2] } }, note: 'english  [run, shoe, 2, runner]', m: ['analyzer', 'Shoes → shoe', 'one per language'] },
    { tag: 'PROBLEM', n: 'Same on both sides', h: 'The term query that finds nothing',
      p: ['In the first program `term running` returns **zero** hits, although “running” is written in two documents. The index contains only `run`, and a term query looks for exactly the given characters without an analyzer. In Elasticsearch this is the classic mistake: `term` on a `text` field.',
        'The rule: `match` for `text` fields, since it sends the input through the same analyzer. `term` for `keyword` fields, which are stored unchanged: brand, status, id. If you need both, define both, like `name` with the subfield `name.raw` in the second program: search in `name`, sort and group by `name.raw`. The mapping cannot be changed for existing fields; you need a new index.'],
      c: ['warn', 'text → match. keyword → term. Mixed up, the result is empty and there is no error.'], bad: ['app'], on: ['ix'], f: [['app', 'ix', 'bad', 'term: running']], o: { mem: { c: ['index: run', 'looked for: running', '0 hits'], hl: [2] } }, note: '.properties("name", p -> p.text(t -> t.analyzer("english").fields("raw", f -> f.keyword(k -> k))))', m: ['term / match', 'running ≠ run', 'mapping is fixed'],
      table: [['', 'text', 'keyword'], ['Stored as', 'terms from the analyzer', 'the whole value'], ['Search', 'match, match_phrase', 'term, terms, prefix'], ['Sorting, grouping', 'no', 'yes'], ['Example', 'title, description', 'brand, status, sku']] },
    { tag: 'THEORY', n: 'BM25', h: 'Three questions make the score',
      p: ['How relevant is a document for a term? **How rare** is the term (idf): `shoe` in three of four documents says little, `polish` in one says a lot. **How often** does it occur in the document (tf), but with saturation: the tenth occurrence hardly counts any more. **How long** is the document: a hit in a title with three words weighs more than in a text with a thousand.',
        'For the search `run` the long text wins with 0.361 against 0.335, since the word occurs twice there. The third program calculates the formula with `k1 = 1.2` and `b = 0.75` and arrives at exactly Lucene’s values. A score is only comparable **within one search**; “only hits above 5” is therefore not a good idea. `explain=true` shows the calculation for each hit.'],
      c: ['key', 'BM25 = rare term × frequency with saturation ÷ length.'], on: ['ix'], o: { mem: { c: ['idf: how rare?', 'tf: how often?', 'length: how much text?'], hl: [] } }, note: 'idf * tf / (tf + 1.2 * (1 - 0.75 + 0.75 * length / average))', m: ['BM25', '0.361 and 0.335', 'not across searches'] },
    { tag: 'CONCEPT', n: 'Phrase, fuzzy', h: 'Word order and typing errors',
      p: ['`match` with several words finds documents with *any* of them; `operator: and` or `minimum_should_match` is stricter. `match_phrase` requires the words next to each other in this order, using the positions. In the program both running shoes match, with a higher score than for a single word.',
        '`fuzziness: AUTO` permits typing errors by edit distance: none up to two characters, one for three to five, two above that. `sheo` finds `shoe`, since swapping two neighbours counts as one step. Fuzzy hits receive a lower score. The price is more terms to check; so do not use it on each field, and not for part numbers. For suggestions while typing there is the type `search_as_you_type`.'],
      c: ['tip', 'fuzziness AUTO for words typed by people, never for ids.'], on: ['app', 'ix'], f: [['app', 'ix', 'good', 'sheo ~ shoe']], o: { mem: { c: ['sheo', '~1', 'shoe → 0, 1, 3'], hl: [2] } }, note: 'm.match(t -> t.field("name").query(text).fuzziness("AUTO"))', m: ['fuzzy', 'sheo → shoe', 'more expensive'] },
    { tag: 'SOLUTION', n: 'bool query', h: 'must counts, filter only decides',
      p: ['The query that you write in practice is a `bool` with four parts: `must` (must match, counts for the score), `should` (may match, raises the score), `filter` (must match, **without** a score) and `must_not`. The search text belongs into `must`, brand and price into `filter`.',
        'The separation is not cosmetics: filters are yes/no questions whose result Elasticsearch can cache as a bit set and reuse, and they do not distort the relevance. With the Java client you write it with lambdas, and the program prints the JSON that would be sent. For business wishes such as “available products further up” use `should` with a boost or `function_score`, and measure with real searches whether it gets better.'],
      c: ['key', 'Text in must, conditions in filter.'], on: ['app', 'ix'], f: [['app', 'ix', 'good', 'bool']], o: { mem: { c: ['must: running shoes', 'filter: brand = acme', 'filter: price ≤ 100'], hl: [0] } }, note: '{"bool":{"filter":[{"term":{"brand":…}},{"range":{"price":{"lte":100.0}}}],"must":[{"match":{"name":…}}]}}', m: ['bool', 'must + filter', 'conditions not in must'] },
    { tag: 'CONCEPT', n: 'Java client', h: 'Typed requests, answers as records',
      p: ['The current client is `co.elastic.clients:elasticsearch-java`; the old `RestHighLevelClient` is deprecated and gone from version 8 on. `client.search(request, Product.class)` returns `response.hits().hits()`, each with `source()` as your record, `score()` and `highlight()`. One client per application, it is thread-safe. For OpenSearch there is a separate, very similar client.',
        'Insert many documents with `_bulk`, never individually; the `BulkIngester` collects by number, size and time. **Look at the response**: a bulk answers with 200 even if individual documents failed, so check `response.errors()`. Spring Data Elasticsearch offers repositories and `ElasticsearchOperations` on top of it. For complex searches many teams prefer the client directly, since the JSON of the documentation can be transferred one to one.'],
      c: ['warn', 'Bulk: HTTP 200 does not mean that all documents were accepted. Check errors().'], on: ['app', 'ix'], f: [['app', 'ix', 'good', 'POST _search']], o: { mem: { c: ['hits[0].source() → Product', 'hits[0].score()'], hl: [0] } }, note: 'client.search(request, Product.class).hits().hits()', m: ['_search, _bulk', 'Product.class', 'errors()'] },
    { tag: 'CONCEPT', n: 'Aggregations', h: 'The facets at the edge of the page',
      p: ['“Acme (42), Bolt (17)” next to the results is a `terms` aggregation, calculated together with the search in one request. There are metrics (`avg`, `sum`, `percentiles`), buckets (`terms`, `date_histogram`, `range`), and both can be nested: the average price per brand per month. They run on column-wise stored values (doc values), so on `keyword`, numbers and dates, not on `text`.',
        'Two peculiarities. `terms` is **approximate** with several shards: each supplies its best, and a value that is just below everywhere can be missing; `shard_size` improves it. `cardinality` (number of different values) also estimates. For facets this is fine, for an invoice not. If a selected facet should not narrow down its own list, set that filter as `post_filter`.'],
      c: ['key', 'Search and counts in one request; terms and cardinality are estimates.'], on: ['ix'], o: { mem: { c: ['acme 42', 'bolt 17', '≤ 50 €: 31'], hl: [] } }, note: '.aggregations("brands", a -> a.terms(t -> t.field("brand").size(5)))', m: ['aggs', 'terms on keyword', 'approximate'] },
    { tag: 'PROBLEM', n: 'Page 1,000', h: 'Deep pagination costs on every shard',
      p: ['`from = 9990, size = 10` means: **each** shard must supply its best 10,000 hits, and the coordinating node sorts all of them to throw away nearly everything. Therefore Elasticsearch refuses beyond 10,000 (`max_result_window`). Raising the limit moves the problem, but does not solve it.',
        '`search_after` continues after the last sort value, exactly like keyset pagination in SQL: sort by price **and** a unique field, and pass both values on. The second program prints such a request. For a stable view over many pages, open a point in time (PIT). To export everything, use `search_after` with a PIT or the database. And ask yourself whether anyone looks at page 1,000; better filters are the better answer.'],
      c: ['warn', 'from + size only for the first pages. After that search_after with a unique second sort field.'], bad: ['ix'], on: ['app'], f: [['app', 'ix', 'bad', 'from = 9990']], o: { mem: { c: ['shard 1: 10,000', 'shard 2: 10,000', 'result: 10'], hl: [2] } }, note: '"search_after":[49.9,"sku-77"]', m: ['search_after', 'price + sku', 'limit 10,000'] },
    { tag: 'CONCEPT', n: 'Shards, refresh', h: 'Why a new document is not found at once',
      p: ['An index consists of primary **shards**, each a complete Lucene index, plus replicas. A search asks one copy of each shard and merges. The number of primary shards is fixed upon creation; 10 to 50 GB per shard is a usual size, and hundreds of tiny shards are a common mistake.',
        'New documents first go into a buffer and a log and become searchable only with a **refresh**, by default every second. So saving and immediately searching finds nothing: “near real time”. In tests use `refresh=true` or `wait_for`, in production tolerate the second or show the user the element just stored. A `get` by id, however, always supplies the newest version. During mass imports the refresh interval is raised.'],
      c: ['key', 'Searchable after the refresh (1 s), readable by id at once.'], on: ['ix'], o: { mem: { c: ['buffer', 'refresh (1 s)', 'segment: searchable'], hl: [1] } }, note: 'index(i -> i.index("products").id(id).document(p).refresh(Refresh.WaitFor))', m: ['refresh', '1 second', 'not in every request'] },
    { tag: 'CASE', n: 'In step', h: 'The database knows, the index follows',
      p: ['`repository.save(product); search.index(product);` looks harmless. If the second call fails, or the transaction rolls back after it, both sides differ, and nobody notices. This is the **dual write** problem; no order of the two lines solves it.',
        'Reliable: write an event into an **outbox** table in the same transaction, and a worker transfers it into the index and repeats on errors. Or read the database log with Debezium (change data capture). Both deliver at least once, so index with the database id as the document id, and with a version (`version_type=external`), so that an old event does not overwrite a newer state. Never use the index as the only location: you must be able to rebuild it.'],
      c: ['warn', 'Two stores in one method without a common transaction will diverge.'], on: ['db', 'app', 'ix'], f: [['db', 'app', 'good', 'outbox'], ['app', 'ix', 'good', 'index by id']], o: { mem: { c: ['transaction: product + outbox', 'worker → index', 'retry until ok'], hl: [0] } }, note: 'insert into outbox(aggregate_id, type, payload) …   // same transaction', m: ['outbox, CDC', 'id = database id', 'dual write'] },
    { tag: 'SOLUTION', n: 'Alias', h: 'A new mapping without downtime',
      p: ['The analyzer is to change, but existing fields cannot be altered. So the application never talks to `products_v1`, but to the **alias** `products`. Create `products_v2` with the new mapping, fill it from the database or with `_reindex`, transfer the changes made in the meantime, then switch the alias in one atomic step. If something is wrong, switch it back.',
        'Set `dynamic: strict` or `false` in the mapping. By default Elasticsearch guesses the type of each new field from its first value: a text that looks like a date becomes a date field, and the next text is refused. Objects with arbitrary keys create thousands of fields (mapping explosion, limit 1,000).'],
      c: ['tip', 'From the first day: version in the index name, alias in the application.'], on: ['app', 'ix'], f: [['app', 'ix', 'good', 'alias products']], o: { mem: { c: ['products → products_v1', 'products_v2 is filled', 'products → products_v2'], hl: [2] } }, note: 'POST _aliases {"actions":[{"remove":…},{"add":…}]}', m: ['alias', 'v1 → v2', 'dynamic: strict'] },
    { tag: 'INTERVIEW', n: 'In the interview', h: '“Why not simply PostgreSQL?”',
      p: ['A good answer begins with yes: PostgreSQL has full-text search (`tsvector`, GIN index) and `pg_trgm` for similarity. For a few hundred thousand rows and an internal search that is enough, without a second system and without synchronisation. A search engine is worthwhile when relevance, typing errors, facets, several languages or very many documents are the core of the product, or for logs.',
        'Follow-ups: “How does the inverted index work?”, “`match` or `term`?”, “Why is my new document missing?” (refresh), “How do you keep it in step?” (outbox). A current topic is **hybrid search**: BM25 for exact words plus vectors for meaning, combined with reciprocal rank fusion. On licences: OpenSearch split off in 2021; Elasticsearch has also been available under the AGPL since 2024.'],
      c: ['tip', 'First “is PostgreSQL enough?”, then the reasons why not.'], on: ['app', 'ix', 'db'], o: { mem: { c: ['relevance', 'typing errors', 'facets', 'volume'], hl: [] } }, note: 'to_tsvector(\'english\', name) @@ websearch_to_tsquery(\'running shoes\')', m: ['—', '—', '—'],
      table: [['Question', 'Answer'], ['Data structure?', 'inverted index in immutable segments'], ['term on text finds nothing?', 'the term was analysed, the input was not'], ['must or filter?', 'score or only yes/no'], ['New document missing?', 'refresh, 1 second'], ['Deep pages?', 'search_after'], ['Primary database?', 'no: a rebuildable copy']] },
    { tag: 'RECAP', n: 'Rules', h: 'Search on one page',
      p: ['Text is broken into terms, and the same analyzer must work when indexing and when searching. BM25 weighs rarity, frequency and length. Text goes into `must`, conditions into `filter`, counts into aggregations. The index is a copy which follows the database by means of an outbox and can be rebuilt behind an alias.',
        'The last lesson of the module looks at stores built for a volume of writes that one machine cannot take. There you have only one weapon, the partition key.'],
      c: ['key', 'Same analyzer on both sides, filter for conditions, alias in front of the index.'], on: ['app', 'an', 'ix', 'db'], o: { mem: { c: ['analyze', 'match', 'filter', 'alias'], hl: [] } }, note: 'next: Cassandra and DynamoDB', m: ['—', '—', '—'],
      table: [['Task', 'Means'], ['Search box', 'match with fuzziness on text'], ['Brand, status', 'term on keyword in filter'], ['Facets', 'terms aggregation'], ['Next page', 'search_after'], ['Many documents', '_bulk, check errors()'], ['In step with the database', 'outbox or CDC'], ['New mapping', 'new index + alias']] },
  ],
  code: { title: 'JAVA', name: 'LuceneSearch.java', lib: 'Lucene 10.6', note: 'Lucene is the library inside Elasticsearch and OpenSearch: analyzer, inverted index and BM25 run here without a server.', src: `import java.util.*;
import org.apache.lucene.analysis.*;
import org.apache.lucene.analysis.en.EnglishAnalyzer;
import org.apache.lucene.analysis.standard.StandardAnalyzer;
import org.apache.lucene.analysis.tokenattributes.CharTermAttribute;
import org.apache.lucene.document.*;
import org.apache.lucene.index.*;
import org.apache.lucene.search.*;
import org.apache.lucene.store.ByteBuffersDirectory;

public class Main {
  static List<String> tokens(Analyzer analyzer, String text) throws Exception {
    var out = new ArrayList<String>();
    try (TokenStream ts = analyzer.tokenStream("name", text)) {
      var term = ts.addAttribute(CharTermAttribute.class);
      ts.reset();
      while (ts.incrementToken()) out.add(term.toString());
      ts.end();
    }
    return out;
  }

  public static void main(String[] args) throws Exception {
    String text = "The Running Shoes for 2 runners!";
    System.out.println("standard " + tokens(new StandardAnalyzer(), text));
    System.out.println("english  " + tokens(new EnglishAnalyzer(), text));

    var dir = new ByteBuffersDirectory();
    try (var writer = new IndexWriter(dir, new IndexWriterConfig(new EnglishAnalyzer()))) {
      for (String name : List.of("red running shoes", "running shoes for running fast on roads and hills", "blue tea pot", "shoe polish")) {
        var doc = new Document();
        doc.add(new TextField("name", name, Field.Store.YES));
        writer.addDocument(doc);
      }
    }
    try (var reader = DirectoryReader.open(dir)) {
      System.out.print("index   ");
      var terms = MultiTerms.getTerms(reader, "name").iterator();
      while (terms.next() != null) {
        var ids = new ArrayList<Integer>();
        var postings = terms.postings(null);
        while (postings.nextDoc() != DocIdSetIterator.NO_MORE_DOCS) ids.add(postings.docID());
        System.out.print(" " + terms.term().utf8ToString() + ids);
      }
      System.out.println();

      var searcher = new IndexSearcher(reader);
      Map<String, Query> queries = new LinkedHashMap<>();
      queries.put("term run", new TermQuery(new Term("name", "run")));
      queries.put("term running", new TermQuery(new Term("name", "running")));
      queries.put("fuzzy sheo", new FuzzyQuery(new Term("name", "sheo"), 2));
      queries.put("phrase run shoe", new PhraseQuery("name", "run", "shoe"));
      for (var q : queries.entrySet()) {
        System.out.println(q.getKey());
        for (ScoreDoc hit : searcher.search(q.getValue(), 10).scoreDocs)
          System.out.printf(Locale.ROOT, "  %.3f %s%n", hit.score, searcher.storedFields().document(hit.doc).get("name"));
      }
    }
  }
}`, out: `standard [the, running, shoes, for, 2, runners]
english  [run, shoe, 2, runner]
index    blue[2] fast[1] hill[1] polish[3] pot[2] red[0] road[1] run[0, 1] shoe[0, 1, 3] tea[2]
term run
  0.361 running shoes for running fast on roads and hills
  0.335 red running shoes
term running
fuzzy sheo
  0.147 shoe polish
  0.129 red running shoes
  0.094 running shoes for running fast on roads and hills
phrase run shoe
  0.507 red running shoes
  0.369 running shoes for running fast on roads and hills` },
  codes: [{ title: 'JAVA', name: 'SearchRequests.java', lib: 'Elasticsearch Java client 9.6', note: 'The client builds typed requests. Here they are only printed as the JSON that would be sent; no server was asked.', src: `import co.elastic.clients.elasticsearch._types.SortOrder;
import co.elastic.clients.elasticsearch.core.*;
import co.elastic.clients.elasticsearch.indices.CreateIndexRequest;
import java.util.*;

public class Main {
  record Product(String name, String brand, double price) { }

  static SearchRequest search(String text, String brand, double max) {
    return SearchRequest.of(s -> s.index("products")
        .query(q -> q.bool(b -> b
            .must(m -> m.match(t -> t.field("name").query(text).fuzziness("AUTO")))                // counts for the score
            .filter(f -> f.term(t -> t.field("brand").value(brand)))                              // yes or no, cacheable
            .filter(f -> f.range(r -> r.number(n -> n.field("price").lte(max))))))
        .aggregations("brands", a -> a.terms(t -> t.field("brand").size(5)))
        .size(10));
  }

  public static void main(String[] args) {
    System.out.println(CreateIndexRequest.of(c -> c.index("products_v1")
        .mappings(m -> m
            .properties("name", p -> p.text(t -> t.analyzer("english").fields("raw", f -> f.keyword(k -> k))))
            .properties("brand", p -> p.keyword(k -> k))
            .properties("price", p -> p.double_(d -> d)))));
    System.out.println(search("running shoes", "acme", 100));
    System.out.println(SearchRequest.of(s -> s.index("products").size(10)
        .sort(o -> o.field(f -> f.field("price").order(SortOrder.Asc)))
        .sort(o -> o.field(f -> f.field("sku").order(SortOrder.Asc)))
        .searchAfter(a -> a.doubleValue(49.9)).searchAfter(a -> a.stringValue("sku-77"))));
  }
}`, out: `CreateIndexRequest: PUT /products_v1 {"mappings":{"properties":{"price":{"type":"double"},"name":{"type":"text","fields":{"raw":{"type":"keyword"}},"analyzer":"english"},"brand":{"type":"keyword"}}}}
SearchRequest: POST /products/_search?typed_keys=true {"aggregations":{"brands":{"terms":{"field":"brand","size":5}}},"query":{"bool":{"filter":[{"term":{"brand":{"value":"acme"}}},{"range":{"price":{"lte":100.0}}}],"must":[{"match":{"name":{"fuzziness":"AUTO","query":"running shoes"}}}]}},"size":10}
SearchRequest: POST /products/_search?typed_keys=true {"search_after":[49.9,"sku-77"],"size":10,"sort":[{"price":{"order":"asc"}},{"sku":{"order":"asc"}}]}` }, { title: 'JAVA', name: 'MiniSearch.java', note: 'Plain Java: analyzer, inverted index with frequencies, and BM25 with the default values k1 = 1.2 and b = 0.75.', src: `import java.util.*;
import java.util.stream.*;

class MiniSearch {
  static final Set<String> STOP = Set.of("the", "for", "on", "and", "a");
  private final Map<String, Map<Integer, Integer>> index = new TreeMap<>();     // term → (document → frequency)
  private final List<String> docs = new ArrayList<>();
  private final List<Integer> lengths = new ArrayList<>();

  static List<String> analyze(String text) {
    return Arrays.stream(text.toLowerCase(Locale.ROOT).split("[^a-z0-9]+"))
        .filter(w -> !w.isEmpty() && !STOP.contains(w))
        .map(w -> w.endsWith("ning") ? w.substring(0, w.length() - 4) : w.endsWith("s") ? w.substring(0, w.length() - 1) : w).toList();
  }
  void add(String text) {
    int id = docs.size();
    List<String> terms = analyze(text);
    docs.add(text);
    lengths.add(terms.size());
    for (String t : terms) index.computeIfAbsent(t, k -> new TreeMap<>()).merge(id, 1, Integer::sum);
  }
  Map<String, Double> search(String query) {
    double avg = lengths.stream().mapToInt(i -> i).average().orElse(0);
    Map<Integer, Double> scores = new HashMap<>();
    for (String term : analyze(query)) {
      var postings = index.getOrDefault(term, Map.of());
      double n = postings.size(), idf = Math.log(1 + (docs.size() - n + 0.5) / (n + 0.5));
      postings.forEach((id, tf) -> scores.merge(id, idf * tf / (tf + 1.2 * (1 - 0.75 + 0.75 * lengths.get(id) / avg)), Double::sum));
    }
    return scores.entrySet().stream().sorted(Map.Entry.<Integer, Double>comparingByValue().reversed())
        .collect(Collectors.toMap(e -> docs.get(e.getKey()), Map.Entry::getValue, (a, b) -> a, LinkedHashMap::new));
  }
  Map<String, Map<Integer, Integer>> index() { return index; }
}

public class Main {
  public static void main(String[] args) {
    var s = new MiniSearch();
    for (String d : List.of("red running shoes", "running shoes for running fast on roads and hills", "blue tea pot", "shoe polish")) s.add(d);
    System.out.println(s.index());
    for (String q : List.of("run", "Running SHOES", "polish shoes", "boots")) {
      System.out.println(q);
      s.search(q).forEach((d, score) -> System.out.printf(Locale.ROOT, "  %.3f %s%n", score, d));
    }
  }
}`, out: `{blue={2=1}, fast={1=1}, hill={1=1}, polish={3=1}, pot={2=1}, red={0=1}, road={1=1}, run={0=1, 1=2}, shoe={0=1, 1=1, 3=1}, tea={2=1}}
run
  0.361 running shoes for running fast on roads and hills
  0.335 red running shoes
Running SHOES
  0.507 red running shoes
  0.486 running shoes for running fast on roads and hills
  0.197 shoe polish
polish shoes
  0.860 shoe polish
  0.172 red running shoes
  0.125 running shoes for running fast on roads and hills
boots` }],
  quiz: [['A `text` field with the english analyzer contains “Running Shoes”. What does a `term` query for `Running` find?', ['The document', 'Nothing', 'An error', 'All documents'], 1, 'The index contains run and shoe; term does not analyse the input.'],
    ['Where does the condition `brand = acme` belong?', ['In `must`', 'In `should`', 'In `filter`', 'In the analyzer'], 2, 'It is only yes or no, should not influence the score, and can be cached.'],
    ['How do you keep the index reliably in step with the database?', ['Write both one after the other', 'Write the index first', 'With a longer timeout', 'With an outbox in the same transaction'], 3, 'Two independent writes diverge upon the first error.']],
  cheat: ['Inverted index: term → documents (frequency, position).', 'Same analyzer for index and search. text → match, keyword → term.', 'BM25: rare, frequent (saturated), short text.', 'bool: must scores, filter only decides.', 'New documents are searchable after the refresh (1 s).', 'Deep pages: search_after, not from.', 'Bulk: check errors().', 'Outbox/CDC for sync, alias for a new mapping.']
}),
'cassandra-dynamodb': lesson({
  min: 27,
  learn: ['Explain partition key and clustering key', 'Design tables from the queries', 'Recognise and split hot partitions', 'Choose consistency levels', 'Understand upserts, tombstones and last write wins', 'Compare the Java drivers of Cassandra and DynamoDB'],
  met: ['Decision', 'Rule', 'Otherwise'],
  boxes: [['app', 'Application', 'code', 'driver'], ['n1', 'Node 1', 'server', 'tokens'], ['n2', 'Node 2', 'server', 'tokens'], ['n3', 'Node 3', 'server', 'tokens']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'PARTITIONS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'A chat with a billion messages a day',
      p: ['A billion messages a day are 12,000 per second on average, and several times that in the evening. A single relational server gets into difficulties: every insert maintains indexes, the table grows by terabytes, and a failure stops everything. At the same time the application asks practically only one question: *the last 50 messages of this room*.',
        'For exactly this there are Cassandra and DynamoDB. They distribute rows over many machines by a key, and each machine only has to know its part. Twice as many machines, twice the writes. The price: you may only ask questions that begin with this key. The first two programs rebuild the core in plain Java; the driver tabs need a real cluster and were only compiled.'],
      c: ['key', 'Very many writes, few known questions: that is the field of these stores.'], on: ['app', 'n1', 'n2', 'n3'], f: [['app', 'n1', 'good', 'room 7'], ['app', 'n3', 'good', 'room 8']], o: { mem: { c: ['12,000 writes/s', '1 question'], hl: [] } }, note: 'select … from messages where room = ? limit 50', m: ['access pattern', 'known in advance', 'relational'] },
    { tag: 'CONCEPT', n: 'Two keys', h: 'Partition key: where? Clustering key: in what order?',
      p: ['`primary key ((room), sent_at)` consists of two parts. The **partition key** in the inner brackets is hashed, and the result determines the machine. All rows with the same value lie together. The **clustering key** sorts them within the partition. In Java: `Map<Room, TreeMap<Time, Message>>`, which is how the first program does it.',
        'The latest three messages of `room7` cost three rows read, regardless of whether there are a hundred rooms or a hundred million. A range on the clustering key is likewise cheap, since the rows lie next to each other. In DynamoDB the same things are called *partition key* and *sort key*. The primary key also ensures uniqueness: two messages in the same millisecond would overwrite each other, therefore a `timeuuid` is added.'],
      c: ['key', 'Partition key = the machine. Clustering key = the order inside.'], on: ['n1'], f: [['app', 'n1', 'good', 'hash(room7)']], o: { mem: { c: ['room7 │ 12:59 │ 12:58 │ 12:57 │ …'], hl: [0] } }, note: '[12:59 text 59, 12:58 text 58, 12:57 text 57]  rows read 3', m: ['primary key', '((where), order)', 'overwritten rows'] },
    { tag: 'PROBLEM', n: 'Wrong question', h: 'ALLOW FILTERING reads everything',
      p: ['“All messages with this text” has no partition key. In the program the search touches **5,000** rows for 100 hits, that is every row on every machine. Cassandra refuses such a query with an error and suggests `ALLOW FILTERING`. That is not a solution but a signature: “I know that this reads the whole table.”',
        'In DynamoDB the counterpart is `Scan`, and there you pay for each item read, even if a filter removes it afterwards: a `FilterExpression` reduces the answer, not the bill. Secondary indexes help in some cases: in Cassandra 5 the storage-attached indexes (SAI), best together with the partition key, and in DynamoDB the global secondary index. For real searching a search engine is responsible.'],
      c: ['warn', 'ALLOW FILTERING and Scan are for exports, not for requests.'], bad: ['n1', 'n2', 'n3'], f: [['app', 'n1', 'bad', 'all'], ['app', 'n2', 'bad', 'all'], ['app', 'n3', 'bad', 'all']], o: { mem: { c: ['found 100', 'rows read 5000'], hl: [1] } }, note: 'ALLOW FILTERING found 100  rows read 5000', m: ['query', 'begins with the partition key', 'full scan'] },
    { tag: 'SOLUTION', n: 'Query first', h: 'One table per question',
      p: ['The design runs backwards. Write down the questions: (1) latest messages of a room, (2) rooms of a user, (3) messages in which a user was mentioned. Each question gets a table whose partition key is what stands behind the `=`, and whose clustering key provides the order. So a message with a mention is stored **twice**.',
        'That feels wrong to anyone who has learned normal forms, but here it is intended: storage is cheap, and a join over machines is expensive. The application keeps the copies equal. A `LOGGED BATCH` in Cassandra guarantees that eventually all statements are executed, though not isolation, and it costs time; it is not a means of loading data faster. A new question later means a new table and filling it with all old data.'],
      c: ['key', 'What stands behind the = becomes the partition key.'], on: ['app', 'n1', 'n2'], f: [['app', 'n1', 'good', 'by room'], ['app', 'n2', 'good', 'by mention']], o: { mem: { c: ['messages_by_room', 'rooms_by_user', 'mentions_by_user'], hl: [] } }, note: 'primary key ((user), sent_at, message_id)', m: ['table', 'one per question', 'no joins'] },
    { tag: 'THEORY', n: 'The ring', h: 'Which machine has the key?',
      p: ['The hash of the partition key is a number, the *token*. Imagine all tokens on a ring; each node owns many small sections. The key belongs to the next node on the ring, and the following two receive the copies. The driver knows the ring and sends a request directly to the right node (token aware).',
        'Why not simply `hash % n`? With a fifth node almost every key would change its place: in the second program 80 %. On the ring only **20 %** move, the share that the new node takes over anyway. Many virtual sections per node ensure an even distribution: the busiest one has 27 % instead of the ideal 25 %. DynamoDB works in a similar way, but hides the machines completely.'],
      c: ['key', 'Consistent hashing: a new node takes over only its share.'], on: ['n1', 'n2', 'n3'], o: { mem: { c: ['ring: 20 % move', 'hash % n: 80 % move'], hl: [0] } }, note: 'fifth node: ring moves 20 % of the keys, hash % n moves 80 %', m: ['placement', 'token on the ring', 'hash % n'], hub: [['sys', 'consistent-hashing']] },
    { tag: 'PROBLEM', n: 'Hot partition', h: 'Partition key = today',
      p: ['Someone chooses the date as the partition key, since reports go by day. The second program sends 100,000 requests: **one** node receives 100 %, the other three do nothing. More machines do not help, because one partition always lies on one node (and its copies). The same happens with a celebrity, a very large customer or a status with three values.',
        'DynamoDB limits one partition to 1,000 write units and 3,000 read units per second; above that you receive throttling errors, even if the table as a whole has plenty of capacity. Adaptive capacity helps with moderate imbalance. A good partition key has many different values that are asked about equally often: customer id, device id, room.'],
      c: ['warn', 'Few values or one famous value: the cluster shrinks to one machine.'], bad: ['n2'], dim: ['n1', 'n3'], f: [['app', 'n2', 'bad', '100 %']], o: { mem: { c: ['node 1: 0', 'node 2: 100,000', 'node 3: 0'], hl: [1] } }, note: 'key = today           1 nodes busy, the busiest has 100 %', m: ['partition key', 'many, evenly used values', 'throttling'] },
    { tag: 'SOLUTION', n: 'Splitting', h: 'A bucket or a suffix in the key',
      p: ['Two tools. If a partition grows **too large** over time, add a period: `((room, day), sent_at)`. For the latest messages you ask today’s partition first and then go back. As a guideline in Cassandra: below 100 MB and 100,000 rows per partition. In DynamoDB there is no limit without an LSI, only for the individual item, 400 KB.',
        'If a partition is **too busy**, add a suffix: `2026-12-22#0` to `#63`, chosen at random or by hash. In the program the busiest node then has 28 %. The price is on the reading side: 64 requests in parallel, merged by the application. So use as few suffixes as necessary, and only for keys that need it. A cache in front helps against popular reads, not against writes.'],
      c: ['tip', 'Too large → period in the key. Too busy → suffix in the key.'], on: ['n1', 'n2', 'n3'], f: [['app', 'n1', 'good', '#0'], ['app', 'n2', 'good', '#1'], ['app', 'n3', 'good', '#2']], o: { mem: { c: ['today#0', 'today#1', '…', 'today#63'], hl: [] } }, note: 'key = today + 0..63   4 nodes busy, the busiest has 28 %', m: ['bucket', '((room, day), time)', 'n reads instead of 1'], hub: [['sys', 'partitioning-strategies']] },
    { tag: 'CONCEPT', n: 'Upsert', h: 'INSERT and UPDATE are the same',
      p: ['Cassandra does not read before writing. `INSERT` on an existing key overwrites, `UPDATE` on a missing key creates. That makes writing quick: into a log on disk and a table in memory (memtable), later sorted into files (SSTables), which are merged in the background. No duplicate error warns you.',
        'For each column the greater timestamp counts. In the program the value with time 3 arrives after the one with time 5 and is ignored. If you need “only if it does not exist”, use a lightweight transaction: `INSERT … IF NOT EXISTS`. It uses Paxos among the replicas and takes several round trips, so only where necessary, such as a user name. In DynamoDB the same is called `attribute_not_exists(PK)` and is cheap, since each partition has a leader.'],
      c: ['warn', 'No error on a duplicate key: the old row is simply replaced.'], on: ['app', 'n1'], f: [['app', 'n1', 'good', 'time 5'], ['app', 'n1', 'bad', 'time 3']], o: { mem: { c: ['edited (5) ✓', 'late, but older (3) ✗'], hl: [0] } }, note: 'insert into users (name, …) values (?, …) if not exists', m: ['write', 'last write wins', 'silent overwriting'] },
    { tag: 'PROBLEM', n: 'Tombstones', h: 'Deleting writes, and reading gets slower',
      p: ['Files are never changed, so a delete writes a marker, the **tombstone**. It must remain for a while (`gc_grace_seconds`, ten days by default), so that a replica which was offline does not bring the deleted row back to life. Until then every read has to step over it.',
        'The program deletes 40 messages and then asks for the latest: **41 rows read for one hit**. With a queue in Cassandra (insert at the back, delete at the front) this becomes thousands, and above 100,000 tombstones a query is aborted. So no queues in Cassandra. For data that expire together: TTL plus a period in the partition key plus `TimeWindowCompactionStrategy`; then whole files disappear at once. Writing `null` also creates a tombstone.'],
      c: ['warn', 'Queue pattern + Cassandra = tombstones. Use a broker for it.'], bad: ['n1'], f: [['app', 'n1', 'bad', '41 rows for 1']], o: { mem: { c: ['✝ 12:59', '✝ 12:58', '…', '12:19 ✓'], hl: [3] } }, note: '[12:19 text 19]  rows read 41 because of tombstones', m: ['delete', 'marker for 10 days', 'slow reads'] },
    { tag: 'THEORY', n: 'Consistency level', h: 'How many must answer, per request',
      p: ['With three copies you choose for each statement: `ONE`, `QUORUM` (two of three), `ALL`. If both writing and reading use `QUORUM`, the sets overlap, and a read sees the last confirmed write. `LOCAL_QUORUM` counts only the own data centre and is the usual choice with several regions. `ONE` is fast and may be old.',
        'DynamoDB reads *eventually consistent* by default and with `consistentRead(true)` strongly consistent, at double the price; global secondary indexes are always only eventually consistent. If a node was briefly offline, Cassandra catches up with stored hints and regular `repair`. Whoever never runs a repair within `gc_grace_seconds` may see deleted data reappear.'],
      c: ['key', 'LOCAL_QUORUM for both is the sound default.'], on: ['n1', 'n2'], dim: ['n3'], f: [['app', 'n1', 'good', 'ack'], ['app', 'n2', 'good', 'ack']], o: { mem: { c: ['write: 2 of 3', 'read: 2 of 3', 'overlap ≥ 1'], hl: [2] } }, note: '.setConsistencyLevel(DefaultConsistencyLevel.LOCAL_QUORUM)', m: ['level', 'LOCAL_QUORUM', 'old values with ONE'], hub: [['sys', 'leaderless-quorums']] },
    { tag: 'CONCEPT', n: 'The Java driver', h: 'One session, prepared statements',
      p: ['`CqlSession` is expensive and thread-safe: one per application. `prepare` runs once at the start, `bind` per call; a prepared statement also tells the driver the partition key, so that it can go directly to the right node. The result is loaded page by page (5,000 rows) while you iterate, so a loop over a huge result sends further requests unnoticed.',
        'For many independent keys send `executeAsync` in parallel with a limit, instead of one big `IN`. Mark statements as idempotent if they are, since only then does the driver repeat them after a timeout; a write timeout does **not** mean that nothing was written. Spring Data Cassandra adds repositories, but the table design remains your work. The driver now belongs to the Apache project (`org.apache.cassandra:java-driver-core`).'],
      c: ['warn', 'Write timeout = unknown result. Only repeat idempotent statements.'], on: ['app', 'n1'], f: [['app', 'n1', 'good', 'token aware']], o: { mem: { c: ['prepare 1 ×', 'bind n ×', 'pages of 5,000'], hl: [0] } }, note: 'session.execute(latest.bind(room, day, 50))', m: ['CqlSession', 'one, prepared', 'string concatenation'] },
    { tag: 'CASE', n: 'DynamoDB', h: 'One table for everything',
      p: ['DynamoDB has the same model as a managed service of AWS. Experienced teams often place several types into **one** table with general key names: `PK = CUSTOMER#7`, `SK = PROFILE` or `ORDER#2026-12-22#91`. One query with `begins_with(SK, "ORDER#")` returns the orders, one without the condition the customer and all orders together: a prepared join.',
        'Further ways in come through a **global secondary index**: a copy maintained by DynamoDB with a different key, for example by status. Transactions over up to 100 items exist (`TransactWriteItems`), at double cost. An item may have 400 KB, a query page 1 MB. Streams report changes, TTL deletes later (typically within days). The single table is efficient but hard to read; with few access patterns several tables are completely fine.'],
      c: ['tip', 'Sort key with a prefix: ORDER#date#id. Then begins_with and between work.'], on: ['app', 'n1'], f: [['app', 'n1', 'good', 'PK = CUSTOMER#7']], o: { mem: { c: ['PROFILE', 'ORDER#2026-12-05#88', 'ORDER#2026-12-22#91'], hl: [1, 2] } }, note: 'QueryConditional.sortBeginsWith(key)   scanIndexForward(false)', m: ['PK + SK', 'prefixes', 'Scan costs'],
      table: [['', 'Cassandra', 'DynamoDB'], ['Operation', 'yourself or managed', 'AWS only'], ['Language', 'CQL', 'API, PartiQL'], ['Keys', 'partition + clustering', 'partition + sort'], ['Consistency', 'per statement, quorum', 'eventual or strong'], ['Condition when writing', 'IF … (Paxos, slow)', 'ConditionExpression (cheap)'], ['Largest unit', 'partition ~100 MB', 'item 400 KB'], ['Costs', 'machines', 'requests + storage']] },
    { tag: 'TRADE-OFF', n: 'Polyglot', h: 'Several stores, one truth',
      p: ['The chat ends up with PostgreSQL for accounts and payments, Cassandra for messages, Redis for who is online, Elasticsearch for the search. Each does what it is good at; this is **polyglot persistence**. For each piece of data exactly one store is responsible, and the others receive changes through events, with an outbox or change data capture.',
        'In the code each store hides behind its own interface in the language of the domain, `MessageHistory.latest(room, 50)`, so that the business logic does not know any driver. And there is no transaction over all of them: plan for intermediate states, idempotent consumers and a way to rebuild. Before adding a store, check whether an existing one is sufficient: partitioned tables in PostgreSQL manage a considerable part of the way.'],
      c: ['key', 'One owner per piece of data, events to everybody else.'], on: ['app', 'n1', 'n2', 'n3'], o: { mem: { c: ['PostgreSQL: accounts', 'Cassandra: messages', 'Redis: online', 'Elasticsearch: search'], hl: [0] } }, note: 'interface MessageHistory { List<Message> latest(Room room, int n); }', m: ['stores', 'one owner', 'dual writes'] },
    { tag: 'INTERVIEW', n: 'In the interview', h: '“Design the table for a chat”',
      p: ['Think aloud in this order: questions, partition key, clustering key, size, load, copies. “Latest messages per room: partition `(room, day)`, clustering `sent_at desc, id`. A busy room has perhaps 50,000 messages a day at 1 KB, that is 50 MB, still fine; for giant rooms I use the hour. Rooms of a user: a second table.” Calculating the size of a partition is what convinces.',
        'Follow-ups: “What happens if a node fails?” With `LOCAL_QUORUM` and three copies nothing. “How do you count likes?” Counter columns are not idempotent; events plus a sum are more precise. “Why not Cassandra for orders?” Conditions over several rows, changing questions, and a volume that PostgreSQL manages easily.'],
      c: ['tip', 'Always calculate: rows per partition × size, requests per second per key.'], on: ['app', 'n1'], o: { mem: { c: ['50,000 × 1 KB = 50 MB', '< 100 MB ✓'], hl: [1] } }, note: 'primary key ((room, day), sent_at, id) with clustering order by (sent_at desc)', m: ['—', '—', '—'],
      table: [['Question', 'Answer'], ['Partition or clustering key?', 'where it lies / how it is sorted'], ['Join?', 'none: store it twice'], ['Does INSERT fail on a duplicate?', 'no, upsert'], ['Hot partition?', 'suffix or a better key'], ['Is Cassandra good for queues?', 'no, tombstones'], ['Filter in DynamoDB cheaper?', 'no, you pay for what is read']] },
    { tag: 'RECAP', n: 'Rules', h: 'The key decides everything',
      p: ['First the questions, then a table for each. The partition key distributes the load, the clustering key sorts, a period limits the size, a suffix spreads heat. Writes overwrite silently, deletes leave markers, `LOCAL_QUORUM` ensures reading what was written. Every query must begin with the partition key.',
        'That concludes the data access modules: JDBC and pools, JPA, and now the stores beside SQL. In the Spring modules you meet them again behind repositories, and in system design you put them together.'],
      c: ['key', 'If you cannot name the partition key of a question, it is the wrong store.'], on: ['app', 'n1', 'n2', 'n3'], o: { mem: { c: ['questions', 'partition key', 'clustering key', 'size', 'load'], hl: [1] } }, note: 'end of the module', m: ['—', '—', '—'],
      table: [['Problem', 'Remedy'], ['Question without the key', 'own table or search engine'], ['Partition too large', 'period in the key'], ['Partition too busy', 'suffix, cache for reads'], ['Must be unique', 'IF NOT EXISTS / attribute_not_exists'], ['Old values read', 'LOCAL_QUORUM / consistentRead'], ['Data expire', 'TTL + time window'], ['Timeout when writing', 'idempotent retry']] },
  ],
  code: { title: 'JAVA', name: 'MiniCassandra.java', note: 'Plain Java: a table is a map from partition key to rows sorted by the clustering key. Writes are upserts, deletes are tombstones, and the newest timestamp wins.', noviz: true, src: `import java.util.*;

class Table {
  private record Cell(String value, long time) { }                          // value null = tombstone
  private final Map<String, NavigableMap<String, Cell>> partitions = new TreeMap<>();
  int read;

  void upsert(String partition, String clustering, String value, long time) {
    partitions.computeIfAbsent(partition, k -> new TreeMap<>())
        .merge(clustering, new Cell(value, time), (a, b) -> b.time() >= a.time() ? b : a);
  }
  void delete(String partition, String clustering, long time) { upsert(partition, clustering, null, time); }

  // where pk = ? and ck >= ? and ck < ? order by ck desc limit ?
  List<String> slice(String partition, String from, String to, int limit) {
    read = 0;
    var out = new ArrayList<String>();
    for (var e : partitions.getOrDefault(partition, new TreeMap<>()).subMap(from, true, to, false).descendingMap().entrySet()) {
      read++;                                                              // tombstones are read as well
      if (e.getValue().value() != null) out.add(e.getKey() + " " + e.getValue().value());
      if (out.size() == limit) break;
    }
    return out;
  }
  // where value = ? without the partition key: every partition on every node
  int allowFiltering(String value) {
    read = 0;
    int found = 0;
    for (var p : partitions.values()) for (Cell c : p.values()) { read++; if (value.equals(c.value())) found++; }
    return found;
  }
}

public class Main {
  public static void main(String[] args) {
    var messages = new Table();                                            // primary key ((room), sent_at)
    for (int room = 1; room <= 100; room++)
      for (int minute = 10; minute < 60; minute++) messages.upsert("room" + room, "12:" + minute, "text " + minute, 1);

    System.out.println(messages.slice("room7", "12:00", "13:00", 3) + "  rows read " + messages.read);
    System.out.println("ALLOW FILTERING found " + messages.allowFiltering("text 30") + "  rows read " + messages.read);

    messages.upsert("room7", "12:59", "edited", 5);
    messages.upsert("room7", "12:59", "late, but older", 3);
    System.out.println(messages.slice("room7", "12:59", "13:00", 1));

    for (int minute = 20; minute < 60; minute++) messages.delete("room7", "12:" + minute, 9);
    System.out.println(messages.slice("room7", "12:00", "13:00", 1) + "  rows read " + messages.read + " because of tombstones");
  }
}`, out: `[12:59 text 59, 12:58 text 58, 12:57 text 57]  rows read 3
ALLOW FILTERING found 100  rows read 5000
[12:59 edited]
[12:19 text 19]  rows read 41 because of tombstones` },
  codes: [{ title: 'JAVA', name: 'Partitions.java', note: 'Plain Java: which node gets the data? Good keys spread the load, a bad one makes a hot partition, and a suffix cuts it up.', noviz: true, src: `import java.util.*;
import java.util.function.IntFunction;

class Ring {
  private final NavigableMap<Integer, String> tokens = new TreeMap<>();
  Ring(int nodes, int virtual) {
    for (int n = 1; n <= nodes; n++) for (int v = 0; v < virtual; v++) tokens.put(hash("node" + n + "#" + v), "node" + n);
  }
  static int hash(String s) {                                              // mixes the bits of hashCode (Murmur3 finaliser)
    int h = s.hashCode();
    h ^= h >>> 16; h *= 0x85ebca6b; h ^= h >>> 13; h *= 0xc2b2ae35; h ^= h >>> 16;
    return h;
  }
  String node(String partitionKey) {
    var e = tokens.ceilingEntry(hash(partitionKey));
    return (e != null ? e : tokens.firstEntry()).getValue();
  }
}

public class Main {
  static Map<String, Integer> load(Ring ring, int requests, IntFunction<String> key) {
    Map<String, Integer> perNode = new TreeMap<>();
    for (int i = 0; i < requests; i++) perNode.merge(ring.node(key.apply(i)), 1, Integer::sum);
    return perNode;
  }
  static String share(Map<String, Integer> load) {
    int max = Collections.max(load.values()), all = load.values().stream().mapToInt(x -> x).sum();
    return load.size() + " nodes busy, the busiest has " + Math.round(100.0 * max / all) + " %";
  }

  public static void main(String[] args) {
    var ring = new Ring(4, 256);
    int n = 100_000;
    System.out.println("key = customer id     " + share(load(ring, n, i -> "customer" + i % 20_000)));
    System.out.println("key = today           " + share(load(ring, n, i -> "2026-12-22")));
    System.out.println("key = today + 0..63   " + share(load(ring, n, i -> "2026-12-22#" + i % 64)));

    var bigger = new Ring(5, 256);
    int moved = 0;
    for (int i = 0; i < 20_000; i++) if (!ring.node("customer" + i).equals(bigger.node("customer" + i))) moved++;
    int naive = 0;
    for (int i = 0; i < 20_000; i++) if (Math.floorMod(Ring.hash("customer" + i), 4) != Math.floorMod(Ring.hash("customer" + i), 5)) naive++;
    System.out.println("fifth node: ring moves " + Math.round(moved / 200.0) + " % of the keys, hash % n moves " + Math.round(naive / 200.0) + " %");
  }
}`, out: `key = customer id     4 nodes busy, the busiest has 27 %
key = today           1 nodes busy, the busiest has 100 %
key = today + 0..63   4 nodes busy, the busiest has 28 %
fifth node: ring moves 20 % of the keys, hash % n moves 80 %` }, { title: 'JAVA', name: 'ChatRepository.java', note: 'Apache Cassandra Java driver 4.19. Needs a cluster, so this tab was not run.', norun: true, src: `import com.datastax.oss.driver.api.core.*;
import com.datastax.oss.driver.api.core.cql.*;
import java.time.Instant;
import java.util.*;

class ChatRepository {
  // create table messages (
  //   room text, day date, sent_at timestamp, id timeuuid, author text, body text,
  //   primary key ((room, day), sent_at, id)
  // ) with clustering order by (sent_at desc, id desc);
  private final CqlSession session;                                        // one per application, thread-safe
  private final PreparedStatement latest, insert;

  ChatRepository(CqlSession session) {
    this.session = session;
    latest = session.prepare("select sent_at, author, body from messages where room = ? and day = ? limit ?");
    insert = session.prepare("insert into messages (room, day, sent_at, id, author, body) values (?, ?, ?, now(), ?, ?) using ttl 2592000");
  }

  List<String> latest(String room, java.time.LocalDate day, int limit) {
    ResultSet rs = session.execute(latest.bind(room, day, limit).setConsistencyLevel(DefaultConsistencyLevel.LOCAL_QUORUM));
    var out = new ArrayList<String>();
    for (Row row : rs) out.add(row.getString("author") + ": " + row.getString("body"));      // pages are fetched on the way
    return out;
  }

  void send(String room, String author, String body) {
    Instant now = Instant.now();
    session.execute(insert.bind(room, now.atZone(java.time.ZoneOffset.UTC).toLocalDate(), now, author, body)
        .setConsistencyLevel(DefaultConsistencyLevel.LOCAL_QUORUM).setIdempotent(false));    // now() makes a new id on a retry
  }
}` }, { title: 'JAVA', name: 'DynamoOrders.java', note: 'AWS SDK for Java 2.x, DynamoDB Enhanced Client. Needs AWS or DynamoDB Local, so this tab was not run.', norun: true, src: `import java.util.*;
import software.amazon.awssdk.enhanced.dynamodb.*;
import software.amazon.awssdk.enhanced.dynamodb.mapper.annotations.*;
import software.amazon.awssdk.enhanced.dynamodb.model.*;

@DynamoDbBean
class Item {
  private String pk, sk, status;
  private Integer cents;
  @DynamoDbPartitionKey
  @DynamoDbAttribute("PK")
  public String getPk() { return pk; }
  public void setPk(String pk) { this.pk = pk; }
  @DynamoDbSortKey
  @DynamoDbAttribute("SK")
  public String getSk() { return sk; }
  public void setSk(String sk) { this.sk = sk; }
  public String getStatus() { return status; }
  public void setStatus(String status) { this.status = status; }
  public Integer getCents() { return cents; }
  public void setCents(Integer cents) { this.cents = cents; }
}

class DynamoOrders {
  private final DynamoDbTable<Item> table;
  DynamoOrders(DynamoDbEnhancedClient client) { table = client.table("shop", TableSchema.fromBean(Item.class)); }

  // the ten newest orders of a customer: one partition, sorted by SK, newest first
  List<Item> newest(String customer) {
    var key = Key.builder().partitionValue("CUSTOMER#" + customer).sortValue("ORDER#").build();
    return table.query(q -> q.queryConditional(QueryConditional.sortBeginsWith(key)).scanIndexForward(false).limit(10))
        .stream().findFirst().map(Page::items).orElse(List.of());          // only the first page
  }

  // create only if it does not exist yet: makes the request repeatable
  void create(Item order) {
    table.putItem(PutItemEnhancedRequest.builder(Item.class).item(order)
        .conditionExpression(Expression.builder().expression("attribute_not_exists(PK)").build()).build());
  }
}` }],
  quiz: [['`primary key ((room), sent_at)`: what does `room` decide?', ['The sort order', 'On which node the rows lie', 'The type of index', 'The lifetime'], 1, 'The partition key is hashed; sent_at sorts within the partition.'],
    ['The partition key is the current date. What happens?', ['Good distribution', 'An error', 'One node carries all the load of the day', 'Faster reports without a disadvantage'], 2, 'A hot partition; more machines do not help.'],
    ['What does `INSERT` do in Cassandra if the key already exists?', ['It fails', 'It is ignored', 'It creates a second row', 'It overwrites the row'], 3, 'Without IF NOT EXISTS every write is an upsert.']],
  cheat: ['((partition), clustering): where and in what order.', 'Query first: one table per question, copies are normal.', 'ALLOW FILTERING / Scan reads everything.', 'Hot partition: suffix. Large partition: period. Target < 100 MB.', 'INSERT = UPDATE = upsert, last write wins.', 'Deletes are tombstones: no queues.', 'LOCAL_QUORUM for reading and writing.', 'One CqlSession, prepared statements, repeat only idempotent ones.']
}),
};
