export default {
'dp-enterprise': [
  ['m', 'What does a Repository offer to the domain?', ['A collection-like interface to aggregates, without SQL', 'A pool of connections', 'A list of controllers', 'The transaction log'], 0, 'The storage technology stays hidden behind the interface.'],
  ['m', 'Where does the **interface** of a repository belong?', ['In the web layer', 'In the domain', 'In the database driver', 'In the test sources'], 1, 'The implementation belongs to the infrastructure and depends on the domain.'],
  ['m', 'How do DAO and Repository differ in their original meaning?', ['A DAO is faster', 'A Repository knows only one row', 'A DAO thinks in tables, a Repository in aggregates', 'A DAO needs JPA'], 2, 'An Orders repository stores the order lines as well.'],
  ['m', 'What does a Unit of Work do?', ['It measures working time', 'It opens a thread per request', 'It maps URLs to methods', 'It collects changes and writes them in one transaction'], 3, 'New, changed and removed objects are written at commit.'],
  ['m', 'What is an Identity Map?', ['A map that guarantees one object per row within a unit of work', 'A table of users and passwords', 'A map from class to table', 'A cache shared by all servers'], 0, 'In JPA it is the first-level cache.'],
  ['m', 'Which JPA object plays the role of the Unit of Work?', ['`EntityManagerFactory`', '`EntityManager` with its persistence context', '`@Entity`', '`DataSource`'], 1, 'It watches managed entities and writes changes at the flush.'],
  ['m', 'What is dirty checking?', ['A validation of user input', 'A check of the file system', 'Comparing managed objects with their loaded snapshot', 'A lint rule'], 2, 'Only changed entities cause an UPDATE.'],
  ['m', 'Which layer marks the transaction boundary?', ['Controller', 'DTO', 'Repository', 'Service'], 3, 'A use case may use several repositories in one transaction.'],
  ['m', 'What is an anemic domain model?', ['Entities with only getters and setters, all rules in services', 'A database without indexes', 'A service without methods', 'A model with too many rules'], 0, 'Any code can then bring an object into an invalid state.'],
  ['m', 'What is the main purpose of a DTO today?', ['Saving memory', 'Decoupling the external contract from the entities', 'Replacing the database', 'Making classes thread-safe'], 1, 'A renamed column must not change the JSON.'],
  ['m', 'What is mass assignment?', ['Loading many rows', 'A batch insert', 'A client sets fields that were bound automatically although they were not meant to be set', 'Assigning one variable to many others'], 2, 'For example role=ADMIN in a registration request.'],
  ['m', 'When is the Specification pattern useful?', ['When there is exactly one query', 'When no database exists', 'For sorting', 'When many optional conditions have to be combined'], 3, 'n filters would otherwise need up to 2ⁿ methods.'],
  ['m', 'Which class is the Front Controller in Spring MVC?', ['`DispatcherServlet`', '`RestController`', '`HandlerInterceptor`', '`WebApplicationInitializer`'], 0, 'All requests go through it.'],
  ['m', 'What characterises Active Record?', ['The database is an event log', 'The object contains the methods to load and save itself', 'A separate mapper moves the data', 'Records are immutable'], 1, 'Short, but the class knows the database.'],
  ['m', 'Which of Fowler’s patterns does `@Version` implement?', ['Lazy Load', 'Identity Map', 'Optimistic Offline Lock', 'Data Mapper'], 2, 'A changed version means that somebody else was faster.'],
  ['m', 'A repository method calls `commit()`. What is the problem?', ['It is not allowed in Java', 'The index is lost', 'The connection becomes read-only', 'Several repository calls can no longer form one transaction'], 3, 'Only the service knows where the unit of work ends.'],
  ['m', 'A new object is registered in the unit of work and then removed before the commit. What is written?', ['Nothing', 'INSERT and DELETE', 'Only DELETE', 'Only INSERT'], 0, 'The database never knew the object.'],
  ['m', 'What is Transaction Script?', ['A stored procedure', 'A style in which one procedure handles a use case from request to database', 'A log of transactions', 'A test tool'], 1, 'Fine for simple logic; rules get duplicated when it grows.'],
  ['m', 'What does `interface Accounts extends Repository<Account, String>` (Spring Data) inherit?', ['About twenty CRUD methods', 'Only findAll', 'No methods at all, it is a marker', 'The EntityManager'], 2, 'You declare just the methods you want to offer.'],
  ['m', 'Which sign shows that a service is not independent of the web layer?', ['It has a constructor', 'It uses two repositories', 'It throws exceptions', 'It has an `HttpServletRequest` parameter'], 3, 'A batch job could not call it.'],
  ['o', `class Acc { int c; Acc(int c) { this.c = c; } }
public class Main {
    static final java.util.Map<String, Integer> rows = new java.util.HashMap<>(java.util.Map.of("A", 100));
    static final java.util.Map<String, Acc> identity = new java.util.HashMap<>();
    static Acc plain(String id) { return new Acc(rows.get(id)); }
    static Acc mapped(String id) { return identity.computeIfAbsent(id, k -> new Acc(rows.get(k))); }
    public static void main(String[] args) {
        plain("A").c -= 30; plain("A").c -= 20;
        int x = plain("A").c;
        mapped("A").c -= 30; mapped("A").c -= 20;
        System.out.println(x + " " + mapped("A").c);
    }
}`, ['50 50', '100 50', '100 100', '80 50'], 1, 'Without an identity map every call gives a new copy, and the changes are lost.'],
  ['o', `List<String> sql = new ArrayList<>();
Map<String, Integer> loaded = new TreeMap<>(Map.of("a", 1, "b", 2, "c", 3));
Map<String, Integer> now = new TreeMap<>(loaded);
now.put("a", 5); now.put("a", 1);
now.put("b", 7); now.put("b", 8);
now.forEach((k, v) -> { if (!v.equals(loaded.get(k))) sql.add(k + "=" + v); });
System.out.println(sql);`, ['[a=1, b=8]', '[a=5, a=1, b=7, b=8]', '[b=8]', '[b=7, b=8]'], 2, 'Snapshot comparison sees only the end result: a is as before, b gets one update.'],
  ['o', `Predicate<Integer> even = n -> n % 2 == 0, big = n -> n > 10;
System.out.println(IntStream.rangeClosed(8, 13).boxed().filter(even.and(big.negate()).or(n -> n == 13)).toList());`, ['[8, 10, 12, 13]', '[8, 10]', '[12, 13]', '[8, 10, 13]'], 3, '(even and not big) or 13.'],
  ['o', `record User(String name, String hash) {}
record UserView(String name) { static UserView of(User u) { return new UserView(u.name()); } }
public class Main {
    public static void main(String[] args) {
        User u = new User("ana", "$2a$10$x");
        System.out.println(UserView.of(u) + " " + u.toString().contains("$2a"));
    }
}`, ['UserView[name=ana] true', 'UserView[name=ana] false', 'User[name=ana] true', 'ana true'], 0, 'The DTO has no field for the hash; the entity would print it, even in logs.'],
  ['o', `class Account {
    private int cents = 100;
    void withdraw(int c) { if (c > cents) throw new IllegalStateException("limit"); cents -= c; }
    int cents() { return cents; }
}
public class Main {
    public static void main(String[] args) {
        Account a = new Account();
        int refused = 0;
        for (int c : new int[]{60, 60, 40, 1}) try { a.withdraw(c); } catch (IllegalStateException e) { refused++; }
        System.out.println(a.cents() + " " + refused);
    }
}`, ['-61 0', '0 2', '40 1', '0 1'], 1, '60 works, 60 is refused, 40 works, 1 is refused.'],
  ['o', `Map<String, Function<String, String>> routes = new LinkedHashMap<>();
routes.put("/items", p -> "list");
routes.put("/items/", p -> "item " + p.substring(7));
for (String path : List.of("/items", "/items/5", "/x")) {
    String r = routes.entrySet().stream()
        .filter(e -> e.getKey().endsWith("/") ? path.startsWith(e.getKey()) : path.equals(e.getKey()))
        .findFirst().map(e -> e.getValue().apply(path)).orElse("404");
    System.out.print(r + ";");
}
System.out.println();`, ['list;list;404;', 'item ;item 5;404;', 'list;item 5;404;', 'list;item 5;null;'], 2, 'An exact route, a prefix route, and a defined end.'],
  ['o', `class Uow {
    final java.util.Set<String> fresh = new java.util.TreeSet<>(), dirty = new java.util.TreeSet<>(), gone = new java.util.TreeSet<>();
    void add(String s) { fresh.add(s); }
    void change(String s) { if (!fresh.contains(s)) dirty.add(s); }
    void remove(String s) { if (fresh.remove(s)) return; dirty.remove(s); gone.add(s); }
}
public class Main {
    public static void main(String[] args) {
        Uow u = new Uow();
        u.add("n1"); u.change("n1"); u.add("n2"); u.remove("n2");
        u.change("o1"); u.change("o2"); u.remove("o2");
        System.out.println(u.fresh + " " + u.dirty + " " + u.gone);
    }
}`, ['[n1, n2] [o1, o2] [n2, o2]', '[n1] [n1, o1] [n2, o2]', '[n1] [o1, o2] [o2]', '[n1] [o1] [o2]'], 3, 'New and changed stays new; new and removed disappears; changed and removed is only removed.'],
  ['o', `import java.util.*;
interface Repo { Optional<String> byId(int id); }
class Memory implements Repo {
    private final Map<Integer, String> m = new HashMap<>(Map.of(1, "pen"));
    public Optional<String> byId(int id) { return Optional.ofNullable(m.get(id)); }
}
public class Main {
    static String label(Repo r, int id) { return r.byId(id).map(String::toUpperCase).orElse("missing " + id); }
    public static void main(String[] args) {
        System.out.println(label(new Memory(), 1) + ", " + label(new Memory(), 2) + ", " + label(id -> Optional.of("x" + id), 3));
    }
}`, ['PEN, missing 2, X3', 'pen, missing 2, x3', 'PEN, null, X3', 'PEN, missing 2, missing 3'], 0, 'A repository with one method can even be faked by a lambda.'],
  ['o', `record Money(int cents) {
    Money { if (cents < 0) throw new IllegalArgumentException("negative"); }
    Money plus(Money o) { return new Money(cents + o.cents); }
}
public class Main {
    public static void main(String[] args) {
        Money a = new Money(5);
        a.plus(new Money(7));
        System.out.print(a.cents() + " " + a.equals(new Money(5)) + " ");
        try { new Money(-1); } catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }
    }
}`, ['12 false negative', '5 true negative', '5 false negative', '12 true negative'], 1, 'A value object is immutable, compared by value and never invalid.'],
  ['o', `import java.util.*;
import java.util.function.*;
class Lazy<T> {
    private Supplier<T> loader; private T value;
    Lazy(Supplier<T> l) { loader = l; }
    T get() { if (loader != null) { value = loader.get(); loader = null; } return value; }
}
public class Main {
    static int loads;
    public static void main(String[] args) {
        Lazy<List<Integer>> lines = new Lazy<>(() -> { loads++; return List.of(1, 2); });
        System.out.print(loads + " ");
        int n = lines.get().size() + lines.get().size();
        System.out.println(n + " " + loads);
    }
}`, ['1 4 1', '0 4 2', '0 4 1', '0 2 1'], 2, 'Lazy Load: nothing at creation, one load at the first access.'],
  ['o', `class Row { int version = 1; String text = "a"; }
public class Main {
    static final Row db = new Row();
    static int update(String text, int expected) {
        if (db.version != expected) return 0;
        db.text = text; db.version++;
        return 1;
    }
    public static void main(String[] args) {
        int v1 = db.version, v2 = db.version;
        System.out.println(update("x", v1) + " " + update("y", v2) + " " + db.text + db.version);
    }
}`, ['1 1 y3', '1 0 a1', '0 1 y2', '1 0 x2'], 3, 'Optimistic Offline Lock: the second writer still has version 1 and changes no row.'],
  ['o', `List<String> tx = new ArrayList<>();
Consumer<Runnable> transactional = work -> {
    tx.add("begin");
    try { work.run(); tx.add("commit"); } catch (RuntimeException e) { tx.add("rollback"); }
};
transactional.accept(() -> { tx.add("save A"); tx.add("save B"); });
transactional.accept(() -> { tx.add("save C"); throw new IllegalStateException(); });
System.out.println(tx.size() + " " + tx.get(3) + " " + tx.get(6));`, ['7 commit rollback', '8 commit rollback', '7 save B rollback', '6 commit rollback'], 0, 'begin, save A, save B, commit, begin, save C, rollback.'],
  ['t', 'What is the Repository pattern, and how does it differ from a DAO?', 'A repository gives the domain the impression that all aggregates of a type are in a collection in memory. Its interface uses domain terms, for example byId, add or overdrawnSince, and belongs to the domain. The implementation with JPA or JDBC lies outside and can be replaced, in tests by a class with a HashMap.\nA DAO comes from data access: it wraps a table with insert, update, delete and select. A repository exists per aggregate root and stores its parts too, so there is an Orders repository but none for order lines. In everyday language, and in Spring Data, both words are often used for the same thing.'],
  ['t', 'Explain Unit of Work and where you meet it in Java.', 'A unit of work remembers all objects that a use case has loaded, created, changed or removed. At the end it writes the necessary statements in the right order within one transaction. The business code only works with objects and does not care about the number of statements. An identity map belongs to it, so that each row is represented by one object.\nIn JPA the EntityManager with its persistence context does this. Loaded entities get a snapshot, at flush time Hibernate compares and creates UPDATE statements. That is why no save call is needed for a managed entity, and why changes to detached entities do not reach the database.'],
  ['t', 'What belongs in the service layer and what does not?', 'The service carries out a use case: it loads aggregates through repositories, calls their methods, stores the result, and triggers follow-up actions such as events. It is the boundary for the transaction and a good place for authorisation. Its parameters and results are independent of HTTP, so that a controller, a job and a message listener can use it.\nNot in the service belong SQL, JSON or status codes. Rules that concern a single object, for example the overdraft limit, belong to this object, so that no other caller can bypass them. If a service method merely passes a call on, one may ask whether it is needed for this simple read.'],
  ['t', 'Why should a REST API not return JPA entities directly?', 'The JSON format becomes part of the database schema: if somebody renames a field, clients break. Internal fields such as a password hash or a margin are exposed as soon as they are added. Lazy relations are loaded during serialisation, which leads to many queries or to a LazyInitializationException, and bidirectional relations to endless recursion.\nIn the other direction clients can set fields that are not meant for them, for example a role. So I define a record for each request and response with exactly the necessary fields and map explicitly or with MapStruct. For pure reads a query can create the DTO directly, which saves loading the entity.'],
  ['t', 'Describe the way of a request through a Spring application in terms of patterns.', 'The container passes the request through the filter chain, a Chain of Responsibility, to the DispatcherServlet, the Front Controller. It asks handler mappings for the suitable method and calls it through an adapter. The JSON body is converted into a DTO and validated. The controller calls a service, which is a proxy: it opens the transaction and calls the real object.\nThe service uses repositories, whose implementations are generated, and works with entities. The persistence context is the unit of work and the identity map. At the commit dirty entities are written. The result is mapped to a DTO and serialised; exceptions are translated by an exception handler in one place.'],
  ['t', 'What is the Specification pattern, and how does Spring Data support it?', 'A specification is a condition of the domain as an object, for example overdrawn or livesIn(city). It can be combined with and, or and not. So a search form with many optional filters needs no method for each combination, and the condition has a name and can be tested alone. The same condition can filter objects in memory or validate a candidate.\nSpring Data has the interface Specification<T>, a function that produces a criteria predicate from root, query and builder. If the repository extends JpaSpecificationExecutor, one calls findAll(spec, pageable), and the combination becomes one SQL statement. For two fixed queries I would use normal repository methods.'],
  ['t', 'What is an anemic domain model, and when is it a problem?', 'The entities consist only of fields with getters and setters, and all logic is in services. The name comes from Martin Fowler, who considers it an anti-pattern, because it separates data from behaviour. Every piece of code can put an object into an invalid state, and the same rule appears in several services.\nFor a CRUD application with hardly any rules it is an acceptable, simple style. It becomes a problem when invariants must hold everywhere, such as the sum of the order lines or an allowed change of status. Then I move the rule into the entity: no setter for the balance, but withdraw, which checks and throws. Services get shorter and tests simpler.'],
  ['t', 'Data Mapper or Active Record: what are the differences?', 'With Active Record the class of the domain object has the methods for storing itself: account.save() or Account.find(7). This is pleasant for simple tables, there is little code, and frameworks such as Rails work this way; in Java Panache in Quarkus offers it. The object is thereby tied to the database, and tests of business logic need one or a special mock.\nWith Data Mapper the objects know nothing about storage; a separate layer transfers the data. JPA and Hibernate are data mappers. The domain can be tested with new and without a container, and the object model may differ from the table model. The price is more concept: managed and detached states, flush, lazy loading.'],
  ['t', 'What does an interface plus `Impl` for every service bring?', 'In early Spring versions proxies for transactions needed an interface, since JDK dynamic proxies can only implement interfaces. Mock libraries had the same limit. Today CGLIB creates proxies of classes and Mockito mocks classes, so an interface with a single implementation only doubles the number of files, and each navigation in the IDE needs one more step.\nAn interface is justified if there really are several implementations, if it is a port owned by another module so that the dependency points inwards, or if a module publishes an API. For repositories this is often true: a real one and an in-memory one for tests. A name such as JdbcAccounts then says more than AccountsImpl.'],
  ['t', 'How do you prevent the layers from being mixed over time?', 'First through structure: packages or modules in which the implementations are package-private, so that the compiler forbids the wrong access. A multi-module build goes further, because the web module simply does not have the persistence module on its class path. Then through a test with ArchUnit, which checks rules such as web must not access persistence, no cycles between packages, and entities do not appear in controller signatures.\nReviews are for what cannot be automated, for example a business rule that slips into a controller. It is important that the rules are few and justified, and that simple reads may take the short way. Otherwise people build empty layers just to obey the rule.'],
  ['c', 'In-memory repository', 'Given `record Item(Integer id, String name, int cents)`. Write `class Items` with `Item save(Item i)` (id `null` → a new object with the next free id, starting at 1; otherwise replace the item with this id; an unknown id → `NoSuchElementException`), `Optional<Item> byId(int id)`, `boolean delete(int id)` and `List<Item> find(Predicate<Item> spec, Comparator<Item> order, int page, int size)` (page starts at 0). Ids are never reused.',
    `import java.util.*;
import java.util.function.*;

record Item(Integer id, String name, int cents) {}
class Items {
    private final Map<Integer, Item> rows = new HashMap<>();
    Item save(Item i) { rows.put(i.id(), i); return i; }
    Optional<Item> byId(int id) { return Optional.of(rows.get(id)); }
    boolean delete(int id) { rows.remove(id); return true; }
    List<Item> find(Predicate<Item> spec, Comparator<Item> order, int page, int size) { return List.copyOf(rows.values()); }
}`,
    `Items r = new Items();
Item pen = r.save(new Item(null, "pen", 100));
checkEq(1, pen.id(), "first id");
r.save(new Item(null, "ink", 700)); r.save(new Item(null, "cup", 300));
checkEq(Optional.of(new Item(1, "pen", 100)), r.byId(1), "found");
checkEq(Optional.empty(), r.byId(9), "not found");
r.save(new Item(1, "pen", 150));
checkEq(150, r.byId(1).get().cents(), "replaced");
check(r.delete(3) && !r.delete(3), "delete reports success once");
checkEq(4, r.save(new Item(null, "map", 200)).id(), "id 3 is not reused");
boolean unknown = false;
try { r.save(new Item(77, "ghost", 1)); } catch (NoSuchElementException e) { unknown = true; }
check(unknown, "update of an unknown row");
Comparator<Item> byPrice = Comparator.comparing(Item::cents);
checkEq(List.of("pen", "map"), r.find(i -> i.cents() < 500, byPrice, 0, 5).stream().map(Item::name).toList(), "filter and order");
checkEq(List.of("ink"), r.find(i -> true, byPrice, 1, 2).stream().map(Item::name).toList(), "second page");
checkEq(List.of(), r.find(i -> true, byPrice, 5, 2), "page after the end");`,
    `import java.util.*;
import java.util.function.*;

record Item(Integer id, String name, int cents) {}

class Items {
    private final Map<Integer, Item> rows = new TreeMap<>();
    private int nextId = 1;

    Item save(Item i) {
        if (i.id() == null) i = new Item(nextId++, i.name(), i.cents());
        else if (!rows.containsKey(i.id())) throw new NoSuchElementException("no item " + i.id());
        rows.put(i.id(), i);
        return i;
    }
    Optional<Item> byId(int id) { return Optional.ofNullable(rows.get(id)); }
    boolean delete(int id) { return rows.remove(id) != null; }

    List<Item> find(Predicate<Item> spec, Comparator<Item> order, int page, int size) {
        return rows.values().stream().filter(spec).sorted(order).skip((long) page * size).limit(size).toList();
    }
}`],
  ['c', 'Unit of Work', 'Write `class UnitOfWork` with `void registerNew(String id)`, `void registerDirty(String id)`, `void registerRemoved(String id)` and `List<String> commit()`. The result contains `"insert X"` for all new, then `"update X"`, then `"delete X"`, each group in the order of the first registration, and the lists are empty afterwards. Rules: new + dirty = new; new + removed = nothing; dirty twice = one update; dirty + removed = delete only; dirty **after** removed → `IllegalStateException`.',
    `import java.util.*;

class UnitOfWork {
    private final List<String> log = new ArrayList<>();
    void registerNew(String id) { log.add("insert " + id); }
    void registerDirty(String id) { log.add("update " + id); }
    void registerRemoved(String id) { log.add("delete " + id); }
    List<String> commit() { return log; }
}`,
    `UnitOfWork u = new UnitOfWork();
u.registerRemoved("r1");
u.registerDirty("b"); u.registerDirty("a"); u.registerDirty("b");
u.registerNew("n2"); u.registerNew("n1"); u.registerDirty("n2");
u.registerNew("tmp"); u.registerRemoved("tmp");
u.registerDirty("d"); u.registerRemoved("d");
boolean ill = false;
try { u.registerDirty("r1"); } catch (IllegalStateException e) { ill = true; }
check(ill, "changing a removed object");
checkEq(List.of("insert n2", "insert n1", "update b", "update a", "delete r1", "delete d"), u.commit(), "groups and order");
checkEq(List.of(), u.commit(), "empty after commit");
u.registerDirty("r1");
checkEq(List.of("update r1"), u.commit(), "a new unit of work knows nothing of the old one");`,
    `import java.util.*;

class UnitOfWork {
    private final Set<String> fresh = new LinkedHashSet<>(), dirty = new LinkedHashSet<>(), removed = new LinkedHashSet<>();

    void registerNew(String id) { fresh.add(id); }

    void registerDirty(String id) {
        if (removed.contains(id)) throw new IllegalStateException(id + " was removed");
        if (!fresh.contains(id)) dirty.add(id);
    }

    void registerRemoved(String id) {
        if (fresh.remove(id)) return;          // the database never knew it
        dirty.remove(id);
        removed.add(id);
    }

    List<String> commit() {
        List<String> sql = new ArrayList<>();
        fresh.forEach(id -> sql.add("insert " + id));
        dirty.forEach(id -> sql.add("update " + id));
        removed.forEach(id -> sql.add("delete " + id));
        fresh.clear();
        dirty.clear();
        removed.clear();
        return sql;
    }
}`],
  ['c', 'Front controller', 'Write `class Front` with `Front route(String method, String path, Function<String, String> handler)` (returns `this`), `Front before(Function<String, String> check)` and `String handle(String method, String path, String body)`. All `before` checks run in order with the path; the first that returns non-null ends the request with this text. Then: no route for the path → `"404"`; path known but not for the method → `"405 allow GET, POST"` (allowed methods sorted); handler throws `IllegalArgumentException` → `"400 " + message`; any other `RuntimeException` → `"500"`; otherwise `"200 " + result`.',
    `import java.util.*;
import java.util.function.*;

class Front {
    private final Map<String, Function<String, String>> routes = new HashMap<>();
    Front route(String method, String path, Function<String, String> handler) { routes.put(path, handler); return this; }
    Front before(Function<String, String> check) { return this; }
    String handle(String method, String path, String body) { return "200 " + routes.get(path).apply(body); }
}`,
    `List<String> seen = new ArrayList<>();
Front f = new Front()
    .before(p -> { seen.add("log"); return null; })
    .before(p -> p.startsWith("/admin") ? "403" : null)
    .before(p -> { seen.add("third"); return null; })
    .route("POST", "/n", b -> "" + (Integer.parseInt(b) + 1))
    .route("GET", "/n", b -> "list")
    .route("GET", "/admin", b -> "secret")
    .route("GET", "/crash", b -> { throw new IllegalStateException("password=1"); });
checkEq("200 list", f.handle("GET", "/n", ""), "get");
checkEq("200 8", f.handle("POST", "/n", "7"), "post with body");
checkEq("405 allow GET, POST", f.handle("DELETE", "/n", ""), "method");
checkEq("404", f.handle("GET", "/x", ""), "unknown path");
check(f.handle("POST", "/n", "abc").startsWith("400 "), "NumberFormatException is an IllegalArgumentException");
checkEq("500", f.handle("GET", "/crash", ""), "no details outside");
seen.clear();
checkEq("403", f.handle("GET", "/admin", ""), "stopped before the handler");
checkEq(List.of("log"), seen, "later checks do not run");`,
    `import java.util.*;
import java.util.function.*;

class Front {
    private final Map<String, Map<String, Function<String, String>>> routes = new HashMap<>();
    private final List<Function<String, String>> checks = new ArrayList<>();

    Front route(String method, String path, Function<String, String> handler) {
        routes.computeIfAbsent(path, p -> new TreeMap<>()).put(method, handler);
        return this;
    }
    Front before(Function<String, String> check) { checks.add(check); return this; }

    String handle(String method, String path, String body) {
        for (Function<String, String> c : checks) {
            String stop = c.apply(path);
            if (stop != null) return stop;
        }
        Map<String, Function<String, String>> byMethod = routes.get(path);
        if (byMethod == null) return "404";
        Function<String, String> handler = byMethod.get(method);
        if (handler == null) return "405 allow " + String.join(", ", byMethod.keySet());
        try {
            return "200 " + handler.apply(body);
        } catch (IllegalArgumentException e) {
            return "400 " + e.getMessage();
        } catch (RuntimeException e) {
            return "500";
        }
    }
}`],
],
};
