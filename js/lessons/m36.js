import { lesson } from '../mk.js';
export default {
'db-fundamentals-recap': lesson({
  min: 21,
  learn: ['Explain what a relational database gives a Java program that a `Map` does not', 'Choose keys: natural, surrogate, `IDENTITY`, sequence, UUIDv7', 'Recognise the first three normal forms by the anomalies they prevent', 'Let constraints and SQL states work for your Java code', 'Say exactly what A, C, I and D promise', 'Predict what a join, an index and `NULL` do to a query'],
  met: ['Who guarantees it', 'If it is missing', 'Seen from Java'],
  boxes: [['app', 'Java service', 'code', 'objects, threads'], ['sql', 'SQL', 'chat', 'says what, not how'], ['engine', 'Database engine', 'gear', 'plans, locks, checks'], ['disk', 'Tables + log', 'db', 'survive the crash']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'TABLES', c: ['customer(id PK, email UQ)', 'orders(id PK, customer_id FK)', 'order_line(order_id, item)'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why not simply a `Map` and a JSON file?',
      p: ['For the first version of the shop a `ConcurrentHashMap<Integer, Order>` was enough, written to a file every minute. Then: the process dies between “money taken” and “order stored”. Two servers run and each has its own map. A query for all orders over 100 euros of customers from Bern reads everything. An order refers to a customer who no longer exists.',
        'A relational database solves exactly these problems, and has done so for fifty years: durability, several clients at once, queries nobody planned for, and rules about the data. This lesson is the **compressed knowledge** you need for the next ones; the SQL course linked here teaches each point in depth. What is new here is the view from Java: what each concept means for your code.'],
      c: ['key', 'A database is shared, durable state with rules. Objects are private, short-lived state with behaviour.'], on: ['app', 'engine', 'disk'], f: [['app', 'sql', 'good', 'JDBC']], note: 'Map: one process, gone after a crash      Table: many clients, survives, checks rules', m: ['the engine', 'you build it yourself', 'JDBC driver'], hub: [['sql', 'what-is-a-database'], ['sql', 'choosing-database']] },
    { tag: 'THEORY', n: 'Relational', h: 'Tables, rows, and a language that says *what*',
      p: ['A table is a set of rows with the same columns; each column has a type. Relationships are not pointers but **equal values**: `orders.customer_id = customer.id`. That is the most important difference from objects. A Java object knows its neighbour by reference and only in one direction; a join works in both directions and between any columns.',
        'SQL is **declarative**: you describe the result, and the *optimizer* decides on the way: which index, which order of the joins, which algorithm. The same query may be executed differently tomorrow, when the table has grown. So `EXPLAIN` is for SQL what a profiler is for Java. And without `ORDER BY` no order is promised, just as with a `HashSet`.'],
      c: ['key', 'A foreign key is a value and not a pointer. The join is calculated at query time.'], on: ['sql', 'engine'], f: [['sql', 'engine', 'good', 'what → how']], note: 'select c.name, sum(o.cents) from customer c join orders o on o.customer_id = c.id group by c.name', m: ['the optimizer', '-', 'List<Row>'], hub: [['sql', 'inner-join'], ['sql', 'explain-plans']] },
    { tag: 'CONCEPT', n: 'Keys', h: 'Primary keys: natural or artificial?',
      p: ['A *candidate key* is a minimal set of columns that identifies a row. One of them becomes the **primary key**, the others get `UNIQUE`. A *natural* key comes from the domain (IBAN, ISBN, e-mail), a *surrogate* key has no meaning. Natural keys change more often than you think: people get new e-mail addresses, and then all foreign keys must follow. So the usual choice is a surrogate as primary key **and** `UNIQUE` on the natural one.',
        'Composite keys such as `(order_id, line_no)` fit tables that have no life of their own. For Java: a surrogate key is `null` before saving, and that is why `equals` and `hashCode` of entities are a subject of their own (M37). A `UNIQUE` constraint is also the only safe way to prevent duplicates. `if (!exists(email)) insert(…)` has a race between two threads.'],
      c: ['warn', 'Check-then-insert is a race. Only a `UNIQUE` constraint prevents duplicates reliably.'], on: ['engine', 'disk'], o: { mem: { c: ['id BIGINT PRIMARY KEY', 'email VARCHAR(320) UNIQUE NOT NULL'], hl: [0, 1] } }, note: 'create table customer(id bigint generated always as identity primary key, email varchar(320) not null unique)', m: ['UNIQUE index', 'duplicates under load', 'SQL state 23505'], hub: [['sql', 'constraints-keys']] },
    { tag: 'TRADE-OFF', n: 'Which id', h: '`IDENTITY`, sequence, UUID: who assigns the number?',
      p: ['**`IDENTITY`** (`AUTO_INCREMENT` in MySQL): the database assigns the number while inserting; Java learns it afterwards through generated keys. **Sequence** (PostgreSQL, Oracle): numbers can be fetched beforehand and in blocks, which makes batches with Hibernate possible. Both have **gaps**: a rolled-back insert does not give its number back. Do not use them as invoice numbers.',
        '**UUIDs** are generated in the program, without a round trip and on many servers at once. A random UUIDv4 (`UUID.randomUUID()`) lands at a random position in the B-tree index: many page splits and a poor cache rate in large tables, above all in MySQL, where the table is sorted by the primary key. **UUIDv7** begins with the time and is thus nearly ascending. PostgreSQL 18 has `uuidv7()`; in Java you use a library or JDK 26 and later (`UUID.ofEpochMillis`). Store it as `uuid` or `BINARY(16)`, not as text with 36 characters.'],
      table: [['', '`IDENTITY`', 'Sequence', 'UUIDv4', 'UUIDv7'], ['Assigned by', 'database, on insert', 'database, beforehand', 'program', 'program'], ['Size', '8 bytes', '8 bytes', '16', '16'], ['Index', 'ascending', 'ascending', 'random', 'nearly ascending'], ['Batch insert in Hibernate', 'no', 'yes', 'yes', 'yes'], ['Guessable from outside', 'yes', 'yes', 'no', 'reveals the time']],
      c: ['tip', 'Sequence for one database, UUIDv7 if several systems create ids.'], on: ['app', 'engine'], note: 'insert … (rolled back) used 17 → the next row gets 18. Gaps are normal.', m: ['database or program', '-', 'getGeneratedKeys()'], hub: [['sys', 'unique-ids']] },
    { tag: 'CONCEPT', n: 'Constraints', h: 'Constraints: rules nobody can get round',
      p: ['`NOT NULL`, `UNIQUE`, `CHECK (cents >= 0)`, `REFERENCES customer(id)`. The checks in Java apply to **your** program. Constraints apply to everyone: the second service, the night job, the colleague with a SQL console, and the bug in next year’s release. Both have their place: Java gives the user friendly messages, the database guarantees the truth.',
        'A violation arrives in Java as a `SQLException` with a standardised five-character **SQL state**: `23505` unique, `23503` foreign key (H2 uses 23506 for a missing parent row), `23502` null, `23514` check in PostgreSQL. The first two characters are the class: 23 always means integrity. Spring translates that into `DuplicateKeyException` and `DataIntegrityViolationException`. MySQL reports 23000 for all of them, and there the vendor code (1062 = duplicate) tells you more.'],
      c: ['key', 'Validation in Java for the user, constraints in the database for the truth.'], on: ['engine', 'app'], f: [['engine', 'app', 'bad', 'SQL state 23505']], note: 'catch (SQLException e) { if (e.getSQLState().startsWith("23")) … }', m: ['the engine, for everyone', 'dirty data after a year', 'SQLException'], hub: [['sql', 'constraints-keys']] },
    { tag: 'THEORY', n: 'Normal forms', h: 'Normalisation: every fact in exactly one place',
      p: ['One wide table `order(id, customer, city, items, …)` leads to **anomalies**. *Update*: Ana moves, and her city must be changed in 40 rows; one is forgotten. *Insert*: a customer without an order cannot be stored. *Delete*: with the last order the customer disappears. The normal forms remove the causes step by step.',
        '**1NF**: each cell contains one value, no list `"tea,coffee"`. **2NF**: no column depends on only a *part* of a composite key: in `order_line(order_id, item_id, item_name)` the name depends only on `item_id`. **3NF**: no non-key column depends on another non-key column: `zip → city`. In short: *every non-key column depends on the key, the whole key, and nothing but the key*.'],
      c: ['key', 'The key, the whole key, and nothing but the key.'], on: ['disk'], bad: [], o: { mem: { c: ['order 1 · Ana · Bern · tea,coffee', 'order 2 · Ana · Berlin · tea'], hl: [0, 1] } }, note: 'order(1, Ana, Bern), order(2, Ana, Berlin)   → where does Ana live?', m: ['the schema', 'contradictions', 'DRY for data'], hub: [['sql', 'first-normal-form'], ['sql', 'second-normal-form'], ['sql', 'third-normal-form']] },
    { tag: 'TRADE-OFF', n: 'Denormalising', h: 'When a fact may stand twice',
      p: ['The price in `order_line` looks like a repetition of `item.price`, and is not one: it is the price **at the time of ordering**. If you leave it out, a price change alters old invoices. That is a different fact with the same value. Such historical copies are correct, and they are a favourite interview question.',
        'True denormalisation keeps the same fact twice in order to read faster: a column `customer.order_count`, a table with daily totals, a JSON document for the product page. Then somebody must keep both consistent: a trigger, a transaction, an event. Rule: first normalise, then measure, then try indexes, and only if this is not enough, copy deliberately and write down who is responsible for the update.'],
      c: ['tip', 'The price in the order line is not redundancy. It is a fact about the past.'], on: ['disk', 'engine'], note: 'order_line(order_id, item_id, quantity, unit_cents)     item(item_id, name, current_cents)', m: ['you, not the engine', 'copies drift apart', 'one place that writes both'], hub: [['sql', 'denormalization']] },
    { tag: 'THEORY', n: 'ACID', h: 'ACID, one letter at a time',
      p: ['**Atomicity**: all changes of a transaction or none; it is about aborting, not about threads. **Consistency**: declared rules hold at the end; only the rules that you declared, and “the sum of both accounts stays equal” is the task of your program. **Isolation**: parallel transactions disturb each other only as much as the isolation level allows. **Durability**: after `COMMIT` the data survive a crash.',
        'The mechanism behind A and D is the **write-ahead log**: before a page in the table is changed, a description of the change is written into a log and forced to disk at commit (`fsync`). After a crash the log is replayed, and unfinished transactions are ignored or undone. So a commit costs at least one disk write, and 1000 inserts with a commit each are much slower than one transaction with 1000 inserts.'],
      table: [['Letter', 'Promise', 'Mechanism', 'In Java'], ['A', 'all or nothing', 'log, undo', '`rollback()`'], ['C', 'declared rules hold', 'constraints + your code', '`SQLException` 23xxx'], ['I', 'as if (nearly) alone', 'MVCC, locks', '`setTransactionIsolation`'], ['D', 'survives the crash', 'write-ahead log, `fsync`', 'after `commit()` returns']],
      c: ['key', 'The C is half your job: the database only checks what you have declared.'], on: ['engine', 'disk'], f: [['engine', 'disk', 'good', 'log first']], note: 'begin → log: “acc 1: 100 → 70”, “acc 2: 50 → 80” → COMMIT record + fsync → ok', m: ['the log', 'half a transfer', 'commit / rollback'], hub: [['sql', 'acid'], ['sys', 'acid']] },
    { tag: 'THEORY', n: 'Isolation', h: 'Four levels and what they still allow',
      p: ['*Dirty read*: I see data that are not committed. *Non-repeatable read*: the same row has another value the second time. *Phantom*: the same search finds additional rows. The standard defines four levels by which of these they permit. Reality differs: PostgreSQL never has dirty reads, its `REPEATABLE READ` is a snapshot without phantoms, and MySQL’s default is `REPEATABLE READ` while most others use `READ COMMITTED`.',
        'The error you will really make is the **lost update**: two threads read stock 1, both calculate 0 in Java, both write 0, and two people have bought the last article. `READ COMMITTED` permits this. The cures: calculate in SQL (`set stock = stock - 1 where id = ? and stock > 0`), lock (`select … for update`), or a version column (optimistic). The lesson on JDBC transactions shows all three.'],
      table: [['Level', 'Dirty', 'Non-repeatable', 'Phantom'], ['`READ UNCOMMITTED`', 'possible', 'possible', 'possible'], ['`READ COMMITTED`', '-', 'possible', 'possible'], ['`REPEATABLE READ`', '-', '-', 'possible (standard)'], ['`SERIALIZABLE`', '-', '-', '-']],
      c: ['warn', 'Read, calculate in Java, write: at `READ COMMITTED` this loses updates.'], bad: ['app'], on: ['engine'], note: 'T1: read 1   T2: read 1   T1: write 0   T2: write 0   → sold twice', m: ['the level', 'lost updates', 'setTransactionIsolation'], hub: [['sql', 'isolation-levels'], ['sys', 'lost-updates-write-skew']] },
    { tag: 'CONCEPT', n: 'Index', h: 'Index: sorted access instead of reading everything',
      p: ['Without an index the engine reads the whole table: O(n). An index is almost always a **B+ tree**, comparable to a `TreeMap` on disk with several hundred entries per node, so that four levels suffice for hundreds of millions of rows. It serves equality, ranges, `ORDER BY` and prefixes (`LIKE \'An%\'`), but not `LIKE \'%na\'` and not `lower(email) = ?`, unless the index is built on the expression.',
        'With `(customer_id, created_at)` the order counts, as in a telephone directory: usable for `customer_id` alone or both, not for `created_at` alone. Each index makes writing slower and takes space. A foreign key has **no** automatic index in PostgreSQL (in MySQL it does), and this is one of the most frequent causes of slow deletes and joins. From Java you notice a missing index as a query that becomes slower every month.'],
      c: ['tip', 'In PostgreSQL create the index on foreign key columns yourself.'], on: ['engine', 'disk'], note: 'TreeMap.get → O(log n)     full scan → for (Row r : table) if (…)     hash join → HashMap', m: ['you create it', 'slower every month', 'time in the query'], hub: [['sql', 'btree-indexes'], ['sql', 'composite-covering']] },
    { tag: 'PROBLEM', n: 'NULL', h: '`NULL` is not Java’s `null`',
      p: ['In SQL `NULL` means “unknown”, and a comparison with something unknown is itself *unknown*: neither true nor false. `where discount <> 10` therefore does not return rows without a discount. `NULL = NULL` is not true; you write `IS NULL`. `NOT IN (1, 2, NULL)` never returns a row, the most malicious trap of all. `count(col)` skips `NULL`, `sum` over nothing is `NULL` and not 0.',
        'In Java a second trap joins in: `rs.getInt("discount")` returns **0** for `NULL`, because `int` cannot be null. Afterwards ask `rs.wasNull()`, or use `rs.getObject("discount", Integer.class)`. And most databases allow **several** `NULL`s in a `UNIQUE` column, since unknown values are not equal.'],
      c: ['warn', '`rs.getInt` turns `NULL` into 0. Use `getObject(col, Integer.class)` when the difference matters.'], bad: ['sql', 'app'], note: 'where discount <> 10          → rows with NULL are missing      where discount is distinct from 10   → they are there', m: ['three-valued logic', 'rows are missing silently', 'wasNull()'], hub: [['sql', 'null-logic']] },
    { tag: 'BRIDGE', n: 'Objects', h: 'Between objects and tables: the impedance mismatch',
      p: ['Objects have identity, inheritance, references in one direction and nested lists. Tables have keys, no inheritance, relationships in both directions and flat rows. Loading an order with its lines needs a join whose result repeats the order in each row, or two queries. If you load the lines for each order separately, you have **N+1** queries, the most frequent performance problem in Java applications.',
        'The tools of the coming lessons are different answers. **JDBC**: you write everything yourself. **JdbcClient, MyBatis**: your SQL, automatic mapping. **jOOQ**: SQL as typed Java. **JPA/Hibernate**: objects in the foreground, SQL is generated. All of them stand on JDBC and all of them assume that you know what happens in the database.'],
      c: ['key', 'No tool saves you from knowing SQL. It only saves typing.'], on: ['app', 'sql', 'engine', 'disk'], f: [['app', 'sql', 'good', 'mapping']], note: '1 query for 100 orders + 100 queries for the lines = 101 round trips', m: ['you or the framework', 'N+1', 'join or two queries'], hub: [['sql', 'jpa-hibernate'], ['rest', 'n-plus-one']] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Typical questions',
      p: ['Interviews for Java positions almost always include a small schema (“design tables for a library”) and a query with `GROUP BY`. When designing, say aloud: entities, keys, relationships with their cardinality, constraints, then indexes from the queries. For N:M you need a join table with a composite key.',
        'With theory, avoid the learned list: give an example for each letter of ACID, and mention that the C depends on you. That distinguishes you from those who only expand the abbreviation.'],
      table: [['Question', 'Short answer'], ['Primary key or unique?', 'one per table, never null; several, null usually allowed'], ['`WHERE` or `HAVING`?', 'before grouping; after grouping'], ['`DELETE`, `TRUNCATE`, `DROP`?', 'rows; all rows quickly; the table itself'], ['3NF in one sentence?', 'the key, the whole key, nothing but the key'], ['Why gaps in ids?', 'a rollback does not return numbers'], ['Is ACID enough against overselling?', 'no, lost updates are possible at `READ COMMITTED`']],
      c: ['tip', 'In schema tasks begin with keys and constraints. Indexes follow from the queries.'], on: ['engine', 'disk'], note: 'N:M → loan(book_id, member_id, since, primary key(book_id, member_id, since))', m: ['-', '-', '-'] },
    { tag: 'RECAP', n: 'Rules', h: 'The rules of this lesson',
      p: ['The first program builds the two main mechanisms in plain Java: a write-ahead log with a crash in the middle of a transfer, and the difference between a nested loop and a hash join. The second one uses a real database from Java and shows constraints with their SQL states, `NULL`, gaps in ids and a rollback.',
        'From here on it becomes practical: the next lesson takes JDBC apart, on which everything else is built.'],
      table: [['Rule', 'Reason'], ['Surrogate key + `UNIQUE` on the natural one', 'natural keys change'], ['Constraints as well as validation', 'apply to everyone'], ['Normalise first', 'no contradictions'], ['Calculate in SQL or lock', 'no lost updates'], ['Index foreign keys', 'joins and deletes'], ['`IS NULL`, `getObject`', 'unknown is neither 0 nor equal']],
      c: ['key', 'Declare rules in the schema, keep each fact once, and know what a transaction does not promise.'], on: ['app', 'sql', 'engine', 'disk'], note: 'keys · constraints · normal forms · ACID · isolation · index · NULL', m: ['the engine', 'you notice it late', 'SQLException'] },
  ],
  code: { title: 'JAVA', name: 'Mechanisms.java', note: 'A write-ahead log that survives a crash, and two join algorithms, in plain Java.', src: `import java.util.*;

public class Mechanisms {
    /** Accounts in memory plus a log that survives the crash. */
    static class MiniDb {
        final List<String> log = new ArrayList<>();                  // "on disk"
        Map<String, Integer> pages = new TreeMap<>(Map.of("ana", 100, "ben", 50));

        void transfer(int tx, String from, String to, int amount, boolean crash) {
            write(tx, from, pages.get(from) - amount);
            if (crash) { pages = null; return; }                     // power failure: memory is lost
            write(tx, to, pages.get(to) + amount);
            log.add(tx + " COMMIT");                                 // from here on it is durable
        }
        private void write(int tx, String key, int value) {
            log.add(tx + " SET " + key + " " + value);               // first the log …
            pages.put(key, value);                                   // … then the page
        }
        /** Replays the log: only transactions with a COMMIT record count. */
        void recover() {
            Set<String> committed = new HashSet<>();
            for (String l : log) if (l.endsWith("COMMIT")) committed.add(l.split(" ")[0]);
            pages = new TreeMap<>(Map.of("ana", 100, "ben", 50));
            for (String l : log) {
                String[] p = l.split(" ");
                if (p[1].equals("SET") && committed.contains(p[0])) pages.put(p[2], Integer.parseInt(p[3]));
            }
        }
    }

    record Customer(int id, String name) {}
    record Order(int id, int customerId) {}

    public static void main(String[] args) {
        MiniDb db = new MiniDb();
        db.transfer(1, "ana", "ben", 30, false);
        System.out.println("after commit:   " + db.pages);
        db.transfer(2, "ana", "ben", 50, true);
        System.out.println("log on disk:    " + db.log);
        db.recover();
        System.out.println("after recovery: " + db.pages + ", sum " + db.pages.values().stream().mapToInt(i -> i).sum());

        List<Customer> customers = new ArrayList<>();
        List<Order> orders = new ArrayList<>();
        for (int i = 0; i < 1000; i++) customers.add(new Customer(i, "c" + i));
        for (int i = 0; i < 3000; i++) orders.add(new Order(i, i * 7 % 1000));

        int steps = 0, rows = 0;
        for (Order o : orders) for (Customer c : customers) { steps++; if (o.customerId() == c.id()) rows++; }
        System.out.println("nested loop: " + rows + " rows, " + steps + " comparisons");

        Map<Integer, Customer> hash = new HashMap<>();
        steps = 0; rows = 0;
        for (Customer c : customers) { steps++; hash.put(c.id(), c); }
        for (Order o : orders) { steps++; if (hash.containsKey(o.customerId())) rows++; }
        System.out.println("hash join:   " + rows + " rows, " + steps + " steps");
    }
}
`, out: `after commit:   {ana=70, ben=80}
log on disk:    [1 SET ana 70, 1 SET ben 80, 1 COMMIT, 2 SET ana 20]
after recovery: {ana=70, ben=80}, sum 150
nested loop: 3000 rows, 3000000 comparisons
hash join:   3000 rows, 4000 steps`, noviz: true },
  codes: [{ title: 'JAVA', name: 'FromJava.java', lib: 'JDBC (H2 database)', note: 'Constraints and their SQL states, gaps in ids, NULL, a rolled-back transfer.', src: `import java.sql.*;

public class FromJava {
    static Statement st;

    static void run(String title, String sql) {
        try { st.executeUpdate(sql); System.out.println(title + ": ok"); }
        catch (SQLException e) { System.out.println(title + ": refused, SQL state " + e.getSQLState()); }
    }
    static String ask(String sql) throws SQLException {
        try (ResultSet rs = st.executeQuery(sql)) {
            StringBuilder sb = new StringBuilder();
            while (rs.next()) sb.append(sb.isEmpty() ? "" : " ").append(rs.getString(1));
            return "[" + sb + "]";
        }
    }

    public static void main(String[] args) throws SQLException {
        try (Connection db = DriverManager.getConnection("jdbc:h2:mem:")) {
            st = db.createStatement();
            st.execute("create table customer(id int generated always as identity primary key, email varchar(20) not null unique, discount int)");
            st.execute("create table orders(id int primary key, customer_id int not null references customer(id), cents int check (cents >= 0))");

            run("ana", "insert into customer(email, discount) values ('ana@x', 10)");
            run("ana again", "insert into customer(email) values ('ana@x')");
            run("no e-mail", "insert into customer(discount) values (5)");
            run("e-mail too long", "insert into customer(email) values ('a-very-long-address@example.com')");
            run("ben", "insert into customer(email) values ('ben@x')");
            run("order without customer", "insert into orders values (1, 99, 100)");
            run("negative amount", "insert into orders values (1, 1, -5)");
            run("order", "insert into orders values (1, 1, 100)");
            run("delete ana", "delete from customer where email = 'ana@x'");
            System.out.println("ids with gaps: " + ask("select id from customer order by id"));

            System.out.println("discount <> 10: " + ask("select email from customer where discount <> 10"));
            System.out.println("is distinct:    " + ask("select email from customer where discount is distinct from 10"));
            System.out.println("not in (5, null): " + ask("select email from customer where id not in (5, null)"));
            try (ResultSet rs = st.executeQuery("select discount from customer where email = 'ben@x'")) {
                rs.next();
                System.out.println("getInt " + rs.getInt(1) + ", wasNull " + rs.wasNull() + ", getObject " + rs.getObject(1, Integer.class));
            }

            st.execute("create table account(name varchar(9) primary key, cents int check (cents >= 0))");
            st.execute("insert into account values ('ana', 100), ('ben', 50)");
            db.setAutoCommit(false);
            try {
                st.executeUpdate("update account set cents = cents + 150 where name = 'ben'");
                st.executeUpdate("update account set cents = cents - 150 where name = 'ana'");     // violates the check
                db.commit();
            } catch (SQLException e) {
                db.rollback();
                System.out.println("transfer: " + e.getSQLState() + ", rolled back, balances " + ask("select cents from account order by name"));
            }
        }
    }
}
`, out: `ana: ok
ana again: refused, SQL state 23505
no e-mail: refused, SQL state 23502
e-mail too long: refused, SQL state 22001
ben: ok
order without customer: refused, SQL state 23506
negative amount: refused, SQL state 23513
order: ok
delete ana: refused, SQL state 23503
ids with gaps: [1 5]
discount <> 10: []
is distinct:    [ben@x]
not in (5, null): []
getInt 0, wasNull true, getObject null
transfer: 23513, rolled back, balances [100 50]` }],
  quiz: [['Two threads check `exists(email)` and then insert. What prevents a duplicate reliably?', ['A `synchronized` method', 'A `UNIQUE` constraint', 'A longer transaction'], 1, 'It also applies to the second server and every other client.'], ['`where discount <> 10`: which rows are missing unexpectedly?', ['Those with `NULL`', 'Those with 0', 'None'], 0, 'A comparison with unknown is unknown, not true.'], ['Why does `order_line` store the price although `item` has one?', ['For speed only', 'By mistake', 'It is the price at the time of the order, a fact of its own'], 2, 'Otherwise old invoices would change.']],
  cheat: ['Relationship = equal values, evaluated by the join; no order without `ORDER BY`.', 'Surrogate key + `UNIQUE` on the natural key; ids have gaps.', 'UUIDv7 instead of v4 for index locality; sequence for batches.', 'SQL state class 23 = integrity: 23505 unique, 23503 foreign key, 23502 null.', '1NF one value per cell, 2NF whole key, 3NF nothing but the key.', 'ACID: C only for declared rules; D through the write-ahead log.', 'Lost update: calculate in SQL, `for update`, or a version column.', 'B+ tree: equality, range, prefix, leftmost columns.', '`NULL`: `IS NULL`, `NOT IN` trap, `rs.wasNull()`.'],
}),
'jdbc-deep': lesson({
  min: 25,
  learn: ['Describe the path of a query from `DataSource` to `ResultSet`', 'Choose between `Statement`, `PreparedStatement` and `CallableStatement`', 'Map SQL types to Java types, including `NULL`, times and `BigDecimal`', 'Control fetch size and streaming of large results', 'Close resources correctly and read `SQLException`', 'Use metadata for generic tools'],
  met: ['Round trips', 'Must be closed', 'Typical error'],
  boxes: [['ds', 'DataSource', 'key', 'gives connections'], ['conn', 'Connection', 'server', 'one session, one TX'], ['ps', 'PreparedStatement', 'code', 'SQL + parameters'], ['rs', 'ResultSet', 'eye', 'cursor over rows']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'RESULT SET CURSOR', c: ['before first', 'Ana', 'Ben', 'Cleo', 'after last'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'What is underneath Hibernate, jOOQ and JdbcClient?',
      p: ['Whatever tool you use: at the bottom a `java.sql.Connection` sends a `PreparedStatement` and reads a `ResultSet`. JDBC has been in the JDK since 1997 (version 1.1), and all the frameworks only relieve you of typing. If production reports `Connection is closed`, `too many open cursors` or an `OutOfMemoryError` while reading ten million rows, only knowledge of this layer helps.',
        'JDBC is an **interface**: `java.sql` contains almost only interfaces, and the driver of the manufacturer implements them. So your code compiles without a driver and works with any database whose SQL you speak. This is a good example for interviews of the bridge between abstraction and implementation. In this lesson we follow one query from beginning to end.'],
      c: ['key', 'JDBC is a set of interfaces. The driver on the class path brings the implementation.'], on: ['ds', 'conn', 'ps', 'rs'], f: [['ds', 'conn', 'good', 'getConnection'], ['conn', 'ps', 'good', 'prepare'], ['ps', 'rs', 'good', 'execute']], note: 'Connection c = ds.getConnection();  PreparedStatement p = c.prepareStatement(sql);  ResultSet r = p.executeQuery();', m: ['1 per execute', 'all three', 'connection leak'], hub: [['sql', 'jdbc']] },
    { tag: 'THEORY', n: 'Driver', h: 'How the driver is found',
      p: ['`DriverManager.getConnection("jdbc:postgresql://host:5432/shop", user, password)` asks each registered driver whether it accepts the URL. Registration has been automatic since JDBC 4 (Java 6): the driver jar contains `META-INF/services/java.sql.Driver`, and the `ServiceLoader` reads it. `Class.forName("org.postgresql.Driver")` in old tutorials is superfluous. The message `No suitable driver found` means: jar missing or a typing error in the URL.',
        'All common drivers are **type 4**: pure Java that speaks the network protocol of the database directly. Types 1 to 3 (ODBC bridge, native library, middleware server) are history; the ODBC bridge disappeared with Java 8. Opening a connection costs a TCP connection, perhaps TLS, login, and in PostgreSQL a new process on the server: 5 to 50 ms. That is the reason for connection pools.'],
      c: ['warn', '`No suitable driver` almost always means: driver jar missing at run time, or a wrong URL prefix.'], on: ['ds'], note: 'jdbc:postgresql://localhost:5432/shop   jdbc:mysql://localhost:3306/shop   jdbc:h2:mem:shop', m: ['several for opening', 'Connection', 'No suitable driver'] },
    { tag: 'CONCEPT', n: 'DataSource', h: '`DataSource` instead of `DriverManager`',
      p: ['`DataSource` is an interface with practically one method, `getConnection()`. Behind it can be a new connection each time, a **pool** (HikariCP), a proxy that routes between primary and replica, or a test container. Your repository gets it through the constructor and knows neither URL nor password. `DriverManager` is static and always opens a new physical connection; it is good for small programs and examples.',
        'With a pool, `close()` does **not** close the connection but gives it back. So the rule “always close” becomes even more important: whoever forgets it takes one connection out of circulation for ever, and after ten requests the application stands still. A `Connection` belongs to one thread at a time: it is a session with one current transaction. Never keep it in a singleton’s field.'],
      c: ['key', 'With a pool, `close()` means “give back”. Not closing means stopping the application slowly.'], on: ['ds', 'conn'], f: [['conn', 'ds', 'good', 'close = give back']], note: 'class OrderRepository { private final DataSource ds; … try (Connection c = ds.getConnection()) { … } }', m: ['0 with a pool', 'Connection', 'pool exhausted'] },
    { tag: 'CONCEPT', n: 'Statements', h: 'Three kinds of statements',
      p: ['**`Statement`** sends finished SQL text: fine for DDL and fixed statements, dangerous as soon as input is built in. **`PreparedStatement`** separates the SQL with `?` from the values: safe from injection, correctly typed, and the server can reuse the plan. This is the normal case. **`CallableStatement`** calls stored procedures: `{call transfer(?, ?, ?)}` with `registerOutParameter`.',
        'The three methods: `executeQuery` returns a `ResultSet`, `executeUpdate` the **number of changed rows** (0 for DDL), and `execute` a `boolean` that says whether the first result is a result set. Look at the number! `update … where id = ?` with 0 changed rows is no error for the database, but “not found” for you. For more than two thousand million rows there is `executeLargeUpdate`.'],
      table: [['', '`Statement`', '`PreparedStatement`', '`CallableStatement`'], ['Values', 'in the text', '`?`, bound', '`?` in and out'], ['Injection', 'possible', 'not through values', 'not through values'], ['Use', 'DDL, fixed SQL', 'nearly everything', 'stored procedures']],
      c: ['tip', 'Always evaluate the return value of `executeUpdate`: 0 rows means “not found”.'], on: ['ps'], note: 'if (ps.executeUpdate() == 0) throw new NotFoundException(id);', m: ['1', 'Statement', 'ignored row count'] },
    { tag: 'THEORY', n: 'Prepared', h: 'What “prepared” really means',
      p: ['The parameters travel **separately** from the SQL text. The server parses `select … where email = ?` and then receives the value as data; a quotation mark in it can no longer become SQL. A placeholder can stand only where a *value* can stand: not for table names, column names, `ASC`/`DESC`, and not for a whole list in `IN (?)`. There you need an allow-list or a generated number of `?`.',
        'The speed advantage depends on the driver. PostgreSQL’s driver creates a named server-side statement only from the **fifth** execution of the same `PreparedStatement` (`prepareThreshold = 5`), MySQL’s Connector/J sends client-side prepared text by default, with values escaped by the driver (`useServerPrepStmts=false`). In both the protection holds. Pools do not cache statements; the drivers do this themselves (`preparedStatementCacheQueries`, `cachePrepStmts`).'],
      c: ['key', 'A `?` stands for a value, never for a name or a list.'], on: ['ps'], f: [['conn', 'ps', 'good', 'SQL once, values each time']], note: 'where id in (?, ?, ?)     → "?,".repeat(n)        PostgreSQL: where id = any(?) with an array', m: ['1–2', 'PreparedStatement', 'IN (?) with a list'] },
    { tag: 'CONCEPT', n: 'ResultSet', h: 'The cursor and its positions',
      p: ['A `ResultSet` stands **before** the first row; `next()` moves on and returns `false` at the end. `if (rs.next())` for at most one row, `while (rs.next())` for many. Columns are read by position from **1** or by label: `getString("email")`. The label is the alias: `select count(*) as n` → `getInt("n")`. With joins give duplicate names an alias, otherwise the first one is returned.',
        'By default it is `TYPE_FORWARD_ONLY` and `CONCUR_READ_ONLY`. `TYPE_SCROLL_INSENSITIVE` permits `previous()`, `absolute(n)`, `last()`; most drivers then hold the whole result in memory. `CONCUR_UPDATABLE` permits `updateRow()`; hardly anyone uses that. A new `execute` on the same statement closes the previous result set silently: nested queries need two statements.'],
      c: ['warn', 'One `Statement` has one open `ResultSet`. Executing again closes the old one.'], on: ['rs'], o: { mem: { c: ['before first', '▶ Ana', 'Ben', 'Cleo', 'after last'], hl: [1] } }, note: 'while (rs.next()) list.add(new Customer(rs.getLong("id"), rs.getString("name")));', m: ['0 (already fetched)', 'ResultSet', 'forgot next()'] },
    { tag: 'CONCEPT', n: 'Types', h: 'SQL types and Java types',
      p: ['`BIGINT` → `long`, `VARCHAR` → `String`, `BOOLEAN` → `boolean`. **Money**: `NUMERIC(12,2)` → `BigDecimal`, never `double`. **Time** since JDBC 4.2 without `java.sql.Timestamp`: `rs.getObject("due", LocalDate.class)`, `LocalDateTime`, `OffsetDateTime`. `Instant` is not in the standard; take `OffsetDateTime` and convert with `toInstant()`. `Timestamp` uses the default zone of the JVM and has caused many shifted hours.',
        '`NULL`: primitive getters return 0 or `false`; ask `wasNull()` or use `getObject(col, Integer.class)`. When writing, `setObject(i, null)` works in most drivers, `setNull(i, Types.INTEGER)` everywhere. `BLOB` and `CLOB` are read as a stream (`getBinaryStream`), so that a 200 MB file does not land in the heap. Enums as text (`status.name()`), UUIDs with `getObject(col, UUID.class)`.'],
      table: [['SQL', 'Java', 'Read'], ['`NUMERIC`', '`BigDecimal`', '`getBigDecimal`'], ['`DATE`', '`LocalDate`', '`getObject(c, LocalDate.class)`'], ['`TIMESTAMP`', '`LocalDateTime`', '`getObject(c, LocalDateTime.class)`'], ['`TIMESTAMP WITH TIME ZONE`', '`OffsetDateTime`', '`getObject(c, OffsetDateTime.class)`'], ['`INT NULL`', '`Integer`', '`getObject(c, Integer.class)`'], ['`UUID`', '`UUID`', '`getObject(c, UUID.class)`']],
      c: ['tip', 'java.time through `getObject` and `setObject`. Leave `Timestamp` and `java.sql.Date` to old code.'], on: ['rs', 'ps'], v: 'JDBC 4.2: Java 8', note: 'ps.setObject(1, LocalDate.of(2026, 12, 31));   LocalDate d = rs.getObject(1, LocalDate.class);', m: ['-', '-', 'NULL → 0'] },
    { tag: 'SOLUTION', n: 'Closing', h: 'Closing: three resources, one `try`',
      p: ['`Connection`, `Statement` and `ResultSet` are `AutoCloseable`. In try-with-resources they are closed in reverse order, also after an exception. According to the specification closing a statement closes its result set, and closing a *physical* connection closes its statements; but with a pool the connection stays open, and it depends on the pool whether it tidies up. So: name each of the three in the `try`.',
        'Do not return a `ResultSet` from a method: after the `try` it is closed (`The object is already closed`). Map the rows inside, to a list of records, or hand in a function (`RowMapper`). Exactly this gives you a mini-framework of twenty lines: `query(sql, mapper, params…)`; Spring’s `JdbcTemplate` is the large edition of it, and the code tab contains the small one.'],
      c: ['key', 'Map inside the `try`, return records. Never let a `ResultSet` leave the method.'], on: ['conn', 'ps', 'rs'], note: 'try (var c = ds.getConnection(); var ps = c.prepareStatement(SQL)) { ps.setLong(1, id); try (var rs = ps.executeQuery()) { … } }', m: ['1', 'all three, reversed', 'object already closed'] },
    { tag: 'PROBLEM', n: 'Large results', h: 'Ten million rows and an `OutOfMemoryError`',
      p: ['`while (rs.next())` looks like streaming, but **the driver decides**. PostgreSQL’s driver by default fetches the **whole** result into memory before `executeQuery` returns. For streaming it needs three things at once: `setAutoCommit(false)`, `TYPE_FORWARD_ONLY` and `setFetchSize(1000)`. If one is missing, the fetch size is ignored silently. MySQL’s driver loads everything too; there `setFetchSize(Integer.MIN_VALUE)` streams row by row, or `useCursorFetch=true` together with a fetch size.',
        'Oracle has the opposite problem: it fetches only **10** rows per round trip by default, so a million rows need 100,000 round trips; `setFetchSize(500)` makes exports many times faster. While you stream, the connection and the transaction stay open. For web pages use paging (`limit`), for exports streaming, and write out row by row instead of collecting a list.'],
      c: ['warn', 'PostgreSQL streams only with auto-commit off **and** a fetch size. Otherwise everything lands in the heap.'], bad: ['rs'], on: ['conn'], o: { mem: { c: ['fetch 1000', 'fetch 1000', 'fetch 1000', '…'], hl: [0] } }, note: 'c.setAutoCommit(false);  ps.setFetchSize(1000);     // PostgreSQL: both, otherwise no effect', m: ['rows / fetch size', 'soon, it holds the TX', 'OutOfMemoryError'] },
    { tag: 'CONCEPT', n: 'SQLException', h: 'Reading an `SQLException` properly',
      p: ['It has three pieces of information: `getMessage()` for people, **`getSQLState()`** (five characters, standardised) and `getErrorCode()` (a number of the manufacturer). Decide by the state: class `08` connection, `22` data (too long, division by zero), `23` integrity, `40` rollback (**40001** serialisation, 40P01 deadlock in PostgreSQL), `42` syntax or missing table. Further errors hang on `getNextException()`, particularly with batches.',
        'JDBC 4 also has subclasses: `SQLIntegrityConstraintViolationException`, `SQLTimeoutException`, `SQLTransactionRollbackException`, `SQLTransientException`. Not every driver uses them: PostgreSQL throws its own `PSQLException` for nearly everything, so the state is more reliable. Do not write the message to the user, since it contains table names and sometimes values.'],
      table: [['State', 'Meaning', 'Reaction'], ['08xxx', 'connection', 'new connection, repeat if safe'], ['22001', 'value too long', 'fix input or schema'], ['23505', 'duplicate', '409 to the client'], ['40001 / 40P01', 'conflict, deadlock', 'repeat the **whole** transaction'], ['42xxx', 'syntax, missing table', 'bug or migration missing'], ['57014', 'cancelled (time limit, PostgreSQL)', 'look at the query']],
      c: ['key', 'Class 40 means: repeat the whole transaction. Class 23: tell the user. Class 42: repair the program.'], on: ['conn'], bad: ['ps'], note: 'e.getSQLState().startsWith("23")      // portable      e.getErrorCode() == 1062      // MySQL only', m: ['-', '-', 'message shown to the user'] },
    { tag: 'CONCEPT', n: 'Timeouts', h: 'Time limits: four different ones',
      p: ['**Connect timeout**: opening a TCP connection. **Socket timeout**: waiting for an answer in the network; without it a thread hangs for ever if a firewall drops the connection silently. **Query timeout**: `ps.setQueryTimeout(5)` in seconds; the driver sends a cancel request, or the server ends the query. **Pool timeout**: waiting for a free connection. They come from different places: URL, statement, pool.',
        'The defaults are mostly “infinite”. For PostgreSQL: `?connectTimeout=5&socketTimeout=30`, and on the server `statement_timeout`. The order must make sense: query < socket < timeout of the HTTP request, so that the inner limit takes effect first with a clear message. The socket timeout must be longer than your longest legitimate query, otherwise it kills reports.'],
      c: ['warn', 'Without a socket timeout a broken network connection can block a thread for hours.'], on: ['conn', 'ps'], note: 'jdbc:postgresql://db/shop?connectTimeout=5&socketTimeout=30        ps.setQueryTimeout(5);', m: ['-', '-', 'thread hangs for ever'] },
    { tag: 'CONCEPT', n: 'Metadata', h: 'Metadata: asking the database about itself',
      p: ['`ResultSetMetaData` describes a result: `getColumnCount()`, `getColumnLabel(i)` (alias), `getColumnName(i)`, `getColumnTypeName(i)`. With it you write a CSV export for **any** query in ten lines. `DatabaseMetaData` from `conn.getMetaData()` describes the database: product and version, tables, columns, keys, supported isolation levels. Flyway, Hibernate’s `validate` and code generators such as jOOQ’s live on it.',
        'Small traps: `getColumnName` returns the original name and not the alias, so nearly always use `getColumnLabel`. Upper and lower case differ: H2 and Oracle store unquoted names in upper case, PostgreSQL in lower case. And `getMetaData()` calls can cost queries of their own; do not call them for every row.'],
      c: ['tip', '`getColumnLabel`, not `getColumnName`: only the label knows the alias.'], on: ['rs', 'conn'], note: 'for (int i = 1; i <= md.getColumnCount(); i++) header.add(md.getColumnLabel(i));', m: ['some of its own', '-', 'case of names'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Typical questions',
      p: ['The classic is “which steps does a JDBC program have?”. Answer with the modern version: `DataSource`, try-with-resources, `PreparedStatement`, bind, execute, map. Whoever begins with `Class.forName` shows a state of knowledge from 2006. The second one is “`Statement` or `PreparedStatement`?”, and there mention safety first, then types, then plan reuse.',
        'For senior positions: how do you read a hundred million rows? What happens with `close()` in a pool? What does a `?` not allow? How do you recognise a deadlock in Java?'],
      table: [['Question', 'Short answer'], ['`execute`, `executeQuery`, `executeUpdate`?', 'boolean; ResultSet; number of rows'], ['Is `Class.forName` needed?', 'no, ServiceLoader since JDBC 4'], ['Is a `Connection` thread-safe?', 'do not share it: one session, one transaction'], ['Read 100 million rows?', 'fetch size, auto-commit off, process row by row'], ['`IN` with a list?', 'generate `?`s, or an array'], ['Recognise a duplicate?', 'SQL state 23505']],
      c: ['tip', 'Name the fetch-size trap of PostgreSQL. Few candidates know it.'], on: ['ds', 'conn', 'ps', 'rs'], note: 'DataSource → Connection → PreparedStatement → ResultSet → record', m: ['1', 'three', '-'] },
    { tag: 'RECAP', n: 'Rules', h: 'The rules of this lesson',
      p: ['The first program is a tiny JDBC framework: `query`, `queryOne` and `update` with a `RowMapper`, on H2. The second examines types, `NULL`, scrolling, metadata and SQL states. The third runs in the browser without a database: it shows with a simulated driver how fetch size and round trips are connected.',
        'What is still missing is writing: transactions, batches, generated keys, and the attack that made `PreparedStatement` famous. That is the next lesson.'],
      table: [['Rule', 'Reason'], ['`DataSource` in the constructor', 'pool, tests, no password in the code'], ['Always `PreparedStatement`', 'injection, types, plan'], ['Three resources in the `try`', 'no leaks'], ['Map inside, return records', '`ResultSet` does not leave'], ['Set fetch size and time limits', 'the defaults do not suit'], ['Decide by the SQL state', 'messages change']],
      c: ['key', 'Get, prepare, bind, execute, map, close, with limits for time and size.'], on: ['ds', 'conn', 'ps', 'rs'], note: 'try (c; ps; rs) { while (rs.next()) … }', m: ['as few as possible', 'all', 'none'] },
  ],
  code: { title: 'JAVA', name: 'MiniJdbc.java', lib: 'JDBC (H2 database)', note: 'A small JDBC framework in thirty lines: resources, parameters, row mapper, not-found. This is the core of JdbcTemplate.', src: `import java.math.BigDecimal;
import java.sql.*;
import java.time.LocalDate;
import java.util.*;
import javax.sql.DataSource;
import org.h2.jdbcx.JdbcDataSource;

interface RowMapper<T> { T map(ResultSet rs) throws SQLException; }

class MiniJdbc {
    private final DataSource ds;
    MiniJdbc(DataSource ds) { this.ds = ds; }

    <T> List<T> query(String sql, RowMapper<T> mapper, Object... params) throws SQLException {
        try (Connection c = ds.getConnection(); PreparedStatement ps = bind(c.prepareStatement(sql), params); ResultSet rs = ps.executeQuery()) {
            List<T> out = new ArrayList<>();
            while (rs.next()) out.add(mapper.map(rs));                // mapped before anything is closed
            return out;
        }
    }
    <T> Optional<T> queryOne(String sql, RowMapper<T> mapper, Object... params) throws SQLException {
        List<T> l = query(sql, mapper, params);
        if (l.size() > 1) throw new IllegalStateException(l.size() + " rows instead of one");
        return l.stream().findFirst();
    }
    int update(String sql, Object... params) throws SQLException {
        try (Connection c = ds.getConnection(); PreparedStatement ps = bind(c.prepareStatement(sql), params)) {
            return ps.executeUpdate();
        }
    }
    private static PreparedStatement bind(PreparedStatement ps, Object... params) throws SQLException {
        for (int i = 0; i < params.length; i++) ps.setObject(i + 1, params[i]);       // positions start at 1
        return ps;
    }
}

record Invoice(long id, String customer, BigDecimal amount, LocalDate due, Integer discount) {
    static final RowMapper<Invoice> MAPPER = rs -> new Invoice(rs.getLong("id"), rs.getString("customer"),
            rs.getBigDecimal("amount"), rs.getObject("due", LocalDate.class), rs.getObject("discount", Integer.class));
}

public class JdbcDemo {
    public static void main(String[] args) throws SQLException {
        JdbcDataSource ds = new JdbcDataSource();
        ds.setURL("jdbc:h2:mem:shop;DB_CLOSE_DELAY=-1");
        MiniJdbc db = new MiniJdbc(ds);

        db.update("create table invoice(id bigint primary key, customer varchar(50) not null, amount numeric(10,2) not null, due date not null, discount int)");
        String insert = "insert into invoice values (?, ?, ?, ?, ?)";
        db.update(insert, 1L, "Ana", new BigDecimal("49.90"), LocalDate.of(2026, 12, 31), 10);
        db.update(insert, 2L, "Ben", new BigDecimal("120"), LocalDate.of(2027, 1, 15), null);
        db.update(insert, 3L, "O'Neill", new BigDecimal("7.5"), LocalDate.of(2026, 11, 1), 0);

        db.query("select * from invoice where due > ? order by id", Invoice.MAPPER, LocalDate.of(2026, 12, 1)).forEach(System.out::println);
        System.out.println(db.queryOne("select * from invoice where customer = ?", Invoice.MAPPER, "O'Neill").map(Invoice::amount));
        System.out.println(db.queryOne("select * from invoice where id = ?", Invoice.MAPPER, 99L));
        System.out.println("changed rows: " + db.update("update invoice set discount = ? where id = ?", 5, 2L)
                + ", unknown id: " + db.update("update invoice set discount = ? where id = ?", 5, 99L));

        List<Long> ids = List.of(1L, 3L);                              // IN needs one ? per value
        String marks = String.join(",", Collections.nCopies(ids.size(), "?"));
        System.out.println(db.query("select customer from invoice where id in (" + marks + ") order by id", rs -> rs.getString(1), ids.toArray()));
    }
}
`, out: `Invoice[id=1, customer=Ana, amount=49.90, due=2026-12-31, discount=10]
Invoice[id=2, customer=Ben, amount=120.00, due=2027-01-15, discount=null]
Optional[7.50]
Optional.empty
changed rows: 1, unknown id: 0
[Ana, O'Neill]` },
  codes: [{ title: 'JAVA', name: 'Details.java', lib: 'JDBC (H2 database)', note: 'NULL, labels and names, scrolling, one result set per statement, SQL states, closed objects.', src: `import java.sql.*;
import java.util.*;

public class Details {
    interface Work { void run() throws SQLException; }
    static void state(String title, Work w) {
        try { w.run(); System.out.println(title + ": ok"); }
        catch (SQLException e) { System.out.println(title + ": " + e.getSQLState() + " " + e.getClass().getSimpleName().replace("Jdbc", "")); }
    }

    public static void main(String[] args) throws SQLException {
        try (Connection c = DriverManager.getConnection("jdbc:h2:mem:"); Statement st = c.createStatement()) {
            System.out.println("DDL returns " + st.executeUpdate("create table p(id int primary key, name varchar(5), rank int)")
                    + ", insert returns " + st.executeUpdate("insert into p values (1, 'Ana', 7), (2, 'Ben', null), (3, 'Cleo', 0)"));

            try (ResultSet rs = st.executeQuery("select name as who, rank from p order by id")) {
                ResultSetMetaData md = rs.getMetaData();
                System.out.println("label " + md.getColumnLabel(1) + ", name " + md.getColumnName(1) + ", type " + md.getColumnTypeName(2));
                while (rs.next()) System.out.print(rs.getString("who") + " " + rs.getInt("rank") + (rs.wasNull() ? " (was null)" : "") + "; ");
                System.out.println();
            }

            try (Statement scroll = c.createStatement(ResultSet.TYPE_SCROLL_INSENSITIVE, ResultSet.CONCUR_READ_ONLY);
                 ResultSet rs = scroll.executeQuery("select name from p order by id")) {
                rs.last();   System.out.print("rows " + rs.getRow() + ", last " + rs.getString(1));
                rs.absolute(1); System.out.println(", first " + rs.getString(1));
            }

            ResultSet first = st.executeQuery("select id from p");
            ResultSet second = st.executeQuery("select name from p");             // same statement
            System.out.println("first closed: " + first.isClosed() + ", second closed: " + second.isClosed());

            state("read before next()", () -> { try (ResultSet rs = st.executeQuery("select id from p")) { rs.getInt(1); } });
            state("unknown column", () -> { try (ResultSet rs = st.executeQuery("select id from p")) { rs.next(); rs.getInt("nope"); } });
            state("syntax", () -> st.executeQuery("selct 1"));
            state("missing table", () -> st.executeQuery("select * from q"));
            state("duplicate", () -> st.executeUpdate("insert into p values (1, 'x', 1)"));
            state("too long", () -> st.executeUpdate("insert into p values (9, 'Alexander', 1)"));
            state("parameter missing", () -> { try (PreparedStatement ps = c.prepareStatement("select * from p where id = ?")) { ps.executeQuery(); } });
        }
        Connection closed = DriverManager.getConnection("jdbc:h2:mem:");
        closed.close(); closed.close();                                           // closing twice is allowed
        state("closed connection", closed::createStatement);
        state("wrong URL", () -> DriverManager.getConnection("jdbc:nosuchdb:shop"));
    }
}
`, out: `DDL returns 0, insert returns 3
label WHO, name NAME, type INTEGER
Ana 7; Ben 0 (was null); Cleo 0; 
rows 3, last Cleo, first Ana
first closed: true, second closed: false
read before next(): 02000 SQLNonTransientException
unknown column: 42S22 SQLSyntaxErrorException
syntax: 42001 SQLSyntaxErrorException
missing table: 42S02 SQLSyntaxErrorException
duplicate: 23505 SQLIntegrityConstraintViolationException
too long: 22001 SQLDataException
parameter missing: 90012 SQLDataException
closed connection: 90007 SQLNonTransientException
wrong URL: 08001 SQLException` },
  { title: 'JAVA', name: 'FetchSize.java', note: 'Without a database: a simulated driver counts round trips and rows in memory for different fetch sizes.', src: `import java.util.*;

public class FetchSize {
    /** A cursor that gets its rows from the "server" in blocks. */
    static class Cursor {
        private final int total, fetchSize;
        private final Deque<Integer> buffer = new ArrayDeque<>();
        private int sent = 0;
        int roundTrips = 0, maxInMemory = 0;

        Cursor(int total, int fetchSize) { this.total = total; this.fetchSize = fetchSize; }

        boolean next() {
            if (buffer.isEmpty() && sent < total) {
                roundTrips++;
                int block = fetchSize == 0 ? total : Math.min(fetchSize, total - sent);      // 0 = everything at once
                for (int i = 0; i < block; i++) buffer.add(sent++);
                maxInMemory = Math.max(maxInMemory, buffer.size());
            }
            return buffer.poll() != null;
        }
    }

    public static void main(String[] args) {
        int rows = 100_000;
        System.out.println("fetch size   round trips   rows in memory   waiting at 1 ms per trip");
        for (int size : new int[]{0, 10, 100, 1000}) {
            Cursor c = new Cursor(rows, size);
            int n = 0;
            while (c.next()) n++;
            if (n != rows) throw new AssertionError();
            System.out.printf("%10s %13d %16d %15d ms%n", size == 0 ? "all" : size, c.roundTrips, c.maxInMemory, c.roundTrips);
        }
    }
}
`, out: `fetch size   round trips   rows in memory   waiting at 1 ms per trip
       all             1           100000               1 ms
        10         10000               10           10000 ms
       100          1000              100            1000 ms
      1000           100             1000             100 ms`, noviz: true }],
  quiz: [['What does `connection.close()` do with a connection from a pool?', ['It closes the TCP connection', 'It gives the connection back to the pool', 'It performs a commit'], 1, 'Whoever forgets it takes a connection out of circulation.'], ['What must be set so that PostgreSQL’s driver streams a large result?', ['Auto-commit off and a fetch size', 'Only a fetch size', 'Only a scrollable result set'], 0, 'If one condition is missing, everything is loaded into memory.'], ['For what may a `?` stand?', ['A table name', '`ASC` or `DESC`', 'A single value'], 2, 'Names and keywords need an allow-list.']],
  cheat: ['`DataSource` → `Connection` → `PreparedStatement` → `ResultSet`; all in try-with-resources.', 'Driver found by `ServiceLoader`; `Class.forName` is superfluous.', '`executeQuery` ResultSet, `executeUpdate` row count, `execute` boolean.', 'Columns and parameters start at 1; cursor before the first row.', '`getObject(c, LocalDate.class)`; `getInt` turns `NULL` into 0.', 'PostgreSQL streams only with auto-commit off + fetch size; Oracle’s default is 10 rows.', 'SQL state: 08 connection, 23 integrity, 40 repeat, 42 syntax.', 'Set connect, socket, query and pool timeouts.', '`getColumnLabel` knows the alias.'],
}),
'jdbc-transactions-batch': lesson({
  min: 26,
  learn: ['Write a correct transaction with JDBC: begin, commit, rollback, restore', 'Use savepoints and know what they cannot do', 'Choose an isolation level and repeat after conflicts', 'Insert many rows quickly with batches', 'Read generated keys', 'Explain SQL injection and prevent it in every position of a statement'],
  met: ['Round trips', 'Atomic?', 'Typical error'],
  boxes: [['app', 'Java', 'code', 'your thread'], ['conn', 'Connection', 'server', 'auto-commit off'], ['tx', 'Transaction', 'lock', 'all or nothing'], ['db', 'Database', 'db', 'tables and log']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'IN THIS TRANSACTION', c: ['begin', 'debit ana', 'credit ben', 'commit'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Who says “begin”?',
      p: ['In SQL you write `begin … commit`. In JDBC you look for a method `begin()` in vain: a transaction starts **by itself** with the first statement as soon as auto-commit is off. That is a frequent interview question, and behind it is a frequent mistake: a new JDBC connection has auto-commit **on**, so each statement is its own transaction, and the two halves of a transfer do not belong together.',
        'This lesson deals with everything that writes: transactions and savepoints, isolation levels with repetition, batches for a hundred thousand rows, generated keys, and SQL injection. The last one belongs here because it is the most expensive error you can make with a string and a plus sign.'],
      c: ['key', 'JDBC has no begin(). `setAutoCommit(false)`, and the next statement opens the transaction.'], on: ['app', 'conn', 'tx', 'db'], f: [['app', 'conn', 'good', 'execute'], ['conn', 'tx', 'good', 'opens'], ['tx', 'db', 'good', 'commit']], note: 'c.setAutoCommit(false);  …  c.commit();      // there is no c.begin()', m: ['1 per statement', 'only with auto-commit off', 'half a transfer'] },
    { tag: 'PROBLEM', n: 'Auto-commit', h: 'Auto-commit: every statement for itself',
      p: ['With auto-commit on, the database makes each statement permanent immediately. The debit is stored, then the program crashes, and the credit never arrives: 30 euros have disappeared. No `rollback()` helps afterwards; calling it with auto-commit on is even an error according to the specification, and PostgreSQL’s driver throws an exception.',
        'Auto-commit is not evil: for a single `insert` or a single query it is right and short. The rule is: **as soon as two statements belong together, one transaction**. Frameworks do this for you: `@Transactional` in Spring does nothing but `setAutoCommit(false)` on a connection, bind it to the thread, and at the end call `commit()` or `rollback()`.'],
      c: ['warn', 'With auto-commit on there is nothing left to roll back after the first statement.'], bad: ['tx'], on: ['conn', 'db'], o: { mem: { c: ['debit ana ✓ stored', 'crash', 'credit ben missing'], hl: [1, 2] } }, note: 'update … −30;  // committed      💥      update … +30;  // never happens', m: ['2 commits', 'no', 'money lost'] },
    { tag: 'SOLUTION', n: 'The pattern', h: 'The pattern that you should be able to write blind',
      p: ['Get the connection, `setAutoCommit(false)`, work, `commit()` as the last line of the `try`. In the `catch`: `rollback()` and **throw the exception again**. If `rollback()` itself fails (connection dead), hang this exception on the first with `addSuppressed`, so that the real cause is not lost. In the `finally`: restore auto-commit, because the connection goes back to the pool and the next user expects the normal state.',
        'Catch `Exception` or `Throwable`, not only `SQLException`: a `NullPointerException` between two statements must roll back as well. And what if nobody calls either? When a connection is closed with an open transaction, the result is **not specified** by JDBC: Oracle’s driver commits, others roll back. HikariCP rolls back. Never rely on it.'],
      c: ['key', 'commit last in the `try`, rollback for **every** exception, restore the state in the `finally`.'], on: ['app', 'conn', 'tx', 'db'], f: [['app', 'conn', 'bad', 'exception'], ['conn', 'tx', 'bad', 'rollback']], note: 'try { work(c); c.commit(); } catch (Throwable t) { try { c.rollback(); } catch (SQLException e) { t.addSuppressed(e); } throw t; }', m: ['work + 1', 'yes', 'commit in finally'] },
    { tag: 'CONCEPT', n: 'As a function', h: 'Write it once: `inTransaction(work)`',
      p: ['Ten lines of pattern around two lines of work: nobody copies that a hundred times without an error. So write a method that receives the work as a lambda: `tx.run(c -> { debit(c, …); credit(c, …); })`. All the methods inside take the **connection as a parameter**, so that they work in the same transaction. If one of them gets its own connection from the pool, it is outside, and does not even see the changes that are not yet committed.',
        'This is the “loan pattern” or “execute around”. Spring’s `TransactionTemplate` is precisely this, `@Transactional` the same as a proxy. There the connection is kept in a `ThreadLocal`, so that you do not have to pass it on; the price is that it does not go along to other threads. In the code tab you find the version with a lambda and with nested calls through savepoints.'],
      c: ['tip', 'Pass the `Connection` as a parameter. Whoever gets a second one is in a second transaction.'], on: ['app', 'conn'], note: 'tx.inTransaction(c -> { accounts.debit(c, "ana", 30); accounts.credit(c, "ben", 30); return null; });', m: ['work + 1', 'yes', 'second connection inside'] },
    { tag: 'CONCEPT', n: 'Savepoints', h: 'Savepoints: undoing a part',
      p: ['`Savepoint sp = c.setSavepoint();` marks a position; `c.rollback(sp)` undoes everything after it, and the transaction **remains open**. Example: import 1000 rows, skip the faulty ones, but store everything together at the end. In PostgreSQL this is even necessary: after any error the whole transaction is “aborted” and refuses every further statement (`25P02`) until you go back to a savepoint or roll back completely.',
        'MySQL, Oracle and H2 undo only the failed statement and let the transaction continue. So code that catches an exception and goes on works in tests with H2 and fails in production with PostgreSQL. A savepoint is no transaction of its own: if the outer one rolls back, everything is gone. One per row costs a round trip and memory on the server; `on conflict do nothing` is often better.'],
      c: ['warn', 'PostgreSQL: after an error the transaction is unusable until `rollback` or `rollback to savepoint`.'], on: ['conn', 'tx'], o: { mem: { c: ['row 1', 'savepoint', 'row 2 ✗', 'back to savepoint', 'row 3', 'commit'], hl: [1, 3] } }, note: 'Savepoint sp = c.setSavepoint();  try { insert(c, row); } catch (SQLException e) { c.rollback(sp); }', m: ['+1 per savepoint', 'outer TX decides', '25P02 in PostgreSQL'] },
    { tag: 'CONCEPT', n: 'Isolation', h: 'Isolation levels from Java',
      p: ['`c.setTransactionIsolation(Connection.TRANSACTION_REPEATABLE_READ)` before the first statement of the transaction. The defaults: **read committed** in PostgreSQL, Oracle and SQL Server, **repeatable read** in MySQL. With read committed, two queries in the same transaction can see different states; with repeatable read you work on a snapshot. `SERIALIZABLE` behaves as if the transactions ran one after the other.',
        'The most frequent practical problem is the **lost update**: both read stock 5, both write 4. Remedies from simple to expensive: calculate in the database (`set stock = stock - 1 where stock > 0`), a version column (optimistic), `select … for update` (pessimistic), or a higher level with repetition. The level belongs to the connection: in a pool it must be reset; HikariCP does so if you used the setter.'],
      table: [['Level', 'Dirty read', 'Non-repeatable', 'Phantom'], ['READ_UNCOMMITTED', 'possible', 'possible', 'possible'], ['READ_COMMITTED', 'no', 'possible', 'possible'], ['REPEATABLE_READ', 'no', 'no', 'per standard possible, PostgreSQL no'], ['SERIALIZABLE', 'no', 'no', 'no']],
      c: ['key', 'First ask whether one single `update` with a condition is enough. It usually is.'], on: ['tx', 'db'], note: 'update item set stock = stock - 1 where id = ? and stock > 0      // 0 rows = sold out', m: ['+1 for the level', 'yes', 'lost update'], hub: [['sql', 'mvcc']] },
    { tag: 'SOLUTION', n: 'Repeating', h: 'Repeating after a deadlock or a conflict',
      p: ['With row locks, deadlocks are possible, and at a high isolation level serialisation errors. Both are **normal**: the database chooses a victim, rolls it back, and reports SQL state `40001` (deadlock in PostgreSQL `40P01`, MySQL 1213 with 40001). The right reaction is to repeat the **whole** transaction, including the reading, as the values read are out of date. Repeating only the last statement is wrong.',
        'Rules for repetition: at most 3 to 5 times; a short pause that grows and has a random part, so that the two opponents do not meet again; only for class 40; and no side effects inside such as an e-mail or a payment, because they would happen twice. Reduce deadlocks by always locking rows in the same order, for example by ascending account id.'],
      c: ['key', 'Repeat the whole unit of work from the first `select`, with a random pause, and only for class 40.'], on: ['app', 'conn', 'tx', 'db'], f: [['tx', 'app', 'bad', '40001'], ['app', 'conn', 'good', 'from the beginning']], note: 'for (int i = 1; ; i++) try { return inTransaction(work); } catch (SQLException e) { if (i == 4 || !isRetryable(e)) throw e; sleep(random(20 << i)); }', m: ['everything again', 'yes', 'e-mail sent twice'], hub: [['sql', 'locking-deadlocks']] },
    { tag: 'PROBLEM', n: 'Many rows', h: '100,000 inserts, one by one',
      p: ['Each `executeUpdate` is a round trip through the network. With 0.5 ms between application and database in the same data centre, 100,000 rows cost 50 seconds of pure waiting; the database is bored meanwhile. With auto-commit on, a commit per row is added, that is, a wait for the disk (`fsync`), and that often costs more than the network.',
        'So there are two separate brakes: **round trips** and **commits**. The first you remove with batches, the second with a transaction around many rows. Measure on a realistic network: on your laptop the database is on the same computer, the round trip takes 0.05 ms, and the problem is invisible until production.'],
      table: [['100,000 rows', 'Round trips', 'Commits', 'Order of magnitude'], ['single, auto-commit', '100,000', '100,000', 'minutes'], ['single, one TX', '100,000', '1', '≈ 50 s at 0.5 ms'], ['batches of 1000', '100 blocks', '1', 'seconds'], ['`COPY`', 'stream', '1', 'below a second to seconds']],
      c: ['warn', 'Two brakes: waiting for the network per statement, and waiting for the disk per commit.'], bad: ['conn'], on: ['app', 'db'], f: [['app', 'db', 'bad', '100,000 ×']], note: '100 000 × 0.5 ms = 50 s of waiting, without a single calculation', m: ['100,000', 'no', 'slow only in production'] },
    { tag: 'SOLUTION', n: 'Batch', h: 'Batch: `addBatch` and `executeBatch`',
      p: ['`ps.setX(…); ps.addBatch();` collects the values, `ps.executeBatch()` sends them together and returns an `int[]` with the changed rows per entry; `-2` (`SUCCESS_NO_INFO`) means “worked, number unknown”. Execute every 500 to 1000 rows, so that the memory remains small, and do not forget the **remainder** after the loop: a classic.',
        'The drivers have switches. MySQL sends the rows **individually** in spite of the batch unless `rewriteBatchedStatements=true` is in the URL. PostgreSQL already sends the batch in one go, and `reWriteBatchedInserts=true` additionally makes multi-row inserts from it, often two to three times faster. The champion in PostgreSQL is `COPY` through `CopyManager`. In Hibernate the property is `hibernate.jdbc.batch_size`, and it has no effect with `IDENTITY` keys.'],
      c: ['key', 'Batch of 500–1000, one transaction, driver switch in the URL, and send the remainder.'], on: ['app', 'conn', 'db'], f: [['app', 'db', 'good', '1000 rows at once']], o: { mem: { c: ['row 1', 'row 2', '…', 'row 1000', 'executeBatch'], hl: [4] } }, note: 'if (++n % 1000 == 0) ps.executeBatch();   …   ps.executeBatch();   // remainder!', m: ['rows / 1000', 'with one TX', 'remainder forgotten'] },
    { tag: 'CONCEPT', n: 'Batch errors', h: 'When one row of the batch is faulty',
      p: ['Then `executeBatch` throws a **`BatchUpdateException`**. `getUpdateCounts()` says what happened per entry; `-3` (`EXECUTE_FAILED`) marks a failure. Whether the driver goes on after the first error is left open by the specification: H2 and MySQL by default continue, PostgreSQL stops, and the transaction is aborted anyway. The real cause is often in `getNextException()`.',
        'A robust strategy for imports: try the batch; if it fails, go back to the savepoint before it and repeat this one block row by row, each with its own savepoint, writing the bad rows to an error table. So the normal case is fast, and only the faulty block is slow. Even better is to check first in Java what can be checked, or to load everything into a staging table without constraints and to transfer it with a single `insert … select`.'],
      c: ['tip', 'Block failed? Back to the savepoint, and this block row by row. Everything else stays fast.'], on: ['conn', 'tx'], bad: ['db'], o: { mem: { c: ['1', '1', '-3 failed', '1'], hl: [2] } }, note: 'catch (BatchUpdateException e) { int[] n = e.getUpdateCounts(); SQLException why = e.getNextException(); }', m: ['1 + block size', 'savepoint', 'cause overlooked'] },
    { tag: 'CONCEPT', n: 'Generated keys', h: 'Which id did the new row get?',
      p: ['`c.prepareStatement(sql, new String[] {"id"})`, execute, then read `ps.getGeneratedKeys()` like a `ResultSet`. With a batch it returns one row per insert, in the same order in the common drivers. Naming the column is better than `RETURN_GENERATED_KEYS`: PostgreSQL’s driver turns the flag into `returning *` and returns **all** columns, and `getLong(1)` is then the first column, whichever that is.',
        'Never use `select max(id)`: between your insert and your query somebody else can insert. In PostgreSQL and MariaDB there is `insert … returning id, created_at`, executed with `executeQuery`. Alternatives without a question: get the number from a **sequence** beforehand (`nextval`), or generate a **UUID** in Java, version 7 sorted by time; then you know the key before you write, and batches with parent and child rows become simple.'],
      c: ['warn', '`select max(id)` after an insert is a race. Use generated keys, `returning`, or a UUID.'], on: ['app', 'db'], f: [['db', 'app', 'good', 'id = 42']], note: 'try (ResultSet k = ps.getGeneratedKeys()) { k.next(); long id = k.getLong(1); }', m: ['0 extra', '-', 'select max(id)'] },
    { tag: 'PROBLEM', n: 'SQL injection', h: 'SQL injection: when data becomes program',
      p: ['`"select * from users where name = \'" + name + "\' and pw = \'" + pw + "\'"`. If someone enters `ana\' --` as the name, the rest of the statement becomes a comment, and the password is no longer checked. With `\' or \'1\'=\'1` you get all rows, with `union select` other tables. The database cannot know which part came from you and which from the visitor: both arrive as one text.',
        'It has been on the OWASP list for over twenty years, because it is so easily made: in a search with a dynamic `order by`, in a report builder, in a “just for internal use” script. Escaping quotation marks by hand is **not** a solution: `where id = 5 or 1=1` needs no quotation mark at all. Try the attack in the code tab; it takes one line.'],
      c: ['warn', 'Concatenation makes no distinction between your SQL and foreign text. Escaping by hand always overlooks a case.'], bad: ['app', 'db'], on: ['conn'], f: [['app', 'db', 'bad', "ana' --"]], o: { mem: { c: ["name = 'ana'", "-- ' and pw = …"], hl: [1] } }, note: "select * from users where name = 'ana' --' and pw = 'whatever'", m: ['1', '-', 'login without password'], hub: [['sql', 'capstone-sql-injection']] },
    { tag: 'SOLUTION', n: 'Defence', h: 'Defence for every position in the statement',
      p: ['**Values**: always `?`. **Names and direction** (sort column, table): an allow-list in Java, for example a `Map` from the permitted input to the fixed piece of SQL; everything unknown gets the default or status 400. **Lists**: as many `?` as values. **`LIKE`**: the `?` protects from injection, but `%` and `_` in the input are still wildcards; escape them with `escape`. In JPQL, HQL and native queries the same rules apply: concatenation is dangerous there too.',
        'Then the second line of defence: the application’s database user has no right to `drop` or to foreign tables, error messages do not show SQL, and a tool such as SpotBugs with Find Security Bugs, Error Prone or CodeQL finds concatenation in the build. jOOQ and typed query builders make injection unlikely by their design, as long as nobody uses `DSL.field(userInput)`.'],
      table: [['Position', 'Protection'], ['value', '`?`'], ['`IN` list', 'n × `?` or an array'], ['column for `order by`', 'allow-list'], ['`asc` / `desc`', 'boolean → fixed text'], ['`limit`', '`?` with an int, and an upper limit'], ['`like` pattern', '`?` plus escaping of `%` and `_`']],
      c: ['key', 'Value: `?`. Name: allow-list. There is no third way.'], on: ['app', 'conn', 'db'], note: 'static final Map<String, String> SORT = Map.of("name", "name", "newest", "created_at desc");', m: ['1', '-', 'order by + input'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Typical questions',
      p: ['“Write a transfer with plain JDBC” is a popular task at the whiteboard. They look for: auto-commit off, both updates on the **same** connection, the check of the row count, commit at the end, rollback for every exception, auto-commit restored. Whoever adds “and I lock the accounts in ascending order of id because of deadlocks” has won.',
        'For batches they want to hear round trips, block size, remainder, driver switches. For injection: why does `PreparedStatement` help, and where does it *not* help?'],
      table: [['Question', 'Short answer'], ['How does a transaction begin?', 'by the first statement with auto-commit off'], ['Close without commit?', 'not specified; Oracle commits'], ['Error in PostgreSQL, then continue?', 'only after going back to a savepoint'], ['Why is a batch faster?', 'fewer round trips, fewer commits'], ['MySQL batch without effect?', '`rewriteBatchedStatements=true`'], ['`order by ?`?', 'sorts by a constant; allow-list']],
      c: ['tip', '`order by ?` with "name" does not fail everywhere: it sorts by a constant text, that is, not at all.'], on: ['app', 'conn', 'tx', 'db'], note: 'where stock > 0  +  executeUpdate() == 0  →  sold out, without any lock in Java', m: ['-', 'yes', '-'] },
    { tag: 'RECAP', n: 'Rules', h: 'The rules of this lesson',
      p: ['The first tab contains a complete `Tx` class with savepoints and repetition, applied to transfers. The second shows batches, generated keys, update counts, and the attack with its defence. The third runs without a database and calculates what round trips and commits cost.',
        'Each of these programs opens a new connection or keeps a single one. In a server with 200 requests at the same time that is no longer enough: there you need a pool, and the question of how large it should be has a surprising answer. That is the next lesson.'],
      table: [['Rule', 'Reason'], ['Two statements that belong together: one transaction', 'no half results'], ['Roll back for every `Throwable`', 'not only for `SQLException`'], ['Repeat class 40 completely', 'values read are out of date'], ['No network calls in a transaction', 'locks and connections stay occupied'], ['Batch of 500–1000 with remainder', 'round trips'], ['`?` or allow-list', 'injection']],
      c: ['key', 'Short transactions, whole repetitions, large batches, no concatenation.'], on: ['app', 'conn', 'tx', 'db'], note: 'begin early? no: begin late, commit early', m: ['few', 'yes', 'none'] },
  ],
  code: { title: 'JAVA', name: 'TxDemo.java', lib: 'JDBC (H2 database)', note: 'A small transaction class: commit, rollback, nested parts through savepoints, repetition for class 40. And two connections that show isolation.', src: `import java.sql.*;
import java.util.*;
import javax.sql.DataSource;
import org.h2.jdbcx.JdbcDataSource;

interface Work<T> { T run(Connection c) throws SQLException; }

class Tx {
    private final DataSource ds;
    Tx(DataSource ds) { this.ds = ds; }

    <T> T inTransaction(Work<T> work) throws SQLException {
        try (Connection c = ds.getConnection()) {
            c.setAutoCommit(false);                                  // the next statement begins the transaction
            try {
                T result = work.run(c);
                c.commit();
                return result;
            } catch (Throwable t) {                                  // also NullPointerException
                try { c.rollback(); } catch (SQLException e) { t.addSuppressed(e); }
                throw t;
            } finally {
                c.setAutoCommit(true);                               // the next user of the pool expects this
            }
        }
    }
    /** A part that may fail without destroying the rest. */
    static boolean attempt(Connection c, Work<?> part) throws SQLException {
        Savepoint sp = c.setSavepoint();
        try { part.run(c); c.releaseSavepoint(sp); return true; }
        catch (SQLException e) { c.rollback(sp); return false; }
    }
    <T> T withRetry(int max, Work<T> work) throws SQLException {
        for (int i = 1; ; i++) {
            try { return inTransaction(work); }
            catch (SQLException e) {
                if (i == max || e.getSQLState() == null || !e.getSQLState().startsWith("40")) throw e;
                System.out.println("  attempt " + i + " failed with " + e.getSQLState() + ", from the beginning");
            }
        }
    }
}

public class TxDemo {
    static Void transfer(Connection c, String from, String to, int amount) throws SQLException {
        try (PreparedStatement take = c.prepareStatement("update account set balance = balance - ? where owner = ? and balance >= ?");
             PreparedStatement give = c.prepareStatement("update account set balance = balance + ? where owner = ?")) {
            take.setInt(1, amount); take.setString(2, from); take.setInt(3, amount);
            if (take.executeUpdate() == 0) throw new IllegalStateException("not enough money or no account: " + from);
            give.setInt(1, amount); give.setString(2, to);
            if (give.executeUpdate() == 0) throw new IllegalStateException("no account: " + to);
            return null;
        }
    }
    static String balances(Connection c) throws SQLException {
        try (Statement st = c.createStatement(); ResultSet rs = st.executeQuery("select owner, balance from account order by owner")) {
            Map<String, Integer> m = new TreeMap<>();
            while (rs.next()) m.put(rs.getString(1), rs.getInt(2));
            return m.toString();
        }
    }

    public static void main(String[] args) throws SQLException {
        JdbcDataSource ds = new JdbcDataSource();
        ds.setURL("jdbc:h2:mem:bank;DB_CLOSE_DELAY=-1");
        Tx tx = new Tx(ds);
        tx.inTransaction(c -> {
            try (Statement st = c.createStatement()) {
                st.execute("create table account(owner varchar(20) primary key, balance int not null)");
                return st.executeUpdate("insert into account values ('ana', 100), ('ben', 50)");
            }
        });

        tx.inTransaction(c -> transfer(c, "ana", "ben", 30));
        System.out.println("transfer 30:        " + tx.inTransaction(TxDemo::balances));
        for (Object[] t : new Object[][]{{"ana", "zoe", 30}, {"ana", "ben", 500}}) {
            try { tx.inTransaction(c -> transfer(c, (String) t[0], (String) t[1], (Integer) t[2])); }
            catch (IllegalStateException e) { System.out.println(e.getMessage() + " -> " + tx.inTransaction(TxDemo::balances)); }
        }

        List<String> skipped = new ArrayList<>();                    // import: faulty rows are skipped
        tx.inTransaction(c -> {
            for (String owner : List.of("cleo", "ana", "dan"))
                if (!Tx.attempt(c, x -> { try (PreparedStatement ps = x.prepareStatement("insert into account values (?, 0)")) { ps.setString(1, owner); return ps.executeUpdate(); } }))
                    skipped.add(owner);
            return null;
        });
        System.out.println("import, skipped " + skipped + ": " + tx.inTransaction(TxDemo::balances));

        int[] tries = {0};
        String r = tx.withRetry(4, c -> {
            if (++tries[0] < 3) throw new SQLException("simulated conflict", "40001");
            return "success in attempt " + tries[0];
        });
        System.out.println(r);

        for (int level : new int[]{Connection.TRANSACTION_READ_COMMITTED, Connection.TRANSACTION_REPEATABLE_READ}) {
            try (Connection a = ds.getConnection(); Connection b = ds.getConnection()) {
                a.setTransactionIsolation(level); a.setAutoCommit(false); b.setAutoCommit(false);
                String first = balances(a);
                try (Statement st = b.createStatement()) { st.executeUpdate("update account set balance = balance + 1 where owner = 'ben'"); }
                String uncommitted = balances(a);
                b.commit();
                String committed = balances(a);
                a.commit();
                System.out.println((level == Connection.TRANSACTION_READ_COMMITTED ? "read committed:  " : "repeatable read: ")
                        + "dirty read " + !first.equals(uncommitted) + ", second query differs " + !first.equals(committed));
            }
        }
    }
}
`, out: `transfer 30:        {ana=70, ben=80}
no account: zoe -> {ana=70, ben=80}
not enough money or no account: ana -> {ana=70, ben=80}
import, skipped [ana]: {ana=70, ben=80, cleo=0, dan=0}
  attempt 1 failed with 40001, from the beginning
  attempt 2 failed with 40001, from the beginning
success in attempt 3
read committed:  dirty read false, second query differs true
repeatable read: dirty read false, second query differs false` },
  codes: [{ title: 'JAVA', name: 'BatchAndInjection.java', lib: 'JDBC (H2 database)', note: 'Batch with remainder and generated keys, a faulty row in the batch, then the attack and the defence for values and for column names.', src: `import java.sql.*;
import java.util.*;

public class BatchAndInjection {
    static final Map<String, String> SORT = Map.of("name", "name", "newest", "id desc");       // allow-list

    static List<String> strings(PreparedStatement ps) throws SQLException {
        try (ResultSet rs = ps.executeQuery()) { List<String> l = new ArrayList<>(); while (rs.next()) l.add(rs.getString(1)); return l; }
    }
    static boolean loginUnsafe(Connection c, String name, String pw) throws SQLException {
        try (Statement st = c.createStatement(); ResultSet rs = st.executeQuery("select 1 from users where name = '" + name + "' and pw = '" + pw + "'")) { return rs.next(); }
    }
    static boolean loginSafe(Connection c, String name, String pw) throws SQLException {
        try (PreparedStatement ps = c.prepareStatement("select 1 from users where name = ? and pw = ?")) {
            ps.setString(1, name); ps.setString(2, pw);
            try (ResultSet rs = ps.executeQuery()) { return rs.next(); }
        }
    }
    static List<String> sorted(Connection c, String wish) throws SQLException {
        String order = SORT.getOrDefault(wish, "id");                                          // input selects, it is never built in
        try (PreparedStatement ps = c.prepareStatement("select name from users order by " + order)) { return strings(ps); }
    }

    public static void main(String[] args) throws SQLException {
        try (Connection c = DriverManager.getConnection("jdbc:h2:mem:"); Statement st = c.createStatement()) {
            st.execute("create table item(id bigint generated always as identity primary key, name varchar(20) unique)");
            c.setAutoCommit(false);
            int blocks = 0, keys = 0; long firstKey = 0, lastKey = 0;
            try (PreparedStatement ps = c.prepareStatement("insert into item(name) values (?)", new String[]{"id"})) {
                for (int i = 1; i <= 2300; i++) {
                    ps.setString(1, "item " + i);
                    ps.addBatch();
                    if (i % 1000 == 0 || i == 2300) {                                          // the remainder of 300 as well
                        int[] counts = ps.executeBatch();
                        blocks++;
                        try (ResultSet k = ps.getGeneratedKeys()) {
                            while (k.next()) { lastKey = k.getLong(1); if (keys++ == 0) firstKey = lastKey; }
                        }
                        System.out.println("block " + blocks + ": " + counts.length + " rows, each count " + counts[0]);
                    }
                }
            }
            c.commit();
            System.out.println(keys + " keys from " + firstKey + " to " + lastKey);

            try (PreparedStatement ps = c.prepareStatement("insert into item(name) values (?)")) {
                for (String n : List.of("new A", "item 7", "new B")) { ps.setString(1, n); ps.addBatch(); }
                ps.executeBatch();
            } catch (BatchUpdateException e) {
                System.out.println("batch: " + Arrays.toString(e.getUpdateCounts()) + ", state " + e.getSQLState() + ", failed = " + Statement.EXECUTE_FAILED);
                c.rollback();
            }

            st.execute("create table users(id int primary key, name varchar(20), pw varchar(20))");
            st.execute("insert into users values (1, 'cleo', 's3'), (2, 'ana', 's1'), (3, 'ben', 's2')");
            for (String[] in : new String[][]{{"ana", "s1"}, {"ana", "wrong"}, {"ana' --", "wrong"}, {"x", "' or '1'='1"}})
                System.out.printf("%-8s %-12s unsafe %-5s safe %s%n", in[0], in[1], loginUnsafe(c, in[0], in[1]), loginSafe(c, in[0], in[1]));

            System.out.println(sorted(c, "name") + " " + sorted(c, "newest") + " " + sorted(c, "id; drop table users"));
            try (PreparedStatement ps = c.prepareStatement("select name from users where name like ? escape '!'")) {
                for (String typed : List.of("%", "a%", "a")) {
                    String pattern = typed.replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%";
                    ps.setString(1, pattern);
                    System.out.println("search " + typed + " -> pattern " + pattern + " -> " + strings(ps));
                }
            }
        }
    }
}
`, out: `block 1: 1000 rows, each count 1
block 2: 1000 rows, each count 1
block 3: 300 rows, each count 1
2300 keys from 1 to 2300
batch: [1, -3, 1], state 23505, failed = -3
ana      s1           unsafe true  safe true
ana      wrong        unsafe false safe false
ana' --  wrong        unsafe true  safe false
x        ' or '1'='1  unsafe true  safe false
[ana, ben, cleo] [ben, ana, cleo] [cleo, ana, ben]
search % -> pattern !%% -> []
search a% -> pattern a!%% -> []
search a -> pattern a% -> [ana]` },
  { title: 'JAVA', name: 'BatchCost.java', note: 'Without a database: what 100,000 rows cost through round trips and commits, in the same data centre and between two regions.', src: `public class BatchCost {
    /** Milliseconds: one round trip per block, one disk wait per commit, a little work per row. */
    static double cost(int rows, int batch, int rowsPerCommit, double roundTripMs, double commitMs, double rowMs) {
        int blocks = (rows + batch - 1) / batch;                     // rounded up: the remainder is a block too
        int commits = (rows + rowsPerCommit - 1) / rowsPerCommit;
        return blocks * roundTripMs + commits * (roundTripMs + commitMs) + rows * rowMs;
    }

    public static void main(String[] args) {
        int rows = 100_000;
        double commit = 2.0, row = 0.01;
        int[][] plans = {{1, 1}, {1, rows}, {10, rows}, {100, rows}, {1000, rows}, {10_000, rows}};
        System.out.println("batch  rows/commit   laptop 0.05 ms   data centre 0.5 ms   region 20 ms");
        for (int[] p : plans) {
            System.out.printf("%5d %12d", p[0], p[1]);
            for (double rt : new double[]{0.05, 0.5, 20})
                System.out.printf("%15.1f s", cost(rows, p[0], p[1], rt, commit, row) / 1000);
            System.out.println();
        }
        double a = cost(rows, 1000, rows, 0.5, commit, row), b = cost(rows, 10_000, rows, 0.5, commit, row);
        System.out.printf("from 1000 to 10000 per batch saves only %.0f ms of %.0f ms%n", a - b, a);
    }
}
`, out: `batch  rows/commit   laptop 0.05 ms   data centre 0.5 ms   region 20 ms
    1            1          211.0 s          301.0 s         4201.0 s
    1       100000            6.0 s           51.0 s         2001.0 s
   10       100000            1.5 s            6.0 s          201.0 s
  100       100000            1.1 s            1.5 s           21.0 s
 1000       100000            1.0 s            1.1 s            3.0 s
10000       100000            1.0 s            1.0 s            1.2 s
from 1000 to 10000 per batch saves only 45 ms of 1053 ms` }],
  quiz: [['How does a transaction begin in JDBC?', ['With `connection.begin()`', 'By itself with the first statement, if auto-commit is off', 'With `commit()`'], 1, 'There is no begin method.'], ['What has to be repeated after SQL state 40001?', ['Only the last statement', 'Nothing, the driver repeats', 'The whole transaction including the reading'], 2, 'The values read before are out of date.'], ['How do you protect a sort column that comes from the user?', ['With an allow-list', 'With `order by ?`', 'By doubling the quotation marks'], 0, 'A `?` can stand only for a value.']],
  cheat: ['`setAutoCommit(false)`, work, `commit()`; `rollback()` for every `Throwable`; restore in `finally`.', 'All statements on the same `Connection`.', 'Savepoint: undo a part; PostgreSQL needs it after an error.', 'Defaults: read committed (PostgreSQL, Oracle), repeatable read (MySQL).', 'Class 40: repeat everything, 3–5 times, random pause.', 'Batch of 500–1000, one transaction, remainder; `rewriteBatchedStatements` (MySQL), `reWriteBatchedInserts` (PostgreSQL).', '`BatchUpdateException.getUpdateCounts()`: -2 no info, -3 failed.', '`prepareStatement(sql, new String[]{"id"})` + `getGeneratedKeys()`; never `max(id)`.', 'Value → `?`; name → allow-list; `LIKE` → escape `%` and `_`.'],
}),
'connection-pooling': lesson({
  min: 25,
  learn: ['Explain why opening connections is expensive and what a pool saves', 'Describe how HikariCP lends, checks and renews connections', 'Calculate a pool size with Little’s law and the core formula', 'Set the time limits so that they fit together', 'Find leaks and pool deadlocks', 'Plan pools for many instances and for virtual threads'],
  met: ['Cost', 'Limits', 'Symptom'],
  boxes: [['req', 'Requests', 'users', '200 threads'], ['pool', 'HikariCP', 'layers', 'lends connections'], ['bag', 'ConcurrentBag', 'memory', 'free and in use'], ['db', 'Database', 'db', '8 cores']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'POOL', c: ['c1 idle', 'c2 idle', 'c3 idle', 'c4 idle'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why are ten connections enough for two hundred requests?',
      p: ['A Tomcat has 200 threads, the default pool of HikariCP has **10** connections. Most people’s first reaction is: “far too few, I’ll set 200.” And most people are surprised that the application then becomes *slower*. This lesson explains why, and it is one of the best topics for showing in an interview that you understand systems and not only properties.',
        'A connection pool is a simple thing: it opens some connections, lends them, takes them back. What is interesting is the behaviour at the edges: what happens if all are out? If one is broken? If somebody does not return his? If a firewall drops idle connections? HikariCP, the standard pool in Spring Boot, has one setting for each of these questions.'],
      c: ['key', 'A pool is not only a cache of connections. It also **protects** the database from too much work at the same time.'], on: ['req', 'pool', 'bag', 'db'], f: [['req', 'pool', 'good', 'getConnection'], ['pool', 'bag', 'good', 'borrow'], ['bag', 'db', 'good', 'query']], note: '200 threads → 10 connections → 8 cores', m: ['µs instead of ms', '10 by default', 'slower with 200'] },
    { tag: 'PROBLEM', n: 'Opening', h: 'What opening a connection costs',
      p: ['TCP handshake: one round trip. TLS: one or two more. Then login: PostgreSQL’s SCRAM needs several messages and deliberately expensive hashing. PostgreSQL then starts an **operating system process** of its own for each connection, with several megabytes of memory; MySQL a thread. Altogether 5 to 50 ms, while the query itself takes 1 ms.',
        'With 500 requests per second and one new connection each, the database is more occupied with logins than with queries, and the number of simultaneous connections has no upper limit: when it slows down, more and more pile up, until `FATAL: sorry, too many clients already` appears (`max_connections`, 100 by default in PostgreSQL). So a missing pool is both slow and dangerous.'],
      c: ['warn', 'Without a pool, the number of connections grows precisely when the database is already overloaded.'], bad: ['db'], on: ['req'], dim: ['pool', 'bag'], f: [['req', 'db', 'bad', 'login each time']], o: { mem: { c: ['TCP', 'TLS', 'login', 'process', 'query 1 ms'], hl: [4] } }, note: '5–50 ms preparation for 1 ms of work', m: ['5–50 ms', 'none', 'too many clients'] },
    { tag: 'SOLUTION', n: 'Lending', h: 'Lending and giving back',
      p: ['The pool holds open connections. `ds.getConnection()` returns a **proxy** around a physical connection. Its `close()` does not close but: closes forgotten statements, rolls back an open transaction, resets auto-commit, read-only and isolation level if you changed them through the setters, and puts the connection back. The next one gets it in under a microsecond.',
        'What is **not** reset: everything you changed by SQL. `set search_path = …`, `set role`, temporary tables, session variables, advisory locks: they remain on the connection and surprise somebody else. In PostgreSQL use `set local`, which ends with the transaction. The code tab shows both: the setting is reset, the session variable survives.'],
      c: ['warn', 'The pool resets JDBC settings, not what you have changed with SQL in the session.'], on: ['req', 'pool', 'bag'], f: [['req', 'pool', 'good', 'close()'], ['pool', 'bag', 'good', 'reset, back']], o: { mem: { c: ['c1 in use', 'c2 idle', 'c3 idle', 'c4 idle'], hl: [0] } }, note: 'conn.getClass() → HikariProxyConnection        conn.unwrap(PgConnection.class) → the real one', m: ['< 1 µs', '10', 'foreign session state'] },
    { tag: 'THEORY', n: 'Inside', h: 'HikariCP inside: `ConcurrentBag`',
      p: ['Many older pools have one lock or one queue around all connections; with many threads this becomes the bottleneck. HikariCP uses a **`ConcurrentBag`**. Each entry has a state (free, in use, reserved, removed) that is changed with **compare-and-set**. Borrowing goes in three stages: first the small list in the thread’s own `ThreadLocal` (which connection did I have last?), then the common list, and finally waiting for a handover through a `SynchronousQueue`.',
        'In addition many small savings: proxies generated at build time with Javassist instead of reflection, a `FastList` without range checks for the open statements, no interception of everything. It is a good example of lock-free design from the concurrency modules in a library that you use daily. And the check “is the connection still alive?” is skipped if it was used within the last 500 ms.'],
      c: ['key', 'Own list → common list → wait for a handover. State changes through compare-and-set, without a lock.'], on: ['pool', 'bag'], f: [['pool', 'bag', 'good', 'CAS: free → in use']], o: { mem: { c: ['c1 IN_USE', 'c2 NOT_IN_USE', 'c3 IN_USE', 'c4 RESERVED'], hl: [1] } }, note: 'if (entry.compareAndSet(STATE_NOT_IN_USE, STATE_IN_USE)) return entry;', m: ['nanoseconds', 'per entry', '-'] },
    { tag: 'CONCEPT', n: 'Size: load', h: 'How many do I need? Little’s law',
      p: ['**L = λ × W**: average number in the system = arrivals per second × time inside. With 300 requests per second that each occupy a connection for 8 ms: 300 × 0.008 = **2.4** connections on average. With a reserve for peaks, 5 to 10. For this calculation the decisive value is the time for which the connection is *borrowed*, not the time of the query.',
        'If a request calls a payment service for 400 ms while holding the connection, the need becomes 300 × 0.408 = 122. The cure is not a larger pool but a shorter lease: carry out the call outside the transaction. Look also at `spring.jpa.open-in-view=true`: it can hold the connection until the JSON has been written.'],
      table: [['Requests/s', 'Lease', 'On average borrowed'], ['300', '8 ms', '2.4'], ['1000', '8 ms', '8'], ['300', '50 ms', '15'], ['300', '408 ms (HTTP call inside)', '**122**']],
      c: ['key', 'Need = requests per second × lease time. Shorten the lease before you enlarge the pool.'], on: ['req', 'pool'], f: [['req', 'pool', 'good', 'λ × W']], note: '300/s × 0.008 s = 2.4        300/s × 0.408 s = 122', m: ['-', 'λ × W', 'lease too long'] },
    { tag: 'CONCEPT', n: 'Size: database', h: 'How many can the database bear?',
      p: ['A database with 8 cores can compute 8 things at the same time. Additional queries only make sense while others wait for the disk. The rule of thumb from the PostgreSQL project: **connections = cores × 2 + number of effective disks**. For 8 cores with an SSD that is about 17 to 20: for the *entire* database, not per application instance. Beyond that, processes compete for CPU, caches and locks, and every query becomes slower.',
        'Think of a supermarket with 8 tills: 200 customers directly at the tills are not faster than 200 in one queue with 8 being served. The queue in front of the pool is cheap (a sleeping thread), the queue in the database expensive (open transactions, locks, memory). The third code tab simulates this: the throughput rises up to a certain size, then it falls, and the response time explodes.'],
      c: ['tip', 'Start with 10. Then measure: active, waiting, and the load of the database. Enlarge only if connections are waiting **and** the database is bored.'], on: ['pool', 'db'], bad: ['req'], note: '(8 cores × 2) + 1 = 17 for the database  /  3 instances ≈ 6 each', m: ['-', 'cores × 2 + disks', 'everything a bit slower'] },
    { tag: 'CONCEPT', n: 'Settings', h: 'The settings that matter',
      p: ['`maximumPoolSize` (10). `minimumIdle`: leave it at its default, equal to the maximum; a pool of fixed size does not have to open connections during a peak. **`connectionTimeout`** (30 s): how long `getConnection()` waits before an `SQLTransientConnectionException`. 30 seconds is too long for a web request; 1 to 3 seconds gives a quick, clear error.',
        '**`maxLifetime`** (30 min): connections are renewed when they reach this age and are idle, with a small random deviation so that not all do so at once. It must be **shorter** than any limit of the database, proxy or firewall (MySQL `wait_timeout`, load balancer). `keepaliveTime` (2 min in current versions) keeps idle ones awake. Do not set `connectionTestQuery` with modern drivers; `Connection.isValid()` is faster.'],
      table: [['Setting', 'Default', 'Recommendation'], ['`maximumPoolSize`', '10', 'calculate, measure'], ['`minimumIdle`', '= maximum', 'leave it'], ['`connectionTimeout`', '30 s', '1–3 s for web'], ['`maxLifetime`', '30 min', 'below the limit of the infrastructure'], ['`leakDetectionThreshold`', '0 (off)', 'e.g. 10–30 s'], ['`poolName`', 'HikariPool-1', 'give it a name']],
      c: ['warn', '`maxLifetime` must be shorter than the time after which someone else cuts the connection.'], on: ['pool'], note: 'spring.datasource.hikari.maximum-pool-size=10     …connection-timeout=2000     …max-lifetime=1500000', m: ['-', 'table', '“marked as broken”'] },
    { tag: 'PROBLEM', n: 'Exhausted', h: '“Connection is not available, request timed out”',
      p: ['`shop - Connection is not available, request timed out after 30001ms (total=10, active=10, idle=0, waiting=37)`. Read the numbers: all ten out, 37 waiting. That is a **symptom** with four possible causes: a leak (never returned), leases that are too long (slow query, HTTP call in the transaction), a real peak load, or a pool deadlock.',
        'How to distinguish them? Active remains at 10 although there is no traffic: leak. Active falls when the traffic falls: long leases or load. Take a thread dump: do not look at the 37 that are waiting, but at the 10 that have a connection. If they stand in `socketRead` below your payment client, you have the culprit. If they stand in the driver, look at the slow queries in the database.'],
      table: [['Observation', 'Cause'], ['active = max without traffic', 'leak'], ['holders are in an HTTP client', 'foreign call in the transaction'], ['holders are in the driver', 'slow query or lock in the database'], ['holders wait for the pool themselves', 'pool deadlock'], ['database at 100 % CPU', 'too much work: index, cache']],
      c: ['key', 'Ask not who is waiting but what the holders are doing.'], bad: ['bag'], on: ['req', 'pool'], f: [['req', 'pool', 'bad', '37 waiting']], o: { mem: { c: ['c1 in use', 'c2 in use', 'c3 in use', 'c4 in use'], hl: [0, 1, 2, 3] } }, note: 'total=10, active=10, idle=0, waiting=37', m: ['30 s of waiting', 'all out', 'timeout while the DB is idle'] },
    { tag: 'SOLUTION', n: 'Finding leaks', h: 'Leak detection',
      p: ['`leakDetectionThreshold=10000`: if a connection is out for longer than 10 seconds, HikariCP writes a warning **with the stack trace of the place where it was borrowed**. This leads you straight to the line. The minimum is 2 seconds; smaller values are ignored. The connection is not taken away; if it does come back, a second message follows (“unleaked”): then it was not a leak but a long lease.',
        'Typical places: `getConnection()` without try-with-resources; an early `return` before the `close()` in old code; `DataSourceUtils` or `EntityManager` used by hand; a `Stream` from a Spring Data repository that was never closed. In tests you can force it: pool of size 1 and a `connectionTimeout` of 250 ms, and each method that needs a second connection or forgets one fails at once.'],
      c: ['tip', 'In integration tests run with a tiny pool. Leaks and double leases show themselves immediately.'], on: ['pool', 'bag'], bad: ['req'], o: { mem: { c: ['c1 out for 12 s', 'c2 idle', 'c3 idle', 'c4 idle'], hl: [0] } }, note: 'Connection leak detection triggered for conn7 on thread http-nio-12 … at ReportService.export(ReportService.java:48)', m: ['tiny', '≥ 2 s', 'warning with stack trace'] },
    { tag: 'PROBLEM', n: 'Pool deadlock', h: 'When threads wait for each other in the pool',
      p: ['Each request needs **two** connections at once: the outer transaction holds one, inside, `REQUIRES_NEW` (or a second repository without the transaction) requests another one. With a pool of 10 and 10 simultaneous requests, each holds one and waits for a second one that nobody can return. Standstill until the timeout, although the database has nothing to do and shows no deadlock.',
        'The formula from HikariCP’s documentation for the smallest safe size: **T × (C − 1) + 1**, with T threads and C connections per thread at the same time. With 200 threads and 2 connections that is 201: nonsense for the database. So the better solution is: one connection per request. Write audit data in the same transaction, or afterwards, or through a queue with its own small pool.'],
      c: ['warn', '`REQUIRES_NEW` inside a transaction needs two connections at the same time. Under load that is a deadlock in the pool.'], bad: ['req', 'bag'], on: ['pool'], f: [['req', 'pool', 'bad', 'second one, please']], o: { mem: { c: ['c1 → T1 wants 2nd', 'c2 → T2 wants 2nd', 'c3 → T3 wants 2nd', 'c4 → T4 wants 2nd'], hl: [0, 1, 2, 3] } }, note: 'T × (C − 1) + 1:   200 × (2 − 1) + 1 = 201', m: ['standstill', 'T × (C − 1) + 1', 'only under load'] },
    { tag: 'CONCEPT', n: 'Many instances', h: 'Many instances, one database',
      p: ['The database counts all of them: 20 pods × 10 connections = 200, and PostgreSQL’s `max_connections` is 100. During a rolling deployment old and new pods run side by side, so even more. The calculation goes from the database outwards: 100 minus reserve for administration = 90; divided by the *highest* number of pods (including the surge) = the pool per pod.',
        'If this gives too little, a **pooler in front of the database** helps: PgBouncer in transaction mode shares 20 real connections among thousands of clients, RDS Proxy in the cloud likewise. The price in transaction mode: session state does not survive, such as `set`, advisory session locks, `listen`; server-side prepared statements work only from PgBouncer 1.21 with `max_prepared_statements`. Autoscaling to 100 pods without this calculation is a classic way of switching off the database.'],
      c: ['key', 'pool size × **maximum** number of instances < max_connections − reserve.'], on: ['pool', 'db'], bad: ['req'], note: '(100 − 10) / (12 pods + 3 surge) = 6 per pod', m: ['-', 'max_connections', 'too many clients at deploy'] },
    { tag: 'CONCEPT', n: 'Virtual threads', h: 'Virtual threads, and several pools',
      p: ['With virtual threads (Java 21+) the 200 Tomcat threads no longer limit anything: 10,000 requests can run at the same time, and all go to the pool. The pool becomes the only brake, and that is good: it remains small, the others wait cheaply. But they do run into the `connectionTimeout` in crowds. So put a **`Semaphore`** or a rate limit in front, and reject early instead of letting 9,990 wait.',
        'Two pools are worthwhile when two kinds of work must not disturb each other: 8 connections for web requests, 2 for reports of several minutes; or one for the primary database and one for the replica. This is the bulkhead pattern: a slow report can then not block the shop. The sum still has to fit the database.'],
      c: ['tip', 'Virtual threads do not make the database any larger. Limit early, keep the pool small.'], on: ['req', 'pool'], v: 'Virtual threads: Java 21', f: [['req', 'pool', 'good', '10,000 → 10']], note: 'Semaphore limit = new Semaphore(50);   if (!limit.tryAcquire(100, MILLISECONDS)) → 503', m: ['cheap waiting', 'pool = brake', 'mass timeouts'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Typical questions',
      p: ['“How large do you make a connection pool?” separates juniors from seniors. A good answer: two calculations (need by Little, capacity by cores), then measuring; and the sentence “a larger pool moves the queue into the database, where it is more expensive”. Then name the metrics: `hikaricp.connections.active`, `.pending`, `.usage`, `.acquire`.',
        'The second favourite is the incident: “All requests are hanging, the database is idle. What do you do?” Answer with the holders in the thread dump, and with the four causes.'],
      table: [['Question', 'Short answer'], ['What does `close()` do?', 'reset and give back'], ['Why not 200?', '8 cores; the rest compete'], ['Which metric first?', 'pending > 0 for a long time'], ['How do you find a leak?', '`leakDetectionThreshold`, stack trace'], ['`maxLifetime` for what?', 'renew before a firewall cuts'], ['HikariCP fast because of?', '`ConcurrentBag`, CAS, thread-local list']],
      c: ['tip', 'Say: “I would first shorten the leases, then find the slow queries, and enlarge the pool last.”'], on: ['req', 'pool', 'bag', 'db'], note: 'hikaricp.connections.pending > 0   +   database CPU 20 %   →   leases too long or the pool too small', m: ['-', '-', '-'] },
    { tag: 'RECAP', n: 'Rules', h: 'The rules of this lesson',
      p: ['The first tab uses the real HikariCP: the numbers of the pool, the reset, the surviving session variable, and the timeout. The second provokes a leak with its stack trace and a pool deadlock, and shows that one single additional connection dissolves it. The third simulates sizes from 1 to 200 without a database.',
        'Now you know how Java speaks with *a* database. The next lesson is about the two most frequent ones and their special features, from JSONB to `skip locked`.'],
      table: [['Rule', 'Reason'], ['Always use a pool, start with 10', 'login is expensive, limit protects'], ['No foreign calls during the lease', 'need = rate × time'], ['One connection per request', 'no pool deadlock'], ['Short `connectionTimeout`', 'quick, clear error'], ['`maxLifetime` below the firewall limit', 'no dead connections'], ['Size × instances < max_connections', 'also during deployment']],
      c: ['key', 'Small pool, short leases, short waiting time, leak detection on.'], on: ['req', 'pool', 'bag', 'db'], note: 'active · idle · pending: always have these three on the dashboard', m: ['µs', 'cores × 2 + 1', 'none'] },
  ],
  code: { title: 'JAVA', name: 'HikariDemo.java', lib: 'Hikari 7.1, JDBC (H2 database)', note: 'The real HikariCP with three connections: the pool’s numbers, the same physical connection again, what is reset and what is not, and the error when all are out.', src: `import com.zaxxer.hikari.*;
import java.sql.*;
import java.util.*;

public class HikariDemo {
    static String numbers(HikariDataSource ds) {
        HikariPoolMXBean p = ds.getHikariPoolMXBean();
        return "total " + p.getTotalConnections() + ", active " + p.getActiveConnections() + ", idle " + p.getIdleConnections();
    }
    static int one(Connection c, String sql) throws SQLException {
        try (Statement st = c.createStatement(); ResultSet rs = st.executeQuery(sql)) { rs.next(); return rs.getInt(1); }
    }

    public static void main(String[] args) throws Exception {
        HikariConfig cfg = new HikariConfig();
        cfg.setPoolName("shop");
        cfg.setJdbcUrl("jdbc:h2:mem:pool;DB_CLOSE_DELAY=-1");
        cfg.setMaximumPoolSize(3);
        cfg.setConnectionTimeout(300);                                // ms: fail quickly
        System.out.println("defaults: size " + new HikariConfig().getMaximumPoolSize() + ", wait " + new HikariConfig().getConnectionTimeout() / 1000
                + " s, life " + new HikariConfig().getMaxLifetime() / 60_000 + " min, keepalive " + new HikariConfig().getKeepaliveTime() / 60_000 + " min");

        try (HikariDataSource ds = new HikariDataSource(cfg)) {
            while (ds.getHikariPoolMXBean().getIdleConnections() < 3) Thread.sleep(10);       // filled in the background
            System.out.println("start:  " + numbers(ds));

            Connection physical;
            try (Connection c = ds.getConnection()) {
                System.out.println("in use: " + numbers(ds) + "; proxy: " + c.getClass().getSimpleName());
                physical = c.unwrap(org.h2.jdbc.JdbcConnection.class);
                c.setAutoCommit(false);
                c.setTransactionIsolation(Connection.TRANSACTION_SERIALIZABLE);
                try (Statement st = c.createStatement()) {
                    st.execute("set @tenant = 42");                                           // session state through SQL
                    st.execute("create table t(id int)");                                     // DDL commits in H2
                    st.execute("insert into t values (1)");                                   // never committed!
                }
            }
            System.out.println("after:  " + numbers(ds) + "; really closed: " + physical.isClosed());

            try (Connection c = ds.getConnection()) {                                         // same thread: same connection
                System.out.println("same physical connection: " + (c.unwrap(org.h2.jdbc.JdbcConnection.class) == physical));
                System.out.println("reset: auto-commit " + c.getAutoCommit() + ", isolation " + c.getTransactionIsolation() + " (2 = read committed), rows " + one(c, "select count(*) from t"));
                System.out.println("not reset: @tenant = " + one(c, "select @tenant"));
            }

            List<Connection> held = new ArrayList<>();
            for (int i = 0; i < 3; i++) held.add(ds.getConnection());
            try { ds.getConnection(); }
            catch (SQLTransientConnectionException e) { System.out.println(e.getMessage().replaceAll("after \\\\d+ms", "after … ms")); }
            for (Connection c : held) c.close();
            System.out.println("end:    " + numbers(ds));

            Connection twice = ds.getConnection();
            twice.close(); twice.close();                                                     // harmless
            try { twice.createStatement(); } catch (SQLException e) { System.out.println("used after close: " + e.getMessage()); }
        }
    }
}
`, out: `defaults: size 10, wait 30 s, life 30 min, keepalive 2 min
start:  total 3, active 0, idle 3
in use: total 3, active 1, idle 2; proxy: HikariProxyConnection
after:  total 3, active 0, idle 3; really closed: false
same physical connection: true
reset: auto-commit true, isolation 2 (2 = read committed), rows 0
not reset: @tenant = 42
shop - Connection is not available, request timed out after … ms (total=3, active=3, idle=0, waiting=0)
end:    total 3, active 0, idle 3
used after close: Connection is closed` },
  codes: [{ title: 'JAVA', name: 'LeakAndDeadlock.java', lib: 'Hikari 7.1 with Logback, JDBC (H2 database)', note: 'Leak detection names the method that borrowed. Then two threads that each need two connections: with two a standstill, with three it works.', src: `import ch.qos.logback.classic.*;
import ch.qos.logback.classic.spi.*;
import ch.qos.logback.core.read.ListAppender;
import com.zaxxer.hikari.*;
import java.sql.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import org.slf4j.LoggerFactory;

public class LeakAndDeadlock {
    static HikariDataSource pool(int size, long wait, long leak) {
        HikariConfig cfg = new HikariConfig();
        cfg.setPoolName("shop"); cfg.setJdbcUrl("jdbc:h2:mem:leak;DB_CLOSE_DELAY=-1");
        cfg.setMaximumPoolSize(size); cfg.setConnectionTimeout(wait); cfg.setLeakDetectionThreshold(leak);
        return new HikariDataSource(cfg);
    }
    static Connection exportReport(DataSourceUser ds) throws SQLException {
        Connection c = ds.get();                                     // never closed: the leak
        return c;
    }
    interface DataSourceUser { Connection get() throws SQLException; }

    /** Each thread holds one connection and wants a second one. */
    static String nested(int size, int threads) throws Exception {
        try (HikariDataSource ds = pool(size, 500, 0); ExecutorService ex = Executors.newFixedThreadPool(threads)) {
            CyclicBarrier allHaveOne = new CyclicBarrier(threads);
            AtomicInteger ok = new AtomicInteger(), timeout = new AtomicInteger();
            for (int i = 0; i < threads; i++) ex.submit(() -> {
                try (Connection outer = ds.getConnection()) {
                    allHaveOne.await();
                    try (Connection inner = ds.getConnection()) { inner.isValid(1); ok.incrementAndGet(); }   // like REQUIRES_NEW
                    catch (SQLTransientConnectionException e) {
                        timeout.incrementAndGet();
                        allHaveOne.await(2, TimeUnit.SECONDS);        // nobody gives back before all have failed
                    }
                }
                return null;
            });
            ex.shutdown(); ex.awaitTermination(10, TimeUnit.SECONDS);
            return "ok " + ok + ", timeout " + timeout;
        }
    }

    public static void main(String[] args) throws Exception {
        ((Logger) LoggerFactory.getLogger(Logger.ROOT_LOGGER_NAME)).setLevel(Level.OFF);
        Logger log = (Logger) LoggerFactory.getLogger("com.zaxxer.hikari.pool.ProxyLeakTask");
        ListAppender<ILoggingEvent> events = new ListAppender<>();
        events.start(); log.addAppender(events); log.setLevel(Level.INFO); log.setAdditive(false);

        try (HikariDataSource ds = pool(2, 300, 2000)) {              // 2000 ms is the smallest value allowed
            Connection leaked = exportReport(ds::getConnection);
            Thread.sleep(2600);
            leaked.close();                                           // comes back after all
            for (ILoggingEvent e : new ArrayList<>(events.list)) {
                System.out.println(e.getLevel() + " " + e.getFormattedMessage().replaceAll("conn\\\\d+: url=\\\\S+ user=\\\\S*|\\\\bconn\\\\d+\\\\S*", "conn…"));
                if (e.getThrowableProxy() != null)
                    Arrays.stream(e.getThrowableProxy().getStackTraceElementProxyArray()).map(StackTraceElementProxy::getStackTraceElement)
                            .filter(f -> f.getMethodName().equals("exportReport")).forEach(f -> System.out.println("   borrowed in " + f.getClassName() + "." + f.getMethodName()));
            }
        }
        for (int size : new int[]{2, 3})
            System.out.println("2 threads x 2 connections, pool of " + size + ": " + nested(size, 2));
        System.out.println("smallest safe size for 200 threads x 2: " + (200 * (2 - 1) + 1));
    }
}
`, out: `WARN Connection leak detection triggered for conn… on thread main, stack trace follows
   borrowed in LeakAndDeadlock.exportReport
INFO Previously reported leaked connection conn… on thread main was returned to the pool (unleaked)
2 threads x 2 connections, pool of 2: ok 0, timeout 2
2 threads x 2 connections, pool of 3: ok 2, timeout 0
smallest safe size for 200 threads x 2: 201` },
  { title: 'JAVA', name: 'PoolSize.java', note: 'Without a database: 2000 requests at once, a server with 8 cores, queries that alternate between CPU and disk. Which pool size is best?', src: `import java.util.*;

public class PoolSize {
    static final int CORES = 8, PHASES = 10;                         // 5 ms CPU and 5 ms disk, alternating

    /** Returns total time and average time inside the database, in ms. */
    static double[] run(int requests, int pool) {
        int[] phase = new int[pool], since = new int[pool];
        Arrays.fill(phase, -1);
        int waiting = requests, done = 0, t = 0, next = 0;
        double credit = 0, inside = 0;
        while (done < requests) {
            int active = 0;
            for (int i = 0; i < pool; i++) {
                if (phase[i] < 0 && waiting > 0) { waiting--; phase[i] = 0; since[i] = t; }
                if (phase[i] >= 0) active++;
            }
            // the more processes, the more time is lost for switching, cold caches and locks
            credit += CORES / (1 + 0.01 * Math.max(0, active - 2 * CORES));
            boolean[] ran = new boolean[pool];
            for (int k = 0; k < pool; k++) {                          // fair: continue where we stopped
                int i = (next + k) % pool;
                if (phase[i] < 0) continue;
                boolean cpu = phase[i] % 2 == 0;
                if (!cpu) ran[i] = true;
                else if (credit >= 1) { credit -= 1; ran[i] = true; }
            }
            credit = Math.min(credit, 1);                             // unused computing time is lost
            next = (next + CORES) % pool;
            t++;
            for (int i = 0; i < pool; i++)
                if (ran[i] && ++phase[i] == PHASES) { phase[i] = -1; done++; inside += t - since[i]; }
        }
        return new double[]{t, inside / requests};
    }

    public static void main(String[] args) {
        int requests = 2000;
        System.out.println("pool   total ms   requests/s   ms per query");
        for (int pool : new int[]{1, 4, 8, 16, 20, 50, 100, 200}) {
            double[] r = run(requests, pool);
            System.out.printf(Locale.ROOT, "%4d %10.0f %12.0f %14.1f%n", pool, r[0], requests / r[0] * 1000, r[1]);
        }
        System.out.println("rule of thumb: " + CORES + " x 2 + 1 = " + (CORES * 2 + 1));
        for (double[] c : new double[][]{{300, 0.008}, {1000, 0.008}, {300, 0.408}})
            System.out.printf(Locale.ROOT, "Little: %4.0f/s x %.3f s = %.1f connections%n", c[0], c[1], c[0] * c[1]);
    }
}
`, out: `pool   total ms   requests/s   ms per query
   1      20000          100           10.0
   4       5000          400           10.0
   8       2500          800           10.0
  16       1251         1599           10.0
  20       1302         1536           13.0
  50       1675         1194           41.7
 100       2286          875          113.0
 200       3466          577          338.6
rule of thumb: 8 x 2 + 1 = 17
Little:  300/s x 0.008 s = 2.4 connections
Little: 1000/s x 0.008 s = 8.0 connections
Little:  300/s x 0.408 s = 122.4 connections`, noviz: true }],
  quiz: [['The pool reports active=10, waiting=37, and the database is idle. What do you examine first?', ['The 37 waiting threads', 'What the 10 holders are doing', 'The size of the heap'], 1, 'The cause lies with those who have a connection.'], ['300 requests per second occupy a connection for 8 ms each. How many are borrowed on average?', ['2.4', '24', '300'], 0, 'Little’s law: 300 × 0.008.'], ['What is not reset when a connection goes back to the pool?', ['Auto-commit', 'The isolation level set through the setter', 'Session variables set through SQL'], 2, 'The pool does not know about them.']],
  cheat: ['Opening costs 5–50 ms; borrowing under 1 µs.', '`close()` on the proxy: roll back, reset, give back.', 'Need = requests/s × lease time (Little).', 'Capacity ≈ cores × 2 + disks, for **all** instances together.', 'Defaults: size 10, `connectionTimeout` 30 s, `maxLifetime` 30 min.', '`maxLifetime` shorter than limits of firewall and database.', '`leakDetectionThreshold` ≥ 2 s writes the stack trace of the borrower.', 'Pool deadlock: T × (C − 1) + 1; better one connection per request.', 'Look at active, idle, pending; in the dump at the holders.'],
}),
'postgres-mysql-for-java': lesson({
  min: 26,
  learn: ['Name the differences between PostgreSQL and MySQL that matter for Java code', 'Explain MVCC with row versions, `VACUUM` and undo log', 'Lock rows deliberately: `for update`, `nowait`, `skip locked`', 'Choose key strategies: identity, sequence, UUIDv7', 'Store and query JSON sensibly', 'Write upserts and migrations for both databases'],
  met: ['PostgreSQL', 'MySQL', 'Trap'],
  boxes: [['app', 'Java', 'code', 'JDBC driver'], ['sql', 'SQL dialect', 'text', 'upsert, JSON, keys'], ['pg', 'PostgreSQL', 'db', 'versions in the table'], ['my', 'MySQL InnoDB', 'db', 'undo log']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'VERSIONS OF ONE ROW', c: ['stock 5 (tx 10)', 'stock 4 (tx 17)', 'stock 3 (tx 21)'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Is a database interchangeable?',
      p: ['“We use JPA, so the database does not matter.” That holds for the first week. Then a query with JSON is needed, an upsert, a job queue without double processing; a migration breaks off halfway; or a test with H2 is green and production throws an error. Whoever knows the characteristics of his database replaces hundreds of lines of Java with one line of SQL.',
        'This lesson takes the two databases that you meet most often as a Java developer: **PostgreSQL** and **MySQL** (engine InnoDB; MariaDB is similar). We look only at what affects Java code: types, keys, MVCC, locks, JSON, upsert, migrations and drivers. You have learnt SQL itself in the sister course.'],
      c: ['key', 'Portable is what nobody uses fully. Choose one database, test against the real one, and use its strengths.'], on: ['app', 'sql', 'pg', 'my'], f: [['app', 'sql', 'good', 'JDBC'], ['sql', 'pg', 'good', 'dialect'], ['sql', 'my', 'good', 'dialect']], note: 'Testcontainers with the same version as production instead of H2', m: ['port 5432', 'port 3306', 'H2 ≠ production'] },
    { tag: 'CONCEPT', n: 'MVCC', h: 'MVCC: readers do not block writers',
      p: ['**Multi-version concurrency control**: an `update` does not destroy the old value at once; other transactions go on seeing the version that was valid at the beginning of their query or transaction. So a long report does not hinder any order, and vice versa. Only writers of the **same row** wait for one another. Both databases do this, but in opposite ways.',
        '**PostgreSQL** writes a *new version of the row into the table*. Each one carries `xmin` (created by transaction …) and `xmax` (replaced by …). The old version remains as a dead row until `VACUUM` removes it. **InnoDB** changes the row *in place* and keeps the old state in the **undo log**, from which readers reconstruct the earlier version.'],
      c: ['key', 'PostgreSQL: new version in the table, tidied by `VACUUM`. InnoDB: changed in place, old state in the undo log.'], on: ['pg', 'my'], o: { mem: { c: ['stock 5 · xmin 10 xmax 17', 'stock 4 · xmin 17 xmax 21', 'stock 3 · xmin 21'], hl: [2] } }, note: 'select xmin, xmax, * from item;      // PostgreSQL really shows it', m: ['xmin / xmax', 'undo log', '-'], hub: [['sql', 'mvcc']] },
    { tag: 'PROBLEM', n: 'Long TX', h: 'What a long transaction does to both',
      p: ['As long as one transaction from this morning is open, nobody may delete what it could still see. In PostgreSQL, dead rows pile up in all tables: files grow (**bloat**), queries read more and more rubbish. In InnoDB the history of the undo log grows, and readers must go back through long chains. The cause is usually an application that is “idle in transaction”: transaction open, then an HTTP call or a forgotten commit.',
        'So in PostgreSQL set `idle_in_transaction_session_timeout` (for example 60 s) and look at `pg_stat_activity`; in MySQL look at `information_schema.innodb_trx`. Another consequence in PostgreSQL: an `update` that changes one column writes the **whole** row anew, and usually an entry in each index. A counter updated a thousand times per second produces a thousand dead rows per second.'],
      c: ['warn', 'One forgotten open transaction prevents the tidying up of the entire database.'], bad: ['pg', 'my'], on: ['app'], f: [['app', 'pg', 'bad', 'open since 8:00']], o: { mem: { c: ['dead', 'dead', 'dead', 'dead', 'alive'], hl: [4] } }, note: "alter system set idle_in_transaction_session_timeout = '60s';", m: ['bloat', 'long history', 'idle in transaction'] },
    { tag: 'CONCEPT', n: 'Isolation', h: 'The same level, different behaviour',
      p: ['Default: PostgreSQL **read committed**, MySQL **repeatable read**. And repeatable read is not the same: in PostgreSQL the second writer gets the error `40001` if the row was changed since its snapshot, so there is no lost update. In MySQL a normal `select` reads the snapshot, but `update` and `select … for update` work on the **newest** state: a calculation in Java from an old value overwrites the other change without any error.',
        'InnoDB additionally locks **gaps** at this level (next-key locks): `select … for update where id between 10 and 20` also blocks inserts between them. This prevents phantoms, but leads to deadlocks with inserts that look harmless. Many teams therefore set MySQL to read committed. Whoever changes databases must check this place first.'],
      table: [['', 'PostgreSQL', 'MySQL InnoDB'], ['Default', 'read committed', 'repeatable read'], ['Lost update at repeatable read', 'error 40001', 'possible, silent'], ['Phantoms', 'prevented by the snapshot', 'gap locks for locking reads'], ['Serializable', 'optimistic (SSI), 40001', 'every `select` locks (shared)']],
      c: ['warn', 'Repeatable read in MySQL does not protect from a lost update if you calculate in Java.'], on: ['pg', 'my'], bad: ['app'], note: 'update item set stock = stock - 1 …      // correct in both, at every level', m: ['error 40001', 'silent', 'read, compute, write'] },
    { tag: 'CONCEPT', n: 'Row locks', h: '`for update`, `nowait`, `skip locked`',
      p: ['`select … for update` locks the rows found until the end of the transaction; other writers wait, readers do not. `nowait` reports an error at once instead of waiting; **`skip locked`** simply passes over locked rows. The last one turns a table into a **job queue**: ten workers fetch different jobs without coordinating. Both databases know all three (MySQL since 8.0).',
        'Never wait without a limit: `set local lock_timeout = \'2s\'` in PostgreSQL; `innodb_lock_wait_timeout` in MySQL (default 50 s). Watch out: when this time expires, MySQL rolls back only the **statement** and not the transaction. PostgreSQL also has the weaker `for no key update`, which does not disturb inserts with a foreign key to this row.'],
      c: ['tip', '`for update skip locked` = a reliable job queue without an additional product.'], on: ['app', 'sql', 'pg', 'my'], o: { mem: { c: ['job 1 🔒 A', 'job 2 🔒 B', 'job 3 free'], hl: [0, 1] } }, note: "select id from job where state = 'new' order by id limit 1 for update skip locked", m: ['lock_timeout', '50 s default', 'waiting without a limit'], hub: [['sql', 'locking-deadlocks']] },
    { tag: 'CONCEPT', n: 'Other locks', h: 'Advisory locks, and the lock that stops everything',
      p: ['Sometimes you want to lock not a row but an *idea*: “only one instance performs the nightly run”. PostgreSQL: `pg_try_advisory_xact_lock(42)`, released at the end of the transaction. MySQL: `get_lock(\'nightly\', 0)`, bound to the **session**, so with a pool it must be released with `release_lock` on the same connection. The variant without `xact` in PostgreSQL has the same trap.',
        'And a danger during deployment: in PostgreSQL `alter table` needs an exclusive lock. If a long query is running, `alter` waits, and **every new query waits behind it**, even a simple `select`. The site stands still although the `alter` would take 5 ms. So before every migration: `set lock_timeout = \'3s\'`, and try again if it fails.'],
      c: ['warn', 'A waiting `alter table` blocks all queries that come after it. Always set a `lock_timeout`.'], bad: ['pg'], on: ['app'], f: [['app', 'pg', 'bad', 'everyone queues']], o: { mem: { c: ['report (10 min)', 'alter table waits', 'select waits', 'select waits', 'select waits'], hl: [1] } }, note: "set lock_timeout = '3s';  alter table orders add column note text;", m: ['pg_advisory_xact_lock', 'get_lock', 'session lock + pool'] },
    { tag: 'CONCEPT', n: 'Keys', h: 'Identity, sequence, UUID',
      p: ['PostgreSQL: `id bigint generated always as identity`; behind it is a **sequence**, which you can also ask beforehand (`nextval`). With `increment by 50` Hibernate needs one question for 50 ids, and insert batches work. MySQL has only `auto_increment` (MariaDB has sequences too): the id is known *after* the insert, so Hibernate cannot batch. In both databases there are gaps after rollbacks. That is intended.',
        'In InnoDB the table **is** the primary key index (clustered index). Random UUIDv4 values are inserted all over the place, split pages, and each secondary index contains the long key again. Therefore take **UUIDv7**, which begins with the time, and in MySQL store it as `binary(16)`, not `char(36)`. PostgreSQL has a `uuid` type of 16 bytes, and since version 18 the function `uuidv7()`. In Java: `UUID.ofEpochMillis(…)` since 26.'],
      table: [['', 'Known before the insert', 'Batch in Hibernate', 'Size'], ['identity / auto_increment', 'no', 'no', '8 bytes'], ['sequence', 'yes', 'yes', '8 bytes'], ['UUIDv4', 'yes', 'yes', '16, random'], ['UUIDv7', 'yes', 'yes', '16, sorted by time']],
      c: ['key', 'PostgreSQL + Hibernate: sequence with step 50. MySQL + UUID: version 7 as `binary(16)`.'], on: ['sql', 'pg', 'my'], v: 'UUID.ofEpochMillis: Java 26', note: 'create sequence order_seq increment by 50;      @SequenceGenerator(allocationSize = 50)', m: ['sequence', 'auto_increment', 'UUIDv4 as key in InnoDB'] },
    { tag: 'CONCEPT', n: 'Types', h: 'Types that make a difference in Java',
      p: ['**Time**: PostgreSQL’s `timestamptz` stores a moment in UTC (*not* the zone) → `OffsetDateTime`. In MySQL `datetime` is a local time without zone, `timestamp` is converted by the session’s zone and ends in January **2038**. **Text**: in PostgreSQL `text` and `varchar(n)` are equally fast. In MySQL the old `utf8` is only three bytes long: no emojis; use `utf8mb4` (default since 8.0).',
        '**Comparison**: MySQL’s default collation ignores upper and lower case *and* accents: `\'Ana\' = \'aná\'` is true, a `unique` index refuses the second one. PostgreSQL distinguishes exactly; there you take an index on `lower(email)` or `citext`. **Boolean**: real in PostgreSQL, in MySQL `tinyint(1)`. PostgreSQL also has arrays (`createArrayOf`), ranges and `inet`; unknown types you bind with `setObject(i, value, Types.OTHER)` or a cast.'],
      table: [['Java', 'PostgreSQL', 'MySQL'], ['`Instant` / `OffsetDateTime`', '`timestamptz`', '`datetime(6)`, store in UTC'], ['`BigDecimal`', '`numeric(12,2)`', '`decimal(12,2)`'], ['`UUID`', '`uuid`', '`binary(16)`'], ['`boolean`', '`boolean`', '`tinyint(1)`'], ['`String`', '`text`', '`varchar(n)` utf8mb4'], ['JSON', '`jsonb`', '`json`']],
      c: ['warn', 'MySQL by default: `ana`, `Ana` and `Aná` are the same e-mail. PostgreSQL: three different ones.'], on: ['app', 'pg', 'my'], note: "'Ana' = 'ana'   →   MySQL: 1 (true)     PostgreSQL: false", m: ['exact', 'case-insensitive', 'timestamp until 2038'] },
    { tag: 'CONCEPT', n: 'JSON', h: 'JSON in the database',
      p: ['Good for data whose shape varies: product attributes, settings, raw messages. PostgreSQL: always **`jsonb`** (binary, indexable), `data->>\'color\'` returns text, `data @> \'{"color":"red"}\'` asks “contains”, and a **GIN index** makes it fast. MySQL: type `json`, `data->>\'$.color\'` with a path; an index only through a generated column, a functional index, or a multi-valued index for arrays.',
        'In Java you hand over a string with a cast: `insert … values (?::jsonb)` or a `PGobject` of type `jsonb`. A special trap: PostgreSQL has operators with a question mark (`data ? \'color\'`), which JDBC takes for a parameter; write `??` or use `jsonb_exists`. And do not overdo it: fields that you filter, join or need constraints on belong in proper columns.'],
      c: ['key', 'Fixed fields in columns, variable ones in `jsonb`. Whoever joins through JSON has missed a table.'], on: ['app', 'sql', 'pg', 'my'], f: [['app', 'sql', 'good', '?::jsonb']], note: 'create index on product using gin (data);   select * from product where data @> ?::jsonb', m: ['jsonb + GIN', 'json + generated column', '`?` operator in JDBC'], hub: [['sql', 'json-in-mysql']] },
    { tag: 'CONCEPT', n: 'Upsert', h: 'Upsert: insert or update',
      p: ['“`select`, and if nothing is there, `insert`” has a race: two threads both find nothing. The atomic solution is in the database. PostgreSQL: `insert … on conflict (sku) do update set stock = item.stock + excluded.stock`, or `do nothing`. MySQL: `insert … values (…) as new on duplicate key update stock = item.stock + new.stock`. Both need a **unique index**, which decides what counts as a conflict.',
        'Differences: MySQL reacts to **every** unique index of the table, PostgreSQL only to the one you name. The row count in MySQL is 1 for an insert and **2** for an update. `insert ignore` in MySQL swallows other errors as well, for example values that are too long; avoid it. PostgreSQL’s `returning` delivers the resulting row at once; `merge` exists there since 15, but is no substitute for `on conflict` under concurrency.'],
      c: ['key', 'Unique index + `on conflict` / `on duplicate key` replaces “look first, then insert”.'], on: ['app', 'sql', 'pg', 'my'], note: 'insert into item values (?, ?) on conflict (sku) do update set stock = excluded.stock returning stock', m: ['on conflict', 'on duplicate key', 'select, then insert'] },
    { tag: 'CONCEPT', n: 'Migrations', h: 'DDL: with or without a transaction',
      p: ['In **PostgreSQL** `create table` and `alter table` are transactional: if the third of five statements fails, Flyway rolls back everything, and you try again. In **MySQL** every DDL statement commits implicitly. A migration that breaks off in the middle leaves half a schema, and Flyway demands a `repair` after manual work. So in MySQL: **one** DDL statement per migration.',
        'The other way round there is an exception in PostgreSQL: `create index concurrently` does not block writers but cannot run inside a transaction; in Flyway put it into a file of its own (`executeInTransaction=false`). A normal `create index` blocks all writes to the table for minutes. Adding a column with a constant default is instantaneous in both current versions, changing the type of a column often rewrites the entire table.'],
      c: ['warn', 'MySQL: DDL commits. A `create table` in the middle of a transaction also stores your unfinished `update`s.'], on: ['sql', 'pg'], bad: ['my'], note: 'create index concurrently idx_orders_customer on orders(customer_id);', m: ['transactional', 'implicit commit', 'half a migration'] },
    { tag: 'CONCEPT', n: 'Driver switches', h: 'Drivers: the switches worth knowing',
      p: ['**pgjdbc**: `reWriteBatchedInserts=true`; `prepareThreshold=0` for old PgBouncer versions; `socketTimeout`, `connectTimeout`; `ApplicationName=shop`, which appears in `pg_stat_activity`; `options=-c statement_timeout=5000`. `defaultRowFetchSize` works only with auto-commit off. **Connector/J**: `rewriteBatchedStatements=true`, `cachePrepStmts=true`, `useServerPrepStmts=true`, `connectionTimeZone=UTC`.',
        'Both want TLS in production: `sslmode=verify-full` (PostgreSQL) and `sslMode=VERIFY_IDENTITY` (MySQL); the default modes encrypt if possible but do not check the server. For slow queries: `explain (analyze, buffers)` in PostgreSQL, `explain analyze` in MySQL since 8.0.18, and `pg_stat_statements` or the slow query log to find the ones that cost most in total.'],
      table: [['Purpose', 'PostgreSQL', 'MySQL'], ['Batch', '`reWriteBatchedInserts=true`', '`rewriteBatchedStatements=true`'], ['Streaming', 'fetch size + auto-commit off', '`useCursorFetch=true`'], ['TLS checked', '`sslmode=verify-full`', '`sslMode=VERIFY_IDENTITY`'], ['Time zone', 'not needed with `timestamptz`', '`connectionTimeZone=UTC`']],
      c: ['tip', 'Set `ApplicationName`. In an incident you see at once which service is holding the lock.'], on: ['app', 'sql'], note: 'jdbc:postgresql://db/shop?ApplicationName=shop&reWriteBatchedInserts=true&socketTimeout=30', m: ['pgjdbc', 'Connector/J', 'TLS without checking'], hub: [['sql', 'explain-plans']] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Typical questions',
      p: ['“PostgreSQL or MySQL?” is not a question of faith. Name criteria: PostgreSQL has the richer feature set (JSONB, partial indexes, extensions such as PostGIS and pgvector, transactional DDL). MySQL is simple to operate, has proven replication, and is very fast for access by primary key because of the clustered index. The best argument is often: what does the team know, what does the operations department offer?',
        'In more senior rounds: explain MVCC, why `VACUUM`, how do you build a job queue, what happens to a random UUID in InnoDB?'],
      table: [['Question', 'Short answer'], ['Do readers block writers?', 'no, MVCC'], ['What is `VACUUM` for?', 'removes dead row versions'], ['Job queue in SQL?', '`for update skip locked`'], ['Why no batch with `auto_increment`?', 'id known only after the insert'], ['UUIDv4 in InnoDB?', 'page splits; take v7 as `binary(16)`'], ['`json` or `jsonb`?', '`jsonb`: binary, index']],
      c: ['tip', 'First say what is the same (MVCC, B-tree, ACID), then the three differences that concern the use case.'], on: ['app', 'sql', 'pg', 'my'], note: 'heap + VACUUM   vs.   clustered index + undo log', m: ['features', 'simplicity', '“X is better”'] },
    { tag: 'RECAP', n: 'Rules', h: 'The rules of this lesson',
      p: ['The first tab runs on H2, which can imitate both dialects: two workers with `skip locked`, `nowait`, upsert in both spellings, and a sequence with step 50. The second uses the real PostgreSQL driver without a server: `PGobject`, URL properties, SQL states. The third builds MVCC itself in 60 lines, with `xmin`, `xmax`, snapshot, conflict and `VACUUM`.',
        'H2’s compatibility mode is good for learning. For your project’s tests take a container with the real database: gap locks, JSONB operators and transactional DDL are not imitated.'],
      table: [['Rule', 'Reason'], ['Keep transactions short', 'dead rows, undo log'], ['Calculate in the `update`', 'no lost update in either'], ['`skip locked` for queues', 'no double processing'], ['Upsert instead of “select, then insert”', 'race'], ['`lock_timeout` for migrations', 'queue behind `alter table`'], ['Test with the real database', 'dialects differ in behaviour']],
      c: ['key', 'Know one database thoroughly, and know where the other one differs.'], on: ['app', 'sql', 'pg', 'my'], note: 'timestamptz · numeric · jsonb · sequence · on conflict · skip locked', m: ['-', '-', '-'] },
  ],
  code: { title: 'JAVA', name: 'Dialects.java', lib: 'JDBC (H2 database)', note: 'H2 in PostgreSQL and MySQL mode: a job queue with skip locked, nowait, both upserts, a sequence with step 50.', src: `import java.sql.*;
import java.util.*;

public class Dialects {
    static int up(Connection c, String sql, Object... p) throws SQLException {
        try (PreparedStatement ps = c.prepareStatement(sql)) {
            for (int i = 0; i < p.length; i++) ps.setObject(i + 1, p[i]);
            return ps.executeUpdate();
        }
    }
    static List<Object> list(Connection c, String sql) throws SQLException {
        try (Statement st = c.createStatement(); ResultSet rs = st.executeQuery(sql)) {
            List<Object> l = new ArrayList<>();
            while (rs.next()) l.add(rs.getObject(1));
            return l;
        }
    }

    public static void main(String[] args) throws SQLException {
        String pg = "jdbc:h2:mem:pg;MODE=PostgreSQL;DB_CLOSE_DELAY=-1", my = "jdbc:h2:mem:my;MODE=MySQL;DB_CLOSE_DELAY=-1";
        try (Connection a = DriverManager.getConnection(pg); Connection b = DriverManager.getConnection(pg); Connection reader = DriverManager.getConnection(pg)) {
            up(a, "create table job(id int primary key, state varchar(10) not null)");
            for (int i = 1; i <= 4; i++) up(a, "insert into job values (?, 'new')", i);
            a.setAutoCommit(false); b.setAutoCommit(false);

            String next = "select id from job where state = 'new' order by id fetch first 1 rows only for update skip locked";
            Object ja = list(a, next).getFirst(), jb = list(b, next).getFirst();                  // at the same time, without waiting
            System.out.println("worker A has job " + ja + ", worker B has job " + jb);
            System.out.println("a reader still sees " + list(reader, "select id from job where state = 'new' order by id"));
            try { list(b, "select id from job where id = " + ja + " for update nowait"); }
            catch (SQLException e) { System.out.println("nowait on A's job: refused at once, SQL state " + e.getSQLState()); }
            up(a, "update job set state = 'done' where id = ?", ja); a.commit();
            b.rollback();                                                                         // worker B "crashes"
            System.out.println("A done, B crashed, open jobs: " + list(reader, "select id from job where state = 'new' order by id"));

            up(reader, "create table seen(message_id varchar(20) primary key)");
            System.out.println("on conflict do nothing: " + up(reader, "insert into seen values (?) on conflict do nothing", "m1")
                    + ", then " + up(reader, "insert into seen values (?) on conflict do nothing", "m1") + " (already processed)");

            up(reader, "create sequence order_seq start with 1 increment by 50");
            List<Long> ids = new ArrayList<>();
            int questions = 0; long base = 0;
            for (int i = 0; i < 120; i++) {
                if (i % 50 == 0) { base = ((Number) list(reader, "select nextval('order_seq')").getFirst()).longValue(); questions++; }
                ids.add(base + i % 50);
            }
            System.out.println("120 ids from " + ids.getFirst() + " to " + ids.getLast() + " with " + questions + " questions to the database");
        }
        try (Connection c = DriverManager.getConnection(my)) {
            up(c, "create table item(sku varchar(20) primary key, stock int not null)");
            String upsert = "insert into item values (?, ?) on duplicate key update stock = stock + values(stock)";
            System.out.println("MySQL upsert, rows reported: " + up(c, upsert, "tea", 5) + ", then " + up(c, upsert, "tea", 3) + "; stock " + list(c, "select stock from item"));
        }
        try (Connection c = DriverManager.getConnection("jdbc:h2:mem:")) {                        // standard SQL: merge
            up(c, "create table item(sku varchar(20) primary key, stock int not null)");
            String merge = "merge into item t using (values (cast(? as varchar), cast(? as int))) s(sku, n) on t.sku = s.sku "
                    + "when matched then update set stock = t.stock + s.n when not matched then insert values (s.sku, s.n)";
            up(c, merge, "tea", 5); up(c, merge, "tea", 3);
            System.out.println("standard merge: stock " + list(c, "select stock from item"));
        }
    }
}
`, out: `worker A has job 1, worker B has job 2
a reader still sees [1, 2, 3, 4]
nowait on A's job: refused at once, SQL state HYT00
A done, B crashed, open jobs: [2, 3, 4]
on conflict do nothing: 1, then 0 (already processed)
120 ids from 1 to 120 with 3 questions to the database
MySQL upsert, rows reported: 1, then 2; stock [8]
standard merge: stock [8]` },
  codes: [{ title: 'JAVA', name: 'PgDriver.java', lib: 'pgjdbc 42.7', note: 'The real PostgreSQL driver without a server: what it reads from the URL, how JSONB is handed over, and what its error looks like.', src: `import java.sql.*;
import java.util.*;
import org.postgresql.util.*;

public class PgDriver {
    static PGobject jsonb(String json) throws SQLException {
        PGobject o = new PGobject();
        o.setType("jsonb");
        o.setValue(json);
        return o;                                                    // ps.setObject(1, jsonb(...)) needs no cast in the SQL
    }
    static String advice(SQLException e) {
        return switch (e.getSQLState()) {
            case "23505" -> "already exists";
            case "40001", "40P01" -> "repeat the whole transaction";
            case "25P02" -> "transaction broken: rollback or back to the savepoint";
            case "55P03" -> "lock not available (nowait, lock_timeout)";
            case "57014" -> "cancelled (statement_timeout)";
            default -> "look it up";
        };
    }

    public static void main(String[] args) throws Exception {
        String url = "jdbc:postgresql://db1:5433,db2/shop?ApplicationName=shop&reWriteBatchedInserts=true&socketTimeout=30&targetServerType=primary";
        Properties p = org.postgresql.Driver.parseURL(url, new Properties());
        for (String k : List.of("PGHOST", "PGPORT", "PGDBNAME", "ApplicationName", "reWriteBatchedInserts", "socketTimeout", "targetServerType"))
            System.out.println(k + " = " + p.getProperty(k));
        System.out.println("accepts MySQL URL: " + new org.postgresql.Driver().acceptsURL("jdbc:mysql://db/shop"));

        System.out.println("defaults: " + Arrays.stream(new org.postgresql.Driver().getPropertyInfo("jdbc:postgresql://db/shop", new Properties()))
                .filter(i -> Set.of("prepareThreshold", "defaultRowFetchSize", "connectTimeout", "socketTimeout", "reWriteBatchedInserts").contains(i.name))
                .collect(TreeMap::new, (m, i) -> m.put(i.name, i.value), TreeMap::putAll));

        PGobject o = jsonb("{\\"color\\":\\"red\\"}");
        System.out.println(o.getType() + " " + o.getValue() + ", equal: " + o.equals(jsonb("{\\"color\\":\\"red\\"}")));
        System.out.println(new PGInterval("1 day 02:30:00").getHours() + " h, " + new PGInterval("1 day 02:30:00").getDays() + " day");

        for (PSQLState s : List.of(PSQLState.UNIQUE_VIOLATION, PSQLState.SERIALIZATION_FAILURE, PSQLState.DEADLOCK_DETECTED, PSQLState.IN_FAILED_SQL_TRANSACTION))
            System.out.println(s.getState() + " " + s + ": " + advice(new PSQLException("simulated", s)));
    }
}
`, out: `PGHOST = db1,db2
PGPORT = 5433,5432
PGDBNAME = shop
ApplicationName = shop
reWriteBatchedInserts = true
socketTimeout = 30
targetServerType = primary
accepts MySQL URL: false
defaults: {connectTimeout=10, defaultRowFetchSize=0, prepareThreshold=5, reWriteBatchedInserts=false, socketTimeout=0}
jsonb {"color":"red"}, equal: true
2 h, 1 day
23505 UNIQUE_VIOLATION: already exists
40001 SERIALIZATION_FAILURE: repeat the whole transaction
40P01 DEADLOCK_DETECTED: repeat the whole transaction
25P02 IN_FAILED_SQL_TRANSACTION: transaction broken: rollback or back to the savepoint` },
  { title: 'JAVA', name: 'MvccDemo.java', note: 'MVCC built by hand: versions with xmin and xmax, a snapshot per transaction, a conflict like 40001, and VACUUM.', src: `import java.util.*;

public class MvccDemo {
    static class Version {
        final int value, xmin; int xmax = 0;                         // 0 = still valid
        Version(int value, int xmin) { this.value = value; this.xmin = xmin; }
        public String toString() { return value + "(" + xmin + "," + (xmax == 0 ? "-" : xmax) + ")"; }
    }
    static final List<Version> row = new ArrayList<>();              // all versions of ONE row
    static final Set<Integer> committed = new TreeSet<>();
    static final Map<Integer, Tx> open = new TreeMap<>();
    static int nextId = 1;

    static class Tx {
        final int id = nextId++;
        final Set<Integer> snapshot = new HashSet<>(committed);      // who was finished when I began?
        Tx() { open.put(id, this); }

        boolean sees(int tx) { return tx == id || snapshot.contains(tx); }
        Version visible() {
            for (Version v : row) if (sees(v.xmin) && !(v.xmax != 0 && sees(v.xmax))) return v;
            throw new IllegalStateException("no visible version");
        }
        int read() { return visible().value; }
        void write(int value) {
            Version v = visible();
            if (v.xmax != 0) throw new IllegalStateException("40001: changed by transaction " + v.xmax + " since my snapshot");
            v.xmax = id;                                             // the old version stays in the table
            row.add(new Version(value, id));
        }
        void commit() { committed.add(id); open.remove(id); }
        void rollback() {
            open.remove(id);
            row.removeIf(v -> v.xmin == id);                         // simplified: PostgreSQL leaves this to VACUUM
            for (Version v : row) if (v.xmax == id) v.xmax = 0;
        }
    }
    /** Removes versions whose replacement everyone who is still running can see. */
    static int vacuum() {
        int before = row.size();
        row.removeIf(v -> v.xmax != 0 && committed.contains(v.xmax) && open.values().stream().allMatch(t -> t.sees(v.xmax)));
        return before - row.size();
    }

    public static void main(String[] args) {
        Tx setup = new Tx(); row.add(new Version(5, setup.id)); setup.commit();

        Tx report = new Tx();                                        // a long-running reader
        for (int i = 0; i < 3; i++) { Tx t = new Tx(); t.write(t.read() - 1); t.commit(); }
        System.out.println("versions value(xmin,xmax): " + row);
        System.out.println("report still reads " + report.read() + ", a new transaction reads " + new Tx().read());
        open.keySet().removeIf(id -> id != report.id);

        System.out.println("vacuum while the report runs removes " + vacuum() + ": " + row);
        report.commit();
        System.out.println("vacuum afterwards removes " + vacuum() + ": " + row);

        Tx a = new Tx(), b = new Tx();                               // both read 2, both want to take one
        int va = a.read(), vb = b.read();
        a.write(va - 1); a.commit();
        try { b.write(vb - 1); }
        catch (IllegalStateException e) { b.rollback(); System.out.println("b: " + e.getMessage()); }
        Tx again = new Tx(); again.write(again.read() - 1); again.commit();
        System.out.println("b repeated from the beginning: " + new Tx().read());
    }
}
`, out: `versions value(xmin,xmax): [5(1,3), 4(3,4), 3(4,5), 2(5,-)]
report still reads 5, a new transaction reads 2
vacuum while the report runs removes 0: [5(1,3), 4(3,4), 3(4,5), 2(5,-)]
vacuum afterwards removes 3: [2(5,-)]
b: 40001: changed by transaction 7 since my snapshot
b repeated from the beginning: 0` }],
  quiz: [['Where does PostgreSQL keep the old version of a row after an `update`?', ['In the undo log', 'In the table itself, until `VACUUM`', 'It is overwritten immediately'], 1, 'InnoDB uses the undo log instead.'], ['How do ten workers fetch different jobs from one table?', ['`for update skip locked`', '`select max(id)`', 'Isolation level read uncommitted'], 0, 'Locked rows are passed over without waiting.'], ['A Flyway migration with three `alter table` breaks off at the second in MySQL. What is the state?', ['Everything has been rolled back', 'Nothing was executed', 'The first change remains'], 2, 'DDL commits implicitly in MySQL.']],
  cheat: ['MVCC: readers do not block writers. PostgreSQL: versions in the table + `VACUUM`; InnoDB: undo log.', 'Default level: read committed (PostgreSQL), repeatable read (MySQL).', 'Repeatable read: PostgreSQL reports 40001, MySQL permits lost updates.', '`for update` · `nowait` · `skip locked` (job queue).', '`set lock_timeout` before `alter table`.', 'Sequence with step 50; `auto_increment` prevents Hibernate batches; UUIDv7 instead of v4.', '`jsonb` + GIN, `@>`; in JDBC write the operator `?` as `??`.', 'Upsert: `on conflict (…) do update` / `on duplicate key update`.', 'DDL: transactional in PostgreSQL, implicit commit in MySQL.', '`timestamptz` → `OffsetDateTime`; `utf8mb4`; MySQL compares without case.'],
}),
'jooq-mybatis-jdbc-client': lesson({
  min: 26,
  learn: ['Place JdbcClient, Spring Data JDBC, MyBatis, jOOQ and JPA on a scale from SQL to objects', 'Write queries with `JdbcClient`', 'Build typed and dynamic SQL with jOOQ', 'Map SQL to interfaces with MyBatis, and avoid `${}`', 'Save aggregates with Spring Data JDBC', 'Choose a tool with reasons, and combine two of them'],
  met: ['You write', 'It does', 'Weakness'],
  boxes: [['sql', 'SQL', 'text', 'you or the library'], ['lib', 'Library', 'layers', 'binding, mapping'], ['jdbc', 'JDBC', 'server', 'the same for all'], ['obj', 'Objects', 'code', 'records, aggregates']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'FROM SQL TO OBJECTS', c: ['JDBC', 'JdbcClient', 'MyBatis', 'jOOQ', 'Spring Data JDBC', 'JPA'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Is there anything besides Hibernate?',
      p: ['In many projects the choice “JDBC by hand or JPA” is presented as if there were nothing in between. But there are at least four mature tools there, and each of them solves a different problem: **`JdbcClient`** saves you typing, **MyBatis** keeps SQL apart from Java, **jOOQ** makes SQL a typed Java language, and **Spring Data JDBC** stores objects without the magic of a session.',
        'The decisive question is: **who writes the SQL?** With the first three it is you; with Spring Data JDBC and JPA it is the library. Whoever writes himself has control over joins, window functions and locks; whoever lets it be written saves work with simple saving and loading. All of them use the same JDBC underneath, the same pool and the same transactions, so you can combine them.'],
      c: ['key', 'Ask first: do I want to write SQL, or do I want to store objects? The rest follows from that.'], on: ['sql', 'lib', 'jdbc', 'obj'], f: [['sql', 'lib', 'good', 'query'], ['lib', 'jdbc', 'good', 'bind'], ['jdbc', 'obj', 'good', 'map']], note: 'SQL  ←  JdbcClient · MyBatis · jOOQ · Spring Data JDBC · JPA  →  objects', m: ['SQL … objects', 'binding, mapping', 'none is best for all'] },
    { tag: 'PROBLEM', n: 'The gap', h: 'What bothers us about pure JDBC, and what about JPA',
      p: ['Pure JDBC: twenty lines for one query, positions counted by hand, checked exceptions, forgotten `close()`. Errors in the SQL are found only at run time. JPA solves the typing but brings a world of its own: persistence context, dirty checking, lazy loading, N+1 queries, `LazyInitializationException`. For reports with five joins and window functions you write native SQL in the end anyway.',
        'So the tools in between each remove **one** of these nuisances. It is worthwhile to be able to say which one: that is exactly what the interview question “why jOOQ and not Hibernate?” is about. “Because it is faster” is a weak answer; “because our queries are complicated, and we want the compiler to check them” is a strong one.'],
      table: [['Nuisance', 'Solved by'], ['typing, closing, exceptions', '`JdbcClient`'], ['long SQL within Java', 'MyBatis (XML), text blocks'], ['typing errors in SQL', 'jOOQ (compiler)'], ['dynamic conditions', 'jOOQ, MyBatis `<if>`'], ['saving an object with its parts', 'Spring Data JDBC, JPA']],
      c: ['tip', 'Do not choose by fame but by nuisance: which one hurts most in your project?'], bad: ['jdbc'], on: ['sql', 'obj'], dim: ['lib'], note: '20 lines of JDBC   vs.   LazyInitializationException', m: ['everything', 'nothing', 'effort or magic'] },
    { tag: 'CONCEPT', n: 'JdbcClient', h: '`JdbcClient`: SQL with a fluent API',
      p: ['Since Spring 6.1: `jdbc.sql("select id, name from customer where city = :city").param("city", c).query(Customer.class).list()`. Named or positional parameters; mapping to a record by column names (`first_name` → `firstName`), or with your own `RowMapper`. At the end `.list()`, `.single()` (exactly one, otherwise an exception), `.optional()`, `.stream()` (close it!). For writing `.update()`, also with a `KeyHolder`.',
        'It is the successor of `JdbcTemplate` for everyday use; both use the same engine and the same exceptions: `DuplicateKeyException` instead of `23505`. Named parameters accept a **list** for `IN (:ids)`; an empty list, however, gives invalid SQL. For batches go on using `JdbcTemplate.batchUpdate`. It joins in with `@Transactional`, because it gets the connection from the same place.'],
      c: ['key', 'You know SQL and use Spring? Then `JdbcClient` is the smallest step with the greatest effect.'], on: ['sql', 'lib', 'jdbc', 'obj'], o: { mem: { c: ['JDBC', 'JdbcClient', 'MyBatis', 'jOOQ', 'Spring Data JDBC', 'JPA'], hl: [1] } }, v: 'JdbcClient: Spring 6.1', note: 'Optional<Customer> c = jdbc.sql("… where id = ?").param(id).query(Customer.class).optional();', m: ['SQL as text', 'bind, map, close', 'errors at run time'] },
    { tag: 'CONCEPT', n: 'jOOQ: idea', h: 'jOOQ: SQL as a Java language',
      p: ['`ctx.select(CUSTOMER.NAME, count()).from(CUSTOMER).join(ORDERS).on(…).groupBy(CUSTOMER.NAME)`. The classes `CUSTOMER` and `ORDERS` are **generated** from your database schema by a build step. If a column is renamed, the code no longer compiles, and you find each affected place before deployment. Types are checked too: `CUSTOMER.ID.eq("x")` does not compile.',
        'jOOQ does not hide SQL but supports it completely: window functions, CTEs, `merge`, `returning`, JSON, arrays. It translates between dialects: the same Java code gives `on conflict` for PostgreSQL and `on duplicate key` for MySQL. Without the generator it works too, with `field(name("city"), String.class)`, as in the code tab; then you lose the checking against the schema.'],
      c: ['key', 'The compiler knows your schema: rename a column, and each wrong query turns red.'], on: ['sql', 'lib'], f: [['sql', 'lib', 'good', 'generated classes']], o: { mem: { c: ['JDBC', 'JdbcClient', 'MyBatis', 'jOOQ', 'Spring Data JDBC', 'JPA'], hl: [3] } }, note: 'schema → Flyway → generator → Customer.java, Orders.java → compiler checks each query', m: ['SQL in Java', 'types, dialects', 'build step, licence'] },
    { tag: 'SOLUTION', n: 'jOOQ: dynamic', h: 'Dynamic queries without joining strings',
      p: ['A search form with eight optional fields: with strings you count `and`s and question marks. In jOOQ, a condition is an **object**: `Condition c = noCondition(); if (city != null) c = c.and(CITY.eq(city));`. The values are automatically bound, never built in; so injection is practically impossible. Sorting goes through a map of `SortField`s. JPA’s Criteria API can do the same, but is much harder to read.',
        'The second highlight is **`multiset`**: nested collections in *one* query. `select(CUSTOMER.NAME, multiset(select(ORDERS.ID).from(ORDERS).where(…)))` delivers each customer with the list of their orders, without N+1 and without duplicates from a join; jOOQ uses JSON aggregation of the database for it. With `Records.mapping(Customer::new)` you get your records, checked by the compiler.'],
      c: ['tip', 'Conditions as objects: collect, combine, bind. No more counting of `and` and `?`.'], on: ['sql', 'lib', 'obj'], note: 'Condition c = trueCondition();  if (min != null) c = c.and(PRICE.ge(min));', m: ['conditions', 'binding', 'DSL has to be learnt'] },
    { tag: 'CONCEPT', n: 'MyBatis', h: 'MyBatis: SQL behind an interface',
      p: ['You write an interface `CustomerMapper` with methods, and for each method the SQL, in an annotation (`@Select`) or in an XML file. MyBatis generates the implementation as a proxy: bind the parameters from `#{name}`, execute, map the columns to records or classes. Teams with database specialists like it, since the SQL is in files of its own and can be tested directly.',
        'Dynamic SQL is written with tags: `<if test="city != null">`, `<where>` (sets `where` and removes the first superfluous `and`), `<foreach>` for `IN` lists, `<set>` for partial updates. `<resultMap>` assembles nested objects from a join. Widely used in Asia and in banks; whoever applies there should be able to read it. Typing errors in the XML show only at run time or on starting.'],
      c: ['key', 'MyBatis maps **SQL to methods**, not tables to classes. It is no ORM.'], on: ['sql', 'lib', 'obj'], f: [['lib', 'obj', 'good', 'proxy']], o: { mem: { c: ['JDBC', 'JdbcClient', 'MyBatis', 'jOOQ', 'Spring Data JDBC', 'JPA'], hl: [2] } }, note: '@Select("select * from customer where city = #{city}")  List<Customer> byCity(String city);', m: ['SQL in XML', 'proxy + mapping', 'no compiler checks'] },
    { tag: 'PROBLEM', n: '#{} and ${}', h: 'The two brackets of MyBatis',
      p: ['`#{name}` becomes a `?` and is bound: safe. **`${name}`** is inserted into the SQL **as text**: SQL injection if the value comes from outside. It exists for table and column names, for example `order by ${column}`. It is the most frequent security gap in MyBatis projects, and it looks as harmless as a typing error. The code tab shows how one input returns all rows.',
        'So search for `${` in every review of a MyBatis project. If you need it for sorting: an allow-list in Java or an `enum`, or `<choose>` with fixed branches in the XML. Similar holes exist in the other tools too: `DSL.field(userInput)` or `condition(string)` in jOOQ, concatenated text in `JdbcClient.sql(…)`, and `@Query` with SpEL. No tool protects someone who joins strings.'],
      c: ['warn', '`#{}` binds, `${}` pastes. One character makes the difference between safe and open.'], bad: ['sql'], on: ['lib'], f: [['sql', 'lib', 'bad', '${} = text']], note: 'where name = #{n}  →  where name = ?          where name = \'${n}\'  →  where name = \'\' or 1=1 --\'', m: ['#{…}', 'binds', '${…} pastes'] },
    { tag: 'CONCEPT', n: 'Spring Data JDBC', h: 'Spring Data JDBC: aggregates without a session',
      p: ['Looks like Spring Data JPA (`interface Orders extends CrudRepository<Order, Long>`) but is radically simpler: **no** persistence context, no lazy loading, no dirty checking, no proxies. `findById` loads the whole aggregate, an order *with* its lines. Nothing is stored unless you call `save`. The objects may be immutable records; `save` returns the new one with its id.',
        'The idea comes from domain-driven design: an **aggregate** is saved and loaded as a whole. `save(order)` updates the row and **deletes and re-inserts all lines**. That is simple and correct, but expensive with thousands of lines; then the aggregate is cut too large. References to *other* aggregates are only their id (`AggregateReference<Customer, Long>` or a simple `long`), so you never load half the database by accident.'],
      c: ['key', 'What you see is what happens: load everything, change, `save`. No magic, but children are replaced as a whole.'], on: ['lib', 'jdbc', 'obj'], f: [['obj', 'lib', 'good', 'save(order)']], o: { mem: { c: ['JDBC', 'JdbcClient', 'MyBatis', 'jOOQ', 'Spring Data JDBC', 'JPA'], hl: [4] } }, note: 'save(order)  →  update orders …;  delete from line where …;  insert into line … (each)', m: ['classes', 'SQL for save/load', 'children replaced'] },
    { tag: 'THEORY', n: 'New or old?', h: '`insert` or `update`? How does it know?',
      p: ['`save` must decide whether the object is new. Spring Data JDBC looks at the `@Id`: `null` (or 0 for a primitive) means **new** → `insert`, otherwise `update`. If you assign the id yourself, for example a UUID or a country code, `save` produces an `update` that finds no row, and an exception. Remedies: a `@Version` field (null/0 = new), `Persistable.isNew()`, or `JdbcAggregateTemplate.insert(…)`.',
        '`@Version` gives you optimistic locking at the same time: `update … where id = ? and version = ?`, and with 0 rows an `OptimisticLockingFailureException`. This is a good addition here, because a second `save` with old data would otherwise overwrite the whole aggregate. For all changes that concern only one column, write a `@Modifying @Query("update …")` instead of loading and saving everything.'],
      c: ['warn', 'Id assigned by yourself and no `@Version`: `save` tries an `update` and fails.'], on: ['lib', 'obj'], bad: ['jdbc'], note: 'record Order(@Id Long id, @Version int version, String customer, List<Line> lines) {}', m: ['@Id, @Version', 'insert / update', 'ids of your own'] },
    { tag: 'CONCEPT', n: 'Comparison', h: 'The five side by side',
      p: ['The table is worth learning by heart. Read it by columns: where is the SQL, who checks it, what happens with changed objects, and what are the costs? In terms of speed they differ little; the database and the number of queries decide. The most expensive error, N+1, you can commit with **any** tool, if you call a method that runs a query in a loop.'],
      table: [['', '`JdbcClient`', 'MyBatis', 'jOOQ', 'Spring Data JDBC', 'JPA / Hibernate'], ['SQL', 'you, text', 'you, XML or annotation', 'you, Java DSL', 'generated', 'generated'], ['Checked by the compiler', 'no', 'no', '**yes**', 'names of the methods at startup', 'partly'], ['Saving changes', '`update` by hand', '`update` by hand', '`update` or record `store()`', '`save`', 'automatically (dirty checking)'], ['Lazy loading', 'no', 'optional', 'no', 'no', 'yes'], ['Learning effort', 'tiny', 'small', 'medium', 'small', 'large'], ['Licence', 'free', 'free', 'free for open-source databases, paid for Oracle, SQL Server …', 'free', 'free']],
      c: ['key', 'Reports and complicated SQL: jOOQ. Small services: `JdbcClient` or Spring Data JDBC. Rich domain model: JPA.'], on: ['sql', 'lib', 'jdbc', 'obj'], o: { mem: { c: ['JDBC', 'JdbcClient', 'MyBatis', 'jOOQ', 'Spring Data JDBC', 'JPA'], hl: [0, 1, 2, 3, 4, 5] } }, note: 'N+1 = a query inside a loop. No tool prevents that.', m: ['see table', 'see table', 'see table'] },
    { tag: 'SOLUTION', n: 'Combining', h: 'Two tools in one project',
      p: ['A proven division follows CQRS on a small scale: **write** with JPA or Spring Data JDBC (rules, aggregates, versions), **read** lists and reports with jOOQ or `JdbcClient` directly into records. All use the same `DataSource` and the same Spring transaction. No one has to press a report with window functions through JPQL.',
        'One trap: within a transaction JPA holds changes back until the flush. If `JdbcClient` then queries the same table, it does not see them. So call `flush()` beforehand, or keep reading and writing apart. The reverse case: an `update` through SQL does not reach the entities already loaded; `clear()` helps. With Spring Data JDBC this problem does not exist, as it executes everything at once.'],
      c: ['warn', 'JPA + SQL in the same transaction: `flush()` before reading, `clear()` after writing.'], on: ['lib', 'jdbc'], bad: ['obj'], f: [['obj', 'lib', 'bad', 'not flushed yet']], note: 'entityManager.flush();  jdbc.sql("select sum(total) from orders").query(Long.class).single();', m: ['writes: ORM', 'reads: SQL', 'forgotten flush'] },
    { tag: 'CONCEPT', n: 'Testing', h: 'Testing SQL, whichever tool you use',
      p: ['Hand-written SQL needs tests against the **real** database, since neither the compiler (apart from jOOQ) nor a mock notices a wrong join. Spring Boot has slices for it: `@JdbcTest`, `@DataJdbcTest`, `@JooqTest`, `@MybatisTest` (from the MyBatis starter), each with a rollback after the test, together with Testcontainers and `@ServiceConnection`.',
        'Test behaviour, not text: insert three rows, call the method, compare the result. Test the edges: empty list, `NULL`, duplicates, sorting. Comparing generated SQL strings makes sense only for a dynamic query builder. And count the queries in one test for each important page; a `DataSource` proxy that counts statements finds N+1 before the customer does.'],
      c: ['tip', 'One test per query against the real database. Mocking a repository proves nothing about its SQL.'], on: ['sql', 'lib', 'jdbc'], note: '@DataJdbcTest  @Testcontainers  class OrdersTest { @Container @ServiceConnection static PostgreSQLContainer db = … }', m: ['test slices', 'rollback', 'mocked repository'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Typical questions',
      p: ['“Hibernate or jOOQ?” is a question about judgement. Ask back: what do the queries look like, how many are writing, who maintains it? Then name one case for each. Weak: “Hibernate is slow.” Strong: “For an admin application with many forms I take JPA, for a billing report jOOQ, and in one service both.”',
        'For Spring projects also: `JdbcTemplate` or `JdbcClient`? Spring Data JDBC or JPA? What does `save` do with children? And for MyBatis always: `#{}` or `${}`?'],
      table: [['Question', 'Short answer'], ['`#{}` or `${}`?', 'bound or inserted as text'], ['Spring Data JDBC versus JPA?', 'no session, no lazy loading, children replaced'], ['Advantage of jOOQ?', 'compiler checks SQL against the schema'], ['Is MyBatis an ORM?', 'no, an SQL mapper'], ['Mixing JPA with `JdbcClient`?', 'yes, but `flush()` first'], ['`single()` or `optional()`?', 'exactly one, or at most one']],
      c: ['tip', 'Answer with a use case for each tool, not with a favourite.'], on: ['sql', 'lib', 'jdbc', 'obj'], note: '“It depends on who should write the SQL, and I can say when …”', m: ['-', '-', '“X is always better”'] },
    { tag: 'RECAP', n: 'Rules', h: 'The rules of this lesson',
      p: ['Four code tabs with the same small world of customers and orders: `JdbcClient` and Spring Data JDBC, jOOQ with dynamic conditions, two dialects and `multiset`, MyBatis with dynamic SQL and the injection through `${}`. The last one runs in the browser: a small typed query builder that shows how jOOQ separates text and values.',
        'This completes the module on databases from Java: you know the path from the connection through transactions, pool and dialect to the library. In the next module Hibernate takes over the SQL, and you will know precisely what it does underneath.'],
      table: [['Rule', 'Reason'], ['Decide who writes the SQL', 'determines the tool'], ['No query in a loop', 'N+1 exists everywhere'], ['Bind values in every tool', '`${}` and text joining are open'], ['Cut aggregates small', '`save` replaces the children'], ['Write with objects, read with SQL', 'each does what it does well'], ['Test against the real database', 'SQL is code']],
      c: ['key', 'SQL is not a failure of the ORM. Use it where it is the clearest language.'], on: ['sql', 'lib', 'jdbc', 'obj'], note: 'JdbcClient · jOOQ · MyBatis · Spring Data JDBC · JPA', m: ['consciously', 'little', 'none by faith'] },
  ],
  code: { title: 'JAVA', name: 'JdbcClientAndAggregates.java', lib: 'Spring Data JDBC 4.2 (H2)', note: 'First JdbcClient with records, then a repository that saves an order with its lines. The SQL of the repository is printed.', src: `package shop;

import java.lang.reflect.Proxy;
import java.sql.Connection;
import java.util.*;
import javax.sql.DataSource;
import org.springframework.context.annotation.*;
import org.springframework.dao.*;
import org.springframework.data.annotation.*;
import org.springframework.data.jdbc.repository.config.*;
import org.springframework.data.relational.core.mapping.Table;
import org.springframework.data.repository.ListCrudRepository;
import org.springframework.jdbc.core.namedparam.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.*;
import org.springframework.transaction.PlatformTransactionManager;

record Customer(long id, String firstName, String city) {}

record Line(String item, int qty) {}
@Table("ORDERS")                                                     // quoted, so spelt as H2 stores it
record Order(@Id Long id, @Version int version, long customerId, List<Line> line) {
    Order plus(Line l) { List<Line> all = new ArrayList<>(line); all.add(l); return new Order(id, version, customerId, all); }
}
interface Orders extends ListCrudRepository<Order, Long> {
    List<Order> findByCustomerId(long customerId);                   // query from the name of the method
}

@Configuration @EnableJdbcRepositories
class Config extends AbstractJdbcConfiguration {
    static boolean log;
    /** Prints each SQL statement that is prepared. */
    static DataSource logging(DataSource target) {
        return new DelegatingDataSource(target) {
            @Override public Connection getConnection() throws java.sql.SQLException {
                Connection c = super.getConnection();
                return (Connection) Proxy.newProxyInstance(Config.class.getClassLoader(), new Class<?>[]{Connection.class}, (p, m, a) -> {
                    if (log && m.getName().equals("prepareStatement")) System.out.println("    SQL " + ((String) a[0]).replace("\\"", ""));
                    try { return m.invoke(c, a); } catch (java.lang.reflect.InvocationTargetException e) { throw e.getCause(); }
                });
            }
        };
    }
    @Bean DataSource dataSource() { return logging(new DriverManagerDataSource("jdbc:h2:mem:shop;DB_CLOSE_DELAY=-1")); }
    @Bean NamedParameterJdbcOperations jdbcOperations(DataSource ds) { return new NamedParameterJdbcTemplate(ds); }
    @Bean PlatformTransactionManager transactionManager(DataSource ds) { return new DataSourceTransactionManager(ds); }
}

public class JdbcClientAndAggregates {
    public static void main(String[] args) {
        try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
            JdbcClient jdbc = JdbcClient.create(ctx.getBean(DataSource.class));
            jdbc.sql("create table customer(id bigint primary key, first_name varchar(30), city varchar(30))").update();
            jdbc.sql("create table orders(id bigint generated by default as identity primary key, version int not null, customer_id bigint not null)").update();
            jdbc.sql("create table line(orders bigint not null references orders, orders_key int not null, item varchar(30), qty int)").update();
            for (Customer c : List.of(new Customer(1, "Ana", "Berlin"), new Customer(2, "Ben", "Rome"), new Customer(3, "Cleo", "Berlin")))
                jdbc.sql("insert into customer values (:id, :firstName, :city)").paramSource(c).update();          // parameters from the record

            System.out.println(jdbc.sql("select * from customer where city = :city order by id").param("city", "Berlin").query(Customer.class).list());
            System.out.println(jdbc.sql("select first_name from customer where id in (:ids) order by id").param("ids", List.of(2, 3)).query(String.class).list());
            System.out.println(jdbc.sql("select * from customer where id = ?").param(99).query(Customer.class).optional());
            try { jdbc.sql("select * from customer").query(Customer.class).single(); }
            catch (IncorrectResultSizeDataAccessException e) { System.out.println("single(): " + e.getActualSize() + " rows instead of 1"); }
            try { jdbc.sql("insert into customer values (1, 'x', 'y')").update(); }
            catch (DuplicateKeyException e) { System.out.println("translated: " + e.getClass().getSimpleName()); }

            Orders orders = ctx.getBean(Orders.class);
            Config.log = true;
            System.out.println("save a new order with two lines");
            Order o = orders.save(new Order(null, 0, 1, List.of(new Line("tea", 2), new Line("cake", 1))));
            System.out.println("  -> " + o);
            System.out.println("one more line");
            Order changed = orders.save(o.plus(new Line("milk", 1)));
            Config.log = false;
            System.out.println("  -> version " + changed.version() + ", " + orders.findByCustomerId(1).getFirst().line().size() + " lines loaded");
            try { orders.save(o); }                                                                                 // still version 1
            catch (OptimisticLockingFailureException e) { System.out.println("saving the old state: " + e.getClass().getSimpleName()); }
        }
    }
}
`, out: `[Customer[id=1, firstName=Ana, city=Berlin], Customer[id=3, firstName=Cleo, city=Berlin]]
[Ben, Cleo]
Optional.empty
single(): 3 rows instead of 1
translated: DuplicateKeyException
save a new order with two lines
    SQL INSERT INTO ORDERS (CUSTOMER_ID, VERSION) VALUES (?, ?)
    SQL INSERT INTO LINE (ORDERS, ORDERS_KEY, ITEM, QTY) VALUES (?, ?, ?, ?)
  -> Order[id=1, version=1, customerId=1, line=[Line[item=tea, qty=2], Line[item=cake, qty=1]]]
one more line
    SQL UPDATE ORDERS SET VERSION = ?, CUSTOMER_ID = ? WHERE ORDERS.ID = ? AND ORDERS.VERSION = ?
    SQL DELETE FROM LINE WHERE LINE.ORDERS = ?
    SQL INSERT INTO LINE (ORDERS, ORDERS_KEY, ITEM, QTY) VALUES (?, ?, ?, ?)
  -> version 2, 3 lines loaded
saving the old state: OptimisticLockingFailureException` },
  codes: [{ title: 'JAVA', name: 'JooqDemo.java', lib: 'jOOQ 3.21 (H2 database)', note: 'jOOQ without the generator: dynamic conditions, one query in three dialects, a window function, and nested lists in one query with multiset.', src: `import java.sql.*;
import java.util.*;
import org.jooq.*;
import org.jooq.Record;
import org.jooq.conf.*;
import org.jooq.impl.DSL;
import static org.jooq.impl.DSL.*;

public class JooqDemo {
    // The generator would write these constants for you, from the real schema
    static final Table<Record> CUSTOMER = table(name("customer")), ORDERS = table(name("orders"));
    static final Field<Integer> C_ID = field(name("customer", "id"), Integer.class), O_ID = field(name("orders", "id"), Integer.class),
            O_CUSTOMER = field(name("orders", "customer_id"), Integer.class), O_TOTAL = field(name("orders", "total"), Integer.class);
    static final Field<String> C_NAME = field(name("customer", "name"), String.class), C_CITY = field(name("customer", "city"), String.class);

    record Placed(int id, int total) {}
    record WithOrders(String name, List<Placed> orders) {}

    static Condition search(String city, Integer minTotal, List<Integer> ids) {
        Condition c = noCondition();
        if (city != null) c = c.and(C_CITY.eq(city));
        if (minTotal != null) c = c.and(O_TOTAL.ge(minTotal));
        if (ids != null) c = c.and(C_ID.in(ids));                    // also correct for an empty list
        return c;
    }

    public static void main(String[] args) throws SQLException {
        System.setProperty("org.jooq.no-logo", "true"); System.setProperty("org.jooq.no-tips", "true");
        Settings plain = new Settings().withRenderQuotedNames(RenderQuotedNames.NEVER);
        try (Connection con = DriverManager.getConnection("jdbc:h2:mem:")) {
            DSLContext ctx = DSL.using(con, SQLDialect.H2, plain);
            ctx.execute("create table customer(id int primary key, name varchar(20), city varchar(20))");
            ctx.execute("create table orders(id int primary key, customer_id int, total int)");
            ctx.insertInto(CUSTOMER, C_ID, C_NAME, C_CITY).values(1, "Ana", "Berlin").values(2, "Ben", "Rome").values(3, "Cleo", "Berlin").execute();
            ctx.insertInto(ORDERS, O_ID, O_CUSTOMER, O_TOTAL).values(10, 1, 50).values(11, 1, 20).values(12, 2, 70).execute();

            for (Condition c : List.of(search("Berlin", null, null), search("Berlin", 30, null), search(null, null, List.of()), search("x' or '1'='1", null, null))) {
                var q = ctx.selectDistinct(C_NAME).from(CUSTOMER).leftJoin(ORDERS).on(O_CUSTOMER.eq(C_ID)).where(c).orderBy(C_NAME);
                String sql = q.getSQL();
                System.out.println((sql.contains(" where ") ? sql.substring(sql.indexOf("where"), sql.indexOf(" order by")) : "-") + "  " + q.getBindValues() + " -> " + q.fetch(C_NAME));
            }

            for (SQLDialect d : List.of(SQLDialect.POSTGRES, SQLDialect.MYSQL, SQLDialect.H2))
                System.out.println(d + ": " + DSL.using(d, plain).insertInto(CUSTOMER, C_ID, C_NAME).values(1, "Ana")
                        .onConflict(C_ID).doUpdate().set(C_NAME, "Ana").getSQL().replaceAll("\\\\s+", " "));

            var rank = rowNumber().over(partitionBy(O_CUSTOMER).orderBy(O_TOTAL.desc())).as("rn");
            var ranked = select(O_ID, O_CUSTOMER, O_TOTAL, rank).from(ORDERS).asTable("r");
            System.out.println("largest order of each customer: " + ctx.select(ranked.field("id")).from(ranked).where(ranked.field("rn", Integer.class).eq(1)).orderBy(1).fetch(0));

            List<WithOrders> nested = ctx.select(C_NAME, multiset(select(O_ID, O_TOTAL).from(ORDERS).where(O_CUSTOMER.eq(C_ID)).orderBy(O_ID))
                            .convertFrom(r -> r.map(Records.mapping(Placed::new))))
                    .from(CUSTOMER).orderBy(C_ID).fetch(Records.mapping(WithOrders::new));
            nested.forEach(System.out::println);
        }
    }
}
`, out: `where customer.city = cast(? as varchar)  [Berlin] -> [Ana, Cleo]
where (customer.city = cast(? as varchar) and orders.total >= cast(? as int))  [Berlin, 30] -> [Ana]
where false  [] -> []
where customer.city = cast(? as varchar)  [x' or '1'='1] -> []
POSTGRES: insert into customer (id, name) values (?, ?) on conflict (id) do update set name = ?
MYSQL: insert into customer (id, name) values (?, ?) as excluded on duplicate key update customer.name = ?
H2: merge into customer using (select cast(? as int) id, cast(? as varchar) name) t on customer.id = t.id when matched then update set customer.name = ? when not matched then insert (id, name) values (t.id, t.name)
largest order of each customer: [10, 12]
WithOrders[name=Ana, orders=[Placed[id=10, total=50], Placed[id=11, total=20]]]
WithOrders[name=Ben, orders=[Placed[id=12, total=70]]]
WithOrders[name=Cleo, orders=[]]` },
  { title: 'JAVA', name: 'MyBatisDemo.java', lib: 'MyBatis 3.6 (H2 database)', note: 'An interface with SQL and no implementation, dynamic SQL with tags, and the difference between the two kinds of brackets.', src: `import java.sql.*;
import java.util.*;
import org.apache.ibatis.annotations.*;
import org.apache.ibatis.mapping.Environment;
import org.apache.ibatis.session.*;
import org.apache.ibatis.transaction.jdbc.JdbcTransactionFactory;
import org.h2.jdbcx.JdbcDataSource;

public class MyBatisDemo {
    public record Customer(Integer id, String firstName, String city) {}
    public static class NewCustomer { public Integer id; public String firstName, city; NewCustomer(String n, String c) { firstName = n; city = c; } }

    public interface CustomerMapper {
        @Insert("insert into customer(first_name, city) values (#{firstName}, #{city})")
        @Options(useGeneratedKeys = true, keyProperty = "id")
        int insert(NewCustomer c);

        @Select("select id, first_name, city from customer where id = #{id}")
        Customer byId(int id);

        @Select("""
            <script>
            select id, first_name, city from customer
            <where>
              <if test="city != null">and city = #{city}</if>
              <if test="ids != null and !ids.isEmpty()">and id in <foreach item="i" collection="ids" open="(" separator="," close=")">#{i}</foreach></if>
            </where>
            order by id
            </script>""")
        List<Customer> search(@Param("city") String city, @Param("ids") List<Integer> ids);

        @Select("select first_name from customer where first_name = #{name}")
        List<String> safe(@Param("name") String name);

        @Select("select first_name from customer where first_name = '\${name}'")          // pasted as text: never do this
        List<String> unsafe(@Param("name") String name);
    }

    public static void main(String[] args) throws SQLException {
        JdbcDataSource ds = new JdbcDataSource();
        ds.setURL("jdbc:h2:mem:mb;DB_CLOSE_DELAY=-1");
        try (Connection c = ds.getConnection(); Statement st = c.createStatement()) {
            st.execute("create table customer(id int generated always as identity primary key, first_name varchar(30), city varchar(30))");
        }
        Configuration cfg = new Configuration(new Environment("demo", new JdbcTransactionFactory(), ds));
        cfg.setMapUnderscoreToCamelCase(true);                                             // first_name -> firstName
        cfg.addMapper(CustomerMapper.class);
        SqlSessionFactory factory = new SqlSessionFactoryBuilder().build(cfg);

        try (SqlSession session = factory.openSession()) {                                 // auto-commit is off
            CustomerMapper m = session.getMapper(CustomerMapper.class);
            System.out.println("implementation is a proxy: " + java.lang.reflect.Proxy.isProxyClass(m.getClass()));
            for (String[] c : new String[][]{{"Ana", "Berlin"}, {"Ben", "Rome"}, {"Cleo", "Berlin"}}) {
                NewCustomer n = new NewCustomer(c[0], c[1]);
                m.insert(n);
                System.out.print(n.firstName + " got id " + n.id + "; ");
            }
            System.out.println();
            session.commit();                                                              // without it everything would be gone

            System.out.println(m.byId(2) + ", unknown: " + m.byId(99));
            for (Object[] p : new Object[][]{{null, null}, {"Berlin", null}, {"Berlin", List.of(1, 2)}}) {
                @SuppressWarnings("unchecked") List<Integer> ids = (List<Integer>) p[1];
                String sql = cfg.getMappedStatement(CustomerMapper.class.getName() + ".search")
                        .getBoundSql(new HashMap<>(Map.of()) {{ put("city", p[0]); put("ids", ids); }}).getSql().replaceAll("\\\\s+", " ");
                System.out.println(sql.substring(sql.indexOf("customer") + 8).strip() + " -> " + m.search((String) p[0], ids).stream().map(Customer::firstName).toList());
            }
            String attack = "x' or '1'='1";
            System.out.println("bound:  " + m.safe(attack));
            System.out.println("pasted: " + m.unsafe(attack));
        }
    }
}
`, out: `implementation is a proxy: true
Ana got id 1; Ben got id 2; Cleo got id 3; 
Customer[id=2, firstName=Ben, city=Rome], unknown: null
order by id -> [Ana, Ben, Cleo]
WHERE city = ? order by id -> [Ana, Cleo]
WHERE city = ? and id in ( ? , ? ) order by id -> [Ana]
bound:  []
pasted: [Ana, Ben, Cleo]` },
  { title: 'JAVA', name: 'MiniDsl.java', note: 'How jOOQ works in principle: typed columns, conditions as objects, SQL text and values collected separately. Without a database.', src: `import java.util.*;
import java.util.stream.*;

public class MiniDsl {
    /** A piece of SQL together with the values for its question marks. */
    record Cond(String sql, List<Object> binds) {
        static final Cond NONE = new Cond("", List.of());
        Cond and(Cond o) { return join(" and ", o); }
        Cond or(Cond o) { return join(" or ", o); }
        private Cond join(String op, Cond o) {
            if (sql.isEmpty()) return o;
            if (o.sql.isEmpty()) return this;
            return new Cond("(" + sql + op + o.sql + ")", Stream.concat(binds.stream(), o.binds.stream()).toList());
        }
    }
    record Col<T>(String name) {
        Cond eq(T v) { return v == null ? new Cond(name + " is null", List.of()) : new Cond(name + " = ?", List.of(v)); }
        Cond ge(T v) { return new Cond(name + " >= ?", List.of(v)); }
        Cond in(List<T> v) {
            return v.isEmpty() ? new Cond("1 = 0", List.of())        // nothing is in an empty list
                    : new Cond(name + " in (" + String.join(", ", Collections.nCopies(v.size(), "?")) + ")", List.copyOf(v));
        }
    }
    record Query(String table, List<Col<?>> cols, Cond where, Col<?> order, Integer limit) {
        static Query from(String table, Col<?>... cols) { return new Query(table, List.of(cols), Cond.NONE, null, null); }
        Query where(Cond c) { return new Query(table, cols, where.and(c), order, limit); }
        Query orderBy(Col<?> c) { return new Query(table, cols, where, c, limit); }
        Query limit(int n) { return new Query(table, cols, where, order, n); }
        String sql() {
            return "select " + cols.stream().map(Col::name).collect(Collectors.joining(", ")) + " from " + table
                    + (where.sql().isEmpty() ? "" : " where " + where.sql()) + (order == null ? "" : " order by " + order.name()) + (limit == null ? "" : " limit " + limit);
        }
        void show() { System.out.println(sql() + "   " + where.binds()); }
    }

    static final Col<Integer> ID = new Col<>("id"), PRICE = new Col<>("price");
    static final Col<String> NAME = new Col<>("name"), COLOR = new Col<>("color");

    static Query search(String color, Integer min, List<Integer> ids) {
        Cond c = Cond.NONE;
        if (color != null) c = c.and(COLOR.eq(color));
        if (min != null) c = c.and(PRICE.ge(min));
        if (ids != null) c = c.and(ID.in(ids));
        return Query.from("product", ID, NAME).where(c).orderBy(PRICE).limit(20);
    }

    public static void main(String[] args) {
        search(null, null, null).show();
        search("red", 100, null).show();
        search("red' or '1'='1", null, List.of(3, 5)).show();        // stays a value
        search(null, null, List.of()).show();
        Query.from("product", NAME).where(COLOR.eq("red").or(COLOR.eq(null))).where(PRICE.ge(5)).show();
        // PRICE.ge("cheap") does not compile: the column knows its type
    }
}
`, out: `select id, name from product order by price limit 20   []
select id, name from product where (color = ? and price >= ?) order by price limit 20   [red, 100]
select id, name from product where (color = ? and id in (?, ?)) order by price limit 20   [red' or '1'='1, 3, 5]
select id, name from product where 1 = 0 order by price limit 20   []
select name from product where ((color = ? or color is null) and price >= ?)   [red, 5]` }],
  quiz: [['What does `${name}` do in MyBatis?', ['It binds a parameter', 'It inserts the value into the SQL as text', 'It names a column alias'], 1, 'Therefore it is open to SQL injection; `#{name}` binds.'], ['What does Spring Data JDBC do with the lines of an order on `save(order)` for an existing order?', ['It compares and updates only changed ones', 'Nothing', 'It deletes them all and inserts them anew'], 2, 'The aggregate is stored as a whole.'], ['What is the main advantage of jOOQ with generated classes?', ['The compiler checks queries against the schema', 'No SQL knowledge is needed', 'It needs no database driver'], 0, 'A renamed column turns every affected query red.']],
  cheat: ['Who writes the SQL? You: `JdbcClient`, MyBatis, jOOQ. The library: Spring Data JDBC, JPA.', '`JdbcClient`: `.sql().param().query(Type.class).list() / single() / optional()`.', 'jOOQ: generated classes, conditions as objects, dialects, `multiset` for nested lists.', 'MyBatis: `#{}` binds, `${}` pastes; `<where>`, `<if>`, `<foreach>`.', 'Spring Data JDBC: no session, no lazy loading, `save` replaces the children.', 'Own id: `@Version`, `Persistable` or `insert`.', 'JPA + SQL in one transaction: `flush()` before, `clear()` after.', 'N+1 is a query in a loop, with every tool.', 'Test SQL against the real database.'],
}),
};
