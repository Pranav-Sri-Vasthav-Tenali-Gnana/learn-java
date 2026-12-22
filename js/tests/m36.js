export default {
'db-fundamentals-recap': [
  ['m', 'How is a relationship between two tables represented?', ['By equal values in key columns', 'By memory addresses', 'By the order of the rows', 'By nested tables'], 0, 'The join compares the values at query time.'],
  ['m', 'What does “SQL is declarative” mean?', ['Every column must be declared', 'You describe the result, the optimizer chooses the way', 'It has no functions', 'Queries are compiled by javac'], 1, 'Therefore the plan can change when the data grow.'],
  ['m', 'What order does a `SELECT` without `ORDER BY` have?', ['By primary key', 'By time of insertion', 'None that you may rely on', 'Alphabetical'], 2, 'Whatever the current plan happens to produce.'],
  ['m', 'Why is an e-mail address a poor primary key?', ['It is too short', 'Texts cannot be keys', 'It is not unique', 'It can change, and then all foreign keys must follow'], 3, 'Surrogate key plus UNIQUE on the address is the usual solution.'],
  ['m', 'What prevents two rows with the same e-mail address under parallel load?', ['A `UNIQUE` constraint', '`if (!exists(email))` in Java', 'An index without UNIQUE', '`synchronized` on every server'], 0, 'Check-then-insert is a race between threads and servers.'],
  ['m', 'Why do ids from sequences or `IDENTITY` have gaps?', ['Because of a bug', 'A rolled-back transaction does not return its number', 'Because of deleted indexes', 'Because of the time zone'], 1, 'So they are unsuitable as gapless invoice numbers.'],
  ['m', 'What is the advantage of UUIDv7 over UUIDv4 as a key?', ['It is shorter', 'It is secret', 'It is nearly ascending in time, so new rows land at the end of the index', 'It contains the MAC address'], 2, 'Random v4 values lead to page splits all over the B-tree.'],
  ['m', 'What does an SQL state beginning with 23 mean?', ['A syntax error', 'No connection', 'A deadlock', 'An integrity constraint was violated'], 3, 'For example 23505 for a duplicate.'],
  ['m', 'Which normal form does the cell `"tea,coffee"` violate?', ['The first', 'The second', 'The third', 'None'], 0, 'Each cell should contain one value.'],
  ['m', '`order_line(order_id, item_id, quantity, item_name)`, key (order_id, item_id). What is wrong?', ['1NF is violated', '2NF: item_name depends only on part of the key', '3NF: quantity depends on item_name', 'Nothing'], 1, 'The name belongs in the table item.'],
  ['m', '`customer(id, zip, city)`: why does it violate 3NF?', ['zip is not unique', 'The key is too short', 'city depends on zip, a non-key column', 'city may be null'], 2, 'A transitive dependency: id → zip → city.'],
  ['m', 'Is the price in the order line redundant if `item` has one too?', ['Yes, always remove it', 'Yes, but it is faster', 'Only with 1NF', 'No, it is the price at the time of the order'], 3, 'Without it a price change alters old invoices.'],
  ['m', 'What does the A in ACID promise?', ['All changes of a transaction happen or none', 'Transactions run at the same time', 'All rules are checked', 'Data survive a crash'], 0, 'It is about aborting and not about parallel access.'],
  ['m', 'Which part of ACID depends partly on the application?', ['Atomicity', 'Consistency', 'Isolation', 'Durability'], 1, 'The database checks only declared rules.'],
  ['m', 'What makes committed data durable?', ['A backup at night', 'The query cache', 'The write-ahead log, forced to disk at commit', 'The index'], 2, 'After a crash the log is replayed.'],
  ['m', 'Two transactions read stock 1, each writes 0. What is this called?', ['Dirty read', 'Phantom', 'Deadlock', 'Lost update'], 3, 'Allowed at READ COMMITTED; calculate in SQL or use a lock or version.'],
  ['m', 'Which query can use a B-tree index on `name`?', ['`name LIKE \'An%\'`', '`name LIKE \'%na\'`', '`lower(name) = \'ana\'`', '`length(name) = 3`'], 0, 'The prefix is sorted; the others need an expression index or a scan.'],
  ['m', 'An index on `(customer_id, created_at)` does not help with …', ['`customer_id = 5`', '`created_at > ?` alone', '`customer_id = 5 and created_at > ?`', '`customer_id = 5 order by created_at`'], 1, 'As in a telephone directory, the first column is needed.'],
  ['m', 'What does `rs.getInt("discount")` return for `NULL`?', ['`null`', 'It throws an exception', '0', '-1'], 2, 'Ask rs.wasNull() or use getObject(…, Integer.class).'],
  ['m', 'What does `id NOT IN (1, 2, NULL)` return?', ['All rows except 1 and 2', 'All rows', 'Only rows with NULL', 'No rows at all'], 3, 'The comparison with NULL is unknown, so the condition is never true.'],
  ['o', `Map<String, Integer> mem = new TreeMap<>(Map.of("a", 100, "b", 50));
List<String> log = new ArrayList<>();
log.add("1 a 70"); log.add("1 b 80"); log.add("1 COMMIT");
log.add("2 a 0");                                   // crash before the second write
Set<String> done = new HashSet<>();
for (String l : log) if (l.endsWith("COMMIT")) done.add(l.split(" ")[0]);
for (String l : log) { String[] p = l.split(" "); if (p.length == 3 && done.contains(p[0])) mem.put(p[1], Integer.parseInt(p[2])); }
System.out.println(mem);`, ['{a=70, b=80}', '{a=0, b=80}', '{a=100, b=50}', '{a=0, b=50}'], 0, 'Recovery applies only transactions with a COMMIT record.'],
  ['o', `try (var db = java.sql.DriverManager.getConnection("jdbc:h2:mem:"); var st = db.createStatement()) {
    st.execute("create table t(id int, d int)");
    st.execute("insert into t values (1, 10), (2, 5), (3, null)");
    for (String w : List.of("d <> 10", "d = null", "d is null", "d is distinct from 10")) {
        var rs = st.executeQuery("select count(*) from t where " + w);
        rs.next(); System.out.print(rs.getInt(1) + " ");
    }
    System.out.println();
}`, ['2 1 1 2', '1 0 1 2', '1 1 1 1', '2 0 1 2'], 1, 'Comparisons with NULL are unknown; IS NULL and IS DISTINCT FROM treat it properly.', { lib: 'JDBC (H2 database)' }],
  ['o', `try (var db = java.sql.DriverManager.getConnection("jdbc:h2:mem:"); var st = db.createStatement()) {
    st.execute("create table t(v int)");
    st.execute("insert into t values (1), (null), (3)");
    var rs = st.executeQuery("select count(*), count(v), sum(v), avg(v) from t");
    rs.next();
    System.out.print(rs.getInt(1) + " " + rs.getInt(2) + " " + rs.getInt(3) + " " + rs.getInt(4) + " ");
    rs = st.executeQuery("select sum(v) from t where v > 9");
    rs.next();
    System.out.println(rs.getObject(1));
}`, ['3 3 4 1 0', '3 2 4 1 0', '3 2 4 2 null', '2 2 4 2 null'], 2, 'Aggregates skip NULL, and the sum over nothing is NULL.', { lib: 'JDBC (H2 database)' }],
  ['o', `try (var db = java.sql.DriverManager.getConnection("jdbc:h2:mem:"); var st = db.createStatement()) {
    st.execute("create table t(id int primary key, email varchar(9) unique)");
    for (String v : List.of("1, 'a'", "2, null", "3, null", "4, 'a'"))
        try { st.execute("insert into t values (" + v + ")"); System.out.print("ok "); }
        catch (java.sql.SQLException e) { System.out.print(e.getSQLState() + " "); }
    System.out.println();
}`, ['ok ok 23505 23505', 'ok 23502 23502 23505', 'ok ok ok ok', 'ok ok ok 23505'], 3, 'Several NULLs are allowed in a UNIQUE column, since unknown values are not equal.', { lib: 'JDBC (H2 database)' }],
  ['o', `import java.util.*;
record C(int id, String name) {}
record O(int id, int cid) {}
public class Main {
    public static void main(String[] args) {
        List<C> cs = List.of(new C(1, "Ana"), new C(2, "Ben"), new C(3, "Cleo"));
        List<O> os = List.of(new O(10, 1), new O(11, 1), new O(12, 2));
        int inner = 0, left = 0;
        for (C c : cs) {
            int n = 0;
            for (O o : os) if (o.cid() == c.id()) n++;
            inner += n; left += Math.max(1, n);
        }
        System.out.println(inner + " " + left);
    }
}`, ['3 4', '3 3', '9 9', '2 3'], 0, 'The left join keeps Cleo with NULL columns; Ana appears twice in both.'],
  ['o', `int stock = 1;
int readA = stock, readB = stock;          // two transactions read
int sold = 0;
if (readA > 0) { stock = readA - 1; sold++; }
if (readB > 0) { stock = readB - 1; sold++; }
System.out.println(stock + " " + sold);`, ['0 1', '0 2', '-1 2', '1 1'], 1, 'The lost update: stock looks right, but one article was sold twice.'],
  ['o', `try (var db = java.sql.DriverManager.getConnection("jdbc:h2:mem:"); var st = db.createStatement()) {
    st.execute("create table s(id int, stock int)");
    st.execute("insert into s values (1, 1)");
    int a = st.executeUpdate("update s set stock = stock - 1 where id = 1 and stock > 0");
    int b = st.executeUpdate("update s set stock = stock - 1 where id = 1 and stock > 0");
    var rs = st.executeQuery("select stock from s"); rs.next();
    System.out.println(a + " " + b + " " + rs.getInt(1));
}`, ['1 1 -1', '1 1 0', '1 0 0', '0 0 1'], 2, 'The number of changed rows tells Java whether the article was still available.', { lib: 'JDBC (H2 database)' }],
  ['o', `TreeMap<String, Integer> index = new TreeMap<>(Map.of("Ana", 1, "Andi", 2, "Ben", 3, "Hannah", 4));
System.out.println(index.subMap("An", "Ao").keySet() + " " + index.keySet().stream().filter(s -> s.endsWith("na") || s.endsWith("nah")).count());`, ['[Ana, Andi, Hannah] 2', '[Ana] 2', '[Andi] 1', '[Ana, Andi] 2'], 3, 'A prefix is a range in the sorted index; the suffix search must read everything.'],
  ['o', `try (var db = java.sql.DriverManager.getConnection("jdbc:h2:mem:"); var st = db.createStatement()) {
    st.execute("create table t(id int generated always as identity primary key, name varchar(9))");
    st.execute("insert into t(name) values ('a')");
    db.setAutoCommit(false);
    st.execute("insert into t(name) values ('b')");
    db.rollback();
    st.execute("insert into t(name) values ('c')");
    var rs = st.executeQuery("select max(id), count(*) from t"); rs.next();
    System.out.println(rs.getInt(1) + " " + rs.getInt(2));
}`, ['3 2', '2 2', '3 3', '2 1'], 0, 'The rollback removes the row but does not return the number.', { lib: 'JDBC (H2 database)' }],
  ['o', `Map<String, Set<String>> cityOf = new TreeMap<>();
String[] orders = {"1;Ana;Bern", "2;Ben;Basel", "3;Ana;Berlin"};
for (String o : orders) { String[] p = o.split(";"); cityOf.computeIfAbsent(p[1], k -> new TreeSet<>()).add(p[2]); }
cityOf.forEach((k, v) -> { if (v.size() > 1) System.out.println(k + " " + v); });`, ['Ben [Basel]', 'Ana [Berlin, Bern]', 'Ana [Bern]', 'nothing'], 1, 'An update anomaly: the same fact is stored in several rows, and they contradict each other.'],
  ['o', `Integer discount = null;                  // NULL in the database
int viaGetInt = discount == null ? 0 : discount;
Map<Integer, String> meaning = Map.of(0, "no discount");
System.out.println(meaning.get(viaGetInt) + " | " + (discount == null ? "unknown" : meaning.get(discount)));`, ['unknown | unknown', 'null | unknown', 'no discount | unknown', 'no discount | no discount'], 2, 'This is what rs.getInt does: it turns “unknown” into 0.'],
  ['o', `long rows = 100_000_000L;
int fanout = 300, levels = 0;
for (long reach = 1; reach < rows; reach *= fanout) levels++;
System.out.println(levels);`, ['27', '2', '8', '4'], 3, 'With 300 entries per node four levels are enough for 100 million rows.'],
  ['t', 'Explain ACID so that one sees you have understood it.', 'Atomicity: a transfer consists of two updates, and if the second fails, the first is undone. It is about aborting, not about parallelism. Consistency: at the end all declared rules hold, such as NOT NULL, foreign keys and checks; but the rule that money does not disappear must be programmed by me, so this letter is half my responsibility. Isolation: parallel transactions see each other only as far as the chosen level allows, and with the usual READ COMMITTED there are still lost updates.\nDurability: when commit() has returned, the data survive a crash. The mechanism is the write-ahead log: the change is written into a log and forced to disk before the table pages follow; after a crash the log is replayed, and transactions without a commit record do not count. That is why each commit costs a disk access and batches are faster.'],
  ['t', 'Natural or surrogate key? Discuss.', 'A natural key comes from the domain, for example an ISBN or e-mail address. It is meaningful and saves a join now and then, but it can change, can be longer, and sometimes is not as unique as everybody thought. If it changes, every foreign key must follow. A surrogate key, a number or UUID without meaning, never changes and is small.\nMy usual choice is the surrogate as primary key and a UNIQUE constraint on the natural key, so the business rule remains guaranteed. Join tables get the composite key of their two foreign keys. For stable, standardised codes such as country codes a natural key is fine. In public URLs I avoid consecutive numbers, because they reveal the quantity and can be guessed; authorisation must be checked in any case.'],
  ['t', 'Explain the first three normal forms with one example.', 'I start with order(order_id, customer, zip, city, items) where items contains “2x tea, 1x coffee”. First normal form: one value per cell, so the items get their own rows in order_line(order_id, item_id, item_name, quantity). Second: no column may depend on only a part of the key; item_name depends only on item_id, so it moves to item(item_id, name).\nThird: no non-key column may depend on another non-key column; the city depends on the zip code, and the customer’s data depend on the customer and not on the order, so customer and possibly place become tables. The purpose is not beauty but the avoidance of anomalies: changing in many rows, not being able to insert, losing information when deleting. The unit price in the order line stays, because it is the historical price.'],
  ['t', 'Should validation be done in Java or in the database?', 'In both, with different tasks. In Java I check in order to help the user: all errors at once, with understandable messages, before anything expensive happens. The database constraint guarantees the truth for everyone who writes: a second service, an import script, the colleague with a console, and my own code with a bug. Uniqueness can only be guaranteed there, because between my check and the insert another thread can act.\nSo in the code I expect the violation: an SQLException with SQL state 23505, or DuplicateKeyException in Spring, is translated into “address already in use” with 409. Rules that need complicated logic or data from other systems stay in Java. Rules about a single row, such as a non-negative amount, cost one line as a CHECK.'],
  ['t', 'Sequence, IDENTITY or UUID: how do you decide?', 'For a single database I take 64-bit numbers. In PostgreSQL and Oracle a sequence is favourable, since Hibernate can fetch numbers in blocks and collect inserts into batches; with IDENTITY each insert must be sent at once to learn the id. In MySQL AUTO_INCREMENT is the normal way. Both have gaps after rollbacks, which is no problem as long as nobody uses them as invoice numbers.\nIf several services create ids, or the id must be known before saving, I take a UUID, stored as 16 bytes. Version 4 is random and spreads inserts all over the index, which is expensive for large tables; version 7 starts with a timestamp and is nearly ascending. It reveals the time of creation, which is usually harmless. PostgreSQL 18 and JDK 26 can generate version 7 themselves, before that there are libraries.'],
  ['t', 'Which isolation problems can occur at READ COMMITTED, and how do you deal with them in Java?', 'Dirty reads are excluded. But a row read twice can have changed in between, and a repeated search can find additional rows. The dangerous case is the lost update: two requests read stock 1, both calculate 0 in Java and write it. No level error is reported, and two customers have bought the last article.\nThere are three cures. The simplest is an atomic statement: update item set stock = stock - 1 where id = ? and stock > 0, and I check whether one row was changed. If more logic is needed, I lock the row with select … for update until the end of the transaction. If conflicts are rare or the user thinks for minutes in between, I use a version column and repeat on conflict. A higher level such as SERIALIZABLE also helps, but then the code has to repeat aborted transactions.'],
  ['t', 'What does an index do, and when is it not used?', 'A B+ tree keeps the values of one or more columns sorted, together with a reference to the row, so the engine finds a value or a range in a few steps instead of reading the table. It also helps with ORDER BY, with joins, and with minimum and maximum. If all required columns are in the index, the table is not needed at all.\nIt is not used if the condition does not fit: a function on the column, a search with a leading wildcard, a comparison with another type, or only the second column of a composite index. The optimizer also ignores it if a large part of the rows matches, because reading everything is then cheaper. Every index makes writing slower and needs space. I look at EXPLAIN and add indexes for actual queries; in PostgreSQL also for foreign keys, which do not get one automatically.'],
  ['t', 'How does NULL behave in SQL, and which errors result in Java programs?', 'NULL means unknown. A comparison with it is neither true nor false but unknown, and WHERE returns only rows for which the condition is true. So discount <> 10 leaves out rows without a discount, = NULL never matches, and NOT IN with a NULL in the list returns nothing. Aggregates skip NULL; the sum over no rows is NULL.\nIn Java rs.getInt returns 0 for NULL, so “unknown” becomes “no discount” unnoticed; I use getObject(column, Integer.class) or ask wasNull(). When binding, setInt cannot take null, so setObject or setNull is needed, and where x = ? with null never finds anything; IS NOT DISTINCT FROM or a separate condition helps. And unboxing a null Integer gives a NullPointerException. The best prevention is NOT NULL wherever the domain allows it.'],
  ['t', 'What is the object-relational impedance mismatch?', 'The two models do not fit together exactly. Objects have identity, inheritance, encapsulation, and references in one direction, and they form nested graphs. Tables have keys, flat rows, no inheritance, and relationships that can be read in both directions through equal values. If I load an order with its lines, the join returns the order several times, and somebody has to turn it into one object with a list.\nThe mismatch shows in practice as the N+1 problem, as the question of what equals means for an entity without an id, in lazy loading outside the transaction, and in the mapping of inheritance to tables. Tools treat it differently: Hibernate starts from the objects and generates SQL, jOOQ and MyBatis start from SQL, JdbcClient maps rows to records. With records as result types and aggregates of modest size much of the problem disappears.'],
  ['t', 'Design tables for a library: books, copies, members, loans. Justify keys and constraints.', 'book(id, isbn unique, title not null), copy(id, book_id references book not null, inventory_no unique), member(id, email unique not null, name not null), loan(id, copy_id references copy, member_id references member, lent_on not null, due_on not null, returned_on null, check (due_on >= lent_on)). Book and copy are separated because the title belongs to the work and the loan to the physical copy; otherwise the title would be repeated.\nA copy may be lent only once at a time. This is best guaranteed by a partial unique index: unique on copy_id where returned_on is null (possible in PostgreSQL). Indexes follow from the queries: loans by member, overdue loans by due_on. returned_on = NULL means “still out”, which is one of the few good uses of NULL. I would not store a column “available” in copy, since it can be derived and could contradict the loans.'],
  ['c', 'A write-ahead log', 'Write `class Wal` with `void begin(int tx)`, `void set(int tx, String key, int value)`, `void commit(int tx)`, `List<String> log()` (copy) and `static Map<String, Integer> recover(List<String> log)`. Log lines: `"BEGIN 1"`, `"SET 1 a 70"`, `"COMMIT 1"`. `recover` applies only committed transactions, in the order of their **SET lines in the log**; a torn last line (e.g. `"COMMIT"` or `"SET 2 a"`) is ignored. `set` or `commit` for a transaction that is not open → `IllegalStateException`.',
    `import java.util.*;

class Wal {
    private final List<String> log = new ArrayList<>();
    void begin(int tx) { log.add("BEGIN " + tx); }
    void set(int tx, String key, int value) { log.add("SET " + tx + " " + key + " " + value); }
    void commit(int tx) { log.add("COMMIT " + tx); }
    List<String> log() { return log; }
    static Map<String, Integer> recover(List<String> log) {
        Map<String, Integer> m = new HashMap<>();
        for (String l : log) if (l.startsWith("SET")) { String[] p = l.split(" "); m.put(p[2], Integer.parseInt(p[3])); }
        return m;
    }
}`,
    `Wal w = new Wal();
w.begin(1); w.set(1, "a", 70); w.begin(2); w.set(2, "a", 0); w.set(1, "b", 80); w.commit(1);
checkEq(List.of("BEGIN 1", "SET 1 a 70", "BEGIN 2", "SET 2 a 0", "SET 1 b 80", "COMMIT 1"), w.log(), "log");
checkEq(Map.of("a", 70, "b", 80), Wal.recover(w.log()), "uncommitted 2 is ignored");
w.commit(2);
checkEq(Map.of("a", 0, "b", 80), Wal.recover(w.log()), "both committed");
List<String> torn = new ArrayList<>(w.log().subList(0, 5)); torn.add("COMMIT");
checkEq(Map.of(), Wal.recover(torn), "torn commit does not count");
torn = new ArrayList<>(w.log()); torn.add("SET 3 a");
checkEq(Map.of("a", 0, "b", 80), Wal.recover(torn), "torn SET ignored");
int refused = 0;
try { w.set(9, "x", 1); } catch (IllegalStateException e) { refused++; }
try { w.commit(1); } catch (IllegalStateException e) { refused++; }
checkEq(2, refused, "not open");
w.log().clear();
checkEq(7, w.log().size(), "log() is a copy");`,
    `import java.util.*;

class Wal {
    private final List<String> log = new ArrayList<>();
    private final Set<Integer> open = new HashSet<>();

    void begin(int tx) { open.add(tx); log.add("BEGIN " + tx); }
    void set(int tx, String key, int value) {
        requireOpen(tx);
        log.add("SET " + tx + " " + key + " " + value);
    }
    void commit(int tx) {
        requireOpen(tx);
        log.add("COMMIT " + tx);
        open.remove(tx);
    }
    List<String> log() { return new ArrayList<>(log); }

    static Map<String, Integer> recover(List<String> log) {
        Set<String> committed = new HashSet<>();
        for (String l : log) {
            String[] p = l.split(" ");
            if (p[0].equals("COMMIT") && p.length == 2) committed.add(p[1]);
        }
        Map<String, Integer> data = new HashMap<>();
        for (String l : log) {
            String[] p = l.split(" ");
            if (p[0].equals("SET") && p.length == 4 && committed.contains(p[1])) data.put(p[2], Integer.parseInt(p[3]));
        }
        return data;
    }
    private void requireOpen(int tx) { if (!open.contains(tx)) throw new IllegalStateException("transaction " + tx + " is not open"); }
}`],
  ['c', 'Hash join with a left variant', 'Write `class Join` with `static List<String> join(Map<Integer, String> customers, List<int[]> orders, boolean left)`. `orders` contains `{orderId, customerId}`. Result: `"Ana-10"` for each match, sorted by customer id, then in the order of the orders. With `left` a customer without orders appears as `"Cleo-null"`. Orders of unknown customers are dropped. Go through each collection only **once** (no nested loop over all orders).',
    `import java.util.*;

class Join {
    static List<String> join(Map<Integer, String> customers, List<int[]> orders, boolean left) {
        List<String> out = new ArrayList<>();
        for (int[] o : orders) out.add(customers.get(o[1]) + "-" + o[0]);
        return out;
    }
}`,
    `Map<Integer, String> c = Map.of(3, "Cleo", 1, "Ana", 2, "Ben");
List<int[]> o = List.of(new int[]{12, 2}, new int[]{11, 1}, new int[]{10, 1}, new int[]{99, 7});
checkEq(List.of("Ana-11", "Ana-10", "Ben-12"), Join.join(c, o, false), "inner join");
checkEq(List.of("Ana-11", "Ana-10", "Ben-12", "Cleo-null"), Join.join(c, o, true), "left join");
checkEq(List.of(), Join.join(Map.of(), o, true), "no customers");
checkEq(List.of("Ana-null", "Ben-null", "Cleo-null"), Join.join(c, List.of(), true), "no orders");
Map<Integer, String> many = new HashMap<>(); List<int[]> lots = new ArrayList<>();
for (int i = 0; i < 50_000; i++) { many.put(i, "c" + i); lots.add(new int[]{i, i}); }
checkEq(50_000, Join.join(many, lots, false).size(), "large input");`,
    `import java.util.*;

class Join {
    static List<String> join(Map<Integer, String> customers, List<int[]> orders, boolean left) {
        Map<Integer, List<Integer>> byCustomer = new HashMap<>();               // build side
        for (int[] o : orders) byCustomer.computeIfAbsent(o[1], k -> new ArrayList<>()).add(o[0]);

        List<String> out = new ArrayList<>();
        new TreeMap<>(customers).forEach((id, name) -> {                        // probe side
            List<Integer> matches = byCustomer.get(id);
            if (matches != null) for (int order : matches) out.add(name + "-" + order);
            else if (left) out.add(name + "-null");
        });
        return out;
    }
}`],
  ['c', 'Three-valued logic', 'Write `class Sql3` with `Boolean` as a truth value (`null` = unknown): `static Boolean eq(Object a, Object b)`, `not(Boolean)`, `and(Boolean, Boolean)`, `or(Boolean, Boolean)`, and `static <T> Boolean in(T x, List<T> list)` as SQL evaluates it: true if one comparison is true, unknown if none is true but at least one is unknown, otherwise false.',
    `import java.util.*;

class Sql3 {
    static Boolean eq(Object a, Object b) { return Objects.equals(a, b); }
    static Boolean not(Boolean a) { return !a; }
    static Boolean and(Boolean a, Boolean b) { return a && b; }
    static Boolean or(Boolean a, Boolean b) { return a || b; }
    static <T> Boolean in(T x, List<T> list) { return list.contains(x); }
}`,
    `checkEq(null, Sql3.eq(null, null), "NULL = NULL is unknown");
checkEq(null, Sql3.eq(1, null), "1 = NULL"); checkEq(true, Sql3.eq(1000, 1000), "equal values"); checkEq(false, Sql3.eq(1, 2), "different");
checkEq(null, Sql3.not(null), "not unknown"); checkEq(false, Sql3.not(true), "not true");
checkEq(false, Sql3.and(null, false), "unknown and false"); checkEq(false, Sql3.and(false, null), "false and unknown");
checkEq(null, Sql3.and(null, true), "unknown and true"); checkEq(true, Sql3.and(true, true), "true and true"); checkEq(null, Sql3.and(null, null), "unknown and unknown");
checkEq(true, Sql3.or(null, true), "unknown or true"); checkEq(null, Sql3.or(false, null), "false or unknown"); checkEq(false, Sql3.or(false, false), "false or false");
checkEq(true, Sql3.in(1, Arrays.asList(null, 1)), "found"); checkEq(null, Sql3.in(5, Arrays.asList(1, null)), "perhaps");
checkEq(false, Sql3.in(5, List.of(1, 2)), "not found"); checkEq(false, Sql3.in(null, List.of()), "empty list");
checkEq(null, Sql3.not(Sql3.in(5, Arrays.asList(1, null))), "the NOT IN trap");`,
    `import java.util.*;

class Sql3 {
    static Boolean eq(Object a, Object b) { return a == null || b == null ? null : (Boolean) a.equals(b); }
    static Boolean not(Boolean a) { return a == null ? null : (Boolean) !a; }
    static Boolean and(Boolean a, Boolean b) {
        if (Boolean.FALSE.equals(a) || Boolean.FALSE.equals(b)) return false;
        return a == null || b == null ? null : (Boolean) true;
    }
    static Boolean or(Boolean a, Boolean b) {
        if (Boolean.TRUE.equals(a) || Boolean.TRUE.equals(b)) return true;
        return a == null || b == null ? null : (Boolean) false;
    }
    static <T> Boolean in(T x, List<T> list) {
        Boolean result = false;
        for (T t : list) result = or(result, eq(x, t));
        return result;
    }
}`],
],
'jdbc-deep': [
  ['m', 'What is JDBC mainly made of?', ['Interfaces in java.sql that drivers implement', 'A database server', 'An SQL parser in the JDK', 'A connection pool'], 0, 'Your code compiles without any driver.'],
  ['m', 'How is a JDBC driver found today?', ['Through Class.forName, which is compulsory', 'Through ServiceLoader and META-INF/services', 'Through a system property only', 'Through the module path only'], 1, 'Automatic since JDBC 4 (Java 6).'],
  ['m', 'What does “No suitable driver found” usually mean?', ['Wrong password', 'The database is down', 'The driver jar is missing at run time or the URL prefix is wrong', 'The table does not exist'], 2, 'No registered driver accepted the URL.'],
  ['m', 'What does `close()` do with a connection from HikariCP?', ['It ends the TCP connection', 'It shuts down the pool', 'Nothing at all', 'It returns the connection to the pool'], 3, 'Forgetting it exhausts the pool.'],
  ['m', 'What does `executeUpdate` return?', ['The number of changed rows', 'true on success', 'The generated keys', 'A ResultSet'], 0, '0 for an UPDATE means that no row matched.'],
  ['m', 'For what can a `?` in a `PreparedStatement` stand?', ['A table name', 'A single value', 'A list for IN', 'A keyword such as DESC'], 1, 'The structure of the SQL must be fixed before the values arrive.'],
  ['m', 'Why does a `PreparedStatement` protect from SQL injection?', ['It escapes all letters', 'It checks the login', 'The values are transmitted separately from the SQL and are never parsed as SQL', 'It encrypts the query'], 2, 'A quotation mark in the value stays data.'],
  ['m', 'Where does a new `ResultSet` stand?', ['On the first row', 'On row 0, which contains the headings', 'After the last row', 'Before the first row'], 3, 'So next() must be called before reading.'],
  ['m', 'Which Java type suits `NUMERIC(12,2)`?', ['`BigDecimal`', '`double`', '`float`', '`String`'], 0, 'Amounts must not be rounded in binary.'],
  ['m', 'How do you read a `DATE` column in modern code?', ['`rs.getDate(1).getTime()`', '`rs.getObject(1, LocalDate.class)`', '`rs.getString(1)` and parse', '`rs.getTimestamp(1)`'], 1, 'java.time is supported since JDBC 4.2 (Java 8).'],
  ['m', 'What do you need so that PostgreSQL’s driver does not load the entire result into memory?', ['A fetch size alone', 'A scrollable ResultSet', 'Auto-commit off, forward-only and a fetch size', 'A larger heap'], 2, 'If a condition is missing, the fetch size is silently ignored.'],
  ['m', 'What is Oracle’s default fetch size?', ['All rows', '1', '1000', '10'], 3, 'Exports therefore need many round trips unless you raise it.'],
  ['m', 'What happens if you call `executeQuery` again on the same statement while its first result is open?', ['The first ResultSet is closed', 'Both remain open', 'An exception', 'The rows are joined'], 0, 'Nested queries need two statements.'],
  ['m', 'Which information of an `SQLException` is standardised and portable?', ['getErrorCode()', 'getSQLState()', 'getMessage()', 'getCause()'], 1, 'The error code and the message belong to the manufacturer.'],
  ['m', 'SQL state 40001 or 40P01: what is the right reaction?', ['Show it to the user', 'Repair the syntax', 'Repeat the whole transaction', 'Ignore it'], 2, 'Serialisation conflict or deadlock: the transaction was rolled back.'],
  ['m', 'What is the difference between `getColumnLabel` and `getColumnName`?', ['None', 'The label is always upper case', 'The name includes the table', 'The label knows the alias given with AS'], 3, 'So generic exports should use the label.'],
  ['m', 'What can happen without a socket timeout?', ['A thread waits for ever for an answer after a silent connection failure', 'The query becomes faster', 'The pool grows', 'The driver is unloaded'], 0, 'Firewalls sometimes drop idle connections without a message.'],
  ['m', 'May several threads use one `Connection` at the same time?', ['Yes, that is what it is for', 'You should not: it is one session with one transaction', 'Only for reading', 'Only with Java 21'], 1, 'Each thread or request borrows its own connection.'],
  ['m', 'What is `CallableStatement` for?', ['Asynchronous queries', 'Lambdas in SQL', 'Stored procedures with IN and OUT parameters', 'Batches'], 2, 'registerOutParameter declares the results.'],
  ['m', 'Why should a method not return a `ResultSet`?', ['It is too large', 'It is not serialisable', 'The type is deprecated', 'After the try block it is closed, or somebody forgets to close it'], 3, 'Map to records inside the try.'],
  ['o', `try (var c = java.sql.DriverManager.getConnection("jdbc:h2:mem:"); var st = c.createStatement()) {
    System.out.print(st.executeUpdate("create table t(id int)") + " ");
    System.out.print(st.executeUpdate("insert into t values (1), (2), (3)") + " ");
    System.out.print(st.executeUpdate("update t set id = 9 where id > 5") + " ");
    System.out.println(st.execute("select * from t") + " " + st.execute("delete from t"));
}`, ['0 3 0 true false', '1 3 0 true true', '0 1 0 false false', '0 3 0 false true'], 0, 'execute answers whether the first result is a ResultSet.', { lib: 'JDBC (H2 database)' }],
  ['o', `try (var c = java.sql.DriverManager.getConnection("jdbc:h2:mem:"); var st = c.createStatement()) {
    st.execute("create table t(d int)");
    st.execute("insert into t values (null), (0), (5)");
    var rs = st.executeQuery("select d from t order by d nulls first");
    while (rs.next()) System.out.print(rs.getInt(1) + "/" + rs.wasNull() + " ");
    System.out.println();
}`, ['null/true 0/false 5/false', '0/true 0/false 5/false', '0/true 0/true 5/false', '0/false 0/false 5/false'], 1, 'Only wasNull distinguishes NULL from a real 0.', { lib: 'JDBC (H2 database)' }],
  ['o', `try (var c = java.sql.DriverManager.getConnection("jdbc:h2:mem:")) {
    try (var ps = c.prepareStatement("select ? || '!'")) {
        ps.setString(1, "x' or '1'='1");
        var rs = ps.executeQuery();
        rs.next();
        System.out.println(rs.getString(1));
    }
}`, ['an SQLException', 'true!', "x' or '1'='1!", 'x!'], 2, 'The value is data, however much it looks like SQL.', { lib: 'JDBC (H2 database)' }],
  ['o', `try (var c = java.sql.DriverManager.getConnection("jdbc:h2:mem:"); var st = c.createStatement()) {
    var a = st.executeQuery("select 1");
    var b = st.executeQuery("select 2");
    b.next();
    System.out.println(a.isClosed() + " " + b.isClosed() + " " + b.getInt(1) + " " + b.next());
}`, ['false false 2 false', 'true true 2 false', 'false false 1 true', 'true false 2 false'], 3, 'One statement has one open result.', { lib: 'JDBC (H2 database)' }],
  ['o', `try (var c = java.sql.DriverManager.getConnection("jdbc:h2:mem:"); var st = c.createStatement()) {
    var rs = st.executeQuery("select 7 as lucky");
    var md = rs.getMetaData();
    System.out.print(md.getColumnCount() + " " + md.getColumnLabel(1) + " ");
    try { rs.getInt("lucky"); System.out.println("7"); }
    catch (java.sql.SQLException e) { System.out.println("no row"); }
}`, ['1 LUCKY no row', '1 lucky 7', '1 LUCKY 7', '0 LUCKY no row'], 0, 'next() was forgotten: the cursor is before the first row. H2 stores names in upper case.', { lib: 'JDBC (H2 database)' }],
  ['o', `class Res implements AutoCloseable {
    final String n;
    Res(String n) { this.n = n; System.out.print("+" + n + " "); }
    public void close() { System.out.print("-" + n + " "); }
}
public class Main {
    public static void main(String[] args) {
        try (Res c = new Res("conn"); Res p = new Res("ps"); Res r = new Res("rs")) {
            throw new IllegalStateException();
        } catch (IllegalStateException e) { System.out.println("caught"); }
    }
}`, ['+conn +ps +rs caught -rs -ps -conn', '+conn +ps +rs -rs -ps -conn caught', '+conn +ps +rs -conn -ps -rs caught', '+conn +ps +rs caught'], 1, 'Closed in reverse order, and before the catch block runs.'],
  ['o', `int rows = 1000;
StringBuilder sb = new StringBuilder();
for (int fetch : new int[]{10, 300, 5000}) sb.append((rows + fetch - 1) / fetch).append(' ');
System.out.println(sb.toString().trim());`, ['100 3 0', '10 300 5000', '100 4 1', '101 4 1'], 2, 'Number of round trips = rows divided by fetch size, rounded up.'],
  ['o', `List<Integer> ids = List.of(4, 8, 15);
String sql = "select * from t where id in (" + String.join(",", Collections.nCopies(ids.size(), "?")) + ")";
System.out.println(sql.substring(sql.indexOf("(")) + " " + sql.chars().filter(ch -> ch == '?').count());`, ['(?) 1', '(4,8,15) 0', '(???) 3', '(?,?,?) 3'], 3, 'One placeholder per value; only the number is built into the text.'],
  ['o', `try (var c = java.sql.DriverManager.getConnection("jdbc:h2:mem:"); var st = c.createStatement()) {
    st.execute("create table t(id int primary key, n varchar(3) not null)");
    for (String sql : List.of("insert into t values (1, 'abc')", "insert into t values (1, 'x')", "insert into t values (2, 'abcd')", "insert into t values (3, null)", "insert into u values (1)"))
        try { st.executeUpdate(sql); System.out.print("ok "); }
        catch (java.sql.SQLException e) { System.out.print(e.getSQLState().substring(0, 2) + " "); }
    System.out.println();
}`, ['ok 23 22 23 42', 'ok 23 23 23 42', 'ok 42 22 23 08', 'ok 23 22 22 23'], 0, 'Classes: 23 integrity, 22 data, 42 syntax or missing object.', { lib: 'JDBC (H2 database)' }],
  ['o', `try (var c = java.sql.DriverManager.getConnection("jdbc:h2:mem:"); var ps = c.prepareStatement("select ?, ?")) {
    ps.setObject(1, LocalDate.of(2026, 2, 28));
    ps.setBigDecimal(2, new java.math.BigDecimal("1.10"));
    var rs = ps.executeQuery(); rs.next();
    System.out.println(rs.getObject(1, LocalDate.class).plusDays(1) + " " + rs.getBigDecimal(2).add(new java.math.BigDecimal("2.20")));
}`, ['2026-02-29 3.30', '2026-03-01 3.30', '2026-03-01 3.3000000000000003', '2026-02-28 3.30'], 1, 'java.time and BigDecimal pass through JDBC without a detour.', { lib: 'JDBC (H2 database)' }],
  ['o', `var c = java.sql.DriverManager.getConnection("jdbc:h2:mem:");
var rs = c.createStatement().executeQuery("select 1");
rs.next();
System.out.print(rs.getInt(1) + " " + c.isClosed() + " ");
c.close();
c.close();
System.out.print(c.isClosed() + " ");
try { c.createStatement(); System.out.println("ok"); }
catch (java.sql.SQLException e) { System.out.println("refused"); }`, ['1 false true ok', 'an exception at the second close()', '1 false true refused', '1 false false ok'], 2, 'Closing twice is allowed and has no effect; a closed connection gives no more statements.', { lib: 'JDBC (H2 database)' }],
  ['o', `import java.util.*;
class Pool {
    final ArrayDeque<String> free = new ArrayDeque<>(List.of("c1", "c2"));
    String get() { if (free.isEmpty()) throw new IllegalStateException("timeout"); return free.pop(); }
    void giveBack(String c) { free.push(c); }
}
public class Main {
    public static void main(String[] args) {
        Pool p = new Pool();
        int served = 0;
        try { for (int i = 0; i < 5; i++) { String c = p.get(); served++; if (i != 1 && i != 2) p.giveBack(c); } }
        catch (IllegalStateException e) { System.out.println(served + " " + e.getMessage()); }
    }
}`, ['5 timeout', '2 timeout', '4 timeout', '3 timeout'], 3, 'Two forgotten close() calls empty a pool of two connections.'],
  ['t', 'Describe the path of a query in JDBC from beginning to end.', 'I get a Connection from a DataSource, which is usually a pool. With prepareStatement I hand over the SQL with question marks and bind the values with setLong, setString or setObject, positions starting at 1. executeQuery sends both to the server and returns a ResultSet, a cursor that stands before the first row. In a while loop with next() I read the columns by label or position and map each row to a record.\nAll three objects stand in try-with-resources, so they are closed in reverse order even after an exception; with a pool closing the connection gives it back. For writing statements executeUpdate returns the number of changed rows, which I check. Errors arrive as SQLException with a standardised SQL state. JdbcTemplate, jOOQ and Hibernate do exactly the same underneath.'],
  ['t', '`Statement` or `PreparedStatement`? Give all the reasons.', 'First safety: with a PreparedStatement the values travel separately from the SQL and are never interpreted as SQL, so injection through values is impossible. Second correctness: quotation marks, dates, decimal numbers and NULL are transmitted with their type, and I do not have to format them. Third speed: the server can reuse the parsed statement and the plan, depending on the driver; PostgreSQL’s driver does this from the fifth execution on.\nThe limits: a question mark stands only for a value. Table names, sort columns and ASC or DESC need an allow-list in the code, and an IN list needs as many question marks as values, or an array parameter in PostgreSQL. A Statement is acceptable for fixed SQL without input and for DDL. String concatenation with input is wrong even inside prepareStatement.'],
  ['t', 'You have to export 50 million rows from PostgreSQL into a file. How?', 'Not with a list. The driver of PostgreSQL loads the whole result into memory by default, so even the loop with next() would end in an OutOfMemoryError. For real streaming I switch off auto-commit, leave the ResultSet forward-only, and set a fetch size of about 1000 to 5000. Then the driver uses a cursor and holds only one block in memory. I write each row directly to a buffered writer.\nDuring this time the transaction is open; that hinders VACUUM if it takes hours, so it is better to run it on a replica or in portions by key (where id > last limit n). For pure export the fastest way is COPY … TO STDOUT, which the driver offers through its CopyManager. I also set a longer time limit for this one job instead of raising it for everything.'],
  ['t', 'How do you evaluate an `SQLException` correctly?', 'By the SQL state, five characters that are standardised. The first two are the class: 08 connection, 22 data, 23 integrity, 40 rollback, 42 syntax or missing object. A duplicate is 23505, which I translate into “already exists” with status 409. For class 40 I repeat the entire transaction, a few times with a short pause, since the database has already rolled it back. Class 42 is a bug or a missing migration.\nThe manufacturer’s error code is more exact but not portable; for MySQL, which reports 23000 for many cases, I need it: 1062 is a duplicate. Messages are for the log, not for decisions or for the user, as they reveal table names. With batches I also look at getNextException and BatchUpdateException.getUpdateCounts. Spring translates all this into its own hierarchy, for example DuplicateKeyException.'],
  ['t', 'What happens if a developer forgets to close connections?', 'With a pool of ten connections nothing is noticed at first. Each forgotten close takes one connection out of circulation. After the tenth, every further request waits for a free connection until the time limit of the pool, 30 seconds with HikariCP, and then fails with a timeout. The database itself is idle, and that is the typical picture: the application stands still, the database has nothing to do. A restart “helps” for some hours.\nThe search: switch on leakDetectionThreshold in HikariCP, which logs the stack trace of the place where a connection was borrowed and not returned in time. The cure is try-with-resources for connection, statement and result, or using JdbcClient or Spring’s transaction management, which return the connection themselves. In addition, long transactions with an HTTP call inside have the same effect although nothing was forgotten.'],
  ['t', 'How do you map SQL types to Java types? Where are the traps?', 'Numbers: INT and BIGINT to int and long, NUMERIC always to BigDecimal, since double cannot represent decimal fractions exactly. Texts are simple. For dates I use java.time through getObject(column, LocalDate.class) and setObject; for moments TIMESTAMP WITH TIME ZONE and OffsetDateTime. java.sql.Timestamp converts with the default zone of the JVM and has caused many errors of an hour when the server and laptop have different zones.\nThe second trap is NULL: getInt and getBoolean return 0 and false, so wasNull or getObject(column, Integer.class) is needed; and assigning a null Integer to an int gives a NullPointerException. Third: enum values I store as text and not as ordinal, because inserting a new constant would shift everything. Large objects are read as streams so that they do not fill the heap.'],
  ['t', 'Why does JDBC consist of interfaces, and what is the consequence for tests and design?', 'So that programs do not depend on a manufacturer: my code knows java.sql.Connection, and the driver jar provides PgConnection or JdbcConnection. The driver is discovered through the ServiceLoader. The database can therefore be exchanged in principle; in practice the SQL dialect is the greater obstacle.\nThe same structure is useful in the application: a repository depends on DataSource, also an interface. In production there is a HikariCP pool behind it, in tests a DataSource for a container, and in between proxies can be inserted that log queries or route between primary and replica. I would not mock Connection and ResultSet in tests, because such a test repeats my assumptions about the driver; a real database in a container costs little and finds real errors.'],
  ['t', 'Which time limits exist around a database access, and how do you set them?', 'Four: the connect timeout for opening the connection; the socket timeout for waiting for an answer; the query timeout, set by setQueryTimeout or on the server with statement_timeout; and the time limit of the pool while waiting for a free connection. The defaults of the first two are often unlimited, so that a silently broken connection can block a thread for hours. I set them in the URL and the pool configuration.\nThe values must fit together: the query limit is the smallest, so that the database cancels cleanly and reports a clear error; the socket limit is larger as a safety net; and everything together remains below the limit of the HTTP request, otherwise work continues for somebody who has already gone. Reports with longer queries get their own pool or their own limit instead of general large values.'],
  ['t', 'What does `setFetchSize` do in different databases?', 'It is a hint about how many rows the driver should get per round trip. In Oracle the default is 10, so with a million rows there are 100,000 round trips; a value of a few hundred makes exports much faster. In PostgreSQL the default is “all at once”, and the fetch size only works if auto-commit is off and the result set is forward-only; then the driver uses a cursor. In MySQL, too, everything is loaded by default; streaming needs Integer.MIN_VALUE as a special value, or useCursorFetch=true with a normal size.\nThe value is a compromise: large means few round trips and much memory, small the reverse. For lists on web pages it hardly matters, there LIMIT is decisive. For exports and batch jobs I set it explicitly and check by the memory use that it really has an effect, because it is only a hint and is ignored silently.'],
  ['t', 'What would you use JDBC metadata for? Name an example and a trap.', 'ResultSetMetaData describes the columns of a result: number, label, type. With that I can write a generic CSV export or an admin tool that shows any query without knowing the table. DatabaseMetaData describes the database itself: product, version, tables, columns, keys and which isolation levels are supported. Migration tools, schema validation and code generators work with it.\nTraps: getColumnName returns the original name, only getColumnLabel knows the alias. Databases store unquoted names differently, H2 and Oracle in capitals, PostgreSQL in small letters, so a search for the table “Orders” can come up empty. Calls to DatabaseMetaData can trigger rather expensive queries on system tables, so the result should be cached. And a generic tool must never build table names from user input without checking them against this list.'],
  ['c', 'Named parameters', 'JDBC knows only `?`. Write `class Named` with `record Parsed(String sql, List<String> names) {}` (nested) and `static Parsed parse(String sql)`: replace `:name` (letters, digits, `_`) by `?` and collect the names in order (repetitions included). Do **not** replace inside `\'…\'` literals (with `\'\'` as an escaped quote), and leave PostgreSQL’s cast `::text` alone.',
    `import java.util.*;

class Named {
    record Parsed(String sql, List<String> names) {}
    static Parsed parse(String sql) {
        List<String> names = new ArrayList<>();
        var m = java.util.regex.Pattern.compile(":(\\\\w+)").matcher(sql);
        while (m.find()) names.add(m.group(1));
        return new Parsed(sql.replaceAll(":\\\\w+", "?"), names);
    }
}`,
    `var p = Named.parse("select * from t where a = :a and b > :min_b or a = :a");
checkEq("select * from t where a = ? and b > ? or a = ?", p.sql(), "replaced");
checkEq(List.of("a", "min_b", "a"), p.names(), "names in order");
p = Named.parse("select ':no', 'it''s :no' from t where x = :x");
checkEq("select ':no', 'it''s :no' from t where x = ?", p.sql(), "literals stay");
checkEq(List.of("x"), p.names(), "only the real one");
p = Named.parse("select id::text from t where d = :d::date");
checkEq("select id::text from t where d = ?::date", p.sql(), "casts stay");
checkEq(List.of("d"), p.names(), "cast is no parameter");
checkEq("select 1", Named.parse("select 1").sql(), "nothing to do");
checkEq("(?,?)", Named.parse("(:a,:b)").sql(), "without blanks");
checkEq("a : b", Named.parse("a : b").sql(), "a lone colon");`,
    `import java.util.*;

class Named {
    record Parsed(String sql, List<String> names) {}

    static Parsed parse(String sql) {
        StringBuilder out = new StringBuilder();
        List<String> names = new ArrayList<>();
        boolean literal = false;
        int i = 0;
        while (i < sql.length()) {
            char c = sql.charAt(i);
            if (c == '\\'') literal = !literal;                       // '' switches twice, so it needs no special case
            if (literal || c != ':') { out.append(c); i++; continue; }
            if (i + 1 < sql.length() && sql.charAt(i + 1) == ':') { out.append("::"); i += 2; continue; }
            int end = i + 1;
            while (end < sql.length() && (Character.isLetterOrDigit(sql.charAt(end)) || sql.charAt(end) == '_')) end++;
            if (end == i + 1) { out.append(c); i++; continue; }
            names.add(sql.substring(i + 1, end));
            out.append('?');
            i = end;
        }
        return new Parsed(out.toString(), names);
    }
}`],
  ['c', 'What to do with an SQLException', 'Write `class SqlErrors` with `static String advice(java.sql.SQLException e)`: by SQL state `"conflict"` for 23505 (also vendor code 1062 with state 23000), `"invalid"` for the rest of class 23 and for class 22, `"retry"` for class 40, `"unavailable"` for class 08, `"bug"` for class 42, otherwise `"unknown"` (also for a `null` state). If the exception itself is unknown, look at the `getNextException()` chain and return the first known advice.',
    `import java.sql.SQLException;

class SqlErrors {
    static String advice(SQLException e) {
        return e.getSQLState().startsWith("23") ? "conflict" : "unknown";
    }
}`,
    `java.util.function.Function<String, java.sql.SQLException> ex = s -> new java.sql.SQLException("m", s);
checkEq("conflict", SqlErrors.advice(ex.apply("23505")), "duplicate");
checkEq("conflict", SqlErrors.advice(new java.sql.SQLException("Duplicate entry", "23000", 1062)), "MySQL duplicate");
checkEq("invalid", SqlErrors.advice(new java.sql.SQLException("null", "23000", 1048)), "MySQL not null");
checkEq("invalid", SqlErrors.advice(ex.apply("23502")), "not null"); checkEq("invalid", SqlErrors.advice(ex.apply("22001")), "too long");
checkEq("retry", SqlErrors.advice(ex.apply("40001")), "serialisation"); checkEq("retry", SqlErrors.advice(ex.apply("40P01")), "deadlock");
checkEq("unavailable", SqlErrors.advice(ex.apply("08006")), "connection"); checkEq("bug", SqlErrors.advice(ex.apply("42P01")), "missing table");
checkEq("unknown", SqlErrors.advice(ex.apply("99999")), "unknown"); checkEq("unknown", SqlErrors.advice(ex.apply(null)), "null state");
java.sql.SQLException batch = ex.apply(null);
batch.setNextException(ex.apply("XX000")); batch.setNextException(ex.apply("23505"));
checkEq("conflict", SqlErrors.advice(batch), "chain is searched");`,
    `import java.sql.SQLException;

class SqlErrors {
    static String advice(SQLException e) {
        for (SQLException x = e; x != null; x = x.getNextException()) {
            String a = one(x);
            if (!a.equals("unknown")) return a;
        }
        return "unknown";
    }

    private static String one(SQLException e) {
        String state = e.getSQLState();
        if (state == null || state.length() < 2) return "unknown";
        if (state.equals("23505") || state.equals("23000") && e.getErrorCode() == 1062) return "conflict";
        return switch (state.substring(0, 2)) {
            case "22", "23" -> "invalid";
            case "40" -> "retry";
            case "08" -> "unavailable";
            case "42" -> "bug";
            default -> "unknown";
        };
    }
}`],
  ['c', 'Rows to objects, one-to-many', 'A join returns flat rows: `Map<String, Object>` with `"order_id"` (Integer), `"customer"` (String), `"item"` (String, `null` for an order without lines) and `"qty"` (Integer). Write `class Orders` with `record Line(String item, int qty) {}`, `record Order(int id, String customer, List<Line> lines) {}` (both nested) and `static List<Order> group(List<Map<String, Object>> rows)`. Each order appears once, in the order of first appearance, even if the rows of an order are **not** adjacent; the lists are unmodifiable.',
    `import java.util.*;

class Orders {
    record Line(String item, int qty) {}
    record Order(int id, String customer, List<Line> lines) {}
    static List<Order> group(List<Map<String, Object>> rows) {
        List<Order> out = new ArrayList<>();
        for (var r : rows) out.add(new Order((Integer) r.get("order_id"), (String) r.get("customer"), List.of(new Line((String) r.get("item"), (Integer) r.get("qty")))));
        return out;
    }
}`,
    `Function<Object[], Map<String, Object>> row = v -> { Map<String, Object> m = new HashMap<>(); m.put("order_id", v[0]); m.put("customer", v[1]); m.put("item", v[2]); m.put("qty", v[3]); return m; };
var rows = List.of(row.apply(new Object[]{7, "Ana", "tea", 2}), row.apply(new Object[]{3, "Ben", null, null}),
    row.apply(new Object[]{7, "Ana", "cake", 1}), row.apply(new Object[]{5, "Ana", "tea", 1}));
var orders = Orders.group(rows);
checkEq(List.of(7, 3, 5), orders.stream().map(Orders.Order::id).toList(), "one per order, first appearance");
checkEq(List.of(new Orders.Line("tea", 2), new Orders.Line("cake", 1)), orders.get(0).lines(), "lines collected");
checkEq(List.of(), orders.get(1).lines(), "left join without lines");
checkEq("Ana", orders.get(2).customer(), "customer");
checkEq(List.of(), Orders.group(List.of()), "no rows");
boolean refused = false;
try { orders.get(0).lines().add(new Orders.Line("x", 1)); } catch (UnsupportedOperationException e) { refused = true; }
check(refused, "lines unmodifiable");`,
    `import java.util.*;

class Orders {
    record Line(String item, int qty) {}
    record Order(int id, String customer, List<Line> lines) {}

    static List<Order> group(List<Map<String, Object>> rows) {
        Map<Integer, String> customers = new LinkedHashMap<>();
        Map<Integer, List<Line>> lines = new HashMap<>();
        for (Map<String, Object> r : rows) {
            Integer id = (Integer) r.get("order_id");
            customers.putIfAbsent(id, (String) r.get("customer"));
            List<Line> l = lines.computeIfAbsent(id, k -> new ArrayList<>());
            if (r.get("item") != null) l.add(new Line((String) r.get("item"), (Integer) r.get("qty")));
        }
        return customers.entrySet().stream()
                .map(e -> new Order(e.getKey(), e.getValue(), List.copyOf(lines.get(e.getKey())))).toList();
    }
}`],
],
'jdbc-transactions-batch': [
  ['m', 'How does a transaction begin in JDBC?', ['With the first statement after `setAutoCommit(false)`', 'With `connection.begin()`', 'With `commit()`', 'With `new Transaction()`'], 0, 'There is no begin method.'],
  ['m', 'What is the initial state of a new JDBC connection?', ['Auto-commit off', 'Auto-commit on', 'It depends on the table', 'Read-only'], 1, 'Each statement is its own transaction.'],
  ['m', 'For which exceptions must a transaction be rolled back?', ['Only SQLException', 'Only checked ones', 'For every one, also a NullPointerException', 'Only for deadlocks'], 2, 'Otherwise half of the work could be committed.'],
  ['m', 'What happens if a connection with an open transaction is closed without commit?', ['Always commit', 'Always rollback', 'An exception in every driver', 'JDBC does not specify it; the drivers differ'], 3, 'Oracle’s driver commits, others roll back.'],
  ['m', 'What does `c.rollback(savepoint)` do?', ['It undoes everything after the savepoint; the transaction stays open', 'It ends the transaction', 'It undoes everything before the savepoint', 'It commits everything before it'], 0, 'The final commit still decides.'],
  ['m', 'What happens in PostgreSQL after an error inside a transaction?', ['Nothing special', 'Further statements are refused until rollback or rollback to a savepoint', 'It commits automatically', 'The connection closes'], 1, 'SQL state 25P02.'],
  ['m', 'What is the default isolation level of PostgreSQL?', ['Serializable', 'Repeatable read', 'Read committed', 'Read uncommitted'], 2, 'MySQL’s InnoDB uses repeatable read.'],
  ['m', 'What must be repeated after a deadlock?', ['The last statement', 'The commit', 'Nothing', 'The whole transaction from the first read on'], 3, 'It was rolled back, and the values read are out of date.'],
  ['m', 'Why is a batch faster?', ['Fewer network round trips', 'It uses several threads', 'It switches off constraints', 'It does not write a log'], 0, 'Rows travel together in blocks.'],
  ['m', 'Which switch makes batches effective in MySQL’s driver?', ['useBatch=true', 'rewriteBatchedStatements=true', 'fetchSize=1000', 'autoReconnect=true'], 1, 'Without it, rows are sent one by one.'],
  ['m', 'What does -3 in `getUpdateCounts()` mean?', ['Three rows changed', 'Worked, number unknown', 'This entry has failed', 'The batch was empty'], 2, 'Statement.EXECUTE_FAILED; -2 is SUCCESS_NO_INFO.'],
  ['m', 'What is typically forgotten in batch loops?', ['To close the JVM', 'To sort the rows', 'To set a fetch size', 'To send the remainder after the loop'], 3, 'With 2300 rows and blocks of 1000, 300 would be missing.'],
  ['m', 'How do you read the id of a row just inserted?', ['`getGeneratedKeys()`', '`select max(id)`', '`getUpdateCount()`', '`select count(*)`'], 0, 'max(id) is a race with other transactions.'],
  ['m', 'Why does Hibernate not use insert batches with IDENTITY keys?', ['The driver forbids it', 'It needs the id immediately after each insert', 'IDENTITY is not unique', 'IDENTITY needs a savepoint'], 1, 'With a sequence it knows the ids beforehand.'],
  ['m', 'Why is escaping quotation marks by hand not enough against SQL injection?', ['It is too slow', 'JDBC forbids it', 'Attacks in a numeric position need no quotation mark', 'Quotation marks are harmless'], 2, 'where id = 5 or 1=1.'],
  ['m', 'How do you make `order by` safe if the column comes from the user?', ['`order by ?`', 'Double the quotation marks', 'Convert to upper case', 'Select from an allow-list of fixed pieces of SQL'], 3, 'A ? would sort by a constant.'],
  ['m', 'What does `?` with `LIKE` not protect from?', ['Wildcards `%` and `_` in the input', 'Injection of a second statement', 'Quotation marks', 'Comments with --'], 0, 'They must additionally be escaped if they are meant literally.'],
  ['m', 'Which solution of the lost update is the simplest for a stock counter?', ['synchronized in Java', '`set stock = stock - 1 where id = ? and stock > 0`', 'Read uncommitted', 'A longer transaction'], 1, 'One atomic statement; 0 changed rows means sold out.'],
  ['m', 'Why should you not send an e-mail inside a transaction that may be repeated?', ['SMTP needs auto-commit', 'E-mails lock tables', 'It would be sent several times, and even after a rollback', 'The driver blocks port 25'], 2, 'Write an outbox row instead.'],
  ['m', 'How do you reduce deadlocks between transfers?', ['With more threads', 'With larger batches', 'With auto-commit on', 'By always locking accounts in the same order'], 3, 'Then no cycle of waiting can arise.'],
  ['o', `try (var c = java.sql.DriverManager.getConnection("jdbc:h2:mem:"); var st = c.createStatement()) {
    st.execute("create table t(id int)");
    c.setAutoCommit(false);
    st.executeUpdate("insert into t values (1)");
    var sp = c.setSavepoint();
    st.executeUpdate("insert into t values (2)");
    c.rollback(sp);
    st.executeUpdate("insert into t values (3)");
    c.commit();
    c.rollback();
    var rs = st.executeQuery("select id from t order by id");
    while (rs.next()) System.out.print(rs.getInt(1) + " ");
    System.out.println();
}`, ['1 3', '1 2 3', '3', '1'], 0, 'Only what came after the savepoint is undone; the rollback after the commit has nothing left to do.', { lib: 'JDBC (H2 database)' }],
  ['o', `try (var c = java.sql.DriverManager.getConnection("jdbc:h2:mem:"); var st = c.createStatement()) {
    st.execute("create table a(n int check (n >= 0))");
    st.execute("insert into a values (10), (0)");
    c.setAutoCommit(false);
    try {
        st.executeUpdate("update a set n = n + 5");
        st.executeUpdate("update a set n = n - 7");
        c.commit();
    } catch (java.sql.SQLException e) { c.rollback(); System.out.print("rollback "); }
    var rs = st.executeQuery("select sum(n) from a"); rs.next();
    System.out.println(rs.getInt(1));
}`, ['6', 'rollback 10', 'rollback 20', 'rollback 13'], 1, '0 + 5 - 7 is negative, so the first update is undone as well.', { lib: 'JDBC (H2 database)' }],
  ['o', `try (var c = java.sql.DriverManager.getConnection("jdbc:h2:mem:"); var st = c.createStatement()) {
    st.execute("create table t(id int)");
    try (var ps = c.prepareStatement("insert into t values (?)")) {
        for (int i = 1; i <= 7; i++) {
            ps.setInt(1, i); ps.addBatch();
            if (i % 3 == 0) System.out.print(ps.executeBatch().length + " ");
        }
    }
    var rs = st.executeQuery("select count(*) from t"); rs.next();
    System.out.println(rs.getInt(1));
}`, ['3 3 1 7', '3 3 7', '3 3 6', '7 7'], 2, 'The remainder was forgotten: row 7 was collected but never sent.', { lib: 'JDBC (H2 database)' }],
  ['o', `try (var c = java.sql.DriverManager.getConnection("jdbc:h2:mem:"); var st = c.createStatement()) {
    st.execute("create table t(id int generated always as identity primary key, n varchar(9))");
    try (var ps = c.prepareStatement("insert into t(n) values (?)", new String[]{"id"})) {
        for (String s : List.of("a", "b", "c")) { ps.setString(1, s); ps.addBatch(); }
        ps.executeBatch();
        var k = ps.getGeneratedKeys();
        int sum = 0; while (k.next()) sum += k.getInt(1);
        System.out.println(sum);
    }
}`, ['3', '1', '0', '6'], 3, 'One key per row: 1 + 2 + 3.', { lib: 'JDBC (H2 database)' }],
  ['o', `String name = "ana' --";
String sql = "select * from users where name = '" + name + "' and pw = 'x'";
int comment = sql.indexOf("--");
System.out.println(sql.substring(sql.indexOf("name"), comment).trim());`, ["name = 'ana'", "name = 'ana' --' and pw = 'x'", "name = 'ana' and pw = 'x'", "name = ana"], 0, 'Everything after -- is a comment: the password check has disappeared.'],
  ['o', `try (var c = java.sql.DriverManager.getConnection("jdbc:h2:mem:"); var st = c.createStatement()) {
    st.execute("create table u(id int, n varchar(20))");
    st.execute("insert into u values (1, 'ana'), (2, 'ben'), (3, 'cleo')");
    String in = "1 or 1=1";
    var rs = st.executeQuery("select count(*) from u where id = " + in); rs.next();
    System.out.print(rs.getInt(1) + " ");
    try (var ps = c.prepareStatement("select count(*) from u where n = ?")) {
        ps.setString(1, "ana' or '1'='1");
        var r2 = ps.executeQuery(); r2.next();
        System.out.println(r2.getInt(1));
    }
}`, ['1 0', '3 0', '3 3', '1 1'], 1, 'Concatenated, the input changes the condition; bound, it is just an unusual name.', { lib: 'JDBC (H2 database)' }],
  ['o', `int attempts = 0;
String result = null;
String[] states = {"40001", "40P01", "23505", "40001"};
while (result == null) {
    String s = states[attempts++];
    if (!s.startsWith("40")) result = "gave up at " + s;
}
System.out.println(attempts + " " + result);`, ['4 gave up at 40001', '2 gave up at 40P01', '3 gave up at 23505', '1 gave up at 40001'], 2, 'Class 40 is repeated; a duplicate would fail again, so it is not.'],
  ['o', `try (var c = java.sql.DriverManager.getConnection("jdbc:h2:mem:"); var st = c.createStatement()) {
    st.execute("create table t(id int primary key)");
    try (var ps = c.prepareStatement("insert into t values (?)")) {
        for (int i : new int[]{1, 1, 2}) { ps.setInt(1, i); ps.addBatch(); }
        ps.executeBatch();
    } catch (java.sql.BatchUpdateException e) { System.out.print(Arrays.toString(e.getUpdateCounts()) + " "); }
    var rs = st.executeQuery("select count(*) from t"); rs.next();
    System.out.println(rs.getInt(1));
}`, ['[1] 1', '[1, -3] 1', '[-3, -3, -3] 0', '[1, -3, 1] 2'], 3, 'H2 continues after the error; -3 marks the failed entry. With auto-commit on, the other rows are stored.', { lib: 'JDBC (H2 database)' }],
  ['o', `Map<String, String> sort = Map.of("name", "name asc", "newest", "created desc");
for (String wish : List.of("newest", "id; drop table t", "name"))
    System.out.print(sort.getOrDefault(wish, "id") + " | ");
System.out.println();`, ['created desc | id | name asc |', 'newest | id; drop table t | name |', 'created desc | null | name asc |', 'created desc | id; drop table t | name asc |'], 0, 'The input only selects; it never becomes part of the SQL.'],
  ['o', `String url = "jdbc:h2:mem:iso;DB_CLOSE_DELAY=-1";
try (var a = java.sql.DriverManager.getConnection(url); var b = java.sql.DriverManager.getConnection(url)) {
    a.createStatement().execute("create table t(id int)");
    a.setAutoCommit(false);
    a.createStatement().executeUpdate("insert into t values (1)");
    for (int i = 0; i < 2; i++) {
        for (var c : List.of(a, b)) {
            var rs = c.createStatement().executeQuery("select count(*) from t"); rs.next();
            System.out.print(rs.getInt(1) + " ");
        }
        a.commit();
    }
    System.out.println();
}`, ['1 1 1 1', '1 0 1 1', '0 0 1 1', '1 0 1 0'], 1, 'Your own transaction sees its changes; others only after the commit.', { lib: 'JDBC (H2 database)' }],
  ['o', `class Conn implements AutoCloseable {
    void work(boolean ok) { System.out.print("work "); if (!ok) throw new RuntimeException("npe"); }
    void commit() { System.out.print("commit "); }
    void rollback() { System.out.print("rollback "); }
    public void close() { System.out.print("close "); }
}
public class Main {
    static void tx(boolean ok) {
        try (Conn c = new Conn()) {
            try { c.work(ok); c.commit(); }
            catch (RuntimeException e) { c.rollback(); throw e; }
        }
    }
    public static void main(String[] args) {
        tx(true);
        try { tx(false); } catch (RuntimeException e) { System.out.println(e.getMessage()); }
    }
}`, ['work commit close work close rollback npe', 'work commit work rollback npe close', 'work commit close work rollback close npe', 'work commit close work commit rollback close npe'], 2, 'Rollback happens while the connection is still open; closing follows.'],
  ['o', `String typed = "50%_off";
String p = typed.replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%";
System.out.println(p + " " + "a!b".replace("!", "!!"));`, ['50%_off% a!b', '50!%_off% a!!b', '50%%__off% a!!b', '50!%!_off% a!!b'], 3, 'First the escape character itself, then the wildcards; the last % is deliberate.'],
  ['t', 'Write (in words) a money transfer with plain JDBC and explain every step.', 'I get one connection and switch auto-commit off. Then update account set balance = balance - ? where id = ? and balance >= ?; if executeUpdate returns 0, there is not enough money or no such account, and I throw. Then the credit on the same connection, again with a check of the number. The last line of the try is commit. In the catch for Throwable I call rollback, add a possible second exception as suppressed, and throw the first one again. In the finally auto-commit is restored, and try-with-resources returns the connection.\nThe condition in the update prevents a negative balance even with parallel transfers, without reading first. I process the accounts in ascending order of id, so that two opposite transfers cannot produce a deadlock. If the database reports class 40 all the same, I repeat the whole transaction a few times. Amounts are BigDecimal or cents as long.'],
  ['t', 'What is a savepoint, and when do you need one?', 'A mark inside a transaction. rollback(savepoint) undoes everything after it, while the earlier work and the transaction remain. It is useful for imports in which single faulty rows are to be skipped, and for optional parts, such as an audit entry that may fail. In PostgreSQL it is necessary as soon as you want to continue after an expected error, since any error blocks the entire transaction with 25P02; H2, MySQL and Oracle undo only the statement. Tests on H2 do not reveal this difference.\nA savepoint is not an independent transaction: if the outer transaction is rolled back, the part is gone too. Spring’s NESTED uses savepoints, whereas REQUIRES_NEW uses a second connection. As each savepoint costs a round trip, I set one per block and not per row, or avoid the error with on conflict do nothing.'],
  ['t', 'You are to import 5 million rows from a CSV file. How do you proceed?', 'Read the file as a stream, never entirely into memory. Insert with a PreparedStatement in batches of about 1000, with auto-commit off, and commit after perhaps 10,000 to 50,000 rows, so that the log and the locks do not grow without limit. In the URL reWriteBatchedInserts=true for PostgreSQL or rewriteBatchedStatements=true for MySQL. The remainder after the loop must not be forgotten. For really large quantities COPY in PostgreSQL or LOAD DATA in MySQL is many times faster.\nFor errors I use a staging table without constraints: load everything, check with SQL, transfer the good rows with insert … select … on conflict, write the bad ones to an error table with line number. The import must be repeatable, so I remember the last committed position or use a unique key. Afterwards ANALYZE, so that the planner knows the new sizes.'],
  ['t', 'Explain SQL injection to a trainee, with example and defence.', 'If I build SQL by joining text, the database receives one string and cannot distinguish my command from the visitor’s input. With the query “where name = ’” + name + “’” somebody enters ana’ -- and thereby closes the quotation mark and turns the rest, such as the password check, into a comment. With union select he reads other tables. So input became program.\nThe defence is to send both separately: a PreparedStatement with question marks. The server parses the command first, the values come later and stay values. For table and column names that does not work; there the input only selects from a fixed list. In addition: a database user with few rights, no SQL in error messages, and a static analysis in the build that reports concatenation. Escaping by hand is not a defence; in a numeric position the attacker does not even need a quotation mark. The same is true for JPQL and native queries.'],
  ['t', 'Which isolation levels do you know, and which would you use?', 'Four: read uncommitted permits dirty reads. Read committed shows only committed data, but two queries can differ. Repeatable read works, in PostgreSQL and MySQL, on a snapshot of the beginning. Serializable gives a result as if everything ran one after the other. The defaults are read committed in PostgreSQL, Oracle and SQL Server, and repeatable read in MySQL.\nI normally stay with the default and protect the critical place directly: a single update with a condition, a version column, a unique constraint, or select for update. Repeatable read I take for reports that ask several queries and must fit together. Serializable is worth it for rules across several rows, for example “at least one doctor on call”, and then the application must be able to repeat after 40001. The level belongs to the connection and must be reset in the pool.'],
  ['t', 'How do you implement repetition after deadlocks correctly?', 'Outside the transaction, around the entire unit of work: begin, read, decide, write, commit. I catch the exception, check the SQL state for class 40, and start anew, three to five times at most. Between the attempts there is a pause that grows exponentially with a random part, so that the opponents do not meet again in step. All other errors are passed on immediately, since a duplicate would fail a second time as well.\nThe work must be repeatable: no e-mail, no HTTP call, no change to objects in memory that survives the first attempt. In Spring the retry must lie outside @Transactional, that is, its proxy must be the outer one; otherwise it repeats within a transaction that is already marked for rollback. I count the repetitions as a metric: if there are many, the order of locking or the length of the transactions has to be improved.'],
  ['t', 'Which ways of generating primary keys do you know, and how do you get the key in Java?', 'Identity column: the database assigns the number when inserting, and JDBC returns it by getGeneratedKeys, if I name the column when preparing. Sequence: I ask for the number beforehand, also in blocks of 50, so that hardly any round trip is needed; that suits batches and Hibernate. UUID: I create it in Java, need no question at all, and can link parent and child rows immediately. Version 7 begins with the time and is kinder to the B-tree than the random version 4.\nselect max(id) is wrong, since another transaction can insert in between. In PostgreSQL I like insert … returning, which also delivers default values such as created_at. Gaps in the numbers are normal, because rollbacks do not give numbers back; for invoice numbers without gaps a counter table with a lock is needed, which costs throughput.'],
  ['t', 'Why should transactions be short, and what does not belong inside?', 'An open transaction occupies a connection of the pool, holds locks on the changed rows, and prevents the database from tidying up old row versions, VACUUM in PostgreSQL. If a transaction waits two seconds for a payment provider, then with ten connections only five such requests per second are possible, and everyone who wants the same row waits as well. A slow foreign service thus brings your entire application to a standstill.\nTherefore no HTTP calls, no e-mail, no waiting for users and no long calculations inside. The order is: collect and check data, open the transaction, write, commit, then call others. If something has to follow with certainty, I write an outbox row in the same transaction, and a separate process sends it. For long imports I commit in portions. A limit such as idle_in_transaction_session_timeout helps to find offenders.'],
  ['t', 'An `executeBatch` throws a `BatchUpdateException`. How do you find out what happened, and what do you do?', 'getUpdateCounts returns an array: numbers from 0 are successes, -2 success without a number, -3 failure. If the array is shorter than the batch, the driver stopped at the first error, and its length shows the position. The cause itself is in the exception or in getNextException, there I look at the SQL state. Whether processing continues after an error is up to the driver: H2 and MySQL continue by default, PostgreSQL does not.\nThen it is a question of requirements. If everything is to be atomic: rollback, report, done. If faulty rows may be skipped, I set a savepoint before each block, go back to it after an error, and insert this one block row by row, logging the bad rows. So the normal case remains fast. Often checks before inserting or on conflict do nothing make the special case superfluous.'],
  ['t', 'What does Spring’s `@Transactional` do in terms of JDBC?', 'Before the method the proxy gets a connection from the DataSource, calls setAutoCommit(false), sets the isolation level or read-only if desired, and stores the connection in a ThreadLocal. JdbcTemplate, JPA and others look there and thus use the same connection. After the method follows commit, and after a RuntimeException or an Error rollback; checked exceptions commit by default, which surprises many people. Finally the connection is reset and returned.\nFrom this the well-known traps can be derived: a call within the same class goes past the proxy, so there is no transaction. A new thread has a different ThreadLocal and is outside. A caught exception does not lead to a rollback. REQUIRES_NEW needs a second connection while the first waits, which can lead to a deadlock in the pool. NESTED uses a savepoint.'],
  ['c', 'Safe ORDER BY', 'Write `class Sorting` with `static String orderBy(String input, Map<String, String> allowed)`. `input` looks like `"name,-price"`: comma separated wishes, a leading `-` means descending. Blanks around the parts are ignored. For each known key, take the column from `allowed` with ` asc` or ` desc`. Unknown keys → `IllegalArgumentException` (the message contains the key). `null` or blank → `""`. A column that appears twice counts only the first time. Result, for example: `" order by p.name asc, p.price desc"`.',
    `import java.util.*;

class Sorting {
    static String orderBy(String input, Map<String, String> allowed) {
        return " order by " + input;
    }
}`,
    `var ok = Map.of("name", "p.name", "price", "p.price", "title", "p.name");
checkEq(" order by p.name asc, p.price desc", Sorting.orderBy("name,-price", ok), "two columns");
checkEq(" order by p.price asc", Sorting.orderBy("  price ", ok), "blanks");
checkEq(" order by p.name desc, p.price asc", Sorting.orderBy(" -name , price", ok), "blanks between");
checkEq("", Sorting.orderBy(null, ok), "null"); checkEq("", Sorting.orderBy("  ", ok), "blank");
checkEq(" order by p.name asc", Sorting.orderBy("name,-name", ok), "first wins");
checkEq(" order by p.name asc", Sorting.orderBy("name,-title", ok), "same column under two keys");
String msg = null;
try { Sorting.orderBy("name,id; drop table p", ok); } catch (IllegalArgumentException e) { msg = e.getMessage(); }
check(msg != null && msg.contains("id; drop table p"), "unknown key refused");
boolean refused = false;
try { Sorting.orderBy("NAME", ok); } catch (IllegalArgumentException e) { refused = true; }
check(refused, "exact keys only");`,
    `import java.util.*;

class Sorting {
    static String orderBy(String input, Map<String, String> allowed) {
        if (input == null || input.isBlank()) return "";
        Map<String, String> direction = new LinkedHashMap<>();
        for (String part : input.split(",")) {
            String key = part.strip();
            boolean desc = key.startsWith("-");
            if (desc) key = key.substring(1).strip();
            String column = allowed.get(key);
            if (column == null) throw new IllegalArgumentException("cannot sort by: " + key);
            direction.putIfAbsent(column, desc ? "desc" : "asc");
        }
        StringJoiner out = new StringJoiner(", ", " order by ", "");
        direction.forEach((c, d) -> out.add(c + " " + d));
        return out.toString();
    }
}`],
  ['c', 'Batcher', 'Write `class Batcher<T> implements AutoCloseable` with constructor `Batcher(int size, Consumer<List<T>> sink)`. `add(T item)` collects; as soon as `size` items are there, they go to the `sink` as an unmodifiable list. `close()` sends the remainder (but never an empty block) and may be called twice. `int blocks()` returns the number of blocks sent. `add` after `close` → `IllegalStateException`; `size < 1` → `IllegalArgumentException`. Later changes must not alter blocks already sent.',
    `import java.util.*;
import java.util.function.*;

class Batcher<T> implements AutoCloseable {
    Batcher(int size, Consumer<List<T>> sink) { }
    void add(T item) { }
    int blocks() { return 0; }
    public void close() { }
}`,
    `List<List<Integer>> sent = new ArrayList<>();
var b = new Batcher<Integer>(3, sent::add);
for (int i = 1; i <= 7; i++) b.add(i);
checkEq(List.of(List.of(1, 2, 3), List.of(4, 5, 6)), sent, "full blocks"); checkEq(2, b.blocks(), "two blocks");
b.close(); b.close();
checkEq(List.of(List.of(1, 2, 3), List.of(4, 5, 6), List.of(7)), sent, "remainder once"); checkEq(3, b.blocks(), "three blocks");
boolean refused = false;
try { b.add(8); } catch (IllegalStateException e) { refused = true; }
check(refused, "closed");
sent.clear();
try (var c = new Batcher<Integer>(2, sent::add)) { c.add(1); c.add(2); }
checkEq(List.of(List.of(1, 2)), sent, "no empty block");
boolean unmod = false;
try { sent.get(0).add(9); } catch (UnsupportedOperationException e) { unmod = true; }
check(unmod, "unmodifiable");
boolean bad = false;
try { new Batcher<Integer>(0, x -> {}); } catch (IllegalArgumentException e) { bad = true; }
check(bad, "size checked");`,
    `import java.util.*;
import java.util.function.*;

class Batcher<T> implements AutoCloseable {
    private final int size;
    private final Consumer<List<T>> sink;
    private final List<T> buffer = new ArrayList<>();
    private int blocks;
    private boolean closed;

    Batcher(int size, Consumer<List<T>> sink) {
        if (size < 1) throw new IllegalArgumentException("size " + size);
        this.size = size;
        this.sink = Objects.requireNonNull(sink);
    }

    void add(T item) {
        if (closed) throw new IllegalStateException("closed");
        buffer.add(item);
        if (buffer.size() == size) flush();
    }

    int blocks() { return blocks; }

    private void flush() {
        List<T> block = List.copyOf(buffer);
        buffer.clear();
        blocks++;
        sink.accept(block);
    }

    @Override public void close() {
        closed = true;
        if (!buffer.isEmpty()) flush();
    }
}`],
  ['c', 'Repeat a transaction', 'Write `class Retry` with the nested interface `interface Work<T> { T run() throws java.sql.SQLException; }` and `static <T> T run(int maxAttempts, Work<T> work, LongConsumer sleeper) throws java.sql.SQLException`. If `work` throws an `SQLException` with a state of class `40`, wait and repeat; pauses: 20, 40, 80 … ms, at most 200 ms, passed to `sleeper` (no pause after the last attempt). Other exceptions pass immediately. After the last attempt throw the **last** exception and attach the earlier ones as suppressed, in order.',
    `import java.sql.SQLException;
import java.util.function.LongConsumer;

class Retry {
    interface Work<T> { T run() throws SQLException; }
    static <T> T run(int maxAttempts, Work<T> work, LongConsumer sleeper) throws SQLException {
        return work.run();
    }
}`,
    `List<Long> pauses = new ArrayList<>();
int[] n = {0};
checkEq("done", Retry.run(5, () -> { if (++n[0] < 3) throw new java.sql.SQLException("c" + n[0], "40001"); return "done"; }, pauses::add), "third attempt");
checkEq(3, n[0], "attempts"); checkEq(List.of(20L, 40L), pauses, "growing pauses");
n[0] = 0; pauses.clear();
String text = "";
try { Retry.run(6, () -> { throw new java.sql.SQLException("d" + ++n[0], "40P01"); }, pauses::add); }
catch (java.sql.SQLException e) { text = e.getMessage() + Arrays.stream(e.getSuppressed()).map(Throwable::getMessage).toList(); }
checkEq("d6[d1, d2, d3, d4, d5]", text, "last one with the earlier ones");
checkEq(List.of(20L, 40L, 80L, 160L, 200L), pauses, "upper limit, none after the last");
n[0] = 0; pauses.clear();
String state = "";
try { Retry.run(5, () -> { n[0]++; throw new java.sql.SQLException("dup", "23505"); }, pauses::add); } catch (java.sql.SQLException e) { state = e.getSQLState(); }
checkEq("23505 1 []", state + " " + n[0] + " " + pauses, "duplicate is not repeated");
n[0] = 0;
try { Retry.run(5, () -> { n[0]++; throw new java.sql.SQLException("no state"); }, pauses::add); } catch (java.sql.SQLException e) { }
checkEq(1, n[0], "null state is not repeated");
n[0] = 0;
try { Retry.run(5, () -> { n[0]++; throw new IllegalStateException(); }, pauses::add); } catch (IllegalStateException e) { }
checkEq(1, n[0], "runtime exceptions pass");`,
    `import java.sql.SQLException;
import java.util.*;
import java.util.function.LongConsumer;

class Retry {
    interface Work<T> { T run() throws SQLException; }

    static <T> T run(int maxAttempts, Work<T> work, LongConsumer sleeper) throws SQLException {
        List<SQLException> earlier = new ArrayList<>();
        long pause = 20;
        for (int attempt = 1; ; attempt++) {
            try {
                return work.run();
            } catch (SQLException e) {
                boolean conflict = e.getSQLState() != null && e.getSQLState().startsWith("40");
                if (!conflict || attempt >= maxAttempts) {
                    for (SQLException old : earlier) if (old != e) e.addSuppressed(old);
                    throw e;
                }
                earlier.add(e);
                sleeper.accept(pause);
                pause = Math.min(200, pause * 2);
            }
        }
    }
}`],
],
'connection-pooling': [
  ['m', 'Why is opening a database connection expensive?', ['TCP, TLS, login and a process or thread on the server', 'Because the driver is compiled', 'Because the tables are loaded', 'Because of the garbage collector'], 0, '5 to 50 ms, often more than the query.'],
  ['m', 'What does `close()` do on a connection from HikariCP?', ['It ends the TCP connection', 'It resets the state and returns the connection to the pool', 'It commits', 'It closes the pool'], 1, 'You hold only a proxy.'],
  ['m', 'What is HikariCP’s default `maximumPoolSize`?', ['100', '50', '10', '200'], 2, 'It is enough astonishingly often.'],
  ['m', 'Which rule of thumb estimates how many connections a database can use well?', ['Number of tables × 2', 'RAM in GB × 10', 'Number of users / 10', 'Cores × 2 + number of effective disks'], 3, 'For all applications together.'],
  ['m', 'What does Little’s law say here?', ['Borrowed connections = requests per second × lease time', 'Pool = threads', 'Time = size × cores', 'Latency = 1 / size'], 0, '300/s × 8 ms = 2.4.'],
  ['m', 'What often happens if the pool is enlarged from 10 to 200?', ['Everything becomes 20 times faster', 'Throughput falls and each query takes longer', 'Nothing', 'The JVM does not start'], 1, 'The queue moves into the database, where it is more expensive.'],
  ['m', 'What does `connectionTimeout` limit?', ['The duration of a query', 'The life of a connection', 'The waiting time for a free connection from the pool', 'The TCP keepalive'], 2, '30 s by default; 1–3 s suits web requests better.'],
  ['m', 'Why should `maxLifetime` be shorter than the firewall’s idle limit?', ['So that the pool shrinks', 'For faster logins', 'So that leaks are found', 'So that the pool renews connections before someone else cuts them'], 3, 'Otherwise requests get dead connections.'],
  ['m', 'What does `leakDetectionThreshold` do?', ['It logs the stack trace of the borrower if a connection is out too long', 'It closes the connection', 'It ends the thread', 'It enlarges the pool'], 0, 'Smallest value: 2 seconds.'],
  ['m', 'What is a pool deadlock?', ['Two tables that lock each other', 'All threads hold one connection and wait for a second', 'A closed pool', 'Two pools with the same name'], 1, 'The database sees nothing of it.'],
  ['m', 'Which Spring construct often causes two connections per request?', ['`@Transactional(readOnly = true)`', '`@Repository`', '`Propagation.REQUIRES_NEW`', '`JdbcTemplate`'], 2, 'The outer transaction keeps its connection meanwhile.'],
  ['m', 'What is the smallest safe pool size for T threads that each need C connections at once?', ['T × C', 'T + C', 'C × 2 + 1', 'T × (C − 1) + 1'], 3, 'Then at least one thread can always finish.'],
  ['m', 'What does HikariCP not reset when a connection is returned?', ['A session variable set by SQL', 'Auto-commit', 'Read-only', 'The isolation level set through JDBC'], 0, 'It only knows of changes through the JDBC setters.'],
  ['m', 'What data structure does HikariCP use for its connections?', ['A synchronized ArrayList', '`ConcurrentBag` with compare-and-set and a thread-local list', 'A PriorityQueue', 'A TreeMap'], 1, 'Borrowing normally needs no lock.'],
  ['m', '20 pods with a pool of 10 each, PostgreSQL with `max_connections = 100`. What happens?', ['PostgreSQL queues them', 'The pools share', 'Some pods get “too many clients”', 'Nothing, 10 < 100'], 2, 'Count pool size times maximum number of instances.'],
  ['m', 'What does PgBouncer do in transaction mode?', ['It caches results', 'It distributes tables', 'It replaces transactions', 'It shares few real connections among many clients, per transaction'], 3, 'Session state does not survive then.'],
  ['m', 'What do virtual threads change for the connection pool?', ['The pool remains small and becomes the effective brake', 'You no longer need a pool', 'The pool must be as large as the number of threads', 'JDBC becomes non-blocking'], 0, 'The database does not grow with the threads.'],
  ['m', 'Active stays at the maximum although there is no more traffic. What is likely?', ['Too small a heap', 'A connection leak', 'A missing index', 'A normal state'], 1, 'Nobody gives the connections back.'],
  ['m', 'Why should `minimumIdle` remain equal to the maximum?', ['Otherwise the pool does not start', 'It saves licences', 'So that no connections have to be opened during a peak', 'Because of leak detection'], 2, 'Fixed size, predictable behaviour.'],
  ['m', 'An HTTP call of 400 ms runs inside a transaction. What is the best measure?', ['Pool of 200', 'A longer connectionTimeout', 'Read uncommitted', 'Move the call out of the transaction'], 3, 'The lease time falls from 408 to 8 ms.'],
  ['o', `for (double[] c : new double[][]{{500, 10}, {50, 200}, {1000, 3}})
    System.out.print((int) Math.ceil(c[0] * c[1] / 1000) + " ");
System.out.println();`, ['5 10 3', '50 10 30', '5 10 4', '5000 10000 3000'], 0, 'Requests per second × milliseconds / 1000.'],
  ['o', `int threads = 8;
for (int each = 1; each <= 3; each++)
    System.out.print(threads * (each - 1) + 1 + " ");
System.out.println();`, ['8 16 24', '1 9 17', '1 8 16', '9 17 25'], 1, 'T × (C − 1) + 1; with one connection per thread a pool of 1 is free of deadlock (though slow).'],
  ['o', `int maxConnections = 100, reserve = 10, pods = 12, surge = 3;
System.out.println((maxConnections - reserve) / pods + " " + (maxConnections - reserve) / (pods + surge));`, ['8 6', '7.5 6', '7 6', '8 7'], 2, 'During deployment 15 pods exist: 6 each is the safe value.'],
  ['o', `import java.util.*;
class Pool {
    final Deque<Integer> free = new ArrayDeque<>(List.of(1, 2, 3));
    class Lease implements AutoCloseable {
        final int id = free.pop();
        boolean closed;
        public void close() { if (!closed) { closed = true; free.push(id); } }
    }
}
public class Main {
    public static void main(String[] args) {
        Pool p = new Pool();
        try (var a = p.new Lease(); var b = p.new Lease()) { System.out.print(a.id + " " + b.id + " " + p.free.size() + " "); a.close(); }
        try (var c = p.new Lease()) { System.out.println(c.id + " " + p.free.size()); }
    }
}`, ['1 2 1 1 2', '1 2 1 3 2', '1 2 3 2 2', '1 2 1 2 2'], 3, 'a is returned first, then b on top (LIFO). The second close of a has no effect.'],
  ['o', `var s = new java.util.concurrent.Semaphore(2);
boolean a = s.tryAcquire(), b = s.tryAcquire(), c = s.tryAcquire();
s.release();
boolean d = s.tryAcquire();
System.out.println(a + " " + b + " " + c + " " + d + " " + s.availablePermits());`, ['true true false true 0', 'true true true true 0', 'true true false true 1', 'true true false false 1'], 0, 'Two places; the third fails at once, after a release there is room again.'],
  ['o', `try (var ds = new com.zaxxer.hikari.HikariDataSource()) {
    ds.setJdbcUrl("jdbc:h2:mem:q1");
    ds.setMaximumPoolSize(1);
    java.sql.Connection x, y;
    try (var c = ds.getConnection()) { x = c.unwrap(org.h2.jdbc.JdbcConnection.class); c.setAutoCommit(false); }
    try (var c = ds.getConnection()) { y = c.unwrap(org.h2.jdbc.JdbcConnection.class); System.out.println((x == y) + " " + c.getAutoCommit() + " " + y.isClosed()); }
}`, ['false true false', 'true true false', 'true false false', 'true true true'], 1, 'The same physical connection, with its state reset.', { lib: 'Hikari 7.1, JDBC (H2 database)' }],
  ['o', `try (var ds = new com.zaxxer.hikari.HikariDataSource()) {
    ds.setJdbcUrl("jdbc:h2:mem:q2");
    ds.setMaximumPoolSize(1);
    ds.setConnectionTimeout(250);
    try (var a = ds.getConnection()) {
        System.out.print("one ");
        try (var b = ds.getConnection()) { System.out.print("two "); }
    } catch (java.sql.SQLException e) { System.out.print(e.getClass().getSimpleName() + " "); }
    try (var c = ds.getConnection()) { System.out.println("again"); }
}`, ['one two again', 'one SQLTimeoutException again', 'one SQLTransientConnectionException again', 'one SQLTransientConnectionException, then it hangs'], 2, 'A second connection while holding the first: impossible with a pool of 1. Afterwards all is well again.', { lib: 'Hikari 7.1, JDBC (H2 database)' }],
  ['o', `try (var ds = new com.zaxxer.hikari.HikariDataSource()) {
    ds.setJdbcUrl("jdbc:h2:mem:q3");
    ds.setMaximumPoolSize(1);
    try (var c = ds.getConnection(); var st = c.createStatement()) { st.execute("create table t(id int)"); c.setAutoCommit(false); st.executeUpdate("insert into t values (1)"); }
    try (var c = ds.getConnection(); var st = c.createStatement()) { st.executeUpdate("insert into t values (2)"); }
    try (var c = ds.getConnection(); var rs = c.createStatement().executeQuery("select count(*), max(id) from t")) { rs.next(); System.out.println(rs.getInt(1) + " " + rs.getInt(2)); }
}`, ['2 2', '1 1', '0 0', '1 2'], 3, 'The commit was forgotten in the first block: HikariCP rolls back when the connection is returned.', { lib: 'Hikari 7.1, JDBC (H2 database)' }],
  ['o', `int cores = 8, burst = 200, queryMs = 10;
for (int pool : new int[]{4, 8}) {
    int rounds = (burst + pool - 1) / pool;
    System.out.print(rounds * queryMs + " ");
}
System.out.println(burst * queryMs / cores);`, ['500 250 250', '200 100 250', '500 250 2000', '50 25 10'], 0, 'With pure CPU work, more than 8 connections can never fall below 250 ms.'],
  ['o', `ThreadLocal<String> tenant = new ThreadLocal<>();
String session = null;
for (String request : List.of("A", "-", "B")) {
    if (!request.equals("-")) session = request;
    System.out.print(session + " ");
}
System.out.println(tenant.get());`, ['A null B null', 'A A B null', 'A - B null', 'A A B B'], 1, 'Whoever does not set the session variable inherits that of the previous user: a real data leak between tenants.'],
  ['o', `import java.util.concurrent.*;
public class Main {
    public static void main(String[] args) throws Exception {
        BlockingQueue<String> pool = new ArrayBlockingQueue<>(2);
        pool.add("c1"); pool.add("c2");
        String a = pool.poll(10, TimeUnit.MILLISECONDS), b = pool.poll(10, TimeUnit.MILLISECONDS), c = pool.poll(10, TimeUnit.MILLISECONDS);
        pool.offer(b);
        System.out.println(a + " " + b + " " + c + " " + pool.poll(10, TimeUnit.MILLISECONDS) + " " + pool.offer("x"));
    }
}`, ['c1 c2 c1 c2 true', 'c1 c2 null null true', 'c1 c2 null c2 true', 'c1 c2 null c2 false'], 2, 'poll with a time limit returns null when it expires; that is the simplest pool imaginable.'],
  ['o', `import java.util.*;
public class Main {
    record Sample(int active, int waiting, int dbCpu) {}
    public static void main(String[] args) {
        for (var s : List.of(new Sample(10, 0, 40), new Sample(10, 30, 95), new Sample(10, 30, 5)))
            System.out.print((s.waiting() == 0 ? "ok" : s.dbCpu() > 80 ? "queries" : "holders") + " ");
        System.out.println();
    }
}`, ['holders queries holders', 'ok holders queries', 'ok queries queries', 'ok queries holders'], 3, 'Waiting with an idle database: look at what the holders are doing.'],
  ['t', 'How do you determine the size of a connection pool?', 'With two calculations and one measurement. The need follows from Little’s law: requests per second times lease time. 300 per second at 8 ms are 2.4 on average, so with a reserve for peaks 5 to 10. The capacity comes from the database: about cores times two plus disks, and this is shared by all the instances, including those that exist additionally during a deployment. If the need is greater than the capacity, a larger pool does not help, but only shorter leases, better queries, a cache or a replica.\nThen I start with 10 and look at active, pending, the acquire time and the CPU of the database under realistic load. I enlarge only if threads are waiting and the database still has room. If the database is busy, I would make the pool rather smaller. A large pool only moves the queue to the place where waiting is most expensive.'],
  ['t', 'Production: all requests hang, the pool reports active=10, waiting=50, but the database is idle. How do you proceed?', 'First save evidence: two or three thread dumps with a few seconds between them, and the metrics of the pool. In the dump I ignore the waiting threads in HikariPool.getConnection and look for those that hold a connection. If they stand in an HTTP client, a foreign call is being made within the transaction; if they wait for the pool themselves, it is a pool deadlock, for example through REQUIRES_NEW; if there is no holder at all, connections have leaked. In the database, pg_stat_activity shows sessions “idle in transaction” with their last query.\nAs immediate help: restart an instance, switch off the function concerned, or shorten the timeout of the foreign call. As a lasting cure: calls out of the transaction, try-with-resources, one connection per request. In addition leakDetectionThreshold, a connectionTimeout of 2 seconds instead of 30, and an alarm when pending is above zero for a minute.'],
  ['t', 'Explain how a pool deadlock arises and how to prevent it.', 'Every request needs two connections at the same time: the outer transaction holds the first, and inside a method with REQUIRES_NEW asks for a second. If as many requests as the pool has connections start at the same moment, each has one and waits for another that nobody can give back. After the connectionTimeout all fail. The database shows no deadlock, since from its viewpoint there are only idle sessions. In tests with one user it never happens.\nA pool of T × (C − 1) + 1 would be safe, but with 200 threads that is 201 and too many for the database. So I remove the second connection: write the audit entry in the same transaction, or after its end, or through an outbox. If it really has to be separate, it gets a small pool of its own, so that there is no circle. In integration tests I use a pool of size 1; each double lease then fails immediately.'],
  ['t', 'What makes HikariCP so fast?', 'Above all the structure for the connections, ConcurrentBag. Each connection has a state that is changed by compare-and-set, so there is no common lock. A thread first looks in its own thread-local list, where the connection it had last probably lies, still warm in the cache; then in the common list; only then does it wait for a direct handover by a SynchronousQueue. With this, borrowing takes well under a microsecond.\nIn addition: the proxies for Connection, Statement and ResultSet are generated at build time, not with reflection; a simplified list replaces ArrayList for open statements; and the liveness check is skipped if the connection was used half a second ago. In practice, however, the difference from other pools is rarely decisive, since one query takes a thousand times as long. More important are the sound defaults and the clear behaviour with errors.'],
  ['t', 'Which time limits would you set for a web application, and how do they relate to each other?', 'From the inside outwards they must become longer. Statement timeout in the database, for instance 5 seconds: the server cancels and reports a clear error. Socket timeout of the driver, 10 seconds: a safety net for a dead network; it must be longer than the statement timeout. connectionTimeout of the pool, 2 seconds: whoever does not get a connection by then receives a 503 at once, rather than letting threads pile up for 30 seconds. The request’s own limit, 15 seconds or so, is around everything.\nThe life of connections is something different: maxLifetime shorter than the idle limit of firewall, proxy or MySQL’s wait_timeout, for example 25 minutes, and keepalive so that idle ones are not cut. For reports with longer queries I use a separate pool with its own limits, instead of raising the values for everybody.'],
  ['t', 'Your service scales automatically from 3 to 50 pods. What does that mean for the database?', 'With a pool of 10, that is 500 connections, and PostgreSQL permits 100 by default. The new pods then do not start, or old ones receive errors, precisely at the peak. Raising max_connections to 500 helps little: each connection is a process with memory, and with 8 cores hundreds of active sessions make everything slower. So more pods do not bring more throughput if the database is the bottleneck.\nMy measures: calculate the pool from the maximum number of pods including the surge, that is, perhaps 2 to 4 each. If this is too little, a pooler such as PgBouncer in transaction mode or RDS Proxy, which shares 30 real connections among all of them; then no session state may be used. Limit the maximum number of pods. And reduce the load: cache, read replicas, asynchronous processing through a queue, where the consumers determine the speed themselves.'],
  ['t', 'What is a connection leak, and how do you find and prevent it?', 'A borrowed connection is never returned, for example because close is missing in the event of an exception, or a stream from a repository is not closed. Each leak reduces the pool permanently by one. The sign: active climbs in steps over hours and does not fall even at night; at the end all requests wait. A restart helps until the next time.\nTo find it I set leakDetectionThreshold to, say, 20 seconds. HikariCP then logs the stack trace of the place where the connection was borrowed. If the message “unleaked” follows later, it was only a long lease, which is also worth examining. Prevention: only try-with-resources, or let JdbcClient and @Transactional manage the connection; static analysis reports resources that were not closed; and integration tests run with a pool of one or two, so that leaks lead to an error there and not in production.'],
  ['t', 'Which state can “stick” to a connection in the pool, and why is that dangerous?', 'Everything that belongs to the database session: variables set with SET, search_path, role, time zone, temporary tables, advisory locks, prepared statements. HikariCP resets only what was changed through the JDBC setters: auto-commit, isolation level, read-only, catalog, schema and network timeout; and it rolls back an open transaction. It knows nothing about SET in a statement.\nThe danger is greatest with multi-tenancy: if the tenant is set as a session variable for row-level security, and a request forgets to set it, it works with the tenant of the previous user and shows foreign data. The remedy is to use set local or set_config(…, true) within the transaction, since that ends with commit or rollback. With PgBouncer in transaction mode this is even compulsory, as the next transaction may run on a different server connection.'],
  ['t', 'Do you still need a connection pool with virtual threads? What changes?', 'Yes, even more so. A virtual thread is cheap, a database connection is not: login, process, memory, and only eight cores behind it. Previously the 200 Tomcat threads limited the number of simultaneous requests. With virtual threads this limit falls away, and thousands may ask for a connection at once. The pool is then the only brake and keeps its size, since the database has not become any larger.\nWhat I would add: a semaphore or a bulkhead in front of expensive areas, so that a crowd is rejected early with 503 instead of running into the connectionTimeout together. The time limit must be short. Before Java 24, blocking inside synchronized in an old driver also pinned the carrier thread; current drivers have changed to ReentrantLock, and since JDK 24 it is solved in the JVM. Thread-local caches per thread lose their use, because each request has a new thread.'],
  ['t', 'When do several connection pools in one application make sense?', 'When different kinds of work must not block one another. A report with queries of several minutes occupies a connection for a long time; five of them at once would paralyse a shop with a pool of ten. With a separate pool of two for reports, the third report waits, but the shop runs on. That is the bulkhead principle, named after the partitions in a ship. Other reasons: primary and read replica, two databases, different users with different rights, or different time limits.\nThe price: more configuration, the connections of one pool lie idle while the other is short of them, and the sum must still fit the database. A transaction cannot span both pools. In Spring I need two DataSource beans with qualifiers and two transaction managers, or an AbstractRoutingDataSource that chooses by read-only. I would not split without a concrete reason; first I would shorten the leases.'],
  ['c', 'A small pool', 'Write `class MiniPool<T>` with constructor `MiniPool(int max, Supplier<T> factory)`. `Lease borrow()` returns a lease on a free object (the most recently returned one first), creates a new one with `factory` only if none is free and fewer than `max` exist, and otherwise throws `IllegalStateException("exhausted")`. The nested (inner) class `Lease implements AutoCloseable` has `T get()` and `close()`; closing twice returns the object only once, `get()` after `close()` → `IllegalStateException`. `int active()`, `int idle()`. A single thread is enough.',
    `import java.util.*;
import java.util.function.Supplier;

class MiniPool<T> {
    MiniPool(int max, Supplier<T> factory) { }
    class Lease implements AutoCloseable {
        T get() { return null; }
        public void close() { }
    }
    Lease borrow() { return new Lease(); }
    int active() { return 0; }
    int idle() { return 0; }
}`,
    `int[] made = {0};
var pool = new MiniPool<String>(2, () -> "c" + ++made[0]);
checkEq(0, made[0], "created only when needed");
var a = pool.borrow(); checkEq("c1", a.get(), "first"); a.close();
checkEq("0/1", pool.active() + "/" + pool.idle(), "returned");
var b = pool.borrow(); checkEq("c1", b.get(), "used again"); checkEq(1, made[0], "no second one yet");
var c = pool.borrow(); checkEq("c2", c.get(), "second"); checkEq("2/0", pool.active() + "/" + pool.idle(), "both out");
String msg = "";
try { pool.borrow(); } catch (IllegalStateException e) { msg = e.getMessage(); }
checkEq("exhausted", msg, "limit"); checkEq(2, made[0], "never more than max");
b.close(); b.close(); c.close();
checkEq("0/2", pool.active() + "/" + pool.idle(), "double close counts once");
checkEq("c2", pool.borrow().get(), "last returned first");
boolean refused = false;
try { b.get(); } catch (IllegalStateException e) { refused = true; }
check(refused, "lease ended");
try (var d = pool.borrow()) { checkEq("c1", d.get(), "the other one"); }
checkEq("1/1", pool.active() + "/" + pool.idle(), "try-with-resources returns");`,
    `import java.util.*;
import java.util.function.Supplier;

class MiniPool<T> {
    private final int max;
    private final Supplier<T> factory;
    private final Deque<T> free = new ArrayDeque<>();
    private int total;

    MiniPool(int max, Supplier<T> factory) { this.max = max; this.factory = factory; }

    class Lease implements AutoCloseable {
        private T object;
        private Lease(T object) { this.object = object; }

        T get() {
            if (object == null) throw new IllegalStateException("closed");
            return object;
        }
        @Override public void close() {
            if (object == null) return;
            free.push(object);
            object = null;
        }
    }

    Lease borrow() {
        T t = free.poll();
        if (t == null) {
            if (total == max) throw new IllegalStateException("exhausted");
            t = factory.get();
            total++;
        }
        return new Lease(t);
    }

    int active() { return total - free.size(); }
    int idle() { return free.size(); }
}`],
  ['c', 'Pool advice', 'Write `class Sizing` with `static int perInstance(double requestsPerSecond, double leaseMs, int cores, int instances, int maxConnections)`. **Need** per instance: requests per second (of the whole system) × lease time, times 2 as a reserve, divided by `instances`, rounded up. **Capacity** per instance: the smaller of `cores * 2 + 1` and `maxConnections - 10`, divided by `instances`, rounded down. Return the smaller of both, but at least 1. For non-positive arguments throw `IllegalArgumentException` (a rate of 0 is allowed).',
    `class Sizing {
    static int perInstance(double requestsPerSecond, double leaseMs, int cores, int instances, int maxConnections) {
        return 200;
    }
}`,
    `checkEq(5, Sizing.perInstance(300, 8, 8, 1, 100), "need: 2.4 x 2 = 4.8");
checkEq(17, Sizing.perInstance(300, 408, 8, 1, 100), "capacity limits: 8 cores");
checkEq(5, Sizing.perInstance(1000, 50, 8, 3, 100), "17 / 3");
checkEq(1, Sizing.perInstance(5000, 50, 8, 50, 100), "at least one");
checkEq(10, Sizing.perInstance(5000, 50, 32, 2, 30), "max_connections minus reserve");
checkEq(1, Sizing.perInstance(0, 8, 8, 1, 100), "no load");
checkEq(8, Sizing.perInstance(1000, 8, 16, 2, 100), "exactly 8");
int refused = 0;
for (Runnable r : List.<Runnable>of(() -> Sizing.perInstance(-1, 8, 8, 1, 100), () -> Sizing.perInstance(1, 0, 8, 1, 100), () -> Sizing.perInstance(1, 8, 0, 1, 100), () -> Sizing.perInstance(1, 8, 8, 0, 100), () -> Sizing.perInstance(1, 8, 8, 1, 0)))
    try { r.run(); } catch (IllegalArgumentException e) { refused++; }
checkEq(5, refused, "arguments checked");`,
    `class Sizing {
    static int perInstance(double requestsPerSecond, double leaseMs, int cores, int instances, int maxConnections) {
        if (requestsPerSecond < 0 || leaseMs <= 0 || cores <= 0 || instances <= 0 || maxConnections <= 0)
            throw new IllegalArgumentException("arguments must be positive");
        int need = (int) Math.ceil(requestsPerSecond * leaseMs * 2 / 1000 / instances);
        int capacity = Math.min(cores * 2 + 1, maxConnections - 10) / instances;
        return Math.max(1, Math.min(need, capacity));
    }
}`],
  ['c', 'Find the leak', 'A log contains lines `"<ms> BORROW <conn> <method>"` and `"<ms> RETURN <conn>"`, sorted by time. Write `class LeakFinder` with `static Map<String, Integer> suspects(List<String> log, long now, long threshold)`: for each **method**, the number of leases that lasted **longer** than `threshold`, both returned ones and those still open at `now`. Only methods with at least one, sorted by number descending, then by name. The same connection can be borrowed many times.',
    `import java.util.*;

class LeakFinder {
    static Map<String, Integer> suspects(List<String> log, long now, long threshold) {
        return new HashMap<>();
    }
}`,
    `var log = List.of("0 BORROW c1 Orders.find", "5 BORROW c2 Report.export", "8 RETURN c1", "10 BORROW c1 Orders.find", "20 BORROW c3 Report.export",
    "30 RETURN c1", "3000 BORROW c1 Pay.call", "5500 RETURN c1", "5600 BORROW c1 Audit.write", "9000 BORROW c4 Orders.find");
var s = LeakFinder.suspects(log, 10000, 2000);
checkEq(Map.of("Report.export", 2, "Pay.call", 1, "Audit.write", 1), s, "suspects");
checkEq(List.of("Report.export", "Audit.write", "Pay.call"), new ArrayList<>(s.keySet()), "sorted");
checkEq(Map.of(), LeakFinder.suspects(List.of("0 BORROW c1 A.a", "2000 RETURN c1"), 9999, 2000), "exactly the threshold is fine");
checkEq(Map.of("A.a", 1), LeakFinder.suspects(List.of("0 BORROW c1 A.a", "2001 RETURN c1"), 9999, 2000), "one more is not");
checkEq(Map.of(), LeakFinder.suspects(List.of(), 1, 1), "empty log");
checkEq(Map.of("A.a", 3), LeakFinder.suspects(List.of("0 BORROW c1 A.a", "50 RETURN c1", "60 BORROW c1 A.a", "99 RETURN c1", "100 BORROW c1 A.a"), 200, 10), "every lease counts");`,
    `import java.util.*;

class LeakFinder {
    private record Lease(long since, String method) {}

    static Map<String, Integer> suspects(List<String> log, long now, long threshold) {
        Map<String, Lease> open = new HashMap<>();
        Map<String, Integer> count = new HashMap<>();
        for (String line : log) {
            String[] p = line.split(" ");
            long at = Long.parseLong(p[0]);
            if (p[1].equals("BORROW")) open.put(p[2], new Lease(at, p[3]));
            else check(open.remove(p[2]), at, threshold, count);
        }
        for (Lease l : open.values()) check(l, now, threshold, count);

        Map<String, Integer> out = new LinkedHashMap<>();
        count.entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue().reversed().thenComparing(Map.Entry.comparingByKey()))
                .forEach(e -> out.put(e.getKey(), e.getValue()));
        return out;
    }
    private static void check(Lease l, long end, long threshold, Map<String, Integer> count) {
        if (l != null && end - l.since() > threshold) count.merge(l.method(), 1, Integer::sum);
    }
}`],
],
'postgres-mysql-for-java': [
  ['m', 'What does MVCC achieve?', ['Readers do not block writers, and vice versa', 'Tables need no indexes', 'Deadlocks are impossible', 'Queries run on several servers'], 0, 'Each reader sees a version that suits its snapshot.'],
  ['m', 'Where does PostgreSQL store old row versions?', ['In the undo log', 'In the table itself', 'In the heap of the JVM', 'In a temporary file'], 1, 'VACUUM removes them later.'],
  ['m', 'Where does InnoDB keep the earlier state of a changed row?', ['In the binlog', 'In the clustered index', 'In the undo log', 'Nowhere'], 2, 'The row itself is changed in place.'],
  ['m', 'What does `VACUUM` do?', ['It compresses JSON', 'It deletes old backups', 'It closes idle connections', 'It releases the space of dead row versions'], 3, 'It cannot do so as long as an old transaction could still see them.'],
  ['m', 'Which statement is suited to a job queue with several workers?', ['`select … for update skip locked`', '`select … order by random()`', '`select … for share`', '`lock table`'], 0, 'Each worker gets a different row without waiting.'],
  ['m', 'What does `nowait` do?', ['It skips locked rows', 'It reports an error at once if a row is locked', 'It switches off locks', 'It waits for one second'], 1, 'PostgreSQL reports 55P03.'],
  ['m', 'What is MySQL’s default isolation level (InnoDB)?', ['Read uncommitted', 'Read committed', 'Repeatable read', 'Serializable'], 2, 'PostgreSQL’s is read committed.'],
  ['m', 'Two transactions at repeatable read want to change the same row calculated from an old value. What does PostgreSQL do?', ['The second one overwrites silently', 'Both are rolled back', 'It adds both', 'The second one gets the error 40001'], 3, 'In MySQL the second would overwrite.'],
  ['m', 'Why does Hibernate not batch inserts with `auto_increment`?', ['The id is known only after each insert', 'MySQL does not know batches', 'The driver forbids it', 'The ids would have gaps'], 0, 'With a sequence it knows the ids beforehand.'],
  ['m', 'Why are random UUIDv4 values a poor primary key in InnoDB?', ['They are not unique', 'The table is sorted by the primary key, so inserts land everywhere and split pages', 'MySQL cannot compare them', 'They are too short'], 1, 'Version 7 begins with the time.'],
  ['m', 'Which type should you choose for JSON in PostgreSQL?', ['`text`', '`json`', '`jsonb`', '`varchar`'], 2, 'Binary, with GIN index and the operator @>.'],
  ['m', 'What is the PostgreSQL spelling for insert or update?', ['`insert ignore`', '`on duplicate key update`', '`replace into`', '`insert … on conflict (…) do update`'], 3, 'It needs a unique index on the columns named.'],
  ['m', 'What happens with a `create table` within a transaction in MySQL?', ['It commits everything done so far', 'It is rolled back with the rest', 'It is forbidden', 'It waits for the commit'], 0, 'DDL performs an implicit commit.'],
  ['m', 'What is special about `create index concurrently` in PostgreSQL?', ['It is faster', 'It does not block writes and cannot run in a transaction', 'It creates two indexes', 'It works only on empty tables'], 1, 'In Flyway it needs a file without a transaction.'],
  ['m', 'What does `timestamptz` store in PostgreSQL?', ['The local time with its zone name', 'A text', 'A moment in UTC, without remembering the zone', 'Only the date'], 2, 'For display it is converted to the session’s zone.'],
  ['m', 'What does `\'Ana\' = \'ana\'` return in MySQL with the default collation?', ['false', 'an error', 'NULL', 'true'], 3, '_ai_ci: accents and case are ignored.'],
  ['m', 'Why is the old MySQL character set `utf8` a trap?', ['It stores at most three bytes per character, so no emojis', 'It is slower than latin1', 'It is encrypted', 'It cannot store umlauts'], 0, 'utf8mb4 is the real UTF-8.'],
  ['m', 'Why can an `alter table` that takes 5 ms bring a PostgreSQL application to a standstill?', ['It rewrites all tables', 'It waits for a long query, and all new queries queue behind it', 'It empties the cache', 'It closes the connections'], 1, 'So set a lock_timeout.'],
  ['m', 'How do you write PostgreSQL’s JSONB operator `?` in a `PreparedStatement`?', ['`\\\\?`', '`[?]`', '`??`', '`{?}`'], 2, 'A single ? is a parameter for JDBC.'],
  ['m', 'What is the danger of “first select, then insert if nothing is there”?', ['Too many locks', 'It is forbidden in SQL', 'It needs serializable', 'Two transactions both find nothing, and both insert'], 3, 'A unique index and an upsert solve it atomically.'],
  ['o', `try (var c = java.sql.DriverManager.getConnection("jdbc:h2:mem:;MODE=PostgreSQL"); var st = c.createStatement()) {
    st.execute("create table seen(id varchar(9) primary key)");
    for (String m : List.of("a", "b", "a", "a"))
        System.out.print(st.executeUpdate("insert into seen values ('" + m + "') on conflict do nothing") + " ");
    var rs = st.executeQuery("select count(*) from seen"); rs.next();
    System.out.println(rs.getInt(1));
}`, ['1 1 0 0 2', '1 1 1 1 2', '1 1 0 0 4', 'an exception at the third insert'], 0, '0 changed rows = message already processed.', { lib: 'JDBC (H2 database)' }],
  ['o', `try (var c = java.sql.DriverManager.getConnection("jdbc:h2:mem:"); var st = c.createStatement()) {
    st.execute("create sequence s start with 1 increment by 50");
    st.execute("create table t(id bigint primary key)");
    c.setAutoCommit(false);
    var rs = st.executeQuery("select next value for s"); rs.next(); System.out.print(rs.getLong(1) + " ");
    c.rollback();
    rs = st.executeQuery("select next value for s"); rs.next(); System.out.println(rs.getLong(1));
}`, ['1 1', '1 51', '1 2', '50 100'], 1, 'Sequences are not rolled back; hence the gaps.', { lib: 'JDBC (H2 database)' }],
  ['o', `String url = "jdbc:h2:mem:sk;DB_CLOSE_DELAY=-1";
try (var a = java.sql.DriverManager.getConnection(url); var b = java.sql.DriverManager.getConnection(url)) {
    a.createStatement().execute("create table job(id int primary key)");
    a.createStatement().execute("insert into job values (1), (2), (3)");
    a.setAutoCommit(false); b.setAutoCommit(false);
    a.createStatement().executeQuery("select id from job where id = 2 for update").next();
    var rs = b.createStatement().executeQuery("select id from job order by id for update skip locked");
    while (rs.next()) System.out.print(rs.getInt(1) + " ");
    System.out.println();
}`, ['1 2 3', '2', '1 3', '1'], 2, 'Row 2 is locked by the other transaction and is passed over.', { lib: 'JDBC (H2 database)' }],
  ['o', `int blockSize = 50, calls = 0; long base = 0, id = 0;
for (int i = 0; i < 101; i++) {
    if (i % blockSize == 0) { base = 1 + 50L * calls; calls++; }
    id = base + i % blockSize;
}
System.out.println(calls + " " + id);`, ['2 101', '101 101', '3 151', '3 101'], 3, '101 ids need three blocks of 50.'],
  ['o', `Set<String> exact = new HashSet<>(), ci = new TreeSet<>(String.CASE_INSENSITIVE_ORDER);
for (String s : List.of("Ana", "ana", "ANA", "Ben")) { exact.add(s); ci.add(s); }
System.out.println(exact.size() + " " + ci.size() + " " + ci);`, ['4 2 [Ana, Ben]', '4 4 [ANA, Ana, Ben, ana]', '2 2 [Ana, Ben]', '4 2 [ana, ben]'], 0, 'Like a unique index in PostgreSQL (exact) and in MySQL (without case).'],
  ['o', `import java.util.*;
public class Main {
    record Version(int value, int xmin, int xmax) {}
    public static void main(String[] args) {
        Set<Integer> snapshot = Set.of(1, 3);
        for (var v : List.of(new Version(5, 1, 3), new Version(4, 3, 7), new Version(3, 7, 0)))
            if (snapshot.contains(v.xmin()) && !snapshot.contains(v.xmax())) System.out.println(v.value());
    }
}`, ['5', '4', '3', '4 and 3'], 1, 'Created by 3 (visible), replaced by 7 (not yet visible).'],
  ['o', `UUID a = UUID.fromString("019a0000-0000-7000-8000-ffffffffffff"), b = UUID.fromString("019a0000-0001-7000-8000-000000000000");
System.out.println(a.version() + " " + (a.toString().compareTo(b.toString()) < 0) + " " + UUID.randomUUID().version() + " " + a.toString().length());`, ['4 true 7 36', '7 false 4 32', '7 true 4 36', '1 true 4 36'], 2, 'Version 7 begins with milliseconds, so later ones sort behind. As text 36 characters instead of 16 bytes.'],
  ['o', `try (var c = java.sql.DriverManager.getConnection("jdbc:h2:mem:;MODE=MySQL"); var st = c.createStatement()) {
    st.execute("create table item(sku varchar(9) primary key, n int)");
    for (int n : new int[]{5, 3, 2}) st.executeUpdate("insert into item values ('tea', " + n + ") on duplicate key update n = n + values(n)");
    var rs = st.executeQuery("select count(*), sum(n) from item"); rs.next();
    System.out.println(rs.getInt(1) + " " + rs.getInt(2));
}`, ['3 10', '1 5', '1 2', '1 10'], 3, 'One row, which is increased twice.', { lib: 'JDBC (H2 database)' }],
  ['o', `OffsetDateTime berlin = OffsetDateTime.parse("2026-07-01T12:00:00+02:00");
OffsetDateTime stored = berlin.withOffsetSameInstant(ZoneOffset.UTC);
System.out.println(stored + " " + berlin.equals(stored) + " " + berlin.isEqual(stored));`, ['2026-07-01T10:00Z false true', '2026-07-01T12:00Z true true', '2026-07-01T14:00Z false true', '2026-07-01T10:00Z true true'], 0, 'As with timestamptz: the moment is preserved, the offset is not; equals compares both.'],
  ['o', `LocalDateTime limit = LocalDateTime.ofEpochSecond(Integer.MAX_VALUE, 0, ZoneOffset.UTC);
System.out.println(limit.getYear() + " " + limit.getMonthValue() + " " + LocalDateTime.of(2040, 1, 1, 0, 0).isAfter(limit));`, ['2106 2 false', '2038 1 true', '2038 12 true', '1970 1 true'], 1, 'The end of MySQL’s TIMESTAMP type: 19 January 2038.'],
  ['o', `try (var c = java.sql.DriverManager.getConnection("jdbc:h2:mem:"); var st = c.createStatement()) {
    st.execute("create table a(id int)");
    c.setAutoCommit(false);
    st.executeUpdate("insert into a values (1)");
    st.execute("create table b(id int)");
    st.executeUpdate("insert into a values (2)");
    c.rollback();
    var rs = st.executeQuery("select count(*) from a"); rs.next();
    System.out.println(rs.getInt(1));
}`, ['0', '2', '1', 'an exception'], 2, 'H2 behaves like MySQL here: DDL commits what came before. In PostgreSQL the result would be 0.', { lib: 'JDBC (H2 database)' }],
  ['o', `var o = new org.postgresql.util.PGobject();
o.setType("jsonb");
o.setValue("{\\"a\\":1}");
System.out.println(o.getType() + " " + o + " " + new org.postgresql.Driver().acceptsURL("jdbc:mysql://h/db"));`, ['json {"a":1} false', 'jsonb {"a":1} true', 'jsonb PGobject false', 'jsonb {"a":1} false'], 3, 'The driver only accepts its own prefix.', { lib: 'pgjdbc 42.7' }],
  ['t', 'Explain MVCC and the difference between PostgreSQL and InnoDB.', 'Multi-version concurrency control means that several versions of a row exist at the same time, and each transaction sees the one that suits its snapshot. So readers never wait for writers, and writers never for readers; only two writers of the same row get in each other’s way.\nPostgreSQL writes a new version into the table for each update, marked with xmin and xmax. Dead versions are removed by VACUUM later; too many of them are called bloat. InnoDB changes the row in place in the clustered index and records the old state in the undo log; readers go back along this chain, and a purge thread tidies up. Consequences: updates in PostgreSQL touch more indexes, rollbacks are immediate there, while in InnoDB they have to be worked back. In both, a transaction that stays open for a long time prevents the cleaning, and everything gradually slows down.'],
  ['t', 'How do you build a reliable job queue with a database table?', 'A table with id, state, payload, attempts, and next_run. A worker opens a transaction and executes select … where state = new and next_run <= now() order by id limit 1 for update skip locked. It gets a row that nobody else has, without waiting. For short work it processes the job in the same transaction and sets it to done; if it crashes, the lock vanishes, and the job is free again. For long work it marks the job with running and a lease time, commits, works, and then finishes; an expired lease makes the job available again.\nSince a job can be executed twice, the processing must be idempotent. Errors increase the attempts and move next_run back; after five attempts the job goes to a dead letter state. A partial index on the open jobs keeps the query fast. The great advantage: the job is created in the same transaction as the business data. Above some thousand jobs per second I would consider a broker.'],
  ['t', 'Which primary key strategy do you choose, and why?', 'For internal tables bigint. In PostgreSQL with Hibernate, a sequence with increment 50 and the same allocationSize: one round trip gives 50 ids, and insert batches work. IDENTITY is simpler, but Hibernate then needs the id after each insert and cannot batch. In MySQL there is no choice but auto_increment, unless I generate the keys in Java.\nIf ids arise in several services, or are visible outside, I use a UUID, and version 7: it begins with the time, so new entries land at the end of the index. Random version 4 values are spread over the entire B-tree, which in InnoDB is particularly expensive, since the table itself is sorted by the primary key and every secondary index contains it. Store as uuid or binary(16), not as text with 36 characters. Consecutive numbers in URLs reveal the volume of business and invite guessing; but the actual protection is the authorisation check, not the UUID.'],
  ['t', 'When do you store data as JSON in a relational database, and when not?', 'When the structure varies or does not interest me: product attributes that differ for each category, user settings, raw messages from foreign systems, audit entries. In PostgreSQL I use jsonb with a GIN index and the containment operator; in MySQL json with a functional index on the fields that are searched. That often saves a separate document database, and the data stay in the same transaction.\nNot for fields that every row has, that are filtered, sorted or joined, or that need a foreign key or NOT NULL: these belong in columns. JSON has no schema, so typing errors in field names go unnoticed; statistics for the planner are poor; and changing one field rewrites the whole document. In Java I map it with a record and Jackson, and treat unknown fields tolerantly, because old documents with an old structure remain for years.'],
  ['t', 'What must you bear in mind with schema migrations in PostgreSQL and in MySQL?', 'PostgreSQL has transactional DDL: if a step fails, Flyway rolls back everything. MySQL commits with every DDL statement, so only one change per file, otherwise half a migration remains. In PostgreSQL the locks are the topic: alter table needs an exclusive lock, waits behind a long query, and everyone else queues behind it. So I set lock_timeout to a few seconds and repeat. Indexes I create concurrently, outside a transaction; a foreign key first as not valid and then validate.\nIn general I proceed according to expand and contract: first add the new column, write to both, copy the old data in portions, switch the reading over, and delete the old column only in a later release. So old and new versions of the application can run at the same time during deployment. Renaming directly breaks the old pods immediately. I test migrations against a copy with realistic size, since everything is quick with a hundred rows.'],
  ['t', 'How does `insert … on conflict` differ from “select, then insert or update” in Java?', 'With the version in Java, time passes between the question and the insertion. Two requests can both find nothing and both insert; without a unique index there are then two rows, with one, an exception. A higher isolation level turns this into an error to be repeated. The upsert does it atomically in one statement and with one round trip: the unique index determines the conflict, and the second one waits briefly and then updates.\nIn PostgreSQL I name the columns, get the proposed values as excluded, and with returning the result. MySQL has on duplicate key update; it reacts to every unique index of the table, which can lead to surprises when there are several, and it reports 2 for an update. do nothing with a row count of 0 is a beautiful solution for idempotency: message already processed. I avoid insert ignore, as it also hides quite different errors.'],
  ['t', 'Why is H2 not a sufficient replacement for PostgreSQL in tests?', 'H2 imitates part of the syntax, but not the behaviour. JSONB operators, GIN indexes, arrays, partial indexes, advisory locks, extensions and many functions are missing. More dangerous are differences that do not give an error: after a failed statement a PostgreSQL transaction is unusable, in H2 it continues; DDL in H2 commits; upper and lower case of names differs; the planner and thus the speed have nothing in common; locks and isolation behave differently.\nSo the tests are green, and production fails, or you do without the strengths of PostgreSQL in order to be able to test. With Testcontainers a real PostgreSQL in the same version starts in a few seconds, once for the entire test run, and with the real migrations. H2 I still find good for learning, for examples and for programs that actually use H2. For pure logic, no database is needed at all.'],
  ['t', 'How does repeatable read differ between PostgreSQL and MySQL, and what follows from it for Java code?', 'In both, normal queries see a snapshot from the beginning of the transaction. The difference is in writing. If somebody has changed the row since then, PostgreSQL aborts my update with 40001; I have to repeat the transaction, but nothing is lost. InnoDB lets the update work on the newest state. If I have read the stock in Java, reduced it by one and write the result, I overwrite the other change without any message.\nFrom this follows: never rely on the level, but program so that it is right in both. Calculate in the statement, set stock = stock - 1 where stock > 0, or a version column with a check of the row count, as @Version does, or select for update. In addition InnoDB takes gap locks for locking reads at this level, so that inserts into ranges can block and cause deadlocks. A retry for class 40 belongs in both cases.'],
  ['t', 'A PostgreSQL database becomes slower and slower over weeks although the amount of data hardly grows. What do you suspect?', 'Bloat, that is, dead row versions that are not cleaned up. I look in pg_stat_user_tables at n_dead_tup and at the time of the last autovacuum, and in pg_stat_activity for old transactions, particularly “idle in transaction”. An open transaction, a forgotten replication slot or a prepared transaction prevents VACUUM from deleting. The table may contain ten times as much rubbish as data, and every query reads it too.\nRemedy: end the culprit and correct the application, which usually holds a transaction during an HTTP call; idle_in_transaction_session_timeout as protection. Set autovacuum more aggressively for tables with many updates. Shrinking the file needs VACUUM FULL, which locks, or pg_repack. Other possible causes that I would check: outdated statistics after large imports, a query whose plan has tipped over, or an index that no longer fits in memory. pg_stat_statements shows where the time is going.'],
  ['t', 'PostgreSQL or MySQL for a new Java project? Argue.', 'I first ask what the team and operations already know, because experience with backup, updates and fault analysis is worth more than any feature. If that is equal, I choose PostgreSQL for most business applications: transactional DDL, strict types, jsonb, partial and expression indexes, sequences that suit Hibernate, returning, and extensions for geodata, full-text and vectors. That often saves additional systems.\nMySQL has good arguments too: very fast access by primary key thanks to the clustered index, many small updates without VACUUM, simple and long-proven replication, a thread instead of a process per connection, and Vitess for horizontal partitioning. A large web application with simple queries is in good hands there. Both have ACID, MVCC and mature drivers; the difference is rarely decisive for success. More important is to test against the real one, and not to pretend that you could exchange it at any time.'],
  ['c', 'Ids in blocks', 'Write `class BlockIds` with constructor `BlockIds(LongSupplier sequence, int step)` and `long next()`. The database sequence has `increment by step`; each call of `sequence` costs a round trip and returns the **first** number of a new block of `step` ids. `next()` must call the sequence as rarely as possible (and not in the constructor) and must be safe with several threads: every id exactly once.',
    `import java.util.function.LongSupplier;

class BlockIds {
    private final LongSupplier sequence;
    BlockIds(LongSupplier sequence, int step) { this.sequence = sequence; }
    long next() { return sequence.getAsLong(); }
}`,
    `var calls = new java.util.concurrent.atomic.AtomicInteger();
LongSupplier seq = () -> 1 + 50L * calls.getAndIncrement();
var ids = new BlockIds(seq, 50);
checkEq(0, calls.get(), "lazy");
List<Long> got = new ArrayList<>();
for (int i = 0; i < 120; i++) got.add(ids.next());
checkEq(1L, got.get(0), "first"); checkEq(50L, got.get(49), "end of block"); checkEq(51L, got.get(50), "second block"); checkEq(120L, got.get(119), "last");
checkEq(3, calls.get(), "three round trips");
long[] other = {500, 700}; int[] k = {0};
var gaps = new BlockIds(() -> other[k[0]++], 2);
checkEq(List.of(500L, 501L, 700L), List.of(gaps.next(), gaps.next(), gaps.next()), "another instance took blocks in between");
var calls2 = new java.util.concurrent.atomic.AtomicInteger();
var shared = new BlockIds(() -> 1 + 10L * calls2.getAndIncrement(), 10);
Set<Long> all = java.util.concurrent.ConcurrentHashMap.newKeySet();
Thread[] ts = new Thread[4];
for (int t = 0; t < 4; t++) { ts[t] = new Thread(() -> { for (int i = 0; i < 500; i++) all.add(shared.next()); }); ts[t].start(); }
for (Thread t : ts) t.join();
checkEq(2000, all.size(), "each id once"); checkEq(200, calls2.get(), "no block wasted");`,
    `import java.util.function.LongSupplier;

class BlockIds {
    private final LongSupplier sequence;
    private final int step;
    private long next, end;                     // next == end: block used up

    BlockIds(LongSupplier sequence, int step) {
        this.sequence = sequence;
        this.step = step;
    }

    synchronized long next() {
        if (next == end) {
            next = sequence.getAsLong();
            end = next + step;
        }
        return next++;
    }
}`],
  ['c', 'Upsert for two dialects', 'Write `class Upsert` with `static String sql(String dialect, String table, List<String> keys, List<String> values)`. `"postgres"` → `insert into T (k, a, b) values (?, ?, ?) on conflict (k) do update set a = excluded.a, b = excluded.b`; `"mysql"` → `insert into T (k, a, b) values (?, ?, ?) as new on duplicate key update a = new.a, b = new.b`. Without value columns: `… on conflict (k) do nothing` or, for MySQL, `… as new on duplicate key update k = new.k` (first key). Names must match `[a-z_][a-z0-9_]*`, otherwise `IllegalArgumentException`; the same for an unknown dialect or an empty key list.',
    `import java.util.*;

class Upsert {
    static String sql(String dialect, String table, List<String> keys, List<String> values) {
        return "insert into " + table;
    }
}`,
    `checkEq("insert into item (sku, stock, price) values (?, ?, ?) on conflict (sku) do update set stock = excluded.stock, price = excluded.price", Upsert.sql("postgres", "item", List.of("sku"), List.of("stock", "price")), "postgres");
checkEq("insert into item (sku, stock) values (?, ?) as new on duplicate key update stock = new.stock", Upsert.sql("mysql", "item", List.of("sku"), List.of("stock")), "mysql");
checkEq("insert into line (order_id, pos, qty) values (?, ?, ?) on conflict (order_id, pos) do update set qty = excluded.qty", Upsert.sql("postgres", "line", List.of("order_id", "pos"), List.of("qty")), "two keys");
checkEq("insert into seen (id) values (?) on conflict (id) do nothing", Upsert.sql("postgres", "seen", List.of("id"), List.of()), "nothing to update");
checkEq("insert into seen (id) values (?) as new on duplicate key update id = new.id", Upsert.sql("mysql", "seen", List.of("id"), List.of()), "nothing to update, mysql");
int refused = 0;
for (Runnable r : List.<Runnable>of(() -> Upsert.sql("oracle", "t", List.of("id"), List.of()), () -> Upsert.sql("mysql", "t", List.of(), List.of("a")),
        () -> Upsert.sql("mysql", "t; drop table t", List.of("id"), List.of()), () -> Upsert.sql("postgres", "t", List.of("id"), List.of("a = 1, b"))))
    try { r.run(); } catch (IllegalArgumentException e) { refused++; }
checkEq(4, refused, "bad input refused");`,
    `import java.util.*;
import java.util.function.Function;
import java.util.stream.*;

class Upsert {
    static String sql(String dialect, String table, List<String> keys, List<String> values) {
        if (keys.isEmpty()) throw new IllegalArgumentException("no key");
        List<String> all = Stream.concat(keys.stream(), values.stream()).toList();
        Stream.concat(Stream.of(table), all.stream()).forEach(Upsert::checkName);

        String insert = "insert into " + table + " (" + String.join(", ", all) + ") values ("
                + String.join(", ", Collections.nCopies(all.size(), "?")) + ")";
        return switch (dialect) {
            case "postgres" -> insert + " on conflict (" + String.join(", ", keys) + ") do "
                    + (values.isEmpty() ? "nothing" : "update set " + assign(values, "excluded"));
            case "mysql" -> insert + " as new on duplicate key update " + assign(values.isEmpty() ? keys.subList(0, 1) : values, "new");
            default -> throw new IllegalArgumentException("unknown dialect: " + dialect);
        };
    }
    private static String assign(List<String> columns, String source) {
        return columns.stream().map(c -> c + " = " + source + "." + c).collect(Collectors.joining(", "));
    }
    private static void checkName(String n) {
        if (!n.matches("[a-z_][a-z0-9_]*")) throw new IllegalArgumentException("not a valid name: " + n);
    }
}`],
  ['c', 'A versioned store', 'Write `class VersionedStore` with `long write(String key, String value)` (each write gets the next version number, starting at 1, and returns it; `value == null` means deleted), `String read(String key, long snapshot)` (the newest value whose version is **≤** `snapshot`, or `null`), `int vacuum(long oldestSnapshot)`: removes all versions that no snapshot ≥ `oldestSnapshot` can see any more, and returns how many; and `int versions()`, the number of versions stored. A deletion that is the only thing still visible of a key is removed as well.',
    `import java.util.*;

class VersionedStore {
    private final Map<String, String> data = new HashMap<>();
    private long version;
    long write(String key, String value) { data.put(key, value); return ++version; }
    String read(String key, long snapshot) { return data.get(key); }
    int vacuum(long oldestSnapshot) { return 0; }
    int versions() { return data.size(); }
}`,
    `var s = new VersionedStore();
checkEq(1L, s.write("a", "a1"), "first version"); checkEq(2L, s.write("b", "b2"), "second");
s.write("a", "a3"); s.write("a", "a4"); s.write("b", null);
checkEq("a1", s.read("a", 1), "old snapshot"); checkEq("a1", s.read("a", 2), "between"); checkEq("a3", s.read("a", 3), "middle"); checkEq("a4", s.read("a", 99), "newest");
checkEq(null, s.read("b", 1), "not yet written"); checkEq("b2", s.read("b", 4), "before deletion"); checkEq(null, s.read("b", 5), "deleted"); checkEq(null, s.read("zz", 5), "unknown");
checkEq(5, s.versions(), "all stored");
checkEq(0, s.vacuum(2), "snapshot 2 still needs a1 and b2");
checkEq(1, s.vacuum(3), "a1 is dead"); checkEq("a3", s.read("a", 3), "still readable"); checkEq("b2", s.read("b", 3), "b2 too");
checkEq(3, s.vacuum(5), "a3, b2 and the deletion"); checkEq(1, s.versions(), "only a4"); checkEq("a4", s.read("a", 5), "a4"); checkEq(null, s.read("b", 5), "b remains deleted");
checkEq(0, s.vacuum(5), "nothing left to do");`,
    `import java.util.*;

class VersionedStore {
    private final Map<String, TreeMap<Long, Optional<String>>> data = new HashMap<>();
    private long version;

    long write(String key, String value) {
        data.computeIfAbsent(key, k -> new TreeMap<>()).put(++version, Optional.ofNullable(value));
        return version;
    }

    String read(String key, long snapshot) {
        var versions = data.get(key);
        var e = versions == null ? null : versions.floorEntry(snapshot);
        return e == null ? null : e.getValue().orElse(null);
    }

    int vacuum(long oldestSnapshot) {
        int before = versions();
        for (var versions : data.values()) {
            var visible = versions.floorEntry(oldestSnapshot);
            if (visible == null) continue;
            versions.headMap(visible.getKey(), visible.getValue().isEmpty()).clear();     // a deletion goes too
        }
        data.values().removeIf(Map::isEmpty);
        return before - versions();
    }

    int versions() { return data.values().stream().mapToInt(Map::size).sum(); }
}`],
],
'jooq-mybatis-jdbc-client': [
  ['m', 'Which question best separates these tools?', ['Who writes the SQL: you or the library?', 'Which one is newest?', 'Which one needs no driver?', 'Which one has the most stars?'], 0, 'JdbcClient, MyBatis, jOOQ: you. Spring Data JDBC, JPA: the library.'],
  ['m', 'Since which version does `JdbcClient` exist?', ['Spring 5.0', 'Spring 6.1', 'Spring 4.3', 'Java 21'], 1, 'A fluent API over the same engine as JdbcTemplate.'],
  ['m', 'What does `.single()` do in `JdbcClient` if there are two rows?', ['It returns the first', 'It returns null', 'It throws an exception', 'It returns a list'], 2, 'IncorrectResultSizeDataAccessException; optional() too accepts at most one.'],
  ['m', 'What does jOOQ’s code generator produce?', ['HTML documentation', 'Database tables', 'Hibernate entities only', 'Java classes for tables and columns from the schema'], 3, 'So the compiler checks queries.'],
  ['m', 'What does `#{city}` become in MyBatis?', ['A `?` with a bound value', 'The text of the value', 'A column name', 'A comment'], 0, 'Safe from injection, in contrast to ${city}.'],
  ['m', 'What is dangerous about `${sort}` in a MyBatis statement?', ['It is slow', 'The text is inserted unchecked into the SQL', 'It works only with numbers', 'It needs a transaction'], 1, 'Only with an allow-list.'],
  ['m', 'What does Spring Data JDBC not have, in contrast to JPA?', ['Repositories', 'Transactions', 'A persistence context with dirty checking and lazy loading', 'Generated ids'], 2, 'Nothing is stored without save.'],
  ['m', 'What does Spring Data JDBC do with the children of an aggregate when an existing one is saved?', ['It ignores them', 'It compares row by row', 'It updates only the first', 'It deletes them and inserts them anew'], 3, 'So keep aggregates small.'],
  ['m', 'How does Spring Data JDBC decide between insert and update by default?', ['By whether the @Id is empty (or @Version)', 'By a select beforehand', 'By the name of the method', 'It always inserts'], 0, 'An id assigned by yourself therefore leads to a failed update without @Version.'],
  ['m', 'What does jOOQ’s `multiset` provide?', ['Random sorting', 'Nested collections within one query', 'Several databases at the same time', 'A cache'], 1, 'Without N+1 and without duplicates from a join.'],
  ['m', 'What is the MyBatis tag `<where>` for?', ['It creates an index', 'It checks permissions', 'It sets `where` only if needed and removes a leading `and`', 'It limits the rows'], 2, 'So you do not need where 1=1.'],
  ['m', 'With which tool can N+1 queries occur?', ['Only with Hibernate', 'Only with MyBatis', 'With none', 'With every one, if a query runs in a loop'], 3, 'Lazy loading only hides the loop.'],
  ['m', 'You mix JPA and `JdbcClient` in one transaction and miss your own changes. What was forgotten?', ['`flush()` before the SQL query', '`close()`', 'A second DataSource', '`@Lazy`'], 0, 'JPA holds changes back until the flush.'],
  ['m', 'How is a reference to another aggregate expressed in Spring Data JDBC?', ['@ManyToOne(fetch = LAZY)', 'By its id, for example `AggregateReference`', 'By a proxy', 'Not at all'], 1, 'So you never load half the database accidentally.'],
  ['m', 'What is true of jOOQ’s licence?', ['Always paid', 'Only for students', 'Free for open-source databases, paid for commercial ones such as Oracle', 'GPL for everything'], 2, 'That should be clarified before the decision.'],
  ['m', 'What is MyBatis?', ['An ORM with a session cache for entities', 'A connection pool', 'A migration tool', 'An SQL mapper: methods of an interface are bound to SQL'], 3, 'You write the SQL, it binds and maps.'],
  ['m', 'What does `JdbcClient` do with a `List` as a named parameter in `in (:ids)`?', ['It expands it to as many `?` as there are elements', 'It passes it as text', 'It throws an exception', 'It uses only the first'], 0, 'An empty list however gives invalid SQL.'],
  ['m', 'What is a good division in a larger service?', ['One tool, always', 'Writing with aggregates or JPA, reports with SQL (jOOQ, JdbcClient)', 'Writing with SQL, reading with Hibernate only', 'One tool per developer'], 1, 'Both use the same DataSource and transaction.'],
  ['m', 'How do you test hand-written SQL reliably?', ['By mocking the repository', 'By comparing the text of the SQL', 'Against the real database in a container', 'By code review alone'], 2, 'Only the database knows whether a join is right.'],
  ['m', 'What does the exception translation of Spring do?', ['It translates messages into the user’s language', 'It catches all errors', 'It repeats queries', 'It turns SQL states into classes such as `DuplicateKeyException`'], 3, 'Independent of the database.'],
  ['o', `import java.util.*;
record Cond(String sql, List<Object> binds) {
    Cond and(Cond o) { var l = new ArrayList<>(binds); l.addAll(o.binds); return new Cond(sql + " and " + o.sql, l); }
}
public class Main {
    public static void main(String[] args) {
        var c = new Cond("city = ?", List.of("Rome")).and(new Cond("age >= ?", List.of(18)));
        System.out.println(c.sql() + " " + c.binds());
    }
}`, ['city = ? and age >= ? [Rome, 18]', 'city = Rome and age >= 18 []', 'city = ? and age >= ? [18, Rome]', 'city = ? [Rome]'], 0, 'Text and values are collected separately, in the same order.'],
  ['o', `List<String> parts = new ArrayList<>();
String city = null; Integer min = 5; Boolean active = true;
if (city != null) parts.add("city = ?");
if (min != null) parts.add("price >= ?");
if (active != null) parts.add("active = ?");
System.out.println(parts.isEmpty() ? "" : "where " + String.join(" and ", parts));`, ['where and price >= ? and active = ?', 'where price >= ? and active = ?', 'where city = ? and price >= ? and active = ?', 'price >= ? and active = ?'], 1, 'This is what <where> and noCondition() do for you.'],
  ['o', `var jdbc = org.springframework.jdbc.core.simple.JdbcClient.create(new org.springframework.jdbc.datasource.SingleConnectionDataSource("jdbc:h2:mem:", true));
jdbc.sql("create table t(id int, n varchar(9))").update();
System.out.print(jdbc.sql("insert into t values (1, 'a'), (2, 'b'), (3, 'c')").update() + " ");
System.out.print(jdbc.sql("select n from t where id in (:ids) order by id desc").param("ids", List.of(1, 3)).query(String.class).list() + " ");
System.out.println(jdbc.sql("select n from t where id = :id").param("id", 9).query(String.class).optional());`, ['1 [a, c] Optional.empty', '3 [a, c] null', '3 [c, a] Optional.empty', '3 [c, b, a] Optional.empty'], 2, 'update returns the row count; optional() for at most one row.', { lib: 'Spring JDBC 7.1 (H2)' }],
  ['o', `var jdbc = org.springframework.jdbc.core.simple.JdbcClient.create(new org.springframework.jdbc.datasource.SingleConnectionDataSource("jdbc:h2:mem:", true));
jdbc.sql("create table t(id int primary key)").update();
for (int i : new int[]{1, 2, 1})
    try { jdbc.sql("insert into t values (?)").param(i).update(); System.out.print("ok "); }
    catch (org.springframework.dao.DuplicateKeyException e) { System.out.print("dup "); }
try { jdbc.sql("select id from t").query(Integer.class).single(); }
catch (org.springframework.dao.IncorrectResultSizeDataAccessException e) { System.out.println(e.getActualSize()); }`, ['ok ok ok 3', 'ok ok dup 1', 'ok dup dup 2', 'ok ok dup 2'], 3, 'Spring translates 23505; single() demands exactly one row, there are two.', { lib: 'Spring JDBC 7.1 (H2)' }],
  ['o', `var ctx = org.jooq.impl.DSL.using(org.jooq.SQLDialect.POSTGRES);
var q = ctx.selectFrom("t").where(org.jooq.impl.DSL.field("name", String.class).eq("x' or '1'='1"));
System.out.println(q.getBindValues() + " " + q.getSQL().endsWith("name = ?"));`, ["[x' or '1'='1] true", '[] false', "[x] true", "[x' or '1'='1] false"], 0, 'The value is bound and never appears in the text.', { lib: 'jOOQ 3.21 (H2 database)' }],
  ['o', `var name = org.jooq.impl.DSL.field("name", String.class);
var age = org.jooq.impl.DSL.field("age", Integer.class);
org.jooq.Condition c = org.jooq.impl.DSL.noCondition();
String wantedName = null; Integer minAge = 18;
if (wantedName != null) c = c.and(name.eq(wantedName));
if (minAge != null) c = c.and(age.ge(minAge));
System.out.println(c);`, ['true and age >= 18', 'age >= 18', 'name = null and age >= 18', '(1 = 1 and age >= ?)'], 1, 'noCondition() vanishes as soon as something is added.', { lib: 'jOOQ 3.21 (H2 database)' }],
  ['o', `var f = org.jooq.impl.DSL.field("id", Integer.class);
var t = org.jooq.impl.DSL.table("t");
for (var d : List.of(org.jooq.SQLDialect.POSTGRES, org.jooq.SQLDialect.MYSQL)) {
    String sql = org.jooq.impl.DSL.using(d).insertInto(t, f).values(1).onConflict(f).doNothing().getSQL();
    System.out.print(sql.contains("on conflict") + " ");
}
System.out.println();`, ['true true', 'false false', 'true false', 'false true'], 2, 'Same Java code, different SQL: MySQL does not know on conflict.', { lib: 'jOOQ 3.21 (H2 database)' }],
  ['o', `String template = "select * from t where n = '{n}'";
String input = "x' or '1'='1";
String pasted = template.replace("{n}", input);
System.out.println(pasted.substring(pasted.indexOf("n =")) + " | " + template.replace("'{n}'", "?").substring(22));`, ["n = 'x' | n = ?", "n = 'x' or '1'='1' | where n = ?", "n = ? | n = ?", "n = 'x' or '1'='1' | n = ?"], 3, 'Left the pasting bracket of MyBatis, right the binding one.'],
  ['o', `import java.util.*;
record Order(Long id, int version, List<String> lines) {
    boolean isNew() { return id == null; }
}
public class Main {
    static String save(Order o) { return o.isNew() ? "insert+" + o.lines().size() : "update,delete+" + o.lines().size(); }
    public static void main(String[] args) {
        System.out.println(save(new Order(null, 0, List.of("a", "b"))) + " " + save(new Order(7L, 1, List.of("a", "b", "c"))));
    }
}`, ['insert+2 update,delete+3', 'insert+2 update,delete+1', 'insert+2 insert+3', 'update,delete+2 update,delete+3'], 0, 'As with Spring Data JDBC: with one line more, all three are written anew.'],
  ['o', `int[] queries = {0};
Map<Integer, List<String>> orders = Map.of(1, List.of("a"), 2, List.of("b", "c"), 3, List.of());
Function<Integer, List<String>> one = id -> { queries[0]++; return orders.get(id); };
Function<Collection<Integer>, Map<Integer, List<String>>> many = ids -> { queries[0]++; return orders; };
List<Integer> customers = List.of(1, 2, 3); queries[0]++;
for (int c : customers) one.apply(c);
int loop = queries[0];
queries[0] = 1; many.apply(customers);
System.out.println(loop + " " + queries[0]);`, ['3 1', '4 2', '4 1', '3 2'], 1, 'N+1 in a loop against two queries with IN (…).'],
  ['o', `public class Main {
    interface Mapper { String find(int id); }
    public static void main(String[] args) {
        Mapper m = (Mapper) java.lang.reflect.Proxy.newProxyInstance(Main.class.getClassLoader(), new Class<?>[]{Mapper.class},
            (p, method, a) -> "SQL for " + method.getName() + a.length + ":" + a[0]);
        System.out.println(m.find(7) + " " + java.lang.reflect.Proxy.isProxyClass(m.getClass()));
    }
}`, ['null true', 'SQL for find7:1 true', 'SQL for find1:7 true', 'SQL for find1:7 false'], 2, 'So MyBatis (and Spring Data) implement an interface without a class of yours.'],
  ['o', `Map<String, Object> row = new LinkedHashMap<>();
row.put("first_name", "Ana"); row.put("zip_code", 101);
var sb = new StringBuilder();
for (String c : row.keySet()) {
    String[] p = c.split("_");
    sb.append(p[0]).append(Character.toUpperCase(p[1].charAt(0))).append(p[1].substring(1)).append(' ');
}
System.out.println(sb);`, ['first_name zip_code', 'FirstName ZipCode', 'firstname zipcode', 'firstName zipCode'], 3, 'From snake_case to camelCase: this rule maps columns to record components.'],
  ['t', 'Hibernate, jOOQ, or both? Argue with examples.', 'Hibernate is strong when I load objects, change them and store them: forms, order processes, domain rules with several entities. Dirty checking, cascades and optimistic locking save much code. It is weak in reports with several joins, window functions or bulk changes; there one fights against JPQL and ends with native SQL as text.\njOOQ is strong precisely there: SQL as a typed Java language, checked by the compiler against the schema, dynamic conditions as objects, nested results with multiset. For simple saving of deep object trees it requires more manual work. That is why I like to combine them: commands with JPA, queries for lists and reports with jOOQ directly into records, on the same DataSource and in the same transaction. The only thing to remember is flush before an SQL query. For a small service with ten queries I would take neither, but JdbcClient.'],
  ['t', 'How does Spring Data JDBC differ from Spring Data JPA?', 'On the outside both look alike: repositories with save, findById and queries from method names. Underneath, Spring Data JDBC has no persistence context. An object loaded is an ordinary object, may be a record, is loaded with all its parts, and changes are stored only by an explicit save. There are no proxies, no LazyInitializationException, no surprise flush. What the code says is what happens in the database.\nThe price: save writes the root and replaces all children, since it does not know what has changed. References to other aggregates are only ids. There is no first-level cache and no automatic batching across entities as in Hibernate. This forces you to cut small aggregates in the sense of domain-driven design, which I consider an advantage. I choose it for services with a clear, small model; JPA with large models with many relationships or where the team already masters it.'],
  ['t', 'Explain `#{}` and `${}` in MyBatis, and how you handle a sort column that comes from the user.', '#{name} becomes a question mark in a PreparedStatement, and the value is bound. That is safe and the normal case. ${name} is replaced textually before the statement is prepared. If the value comes from outside, somebody can close the quotation mark and append his own SQL: classic injection. It is necessary only where no question mark is possible, that is, for names of tables and columns.\nFor sorting I therefore never pass on the user’s text. In Java I translate it by a map or an enum: “newest” becomes created_at desc, everything unknown leads to the default or status 400. Only this fixed text reaches the ${}. Alternatively I write a <choose> with the permitted branches into the XML, then there is no ${} at all. In reviews and in the build I search for ${ in the mapper files, since the difference of one character is easily overlooked.'],
  ['t', 'What are the advantages and costs of jOOQ’s code generation?', 'From the schema arise Java classes for tables, columns, keys and enums. Queries are then checked by the compiler: names, types, the number of columns in an insert or a union. If a migration renames a column, the build fails at every place affected, before anything is deployed. In addition there is auto-completion and safe refactoring. In a large application with hundreds of queries that is worth a great deal.\nThe cost: the build needs the schema. Usually Flyway runs against a container during the build, and the generator reads the result; that takes some seconds, or the generated sources are checked in. The developers must learn the DSL, although it reads like SQL. And the licence: free of charge for open-source databases, paid for Oracle, SQL Server and others. For five simple queries I would not introduce it, for complicated or dynamic SQL gladly.'],
  ['t', 'You must build a search with eight optional filters, sorting and paging. How do you do it with different tools?', 'What is important with all of them: values bound, only the filters set become part of the SQL, sorting by an allow-list, an upper limit for the page size. In jOOQ I start with noCondition and add one Condition for each filter set; that is the most readable. In MyBatis <where> with <if> tags, and <choose> for the sorting. With JPA Specifications or Querydsl. With JdbcClient I collect the conditions in a list and join them with and, with named parameters.\nThe “trick” where (:city is null or city = :city) looks elegant, but for eight filters gives the planner a single general plan, and indexes are often not used. For paging deep into the list I prefer keyset paging, that is, where (created_at, id) < (?, ?), instead of a large offset. I test single filters, combinations, an empty result and an attack string against the real database, and look at the plans of the most frequent combinations.'],
  ['t', 'What is the N+1 problem, and does it exist without Hibernate?', 'One query loads N customers, and then one query per customer loads the orders: N+1 round trips. With 100 customers and one millisecond each that is already 100 ms, and it grows with the data. In Hibernate it arises invisibly through lazy loading in a loop. But without Hibernate it arises just as well as soon as I call repository.findOrders(customerId) in a for loop; it is then only more visible. MyBatis has it with nested selects in a resultMap, Spring Data JDBC when loading many aggregates with children.\nSolutions: a join and grouping in Java; two queries, the second with where customer_id in (…); or multiset in jOOQ, which returns nested lists in one query. In JPA join fetch, entity graphs or batch size. To prevent it, I count the statements in tests of important pages, for instance with a DataSource proxy, and look for queries in the monitoring with very many calls and a short duration.'],
  ['t', 'When is `JdbcClient` enough, and when do you want more?', 'It is enough for services with a manageable number of queries, for example up to a few dozen, and for teams that know SQL. It binds parameters, maps to records, closes everything, translates exceptions, and takes part in Spring’s transactions. There is almost nothing to learn and nothing to go wrong. SQL as a text block is well readable and can be copied to the database console for analysis.\nI want more if one of the following hurts: many dynamic conditions, there joining strings becomes unpleasant, jOOQ helps; many queries on a schema that changes often, the compiler helps, again jOOQ; saving nested objects, there I write insert and delete for the parts by hand again and again, Spring Data JDBC or JPA helps. The step is small, as all of them use the same DataSource and I can change over query by query. For batches I use JdbcTemplate.batchUpdate alongside.'],
  ['t', 'What must you watch out for if you combine JPA and direct SQL in one transaction?', 'Both use the same connection when the JpaTransactionManager is in charge, so atomicity is given. The problem is the persistence context. JPA collects changes and writes them only at flush, at the latest on commit. An SQL query through JdbcClient knows nothing of it and reads the old state, so before it I call entityManager.flush(). JPQL queries trigger this themselves, foreign SQL does not.\nIn the other direction: if SQL changes rows that are already loaded as entities, these remain outdated in memory, and a later save can overwrite the change, unless @Version prevents it; the SQL then has to increase the version too. After bulk updates I therefore call clear() or work in a transaction of its own. The second-level cache also has to be informed. The simplest is a clear division: commands with JPA, queries with SQL in read-only transactions, and not mixed within one method.'],
  ['t', 'How do you test data access code?', 'Against the same database as in production, in the same version, with Testcontainers, and with the schema from the real migrations. With Spring Boot I use the slices: @DataJdbcTest, @JdbcTest, @JooqTest or @DataJpaTest load only what is necessary and roll back after each test. One container for the whole run keeps it fast. Each query gets a test with a few deliberately chosen rows: hits, non-hits, NULL, duplicates, empty result, order.\nWhat I do not do: mock JdbcTemplate or the repository in order to test the repository; that only proves that I have called my own mock. H2 I avoid as a replacement because of the differences in dialect and behaviour. For JPA I call flush and clear in the test, otherwise I only read from the persistence context. For important pages I also count the SQL statements, and for large tables I check the plan with explain against realistic amounts of data.'],
  ['t', 'What does “aggregate” mean in Spring Data JDBC, and how do you cut it?', 'A group of objects that belong together, with one root through which everything is accessed: an order with its lines. It is loaded and saved as a whole, and its rules, such as “total at most 10,000”, hold after each transaction. There is one repository per root and none for the lines. Other aggregates, such as customer or product, are referenced only by their id, so loading an order does not pull in the customer.\nI cut by asking: what has to be consistent at the same moment? The rest may follow later. Aggregates should be small, for two reasons: save replaces all children, so a thousand lines cost a thousand inserts; and with optimistic locking two users collide even if they change different parts. A customer with all orders of ten years would be wrong. If only one column of a large aggregate changes, I write a @Modifying query. The version field belongs to the root and protects the whole.'],
  ['c', 'Dynamic conditions', 'Write a `record Where(String sql, List<Object> binds)` with `static Where none()` (empty text), `static Where eq(String column, Object value)` (`column = ?`; for `null` → `column is null` without a value), `static Where in(String column, List<?> values)` (`column in (?, ?)`; an empty list → `1 = 0`), and the methods `and(Where o)`, `or(Where o)`: `(a and b)` or `(a or b)`, where an empty side disappears without parentheses. `String clause()` returns `""` or `" where …"`.',
    `import java.util.*;

record Where(String sql, List<Object> binds) {
    static Where none() { return new Where("1 = 1", List.of()); }
    static Where eq(String column, Object value) { return new Where(column + " = '" + value + "'", List.of()); }
    static Where in(String column, List<?> values) { return none(); }
    Where and(Where o) { return this; }
    Where or(Where o) { return this; }
    String clause() { return " where " + sql; }
}`,
    `checkEq("", Where.none().clause(), "nothing");
var w = Where.none().and(Where.eq("city", "Rome"));
checkEq(" where city = ?", w.clause(), "one condition"); checkEq(List.of("Rome"), w.binds(), "bound");
w = w.and(Where.in("id", List.of(3, 5))).and(Where.none());
checkEq(" where (city = ? and id in (?, ?))", w.clause(), "two"); checkEq(List.of("Rome", 3, 5), w.binds(), "order of values");
w = Where.eq("a", 1).or(Where.eq("b", 2)).and(Where.eq("c", null));
checkEq(" where ((a = ? or b = ?) and c is null)", w.clause(), "nested"); checkEq(List.of(1, 2), w.binds(), "null is not bound");
checkEq(" where 1 = 0", Where.in("id", List.of()).clause(), "empty list");
checkEq("", Where.none().or(Where.none()).clause(), "both empty");
checkEq(" where x = ?", Where.none().or(Where.eq("x", 1)).clause(), "empty or");
checkEq(List.of("x' or '1'='1"), Where.eq("n", "x' or '1'='1").binds(), "attack stays a value");`,
    `import java.util.*;

record Where(String sql, List<Object> binds) {
    static Where none() { return new Where("", List.of()); }

    static Where eq(String column, Object value) {
        return value == null ? new Where(column + " is null", List.of()) : new Where(column + " = ?", List.of(value));
    }
    static Where in(String column, List<?> values) {
        if (values.isEmpty()) return new Where("1 = 0", List.of());
        return new Where(column + " in (" + String.join(", ", Collections.nCopies(values.size(), "?")) + ")", List.copyOf(values));
    }

    Where and(Where o) { return join(" and ", o); }
    Where or(Where o) { return join(" or ", o); }

    private Where join(String op, Where o) {
        if (sql.isEmpty()) return o;
        if (o.sql.isEmpty()) return this;
        List<Object> all = new ArrayList<>(binds);
        all.addAll(o.binds);
        return new Where("(" + sql + op + o.sql + ")", List.copyOf(all));
    }
    String clause() { return sql.isEmpty() ? "" : " where " + sql; }
}`],
  ['c', 'A mapper through a proxy', 'As in MyBatis: write `class Mappers` with the annotation `@Retention(RetentionPolicy.RUNTIME) @interface Sql { String value(); }`, the interface `interface Executor { Object run(String sql, List<Object> binds); }` (both nested) and `static <T> T create(Class<T> type, Executor ex)`. The proxy takes the text from `@Sql`, replaces each `#{0}`, `#{1}` … by `?` and hands over the arguments in the order of the **placeholders** (an index may occur several times). The result of the executor is returned. A method without `@Sql` → `IllegalStateException` with the method’s name. `toString()` returns `"Mapper " + type.getSimpleName()`.',
    `import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;

class Mappers {
    @Retention(RetentionPolicy.RUNTIME) @interface Sql { String value(); }
    interface Executor { Object run(String sql, List<Object> binds); }
    static <T> T create(Class<T> type, Executor ex) {
        return null;
    }
}`,
    `interface Users {
    @Mappers.Sql("select name from users where id = #{0}") String name(int id);
    @Mappers.Sql("select count(*) from users where city = #{1} and (age > #{0} or city = #{1})") int count(int age, String city);
    @Mappers.Sql("select 1") int one();
    void missing();
}
List<String> log = new ArrayList<>();
Users u = Mappers.create(Users.class, (sql, binds) -> { log.add(sql + " " + binds); return sql.contains("name") ? "Ana" : 42; });
checkEq("Ana", u.name(7), "result"); checkEq("select name from users where id = ? [7]", log.get(0), "one parameter");
checkEq(42, u.count(18, "Rome"), "number");
checkEq("select count(*) from users where city = ? and (age > ? or city = ?) [Rome, 18, Rome]", log.get(1), "order of the placeholders");
checkEq(42, u.one(), "without arguments"); checkEq("select 1 []", log.get(2), "no values");
String msg = "";
try { u.missing(); } catch (IllegalStateException e) { msg = e.getMessage(); }
check(msg != null && msg.contains("missing"), "method without SQL");
checkEq("Mapper Users", u.toString(), "toString"); checkEq(3, log.size(), "toString is no query");`,
    `import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;
import java.util.regex.*;

class Mappers {
    @Retention(RetentionPolicy.RUNTIME) @interface Sql { String value(); }
    interface Executor { Object run(String sql, List<Object> binds); }

    private static final Pattern PLACEHOLDER = Pattern.compile("#\\\\{(\\\\d+)}");

    static <T> T create(Class<T> type, Executor ex) {
        Object proxy = Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[]{type}, (p, method, args) -> {
            if (method.getDeclaringClass() == Object.class)
                return switch (method.getName()) {
                    case "toString" -> "Mapper " + type.getSimpleName();
                    case "hashCode" -> System.identityHashCode(p);
                    default -> p == args[0];                       // equals
                };
            Sql sql = method.getAnnotation(Sql.class);
            if (sql == null) throw new IllegalStateException("no @Sql on " + method.getName());
            List<Object> binds = new ArrayList<>();
            Matcher m = PLACEHOLDER.matcher(sql.value());
            while (m.find()) binds.add(args[Integer.parseInt(m.group(1))]);
            return ex.run(m.replaceAll("?"), binds);
        });
        return type.cast(proxy);
    }
}`],
  ['c', 'What does save have to do?', 'Spring Data JDBC replaces all children. Do better: write `class Diff` with `record Line(int id, String item, int qty) {}` (nested; `id == 0` means new) and `static List<String> plan(List<Line> stored, List<Line> wanted)`. Result in this order: `"delete <id>"` for stored lines that are missing in `wanted` (ascending by id), `"update <id>"` for lines that have changed (in the order of `wanted`), `"insert <item>"` for new ones (in the order of `wanted`). Unchanged lines give nothing. An id ≠ 0 in `wanted` that is not stored → `IllegalStateException`.',
    `import java.util.*;

class Diff {
    record Line(int id, String item, int qty) {}
    static List<String> plan(List<Line> stored, List<Line> wanted) {
        List<String> out = new ArrayList<>();
        for (Line l : stored) out.add("delete " + l.id());
        for (Line l : wanted) out.add("insert " + l.item());
        return out;
    }
}`,
    `BiFunction<Integer, String, Diff.Line> l = (id, s) -> new Diff.Line(id, s.split(":")[0], Integer.parseInt(s.split(":")[1]));
var stored = List.of(l.apply(3, "milk:1"), l.apply(1, "tea:2"), l.apply(2, "cake:1"));
checkEq(List.of(), Diff.plan(stored, stored), "nothing changed");
checkEq(List.of("insert jam"), Diff.plan(stored, List.of(stored.get(0), l.apply(0, "jam:1"), stored.get(1), stored.get(2))), "only the new one");
checkEq(List.of("delete 1", "delete 3", "update 2", "insert jam", "insert egg"), Diff.plan(stored, List.of(l.apply(0, "jam:1"), l.apply(2, "cake:9"), l.apply(0, "egg:6"))), "all three kinds");
checkEq(List.of("delete 1", "delete 2", "delete 3"), Diff.plan(stored, List.of()), "all gone");
checkEq(List.of("update 3", "update 1"), Diff.plan(stored, List.of(l.apply(3, "milk:2"), l.apply(1, "coffee:2"), l.apply(2, "cake:1"))), "order of wanted");
boolean refused = false;
try { Diff.plan(stored, List.of(l.apply(99, "x:1"))); } catch (IllegalStateException e) { refused = true; }
check(refused, "unknown id");`,
    `import java.util.*;

class Diff {
    record Line(int id, String item, int qty) {}

    static List<String> plan(List<Line> stored, List<Line> wanted) {
        Map<Integer, Line> remaining = new TreeMap<>();
        for (Line l : stored) remaining.put(l.id(), l);

        List<String> updates = new ArrayList<>(), inserts = new ArrayList<>();
        for (Line w : wanted) {
            if (w.id() == 0) { inserts.add("insert " + w.item()); continue; }
            Line old = remaining.remove(w.id());
            if (old == null) throw new IllegalStateException("line " + w.id() + " is not stored");
            if (!old.equals(w)) updates.add("update " + w.id());
        }
        List<String> out = new ArrayList<>();
        for (int id : remaining.keySet()) out.add("delete " + id);
        out.addAll(updates);
        out.addAll(inserts);
        return out;
    }
}`],
],
};
