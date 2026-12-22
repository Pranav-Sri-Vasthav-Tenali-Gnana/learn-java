import { lesson } from '../mk.js';
export default {
'dp-enterprise': lesson({
  min: 22,
  learn: ['Name the layers of a business application and the pattern that rules each', 'Write a Repository that looks like a collection, and tell it from a DAO', 'Explain how a Unit of Work collects changes, and find it in JPA', 'Decide what belongs in a service, an entity and a DTO', 'Build queries from combinable Specifications', 'Follow a request through the Front Controller of Spring MVC'],
  met: ['Classes that know SQL', 'Writes per operation', 'Layers touched'],
  boxes: [['front', 'Front Controller', 'globe', 'one entry for all requests'], ['service', 'Service Layer', 'gear', 'use case, transaction'], ['repo', 'Repository', 'folder', 'collection of entities'], ['db', 'Database', 'db', 'tables']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'UNIT OF WORK', c: ['new: [ ]', 'dirty: [ ]', 'removed: [ ]'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'One servlet that does everything',
      p: ['`TransferServlet.doPost` reads two account numbers, opens a connection, runs two `SELECT`s, checks the balance, runs two `UPDATE`s, commits and writes HTML. It is 140 lines long. The rule “no overdraft beyond 500 euros” stands between a `ResultSet` and a `<td>`. The nightly batch needs the same rule, cannot call a servlet, and therefore gets a copy.',
        'The 23 patterns of the 1994 book help inside a program. Business applications have recurring questions of their own: where does SQL live, who opens the transaction, what travels to the browser? Martin Fowler collected the answers in *Patterns of Enterprise Application Architecture* (2002). Spring and JPA are to a large extent the implementation of this catalogue.'],
      c: ['key', 'Enterprise patterns answer: which layer does what, and what may pass between them?'], bad: ['front'], dim: ['service', 'repo'], f: [['front', 'db', 'bad', 'SQL in the servlet']], note: 'doPost: parse → SELECT → rule → UPDATE → commit → HTML   // 140 lines, not testable', m: ['all', '2', '1'], hub: [['py', 'architecture-patterns']] },
    { tag: 'THEORY', n: 'Layers', h: 'Theory: three layers and a direction',
      p: ['**Presentation** translates between HTTP and Java. **Service** (application) carries out a use case and marks the transaction. **Data access** translates between objects and tables. In the middle, or rather below the service, lies the **domain**: entities and value objects with the rules of the business. Calls go downwards only; a repository never calls a controller.',
        'Each layer has its own reason to change: a new JSON format, a changed process, a different database. The test for a clean cut is simple. Can you call the use case from a unit test, from a batch job and from a controller without rewriting it? If a service has an `HttpServletRequest` parameter or returns a `ResponseEntity`, the answer is no.'],
      table: [['Layer', 'Knows', 'Pattern'], ['Presentation', 'HTTP, JSON', 'Front Controller, DTO'], ['Service', 'use cases, transaction', 'Service Layer'], ['Domain', 'business rules', 'Entity, Value Object'], ['Data access', 'SQL, tables', 'Repository, Unit of Work']],
      c: ['key', 'Dependencies point downwards; each layer speaks its own language.'], on: ['front', 'service', 'repo', 'db'], f: [['front', 'service', 'good', 'use case'], ['service', 'repo', 'good', 'entities'], ['repo', 'db', 'good', 'SQL']], note: 'controller → service → repository → database', m: ['1', '2', '3'] },
    { tag: 'SOLUTION', n: 'Repository', h: 'Repository: the table looks like a collection',
      p: ['A **Repository** pretends that all accounts were in memory: `Optional<Account> byId(String id)`, `void add(Account a)`, `List<Account> overdrawn()`. The interface belongs to the **domain** and speaks its language; no `Connection`, no `ResultSet`, no SQL string may appear in it. The implementation with JDBC or JPA lies in the infrastructure and is exchangeable.',
        'The immediate benefit is the test: `class InMemoryAccounts implements Accounts` with a `HashMap` is ten lines, and the service test runs in a millisecond without a database. Give the interface only the queries that are needed. A generic `findAll()` on a table with 40 million rows is an invitation, and a method that returns a database `Page` or `EntityManager` lets the storage leak through.'],
      c: ['key', 'The interface belongs to the domain, the implementation to the infrastructure.'], on: ['service', 'repo'], dim: ['db'], f: [['service', 'repo', 'good', 'byId("A")']], note: 'interface Accounts { Optional<Account> byId(String id); void add(Account a); }', m: ['1', '0', '1'] },
    { tag: 'CONCEPT', n: 'DAO', h: 'Repository or DAO?',
      p: ['A **DAO** (Data Access Object) comes from the J2EE blueprints and thinks in **tables**: one DAO per table with `insert`, `update`, `delete`, `select`. A **Repository** comes from Domain-Driven Design and thinks in **aggregates**: `Orders` stores an order together with its lines, though these are in another table, and there is no `OrderLineRepository`.',
        'In practice the names blur. Spring Data calls everything a repository, even if it is one per table. It generates the implementation from the interface: `interface AccountRepository extends JpaRepository<Account, String>` inherits about twenty methods and derives queries from names such as `findByOwnerAndBalanceLessThan`. Convenient, but `JpaRepository` brings `flush` and `deleteAllInBatch` into your service. If you want a narrow domain interface, extend the empty `Repository<T, ID>` and declare only what you need.'],
      table: [['', 'DAO', 'Repository'], ['Thinks in', 'tables', 'aggregates'], ['Methods', 'insert, update, …', 'add, byId, domain queries'], ['Number', 'one per table', 'one per aggregate root']],
      c: ['tip', 'Extending `Repository<T, ID>` instead of `JpaRepository` keeps the interface small.'], on: ['repo'], note: 'interface Accounts extends Repository<Account, String> { Optional<Account> findById(String id); }', m: ['1', '0', '1'] },
    { tag: 'SOLUTION', n: 'Unit of Work', h: 'Unit of Work: collect the changes, write once',
      p: ['A use case loads five objects and changes three. If each change went to the database immediately, there would be many small statements, and an error in the middle would leave half the work. The **Unit of Work** keeps a list of *new*, *changed* and *removed* objects and, on `commit`, writes everything in **one transaction** and in the right order: inserts before the rows that refer to them.',
        'Its partner is the **Identity Map**: within one unit of work each row is loaded only once, and `byId("A")` returns the same object twice. Otherwise two copies of one account would exist, and the last one saved would win. How are changes found? Either the object reports them (`markDirty`), or the unit compares each object at the end with a **snapshot** from loading. The latter is called *dirty checking*.'],
      c: ['key', 'Unit of Work + Identity Map: one object per row, one commit per use case.'], on: ['service', 'repo'], o: { mem: { c: ['new: [Transfer#9]', 'dirty: [Account A, Account B]', 'removed: [ ]'], hl: [1] } }, note: 'uow.registerNew(t);  a.withdraw(50);  b.deposit(50);  uow.commit();   // 1 INSERT, 2 UPDATEs', m: ['1', '3 in 1 tx', '2'] },
    { tag: 'CASE', n: 'JPA', h: 'You have been using it: the persistence context',
      p: ['The `EntityManager` **is** the Unit of Work, and its persistence context is the Identity Map. `find` puts the object into the context together with a snapshot. When the transaction ends, Hibernate compares and writes an `UPDATE` for each changed object, without any call of `save`. That is why this service method is complete: load, `account.withdraw(50)`, end.',
        'It also explains the surprises. `repository.save(entity)` on a managed object does nothing useful. A change to an entity outside a transaction is never written, since no unit of work is watching. Loading 50 000 entities for a report costs twice the memory, because each has a snapshot; a read-only transaction switches this off. And the time of the SQL is the flush, not your line of code.'],
      c: ['warn', 'Inside a transaction every change to a managed entity is written, even without `save`.'], on: ['service', 'repo', 'db'], f: [['service', 'repo', 'good', 'commit'], ['repo', 'db', 'good', 'dirty checking → UPDATE']], note: '@Transactional void rename(Long id, String n) { repo.findById(id).orElseThrow().setName(n); }', m: ['0 (generated)', 'only dirty', '2'] },
    { tag: 'SOLUTION', n: 'Service Layer', h: 'Service Layer: one method per use case',
      p: ['`TransferService.transfer(from, to, cents)` loads both accounts, lets them do their work, saves, and publishes an event. The service is the **boundary of the transaction** and the place for authorisation, and it is called by controllers, jobs and message listeners alike. It coordinates. It should not contain the rule that an account may not be overdrawn; that belongs to `Account.withdraw`.',
        'If all rules are in services and the entities consist of getters and setters, the design is called an *anemic domain model*. For simple CRUD this is acceptable, and Fowler calls the style **Transaction Script**. It hurts when a rule must hold everywhere: `account.setBalance(-9999)` is possible from any corner. With `withdraw(cents)`, which checks and throws, it is not.'],
      c: ['key', 'The service says what happens in which order; the entity decides whether it is allowed.'], on: ['front', 'service', 'repo'], f: [['front', 'service', 'good', 'transfer(A, B, 50)']], note: '@Transactional public void transfer(…) { from.withdraw(cents); to.deposit(cents); }', m: ['0', '2 in 1 tx', '2'] },
    { tag: 'SOLUTION', n: 'DTO', h: 'DTO: what travels over the wire',
      p: ['A **Data Transfer Object** carries data between processes and has no behaviour: in Java a record. Its original purpose was fewer remote calls, one large object instead of ten small getters over the network. Today the main reason is **decoupling**: the JSON contract with clients must not change because somebody has renamed a column.',
        'Sending entities directly has well-known consequences: `passwordHash` in the response, lazy relations that load half the database or fail after the session has closed, endless recursion with bidirectional relations. In the other direction it is called *mass assignment*: a client sends `"role": "ADMIN"` and the framework fills it in. One record per request and per response names exactly the allowed fields.'],
      c: ['warn', 'Entities as request bodies let clients set fields that you never intended to expose.'], on: ['front', 'service'], f: [['front', 'service', 'good', 'TransferRequest'], ['service', 'front', 'good', 'AccountView']], v: 'Java 16', note: 'record AccountView(String id, String balance) { static AccountView of(Account a) { … } }', m: ['0', '0', '2'] },
    { tag: 'SOLUTION', n: 'Specification', h: 'Specification: a business rule as an object',
      p: ['A search form has eight optional filters. With one repository method for each combination you would need 256. A **Specification** is a condition as an object with `isSatisfiedBy(candidate)`, and specifications can be combined: `overdrawn().and(ownedBy("Ana")).and(not(blocked()))`. In plain Java this is `Predicate<T>` with names from the domain.',
        'The same object can serve three purposes: **filter** in memory, **check** a rule (“is this customer eligible?”), and **query** the database. For the last, a specification must be translatable into SQL, because loading a million rows in order to filter them in Java is not a solution. Spring Data does this with `Specification<T>`, a function that creates a criteria predicate; `JpaSpecificationExecutor` adds `findAll(spec)`.'],
      c: ['tip', 'Few fixed queries: methods. Many optional filters: combinable specifications.'], on: ['service', 'repo'], v: 'Java 8', note: 'repo.findAll(overdrawn().and(ownedBy("Ana")))   →   where balance < 0 and owner = ?', m: ['1', '0', '2'] },
    { tag: 'SOLUTION', n: 'Front Controller', h: 'Front Controller: one door for all requests',
      p: ['If each page has its own servlet, each must do login, encoding, language and error handling itself. The **Front Controller** is a single object that receives **all** requests, does what is common, finds the right handler and calls it. In Spring MVC it is the `DispatcherServlet`, mapped to `/`.',
        'Its work is a tour of patterns: a `HandlerMapping` finds the method (Strategy), a `HandlerAdapter` calls it (Adapter), interceptors run around it (Chain), a message converter or `ViewResolver` creates the answer (Strategy), and an `HandlerExceptionResolver` takes care of errors (Chain). Your `@RestController` is only the last station. That is why adding a new URL never needs a change in `web.xml`.'],
      c: ['key', '`DispatcherServlet` = Front Controller. Your controllers are its handlers.'], on: ['front', 'service'], f: [['front', 'service', 'good', 'dispatch']], o: { mem: { c: ['GET /accounts/7', '→ HandlerMapping', '→ HandlerAdapter', '→ controller', '→ converter'], hl: [1] } }, note: 'Map<String, Handler> routes;   Handler h = routes.getOrDefault(path, notFound);', m: ['0', '0', '1'] },
    { tag: 'CONCEPT', n: 'Mapping', h: 'Data Mapper and Active Record',
      p: ['Two answers to the question of how an object gets into the table. With **Active Record** the object saves itself: `account.save()`, `Account.find(7)`. Ruby on Rails and Django work like this, and in Java Quarkus Panache offers it. It is short, but the class knows the database, and its unit test needs one too.',
        'With **Data Mapper** the object knows nothing; a separate mapper moves the data. JPA is a Data Mapper: `@Entity` classes are ordinary objects that you can create with `new` and test. Hibernate offers **Lazy Load** (a proxy or collection that loads on first access) and **Optimistic Offline Lock** (`@Version`) as well. Both names come from the same book, and both are asked in interviews under their JPA name.'],
      table: [['Fowler’s name', 'In JPA / Spring'], ['Unit of Work', '`EntityManager`, persistence context'], ['Identity Map', 'first-level cache'], ['Data Mapper', '`@Entity` + Hibernate'], ['Lazy Load', '`FetchType.LAZY`'], ['Optimistic Offline Lock', '`@Version`'], ['Front Controller', '`DispatcherServlet`']],
      c: ['key', 'JPA = Data Mapper + Unit of Work + Identity Map + Lazy Load.'], on: ['repo', 'db'], note: 'Active Record: account.save()   ·   Data Mapper: em.persist(account)', m: ['0', 'on commit', '1'] },
    { tag: 'TRADE-OFF', n: 'Too much', h: 'Layers that only pass things on',
      p: ['Four classes, an interface, two mappers, and all that `getCountry(id)` does is hand on a call. This *lasagne* is as real a problem as the 140-line servlet. If a use case consists only of reading, a controller may well call a repository directly, or a query may return the DTO without an entity: `select new CountryView(c.id, c.name) …`. Separating reads from writes in this way is the small version of CQRS.',
        'An interface with exactly one implementation, `AccountService` and `AccountServiceImpl`, was necessary when proxies could only be made from interfaces. Today CGLIB and Mockito can work with classes. A repository interface remains sensible, since a second implementation exists: the one in the tests. Introduce a layer if it decides something, not because a diagram shows it.'],
      c: ['tip', 'A layer that only delegates is not architecture. Let simple reads take the short way.'], bad: ['service'], on: ['front', 'repo'], f: [['front', 'repo', 'good', 'simple read']], note: 'AccountService / AccountServiceImpl: one implementation → drop the interface', m: ['1', '0', '4 for nothing'] },
    { tag: 'PROBLEM', n: 'Leaks', h: 'Four typical violations of the layers',
      p: ['**The transaction in the controller**: it is then open while JSON is rendered, and a slow client blocks a database connection. **An entity in the response**: lazy loading after the end of the session. **A repository that calls `commit`**: two repositories can no longer work in one transaction. **Business rules in SQL and in Java**: one of the two gets forgotten when the rule changes.',
        'Also typical: a service that calls services that call services, and a circle at the end. Decide which one owns the use case; common logic goes into the domain or into a small helper. Such rules can be **checked by a test**: ArchUnit fails the build if a class in `..web..` accesses `..persistence..`. A rule that is only in the wiki lives for about three months.'],
      c: ['warn', 'Repositories never commit. The service decides where a unit of work ends.'], bad: ['front', 'repo'], on: ['service'], note: 'noClasses().that().resideInAPackage("..web..").should().dependOnClassesThat().resideInAPackage("..persistence..")', m: ['3', 'n commits', '3'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'How these patterns are asked',
      p: ['Seldom by name: “Walk me through a request in your application.” Then name the stations and their patterns: `DispatcherServlet` (Front Controller), controller with DTOs, `@Transactional` service, repository, persistence context. Follow-up questions are predictable: why no entity in the response, why does `save` not have to be called, where is the transaction, what is the difference between DAO and repository?',
        'A small coding task is an in-memory repository with a specification, or a unit of work with `registerNew`, `registerDirty` and `commit`. For the second, remember the **order** (insert, update, delete), that a new object which is changed stays *new*, and that a new object which is deleted disappears without any SQL. After `commit` the lists are empty.'],
      c: ['tip', 'Tell the way of a request, and drop the pattern names at the right stations.'], on: ['front', 'service', 'repo', 'db'], f: [['front', 'service', 'good', 'DTO'], ['service', 'repo', 'good', 'entity'], ['repo', 'db', 'good', 'SQL']], note: 'new + changed = new   ·   new + removed = nothing   ·   loaded + changed twice = one UPDATE', m: ['1', '1 tx', '3'], hub: [['sys', 'lld-interview-framework']] },
    { tag: 'RECAP', n: 'Rules', h: 'Enterprise patterns: the rules to remember',
      p: ['The controller translates, the service coordinates and holds the transaction, the entity decides, the repository finds and stores. DTOs cross the border to the outside, entities do not.',
        'Know the names of what JPA and Spring already do for you, so that you can predict their behaviour. And leave out each layer that decides nothing.'],
      table: [['Pattern', 'One sentence'], ['Repository', 'a collection of aggregates, SQL hidden'], ['Unit of Work', 'collects changes, one commit'], ['Service Layer', 'use case and transaction boundary'], ['DTO', 'data for the wire, no behaviour'], ['Specification', 'combinable condition'], ['Front Controller', 'one entry for all requests'], ['Data Mapper', 'object and table do not know each other']],
      c: ['key', 'Translate, coordinate, decide, store: four jobs, four places.'], on: ['front', 'service', 'repo', 'db'], note: 'DispatcherServlet → @RestController → @Transactional service → Repository → persistence context', m: ['1', '1 tx', '3'] },
  ],
  code: { title: 'JAVA', name: 'Transfers.java', note: 'Repository, Unit of Work with identity map and dirty checking, Service Layer and DTO in one page of plain Java.', src: `import java.util.*;

class Account {                                               // entity: it decides what is allowed
    private final String id;
    private int cents;
    Account(String id, int cents) { this.id = id; this.cents = cents; }
    String id()  { return id; }
    int cents()  { return cents; }
    void withdraw(int c) {
        if (cents - c < 0) throw new IllegalStateException(id + " has only " + cents);
        cents -= c;
    }
    void deposit(int c) { cents += c; }
}
record AccountView(String id, String balance) {               // DTO: what the outside may see
    static AccountView of(Account a) { return new AccountView(a.id(), a.cents() / 100 + "." + String.format("%02d", a.cents() % 100)); }
}
interface Accounts { Optional<Account> byId(String id); }     // repository: the language of the domain

class Table {                                                 // stands for the database
    final Map<String, Integer> rows = new TreeMap<>();
    void sql(String s) { System.out.println("  SQL " + s); }
}
class UnitOfWork implements Accounts {
    private final Table table;
    private final Map<String, Account> identity = new LinkedHashMap<>();    // one object per row
    private final Map<String, Integer> snapshot = new HashMap<>();
    UnitOfWork(Table t) { table = t; }

    public Optional<Account> byId(String id) {
        if (identity.containsKey(id)) return Optional.of(identity.get(id));
        table.sql("select " + id);
        Integer cents = table.rows.get(id);
        if (cents == null) return Optional.empty();
        Account a = new Account(id, cents);
        identity.put(id, a);
        snapshot.put(id, cents);
        return Optional.of(a);
    }
    void commit() {
        for (Account a : identity.values())
            if (a.cents() != snapshot.get(a.id())) {          // dirty checking
                table.sql("update " + a.id() + " = " + a.cents());
                table.rows.put(a.id(), a.cents());
            }
        System.out.println("  COMMIT");
    }
}
class TransferService {                                       // use case + transaction boundary
    private final Table table;
    TransferService(Table t) { table = t; }

    AccountView transfer(String from, String to, int cents) {
        UnitOfWork uow = new UnitOfWork(table);
        Account a = uow.byId(from).orElseThrow(), b = uow.byId(to).orElseThrow();
        b.deposit(cents);
        a.withdraw(cents);                                    // may throw: then nothing is written
        System.out.println("  same object: " + (uow.byId(from).get() == a));
        uow.commit();
        return AccountView.of(a);
    }
}

public class Transfers {
    public static void main(String[] args) {
        Table table = new Table();
        table.rows.putAll(Map.of("A", 10_000, "B", 500));
        TransferService service = new TransferService(table);
        System.out.println(service.transfer("A", "B", 2_505));
        try { service.transfer("B", "A", 99_999); }
        catch (IllegalStateException e) { System.out.println("refused: " + e.getMessage()); }
        System.out.println(table.rows);
    }
}
`, out: `  SQL select A
  SQL select B
  same object: true
  SQL update A = 7495
  SQL update B = 3005
  COMMIT
AccountView[id=A, balance=74.95]
  SQL select B
  SQL select A
refused: B has only 3005
{A=7495, B=3005}` },
  codes: [{ title: 'JAVA', name: 'Specs.java', note: 'Specification: one object that filters in memory and can also be translated into SQL.', src: `import java.util.*;
import java.util.function.Predicate;

record Customer(String name, String city, int cents, boolean blocked) {}

interface Spec<T> {
    boolean isSatisfiedBy(T t);
    String sql();

    static <T> Spec<T> of(String sql, Predicate<T> p) {
        return new Spec<>() {
            public boolean isSatisfiedBy(T t) { return p.test(t); }
            public String sql() { return sql; }
        };
    }
    default Spec<T> and(Spec<T> o) { return of("(" + sql() + " and " + o.sql() + ")", t -> isSatisfiedBy(t) && o.isSatisfiedBy(t)); }
    default Spec<T> or(Spec<T> o)  { return of("(" + sql() + " or " + o.sql() + ")", t -> isSatisfiedBy(t) || o.isSatisfiedBy(t)); }
    default Spec<T> not()          { return of("not " + sql(), t -> !isSatisfiedBy(t)); }
}

public class Specs {
    static Spec<Customer> overdrawn()       { return Spec.of("cents < 0", c -> c.cents() < 0); }
    static Spec<Customer> livesIn(String x) { return Spec.of("city = ?", c -> c.city().equals(x)); }
    static Spec<Customer> blocked()         { return Spec.of("blocked", Customer::blocked); }

    public static void main(String[] args) {
        List<Customer> all = List.of(
            new Customer("Ana", "Pune", -500, false), new Customer("Ben", "Pune", 900, false),
            new Customer("Cleo", "Delhi", -100, true), new Customer("Dev", "Delhi", -700, false));

        Map<String, Spec<Customer>> uses = new LinkedHashMap<>();
        uses.put("remind", overdrawn().and(blocked().not()));
        uses.put("visit", livesIn("Pune").or(blocked()));
        uses.forEach((name, spec) -> {
            System.out.println(name + ": where " + spec.sql());
            System.out.println("  " + all.stream().filter(spec::isSatisfiedBy).map(Customer::name).toList());
        });
    }
}
`, out: `remind: where (cents < 0 and not blocked)
  [Ana, Dev]
visit: where (city = ? or blocked)
  [Ana, Ben, Cleo]` },
  { title: 'JAVA', name: 'Dispatcher.java', note: 'A mini Front Controller: common work once, a route table, one place for errors.', src: `import java.util.*;
import java.util.regex.*;

record Request(String method, String path, String user) {}
record Response(int status, String body) {}
interface Handler { Response handle(Request r, Map<String, String> vars); }

class FrontController {
    private record Route(String method, Pattern pattern, List<String> names, Handler handler) {}
    private final List<Route> routes = new ArrayList<>();

    FrontController on(String method, String template, Handler h) {
        List<String> names = new ArrayList<>();
        Matcher m = Pattern.compile("\\\\{(\\\\w+)}").matcher(template);
        while (m.find()) names.add(m.group(1));
        routes.add(new Route(method, Pattern.compile(template.replaceAll("\\\\{\\\\w+}", "([^/]+)")), names, h));
        return this;
    }
    Response dispatch(Request r) {
        if (r.user() == null) return new Response(401, "login first");       // common work, once
        boolean pathKnown = false;
        for (Route route : routes) {
            Matcher m = route.pattern().matcher(r.path());
            if (!m.matches()) continue;
            pathKnown = true;
            if (!route.method().equals(r.method())) continue;
            Map<String, String> vars = new HashMap<>();
            for (int i = 0; i < route.names().size(); i++) vars.put(route.names().get(i), m.group(i + 1));
            try { return route.handler().handle(r, vars); }
            catch (NoSuchElementException e) { return new Response(404, e.getMessage()); }
            catch (RuntimeException e) { return new Response(500, "internal error"); }   // no details outside
        }
        return pathKnown ? new Response(405, "method not allowed") : new Response(404, "no such page");
    }
}

public class Dispatcher {
    public static void main(String[] args) {
        Map<String, String> items = Map.of("7", "pen");
        FrontController front = new FrontController()
            .on("GET", "/items/{id}", (r, v) -> new Response(200,
                Optional.ofNullable(items.get(v.get("id"))).orElseThrow(() -> new NoSuchElementException("no item " + v.get("id")))))
            .on("GET", "/fail", (r, v) -> { throw new IllegalStateException("secret detail"); });

        for (Request r : List.of(new Request("GET", "/items/7", "ana"), new Request("GET", "/items/8", "ana"),
                new Request("DELETE", "/items/7", "ana"), new Request("GET", "/fail", "ana"),
                new Request("GET", "/nothing", "ana"), new Request("GET", "/items/7", null)))
            System.out.println(r.method() + " " + r.path() + " -> " + front.dispatch(r));
    }
}
`, out: `GET /items/7 -> Response[status=200, body=pen]
GET /items/8 -> Response[status=404, body=no item 8]
DELETE /items/7 -> Response[status=405, body=method not allowed]
GET /fail -> Response[status=500, body=internal error]
GET /nothing -> Response[status=404, body=no such page]
GET /items/7 -> Response[status=401, body=login first]` }],
  quiz: [['Which class of Spring MVC is the Front Controller?', ['`@RestController`', '`DispatcherServlet`', '`ViewResolver`'], 1, 'It receives all requests and finds the handler.'], ['Why is `save` not needed for a loaded JPA entity in a transaction?', ['The persistence context is a unit of work with dirty checking', 'Hibernate saves after each setter', 'The database watches the object'], 0, 'At the flush changed entities are compared with their snapshot.'], ['Where does the rule “no overdraft” belong?', ['In the controller', 'In the DTO', 'In `Account.withdraw`'], 2, 'There it holds for every caller.']],
  cheat: ['Repository: collection of aggregates; interface in the domain. DAO: one per table.', 'Unit of Work: new / dirty / removed, one commit. JPA: `EntityManager`.', 'Identity Map: one object per row per unit of work (first-level cache).', 'Service Layer: use case, transaction, authorisation; rules live in the entity.', 'DTO: record per request/response; never expose entities (leaks, mass assignment).', 'Specification: combinable conditions, translated to SQL by Spring Data.', 'Front Controller: `DispatcherServlet`.', 'Data Mapper (JPA) vs Active Record (`account.save()`).', 'Repositories never commit.'],
}),
'dp-in-jdk-spring': lesson({
  min: 22,
  learn: ['Name one JDK and one Spring example for each of the 23 patterns', 'Recognise a pattern by its signature: what it takes, holds and returns', 'Explain what a Spring bean, a proxy and a template have to do with patterns', 'Tell apart the examples that are often confused in interviews', 'Judge when naming a pattern helps and when it is only decoration'],
  met: ['Patterns seen', 'JDK examples', 'Spring examples'],
  boxes: [['you', 'Your code', 'user', 'calls and implements'], ['jdk', 'JDK', 'layers', 'collections, I/O, concurrency'], ['spring', 'Spring', 'sparkle', 'container, proxies, templates'], ['sig', 'The signature', 'search', 'how to recognise it']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'THE 23', c: ['5 creational', '7 structural', '11 behavioural'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“Which patterns have you used?”',
      p: ['It is one of the most frequent questions in Java interviews, and the usual answer is “Singleton and Factory”. Yet everyone who has read a file with `new BufferedReader(new InputStreamReader(in))`, sorted a list and written `@Transactional` has used Decorator, Adapter, Strategy and Proxy in one morning. They only did not have the names at hand.',
        'This lesson is the map: all 23 patterns with the places where you have met them. The aim is not a list to learn by heart. You should be able to look at a method signature and say what is going on. A class that takes an interface in its constructor and **implements the same interface** is a wrapper; what remains is the question which kind.'],
      c: ['key', 'You have used most of the 23 patterns. Learn to recognise them by their signature.'], on: ['you'], dim: ['jdk', 'spring'], note: 'new BufferedReader(new InputStreamReader(System.in)).lines().sorted(byLength).forEach(…)', m: ['2 of 23', '?', '?'], hub: [['py', 'dp-intro'], ['sys', 'lld-interview-framework']] },
    { tag: 'CONCEPT', n: 'Creational', h: 'Creational: who calls `new`?',
      p: ['**Factory Method** in the strict sense is a method that a subclass overrides: `Collection.iterator()`, `ThreadFactory.newThread`. **Static factories** such as `List.of`, `Optional.of` or `LocalDate.of` are a relative with the same benefit: a name, a cached or a hidden class. **Abstract Factory** creates a family of matching objects: `Connection` creates `Statement`, `PreparedStatement` and `Blob` of the same driver.',
        '**Builder**: `HttpRequest.newBuilder().uri(…).build()`, `Stream.builder()`; `StringBuilder` is a builder in the wider sense. **Prototype**: `Object.clone()`, `ArrayList` copy constructors. **Singleton**: `Runtime.getRuntime()`, `Collections.emptyList()` (always the same object). `Calendar.getInstance()` in contrast creates a new object at every call, whatever its name suggests.'],
      table: [['Pattern', 'JDK', 'Spring'], ['Singleton', '`Runtime.getRuntime()`', 'singleton scope (per container)'], ['Factory Method', '`Collection.iterator()`', '`FactoryBean.getObject()`, `@Bean`'], ['Abstract Factory', '`java.sql.Connection`', '`BeanFactory` (in a wider sense)'], ['Builder', '`HttpRequest.newBuilder()`', '`UriComponentsBuilder`, `RestClient.builder()`'], ['Prototype', '`Object.clone()`', 'prototype scope (name only)']],
      c: ['warn', '`Calendar.getInstance()` is a factory and not a singleton.'], on: ['jdk', 'spring'], note: 'Runtime.getRuntime() == Runtime.getRuntime()  → true     Calendar.getInstance() == …  → false', m: ['5', '5', '5'], hub: [['py', 'creational-patterns']] },
    { tag: 'CONCEPT', n: 'Structural', h: 'Structural: what wraps what?',
      p: ['**Adapter** changes the interface: `InputStreamReader` makes a `Reader` from an `InputStream`, `Arrays.asList` a `List` from an array. **Decorator** keeps the interface and adds something: `BufferedInputStream`, `Collections.synchronizedList`. **Proxy** keeps the interface and controls access: `java.lang.reflect.Proxy`, RMI stubs. **Facade** offers a simple entry to something large: `HttpClient`, `Files`.',
        '**Composite** treats part and whole alike: a Swing `Container` is a `Component`; `Path` or a `CompletableFuture.allOf` have traits of it. **Bridge** separates an abstraction from the implementation: JDBC API and driver, SLF4J and Logback. **Flyweight** shares immutable values: `Integer.valueOf(127)`, the string pool, `Boolean.TRUE`.'],
      table: [['Pattern', 'JDK', 'Spring'], ['Adapter', '`InputStreamReader`, `Arrays.asList`', '`HandlerAdapter`'], ['Bridge', 'JDBC API ↔ driver', '`PlatformTransactionManager` ↔ JPA, JDBC'], ['Composite', '`java.awt.Container`', '`CompositeCacheManager`'], ['Decorator', '`BufferedInputStream`', '`ContentCachingRequestWrapper`'], ['Facade', '`Files`, `HttpClient`', '`JdbcTemplate`, Boot starters'], ['Flyweight', '`Integer.valueOf`, string pool', '—'], ['Proxy', '`java.lang.reflect.Proxy`', '`@Transactional`, `@Async`, `@Cacheable`']],
      c: ['key', 'New interface: Adapter. Same interface + more: Decorator. Same interface + control: Proxy.'], on: ['jdk', 'spring'], note: 'Reader r = new BufferedReader(          // Decorator\n    new InputStreamReader(in, UTF_8));  // Adapter', m: ['12', '12', '11'], hub: [['py', 'structural-patterns']] },
    { tag: 'CONCEPT', n: 'Behavioural 1', h: 'Behavioural: passing requests and hiding traversal',
      p: ['**Chain of Responsibility**: servlet filters, parent handlers of `java.util.logging`, class loaders. **Command**: `Runnable` and `Callable`, handed to an `ExecutorService`. **Iterator**: every collection, `Scanner`, `ResultSet` in its own dialect. **Interpreter**: `java.util.regex.Pattern`; in Spring the expression language SpEL.',
        '**Mediator**: an `ExecutorService` stands between those who submit tasks and the threads, and the `DispatcherServlet` between the web components. **Memento**: a serialised object, `HttpSession` persistence, a database savepoint: `Savepoint sp = con.setSavepoint(); con.rollback(sp)`. The caller holds the `Savepoint` and can do nothing with it except give it back, which is exactly the role of the caretaker.'],
      table: [['Pattern', 'JDK', 'Spring'], ['Chain', 'servlet filters, JUL', '`FilterChainProxy`, interceptors'], ['Command', '`Runnable`, `Callable`', '`@Async` tasks, `CommandLineRunner`'], ['Interpreter', '`regex.Pattern`', 'SpEL'], ['Iterator', '`Iterator`, `Spliterator`', '`CompositeIterator`'], ['Mediator', '`ExecutorService`', '`DispatcherServlet`'], ['Memento', '`Savepoint`', '`TransactionStatus.createSavepoint()`']],
      c: ['tip', 'JDBC `Savepoint` is the cleanest Memento in the JDK: opaque and only useful to its creator.'], on: ['jdk', 'spring'], note: 'Savepoint sp = con.setSavepoint();   …   con.rollback(sp);', m: ['18', '18', '17'], hub: [['py', 'behavioural-patterns']] },
    { tag: 'CONCEPT', n: 'Behavioural 2', h: 'Behavioural: exchanging, reacting, filling in',
      p: ['**Observer**: `Flow.Subscriber`, `PropertyChangeListener`, Swing listeners; in Spring `@EventListener`. **State**: `Thread.State`, `CompletableFuture` inside, a JPA entity. **Strategy**: `Comparator`, `RejectedExecutionHandler`, `PasswordEncoder`. **Template Method**: `AbstractList`, `HttpServlet.service`, `OncePerRequestFilter`.',
        '**Visitor**: `FileVisitor`, `ElementVisitor`; in Spring `BeanDefinitionVisitor`. With that all eleven behavioural patterns are placed. If you must choose one example per pattern for an interview, take one whose *code you can write down*, for the next question will be “show me”.'],
      table: [['Pattern', 'JDK', 'Spring'], ['Observer', '`Flow`, `PropertyChangeSupport`', '`@EventListener`'], ['State', '`Thread.State`', 'Spring Statemachine'], ['Strategy', '`Comparator`', '`PasswordEncoder`, `CacheManager`'], ['Template Method', '`AbstractList`, `HttpServlet`', '`OncePerRequestFilter`, `AbstractApplicationContext`'], ['Visitor', '`FileVisitor`', '`BeanDefinitionVisitor`']],
      c: ['key', 'Prepare one example per pattern that you can write from memory.'], on: ['jdk', 'spring'], note: 'list.sort(byAge)  ·  Files.walkFileTree(p, visitor)  ·  publisher.subscribe(subscriber)', m: ['23', '23', '22'], hub: [['py', 'behavioural-patterns-2']] },
    { tag: 'SOLUTION', n: 'Signatures', h: 'Recognising a pattern by its signature',
      p: ['You can often name a pattern without knowing the documentation. Ask three questions. What does the **constructor** take? What does the class **implement**? What does the method **return**? `class X implements Reader` with a constructor `X(Reader r)`: wrapper with the same type. `X implements Reader`, constructor `X(InputStream in)`: adapter.',
        'Methods speak as well. `T create()` in an interface: factory. All methods return `this` or the builder type, and one is called `build()`: builder. A parameter of a functional interface that is called **now**: strategy; one that is **stored** and called at each change: observer; one that is stored and called **once later**: command. An abstract class with a `final` method that calls abstract ones: template method.'],
      table: [['You see', 'It is probably'], ['implements A, constructor takes A', 'Decorator or Proxy'], ['implements A, constructor takes B', 'Adapter'], ['implements A, holds `List<A>`', 'Composite'], ['method takes a function, calls it now', 'Strategy'], ['method stores a function, calls it often', 'Observer'], ['`final` method calls abstract ones', 'Template Method'], ['`accept(Visitor)`', 'Visitor']],
      c: ['tip', 'Look at constructor, `implements` and return type. That identifies most patterns in seconds.'], on: ['sig', 'jdk'], f: [['sig', 'jdk', 'good', 'read the types']], note: 'public BufferedReader(Reader in)        public InputStreamReader(InputStream in)', m: ['23', '23', '22'] },
    { tag: 'CASE', n: 'java.io', h: 'One line of `java.io`, three patterns',
      p: ['`new BufferedReader(new InputStreamReader(new GZIPInputStream(Files.newInputStream(p)), UTF_8))`. From inside to outside: `Files.newInputStream` is a **static factory** in a **facade** and returns a hidden class. `GZIPInputStream` is a **decorator**, a stream from a stream. `InputStreamReader` is the **adapter** from bytes to characters. `BufferedReader` is a decorator again, now in the world of characters.',
        '`InputStream` itself contains the **template method**: `read(byte[])` calls the abstract `read()`. This also explains the well-known weakness of the design: the decorators have to be combined by hand in the right order, and a forgotten buffer costs a system call for each byte. That is why Java 11 added `Files.readString` and `Files.newBufferedReader`, a facade for the normal case.'],
      c: ['key', 'Decorators give flexibility, the facade gives the normal case. Good libraries offer both.'], on: ['jdk'], o: { mem: { c: ['BufferedReader: Decorator', 'InputStreamReader: Adapter', 'GZIPInputStream: Decorator', 'Files.newInputStream: Factory'], hl: [1] } }, note: 'Files.readString(p)   // Facade over all of it', m: ['5 in one line', '5', '0'] },
    { tag: 'CASE', n: 'Collections', h: 'The collections: a pattern museum',
      p: ['`Collections.unmodifiableList(l)` is a **decorator** (some say protection proxy) that refuses writing; `synchronizedList` adds locking. `Arrays.asList(array)` is an **adapter**: writing goes through to the array, and `add` fails, because an array cannot grow. `List.of()` returns the same empty object each time, a **flyweight**. `AbstractList` is the **template method**, `iterator()` the **factory method** that creates an **iterator**.',
        '`Collections.sort` uses a **strategy**. `subList` and `keySet` are views, that is adapters on a part of the original. `EnumSet.of` is a **static factory** that chooses between two hidden classes according to the size of the enum: up to 64 constants `RegularEnumSet` with a `long`, above that `JumboEnumSet`. The caller learns nothing about this, which was the purpose.'],
      c: ['tip', '`EnumSet.of` returns one of two hidden classes: the best argument for factories.'], on: ['jdk'], note: 'EnumSet.of(MONDAY).getClass().getSimpleName()  → RegularEnumSet', m: ['8', '8', '0'] },
    { tag: 'CASE', n: 'Container', h: 'The Spring container: factory, singleton, registry',
      p: ['`ApplicationContext` is first of all a **factory** with a registry of singletons: `getBean(X.class)` creates on demand and returns the same object. But a Spring **singleton** is one object *per container and bean name*, not per class loader. Two `@Bean` methods of the same type give two objects, and nobody prevents `new`. The class stays testable, and that is why this singleton is harmless and the one from the book is not.',
        'The **prototype** scope copies nothing in spite of its name: each request simply creates a new object. `FactoryBean<T>` is a bean that produces another one; `getBean("x")` returns its product, `getBean("&x")` the factory. `BeanPostProcessor` may replace each bean after its creation, and at that point the proxies are born.'],
      c: ['warn', 'Spring’s singleton: one per container and bean name. Not one per JVM.'], on: ['spring', 'you'], f: [['you', 'spring', 'good', 'getBean'], ['spring', 'you', 'good', 'same object']], note: '@Bean Clock utc() {…}   @Bean Clock local() {…}   // two “singletons” of type Clock', m: ['4', '0', '4'] },
    { tag: 'CASE', n: 'Proxies', h: '`@Transactional` is the Proxy pattern',
      p: ['For a bean with `@Transactional`, `@Cacheable`, `@Async` or `@PreAuthorize`, Spring puts a **proxy** in the container instead of your object. The proxy has the same type (CGLIB creates a subclass, a JDK proxy implements the interface), runs a **chain** of interceptors and then calls your method. Each interceptor is an *around* link: open the transaction, `proceed()`, commit.',
        'Knowing the pattern explains the behaviour. `this.save()` inside the class goes past the proxy, so no transaction starts. `private` and `final` methods cannot be overridden and are not intercepted. And in the debugger the class is called `OrderService$$SpringCGLIB$$0`. Who says “Spring does magic” has not recognised the proxy.'],
      c: ['key', 'Annotation + proxy + interceptor chain. A self-call does not go through the proxy.'], on: ['spring', 'you'], f: [['you', 'spring', 'good', 'proxy.save()'], ['spring', 'you', 'good', 'target.save()']], note: 'proxy → TransactionInterceptor → CacheInterceptor → target', m: ['2', '0', '2'] },
    { tag: 'CASE', n: 'Spring MVC', h: 'A request passes nine patterns',
      p: ['Servlet filters (**Chain**) → `DispatcherServlet` (**Front Controller**, **Mediator**) → `HandlerMapping` (**Strategy**) → `HandlerAdapter` (**Adapter**, because handlers can be methods, servlets or functions) → argument resolvers and message converters (**Strategy**, chosen by a **Chain**) → your controller, which calls a **Proxy** of the service → repository (**Repository**, generated through a **Proxy**).',
        'On the way back a view may be found by `ViewResolver` (**Strategy**), and exceptions go through a list of `HandlerExceptionResolver`s (**Chain**). `HttpServlet.service` below it all is the **Template Method**. If you can draw this route on a whiteboard with the names, you have answered three interview questions at once.'],
      c: ['tip', 'Draw the request route with the pattern names. It answers MVC and pattern questions together.'], on: ['you', 'spring'], note: 'Filter chain → DispatcherServlet → HandlerMapping → HandlerAdapter → controller → @Transactional proxy → repository', m: ['9', '1', '8'] },
    { tag: 'PROBLEM', n: 'Mix-ups', h: 'Popular wrong answers',
      p: ['“`StringBuilder` is the Builder pattern.” Only in the wide sense: it builds step by step, but there is no separation of director and representation; `HttpRequest.newBuilder` is the better example. “`Calendar.getInstance` is a singleton”: no, a factory. “`Collections.unmodifiableList` makes a copy”: no, it is a decorator around the original, whose changes remain visible; `List.copyOf` copies.',
        '“`@Autowired` is a pattern.” Dependency injection is a principle for wiring, a form of inversion of control, and not one of the 23. “Integer caching means that `==` works”: only from −128 to 127 (flyweight), and nobody should rely on it. “MVC is a GoF pattern”: it is older (Smalltalk, 1979) and itself consists of Observer, Strategy and Composite.'],
      c: ['warn', '`unmodifiableList` is a view: changes to the original show through. `List.copyOf` is a copy.'], bad: ['you'], on: ['jdk'], note: 'var view = Collections.unmodifiableList(l);  l.add("x");  view.contains("x")  → true', m: ['23', '–', '–'] },
    { tag: 'TRADE-OFF', n: 'Names', h: 'When the name helps and when it is decoration',
      p: ['A pattern name is worth its price in **conversation**: “make it a decorator” replaces five minutes of explanation. In class names it is useful when it tells the reader something: `RetryingClient` is better than `ClientDecorator`, and `OrderStateFactoryManager` says nothing at all. The JDK writes `Comparator`, not `ComparisonStrategy`.',
        'Several patterns have almost vanished in the language. Strategy, Command and Template Method are often a lambda, Iterator is the for-each loop, Visitor a `switch` over sealed types, Singleton an enum or a bean. That does not make the knowledge useless: the **forces** behind them, what varies and what should remain stable, are the same. Patterns are answers. Always name the question first.'],
      c: ['key', 'Name the problem first, then the pattern. Without a problem a pattern is only extra code.'], on: ['you', 'sig'], v: 'Java 21', table: [['Pattern', 'Today often'], ['Strategy, Command', 'lambda'], ['Iterator', 'for-each, Stream'], ['Visitor', 'sealed + `switch`'], ['Singleton', 'enum, Spring bean'], ['Observer', '`@EventListener`, Reactor'], ['Prototype', 'record + `with`-style copy']], note: 'RetryingClient  ✓     AbstractClientDecoratorFactory  ✗', m: ['23', '–', '–'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'An answer that does not sound memorised',
      p: ['For “which patterns do you use?”, take three from your own project and tell each in three sentences: problem, pattern, consequence. “We had five payment providers with different SDKs. Each has an adapter to our `PaymentGateway`, and a map selects one by country. A sixth provider was one class and no change in the checkout.” Adapter and Strategy, without a definition.',
        'Follow-ups test the borders: Decorator or Proxy? Strategy or State? Factory Method or Abstract Factory? Answer by **intent**, since the diagrams are often the same. And have one example where a pattern was wrong: “we had a visitor for two operations on three types and replaced it by a `switch`”. That shows judgement, which is what the question is about.'],
      c: ['tip', 'Problem, pattern, consequence: three sentences per example from your own project.'], on: ['you', 'jdk', 'spring', 'sig'], note: '“five SDKs → Adapter + Strategy map → sixth provider = one class”', m: ['3 of your own', '1 each', '1 each'] },
    { tag: 'RECAP', n: 'Rules', h: 'Patterns in the JDK and Spring: the map',
      p: ['Read signatures: same interface in and out means wrapper, a foreign one means adapter, a function called now is a strategy, a function kept is an observer or a command.',
        'Spring in one sentence: a factory creates singletons, post-processors wrap them in proxies, templates run the fixed course, and strategies are injected as beans.'],
      table: [['Pattern', 'Remember'], ['Decorator', '`BufferedInputStream`'], ['Adapter', '`InputStreamReader`'], ['Proxy', '`@Transactional`'], ['Strategy', '`Comparator`'], ['Template Method', '`AbstractList`, `JdbcTemplate` (callback)'], ['Flyweight', '`Integer.valueOf`'], ['Memento', '`Savepoint`'], ['Chain', '`FilterChainProxy`']],
      c: ['key', 'One example per pattern that you can write down beats a list of 23 names.'], on: ['you', 'jdk', 'spring', 'sig'], note: 'constructor + implements + return type = pattern', m: ['23', '23', '22'] },
  ],
  code: { title: 'JAVA', name: 'JdkPatterns.java', note: 'Small proofs for claims about the JDK: view or copy, shared or new, adapter or decorator.', src: `import java.io.*;
import java.nio.charset.StandardCharsets;
import java.time.DayOfWeek;
import java.util.*;

public class JdkPatterns {
    static void show(String what, Object value) { System.out.printf("%-34s %s%n", what, value); }

    public static void main(String[] args) throws IOException {
        // Singleton or factory?
        show("Runtime: always the same", Runtime.getRuntime() == Runtime.getRuntime());
        show("Calendar.getInstance: the same", Calendar.getInstance() == Calendar.getInstance());

        // Flyweight
        show("valueOf(127) shared", Integer.valueOf(127) == Integer.valueOf(127));
        show("valueOf(128) shared", Integer.valueOf(128) == Integer.valueOf(128));
        show("List.of() shared", List.of() == List.of());

        // Factory with hidden classes
        show("EnumSet.of(MONDAY)", EnumSet.of(DayOfWeek.MONDAY).getClass().getSimpleName());

        // Adapter: a List interface over an array
        String[] array = {"b", "a"};
        List<String> adapter = Arrays.asList(array);
        adapter.set(0, "z");
        show("asList writes through", array[0]);
        try { adapter.add("x"); } catch (UnsupportedOperationException e) { show("asList cannot grow", "refused"); }

        // Decorator (a view) against a copy
        List<String> original = new ArrayList<>(List.of("one"));
        List<String> view = Collections.unmodifiableList(original), copy = List.copyOf(original);
        original.add("two");
        show("view / copy after add", view.size() + " / " + copy.size());

        // Decorator + adapter in java.io
        byte[] bytes = "h\\u00e9llo\\nworld".getBytes(StandardCharsets.UTF_8);
        try (BufferedReader in = new BufferedReader(                       // decorator: Reader -> Reader
                new InputStreamReader(                                     // adapter: InputStream -> Reader
                    new ByteArrayInputStream(bytes), StandardCharsets.UTF_8))) {
            show("bytes / chars in line 1", 6 + " / " + in.readLine().length());
        }
    }
}
`, out: `Runtime: always the same           true
Calendar.getInstance: the same     false
valueOf(127) shared                true
valueOf(128) shared                false
List.of() shared                   true
EnumSet.of(MONDAY)                 RegularEnumSet
asList writes through              z
asList cannot grow                 refused
view / copy after add              2 / 1
bytes / chars in line 1            6 / 5` },
  codes: [{ title: 'JAVA', name: 'Recogniser.java', note: 'The signature test as a program: constructor parameter against implemented types.', src: `import java.io.*;
import java.util.*;

public class Recogniser {
    /** Looks for a public constructor whose first parameter is a supertype of the class, or another stream-like type. */
    static String classify(Class<?> c) {
        boolean adapter = false;
        for (var k : c.getConstructors()) {
            if (k.getParameterCount() == 0) continue;
            Class<?> p = k.getParameterTypes()[0];
            if (p.isPrimitive() || p.isArray() || p == String.class || p == File.class) continue;
            if (p.isAssignableFrom(c)) return "wrapper: takes and is a " + p.getSimpleName();
            if (p == InputStream.class || p == OutputStream.class || p == Reader.class) adapter = true;
        }
        return adapter ? "adapter: takes a foreign type" : "neither";
    }
    public static void main(String[] args) {
        for (Class<?> c : List.of(BufferedReader.class, InputStreamReader.class, OutputStreamWriter.class,
                BufferedInputStream.class, PushbackReader.class, StringReader.class))
            System.out.printf("%-20s %s%n", c.getSimpleName(), classify(c));
    }
}
`, out: `BufferedReader       wrapper: takes and is a Reader
InputStreamReader    adapter: takes a foreign type
OutputStreamWriter   adapter: takes a foreign type
BufferedInputStream  wrapper: takes and is a InputStream
PushbackReader       wrapper: takes and is a Reader
StringReader         neither` },
  { title: 'JAVA', name: 'SpringPatterns.java', lib: 'Spring Framework 7.1', note: 'Singleton per bean name, FactoryBean with &, and a proxy that a self-call goes past.', src: `import java.util.*;
import org.springframework.aop.framework.ProxyFactory;
import org.springframework.aop.support.AopUtils;
import org.springframework.beans.factory.FactoryBean;
import org.springframework.context.annotation.*;
import org.aopalliance.intercept.MethodInterceptor;

class Greeting {
    final String text;
    Greeting(String t) { text = t; }
}
class GreetingFactory implements FactoryBean<Greeting> {
    public Greeting getObject() { return new Greeting("from the factory"); }
    public Class<?> getObjectType() { return Greeting.class; }
}
class Orders {
    public String place()     { return "placed, " + this.audit(); }        // self-call
    public String audit()     { return "audited"; }
}

@Configuration
class Config {
    @Bean Greeting morning() { return new Greeting("good morning"); }
    @Bean Greeting evening() { return new Greeting("good evening"); }
    @Bean GreetingFactory made() { return new GreetingFactory(); }
    @Bean @Scope("prototype") Orders orders() {
        ProxyFactory pf = new ProxyFactory(new Orders());                  // what a BeanPostProcessor does for you
        pf.setProxyTargetClass(true);
        pf.addAdvice((MethodInterceptor) call -> {
            System.out.println("  > " + call.getMethod().getName());
            Object result = call.proceed();
            System.out.println("  < " + call.getMethod().getName());
            return result;
        });
        return (Orders) pf.getProxy();
    }
}

public class SpringPatterns {
    public static void main(String[] args) {
        try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
            System.out.println("same name, same object: " + (ctx.getBean("morning") == ctx.getBean("morning")));
            System.out.println("beans of type Greeting: " + new TreeSet<>(ctx.getBeansOfType(Greeting.class).keySet()));
            System.out.println("made:  " + ctx.getBean("made").getClass().getSimpleName());
            System.out.println("&made: " + ctx.getBean("&made").getClass().getSimpleName());
            System.out.println("prototype, new object: " + (ctx.getBean("orders") != ctx.getBean("orders")));
            Orders o = ctx.getBean(Orders.class);
            System.out.println("proxy: " + AopUtils.isCglibProxy(o) + ", still an Orders: " + (o instanceof Orders));
            System.out.println(o.place());                                 // audit is not intercepted
            System.out.println(o.audit());
        }
    }
}
`, out: `same name, same object: true
beans of type Greeting: [evening, made, morning]
made:  Greeting
&made: GreetingFactory
prototype, new object: true
proxy: true, still an Orders: true
  > place
  < place
placed, audited
  > audit
  < audit
audited` }],
  quiz: [['A class implements `Reader` and takes an `InputStream`. Which pattern?', ['Decorator', 'Adapter', 'Composite'], 1, 'The type goes in as one interface and comes out as another.'], ['Which pattern is behind `@Transactional`?', ['Proxy', 'Prototype', 'Memento'], 0, 'With a chain of interceptors inside the proxy.'], ['What is a Spring singleton?', ['One object per JVM', 'One object per class', 'One object per container and bean name'], 2, 'Two bean definitions of one type give two objects.']],
  cheat: ['Same interface in and out: Decorator (adds) or Proxy (controls). Foreign in: Adapter.', 'Function called now: Strategy. Kept and called often: Observer. Kept and called once: Command.', '`java.io`: Decorator + Adapter; `Files` is the Facade.', '`Integer.valueOf` −128…127: Flyweight. `Calendar.getInstance`: factory, not singleton.', '`unmodifiableList` = view; `List.copyOf` = copy.', 'Spring: factory + singletons per name, proxies by post-processors, templates with callbacks, strategies as beans.', '`FactoryBean`: `getBean("x")` = product, `getBean("&x")` = factory.', 'Interview: problem, pattern, consequence from your own project.'],
}),
};
