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
};
