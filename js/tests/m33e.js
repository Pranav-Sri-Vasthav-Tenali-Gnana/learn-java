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
'dp-in-jdk-spring': [
  ['m', 'Which pattern does `new BufferedInputStream(in)` show?', ['Decorator', 'Adapter', 'Bridge', 'Builder'], 0, 'An InputStream goes in, an InputStream with a buffer comes out.'],
  ['m', 'Which pattern is `InputStreamReader`?', ['Decorator', 'Adapter', 'Flyweight', 'Observer'], 1, 'It turns a byte stream into a Reader, another interface.'],
  ['m', 'Which pattern is behind `Integer.valueOf(100)`?', ['Singleton', 'Prototype', 'Flyweight', 'Memento'], 2, 'Values from −128 to 127 are shared.'],
  ['m', 'What is `Calendar.getInstance()`?', ['A singleton', 'A prototype', 'An adapter', 'A static factory that creates a new object each time'], 3, 'The name misleads many candidates.'],
  ['m', 'Which JDK interface is the best example of an Abstract Factory?', ['`java.sql.Connection`', '`java.util.List`', '`java.lang.Comparable`', '`java.io.Closeable`'], 0, 'It creates statements and blobs that belong to the same driver.'],
  ['m', 'Which pattern does `Files.walkFileTree` use?', ['Iterator', 'Visitor', 'Command', 'State'], 1, 'The FileVisitor gets a call per file and directory.'],
  ['m', 'What is the JDBC `Savepoint` in terms of patterns?', ['A Command', 'A Proxy', 'A Memento', 'A Mediator'], 2, 'An opaque token to which only the connection can return.'],
  ['m', 'What does `Collections.unmodifiableList(l)` return?', ['A deep copy', 'A shallow copy', 'The same list', 'A read-only view of `l`'], 3, 'Later changes to l remain visible through it.'],
  ['m', 'Which pattern is `Arrays.asList(array)`?', ['Adapter', 'Prototype', 'Builder', 'Composite'], 0, 'It presents an array as a List of fixed size.'],
  ['m', 'A class implements `Shape` and holds a `List<Shape>`. What is it probably?', ['Proxy', 'Composite', 'Strategy', 'Adapter'], 1, 'Part and whole share the interface.'],
  ['m', 'A method receives a function and calls it immediately in order to do its work. Which pattern?', ['Observer', 'Command', 'Strategy', 'Memento'], 2, 'list.sort(comparator) is the typical case.'],
  ['m', 'How many objects does the Spring scope `singleton` allow?', ['One per JVM', 'One per class', 'One per thread', 'One per container and bean name'], 3, 'Two @Bean methods of the same type create two.'],
  ['m', 'What does `getBean("&made")` return if `made` is a `FactoryBean`?', ['The factory itself', 'The product', 'A copy of the product', 'An exception'], 0, 'Without the ampersand you get the product.'],
  ['m', 'What does Spring’s `prototype` scope do?', ['It clones a template object', 'It creates a new object for each request', 'It creates one object per HTTP request', 'It copies the bean to other servers'], 1, 'In spite of the name nothing is cloned.'],
  ['m', 'Which pattern explains why `this.save()` starts no transaction?', ['Observer', 'Flyweight', 'Proxy', 'Visitor'], 2, 'The call does not go through the proxy that opens the transaction.'],
  ['m', 'Why is there a `HandlerAdapter` in Spring MVC?', ['It buffers the response', 'It renders views', 'It opens the transaction', 'Handlers can have different types, and the DispatcherServlet wants one way of calling them'], 3, 'Methods, functions and servlets are adapted to one interface.'],
  ['m', 'Which of these is **not** one of the 23 GoF patterns?', ['Dependency Injection', 'Bridge', 'Interpreter', 'Mediator'], 0, 'It is a form of inversion of control, described later.'],
  ['m', 'JDBC API and driver are often named as an example of which pattern?', ['Composite', 'Bridge', 'Memento', 'Prototype'], 1, 'Abstraction and implementation develop independently.'],
  ['m', 'Which JDK class provides a Template Method with the abstract steps `get` and `size`?', ['`ArrayList`', '`Collections`', '`AbstractList`', '`Spliterator`'], 2, 'All other methods are built on them.'],
  ['m', 'What is the difference between `JdbcTemplate` and the Template Method of the book?', ['There is none', 'JdbcTemplate has no fixed course', 'JdbcTemplate needs inheritance', 'The varying step is passed as a callback and not overridden in a subclass'], 3, 'Same intent, composition instead of inheritance.'],
  ['o', `List<Integer> base = new ArrayList<>(List.of(1, 2));
List<Integer> view = Collections.unmodifiableList(base);
List<Integer> copy = List.copyOf(base);
base.set(0, 9);
base.add(3);
System.out.println(view + " " + copy);`, ['[1, 2] [1, 2]', '[9, 2, 3] [1, 2]', '[9, 2] [1, 2]', '[9, 2, 3] [9, 2, 3]'], 1, 'The decorator shows the original, the copy is independent.'],
  ['o', `Integer a = 127, b = 127, c = 1000, d = 1000;
System.out.println((a == b) + " " + (c == d) + " " + c.equals(d));`, ['true true true', 'false false true', 'true false true', 'true false false'], 2, 'Only the small values come from the shared cache.'],
  ['o', `Integer[] arr = {3, 1, 2};
List<Integer> l = Arrays.asList(arr);
Collections.sort(l);
arr[0] = 7;
System.out.println(l + " " + arr.length);`, ['[1, 2, 3] 3', '[3, 1, 2] 3', '[7, 1, 2] 3', '[7, 2, 3] 3'], 3, 'The adapter works directly on the array, in both directions.'],
  ['o', `String s = "ab";
String t = new String("ab");
System.out.println((s == "a" + "b") + " " + (s == t) + " " + (s == t.intern()));`, ['true false true', 'true true true', 'false false true', 'true false false'], 0, 'Constants share the pool entry, new creates a second object, intern returns the pooled one.'],
  ['o', `import java.io.*;
public class Main {
    public static void main(String[] args) throws IOException {
        PushbackReader in = new PushbackReader(new StringReader("12+3"));
        int c, n = 0;
        while (Character.isDigit(c = in.read())) n = n * 10 + (c - '0');
        in.unread(c);
        System.out.println(n + " " + (char) in.read() + (char) in.read());
    }
}`, ['12 3', '12 +3', '12 23', '1 2+'], 1, 'The decorator adds the ability to give a character back.'],
  ['o', `interface Greeter { String greet(String n); }
public class Main {
    public static void main(String[] args) {
        Greeter real = n -> "Hi " + n;
        Greeter proxy = (Greeter) java.lang.reflect.Proxy.newProxyInstance(Main.class.getClassLoader(),
            new Class<?>[]{Greeter.class}, (p, m, a) -> m.getName() + ":" + m.invoke(real, a));
        System.out.println(proxy.greet("Bo") + " " + java.lang.reflect.Proxy.isProxyClass(proxy.getClass()));
    }
}`, ['Hi Bo true', 'greet:Hi Bo false', 'greet:Hi Bo true', 'greet:Bo true'], 2, 'The handler sees every call and forwards it by reflection.'],
  ['o', `StringBuilder log = new StringBuilder();
List<Runnable> commands = new ArrayList<>();
Function<Integer, Integer> strategy = x -> { log.append("s"); return x * 2; };
commands.add(() -> log.append("c"));
int r = Stream.of(1, 2).map(strategy).reduce(0, Integer::sum);
log.append("|");
commands.forEach(Runnable::run);
System.out.println(log + " " + r);`, ['css| 6', 'ss| 6', 'cs|s 6', 'ss|c 6'], 3, 'The strategy is called at once, the command is stored and executed later.'],
  ['o', `Iterator<String> it = List.of("x", "y").iterator();
Iterable<String> once = () -> it;
StringBuilder sb = new StringBuilder();
for (String s : once) sb.append(s);
for (String s : once) sb.append(s);
System.out.println(sb);`, ['xy', 'xyxy', 'x', 'xyx'], 0, 'iterator() should be a factory method; here it returns the same used-up iterator.'],
  ['o', `enum Big { A, B }
public class Main {
    public static void main(String[] args) {
        System.out.println(java.util.EnumSet.of(Big.A).getClass().getSimpleName() + " "
            + java.util.List.of(1).getClass().equals(java.util.List.of(1, 2).getClass()) + " "
            + java.util.List.of(1, 2, 3).getClass().equals(java.util.List.of(1, 2).getClass()));
    }
}`, ['EnumSet true false', 'RegularEnumSet true false', 'RegularEnumSet true true', 'JumboEnumSet false true'], 1, 'Factories hide the classes: List12 for one and two elements, ListN for more.'],
  ['o', `Map<String, Integer> m = new HashMap<>(Map.of("a", 1, "b", 2));
Set<String> keys = m.keySet();
keys.remove("a");
m.put("c", 3);
System.out.print(m.containsKey("a") + " " + new TreeSet<>(keys) + " ");
try { keys.add("d"); } catch (UnsupportedOperationException e) { System.out.println("no add"); }`, ['true [a, b, c] no add', 'false [b] no add', 'false [b, c] no add', 'true [b, c] no add'], 2, 'keySet is a view (adapter) on the map: removing goes through, adding has no meaning.'],
  ['o', `Comparator<String> c = Comparator.comparing(String::length);
Comparator<String> d = c.reversed().thenComparing(Comparator.naturalOrder());
System.out.println(Stream.of("bb", "a", "aa", "ccc").sorted(d).toList());`, ['[a, aa, bb, ccc]', '[ccc, bb, aa, a]', '[a, bb, aa, ccc]', '[ccc, aa, bb, a]'], 3, 'Strategies are combined: length descending, then alphabetical.'],
  ['o', `Thread t = new Thread(() -> {});
Thread.State before = t.getState();
t.start();
t.join();
String again = "ok";
try { t.start(); } catch (IllegalThreadStateException e) { again = "refused"; }
System.out.println(before + " " + t.getState() + " " + again);`, ['NEW TERMINATED refused', 'NEW TERMINATED ok', 'RUNNABLE TERMINATED refused', 'NEW NEW refused'], 0, 'State: the same call start is legal only in NEW.'],
  ['t', 'Which design patterns do you find in `java.io`?', 'Above all Decorator: BufferedInputStream, GZIPInputStream or CipherInputStream take an InputStream and are one, so they can be combined freely. InputStreamReader and OutputStreamWriter are adapters between the world of bytes and the world of characters. InputStream contains a template method, since read(byte[], int, int) is implemented with the abstract read().\nThe disadvantage of the decorators is the assembly by hand: forget the buffer and each read is a system call. Newer methods such as Files.newBufferedReader or Files.readString are a facade for the usual case; they are also factories, because the concrete class of the stream remains hidden.'],
  ['t', 'Which patterns does the Spring container use?', 'The ApplicationContext is a factory with a registry: it creates beans, wires them and returns the same instance per bean name, the singleton scope. A FactoryBean is a bean that creates another object. BeanPostProcessors may wrap each new bean, and in this way proxies for transactions, caching, security and asynchronous calls arise. Inside the proxy, a chain of interceptors is executed.\nEvents between beans follow Observer. Replaceable parts such as PasswordEncoder, CacheManager or PlatformTransactionManager are strategies, and JdbcTemplate or TransactionTemplate are template methods with callbacks. In the web layer there is the DispatcherServlet as front controller.'],
  ['t', 'How is a Spring singleton different from the GoF singleton?', 'The GoF singleton controls its own instance: private constructor, static access, one object per class loader. The class itself decides that there can be only one, callers reach it through global access, and tests can hardly replace it.\nIn Spring the container decides. The class is ordinary and can be created with new in a test. There is one instance per container and per bean definition, so two @Bean methods of the same type yield two objects, and two contexts have an instance each. Access takes place through injection and not through a static method. What both share is that the object is used by many threads and must therefore not keep state per request.'],
  ['t', 'Explain `@Transactional` with the help of patterns.', 'When the context creates the bean, a post-processor recognises the annotation and puts a proxy in its place: usually a CGLIB subclass, or a JDK proxy with the same interfaces. Callers get the proxy injected and notice nothing, because it has the same type. A call runs through a chain of interceptors; the TransactionInterceptor asks the transaction manager, a strategy, for a transaction, continues with proceed and commits or rolls back.\nThis explains the restrictions. A call through this inside the class does not go through the proxy, so the annotation has no effect. Private and final methods cannot be overridden by the subclass and are not intercepted either.'],
  ['t', 'How do you distinguish Decorator, Proxy and Adapter when reading code?', 'I look at the types. If the class takes another interface than it implements, it is an adapter: InputStreamReader takes an InputStream and is a Reader. If it takes and implements the same interface, it is a decorator or a proxy, and then the intent decides.\nA decorator adds a function and is typically stacked by the client, who knows the parts, such as a buffer around a stream. A proxy controls the access to the object: it creates it lazily, checks rights, calls it remotely or opens a transaction. Often the proxy creates or finds its target itself, and the client does not know that it speaks to a proxy. Structurally the two can be identical.'],
  ['t', 'Name five patterns in the Java collections.', 'Iterator is obvious: every collection returns one, and iterator() is also a factory method that each class implements. AbstractList and AbstractMap are template methods, where a few abstract methods carry the whole interface. Collections.sort receives a Comparator, which is a strategy.\nCollections.unmodifiableList and synchronizedList are decorators, since they keep the interface and change the behaviour. Arrays.asList is an adapter from array to List; keySet and subList are views in the same spirit. EnumSet.of and List.of are static factories that hide several implementation classes, and the empty List.of() is a shared object, thus a flyweight.'],
  ['t', 'An interviewer asks which patterns you have used. How do you answer?', 'I choose three examples from my project and tell each with problem, solution and effect. For instance: we integrated several payment providers with different SDKs. Each got an adapter to our own interface, and a map from country to adapter selects the right one, a strategy. A new provider then needed one class and one configuration entry.\nThe second would be a decorator that adds retries and metrics to an HTTP client, the third perhaps a state enum for orders with explicit transitions. I also mention a case where we removed a pattern because it made the code harder to read. This shows that I judge by the problem and not by the number of patterns.'],
  ['t', 'Have lambdas, records and sealed types made design patterns obsolete?', 'They have made the ceremony obsolete, not the ideas. Strategy, Command and small template methods used to need an interface and several classes, today a functional interface and lambdas suffice. An iterator is hidden behind for-each and streams. Visitor becomes a switch over a sealed interface, whose completeness the compiler checks. An enum is a safe singleton in one line.\nThe questions behind them remain: what varies, what shall be stable, who may know whom? Patterns such as Adapter, Decorator, Proxy, Facade or Observer appear in every larger system. And the names remain valuable as a common language in the team.'],
  ['t', 'What is wrong with calling `StringBuilder` the Builder pattern?', 'The GoF pattern separates the construction of a complex object from its representation: a director controls the steps, and different builders can create different results with the same steps. StringBuilder has one representation, and there is no director. It is a mutable buffer with a fluent interface, which ends in toString.\nIn the sense of Effective Java, a builder collects optional parameters and creates an immutable object with build(), checking the invariants there. HttpRequest.newBuilder(), Locale.Builder or a hand-written builder for a record are better examples. I would mention StringBuilder only as a relative and say why, since interviewers like to ask precisely this.'],
  ['t', 'When does a pattern do more harm than good?', 'When the problem that it solves does not exist. A factory for a class that has one constructor and one implementation, an interface with a single Impl, a visitor for two operations, or a chain with one link: all this adds files and indirections, and the reader has to find out that nothing varies. Patterns buy flexibility at a certain point and pay with complexity.\nI therefore start with the simple form and introduce the pattern when the second or third variant really appears; with tests this is a small refactoring. Signs of overuse are class names with Factory, Manager and Abstract in a row, and discussions that begin with the pattern and not with the requirement.'],
  ['c', 'Counting decorator and adapter', 'Write `class CountingReader extends Reader` with constructor `CountingReader(Reader in)` that forwards everything, and `long chars()` and `long lines()`: number of characters read so far and of `\\n` among them. Write `class Words implements Iterator<String>` with constructor `Words(Reader in)`: an adapter that yields the words separated by white space; at the end `next()` throws `NoSuchElementException`. An `IOException` becomes an `UncheckedIOException`.',
    `import java.io.*;
import java.util.*;

class CountingReader extends Reader {
    private final Reader in;
    CountingReader(Reader in) { this.in = in; }
    @Override public int read(char[] buf, int off, int len) throws IOException { return in.read(buf, off, len); }
    @Override public void close() throws IOException { in.close(); }
    long chars() { return 0; }
    long lines() { return 0; }
}
class Words implements Iterator<String> {
    Words(Reader in) {}
    public boolean hasNext() { return false; }
    public String next() { return null; }
}`,
    `try {
    CountingReader c = new CountingReader(new java.io.StringReader("ab\\ncd\\n"));
    checkEq((int) 'a', c.read(), "single read goes through the bulk method");
    checkEq(1L, c.chars(), "one character");
    char[] buf = new char[10];
    checkEq(5, c.read(buf, 2, 8), "rest");
    checkEq(-1, c.read(), "end");
    checkEq(6L, c.chars(), "end is not counted");
    checkEq(2L, c.lines(), "lines, with offset in the buffer");
    boolean[] closed = {false};
    new CountingReader(new java.io.StringReader("") { @Override public void close() { closed[0] = true; } }).close();
    check(closed[0], "close is forwarded");
} catch (java.io.IOException e) { check(false, "no exception"); }
Words w = new Words(new java.io.StringReader("  one two\\n\\tthree "));
List<String> all = new ArrayList<>();
check(w.hasNext() && w.hasNext(), "hasNext can be repeated");
while (w.hasNext()) all.add(w.next());
checkEq(List.of("one", "two", "three"), all, "words");
boolean end = false;
try { w.next(); } catch (NoSuchElementException e) { end = true; }
check(end, "next at the end");
boolean wrapped = false;
try {
    new Words(new java.io.Reader() {
        public int read(char[] b, int o, int l) throws java.io.IOException { throw new java.io.IOException("disk"); }
        public void close() {}
    }).hasNext();
} catch (java.io.UncheckedIOException e) { wrapped = true; }
check(wrapped, "IOException is wrapped");`,
    `import java.io.*;
import java.util.*;

class CountingReader extends Reader {
    private final Reader in;
    private long chars, lines;
    CountingReader(Reader in) { this.in = in; }

    @Override public int read(char[] buf, int off, int len) throws IOException {
        int n = in.read(buf, off, len);
        for (int i = off; i < off + n; i++) if (buf[i] == '\\n') lines++;
        if (n > 0) chars += n;
        return n;
    }
    @Override public void close() throws IOException { in.close(); }
    long chars() { return chars; }
    long lines() { return lines; }
}

class Words implements Iterator<String> {
    private final Reader in;
    private String next;
    Words(Reader in) { this.in = in; }

    public boolean hasNext() {
        if (next == null) next = fetch();
        return next != null;
    }
    public String next() {
        if (!hasNext()) throw new NoSuchElementException();
        String w = next;
        next = null;
        return w;
    }
    private String fetch() {
        try {
            StringBuilder sb = new StringBuilder();
            for (int c; (c = in.read()) != -1; ) {
                if (!Character.isWhitespace(c)) sb.append((char) c);
                else if (sb.length() > 0) break;
            }
            return sb.length() == 0 ? null : sb.toString();
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }
}`],
  ['c', 'A mini container', 'Write `class Container` with `<T> Container bean(String name, Function<Container, T> factory)` (returns `this`; a duplicate name → `IllegalArgumentException`), `Object get(String name)` (created **lazily, once**; unknown → `NoSuchElementException`; a cycle during creation → `IllegalStateException` whose message contains the path such as `a -> b -> a`) and `Container wrap(UnaryOperator<Object> post)`: post-processors that are applied to each new bean in the order of registration, so that everybody receives the wrapped object.',
    `import java.util.*;
import java.util.function.*;

class Container {
    private final Map<String, Function<Container, ?>> factories = new HashMap<>();
    <T> Container bean(String name, Function<Container, T> factory) { factories.put(name, factory); return this; }
    Container wrap(UnaryOperator<Object> post) { return this; }
    Object get(String name) { return factories.get(name).apply(this); }
}`,
    `int[] made = {0};
Container c = new Container()
    .bean("shop", x -> "shop(" + x.get("db") + ")")
    .bean("db", x -> { made[0]++; return "db"; })
    .bean("a", x -> x.get("b")).bean("b", x -> x.get("a"))
    .wrap(o -> "<" + o + ">").wrap(o -> o + "!");
checkEq(0, made[0], "lazy");
checkEq("<shop(<db>!)>!", c.get("shop"), "wrapped dependencies");
check(c.get("shop") == c.get("shop"), "same object");
c.get("db");
checkEq(1, made[0], "created once");
String msg = "";
try { c.get("a"); } catch (IllegalStateException e) { msg = e.getMessage(); }
check(msg.contains("a -> b -> a"), "cycle path: " + msg);
msg = "";
try { c.get("b"); } catch (IllegalStateException e) { msg = e.getMessage(); }
check(msg.contains("b -> a -> b"), "path is clean after a failure: " + msg);
boolean unknown = false, dup = false;
try { c.get("zzz"); } catch (NoSuchElementException e) { unknown = true; }
try { c.bean("db", x -> 1); } catch (IllegalArgumentException e) { dup = true; }
check(unknown && dup, "unknown and duplicate names");`,
    `import java.util.*;
import java.util.function.*;

class Container {
    private final Map<String, Function<Container, ?>> factories = new HashMap<>();
    private final Map<String, Object> singletons = new HashMap<>();
    private final List<UnaryOperator<Object>> posts = new ArrayList<>();
    private final Deque<String> creating = new ArrayDeque<>();

    <T> Container bean(String name, Function<Container, T> factory) {
        if (factories.putIfAbsent(name, factory) != null) throw new IllegalArgumentException("duplicate bean " + name);
        return this;
    }
    Container wrap(UnaryOperator<Object> post) { posts.add(post); return this; }

    Object get(String name) {
        Object ready = singletons.get(name);
        if (ready != null) return ready;
        Function<Container, ?> factory = factories.get(name);
        if (factory == null) throw new NoSuchElementException("no bean " + name);
        if (creating.contains(name)) throw new IllegalStateException("cycle: " + String.join(" -> ", creating) + " -> " + name);
        creating.addLast(name);
        try {
            Object bean = factory.apply(this);
            for (UnaryOperator<Object> p : posts) bean = p.apply(bean);
            singletons.put(name, bean);
            return bean;
        } finally {
            creating.removeLast();
        }
    }
}`],
  ['c', 'Caching proxy for any interface', 'Write `class Caching` with `static <T> T of(Class<T> type, T target)`: a JDK dynamic proxy that remembers results per method **and** arguments. Methods with return type `void` are always forwarded. `equals`, `hashCode` and `toString` go to the target without caching. If the target throws an exception, the caller gets **this** exception (no wrapper) and nothing is cached. `null` results are cached too.',
    `import java.lang.reflect.*;
import java.util.*;

class Caching {
    static <T> T of(Class<T> type, T target) { return target; }
}`,
    `int[] calls = {0};
Map<String, Integer> real = new HashMap<>() {
    @Override public Integer get(Object k) {
        calls[0]++;
        if ("boom".equals(k)) throw new IllegalStateException("boom " + calls[0]);
        return super.get(k);
    }
    @Override public void clear() { calls[0] += 100; }
    @Override public String toString() { calls[0]++; return "real"; }
};
real.put("a", 1);
@SuppressWarnings("unchecked") Map<String, Integer> p = Caching.of(Map.class, real);
checkEq(1, p.get("a"), "first"); checkEq(1, p.get("a"), "second");
checkEq(1, calls[0], "one real call");
checkEq(null, p.get("zzz"), "null"); p.get("zzz");
checkEq(2, calls[0], "null is cached");
String m1 = null, m2 = null;
try { p.get("boom"); } catch (IllegalStateException e) { m1 = e.getMessage(); }
try { p.get("boom"); } catch (IllegalStateException e) { m2 = e.getMessage(); }
checkEq("boom 3/boom 4", m1 + "/" + m2, "original exception, not cached");
p.clear(); p.clear();
checkEq(204, calls[0], "void is forwarded each time");
checkEq("realreal", p.toString() + p.toString(), "toString of the target");
checkEq(206, calls[0], "toString not cached");
checkEq(1, p.size(), "other methods work"); checkEq(true, p.containsKey("a"), "same argument, other method");`,
    `import java.lang.reflect.*;
import java.util.*;

class Caching {
    private record Key(Method method, List<Object> args) {}

    static <T> T of(Class<T> type, T target) {
        Map<Key, Object> cache = new HashMap<>();
        InvocationHandler h = (proxy, method, args) -> {
            boolean plain = method.getReturnType() == void.class || method.getDeclaringClass() == Object.class
                    || method.getName().equals("toString") && method.getParameterCount() == 0
                    || method.getName().equals("hashCode") && method.getParameterCount() == 0
                    || method.getName().equals("equals") && method.getParameterCount() == 1;
            Key key = new Key(method, args == null ? List.of() : new ArrayList<>(Arrays.asList(args)));
            if (!plain && cache.containsKey(key)) return cache.get(key);
            try {
                Object result = method.invoke(target, args);
                if (!plain) cache.put(key, result);
                return result;
            } catch (InvocationTargetException e) {
                throw e.getCause();            // the caller sees the exception of the target
            }
        };
        return type.cast(Proxy.newProxyInstance(Caching.class.getClassLoader(), new Class<?>[]{type}, h));
    }
}`],
],
};
