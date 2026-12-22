export default {
'spring-data-repositories': [
  ['m', 'Who implements the methods of `interface Products extends JpaRepository<Product, Long>`?', ['The Java compiler generates a class', 'A JDK proxy that delegates to `SimpleJpaRepository`', 'Hibernate writes a .class file', 'You must write `ProductsImpl`'], 1, 'The factory creates the proxy at start-up; the shared class does the CRUD work.'],
  ['m', 'What is `JpaRepository` able to do that `CrudRepository` is not?', ['Store entities', 'Delete by id', 'Flush, getReferenceById, deleteAllInBatch, results as List', 'Count rows'], 2, 'It adds JPA-specific methods and list variants; CRUD exists in both.'],
  ['m', 'What does `CrudRepository.findAll()` return?', ['Iterable', 'Set', 'Stream', 'Page'], 0, 'ListCrudRepository and JpaRepository return a List instead.'],
  ['m', 'By what does `save` decide between persist and merge?', ['By a SELECT in every case', 'By the name of the entity', 'By the HTTP method', 'By `isNew`: version or id is null'], 3, 'A wrapper @Version is checked first, otherwise the id; Persistable overrides both.'],
  ['m', '`save(detached)` returned an object. Which one should you continue to use?', ['The one you passed in', 'The returned one', 'Both are identical', 'Neither, load it again'], 1, 'merge copies onto a managed instance and returns that one.'],
  ['m', 'An entity has an id assigned by you and no version. What does `save` of a new object send?', ['Only INSERT', 'Only UPDATE', 'SELECT, then INSERT', 'INSERT, then SELECT'], 2, 'The set id looks “not new”, so merge looks for the row first.'],
  ['m', 'Which is a clean way to avoid that SELECT?', ['`Persistable` with your own `isNew()`', 'Calling `flush()` first', '`@Transactional(readOnly = true)`', 'A `Slice`'], 0, 'A @Version field of a wrapper type works as well.'],
  ['m', 'In a transaction you load an entity and call a setter. No `save` follows. What happens at commit?', ['Nothing', 'An exception', 'The change is lost with a warning', 'An UPDATE is sent'], 3, 'Dirty checking compares managed entities with their snapshot.'],
  ['m', 'Why does a `Page` usually need two SQL statements?', ['One per half of the page', 'One for the rows, one for the total count', 'One to lock, one to read', 'One for the sorting'], 1, 'Without the total a Slice is enough.'],
  ['m', 'How does `Slice` find out whether there is a next page?', ['With a count query', 'By asking the client', 'By loading one row more than requested', 'It does not know'], 2, 'The additional row is not passed on in the content.'],
  ['m', '`PageRequest.of(1, 20)` is which page?', ['The second one', 'The first one', 'Page with one row', 'An invalid request'], 0, 'Page numbers start at 0.'],
  ['m', 'What does `deleteById` do in Spring Data JPA 4 if the id does not exist?', ['EmptyResultDataAccessException', 'It deletes everything', 'It returns false', 'Nothing, without an exception'], 3, 'Since Spring Data 3 the unknown id is ignored silently.'],
  ['m', 'What does `getReferenceById(7L)` do?', ['Loads the row with a lock', 'Returns a lazy proxy without a query', 'Returns an Optional', 'Refreshes the row from the database'], 1, 'Good for setting a foreign key; the first getter loads the row or fails.'],
  ['m', 'A fragment interface is called `CountrySearch`. What must its implementation be called by default?', ['CountrySearchCustom', 'DefaultCountrySearch', 'CountrySearchImpl', 'CountriesProxy'], 2, 'The suffix Impl is what the scan looks for.'],
  ['m', 'What is `@NoRepositoryBean` for?', ['Base interfaces for which no bean should be created', 'Repositories without a table', 'Read-only transactions', 'Disabling the cache'], 0, 'Otherwise Spring would try to build a repository for the generic type.'],
  ['m', 'Which transaction setting do the reading methods of `SimpleJpaRepository` have?', ['None', 'REQUIRES_NEW', 'SERIALIZABLE', '`readOnly = true`'], 3, 'The class is annotated readOnly; the changing methods override it.'],
  ['m', 'Why does `hibernate.jdbc.batch_size` have no effect with `GenerationType.IDENTITY`?', ['IDENTITY is not standard', 'Hibernate needs each generated key at once, so it must insert row by row', 'The driver forbids it', 'Batches exist only for updates'], 1, 'With a sequence the ids are known beforehand and inserts can be collected.'],
  ['m', 'What is the difference between `deleteAll()` and `deleteAllInBatch()`?', ['None', 'The second one is asynchronous', 'The first loads and deletes one by one, the second sends a single DELETE', 'The first one also drops the table'], 2, 'The batch variant ignores cascades and entity callbacks.'],
  ['m', 'Which exception type do repositories throw for database errors?', ['Subclasses of `DataAccessException`', 'Always `SQLException`', '`IOException`', '`PersistenceException` only'], 0, 'The proxy translates the exceptions of JPA and JDBC into Spring’s unchecked hierarchy.'],
  ['m', 'In domain-driven design, for what do you create a repository?', ['For each table', 'For each column family', 'For each controller', 'For each aggregate root'], 3, 'Order lines are reached through their order and need no repository of their own.'],
  ['o', `import java.util.*;
import org.springframework.data.domain.*;

public class Main {
  public static void main(String[] args) throws Exception {
    Pageable p = PageRequest.of(2, 10, Sort.by("name"));
    System.out.println(p.getOffset() + " " + p.next().getPageNumber() + " " + p.previousOrFirst().getPageNumber());
  }
}`, ['20 3 1', '2 3 1', '30 3 0', '10 2 1'], 0, 'Page 2 is the third page, so 2 · 10 rows are skipped.', {lib: 'Spring Data JPA 4.2'}],
  ['o', `import java.util.*;
import org.springframework.data.domain.*;

public class Main {
  public static void main(String[] args) throws Exception {
    Page<String> page = new PageImpl<>(List.of("a", "b"), PageRequest.of(1, 2), 5);
    System.out.println(page.getTotalPages() + " " + page.isFirst() + " " + page.hasNext() + " " + page.getNumberOfElements());
  }
}`, ['2 false true 5', '5 false false 2', '3 false true 2', '3 true true 2'], 2, 'Five elements in twos make three pages; number 1 is the middle one.', {lib: 'Spring Data JPA 4.2'}],
  ['o', `import java.util.*;
import org.springframework.data.domain.*;

public class Main {
  public static void main(String[] args) throws Exception {
    Sort s = Sort.by("city").and(Sort.by(Sort.Direction.DESC, "rent", "id"));
    System.out.println(s);
  }
}`, ['city: ASC,rent: ASC,id: DESC', 'city: ASC,rent: DESC,id: DESC', 'rent: DESC,id: DESC,city: ASC', 'city: DESC,rent: DESC,id: DESC'], 1, 'The direction applies to all properties of that Sort.by call; and() appends.', {lib: 'Spring Data JPA 4.2'}],
  ['o', `import java.util.*;
import org.springframework.data.domain.*;

public class Main {
  public static void main(String[] args) throws Exception {
    Slice<Integer> s = new SliceImpl<>(List.of(1, 2, 3), PageRequest.of(0, 3), true);
    System.out.println(s.map(x -> x * 10).getContent() + " " + s.hasNext() + " " + (s instanceof Page));
  }
}`, ['[1, 2, 3] true false', '[10, 20, 30] false false', '[10, 20, 30] true true', '[10, 20, 30] true false'], 3, 'map keeps the paging data; a Slice knows no total and is not a Page.', {lib: 'Spring Data JPA 4.2'}],
  ['o', `import java.util.*;
import org.springframework.data.domain.*;

public class Main {
  public static void main(String[] args) throws Exception {
    try { PageRequest.of(0, 0); System.out.println("ok"); }
    catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }
    System.out.println(Pageable.unpaged().isPaged());
  }
}`, ['Page size must not be less than one\nfalse', 'ok\nfalse', 'Page size must not be less than one\ntrue', 'ok\ntrue'], 0, 'A size of 0 is refused; unpaged() means “everything”.', {lib: 'Spring Data JPA 4.2'}],
  ['o', `import org.springframework.data.repository.*;
import org.springframework.data.jpa.repository.JpaRepository;

public class Main {
  public static void main(String[] args) throws Exception {
    System.out.println(CrudRepository.class.isAssignableFrom(JpaRepository.class));
    System.out.println(CrudRepository.class.isAssignableFrom(PagingAndSortingRepository.class));
    System.out.println(Repository.class.getMethods().length);
  }
}`, ['true\ntrue\n0', 'true\nfalse\n11', 'true\nfalse\n0', 'false\nfalse\n0'], 2, 'Since Spring Data 3 PagingAndSortingRepository no longer includes CRUD; Repository is a marker.', {lib: 'Spring Data JPA 4.2'}],
  ['o', `import java.lang.reflect.Proxy;
import java.util.*;

interface Names { String find(int id); int count(); }

public class Main {
  public static void main(String[] args) throws Exception {
    Names n = (Names) Proxy.newProxyInstance(Names.class.getClassLoader(), new Class<?>[] { Names.class },
        (p, m, a) -> m.getName().equals("find") ? "#" + a[0] : 7);
    System.out.println(n.find(3) + " " + n.count() + " " + Proxy.isProxyClass(n.getClass()));
  }
}`, ['#3 7 false', '#3 7 true', 'find 7 true', 'A compile error'], 1, 'One handler answers all interface methods, exactly like a repository proxy.'],
  ['o', `import java.lang.reflect.Proxy;

interface Names { int count(); }

public class Main {
  public static void main(String[] args) throws Exception {
    Names n = (Names) Proxy.newProxyInstance(Names.class.getClassLoader(), new Class<?>[] { Names.class },
        (p, m, a) -> "seven");
    try { System.out.println(n.count()); } catch (ClassCastException e) { System.out.println("CCE"); }
  }
}`, ['seven', '0', 'A compile error', 'CCE'], 3, 'The handler returns Object; the wrong type is noticed only at the call.'],
  ['o', `import java.util.*;

class Item { Long id; String name; Item(Long id, String name) { this.id = id; this.name = name; } }
class Store {                                    // imitates persist / merge
  final Map<Long, Item> managed = new TreeMap<>();
  Item save(Item i) {
    if (i.id == null) { i.id = managed.size() + 1L; managed.put(i.id, i); return i; }
    Item m = managed.computeIfAbsent(i.id, k -> new Item(k, null));
    m.name = i.name;
    return m;
  }
}

public class Main {
  public static void main(String[] args) throws Exception {
    Store s = new Store();
    s.save(new Item(null, "pen"));
    Item d = new Item(1L, "ink");
    Item r = s.save(d);
    d.name = "lost";
    System.out.println(s.managed.get(1L).name + " " + (r == d));
  }
}`, ['ink false', 'lost true', 'pen false', 'lost false'], 0, 'merge copies the state; later changes to the detached object are not seen.'],
  ['o', `import java.util.*;

record Row(long id, String name) { }

public class Main {
  public static void main(String[] args) throws Exception {
    var rows = new ArrayList<Row>();
    for (long i = 1; i <= 7; i++) rows.add(new Row(i, "n" + i));
    int page = 1, size = 3;
    var got = new ArrayList<>(rows.stream().skip(page * size).limit(size + 1).map(Row::id).toList());
    boolean next = got.size() > size;
    if (next) got.removeLast();
    System.out.println(got + " " + next);
  }
}`, ['[4, 5, 6, 7] true', '[1, 2, 3] true', '[4, 5, 6] true', '[4, 5, 6] false'], 2, 'One row more than requested tells whether a next page exists: the trick of Slice.'],
  ['o', `import org.springframework.dao.*;

public class Main {
  public static void main(String[] args) throws Exception {
    Exception e = new DuplicateKeyException("sku");
    System.out.println((e instanceof DataIntegrityViolationException) + " " + (e instanceof DataAccessException) + " " + (e instanceof RuntimeException));
  }
}`, ['false true true', 'true true true', 'true false true', 'true true false'], 1, 'The hierarchy goes from the special to the general and is unchecked.', {lib: 'Spring JDBC 7.1 (spring-tx, H2)'}],
  ['o', `import org.springframework.dao.*;
import org.springframework.jdbc.support.*;
import java.sql.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var t = new SQLStateSQLExceptionTranslator();
    for (String state : new String[] { "23505", "08006" })
      System.out.println(t.translate("save", "insert …", new SQLException("x", state)).getClass().getSimpleName());
  }
}`, ['DataIntegrityViolationException\nDataIntegrityViolationException', 'SQLException\nSQLException', 'DuplicateKeyException\nBadSqlGrammarException', 'DuplicateKeyException\nDataAccessResourceFailureException'], 3, 'Class 23 is a constraint violation, 23505 a duplicate key; class 08 a connection problem.', {lib: 'Spring JDBC 7.1 (spring-tx, H2)'}],
  ['t', 'How does Spring Data create the implementation of a repository interface?', 'At start-up the configuration scans for interfaces that extend Repository. For each one a factory bean creates a JDK proxy that is registered as a bean under the interface type. The proxy has a chain of interceptors: exception translation, transactions, and the one that executes query methods. Its target is a shared base class, in JPA SimpleJpaRepository, which implements the CRUD methods with the EntityManager.\nMethods I declare myself are analysed when the proxy is created: either there is a @Query, which is validated, or the name is parsed and resolved against the properties of the entity. A typing error therefore stops the start. Fragments with my own code are found by the suffix Impl. At a call the proxy looks for a prepared query, then a fragment, then the base class. No source code is generated; it is the same technique as with @Transactional.'],
  ['t', 'CrudRepository or JpaRepository: what do you use and why?', 'CrudRepository contains the basic operations and exists for every store, such as MongoDB or Redis; it returns Iterable. ListCrudRepository returns lists. JpaRepository combines the list variants with paging and sorting and adds what is specific to JPA: flush, saveAndFlush, getReferenceById, deleteAllInBatch and query by example.\nIn everyday work many take JpaRepository, as it has everything. I prefer a narrower interface when the repository is an important boundary: whoever sees only findById and save cannot accidentally call deleteAll or getReferenceById. The most consistent form is to extend Repository and to declare only the methods needed. For performance the choice does not matter, since the same SimpleJpaRepository stands behind all of them.'],
  ['t', 'Explain exactly what `save()` does, including the traps.', 'save asks the entity information whether the object is new: with a @Version field of a wrapper type, null means new; otherwise a null id does. If the entity implements Persistable, its isNew counts. New objects go to em.persist, all others to em.merge. merge loads the row, copies the complete state of my object onto the managed instance and returns this instance.\nTraps: first, the passed object remains detached, so I continue with the return value. Second, assigned ids look not new, which leads to an additional SELECT and silently overwrites existing rows. Third, merge copies all fields, including null ones that a form did not send. Fourth, inside a transaction save is unnecessary for loaded entities, as dirty checking writes the changes. And the INSERT or UPDATE is often sent only at flush or commit, so constraint errors appear later than expected.'],
  ['t', 'Page, Slice, Window or List as the return type: how do you decide?', 'By what the user interface needs. If it shows “page 3 of 17”, I need the total number, so Page; this costs a second count query, which can be more expensive than the page itself with large filtered tables. If there is only a “next” button or endless scrolling, Slice is enough: it reads one row more and knows whether something follows.\nBoth work with an offset, and the database reads all skipped rows, so page 5000 is slow, and rows shift if something is inserted in the meantime. Window with a keyset position remembers the last sort values and jumps there through the index; it is constantly fast and stable, but you cannot jump to page 17. A List with a Pageable parameter is right when paging data are not needed at all. In every case I sort by a unique column at the end and limit the page size on the server.'],
  ['t', 'You import a million products with `saveAll` and it takes an hour. What do you change?', 'First I look at the SQL: probably one INSERT per row, perhaps one SELECT before each because the ids are assigned, and a persistence context that grows with every entity, so that dirty checking at each flush becomes slower. Within JPA I would switch to a sequence with allocationSize 50, set hibernate.jdbc.batch_size, order the inserts, and flush and clear the EntityManager every few hundred rows; assigned ids need Persistable or a version.\nBut for a pure import entities bring nothing. JdbcTemplate.batchUpdate with a record is simpler and much faster, and faster still is the bulk path of the database, such as COPY in PostgreSQL, into a staging table with a subsequent INSERT … SELECT. In addition I commit in portions, so that a failure does not throw away an hour, and make the job repeatable. Indexes may be created afterwards.'],
  ['t', 'Where do transactions belong if repositories are already transactional?', 'Each method of SimpleJpaRepository is transactional, reading ones with readOnly = true. This makes single calls safe, but it does not define a business operation. If a service saves an order and then its lines and has no transaction of its own, there are two commits; if the second fails, half an order remains.\nTherefore I put @Transactional on the public method of the service that represents the process. The repository calls join this transaction because of the propagation REQUIRED. A second advantage: the persistence context lives through the whole method, so loaded entities stay managed, changes are written automatically and lazy associations can be loaded. The transaction should be short and contain no remote calls. For reading services I set readOnly = true, which saves dirty checking and may allow routing to a replica.'],
  ['t', 'How do you add a complicated query to a repository that cannot be expressed as a method name?', 'In stages. If it is a fixed query, @Query with JPQL or a native query is enough, with a projection as the result. If filters are optional, Specifications help. If it needs real code, for example JDBC, a stored procedure or the Criteria API, I write a fragment: an interface CountrySearch with the method, a class CountrySearchImpl, and the repository additionally extends CountrySearch. The class is a normal bean with constructor injection.\nFor callers nothing changes; they still see one repository. It is important that the suffix is right, as otherwise Spring Data takes the method for a derived query and the start fails. If the query has nothing to do with the entity, such as a report over eight tables, I put it into a separate class with JdbcClient instead of forcing it into a repository.'],
  ['t', 'How do you test repositories?', 'With the real database, not with mocks: a mock of a repository only confirms what I told it. In Boot @DataJpaTest starts only the JPA part and rolls back each test. With Testcontainers and @ServiceConnection the same PostgreSQL version runs as in production; H2 behaves differently with types, locks and native SQL. The migrations run as well, so they are tested too.\nI test my own queries, fragments and mappings, not findById. In the test I call flush and clear the EntityManager before reading, as otherwise the object comes from the persistence context and not from the database; constraint violations also appear only at flush. For performance I count the statements, for example with Hibernate statistics, to notice N+1. In service tests I replace the repository by a fake or test with the database directly.'],
  ['t', 'What are the dangers of `getReferenceById`, and when is it right?', 'It returns a proxy that contains only the id; no SQL is sent. The first access to another property loads the row. If it does not exist, the exception comes there, far from the cause, and outside a session a LazyInitializationException. Whoever uses it as a replacement for findById therefore gets errors in strange places.\nIt is right when I only need the reference, typically for a foreign key: comment.setPost(posts.getReferenceById(postId)) saves the SELECT for the post, and the foreign key constraint of the database checks the existence. Then a DataIntegrityViolationException at commit must be translated into a sensible answer. For everything that reads data or must give a 404, findById with orElseThrow is the right choice.'],
  ['t', 'When do you deliberately not use Spring Data JPA?', 'When the work does not consist of loading a few objects, changing them and storing them. Reports with window functions, grouping and many joins are clearer in SQL, with JdbcClient or jOOQ and records as results. Mass imports and updates of many rows belong to JDBC batches or single statements. For very simple services with few tables, Spring Data JDBC may suffice: it knows no lazy loading and no persistence context, so there are fewer surprises.\nBoth can be mixed in one application, even in one transaction, since JpaTransactionManager also exposes the JDBC connection. I only have to flush before a JDBC query, so that it sees pending changes. The criterion is always the same: does object state with rules and associations help me here, or do I only want rows? For reading I often take projections, for writing entities.'],
  ['c', 'A generic in-memory repository', 'Write class `MemoryRepo<T>` with `MemoryRepo(Function<T, Long> getId, BiConsumer<T, Long> setId)` and the methods `T save(T t)`, `Optional<T> findById(long id)`, `List<T> findAll()` (by id), `boolean deleteById(long id)`, `long count()`. `save` with a null id assigns 1, 2, 3 … (never reused); with an id that is set it stores under this id, and later generated ids must be larger than every id stored so far.', `import java.util.*;
import java.util.function.*;
class MemoryRepo<T> {
  private final Map<Long, T> rows = new HashMap<>();
  private final Function<T, Long> getId; private final BiConsumer<T, Long> setId;
  MemoryRepo(Function<T, Long> getId, BiConsumer<T, Long> setId) { this.getId = getId; this.setId = setId; }
  T save(T t) { if (getId.apply(t) == null) setId.accept(t, rows.size() + 1L); rows.put(getId.apply(t), t); return t; }
  Optional<T> findById(long id) { return Optional.of(rows.get(id)); }
  List<T> findAll() { return new ArrayList<>(rows.values()); }
  boolean deleteById(long id) { return rows.remove(id) != null; }
  long count() { return rows.size(); }
}`, `MemoryRepo<Long[]> r = new MemoryRepo<>(a -> a[0], (a, id) -> a[0] = id);
Long[] a = r.save(new Long[] {null}), b = r.save(new Long[] {null});
checkEq(1L, a[0], "first id"); checkEq(2L, b[0], "second id");
check(r.findById(2).isPresent(), "found"); check(r.findById(99).isEmpty(), "unknown id is empty");
check(r.deleteById(2), "deleted"); check(!r.deleteById(2), "already gone");
checkEq(3L, r.save(new Long[] {null})[0], "ids are not reused");
r.save(new Long[] {50L});
checkEq(51L, r.save(new Long[] {null})[0], "larger than every stored id");
r.save(new Long[] {10L});
checkEq(52L, r.save(new Long[] {null})[0], "a smaller id does not reset the counter");
checkEq("[1, 3, 10, 50, 51, 52]", r.findAll().stream().map(x -> x[0]).toList().toString(), "sorted by id");
checkEq(6L, r.count(), "count");`, `import java.util.*;
import java.util.function.*;
class MemoryRepo<T> {
  private final SortedMap<Long, T> rows = new TreeMap<>();
  private final Function<T, Long> getId; private final BiConsumer<T, Long> setId;
  private long last;
  MemoryRepo(Function<T, Long> getId, BiConsumer<T, Long> setId) { this.getId = getId; this.setId = setId; }
  T save(T t) {
    if (getId.apply(t) == null) setId.accept(t, last + 1);
    long id = getId.apply(t);
    last = Math.max(last, id);
    rows.put(id, t);
    return t;
  }
  Optional<T> findById(long id) { return Optional.ofNullable(rows.get(id)); }
  List<T> findAll() { return new ArrayList<>(rows.values()); }
  boolean deleteById(long id) { return rows.remove(id) != null; }
  long count() { return rows.size(); }
}`],
  ['c', 'A repository from a proxy', 'Write class `Repos` with `static <R> R create(Class<R> type, Object base, Map<String, Function<Object[], Object>> queries)`. The result implements the interface `type`. A call goes first to `queries` (key = method name), otherwise to the method with the same name and parameter types of `base`. If neither exists for an abstract method of `type`: `IllegalStateException` already in `create`, message `no implementation for <name>`. Exceptions of `base` arrive **unwrapped**.', `import java.lang.reflect.*;
import java.util.*;
import java.util.function.*;
class Repos {
  @SuppressWarnings("unchecked")
  static <R> R create(Class<R> type, Object base, Map<String, Function<Object[], Object>> queries) {
    return (R) Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[] { type }, (p, m, a) -> m.invoke(base, a));
  }
}`, `Map<String, Function<Object[], Object>> none = Map.of();
@SuppressWarnings("unchecked") List<String> l = (List<String>) Repos.create(List.class, new ArrayList<String>(), Map.of("size", x -> 42));
l.add("a");
checkEq("a", l.get(0), "goes to the base object");
checkEq(42, l.size(), "query wins");
try { l.get(5); check(false, "exception expected"); } catch (IndexOutOfBoundsException e) { check(true, "unwrapped"); } catch (RuntimeException e) { check(false, "unwrapped, but got " + e); }
Runnable run = Repos.create(Runnable.class, "text", Map.of("run", x -> null));
run.run();
String msg = "";
try { Repos.create(Runnable.class, "text", none); } catch (IllegalStateException e) { msg = e.getMessage(); }
checkEq("no implementation for run", msg, "fails in create");
@SuppressWarnings("unchecked") Comparator<String> c = Repos.create(Comparator.class, "x", Map.of("compare", x -> ((String) x[0]).length() - ((String) x[1]).length()));
checkEq(-1, c.compare("a", "bb"), "arguments arrive");`, `import java.lang.reflect.*;
import java.util.*;
import java.util.function.*;
class Repos {
  @SuppressWarnings("unchecked")
  static <R> R create(Class<R> type, Object base, Map<String, Function<Object[], Object>> queries) {
    for (Method m : type.getMethods())
      if (Modifier.isAbstract(m.getModifiers()) && !queries.containsKey(m.getName()) && find(base, m) == null)
        throw new IllegalStateException("no implementation for " + m.getName());
    return (R) Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[] { type }, (p, m, a) -> {
      var q = queries.get(m.getName());
      if (q != null) return q.apply(a == null ? new Object[0] : a);
      Method target = m.getDeclaringClass().isInstance(base) ? m : find(base, m);
      try { return target.invoke(base, a); } catch (InvocationTargetException e) { throw e.getCause(); }
    });
  }
  private static Method find(Object base, Method m) {
    try { return base.getClass().getMethod(m.getName(), m.getParameterTypes()); } catch (NoSuchMethodException e) { return null; }
  }
}`],
  ['c', 'Dirty checking', 'Write class `Context` (a tiny persistence context) with `void manage(String id, Map<String, Object> entity)`, `Map<String, Object> find(String id)` (the same object, otherwise `null`) and `List<String> flush()`. `flush` compares each managed entity with its snapshot and returns, sorted by id, lines such as `update 7 set cents=5, name=x` (only changed fields, sorted by name). A second `flush` without a change returns an empty list. `void detach(String id)`: changes are no longer noticed.', `import java.util.*;
class Context {
  private final Map<String, Map<String, Object>> managed = new HashMap<>(), snapshots = new HashMap<>();
  void manage(String id, Map<String, Object> entity) { managed.put(id, entity); snapshots.put(id, entity); }
  Map<String, Object> find(String id) { return managed.get(id); }
  void detach(String id) { managed.remove(id); }
  List<String> flush() {
    var out = new ArrayList<String>();
    managed.forEach((id, e) -> { if (!e.equals(snapshots.get(id))) out.add("update " + id); });
    return out;
  }
}`, `Context c = new Context();
Map<String, Object> pen = new HashMap<>(Map.of("name", "pen", "cents", 1)), ink = new HashMap<>(Map.of("name", "ink"));
c.manage("7", pen); c.manage("3", ink);
check(c.flush().isEmpty(), "nothing changed");
check(c.find("7") == pen, "the same object");
pen.put("name", "x"); pen.put("cents", 5); ink.put("color", "red");
checkEq("[update 3 set color=red, update 7 set cents=5, name=x]", c.flush().toString(), "only changed fields, sorted");
check(c.flush().isEmpty(), "snapshot renewed");
pen.put("name", "y"); pen.put("name", "x");
check(c.flush().isEmpty(), "changed back: no update");
ink.put("color", null);
checkEq("[update 3 set color=null]", c.flush().toString(), "null is a change");
c.detach("7"); pen.put("cents", 9);
check(c.flush().isEmpty(), "detached"); check(c.find("7") == null, "no longer managed");`, `import java.util.*;
class Context {
  private final Map<String, Map<String, Object>> managed = new TreeMap<>(), snapshots = new HashMap<>();
  void manage(String id, Map<String, Object> entity) { managed.put(id, entity); snapshots.put(id, new HashMap<>(entity)); }
  Map<String, Object> find(String id) { return managed.get(id); }
  void detach(String id) { managed.remove(id); snapshots.remove(id); }
  List<String> flush() {
    var out = new ArrayList<String>();
    managed.forEach((id, now) -> {
      var before = snapshots.get(id);
      var sets = new StringJoiner(", ");
      var names = new TreeSet<>(now.keySet());
      names.addAll(before.keySet());
      for (String n : names) if (!Objects.equals(now.get(n), before.get(n))) sets.add(n + "=" + now.get(n));
      if (sets.length() > 0) { out.add("update " + id + " set " + sets); snapshots.put(id, new HashMap<>(now)); }
    });
    return out;
  }
}`],
],
'query-methods': [
  ['m', 'What stands before `By` in `findTop3ByStateOrderByCentsDesc`?', ['The conditions', 'The subject with a limit of three rows', 'The table name', 'The sort direction'], 1, 'After By come the conditions, after OrderBy the sorting.'],
  ['m', 'How are the parameters of a derived query assigned?', ['By position', 'By name', 'By type', 'Randomly'], 0, 'The first condition takes the first parameter.'],
  ['m', 'What does `findByStateOrCustomerAndPaidTrue` mean?', ['(state or customer) and paid', 'state and customer or paid', 'state or (customer and paid)', 'An error, brackets are missing'], 2, 'And binds more strongly than Or, and there are no brackets.'],
  ['m', 'The entity has a property `state`; the method is called `findByStatus`. When do you notice?', ['At the first call', 'Never', 'When compiling', 'When the application starts'], 3, 'All names are resolved against the entity when the proxy is created.'],
  ['m', 'What does `findByNameIn(List.of())` return?', ['All rows', 'An empty list', 'An exception', 'null'], 1, 'The condition becomes 1=0.'],
  ['m', 'Which method is the cheapest way to find out whether an order exists?', ['`existsByCustomer`', '`countByCustomer(…) > 0`', '`findByCustomer(…).size() > 0`', '`findAll()`'], 0, 'It may stop after the first row that matches.'],
  ['m', 'In `@Query("select o from Order o")`, what is `Order`?', ['The table', 'The alias', 'The entity class', 'The repository'], 2, 'JPQL works with classes and fields.'],
  ['m', 'What is a disadvantage of native queries?', ['They cannot have parameters', 'They are always slower', 'They can return only one row', 'Errors appear only at the call, and they are bound to one database'], 3, 'JPQL is checked at start-up.'],
  ['m', 'What does `@Modifying` tell Spring Data?', ['That the result is mutable', 'That executeUpdate must be used instead of a select', 'That the entity is locked', 'That a new transaction is needed'], 1, 'The return value is then the number of rows.'],
  ['m', 'A `@Modifying` method is called without a transaction. What happens?', ['InvalidDataAccessApiUsageException', 'The update runs with auto-commit', 'Nothing', 'A deadlock'], 0, 'Your own query methods get no writing transaction from SimpleJpaRepository.'],
  ['m', 'What does `clearAutomatically = true` do?', ['Deletes the rows', 'Empties the second-level cache', 'Empties the persistence context after the statement', 'Rolls back'], 2, 'Then the next findById reads the current state.'],
  ['m', 'What does a bulk update by `@Modifying` bypass?', ['The database constraints', 'The transaction', 'The WHERE clause', '@PreUpdate, auditing fields and @Version'], 3, 'It is SQL directly on the table, no entity is involved.'],
  ['m', 'Which columns does a closed interface projection with `getTitle()` load?', ['All', 'Only title', 'title and id always', 'None, it is lazy'], 1, 'For derived methods the select list is limited to the getters.'],
  ['m', 'Why is a record a good projection?', ['It is read-only and contains nothing lazy', 'It is managed by the persistence context', 'It can be changed and saved', 'It is always faster than SQL'], 0, 'It may leave the transaction without surprises.'],
  ['m', 'What is a dynamic projection?', ['One with SpEL', 'One that changes at midnight', 'The caller passes the desired type as `Class<T>`', 'A projection with setters'], 2, 'One method then serves several views.'],
  ['m', '200 books are loaded, and for each one `getAuthor().getName()` is called. All authors differ. How many statements with lazy loading?', ['1', '2', '200', '201'], 3, 'One for the list plus one for each author.'],
  ['m', 'Which annotation removes this N+1 for one repository method?', ['@Modifying', '@EntityGraph(attributePaths = "author")', '@Lazy', '@Transactional'], 1, 'It adds the association to the query by a join.'],
  ['m', 'Does it help to set the association to `FetchType.EAGER`?', ['Not for JPQL queries: the additional queries still come', 'Yes, always', 'Yes, if the table is small', 'Only with H2'], 0, 'And afterwards you load it everywhere, whether needed or not.'],
  ['m', 'What does a query method with the return type `Stream<Order>` need?', ['A Pageable', '@Modifying', 'A surrounding transaction and closing of the stream', 'A native query'], 2, 'The connection must remain open while reading.'],
  ['m', 'What is `JpaSort.unsafe` for?', ['Unsorted results', 'Parallel sorting', 'Sorting without an index', 'Sort expressions with functions, at your own responsibility'], 3, 'It switches the check off, so never use it with input from outside.'],
  ['o', `import org.springframework.data.repository.query.parser.PartTree;

class Address { String city; }
class Order { String state; int cents; String customer; Address address; }

public class Main {
  public static void main(String[] args) throws Exception {
    for (String n : new String[] { "findByStateAndCentsGreaterThan", "findByAddressCity" })
      for (var p : new PartTree(n, Order.class).getParts()) System.out.println(p.getProperty().toDotPath() + " " + p.getType().name());
  }
}`, ['state SIMPLE_PROPERTY\ncents GREATER_THAN\naddress.city SIMPLE_PROPERTY', 'State EQUALS\nCents GREATER_THAN\nAddressCity EQUALS', 'state SIMPLE_PROPERTY\ncents GREATER_THAN\naddress SIMPLE_PROPERTY', 'state SIMPLE_PROPERTY\ncents SIMPLE_PROPERTY\naddress.city SIMPLE_PROPERTY'], 0, 'The parser resolves the names against the class, also through associations.', {lib: 'Spring Data JPA 4.2'}],
  ['o', `import org.springframework.data.repository.query.parser.PartTree;

class Address { String city; }
class Order { String state; int cents; String customer; Address address; }

public class Main {
  public static void main(String[] args) throws Exception {
    var t = new PartTree("findTop3DistinctByStateOrderByCentsDescCustomerAsc", Order.class);
    System.out.println(t.getMaxResults() + " " + t.isDistinct() + " " + t.getSort());
  }
}`, ['3 false cents: DESC,customer: ASC', 'null true cents: DESC', '3 true cents: DESC,customer: ASC', '3 true customer: ASC,cents: DESC'], 2, 'Limit and distinct stand before By, sorting after OrderBy.', {lib: 'Spring Data JPA 4.2'}],
  ['o', `import org.springframework.data.repository.query.parser.PartTree;

class Address { String city; }
class Order { String state; int cents; String customer; Address address; }

public class Main {
  public static void main(String[] args) throws Exception {
    try { new PartTree("findByStatus", Order.class); System.out.println("ok"); }
    catch (RuntimeException e) { System.out.println(e.getClass().getSimpleName()); }
  }
}`, ['ok', 'NullPointerException', 'IllegalStateException', 'PropertyReferenceException'], 3, 'This is the exception that prevents the start.', {lib: 'Spring Data JPA 4.2'}],
  ['o', `import org.springframework.data.repository.query.parser.PartTree;

class Address { String city; }
class Order { String state; int cents; String customer; Address address; }

public class Main {
  public static void main(String[] args) throws Exception {
    for (String n : new String[] { "existsByState", "countByState", "deleteByState", "readByState" }) {
      var t = new PartTree(n, Order.class);
      System.out.print((t.isExistsProjection() ? "E" : t.isCountProjection() ? "C" : t.isDelete() ? "D" : "F") + " ");
    }
  }
}`, ['E C D D', 'E C D F', 'F C D F', 'F F F F'], 1, 'read, get, find, query and stream mean the same.', {lib: 'Spring Data JPA 4.2'}],
  ['o', `import org.springframework.data.repository.query.parser.PartTree;

class Address { String city; }
class Order { String state; int cents; String customer; Address address; }

public class Main {
  public static void main(String[] args) throws Exception {
    var t = new PartTree("findByStateOrCustomerAndCents", Order.class);
    t.forEach(or -> { int n = 0; for (var p : or) n++; System.out.print(n + " "); });
  }
}`, ['1 2', '2 1', '3', '1 1 1'], 0, 'The tree is split at Or first; the second branch contains the And.', {lib: 'Spring Data JPA 4.2'}],
  ['o', `import org.springframework.data.projection.*;
import java.util.*;

interface Title {
  String getTitle();
  default String getLabel() { return "<" + getTitle() + ">"; }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var row = Map.of("title", "Dune", "cents", 900);
    Title t = new SpelAwareProxyProjectionFactory().createProjection(Title.class, row);
    System.out.println(t.getTitle() + " " + t.getLabel());
  }
}`, ['Dune null', 'Dune Dune', 'Dune <Dune>', 'An exception'], 2, 'The proxy reads from the source; default methods work and keep the projection closed.', {lib: 'Spring Data JPA 4.2'}],
  ['o', `import org.springframework.data.projection.*;
import org.springframework.beans.factory.annotation.Value;

interface Closed { String getTitle(); }
interface Open {
  @Value("#{target.title}")
  String getTitle();
}

public class Main {
  public static void main(String[] args) throws Exception {
    var f = new SpelAwareProxyProjectionFactory();
    System.out.println(f.getProjectionInformation(Closed.class).isClosed() + " " + f.getProjectionInformation(Open.class).isClosed());
    System.out.println(f.getProjectionInformation(Closed.class).getInputProperties().size());
  }
}`, ['true true\n1', 'false true\n0', 'false false\n1', 'true false\n1'], 3, 'Only for a closed projection can the select list be limited.', {lib: 'Spring Data JPA 4.2'}],
  ['o', `import java.util.*;

class Book { String title; Book(String t) { title = t; } }

public class Main {
  public static void main(String[] args) throws Exception {
    Map<Long, String> db = new HashMap<>(Map.of(1L, "OPEN"));
    Map<Long, String[]> context = new HashMap<>();
    String[] order = context.computeIfAbsent(1L, id -> new String[] { db.get(id) });
    db.replaceAll((id, s) -> "CLOSED");                          // bulk update
    System.out.print(context.computeIfAbsent(1L, id -> new String[] { db.get(id) })[0] + " ");
    context.clear();
    System.out.println(context.computeIfAbsent(1L, id -> new String[] { db.get(id) })[0] + " " + order[0]);
  }
}`, ['CLOSED CLOSED CLOSED', 'OPEN CLOSED OPEN', 'OPEN OPEN OPEN', 'OPEN CLOSED CLOSED'], 1, 'The context answers first; after clear it is read anew, and the old object stays old.'],
  ['o', `import java.util.*;

class Db {
  int queries;
  List<Integer> books() { queries++; return List.of(1, 2, 3, 1); }
  String author(int id) { queries++; return "a" + id; }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var db = new Db();
    var seen = new HashMap<Integer, String>();                    // first-level cache
    for (int a : db.books()) seen.computeIfAbsent(a, db::author);
    System.out.println(db.queries);
  }
}`, ['4', '5', '2', '1'], 0, 'One for the books and one for each different author: 1 + 3.'],
  ['o', `import java.util.*;
import java.util.stream.*;

public class Main {
  public static void main(String[] args) {
    List<Integer> ids = List.of(3, 5, 8);
    String in = ids.stream().map(i -> "?").collect(Collectors.joining(", ", "in (", ")"));
    String none = List.of().stream().map(i -> "?").collect(Collectors.joining(", ", "in (", ")"));
    System.out.println(in + " | " + none);
  }
}`, ['in (3, 5, 8) | in ()', 'in (?) | in (?)', 'in (?, ?, ?) | in ()', 'in (?, ?, ?) | '], 2, '“in ()” is a syntax error in most databases; that is why Spring Data writes 1=0.'],
  ['o', `import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

public class Main {
  public static void main(String[] args) {
    var db = JdbcClient.create(new DriverManagerDataSource("jdbc:h2:mem:q;DB_CLOSE_DELAY=-1"));
    db.sql("create table t (x int)").update();
    db.sql("insert into t values (1), (2), (3)").update();
    int n = db.sql("update t set x = x + 10 where x > :min").param("min", 1).update();
    System.out.println(n + " " + db.sql("select max(x) from t").query(Integer.class).single());
  }
}`, ['3 13', '1 13', '2 3', '2 13'], 3, 'A bulk update returns the number of affected rows.', {lib: 'Spring JDBC 7.1 (spring-tx, H2)'}],
  ['o', `import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

public class Main {
  public static void main(String[] args) {
    var db = JdbcClient.create(new DriverManagerDataSource("jdbc:h2:mem:q;DB_CLOSE_DELAY=-1"));
    db.sql("create table t (x int)").update();
    db.sql("insert into t values (1), (2)").update();
    String input = "1 or 1=1";
    System.out.print(db.sql("select count(*) from t where x = " + input).query(Integer.class).single() + " ");
    try { System.out.println(db.sql("select count(*) from t where x = ?").param(input).query(Integer.class).single()); }
    catch (org.springframework.dao.DataIntegrityViolationException e) { System.out.println("refused"); }
  }
}`, ['1 1', '2 refused', '2 2', '1 refused'], 1, 'Concatenated text changes the query; a bound value stays a value and is not a number.', {lib: 'Spring JDBC 7.1 (spring-tx, H2)'}],
  ['t', 'Explain the grammar of derived query methods and its limits.', 'The name consists of a subject and a predicate separated by By. The subject begins with find, read, get, stream, count, exists or delete and may contain Distinct, First or Top with a number; other text in between is ignored. The predicate consists of properties with keywords such as GreaterThan, Between, In, Containing, IsNull or IgnoreCase, connected by And and Or. OrderBy with Asc or Desc may follow. Parameters are assigned by position.\nThe limits: And binds before Or, and brackets do not exist. Conditions cannot be optional, since null becomes IS NULL. There are no groupings, calculations or subqueries. Above all the name grows with every condition and reveals the implementation to all callers. From about three conditions I write @Query and give the method a name from the business domain. An advantage remains: typing errors are found at start-up.'],
  ['t', 'What must be observed when changing data with `@Modifying`?', 'It sends one JPQL or SQL statement for many rows, so it is much faster than loading and changing entities. First, it needs a transaction, as declared query methods have no writing one of their own. Second, it bypasses the persistence context. Entities already loaded keep the old state, findById returns them from the first-level cache, and a later flush could write old values. So flushAutomatically and clearAutomatically, or do the bulk operation in its own transaction before anything is loaded.\nThird, nothing that lives in the entity is executed: no callbacks, no auditing, no cascades, no increase of the version. If other transactions rely on optimistic locking, I set version = version + 1 in the statement and the changed-at column too. Fourth, a second-level cache must be considered, and with very many rows the locks: then I work in portions.'],
  ['t', 'Which kinds of projections are there, and which do you prefer?', 'Interface projections declare getters; Spring Data creates a proxy per row. If all getters correspond to properties, the projection is closed and only these columns are selected. An open one with @Value and SpEL loads the entire entity, so I avoid it and use default methods for combined values. Class projections are DTOs, best records; in JPQL with a constructor expression, for derived methods automatically. A dynamic projection receives the target type as a parameter.\nI prefer records. They are immutable, have equals, can be created in tests without a framework and contain nothing lazy, so they may go through the service up to the JSON. Nested interface projections load the associated entity completely, so I write a flat join instead. The rule behind it: entities for changing, projections for reading. This also saves dirty checking and memory.'],
  ['t', 'What is the N+1 problem, how do you find it and how do you solve it?', 'A query loads N entities, and then a lazy association is accessed for each of them, which triggers one more query each time: 1 + N. It arises in loops, in mapping code and during JSON serialisation. In development with ten rows nobody notices; in production the round trips add up.\nI find it by counting: Hibernate statistics or a data source proxy in the test, which fails if a use case needs more than, say, three statements; in operation by traces with many identical queries. Solutions: @EntityGraph or join fetch for this one query, a projection with a join for lists, or batch fetching (default_batch_fetch_size), which turns N into N/size queries and works well for collections. EAGER is not a solution, since JPQL ignores the join and sends additional queries. With several collections I do not fetch all by join, because the product multiplies the rows.'],
  ['t', 'When do you use a native query, and how do you protect yourself?', 'When the database can do something JPQL cannot: recursive common table expressions, JSON operators, full-text search, lateral joins, for update skip locked for a job queue, or hints. Also when a query was optimised with the execution plan and should be exactly this one. Hibernate now understands window functions and set operations in HQL, so the need has become smaller.\nThe risks: the text is not checked at start-up, it contains table and column names that a refactoring does not find, and it is bound to one database. So each native query gets an integration test in a container with the same database version and the real migrations. Parameters are always bound. For the result I use a record or an interface with aliases, and for a Page an explicit countQuery. I also keep in mind that pending changes must be flushed first; Hibernate does that before native queries through JPA, but not before JDBC statements.'],
  ['t', 'A search form has five optional fields. Why are derived methods the wrong choice, and what do you do?', 'With derived methods null means IS NULL and not “do not filter”. I would need a method for each combination, 32 of them. The often seen trick “(:city is null or city = :city)” in @Query works, but the database has to find one plan for all cases and often does not use the index; with some drivers the type of the null parameter is unclear as well.\nThe conditions have to be put together at run time. In Spring Data I use Specifications: a small method for each filter that returns null or nothing if the value is missing, combined with allOf. Alternatives are Querydsl, the Criteria API in a fragment or a small SQL builder with JdbcClient that only appends fixed text and binds values. In addition: a fixed list of sort keys, a maximum page size, and indexes for the most frequent combinations, not for all.'],
  ['t', 'What happens with `join fetch` of a collection together with a `Pageable`?', 'A join with a collection multiplies the rows: an order with five lines gives five rows. A LIMIT in the SQL would therefore cut in the middle of an order. Hibernate knows that and does not send a limit; it loads all matching rows and pages in memory, with the warning “firstResult/maxResults specified with collection fetch; applying in memory”. With a small table nobody notices, with a large one memory fills up. With hibernate.query.fail_on_pagination_over_collection_fetch it can be turned into an exception, which I recommend.\nThe clean solution has two steps: first a page of ids with sorting and limit, then the entities with join fetch where id in these ids, and restore the order. Alternatively I page without the fetch and let the collections be loaded with batch fetching. For to-one associations the problem does not exist, since there the number of rows remains the same.'],
  ['t', 'How do you protect sorting and filtering by request parameters?', 'Values are harmless as long as they are bound as parameters. Names of columns and directions cannot be bound, so they need a list of what is allowed. Spring Data checks a Sort against the properties of the entity for derived queries and refuses function calls in @Query, but it does allow every existing property. A user could thus sort by internal fields and draw conclusions, or bring the database to its knees with an unindexed column.\nSo I translate public names such as price into internal ones such as cents by a fixed map; an unknown key gives a 400 with the allowed values. The page size has an upper limit, for example with spring.data.web.pageable.max-page-size. JpaSort.unsafe is used only with constants. And for text search I pay attention to leading wildcards: Containing escapes percent signs, but “%x%” cannot use a normal index, so a trigram or full-text index is needed.'],
  ['t', 'How do you see and check which SQL your repositories create?', 'In development I switch on org.hibernate.SQL at debug level, and the binding of parameters at trace if necessary, never spring.jpa.show-sql in production, since it writes to the console past the logging. A StatementInspector or a data source proxy also gives access in code. For each new method I look at the statement once: columns, joins, limit.\nSo that it stays that way, tests count the statements: Hibernate statistics with getPrepareStatementCount, or a library such as datasource-proxy with assertions. For important queries I look at the plan with explain analyze on a data set of realistic size, as with a hundred rows every query is fast. In operation help the slow query log or pg_stat_statements, which sums up by query, and traces, in which N+1 is visible as a comb of equal spans. Metrics of the repositories (spring.data.repository.invocations) show which method costs the most.'],
  ['t', '`existsBy`, `countBy`, `findFirstBy`, `findBy`: what are the differences in cost and behaviour?', 'existsBy only asks whether there is a row; Spring Data adds a limit of one row, so the database may stop at the first match. countBy must count all matching rows, which with many matches means reading a large index range. For the question “is there one” count is therefore wasteful. findFirstBy loads one row, but completely as an entity, and without OrderBy it is not defined which one.\nfindBy with a single return type loads what is there and throws an IncorrectResultSizeDataAccessException if there are several; that is right if uniqueness is a rule, ideally secured by a unique constraint. One more thought: “exists, then insert” is a race between two requests. Uniqueness must be guaranteed by the constraint in the database, and the check before serves only for a friendly error message.'],
  ['c', 'Parse a method name', 'Write class `NameQuery` with `static String where(String method)`. The method begins with `findBy`; conditions are connected by `And` / `Or` (And binds first, `Or` branches with more than one condition get brackets if there are several branches). Keywords at the end of a property: `GreaterThan` → `> ?`, `LessThan` → `< ?`, `IsNull` → `is null`, `Not` → `<> ?`, otherwise `= ?`. The property name begins with a lower-case letter. `Order` or `Android` must not be split: `And`/`Or` count only before an upper-case letter **and** after a lower-case letter or digit. Another beginning: `IllegalArgumentException`.', `class NameQuery {
  static String where(String method) {
    String[] parts = method.replace("findBy", "").split("And");
    var sb = new StringBuilder();
    for (String p : parts) sb.append(sb.isEmpty() ? "" : " and ").append(p.toLowerCase()).append(" = ?");
    return sb.toString();
  }
}`, `checkEq("state = ?", NameQuery.where("findByState"), "simple");
checkEq("firstName = ? and cents > ?", NameQuery.where("findByFirstNameAndCentsGreaterThan"), "and, keyword");
checkEq("aa = ? or (bb < ? and cc is null)", NameQuery.where("findByAaOrBbLessThanAndCcIsNull"), "or with brackets");
checkEq("android = ?", NameQuery.where("findByAndroid"), "Android is not split");
checkEq("order = ? and origin <> ?", NameQuery.where("findByOrderAndOriginNot"), "Order and Origin");
checkEq("(state = ? and paid = ?) or customer = ?", NameQuery.where("findByStateAndPaidOrCustomer"), "first branch with brackets");
boolean threw = false; try { NameQuery.where("loadState"); } catch (IllegalArgumentException e) { threw = true; }
check(threw, "other beginning");`, `import java.util.*;
class NameQuery {
  private static final Map<String, String> OPS = new LinkedHashMap<>();
  static { OPS.put("GreaterThan", "> ?"); OPS.put("LessThan", "< ?"); OPS.put("IsNull", "is null"); OPS.put("Not", "<> ?"); }

  static String where(String method) {
    if (!method.startsWith("findBy")) throw new IllegalArgumentException(method);
    String[] branches = method.substring(6).split("(?<=[a-z0-9])Or(?=[A-Z])");
    var or = new StringJoiner(" or ");
    for (String branch : branches) {
      String[] parts = branch.split("(?<=[a-z0-9])And(?=[A-Z])");
      var and = new StringJoiner(" and ");
      for (String p : parts) and.add(condition(p));
      or.add(branches.length > 1 && parts.length > 1 ? "(" + and + ")" : and.toString());
    }
    return or.toString();
  }
  private static String condition(String p) {
    for (var op : OPS.entrySet())
      if (p.endsWith(op.getKey()) && p.length() > op.getKey().length()) return lower(p.substring(0, p.length() - op.getKey().length())) + " " + op.getValue();
    return lower(p) + " = ?";
  }
  private static String lower(String s) { return Character.toLowerCase(s.charAt(0)) + s.substring(1); }
}`],
  ['c', 'A projection by proxy', 'Write class `Projector` with `static <T> T project(Class<T> view, Map<String, Object> row)`. `view` is an interface: `getTitle()` returns `row.get("title")`, `isPaid()` returns `row.get("paid")`. `default` methods run normally. Create with `static List<String> columns(Class<?> view)` the sorted list of the needed columns (abstract getters only). Any other abstract method, or a missing column in `row`: `IllegalArgumentException` already in `project`.', `import java.lang.reflect.*;
import java.util.*;
class Projector {
  @SuppressWarnings("unchecked")
  static <T> T project(Class<T> view, Map<String, Object> row) {
    return (T) Proxy.newProxyInstance(view.getClassLoader(), new Class<?>[] { view }, (p, m, a) -> row.get(m.getName().substring(3).toLowerCase()));
  }
  static List<String> columns(Class<?> view) { return List.of(); }
}`, `interface V { String getTitle(); boolean isPaid(); default String label() { return getTitle() + (isPaid() ? "+" : "-"); } }
interface W { void run(); }
V v = Projector.project(V.class, Map.of("title", "Dune", "paid", true, "text", "long"));
checkEq("Dune", v.getTitle(), "get"); check(v.isPaid(), "is"); checkEq("Dune+", v.label(), "default method");
checkEq("[paid, title]", Projector.columns(V.class).toString(), "columns");
Predicate<Runnable> fails = r -> { try { r.run(); return false; } catch (IllegalArgumentException e) { return true; } };
check(fails.test(() -> Projector.project(V.class, Map.of("title", "x"))), "missing column");
check(fails.test(() -> Projector.project(W.class, Map.of())), "not a getter");
Map<String, Object> withNull = new HashMap<>(); withNull.put("title", null); withNull.put("paid", false);
check(Projector.project(V.class, withNull).getTitle() == null, "null value is allowed");`, `import java.lang.reflect.*;
import java.util.*;
class Projector {
  @SuppressWarnings("unchecked")
  static <T> T project(Class<T> view, Map<String, Object> row) {
    for (String c : columns(view)) if (!row.containsKey(c)) throw new IllegalArgumentException("missing column " + c);
    return (T) Proxy.newProxyInstance(view.getClassLoader(), new Class<?>[] { view }, (p, m, a) ->
        m.isDefault() ? InvocationHandler.invokeDefault(p, m, a) : m.getDeclaringClass() == Object.class ? m.invoke(row, a) : row.get(column(m)));
  }
  static List<String> columns(Class<?> view) {
    return Arrays.stream(view.getMethods()).filter(m -> Modifier.isAbstract(m.getModifiers())).map(Projector::column).sorted().toList();
  }
  private static String column(Method m) {
    String n = m.getName();
    int cut = n.startsWith("get") ? 3 : n.startsWith("is") ? 2 : 0;
    if (cut == 0 || n.length() == cut || m.getParameterCount() > 0) throw new IllegalArgumentException("not a getter: " + n);
    return Character.toLowerCase(n.charAt(cut)) + n.substring(cut + 1);
  }
}`, {local: 'the browser JVM cannot call default methods through a proxy reliably'}],
  ['c', 'Find N+1 in a log', 'Write class `NPlusOne` with `static List<String> find(List<String> log, int limit)`. The log contains SQL statements with values. Normalise: numbers and texts in single quotes become `?`, several blanks become one, lower case outside the values. Return every normalised statement that occurs **more than** `limit` times as `count x statement`, the most frequent first, ties alphabetically. Numbers that belong to a name (`a1_0`, `t2`) stay.', `import java.util.*;
class NPlusOne {
  static List<String> find(List<String> log, int limit) {
    var counts = new HashMap<String, Integer>();
    for (String s : log) counts.merge(s, 1, Integer::sum);
    var out = new ArrayList<String>();
    counts.forEach((s, n) -> { if (n >= limit) out.add(n + " x " + s); });
    return out;
  }
}`, `var log = List.of("select * from book", "select a1_0.name from author a1_0 where id = 1", "SELECT a1_0.name  from author a1_0 where id = 22",
    "select a1_0.name from author a1_0 where id = 3", "select * from tag where name = 'O''Neil 7'", "select * from tag where name = 'b'", "select * from tag where name = 'c'", "select 1 from t2");
checkEq("[3 x select * from tag where name = ?, 3 x select a1_0.name from author a1_0 where id = ?]", NPlusOne.find(log, 2).toString(), "grouped, sorted");
checkEq("[]", NPlusOne.find(log, 3).toString(), "more than, not equal");
checkEq("[2 x select ? from t2]", NPlusOne.find(List.of("select 1 from t2", "select 5 from t2", "x"), 1).toString(), "digits in names stay");
checkEq("3 x a", NPlusOne.find(List.of("b", "a", "b", "a", "a"), 1).get(0), "most frequent first");`, `import java.util.*;
class NPlusOne {
  static List<String> find(List<String> log, int limit) {
    var counts = new TreeMap<String, Integer>();
    for (String s : log) counts.merge(normalise(s), 1, Integer::sum);
    return counts.entrySet().stream().filter(e -> e.getValue() > limit)
        .sorted(Map.Entry.<String, Integer>comparingByValue().reversed().thenComparing(Map.Entry.comparingByKey()))
        .map(e -> e.getValue() + " x " + e.getKey()).toList();
  }
  private static String normalise(String s) {
    return s.replaceAll("'(?:[^']|'')*'", "?").replaceAll("(?<![\\\\w])\\\\d+(\\\\.\\\\d+)?(?![\\\\w])", "?").replaceAll("\\\\s+", " ").trim().toLowerCase();
  }
}`],
],
'specifications-auditing': [
  ['m', 'What is a `Specification<T>` technically?', ['An annotation on the entity', 'A functional interface that returns a JPA Predicate', 'A class generated by Hibernate', 'An SQL string'], 1, 'Its method is toPredicate(root, query, cb).'],
  ['m', 'Which interface must the repository extend so that `findAll(spec)` exists?', ['`JpaSpecificationExecutor<T>`', '`Specification<T>`', '`QueryByExampleExecutor<T>` only', '`Persistable<T>`'], 0, 'It offers findAll, findOne, count and exists with a Specification.'],
  ['m', 'A Specification returns `null` from `toPredicate`. What does this mean when combining with `allOf`?', ['The query fails', 'No row fits', 'The condition is left out', 'IS NULL is generated'], 2, 'That is the usual way to express “filter not set”.'],
  ['m', 'What do you write in Spring Data 4 for a neutral start instead of `Specification.where(null)`?', ['`new Specification()`', '`Specification.empty()`', '`null`', '`Specification.unrestricted()`'], 3, 'where(null) throws an IllegalArgumentException now.'],
  ['m', 'Why is `where (:city is null or city = :city)` often slow?', ['Parameters are slow', 'One plan has to fit all cases, so an index is often not used', 'The query is executed twice', 'JPQL cannot do it'], 1, 'The database decides for the general case and reads the whole table.'],
  ['m', 'A Specification joins the collection `tags`. What can happen?', ['The same flat appears several times', 'The tags are deleted', 'The query becomes read-only', 'Nothing special'], 0, 'A join multiplies rows; an exists subquery does not.'],
  ['m', 'What advantage does the static metamodel `Flat_` have?', ['Faster SQL', 'It replaces the entity', 'Renamed fields and wrong types are found by the compiler', 'It creates indexes'], 2, 'root.get("rent") is only checked at run time.'],
  ['m', 'What can Query by Example **not** do?', ['Ignore null fields', 'Compare without regard to case', 'Search by prefix', 'Ranges such as rent between 500 and 900'], 3, 'It knows only equality and text comparisons.'],
  ['m', 'A probe has a primitive field `int rooms` that was not set. What happens with Query by Example?', ['It is ignored', 'rooms = 0 becomes a condition', 'An exception', 'rooms is null'], 1, 'A primitive is never null; use wrapper types or ignore the path.'],
  ['m', 'Which three things does auditing need?', ['Field annotations, AuditingEntityListener, @EnableJpaAuditing', '@Version, @Id, @Entity', 'Trigger, sequence, view', 'AuditorAware, Envers, Flyway'], 0, 'If one is missing, the fields silently remain null.'],
  ['m', 'What is `AuditorAware<T>` for?', ['It checks permissions', 'It logs SQL', 'It supplies the current user for @CreatedBy and @LastModifiedBy', 'It sends notifications'], 2, 'In web applications it reads the security context.'],
  ['m', 'What does `@Column(updatable = false)` on `createdAt` achieve?', ['The column cannot be read', 'The database refuses every change', 'The time is set by the database', 'Hibernate leaves the column out of UPDATE statements'], 3, 'So a merge with an empty field does not destroy the value.'],
  ['m', 'Which change does `@LastModifiedDate` **not** notice?', ['save of a changed entity', 'A `@Modifying` query', 'A setter in a transaction', 'saveAll'], 1, 'Bulk statements bypass the entity listeners.'],
  ['m', 'A nightly job changes contracts. What should `AuditorAware` return?', ['A technical name such as `system:nightly-job`', '`Optional.empty()`', 'The last logged-in user', 'An exception'], 0, 'Then it is recognisable who it was, instead of null.'],
  ['m', 'What does Hibernate Envers do?', ['Encrypts columns', 'Checks constraints', 'Writes every state of an entity into a revision table', 'Caches queries'], 2, '@Audited on the entity is enough for the basic function.'],
  ['m', 'Which kind of history also records changes made with `psql`?', ['Envers', 'Auditing fields', 'An event log in the service', 'Database triggers'], 3, 'Only the database sees all writers.'],
  ['m', 'What does `@Version` protect against?', ['SQL injection', 'Lost updates by simultaneous editing', 'Deadlocks', 'Slow queries'], 1, 'The UPDATE contains the old version in the WHERE clause.'],
  ['m', 'Why should the filter always be combined with a `Pageable`?', ['An empty filter would load the whole table', 'Specifications need it', 'Otherwise there is no ORDER BY', 'Because of the auditing'], 0, 'With no condition set there is no WHERE at all.'],
  ['m', 'What does Querydsl need in addition?', ['A second database', 'A reactive driver', 'Generated Q classes, so an annotation processor in the build', 'Spring Security'], 2, 'QFlat.flat.rent.loe(1000) is type-safe thanks to generation.'],
  ['m', 'Which type is best for `createdAt`?', ['`LocalDateTime`', '`String`', '`java.util.Date` with a time zone in the name', '`Instant`'], 3, 'It is an unambiguous point in time, independent of the zone of the server.'],
  ['o', `import java.util.*;
import java.util.function.*;

public class Main {
  public static void main(String[] args) throws Exception {
    Predicate<Integer> small = x -> x < 10, even = x -> x % 2 == 0;
    var spec = small.and(even.negate()).or(x -> x == 100);
    System.out.println(List.of(3, 4, 11, 100, 7).stream().filter(spec).toList());
  }
}`, ['[3, 4, 7]', '[3, 100, 7]', '[3, 11, 7]', '[100]'], 1, 'Odd numbers below ten, or exactly 100.'],
  ['o', `import java.util.*;
import java.util.function.*;

public class Main {
  public static void main(String[] args) throws Exception {
    Map<String, Object> filter = new LinkedHashMap<>();
    filter.put("city = ?", "Pune"); filter.put("rent <= ?", null); filter.put("garden = ?", true);
    var where = new StringJoiner(" and ", " where ", "").setEmptyValue("");
    var values = new ArrayList<Object>();
    filter.forEach((sql, v) -> { if (v != null) { where.add(sql); values.add(v); } });
    System.out.println("select *" + where + " " + values);
  }
}`, ['select * where city = ? and garden = ? [Pune, true]', 'select * where city = ? and rent <= ? and garden = ? [Pune, null, true]', 'select * [Pune, true]', 'select * where city = ?, garden = ? [Pune, true]'], 0, 'Only set filters appear, text and values stay separate.'],
  ['o', `import java.util.*;
import java.util.function.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var none = new StringJoiner(" and ", " where ", "");
    var better = new StringJoiner(" and ", " where ", "").setEmptyValue("");
    System.out.println("[" + none + "] [" + better + "]");
  }
}`, ['[] []', '[null] []', '[ where ] []', '[ where ] [ where ]'], 2, 'Without setEmptyValue a lonely “where” remains, a syntax error in SQL.'],
  ['o', `import org.springframework.data.jpa.domain.Specification;

public class Main {
  public static void main(String[] args) throws Exception {
    try { Specification.where((Specification<String>) null); System.out.println("ok"); }
    catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }
    System.out.println(Specification.<String>unrestricted().toPredicate(null, null, null));
  }
}`, ['ok\nnull', 'Specification must not be null\n1=1', 'ok\n1=1', 'Specification must not be null\nnull'], 3, 'Spring Data 4 requires unrestricted(), which contributes no condition.', {lib: 'Spring Data JPA 4.2'}],
  ['o', `import org.springframework.data.jpa.domain.Specification;

public class Main {
  public static void main(String[] args) throws Exception {
    int[] calls = {0};
    Specification<String> s = (root, query, cb) -> { calls[0]++; return null; };
    var all = Specification.allOf(s, s.and(s));
    System.out.print(calls[0] + " ");
    all.toPredicate(null, null, null);
    System.out.println(calls[0]);
  }
}`, ['3 3', '0 3', '0 2', '1 3'], 1, 'Combining only builds functions; they are evaluated when the query is created.', {lib: 'Spring Data JPA 4.2'}],
  ['o', `import org.springframework.data.domain.*;

class Flat {
  String city;
  int rooms;
  String getCity() { return city; }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var m = ExampleMatcher.matching().withIgnorePaths("rooms").withIgnoreCase("city");
    System.out.println(m.isAllMatching() + " " + m.getIgnoredPaths() + " " + m.getNullHandler());
    System.out.println(ExampleMatcher.matchingAny().isAnyMatching());
  }
}`, ['true [rooms] IGNORE\ntrue', 'false [rooms] INCLUDE\ntrue', 'true [city] IGNORE\nfalse', 'true [rooms, city] IGNORE\ntrue'], 0, 'Null values are ignored by default; primitives must be excluded by hand.', {lib: 'Spring Data JPA 4.2'}],
  ['o', `import org.springframework.data.domain.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var base = ExampleMatcher.matching();
    base.withIgnorePaths("rooms");
    System.out.println(base.getIgnoredPaths().size() + " " + base.withIgnorePaths("rooms", "id").getIgnoredPaths().size());
  }
}`, ['1 2', '1 3', '0 2', '0 0'], 2, 'ExampleMatcher is immutable: whoever ignores the return value changes nothing.', {lib: 'Spring Data JPA 4.2'}],
  ['o', `import java.time.*;
import java.util.*;
import java.util.function.*;

class Row { Instant created, changed; String by; }
class Listener {
  Clock clock; Supplier<Optional<String>> user;
  void touch(Row r) {
    if (r.created == null) r.created = clock.instant();
    r.changed = clock.instant();
    r.by = user.get().orElse(null);
  }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var l = new Listener();
    var r = new Row();
    l.clock = Clock.fixed(Instant.parse("2026-01-01T10:00:00Z"), ZoneOffset.UTC); l.user = () -> Optional.of("asha");
    l.touch(r);
    l.clock = Clock.offset(l.clock, Duration.ofHours(1)); l.user = Optional::empty;
    l.touch(r);
    System.out.println(r.created + " " + r.changed + " " + r.by);
  }
}`, ['2026-01-01T11:00:00Z 2026-01-01T11:00:00Z null', '2026-01-01T10:00:00Z 2026-01-01T11:00:00Z asha', '2026-01-01T10:00:00Z 2026-01-01T10:00:00Z asha', '2026-01-01T10:00:00Z 2026-01-01T11:00:00Z null'], 3, 'Creation remains, the change is renewed, and a missing user leaves null.'],
  ['o', `import java.util.*;

class Row { String text = "a"; int version = 1; }

public class Main {
  public static void main(String[] args) throws Exception {
    var db = new Row();
    int asha = db.version, ben = db.version;
    for (var e : List.of(Map.entry("asha", asha), Map.entry("ben", ben))) {
      if (db.version == e.getValue()) { db.text = e.getKey(); db.version++; System.out.print("ok "); }
      else System.out.print("conflict ");
    }
    System.out.println(db.text + " " + db.version);
  }
}`, ['ok ok ben 3', 'ok conflict asha 2', 'conflict conflict a 1', 'ok conflict ben 2'], 1, 'The second one still has version 1, but the row is at 2.'],
  ['o', `import java.util.*;
import java.util.function.*;

record Flat(int id, List<String> tags) { }

public class Main {
  public static void main(String[] args) throws Exception {
    var flats = List.of(new Flat(1, List.of("balcony", "bath")), new Flat(2, List.of("bath")));
    long join = flats.stream().flatMap(f -> f.tags().stream().filter(t -> t.startsWith("ba")).map(t -> f.id())).count();
    long exists = flats.stream().filter(f -> f.tags().stream().anyMatch(t -> t.startsWith("ba"))).count();
    System.out.println(join + " " + exists);
  }
}`, ['3 2', '2 2', '3 3', '4 2'], 0, 'The join delivers flat 1 twice; exists asks only whether there is a match.'],
  ['o', `import org.springframework.data.annotation.*;

class Contract {
  @CreatedBy String a;
  @LastModifiedDate java.time.Instant b;
}

public class Main {
  public static void main(String[] args) throws Exception {
    int n = 0;
    for (var f : Contract.class.getDeclaredFields()) for (var a : f.getAnnotations()) n += a.annotationType().getPackageName().endsWith("data.annotation") ? 1 : 0;
    var c = new Contract();
    System.out.println(n + " " + c.a + " " + c.b);
  }
}`, ['2 system 1970-01-01T00:00:00Z', '0 null null', '2 null null', '2 asha null'], 2, 'Annotations alone do nothing; somebody must read them, here the entity listener.', {lib: 'Spring Data JPA 4.2'}],
  ['o', `import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

public class Main {
  public static void main(String[] args) {
    var db = JdbcClient.create(new DriverManagerDataSource("jdbc:h2:mem:q;DB_CLOSE_DELAY=-1"));
    db.sql("create table c (id int, state varchar(9), changed_by varchar(9))").update();
    db.sql("insert into c values (1, 'a', 'asha')").update();
    db.sql("update c set state = 'b' where id = 1").update();
    System.out.println(db.sql("select state || ':' || changed_by from c").query(String.class).single());
  }
}`, ['b:null', 'b:ben', 'a:asha', 'b:asha'], 3, 'A statement that does not mention the column leaves the old name there.', {lib: 'Spring JDBC 7.1 (spring-tx, H2)'}],
  ['t', 'You need a search with many optional filters. Describe your solution with Spring Data JPA.', 'The controller receives a filter record in which every field may be null and validates it. A class FlatSpecs has one static method per filter that returns a Specification; if the value is missing, its lambda returns null and the condition is left out. Specification.allOf combines them. The repository extends JpaSpecificationExecutor, and I call findAll with the Specification and a Pageable, whose size is limited and whose sort keys come from an allow-list.\nFor the display I use a projection instead of entities. An empty form means no WHERE, so the limit is not optional. Conditions on collections I write as an exists subquery, so that no duplicates appear. Then I check the execution plans of the most frequent combinations and create suitable composite indexes. Tests: each filter alone, one combination, and the empty form, against the real database. If relevance or tolerance for typing errors is needed, it is a case for a search engine.'],
  ['t', 'Compare Specifications, Querydsl, Query by Example and a native query for dynamic searches.', 'Specifications are based on the Criteria API of JPA, need no further library and are combined with and, or and not. The syntax inside is somewhat unwieldy, and without the metamodel the property names are strings. Querydsl generates Q classes and reads almost like SQL with full type safety; in exchange there is a generator in the build and a dependency whose original project is hardly maintained.\nQuery by Example needs only a partly filled object and is quickly written, but knows only equality and text comparisons; ranges and nested or conditions are impossible, and primitive fields are always part of the condition. With native SQL and a small builder I have full control and all features of the database, but have to assemble it carefully with bound values. My order: QBE for tiny administration pages, Specifications as the normal case, SQL for complex or performance-critical searches.'],
  ['t', 'How does Spring Data auditing work inside?', 'The annotation @EnableJpaAuditing registers an AuditingHandler and connects it with the AuditingEntityListener. This class is a JPA entity listener with @PrePersist and @PreUpdate methods, which the persistence provider calls before an insert or update. The handler looks for the annotated fields in the metadata of the entity. For a new object it sets creation and modification fields, otherwise only the latter. It gets the time from a DateTimeProvider and the person from the AuditorAware bean.\nFrom this follow the limits: it works only for entities on which the listener is registered, usually through a mapped superclass or globally in orm.xml, and only for changes that go through the EntityManager. Bulk statements, JDBC and scripts do not trigger callbacks. And if one of the parts is missing, there is no error, the fields simply remain null; so I write a test for it.'],
  ['t', 'What options are there for a complete change history, and how do you choose?', 'Hibernate Envers: annotate the entity with @Audited, and with each commit it writes the state into a table with a revision number, on which a revision entity can hold user and reason. Little code, but tied to the entity model, and it does not see direct SQL. Database triggers write old and new values for every writer, also for scripts; the application user must be passed in a session variable, and the logic lies outside the Java code.\nChange data capture, for example with Debezium, reads the transaction log and sends changes to a topic, good for other systems. A business event log records what happened in terms of the domain, with the reason, such as “limit raised”. I choose by the question: technical traceability by Envers or triggers, business questions by events. In regulated areas the history must be protected against changes, and in every case I plan its growth, retention periods and the deletion of personal data.'],
  ['t', 'Which mistakes happen with joins in Specifications?', 'The first is duplicates: a join with a collection delivers a row per match, so the same entity appears several times and pages are not full. query.distinct(true) helps, but costs sorting over all columns; an exists subquery is cleaner. The second is repeated joins: each Specification that calls root.join creates its own join, so filters on the same association should share it, for example through a helper method that looks in root.getJoins() first.\nThe third concerns fetch: a page executes the Specification also for the count query, and there a fetch without the owner in the select list is an error, so I check the result type or use an entity graph. The fourth is the type of join: join is an inner join by default; with an or condition on an optional association, rows without a partner disappear, so a left join is needed. I always look at the generated SQL.'],
  ['t', 'Auditing fields and `@Version`: how do they differ, and why do you often need both?', 'The auditing fields are information for people: who created the row and who changed it last, and when. They prevent nothing. If two users open the same data set and save one after the other, the second overwrites the first, and the fields show only the second name.\n@Version is a protection mechanism. The version read is included in the WHERE clause of the UPDATE and increased; if another transaction was faster, zero rows are affected and Spring throws an ObjectOptimisticLockingFailureException. For this to work across the editing time in the browser, the client must send the version back, and I must compare it with the loaded one, because Hibernate checks only within the entity’s own life. A timestamp as a version is possible, but less reliable because of its resolution. For tables that people edit I therefore use both and show in the conflict message, with the help of the auditing fields, who was faster.'],
  ['t', 'How do you make sure that bulk updates and jobs are recorded correctly in the auditing?', 'First I make a rule: whoever writes past the EntityManager sets the columns himself. In a @Modifying query I add changedAt and changedBy as parameters; with SpEL, :#{…}, a bean can supply them. For JDBC batches the columns belong to the statement. A code review or a test that searches for update statements without changed_at helps not to forget.\nFor jobs and message listeners AuditorAware returns a technical name, for instance from a thread-bound or scoped value that the job sets at the beginning, such as system:invoice-job. If a person triggered the job, I store that too. If the requirement is that really every change is recorded, including administrators with direct access, the application is the wrong place, and triggers in the database do it. Default values such as default now() at least secure the creation time.'],
  ['t', 'How do you test Specifications and auditing?', 'Specifications I test with @DataJpaTest and the real database in a container, as the generated SQL and the comparison of texts depend on it. I store a handful of data sets that differ in exactly one property, and write a test per filter, one for a combination with or, and one for the empty filter. For conditions on collections there is a data set that matches twice, to detect duplicates. The unit test with a mocked CriteriaBuilder brings nothing.\nFor auditing the test configuration contains a fixed AuditorAware and a DateTimeProvider with a clock I can move; @DataJpaTest does not automatically load my @EnableJpaAuditing configuration, so it must be imported. The test creates, changes as another user after an hour, calls flush and clear, and compares all four fields. This also finds the classic error that the listener is missing on a new entity.'],
  ['t', 'Why are strings like `root.get("rent")` risky, and what are the alternatives?', 'The compiler does not know them. If the field is renamed or its type changes, the code still compiles and fails only when this filter is used, perhaps weeks later. The type parameter in root.<Integer>get is also only a claim. A test that runs every Specification once is the minimum.\nThe JPA static metamodel solves it: an annotation processor (hibernate-processor) generates for each entity a class such as Flat_ with typed attributes, and root.get(Flat_.rent) is checked at compile time, including comparisons with a wrong type. The costs are one entry in the build and generated classes in the IDE. Querydsl does the same with its Q classes. Newer Spring Data versions additionally offer type-safe property paths with method references. If I have only five filters, strings collected in one class plus a test are acceptable.'],
  ['t', 'When is Spring Data’s dynamic search no longer sufficient?', 'When the requirement is no longer “rows that fulfil conditions” but “the best matches”. Relevance, tolerance for typing errors, word stems, synonyms, highlighting and facets with counts are the job of a full-text index. In PostgreSQL tsvector and pg_trgm go a long way and need no second system. Beyond that there are Elasticsearch or OpenSearch, which are fed with events or change data capture and are always a little behind.\nThe second limit is performance: any combination of twenty filters on fifty million rows cannot be supported by B-tree indexes for every case. A search engine or a column store with its inverted or bitmap structures is better there. The price is a second copy of the data with its own operation, consistency questions and permissions that must be applied again. So I first measure, optimise the five frequent combinations, and only then introduce a new system.'],
  ['c', 'Conditions with parameters', 'Write record-like class `Cond` with the methods `static Cond eq(String col, Object v)`, `static Cond le(String col, Object v)`, `Cond and(Cond o)`, `Cond or(Cond o)`, `Cond not()`, `String sql()`, `List<Object> args()`. If the value is `null`, the condition is **empty**: empty parts are left out by `and` and `or`, `not` of an empty one stays empty, and its `sql()` is `""`. `or` within `and` gets brackets, `and` within `or` does not; `not` always writes `not (…)`.', `import java.util.*;
class Cond {
  final String sql; final List<Object> args;
  Cond(String sql, List<Object> args) { this.sql = sql; this.args = args; }
  static Cond eq(String col, Object v) { return new Cond(col + " = '" + v + "'", List.of()); }
  static Cond le(String col, Object v) { return new Cond(col + " <= '" + v + "'", List.of()); }
  Cond and(Cond o) { return new Cond(sql + " and " + o.sql, args); }
  Cond or(Cond o) { return new Cond(sql + " or " + o.sql, args); }
  Cond not() { return new Cond("not " + sql, args); }
  String sql() { return sql; }
  List<Object> args() { return args; }
}`, `Cond city = Cond.eq("city", "Pune"), rent = Cond.le("rent", 900), none = Cond.eq("x", null);
checkEq("city = ?", city.sql(), "eq"); checkEq("[Pune]", city.args().toString(), "args");
checkEq("city = ? and rent <= ?", city.and(none).and(rent).sql(), "empty left out");
checkEq("rent <= ?", none.or(rent).sql(), "empty in or");
checkEq("", none.not().and(none).sql(), "all empty");
checkEq("(city = ? or rent <= ?) and city = ?", city.or(rent).and(city).sql(), "brackets");
checkEq("[Pune, 900, Pune]", city.or(rent).and(city).args().toString(), "order of the args");
checkEq("city = ? and rent <= ? or rent <= ?", city.and(rent).or(rent).sql(), "and in or without brackets");
checkEq("not (city = ? or rent <= ?) and rent <= ?", city.or(rent).not().and(rent).sql(), "not");
checkEq("rent <= ? and (city = ? or rent <= ?)", rent.and(city.or(rent)).sql(), "brackets on the right");
checkEq("city = ?", city.sql(), "immutable");
check(!Cond.eq("city", "x' or '1'='1").sql().contains("1'"), "value not in the text");`, `import java.util.*;
class Cond {
  private final String sql; private final List<Object> args; private final boolean isOr;
  private Cond(String sql, List<Object> args, boolean isOr) { this.sql = sql; this.args = args; this.isOr = isOr; }
  private static Cond leaf(String sql, Object v) { return v == null ? new Cond("", List.of(), false) : new Cond(sql, List.of(v), false); }
  static Cond eq(String col, Object v) { return leaf(col + " = ?", v); }
  static Cond le(String col, Object v) { return leaf(col + " <= ?", v); }

  Cond and(Cond o) { return join(o, " and ", inner(), o.inner(), false); }
  Cond or(Cond o) { return join(o, " or ", sql, o.sql, true); }
  Cond not() { return sql.isEmpty() ? this : new Cond("not (" + sql + ")", args, false); }

  private Cond join(Cond o, String word, String left, String right, boolean or) {
    if (sql.isEmpty()) return o;
    if (o.sql.isEmpty()) return this;
    var all = new ArrayList<>(args);
    all.addAll(o.args);
    return new Cond(left + word + right, List.copyOf(all), or);
  }
  private String inner() { return isOr ? "(" + sql + ")" : sql; }
  String sql() { return sql; }
  List<Object> args() { return args; }
}`],
  ['c', 'Auditing by reflection', 'The annotations `Created`, `Changed`, `ChangedBy` are given in the starter. Write class `Auditor` with `Auditor(LongSupplier clock, Supplier<String> user)` and `void beforeSave(Object entity)`. All annotated fields, also **inherited** private ones, are set: `@Created` (Long) only if it is `null`, `@Changed` (Long) always, `@ChangedBy` (String) always; if the user is `null`, `"system"`. The clock is read exactly **once** per call, so both times are equal at creation.', `import java.lang.annotation.*;
import java.util.function.*;
@Retention(RetentionPolicy.RUNTIME) @interface Created { }
@Retention(RetentionPolicy.RUNTIME) @interface Changed { }
@Retention(RetentionPolicy.RUNTIME) @interface ChangedBy { }
class Auditor {
  final LongSupplier clock; final Supplier<String> user;
  Auditor(LongSupplier clock, Supplier<String> user) { this.clock = clock; this.user = user; }
  void beforeSave(Object entity) {
    try {
      for (var f : entity.getClass().getDeclaredFields())
        if (f.isAnnotationPresent(Created.class) || f.isAnnotationPresent(Changed.class)) { f.setAccessible(true); f.set(entity, clock.getAsLong()); }
    } catch (IllegalAccessException e) { throw new IllegalStateException(e); }
  }
}`, `class Base { @Created private Long created; @Changed private Long changed; Long created() { return created; } Long changed() { return changed; } }
class Doc extends Base { @ChangedBy private String by; String title = "t"; String by() { return by; } }
long[] now = {100}; String[] user = {"asha"};
var a = new Auditor(() -> now[0]++, () -> user[0]);
var d = new Doc();
a.beforeSave(d);
checkEq(100L, d.created(), "created"); checkEq(100L, d.changed(), "the same moment"); checkEq("asha", d.by(), "by");
now[0] = 200; user[0] = null;
a.beforeSave(d);
checkEq(100L, d.created(), "creation stays"); checkEq(200L, d.changed(), "changed"); checkEq("system", d.by(), "without a user");
checkEq("t", d.title, "other fields untouched");
a.beforeSave(new Object());`, `import java.lang.annotation.*;
import java.lang.reflect.Field;
import java.util.function.*;
@Retention(RetentionPolicy.RUNTIME) @interface Created { }
@Retention(RetentionPolicy.RUNTIME) @interface Changed { }
@Retention(RetentionPolicy.RUNTIME) @interface ChangedBy { }
class Auditor {
  private final LongSupplier clock; private final Supplier<String> user;
  Auditor(LongSupplier clock, Supplier<String> user) { this.clock = clock; this.user = user; }
  void beforeSave(Object entity) {
    long now = clock.getAsLong();
    String who = user.get() == null ? "system" : user.get();
    try {
      for (Class<?> c = entity.getClass(); c != Object.class; c = c.getSuperclass())
        for (Field f : c.getDeclaredFields()) {
          boolean created = f.isAnnotationPresent(Created.class), changed = f.isAnnotationPresent(Changed.class), by = f.isAnnotationPresent(ChangedBy.class);
          if (!created && !changed && !by) continue;
          f.setAccessible(true);
          if (created && f.get(entity) == null) f.set(entity, now);
          if (changed) f.set(entity, now);
          if (by) f.set(entity, who);
        }
    } catch (IllegalAccessException e) { throw new IllegalStateException(e); }
  }
}`],
  ['c', 'A change history', 'Write class `History` with `void record(String id, Map<String, String> state, String user, long time)`, `List<String> changes(String id)` and `Map<String, String> asOf(String id, long time)`. `changes` returns a line per changed field, in order of time, fields alphabetically: `10 asha state: null -> OPEN`. If nothing has changed, `record` stores nothing. A field that disappears changes to `null`. `asOf` returns the state valid at that time (inclusive), before the first record an empty map. Later changes to the passed map must have no effect.', `import java.util.*;
class History {
  private final Map<String, List<Map<String, String>>> states = new HashMap<>();
  void record(String id, Map<String, String> state, String user, long time) { states.computeIfAbsent(id, k -> new ArrayList<>()).add(state); }
  List<String> changes(String id) { return List.of(); }
  Map<String, String> asOf(String id, long time) { return states.get(id).getLast(); }
}`, `var h = new History();
var s = new HashMap<>(Map.of("state", "OPEN", "limit", "5"));
h.record("c1", s, "asha", 10);
h.record("c1", s, "ben", 15);
s.put("limit", "9"); s.remove("state");
h.record("c1", s, "ben", 20);
checkEq("[10 asha limit: null -> 5, 10 asha state: null -> OPEN, 20 ben limit: 5 -> 9, 20 ben state: OPEN -> null]", h.changes("c1").toString(), "changes");
checkEq("5", h.asOf("c1", 19).get("limit"), "earlier state"); checkEq("9", h.asOf("c1", 20).get("limit"), "inclusive");
checkEq(0, h.asOf("c1", 9).size(), "before the first"); checkEq(0, h.asOf("zz", 9).size(), "unknown id");
checkEq("[]", h.changes("zz").toString(), "no history");
s.put("limit", "77"); checkEq("9", h.asOf("c1", 99).get("limit"), "copied");`, `import java.util.*;
class History {
  private record Version(Map<String, String> state, String user, long time) { }
  private final Map<String, List<Version>> versions = new HashMap<>();

  void record(String id, Map<String, String> state, String user, long time) {
    var list = versions.computeIfAbsent(id, k -> new ArrayList<>());
    var before = list.isEmpty() ? Map.<String, String>of() : list.getLast().state();
    if (!before.equals(state)) list.add(new Version(new HashMap<>(state), user, time));
  }
  List<String> changes(String id) {
    var out = new ArrayList<String>();
    Map<String, String> before = Map.of();
    for (Version v : versions.getOrDefault(id, List.of())) {
      var fields = new TreeSet<>(before.keySet());
      fields.addAll(v.state().keySet());
      for (String f : fields)
        if (!Objects.equals(before.get(f), v.state().get(f))) out.add(v.time() + " " + v.user() + " " + f + ": " + before.get(f) + " -> " + v.state().get(f));
      before = v.state();
    }
    return out;
  }
  Map<String, String> asOf(String id, long time) {
    Map<String, String> found = Map.of();
    for (Version v : versions.getOrDefault(id, List.of())) if (v.time() <= time) found = v.state();
    return found;
  }
}`],
],
'transactional-deep': [
  ['m', 'What does the default propagation `REQUIRED` do?', ['Always begins a new transaction', 'Joins an existing transaction or begins one', 'Fails without a transaction', 'Runs without a transaction'], 1, 'So several repository calls form one unit.'],
  ['m', 'Which propagation requires a second database connection if a transaction is already running?', ['REQUIRES_NEW', 'NESTED', 'MANDATORY', 'SUPPORTS'], 0, 'The outer transaction is suspended but keeps its connection.'],
  ['m', 'What technique is behind `NESTED`?', ['A second connection', 'Two-phase commit', 'A savepoint', 'A new thread'], 2, 'Only the part since the savepoint is undone.'],
  ['m', '`MANDATORY` is called without a transaction. What happens?', ['A new one begins', 'It runs without one', 'The call is delayed', 'IllegalTransactionStateException'], 3, 'It guards methods that make sense only as part of a larger operation.'],
  ['m', 'Which exceptions lead to a rollback by default?', ['All', 'RuntimeException and Error', 'Only SQLException', 'Only checked exceptions'], 1, 'Checked exceptions commit unless rollbackFor is set.'],
  ['m', 'How do you change this rule for the whole application since Spring 6.2?', ['`@EnableTransactionManagement(rollbackOn = RollbackOn.ALL_EXCEPTIONS)`', '`spring.rollback=true`', '`@Rollback` on the main class', 'Not possible'], 0, 'The default is RUNTIME_EXCEPTIONS.'],
  ['m', 'Why does the `UnexpectedRollbackException` exist at all?', ['To report a deadlock', 'Because of a lost connection', 'So that a caller who sees a normal return does not wrongly believe in a commit', 'For tests'], 2, 'The outer method returned normally, but the transaction was already marked.'],
  ['m', 'Which isolation level does `Isolation.DEFAULT` mean?', ['SERIALIZABLE', 'READ_UNCOMMITTED', 'Always READ_COMMITTED', 'The setting of the database'], 3, 'For PostgreSQL this is READ_COMMITTED, for MySQL REPEATABLE_READ.'],
  ['m', 'A transaction with SERIALIZABLE ends with SQL state 40001. What is right?', ['Report a 500', 'Repeat the whole transaction', 'Repeat only the last statement', 'Lower the timeout'], 1, 'The database has cancelled one of the competing transactions; repeating is expected.'],
  ['m', 'An inner method with `isolation = SERIALIZABLE` joins an outer READ_COMMITTED transaction. Which level applies?', ['READ_COMMITTED', 'SERIALIZABLE', 'The higher one', 'An exception in every case'], 0, 'The setting of the joining method is ignored without validateExistingTransaction.'],
  ['m', 'What does `readOnly = true` mean for Hibernate?', ['Entities become immutable', 'An exception at every setter', 'Flush mode manual: no dirty checking, changes are not written', 'The second-level cache is used'], 2, 'This saves work, but a forgotten write stays silent.'],
  ['m', 'How does `timeout = 1` act if the method sleeps for 3 seconds and then ends without another statement?', ['The method is interrupted after 1 s', 'The connection is closed after 1 s', 'Always a rollback after 1 s', 'Nobody interrupts it; the deadline is checked only at a statement'], 3, 'The remaining time is passed to statements; code is not stopped.'],
  ['m', 'Best protection against overselling with a simple stock counter?', ['readOnly = true', '`update … set stock = stock - 1 where id = ? and stock > 0`', 'A longer timeout', 'NESTED'], 1, 'One atomic statement; zero affected rows mean sold out.'],
  ['m', 'Where must a retry stand?', ['Outside the transaction', 'Inside the transaction', 'In the repository', 'In the database'], 0, 'Each attempt needs a fresh transaction and freshly read data.'],
  ['m', 'To what does Spring bind a transaction (in the imperative model)?', ['To the HTTP session', 'To the bean', 'To the thread', 'To the entity'], 2, 'The connection lies in a ThreadLocal of the TransactionSynchronizationManager.'],
  ['m', 'Which transaction manager does an application with JPA need that also uses JdbcClient on the same data source?', ['Two managers', 'JtaTransactionManager', 'DataSourceTransactionManager', 'JpaTransactionManager'], 3, 'It also exposes its JDBC connection to JDBC code on the same DataSource.'],
  ['m', 'Class: `@Transactional(readOnly = true)`, method: `@Transactional`. What applies to the method?', ['readOnly = true', 'readOnly = false, the method annotation replaces that of the class', 'Both are combined', 'A start error'], 1, 'The more specific annotation wins completely; settings are not merged.'],
  ['m', '`NESTED` with a plain JpaTransactionManager inside a transaction: what happens?', ['NestedTransactionNotSupportedException', 'A savepoint', 'A new transaction', 'It is ignored'], 0, 'The persistence context cannot be reset to a savepoint, so it is off by default.'],
  ['m', 'What is `setRollbackOnly()` good for?', ['Faster commits', 'Reading only', 'Discarding everything without throwing an exception', 'Rolling back only the last statement'], 2, 'For example when a result object reports a refusal.'],
  ['m', 'An audit entry should remain even if the order fails. Which propagation for the audit method?', ['REQUIRED', 'NESTED', 'SUPPORTS', 'REQUIRES_NEW'], 3, 'Only its own transaction is independent of the outer one.'],
  ['o', `import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.jdbc.support.JdbcTransactionManager;
import org.springframework.transaction.*;
import org.springframework.transaction.support.*;

public class Main {
  public static void main(String[] args) {
    var ds = new DriverManagerDataSource("jdbc:h2:mem:q;DB_CLOSE_DELAY=-1");
    var db = JdbcClient.create(ds);
    var tx = new TransactionTemplate(new JdbcTransactionManager(ds));
    db.sql("create table t (x int)").update();
    try { tx.executeWithoutResult(s -> { db.sql("insert into t values (1)").update(); throw new IllegalStateException(); }); }
    catch (IllegalStateException e) { System.out.print("caught "); }
    System.out.println(db.sql("select count(*) from t").query(Integer.class).single());
  }
}`, ['caught 1', 'caught 0', '0', '1'], 1, 'The template rolls back and passes the exception on.', {lib: 'Spring JDBC 7.1 (spring-tx, H2)'}],
  ['o', `import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.jdbc.support.JdbcTransactionManager;
import org.springframework.transaction.*;
import org.springframework.transaction.support.*;

public class Main {
  public static void main(String[] args) {
    var ds = new DriverManagerDataSource("jdbc:h2:mem:q;DB_CLOSE_DELAY=-1");
    var db = JdbcClient.create(ds);
    var tx = new TransactionTemplate(new JdbcTransactionManager(ds));
    db.sql("create table t (x int)").update();
    tx.executeWithoutResult(s -> {
      db.sql("insert into t values (1)").update();
      s.setRollbackOnly();
      db.sql("insert into t values (2)").update();
    });
    System.out.println(db.sql("select count(*) from t").query(Integer.class).single());
  }
}`, ['0', '1', '2', 'An exception'], 0, 'The outermost transaction rolls back silently: no exception, no rows.', {lib: 'Spring JDBC 7.1 (spring-tx, H2)'}],
  ['o', `import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.jdbc.support.JdbcTransactionManager;
import org.springframework.transaction.*;
import org.springframework.transaction.support.*;

public class Main {
  public static void main(String[] args) {
    var ds = new DriverManagerDataSource("jdbc:h2:mem:q;DB_CLOSE_DELAY=-1");
    var db = JdbcClient.create(ds);
    var tx = new TransactionTemplate(new JdbcTransactionManager(ds));
    db.sql("create table t (x int)").update();
    try {
      tx.executeWithoutResult(outer -> {
        db.sql("insert into t values (1)").update();
        try { tx.executeWithoutResult(inner -> { throw new IllegalStateException(); }); } catch (IllegalStateException e) { System.out.print("inner "); }
      });
    } catch (UnexpectedRollbackException e) { System.out.print("unexpected "); }
    System.out.println(db.sql("select count(*) from t").query(Integer.class).single());
  }
}`, ['inner 1', 'unexpected 0', 'inner unexpected 0', 'inner 0'], 2, 'Both share a transaction; the inner failure marks it as rollback-only.', {lib: 'Spring JDBC 7.1 (spring-tx, H2)'}],
  ['o', `import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.jdbc.support.JdbcTransactionManager;
import org.springframework.transaction.*;
import org.springframework.transaction.support.*;

public class Main {
  public static void main(String[] args) {
    var ds = new DriverManagerDataSource("jdbc:h2:mem:q;DB_CLOSE_DELAY=-1");
    var db = JdbcClient.create(ds);
    var tx = new TransactionTemplate(new JdbcTransactionManager(ds));
    db.sql("create table t (x int)").update();
    var fresh = new TransactionTemplate(tx.getTransactionManager());
    fresh.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
    try {
      tx.executeWithoutResult(o -> {
        db.sql("insert into t values (1)").update();
        fresh.executeWithoutResult(i -> db.sql("insert into t values (2)").update());
        throw new IllegalStateException();
      });
    } catch (IllegalStateException e) { }
    System.out.println(db.sql("select count(*) from t").query(Integer.class).single());
  }
}`, ['0', '2', 'An exception', '1'], 3, 'The inner transaction was already committed on its own connection.', {lib: 'Spring JDBC 7.1 (spring-tx, H2)'}],
  ['o', `import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.jdbc.support.JdbcTransactionManager;
import org.springframework.transaction.*;
import org.springframework.transaction.support.*;

public class Main {
  public static void main(String[] args) {
    var ds = new DriverManagerDataSource("jdbc:h2:mem:q;DB_CLOSE_DELAY=-1");
    var db = JdbcClient.create(ds);
    var tx = new TransactionTemplate(new JdbcTransactionManager(ds));
    db.sql("create table t (x int)").update();
    var nested = new TransactionTemplate(tx.getTransactionManager());
    nested.setPropagationBehavior(TransactionDefinition.PROPAGATION_NESTED);
    tx.executeWithoutResult(o -> {
      for (int i = 1; i <= 4; i++) {
        int n = i;
        try { nested.executeWithoutResult(s -> { db.sql("insert into t values (?)").param(n).update(); if (n % 2 == 0) throw new IllegalStateException(); }); }
        catch (IllegalStateException e) { }
      }
    });
    System.out.println(db.sql("select count(*) from t").query(Integer.class).single());
  }
}`, ['4', '2', '0', '1'], 1, 'Each failed part goes back to its savepoint, lines 1 and 3 remain.', {lib: 'Spring JDBC 7.1 (spring-tx, H2)'}],
  ['o', `import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.jdbc.support.JdbcTransactionManager;
import org.springframework.transaction.*;
import org.springframework.transaction.support.*;

public class Main {
  public static void main(String[] args) {
    var ds = new DriverManagerDataSource("jdbc:h2:mem:q;DB_CLOSE_DELAY=-1");
    var db = JdbcClient.create(ds);
    var tx = new TransactionTemplate(new JdbcTransactionManager(ds));
    db.sql("create table t (x int)").update();
    System.out.print(TransactionSynchronizationManager.isActualTransactionActive() + " ");
    tx.executeWithoutResult(s -> {
      System.out.print(TransactionSynchronizationManager.isActualTransactionActive() + " " + s.isNewTransaction() + " ");
      tx.executeWithoutResult(i -> System.out.print(i.isNewTransaction() + " "));
    });
    System.out.println(db.sql("select count(*) from t").query(Integer.class).single());
  }
}`, ['false true true false 0', 'false true true true 0', 'true true false false 0', 'false false true false 0'], 0, 'The inner call has joined, so it does not own the transaction.', {lib: 'Spring JDBC 7.1 (spring-tx, H2)'}],
  ['o', `import org.springframework.transaction.annotation.*;
import org.springframework.transaction.interceptor.TransactionAttribute;

class S {
  @Transactional public void a() { }
  @Transactional(rollbackFor = Exception.class) public void b() { }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var source = new AnnotationTransactionAttributeSource();
    for (String m : new String[] { "a", "b" }) {
      TransactionAttribute t = source.getTransactionAttribute(S.class.getMethod(m), S.class);
      System.out.print(t.rollbackOn(new java.io.IOException()) + "," + t.rollbackOn(new IllegalStateException()) + "," + t.rollbackOn(new StackOverflowError()) + " ");
    }
  }
}`, ['true,true,true true,true,true', 'false,true,false true,true,true', 'false,true,true true,true,true', 'false,true,true true,false,true'], 2, 'Error counts too; only checked exceptions differ.', {lib: 'Spring JDBC 7.1 (spring-tx, H2)'}],
  ['o', `import org.springframework.transaction.annotation.*;
import org.springframework.transaction.interceptor.TransactionAttribute;

class S {
  @Transactional(rollbackFor = RuntimeException.class, noRollbackFor = IllegalArgumentException.class)
  public void a() { }
}

public class Main {
  public static void main(String[] args) throws Exception {
    TransactionAttribute t = new AnnotationTransactionAttributeSource().getTransactionAttribute(S.class.getMethod("a"), S.class);
    System.out.println(t.rollbackOn(new NumberFormatException()) + " " + t.rollbackOn(new IllegalStateException()));
  }
}`, ['true true', 'true false', 'false false', 'false true'], 3, 'NumberFormatException is closer to IllegalArgumentException, so the more specific rule wins.', {lib: 'Spring JDBC 7.1 (spring-tx, H2)'}],
  ['o', `import org.springframework.transaction.annotation.*;
import org.springframework.transaction.interceptor.TransactionAttribute;

@Transactional(readOnly = true, timeout = 5)
class S {
  public void read() { }
  @Transactional
  public void write() { }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var source = new AnnotationTransactionAttributeSource();
    for (String m : new String[] { "read", "write" }) {
      TransactionAttribute t = source.getTransactionAttribute(S.class.getMethod(m), S.class);
      System.out.print(t.isReadOnly() + " " + t.getTimeout() + " ");
    }
  }
}`, ['true 5 true 5', 'true 5 false -1', 'true 5 false 5', 'false -1 false -1'], 1, 'The annotation on the method replaces that of the class completely, the timeout too.', {lib: 'Spring JDBC 7.1 (spring-tx, H2)'}],
  ['o', `import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.jdbc.support.JdbcTransactionManager;
import org.springframework.transaction.*;
import org.springframework.transaction.support.*;

public class Main {
  public static void main(String[] args) {
    var ds = new DriverManagerDataSource("jdbc:h2:mem:q;DB_CLOSE_DELAY=-1");
    var db = JdbcClient.create(ds);
    var tx = new TransactionTemplate(new JdbcTransactionManager(ds));
    db.sql("create table t (x int)").update();
    var never = new TransactionTemplate(tx.getTransactionManager());
    never.setPropagationBehavior(TransactionDefinition.PROPAGATION_NEVER);
    never.executeWithoutResult(s -> db.sql("insert into t values (1)").update());
    try { tx.executeWithoutResult(s -> never.executeWithoutResult(i -> { })); }
    catch (IllegalTransactionStateException e) { System.out.print("refused "); }
    System.out.println(db.sql("select count(*) from t").query(Integer.class).single());
  }
}`, ['refused 1', 'refused 0', '1', '0'], 0, 'Without a transaction each statement is final at once; inside one NEVER refuses.', {lib: 'Spring JDBC 7.1 (spring-tx, H2)'}],
  ['o', `import java.util.*;

public class Main {
  static final ThreadLocal<List<String>> TX = new ThreadLocal<>();
  static final List<String> DB = Collections.synchronizedList(new ArrayList<>());
  static void write(String s) { if (TX.get() == null) DB.add(s); else TX.get().add(s); }

  public static void main(String[] args) throws Exception {
    TX.set(new ArrayList<>());
    write("a");
    Thread t = new Thread(() -> write("b"));
    t.start(); t.join();
    TX.remove();                     // rollback: never copied to DB
    System.out.println(DB);
  }
}`, ['[]', '[a, b]', '[b]', '[a]'], 2, 'The other thread does not belong to the transaction, its write is final.'],
  ['o', `public class Main {
  static int stock = 1;
  static int sell() { if (stock > 0) { stock--; return 1; } return 0; }        // atomic: check and change in one step

  public static void main(String[] args) {
    int a = stock, b = stock, sold = 0;          // both read first
    if (a > 0) { stock = a - 1; sold++; }
    if (b > 0) { stock = b - 1; sold++; }
    System.out.print(sold + " " + stock + " | ");
    stock = 1;
    System.out.println(sell() + sell() + " " + stock);
  }
}`, ['1 0 | 1 0', '2 -1 | 1 0', '2 0 | 2 0', '2 0 | 1 0'], 3, 'Read first, write later sells one item twice; check and change must be one step.'],
  ['t', 'Explain what happens technically when a `@Transactional` method is called.', 'The caller holds a proxy, not the object itself. In its chain of interceptors is the TransactionInterceptor. It reads the attributes of the annotation, selects the transaction manager and calls getTransaction. According to the propagation the manager begins a new transaction or joins. When beginning, it fetches a connection from the pool, sets isolation level and read-only flag, switches auto-commit off and binds the connection to the current thread through the TransactionSynchronizationManager.\nThen the actual method runs. JdbcTemplate, JdbcClient and Hibernate get exactly this connection from the thread. If the method returns normally, commit follows, including flush in JPA and callbacks before and after it. If an exception comes out, the rules decide: rollback for RuntimeException and Error, otherwise commit. Finally the binding is removed and the connection returned. Whoever only joined leaves the end to the one who began and can only mark it as rollback-only.'],
  ['t', 'Compare REQUIRED, REQUIRES_NEW and NESTED by means of two failure cases.', 'Case one: the inner method fails and the outer one catches the exception. With REQUIRED everything is lost, because the common transaction has been marked as rollback-only; the caller receives an UnexpectedRollbackException. With NESTED only the changes since the savepoint are undone, the rest can be committed. With REQUIRES_NEW the inner transaction is rolled back separately, and the outer one is not affected.\nCase two: the inner method was successful, and the outer one fails afterwards. With REQUIRED and NESTED the inner part is gone as well, since it belongs to the same transaction. With REQUIRES_NEW it has long been committed and remains. The resources differ too: REQUIRES_NEW needs a second connection while the first is waiting, which can block the pool, and it does not see uncommitted rows of the outer one. NESTED gets by with one, but needs savepoints and is not supported by JPA by default.'],
  ['t', 'Why does a checked exception commit, and how do you deal with it?', 'The rule was adopted from EJB: an unchecked exception is regarded as a technical failure, a checked one as an alternative result that the caller is expected to handle, so the work done should remain. In practice this surprises almost everyone, since for example an IOException in the middle of an operation leaves half the changes in the database, without any message.\nI have three ways. In the domain I throw only unchecked exceptions; then the default is right. For existing code I set rollbackFor = Exception.class, best in a composed annotation of our own such as @AppTransactional, so that nobody forgets it. Since Spring 6.2 the default can be changed centrally with @EnableTransactionManagement(rollbackOn = ALL_EXCEPTIONS). In addition I note that a caught exception does not count at all: whoever catches it in the method and logs it gets a commit. A test per important process that provokes the failure and checks the tables secures all this.'],
  ['t', 'How do you prevent two customers from buying the last item?', 'Under READ_COMMITTED “read, check in Java, write” is a race. The simplest solution puts check and change into one statement: update item set stock = stock - 1 where id = ? and stock > 0. The database locks the row for a moment, and the number of affected rows tells whether it worked. In addition a check constraint stock >= 0 secures against every other path.\nIf more logic belongs to it, I choose by competition. With little competition optimistic locking with @Version: the loser gets an exception, and the operation is repeated outside the transaction a few times. With a very hot row select for update by @Lock(PESSIMISTIC_WRITE), with a short transaction and a lock timeout; several rows are always locked in the same order because of deadlocks. SERIALIZABLE works as well, but requires repeating for the whole transaction. For extreme sales the stock is divided into several rows or reserved through a queue.'],
  ['t', 'What does `readOnly = true` achieve, and what not?', 'For Hibernate the flush mode is set to manual. At the end of the transaction no dirty checking takes place, and loaded entities get no snapshot, which saves noticeable time and memory with large result sets. The JDBC connection receives setReadOnly(true); what follows depends on the driver and database: PostgreSQL refuses writes, others ignore it. A routing data source can use the flag to send the work to a read replica.\nIt is no protection you may rely on. A changed entity is silently not stored, which can hide an error for a long time. If the method is called within a writing transaction, it joins, and the flag has no effect. It also does not raise the isolation level: two queries in one read-only transaction can still see different states under READ_COMMITTED. Real protection against writing is given by a database user with only read rights. I set it on the service class and override it on writing methods.'],
  ['t', 'An import processes 10,000 lines, and bad lines should be skipped. Which transaction design do you choose?', 'First I clarify what should apply if the import is interrupted. If good lines may remain, I use no large transaction: the loop runs outside, and each line or each portion of a few hundred lines is processed in its own transaction, called through another bean or a TransactionTemplate. A bad line leads to a rollback of its portion, which I then process line by line. Progress is stored in the same transaction, so that a restart continues in the right place.\nIf all good lines should become visible together, NESTED fits with a savepoint per line in one transaction, with plain JDBC. But a transaction over many minutes holds locks and hinders cleaning up in the database, so a staging table is better: load everything there, validate, and take the valid lines over in one short statement. REQUIRES_NEW within an outer transaction I avoid, because it holds two connections without any benefit. For larger cases Spring Batch offers chunks, skipping and restart ready-made.'],
  ['t', 'Which isolation levels do you use, and what follows from a higher one?', 'Normally I stay with the default of the database, READ_COMMITTED in PostgreSQL. It prevents dirty reads, but not that a repeated query gives something else, and not lost updates when a program reads, calculates and writes. I solve these cases specifically: atomic updates, @Version, for update or constraints such as unique and exclusion.\nREPEATABLE_READ I use for reports that execute several queries and need one consistent snapshot; in PostgreSQL that costs little. SERIALIZABLE is right when a rule spans several rows, for example “at least one doctor on duty”, where locks are difficult to place. But then transactions fail with 40001 under competition, and the application must repeat the whole transaction, with a limited number and jitter, and without side effects inside such as mails. I set it at the beginning of the outermost transaction; a joined method cannot change it.'],
  ['t', 'When do you use `TransactionTemplate` instead of the annotation?', 'When the boundary of the transaction does not coincide with the boundary of a method. Typical: first a remote call without a transaction, then a short transaction that stores the result, then an answer. With the annotation I would have to split this into two beans because of self-invocation. The template makes begin and end visible in the code, works in private methods and lambdas, and lets me decide per section about propagation and isolation.\nIt is also useful in tests, to put data into the database in a separate, committed transaction, and in loops with one transaction per element. The drawbacks: a technical dependency in the business code and one more level of nesting. Therefore the annotation remains the normal case for ordinary service methods. The rules are the same: an unchecked exception leads to rollback, status.setRollbackOnly() discards without an exception. A template is thread-safe, but its settings should not be changed after creation.'],
  ['t', 'The application hangs under load, all threads wait for a connection. How can `REQUIRES_NEW` be to blame?', 'Each request begins an outer transaction and occupies a connection. Then it calls a method with REQUIRES_NEW, for example for an audit entry, and needs a second one. If as many requests run at once as the pool has connections, all are in the hands of outer transactions, and each waits for a second one that nobody can release. After connectionTimeout, 30 seconds with HikariCP, exceptions follow, and it begins anew. The database shows no locks, only idle transactions, which confuses the search.\nI recognise it in the thread dump: many threads in HikariPool.getConnection below a TransactionInterceptor that is itself called from a transactional method. Remedies: write the audit entry in the same transaction, if it need not survive; write it after completion, by an event listener; or collect it and store it asynchronously. If REQUIRES_NEW is really necessary, the pool needs more connections than there are simultaneously working threads. The formula is threads × (connections per thread − 1) + 1.'],
  ['t', 'How do you combine transactions with repetition after a conflict?', 'The order is decisive: the retry must lie outside, the transaction inside. After an ObjectOptimisticLockingFailureException, a deadlock or a serialization error the transaction is destroyed, and the data read are out of date. Each attempt therefore needs a new transaction that reads again and decides again. If @Retryable and @Transactional stand on the same method, the order of the advisors must be right; I prefer two levels or a RetryTemplate around a TransactionTemplate, because one can see it.\nOnly temporary errors are repeated: ConcurrencyFailureException and its subclasses, not constraint violations. Three to five attempts with a short random pause suffice; if it fails more often, the competition is too great and the design must change. Nothing must happen in the transaction that cannot be undone, such as mails or HTTP calls, since it may run several times. If a person has edited a form, I do not repeat automatically but report the conflict.'],
  ['c', 'Propagation', 'Write class `Tx` that imitates a transaction manager: `void required(Runnable r)`, `void requiresNew(Runnable r)`, `void nested(Runnable r)`, `void write(String row)`, `List<String> db()`. Without a transaction `write` is final at once. A `RuntimeException` rolls back and is passed on: in a joined `required` the whole transaction is marked, and the outermost then throws `IllegalStateException("rollback-only")` if it would otherwise commit. `nested` discards only its own writes (without a transaction like `required`). `requiresNew` commits independently.', `import java.util.*;
class Tx {
  private final List<String> db = new ArrayList<>();
  void required(Runnable r) { r.run(); }
  void requiresNew(Runnable r) { r.run(); }
  void nested(Runnable r) { r.run(); }
  void write(String row) { db.add(row); }
  List<String> db() { return db; }
}`, `Runnable boom = () -> { throw new UnsupportedOperationException(); };
Consumer<Runnable> quiet = r -> { try { r.run(); } catch (UnsupportedOperationException e) { } };
var t = new Tx();
t.write("free"); checkEq("[free]", t.db().toString(), "without a transaction");
quiet.accept(() -> t.required(() -> { t.write("a"); boom.run(); }));
checkEq("[free]", t.db().toString(), "rollback");
String msg = "";
try { t.required(() -> { t.write("b"); quiet.accept(() -> t.required(boom)); t.write("c"); }); } catch (IllegalStateException e) { msg = e.getMessage(); }
checkEq("rollback-only", msg, "marked"); checkEq("[free]", t.db().toString(), "all gone");
t.required(() -> { t.write("d"); quiet.accept(() -> t.nested(() -> { t.write("x"); boom.run(); })); t.nested(() -> t.write("e")); checkEq("[free]", t.db().toString(), "not visible yet"); });
checkEq("[free, d, e]", t.db().toString(), "savepoint");
quiet.accept(() -> t.required(() -> { t.write("y"); t.requiresNew(() -> t.write("audit")); boom.run(); }));
checkEq("[free, d, e, audit]", t.db().toString(), "independent");
quiet.accept(() -> t.required(() -> { t.nested(() -> t.write("z")); boom.run(); }));
checkEq("[free, d, e, audit]", t.db().toString(), "nested dies with the outer one");
t.nested(() -> t.write("f")); t.write("g");
checkEq("[free, d, e, audit, f, g]", t.db().toString(), "nested alone, then free again");`, `import java.util.*;
class Tx {
  private static class State { final List<String> writes = new ArrayList<>(); boolean marked; }
  private final List<String> db = new ArrayList<>();
  private State current;

  void required(Runnable r) {
    if (current == null) { begin(r); return; }
    try { r.run(); } catch (RuntimeException e) { current.marked = true; throw e; }
  }
  void requiresNew(Runnable r) { begin(r); }
  void nested(Runnable r) {
    if (current == null) { begin(r); return; }
    int savepoint = current.writes.size();
    boolean marked = current.marked;
    try { r.run(); }
    catch (RuntimeException e) {
      current.writes.subList(savepoint, current.writes.size()).clear();
      current.marked = marked;
      throw e;
    }
  }
  private void begin(Runnable r) {
    State suspended = current, mine = new State();
    current = mine;
    try {
      r.run();
      if (mine.marked) throw new IllegalStateException("rollback-only");
      db.addAll(mine.writes);
    } finally { current = suspended; }
  }
  void write(String row) { if (current == null) db.add(row); else current.writes.add(row); }
  List<String> db() { return db; }
}`],
  ['c', 'Rollback rules', 'Write class `Rules` with `Rules(List<Class<? extends Throwable>> rollbackFor, List<Class<? extends Throwable>> noRollbackFor)` and `boolean rollbackOn(Throwable t)`. The rule whose class has the **smallest distance** in the class hierarchy of `t` wins (distance 0 = the same class); at a tie rollback wins. If no rule fits: `true` for `RuntimeException` and `Error`, otherwise `false`.', `import java.util.*;
class Rules {
  private final List<Class<? extends Throwable>> yes, no;
  Rules(List<Class<? extends Throwable>> rollbackFor, List<Class<? extends Throwable>> noRollbackFor) { yes = rollbackFor; no = noRollbackFor; }
  boolean rollbackOn(Throwable t) {
    if (yes.contains(t.getClass())) return true;
    if (no.contains(t.getClass())) return false;
    return t instanceof RuntimeException;
  }
}`, `var def = new Rules(List.of(), List.of());
check(def.rollbackOn(new IllegalStateException()), "unchecked"); check(def.rollbackOn(new StackOverflowError()), "Error"); check(!def.rollbackOn(new java.io.IOException()), "checked");
var all = new Rules(List.of(Exception.class), List.of());
check(all.rollbackOn(new java.io.FileNotFoundException()), "subclass of the rule"); check(all.rollbackOn(new OutOfMemoryError()), "no rule fits: default");
var mix = new Rules(List.of(RuntimeException.class), List.of(IllegalArgumentException.class));
check(!mix.rollbackOn(new NumberFormatException()), "the closer rule wins"); check(mix.rollbackOn(new IllegalStateException()), "only the general one fits");
var rev = new Rules(List.of(NumberFormatException.class), List.of(RuntimeException.class));
check(rev.rollbackOn(new NumberFormatException()), "distance 0"); check(!rev.rollbackOn(new IllegalArgumentException()), "noRollbackFor for the rest");
var tie = new Rules(List.of(java.io.IOException.class), List.of(java.io.IOException.class));
check(tie.rollbackOn(new java.io.IOException()), "tie");`, `import java.util.*;
class Rules {
  private final List<Class<? extends Throwable>> yes, no;
  Rules(List<Class<? extends Throwable>> rollbackFor, List<Class<? extends Throwable>> noRollbackFor) { yes = rollbackFor; no = noRollbackFor; }

  boolean rollbackOn(Throwable t) {
    int y = distance(t, yes), n = distance(t, no);
    if (y == Integer.MAX_VALUE && n == Integer.MAX_VALUE) return t instanceof RuntimeException || t instanceof Error;
    return y <= n;
  }
  private static int distance(Throwable t, List<Class<? extends Throwable>> rules) {
    int d = 0;
    for (Class<?> c = t.getClass(); c != null; c = c.getSuperclass(), d++) if (rules.contains(c)) return d;
    return Integer.MAX_VALUE;
  }
}`],
  ['c', 'Optimistic store with retry', 'Write class `Stock` with `Stock(int n)`, `int[] read()` (value, version), `boolean write(int value, int expectedVersion)` (only if the version fits; increases it) and `static int retry(int attempts, Supplier<Boolean> action)`: calls until `true`, returns the number of the successful attempt, otherwise `IllegalStateException`. Plus `int sell(int quantity, int attempts, Runnable betweenReadAndWrite)`: reads, throws `IllegalArgumentException` if too little is there (no further attempt), runs the hook, writes; repeats after a conflict **with freshly read data** and returns the number of attempts.', `import java.util.function.*;
class Stock {
  private int value, version;
  Stock(int n) { value = n; }
  int[] read() { return new int[] { value, version }; }
  boolean write(int v, int expectedVersion) { value = v; version++; return true; }
  static int retry(int attempts, Supplier<Boolean> action) { return action.get() ? 1 : 0; }
  int sell(int quantity, int attempts, Runnable between) {
    int[] r = read();
    between.run();
    return retry(attempts, () -> write(r[0] - quantity, r[1]));
  }
}`, `var s = new Stock(5);
checkEq(1, s.sell(1, 3, () -> { }), "no conflict"); checkEq(4, s.read()[0], "sold");
int[] conflicts = {2};
checkEq(3, s.sell(1, 5, () -> { if (conflicts[0]-- > 0) { int[] r = s.read(); s.write(r[0] - 1, r[1]); } }), "third attempt");
checkEq(1, s.read()[0], "nothing lost: 4 - 2 - 1");
check(!s.write(99, 0), "old version refused"); checkEq(1, s.read()[0], "unchanged");
boolean few = false; try { s.sell(2, 3, () -> { }); } catch (IllegalArgumentException e) { few = true; }
check(few, "too little");
int[] n = {0}; boolean gaveUp = false;
try { Stock.retry(4, () -> { n[0]++; return false; }); } catch (IllegalStateException e) { gaveUp = true; }
check(gaveUp, "gives up"); checkEq(4, n[0], "four attempts");
boolean last = false; try { s.sell(1, 3, () -> { int[] r = s.read(); if (r[0] == 1) s.write(0, r[1]); }); } catch (IllegalArgumentException e) { last = true; }
check(last, "somebody else took the last one"); checkEq(0, s.read()[0], "not negative");`, `import java.util.function.*;
class Stock {
  private int value, version;
  Stock(int n) { value = n; }
  synchronized int[] read() { return new int[] { value, version }; }
  synchronized boolean write(int v, int expectedVersion) {
    if (version != expectedVersion) return false;
    value = v;
    version++;
    return true;
  }
  static int retry(int attempts, Supplier<Boolean> action) {
    for (int i = 1; i <= attempts; i++) if (action.get()) return i;
    throw new IllegalStateException("still conflicts after " + attempts + " attempts");
  }
  int sell(int quantity, int attempts, Runnable between) {
    return retry(attempts, () -> {
      int[] r = read();
      if (r[0] < quantity) throw new IllegalArgumentException("only " + r[0] + " left");
      between.run();
      return write(r[0] - quantity, r[1]);
    });
  }
}`],
],
'transaction-pitfalls': [
  ['m', 'Why does `@Transactional` have no effect in a call through `this`?', ['The annotation is read only once', 'The call goes to the object itself and not through the proxy', 'Spring forbids it', 'The compiler removes it'], 1, 'Only the proxy contains the TransactionInterceptor.'],
  ['m', '`outer()` is transactional and calls `this.inner()` with `REQUIRES_NEW`. In which transaction does `inner` run?', ['In that of `outer`', 'In a new one', 'In none', 'It throws an exception'], 0, 'The setting of inner is ignored, but the thread already carries a transaction.'],
  ['m', 'What is usually the best repair of self-invocation?', ['`AopContext.currentProxy()`', 'A static method', 'Moving the method to another bean', 'Removing the annotation'], 2, 'The call then goes through its proxy, and the tasks are separated.'],
  ['m', 'What happens with a `final @Transactional` method in a CGLIB-proxied bean?', ['It works normally', 'A compile error', 'It is faster', 'It runs on the proxy object, whose fields are null'], 3, 'It cannot be overridden, so nothing is passed on to the target.'],
  ['m', 'An exception is caught **inside** the transactional method and only logged. What does the proxy do?', ['Rollback', 'Commit', 'Throws it again', 'Waits'], 1, 'It sees a normal return.'],
  ['m', 'You get “Transaction rolled back because it has been marked as rollback-only”. Where do you look?', ['For the first exception in a joined inner method', 'At the database server', 'In the connection pool', 'At the last statement'], 0, 'It was caught, but the common transaction was already marked.'],
  ['m', 'Why must no slow HTTP call lie in a transaction?', ['HTTP needs its own transaction', 'Spring forbids it', 'The connection and locks remain occupied while waiting', 'The response would be rolled back'], 2, 'With ten connections, ten slow calls bring the application to a standstill.'],
  ['m', 'When should the order confirmation be sent by mail?', ['Before saving', 'In the transaction, before the commit', 'In the finally block', 'After the commit'], 3, 'Otherwise there are confirmations for orders that were rolled back.'],
  ['m', 'A `@TransactionalEventListener` is not called although the event was published. Probable cause?', ['The event is a record', 'There was no transaction when publishing', 'The listener is public', 'The commit was too fast'], 1, 'Without a transaction it is dropped, unless fallbackExecution = true.'],
  ['m', 'What do you need if a message must not be lost even if the process crashes after the commit?', ['An outbox table in the same transaction', '`AFTER_COMMIT`', '`@Async`', 'A longer timeout'], 0, 'The note is stored together with the data and sent later.'],
  ['m', 'A transactional method uses `lines.parallelStream().forEach(repo::save)`. What applies?', ['All in one transaction', 'It is not allowed', 'Each save on another thread has its own transaction', 'It is faster and safe'], 2, 'The transaction is bound to the thread of the caller.'],
  ['m', 'What does a `LazyInitializationException` say?', ['A column is missing', 'The database is not reachable', 'The entity was deleted', 'A lazy association was accessed after the session was closed'], 3, 'Load what is needed inside the service and give a record to the outside.'],
  ['m', 'What is the default value of `spring.jpa.open-in-view`?', ['false', 'true, with a warning at start-up', 'It depends on the database', 'It no longer exists'], 1, 'For APIs it should be switched off at the beginning.'],
  ['m', 'A loaded entity gets a masked name for display in a `@Transactional` method. What follows?', ['An UPDATE at commit', 'Nothing without save', 'An exception', 'Only the cache changes'], 0, 'Dirty checking does not know your intention.'],
  ['m', 'The same with `readOnly = true`?', ['An exception at the setter', 'An UPDATE all the same', 'No UPDATE and no message', 'The object is copied'], 2, 'The flush mode is manual, so changes are silently dropped.'],
  ['m', 'Why is `@Transactional` on a test class treacherous?', ['Tests become slower', 'It is ignored', 'It deletes the database', 'It hides missing transactions, lazy errors and AFTER_COMMIT listeners'], 3, 'Everything runs in the one test transaction, which is rolled back.'],
  ['m', 'PostgreSQL: a statement fails with a unique violation, you catch the exception and execute another statement in the same transaction. Result?', ['It works', '“current transaction is aborted, commands ignored”', 'Automatic retry', 'The first statement is repeated'], 1, 'Only a rollback, at least to a savepoint, helps.'],
  ['m', 'How do you find out in code whether a transaction is active?', ['`TransactionSynchronizationManager.isActualTransactionActive()`', '`Connection.isClosed()`', '`@Transactional.isActive()`', '`Thread.currentThread().getName()`'], 0, 'In addition the TRACE log of the interceptor helps.'],
  ['m', 'What does an `@Async` method with its own `@Transactional` do?', ['It joins the transaction of the caller', 'It fails', 'It begins its own transaction in the other thread', 'It runs without a transaction'], 2, 'Both annotations work; the transactions are independent.'],
  ['m', 'Why does `@Transactional` not work on an object that was created with `new`?', ['The constructor is private', 'It lacks an interface', 'The class loader is wrong', 'No container was involved, so there is no proxy'], 3, 'Only beans are wrapped.'],
  ['o', `import java.lang.reflect.*;
import java.util.*;

interface Shop { void pay(); void all(); }
class ShopImpl implements Shop {
  public void pay() { System.out.print("pay "); }
  public void all() { pay(); pay(); }
}

public class Main {
  public static void main(String[] args) throws Exception {
    Shop target = new ShopImpl();
    Shop proxy = (Shop) Proxy.newProxyInstance(Shop.class.getClassLoader(), new Class<?>[] { Shop.class }, (p, m, a) -> {
      System.out.print("BEGIN ");
      try { return m.invoke(target, a); } finally { System.out.print("END "); }
    });
    proxy.all();
  }
}`, ['BEGIN BEGIN pay END BEGIN pay END END ', 'BEGIN pay pay END ', 'BEGIN pay END BEGIN pay END ', 'pay pay '], 1, 'Only all() came through the proxy; pay() is called on the target directly.'],
  ['o', `import org.springframework.aop.framework.ProxyFactory;
import org.aopalliance.intercept.MethodInterceptor;

class S {
  public void a() { System.out.print("a"); b(); }
  public void b() { System.out.print("b"); }
}

public class Main {
  public static void main(String[] args) throws Exception {
    MethodInterceptor tx = i -> { System.out.print("["); try { return i.proceed(); } finally { System.out.print("]"); } };
    var f = new ProxyFactory(new S());
    f.setProxyTargetClass(true);
    f.addAdvice(tx);
    S s = (S) f.getProxy();
    s.a(); s.b();
  }
}`, ['[ab][b]', '[a[b]][b]', 'ab[b]', '[a][b][b]'], 0, 'The nested b() is not surrounded, the one from outside is.', {lib: 'Spring Framework 7.1'}],
  ['o', `import org.springframework.aop.framework.ProxyFactory;
import org.aopalliance.intercept.MethodInterceptor;

class S {
  String db = "db";
  public String normal() { return "" + db; }
  public final String fin() { return "" + db; }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var f = new ProxyFactory(new S());
    f.setProxyTargetClass(true);
    S s = (S) f.getProxy();
    System.out.println(s.normal() + " " + s.fin());
  }
}`, ['db db', 'null null', 'null db', 'db null'], 3, 'The final method is executed on the proxy, whose constructor was never called.', {lib: 'Spring Framework 7.1'}],
  ['o', `import org.springframework.aop.framework.ProxyFactory;
import org.aopalliance.intercept.MethodInterceptor;

class S {
  public void work(S self) { step(); self.step(); }
  public void step() { System.out.print("s"); }
}

public class Main {
  public static void main(String[] args) throws Exception {
    MethodInterceptor tx = i -> { System.out.print("["); try { return i.proceed(); } finally { System.out.print("]"); } };
    var f = new ProxyFactory(new S());
    f.setProxyTargetClass(true);
    f.addAdvice(tx);
    S s = (S) f.getProxy();
    s.work(s);
  }
}`, ['[ss]', '[[s][s]]', '[s[s]]', 's[s]'], 2, 'Through the passed proxy the second call is intercepted.', {lib: 'Spring Framework 7.1'}],
  ['o', `import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.jdbc.support.JdbcTransactionManager;
import org.springframework.transaction.*;
import org.springframework.transaction.support.*;

public class Main {
  public static void main(String[] args) {
    var ds = new DriverManagerDataSource("jdbc:h2:mem:q;DB_CLOSE_DELAY=-1");
    var db = JdbcClient.create(ds);
    var tx = new TransactionTemplate(new JdbcTransactionManager(ds));
    db.sql("create table t (x int)").update();
    tx.executeWithoutResult(s -> {
      db.sql("insert into t values (1)").update();
      try { db.sql("insert into nope values (1)").update(); }
      catch (RuntimeException e) { System.out.print("logged "); }
    });
    System.out.println(db.sql("select count(*) from t").query(Integer.class).single());
  }
}`, ['logged 0', 'logged 1', '1', '0'], 1, 'Caught inside: the transaction ends normally (H2 allows going on after an error).', {lib: 'Spring JDBC 7.1 (spring-tx, H2)'}],
  ['o', `import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.jdbc.support.JdbcTransactionManager;
import org.springframework.transaction.*;
import org.springframework.transaction.support.*;

public class Main {
  public static void main(String[] args) {
    var ds = new DriverManagerDataSource("jdbc:h2:mem:q;DB_CLOSE_DELAY=-1");
    var db = JdbcClient.create(ds);
    var tx = new TransactionTemplate(new JdbcTransactionManager(ds));
    db.sql("create table t (x int)").update();
    tx.executeWithoutResult(s -> {
      db.sql("insert into t values (1)").update();
      Thread t = new Thread(() -> System.out.print(db.sql("select count(*) from t").query(Integer.class).single() + " "));
      t.start();
      try { t.join(); } catch (InterruptedException e) { }
    });
    System.out.println(db.sql("select count(*) from t").query(Integer.class).single());
  }
}`, ['0 1', '1 1', '1 0', '0 0'], 0, 'The other thread has another connection and does not see uncommitted rows.', {lib: 'Spring JDBC 7.1 (spring-tx, H2)'}],
  ['o', `import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.jdbc.support.JdbcTransactionManager;
import org.springframework.transaction.*;
import org.springframework.transaction.support.*;

public class Main {
  public static void main(String[] args) {
    var ds = new DriverManagerDataSource("jdbc:h2:mem:q;DB_CLOSE_DELAY=-1");
    var db = JdbcClient.create(ds);
    var tx = new TransactionTemplate(new JdbcTransactionManager(ds));
    db.sql("create table t (x int)").update();
    try {
      tx.executeWithoutResult(s -> {
        Thread t = new Thread(() -> db.sql("insert into t values (7)").update());
        t.start();
        try { t.join(); } catch (InterruptedException e) { }
        throw new IllegalStateException();
      });
    } catch (IllegalStateException e) { System.out.print("rolled back "); }
    System.out.println(db.sql("select count(*) from t").query(Integer.class).single());
  }
}`, ['rolled back 0', '0', '1', 'rolled back 1'], 3, 'The insert of the other thread was committed independently.', {lib: 'Spring JDBC 7.1 (spring-tx, H2)'}],
  ['o', `import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.jdbc.support.JdbcTransactionManager;
import org.springframework.transaction.*;
import org.springframework.transaction.support.*;

public class Main {
  public static void main(String[] args) {
    var ds = new DriverManagerDataSource("jdbc:h2:mem:q;DB_CLOSE_DELAY=-1");
    var db = JdbcClient.create(ds);
    var tx = new TransactionTemplate(new JdbcTransactionManager(ds));
    db.sql("create table t (x int)").update();
    tx.executeWithoutResult(s -> {
      TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
        @Override public void afterCommit() { System.out.print("mail "); }
      });
      System.out.print("end ");
    });
    System.out.println(db.sql("select count(*) from t").query(Integer.class).single());
  }
}`, ['mail end 0', 'end 0', 'end mail 0', 'mail 0'], 2, 'afterCommit is the mechanism behind @TransactionalEventListener.', {lib: 'Spring JDBC 7.1 (spring-tx, H2)'}],
  ['o', `import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.jdbc.support.JdbcTransactionManager;
import org.springframework.transaction.*;
import org.springframework.transaction.support.*;

public class Main {
  public static void main(String[] args) {
    var ds = new DriverManagerDataSource("jdbc:h2:mem:q;DB_CLOSE_DELAY=-1");
    var db = JdbcClient.create(ds);
    var tx = new TransactionTemplate(new JdbcTransactionManager(ds));
    db.sql("create table t (x int)").update();
    for (boolean fail : new boolean[] { true, false }) {
      tx.executeWithoutResult(s -> {
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
          @Override public void afterCommit() { System.out.print("C "); }
          @Override public void afterCompletion(int status) { System.out.print(status == STATUS_COMMITTED ? "ok " : "undone "); }
        });
        if (fail) s.setRollbackOnly();
      });
    }
    System.out.println(db.sql("select count(*) from t").query(Integer.class).single());
  }
}`, ['C undone C ok 0', 'undone C ok 0', 'undone ok 0', 'C ok C ok 0'], 1, 'afterCommit only for a success, afterCompletion in both cases.', {lib: 'Spring JDBC 7.1 (spring-tx, H2)'}],
  ['o', `import java.util.*;
import java.util.function.*;

class LazyList {
  private Supplier<List<String>> loader; private List<String> data;
  boolean open = true;
  LazyList(Supplier<List<String>> l) { loader = l; }
  List<String> get() {
    if (data == null) { if (!open) throw new IllegalStateException("no session"); data = loader.get(); }
    return data;
  }
}

public class Main {
  public static void main(String[] args) {
    LazyList a = new LazyList(() -> List.of("pen")), b = new LazyList(() -> List.of("ink"));
    a.get();
    a.open = b.open = false;                // the transaction ends
    System.out.print(a.get() + " ");
    try { System.out.println(b.get()); } catch (IllegalStateException e) { System.out.println(e.getMessage()); }
  }
}`, ['[pen] no session', 'no session no session', '[pen] [ink]', 'no session'], 0, 'What was loaded before may be read; everything else fails.'],
  ['o', `import java.util.*;
import java.util.stream.*;

public class Main {
  static final ThreadLocal<String> TX = new ThreadLocal<>();
  public static void main(String[] args) throws Exception {
    TX.set("tx-1");
    String[] seen = new String[2];
    Thread t = Thread.ofVirtual().start(() -> seen[0] = TX.get());
    t.join();
    seen[1] = TX.get();
    System.out.println(Arrays.toString(seen));
  }
}`, ['[tx-1, tx-1]', '[tx-1, null]', '[null, null]', '[null, tx-1]'], 3, 'A ThreadLocal is not inherited, not even by virtual threads.'],
  ['o', `public class Main {
  static String state = "";
  static void pay(boolean providerOk, boolean crash) {
    state = "PENDING";                          // transaction 1
    if (crash) return;                          // process dies during the call
    state = providerOk ? "PAID" : "FAILED";     // transaction 2
  }
  public static void main(String[] args) {
    boolean[][] cases = {{true, false}, {false, false}, {true, true}};
    for (boolean[] c : cases) { pay(c[0], c[1]); System.out.print(state + " "); }
  }
}`, ['PAID FAILED PAID ', 'PAID PENDING PENDING ', 'PAID FAILED PENDING ', 'PAID FAILED FAILED '], 2, 'After the crash PENDING remains visible, and a job can query the provider.'],
  ['t', '`@Transactional` does not seem to work. How do you proceed?', 'I first check whether a transaction exists at all: a log output of TransactionSynchronizationManager.isActualTransactionActive(), or the TRACE level of the TransactionInterceptor. If it is missing, there was no proxy between caller and method. Reasons in order of frequency: call through this, method private, static or final, object created with new, work in another thread, or no transaction management for this bean, for instance the wrong manager with several databases.\nIf there is a transaction but no rollback, I look at the exception: a checked one commits, a caught one the proxy never sees. If something is rolled back unexpectedly, an inner method has marked the common transaction, and I search the log for the first exception. Finally I consider the database: a DDL statement in MySQL or Oracle commits implicitly, and MyISAM tables know no transactions. Then I write a test without @Transactional that provokes the case.'],
  ['t', 'Explain self-invocation and all sensible solutions.', 'Spring implements @Transactional with a proxy. Callers from outside hold the proxy, which starts the transaction and passes the call to the target. If the target calls one of its own methods, this happens through this, thus without the proxy, and the annotation of the called method is ignored. If the calling method is transactional itself, everything runs in its transaction; only special settings of the inner one, such as REQUIRES_NEW, do not take effect.\nSolutions: first, move the method to another bean, which usually also improves the separation of tasks. Second, TransactionTemplate, when a section within a method is to be transactional. Third, put the annotation on the outer method, if one common transaction is what is wanted. Possible but unattractive are injecting oneself with @Lazy or AopContext.currentProxy(). Weaving with AspectJ removes the limitation completely, but changes the build. The same applies to @Async, @Cacheable and method security.'],
  ['t', 'How do you process a payment with an external provider without holding a transaction during the call?', 'In three steps. In a first short transaction I store the order with the state PENDING and a generated idempotency key. Then I call the provider without a transaction, with a timeout, and pass the key. In a second short transaction I store the result, PAID or FAILED, with a check that the state is still PENDING. So the connection is occupied only for milliseconds, and each point of interruption leaves a state that can be explained.\nThe critical case is a timeout or a crash between the call and step three: the customer may have paid, but we do not know it. Therefore a job regularly looks for PENDING entries that are older than a few minutes and queries the provider with the key, or a webhook of the provider reports the result. Both paths must be idempotent. The user sees “payment is being checked” instead of a false error. In the reverse order, paying first and then storing, a crash would leave no trace of the payment at all.'],
  ['t', 'How do you make sure that mails and messages are sent only for committed data?', 'Within the transaction I publish a domain event through ApplicationEventPublisher. A listener with @TransactionalEventListener and the phase AFTER_COMMIT receives it only if the commit was successful; on rollback it is dropped. In the listener I send the mail, preferably asynchronously so that the user does not wait. If it writes to the database, it needs REQUIRES_NEW, because the original transaction is finished although its connection is still bound.\nThe remaining gap: if the process dies between commit and sending, or the mail server is not available, the message is lost. If this is not acceptable, I write the message into an outbox table in the same transaction. A separate process reads it, sends and marks it as done; because a message may be sent twice, recipients must be idempotent. Spring Modulith offers this with an event publication registry. For a welcome mail AFTER_COMMIT suffices, for “order paid” to other services I use the outbox.'],
  ['t', 'What is a LazyInitializationException, and which solutions are good or bad?', 'Hibernate replaces lazy associations by proxies or special collections that load on the first access through the session. If the session is closed because the transaction in the service has ended, this access fails. It happens typically in the controller, in the view or while creating JSON. It is a hint that data are being used outside the boundary in which they should have been loaded.\nBad solutions: setting everything to EAGER, which then loads too much for every use case; hibernate.enable_lazy_load_no_trans, which opens a session per access; open-in-view, which merely moves the problem and hides N+1. Good ones: the service loads exactly what the use case needs, with join fetch, an entity graph or a projection, and converts it to a record before the transaction ends. Then nothing lazy leaves the service. For existing code I first switch open-in-view off in a test environment and work through the places that fail.'],
  ['t', 'What does open-in-view do, and why do you switch it off?', 'An interceptor opens the EntityManager at the beginning of the web request and closes it only after the response has been written. Services use the same session, and after their transaction ends the entities remain connected to it, so lazy associations can still be loaded in the view. That is why Boot has it switched on by default and prints a warning.\nFor APIs I set it to false. First, queries arise during JSON creation, one per association and element, and nobody notices the N+1 problem. Second, these queries run outside a transaction, each with its own snapshot. Third, once used, the database connection may remain assigned to the request until it ends, also while the service waits for another system or the client reads slowly; under load the pool runs empty. Fourth, it blurs the boundary: entities wander into the controller. In a new project this costs nothing; in an old one I do it step by step, with tests for each endpoint.'],
  ['t', 'Where do you place `@Transactional`: controller, service or repository?', 'On the public methods of the service that represent a business operation, because there it is decided what belongs together. The repository methods of Spring Data are transactional by themselves, but each on its own; they join the transaction of the service. An annotation only on the repository would tear an operation into several commits.\nOn the controller it would enclose the parsing, validation and above all the creation of the response, would hold a connection longer than necessary and make a rollback after an error in the web layer possible that nobody expects. As a class annotation on the service I like to use readOnly = true and override it on writing methods. The transaction should contain only database work: validation without a database, remote calls and heavy calculations stand before or after it. If this does not fit into method boundaries, I use the TransactionTemplate. Private helper methods get no annotation, since it would have no effect and mislead the reader.'],
  ['t', 'Which mistakes happen with transactions and parallelism within one request?', 'The transaction and the persistence context are bound to the thread. If I process a list with parallelStream or CompletableFuture within a transactional method, the other threads have no transaction: each repository call begins its own, commits at once and is not rolled back if the outer method fails. They do not see uncommitted rows of the first thread either, and may even wait for its locks, while it waits for them: a standstill that the database does not recognise as a deadlock.\nFurther dangers: entities are passed to other threads, although the session is not thread-safe; and each thread needs a connection, so the pool becomes scarce. Clean ways: read in parallel only without a transaction, outside of it; prepare the results in parallel, for example by HTTP calls, and then write them in one short transaction in one thread; or divide the work into independent units, each with its own transaction, and accept that partial success is possible. Only ids or records are handed over.'],
  ['t', 'How do you test transactional behaviour correctly?', 'Not with @Transactional on the test, since then everything runs in one transaction that is rolled back at the end. That hides exactly the errors I am looking for: a missing transaction does not show, lazy loading always works, constraints are perhaps never checked because there is no flush, REQUIRES_NEW does not see the test data, and AFTER_COMMIT listeners do not run.\nI write the tests without it, against the real database in a container. The preparation is committed, for example with a TransactionTemplate; then I call the service bean from outside, through its proxy; then I read the result with a separate JdbcClient. I provoke the failure with a mocked partner that throws an exception in the middle, and check that nothing remains. After each test I empty the tables. For events after the commit I use Awaitility or synchronous listeners. For simple repository tests with @DataJpaTest the rollback is useful, there I call flush and clear.'],
  ['t', 'Name typical causes of an exhausted connection pool and how you recognise them.', 'First, long transactions with foreign calls inside: in the thread dump many threads are in the socket read below a TransactionInterceptor. Second, REQUIRES_NEW or other nested use, where each thread needs two connections: many threads wait in HikariPool.getConnection although they already hold one. Third, open-in-view with slow requests. Fourth, connections that are not returned, because somebody calls getConnection without try-with-resources; leakDetectionThreshold reports the place. Fifth, slow queries or locks, visible in pg_stat_activity.\nMetrics show the picture: hikaricp.connections.active, pending and usage time. Pending above zero for longer means waiting. Enlarging the pool is rarely the solution, as the database has only so many cores; a small pool with short transactions is faster than a large one. So I shorten the time in which a connection is held: remote calls out of the transaction, open-in-view off, slow queries optimised, and limits for idle transactions in the database.'],
  ['c', 'After the commit', 'Write class `Unit` with `void run(Consumer<Unit> work)`, `void store(String row)`, `void publish(Runnable listener)` and `List<String> rows()`. `run` starts a transaction: rows become visible only at its successful end, then the listeners run in order. If `work` throws, rows and listeners are dropped and the exception passes on. A nested `run` joins; if it fails and is caught, the whole transaction is dropped with `IllegalStateException`. An exception in a listener must **not** prevent the others nor reach the caller. `store` without a transaction: `IllegalStateException`; `publish` without one: ignored.', `import java.util.*;
import java.util.function.*;
class Unit {
  private final List<String> rows = new ArrayList<>();
  void run(Consumer<Unit> work) { work.accept(this); }
  void store(String row) { rows.add(row); }
  void publish(Runnable listener) { listener.run(); }
  List<String> rows() { return rows; }
}`, `var log = new ArrayList<String>();
var u = new Unit();
u.run(x -> { x.publish(() -> log.add("mail " + u.rows())); x.store("a"); checkEq("[]", u.rows().toString(), "not visible yet"); log.add("end"); });
checkEq("[end, mail [a]]", log.toString(), "listener after the commit");
log.clear();
try { u.run(x -> { x.store("b"); x.publish(() -> log.add("wrong")); throw new UnsupportedOperationException(); }); check(false, "exception expected"); } catch (UnsupportedOperationException e) { }
checkEq("[a] []", u.rows() + " " + log, "dropped");
boolean dropped = false;
try { u.run(x -> { x.store("c"); try { x.run(y -> { throw new UnsupportedOperationException(); }); } catch (UnsupportedOperationException e) { } }); } catch (IllegalStateException e) { dropped = true; }
check(dropped, "marked"); checkEq("[a]", u.rows().toString(), "c is gone");
u.run(x -> { x.run(y -> { y.store("d"); y.publish(() -> { throw new RuntimeException("mail server"); }); }); x.publish(() -> log.add("second")); checkEq("[a]", u.rows().toString(), "inner does not commit"); });
checkEq("[a, d] [second]", u.rows() + " " + log, "failing listener does no harm");
u.publish(() -> log.add("no tx")); checkEq(1, log.size(), "ignored without a transaction");
boolean ise = false; try { u.store("x"); } catch (IllegalStateException e) { ise = true; }
check(ise, "store needs a transaction");`, `import java.util.*;
import java.util.function.*;
class Unit {
  private final List<String> rows = new ArrayList<>();
  private List<String> pending;
  private List<Runnable> listeners;
  private boolean marked;

  void run(Consumer<Unit> work) {
    if (pending != null) {
      try { work.accept(this); } catch (RuntimeException e) { marked = true; throw e; }
      return;
    }
    pending = new ArrayList<>(); listeners = new ArrayList<>(); marked = false;
    List<Runnable> after;
    try {
      work.accept(this);
      if (marked) throw new IllegalStateException("rollback-only");
      rows.addAll(pending);
      after = listeners;
    } finally { pending = null; listeners = null; }
    for (Runnable r : after) try { r.run(); } catch (RuntimeException e) { /* logged; the commit stands */ }
  }
  void store(String row) { if (pending == null) throw new IllegalStateException("no transaction"); pending.add(row); }
  void publish(Runnable listener) { if (listeners != null) listeners.add(listener); }
  List<String> rows() { return rows; }
}`],
  ['c', 'A proxy that counts', 'Write class `TxProxy` with `static <T> T wrap(Class<T> type, T target, List<String> log)`. For methods whose **implementation** in the target class carries `@Tx` (given), it writes `begin name` before and `commit name` or `rollback name` (if a RuntimeException or Error comes out; with a checked exception `commit`) after. If a transaction is already running in this thread, `join name` instead of begin, and no end entry. Exceptions arrive unwrapped.', `import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;
@Retention(RetentionPolicy.RUNTIME) @interface Tx { }
class TxProxy {
  @SuppressWarnings("unchecked")
  static <T> T wrap(Class<T> type, T target, List<String> log) {
    return (T) Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[] { type }, (p, m, a) -> {
      log.add("begin " + m.getName());
      Object r = m.invoke(target, a);
      log.add("commit " + m.getName());
      return r;
    });
  }
}`, `interface S { void a(); void b() throws Exception; void c(); void d(); }
class Impl implements S {
  S self;
  @Tx public void a() { throw new IllegalStateException("a"); }
  @Tx public void b() throws Exception { throw new java.io.IOException("b"); }
  public void c() { d(); }
  @Tx public void d() { if (self != null) try { self.a(); } catch (IllegalStateException e) { } }
}
var log = new ArrayList<String>();
var impl = new Impl();
S s = TxProxy.wrap(S.class, impl, log);
String m = ""; try { s.a(); } catch (IllegalStateException e) { m = e.getMessage(); }
checkEq("a", m, "unwrapped"); checkEq("[begin a, rollback a]", log.toString(), "rollback"); log.clear();
boolean io = false; try { s.b(); } catch (Exception e) { io = e instanceof java.io.IOException; }
check(io, "checked, unwrapped"); checkEq("[begin b, commit b]", log.toString(), "checked commits"); log.clear();
s.c(); checkEq("[]", log.toString(), "self-invocation"); s.d(); checkEq("[begin d, commit d]", log.toString(), "from outside"); log.clear();
impl.self = s; s.d(); checkEq("[begin d, join a, commit d]", log.toString(), "joined"); log.clear();
s.d(); checkEq("begin d", log.get(0), "state cleaned up");`, `import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;
@Retention(RetentionPolicy.RUNTIME) @interface Tx { }
class TxProxy {
  private static final ThreadLocal<Boolean> ACTIVE = ThreadLocal.withInitial(() -> false);

  @SuppressWarnings("unchecked")
  static <T> T wrap(Class<T> type, T target, List<String> log) {
    return (T) Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[] { type }, (p, m, a) -> {
      boolean tx = target.getClass().getMethod(m.getName(), m.getParameterTypes()).isAnnotationPresent(Tx.class);
      boolean owner = tx && !ACTIVE.get();
      if (tx) log.add((owner ? "begin " : "join ") + m.getName());
      if (owner) ACTIVE.set(true);
      String end = "commit ";
      try {
        m.setAccessible(true);
        return m.invoke(target, a);
      } catch (InvocationTargetException e) {
        Throwable cause = e.getCause();
        if (cause instanceof RuntimeException || cause instanceof Error) end = "rollback ";
        throw cause;
      } finally {
        if (owner) { ACTIVE.remove(); log.add(end + m.getName()); }
      }
    });
  }
}`],
  ['c', 'Payment in three steps', 'Write class `Checkout` with `Checkout(Function<String, String> provider)` (gets the key, returns `"OK"` or `"NO"`, throws on a timeout), `String pay(String orderId)`, `String state(String orderId)` and `void clarify(Function<String, String> query)`. `pay`: stores `PENDING`, calls the provider with the key `pay-<orderId>`, stores `PAID` / `FAILED` and returns the state; on an exception `PENDING` stays and is returned. If the order is already `PAID` or `PENDING`, `pay` does **not** call again; `FAILED` may be tried again. `clarify` asks for all `PENDING` ones: `"OK"` → `PAID`, `"NO"` → `FAILED`, `null` or an exception → stays. Unknown order: state `"NONE"`.', `import java.util.*;
import java.util.function.*;
class Checkout {
  private final Function<String, String> provider;
  private final Map<String, String> states = new TreeMap<>();
  Checkout(Function<String, String> provider) { this.provider = provider; }
  String pay(String id) { String s = provider.apply("pay-" + id).equals("OK") ? "PAID" : "FAILED"; states.put(id, s); return s; }
  String state(String id) { return states.getOrDefault(id, "NONE"); }
  void clarify(Function<String, String> query) { }
}`, `var calls = new ArrayList<String>();
var answers = new ArrayDeque<>(List.of("OK", "NO", "OK", "TIMEOUT", "TIMEOUT", "TIMEOUT"));
Checkout[] box = new Checkout[1];
var c = box[0] = new Checkout(k -> { calls.add(k + ":" + box[0].state(k.substring(4))); String a = answers.remove(); if (a.equals("TIMEOUT")) throw new IllegalStateException(a); return a; });
checkEq("NONE", c.state("1"), "unknown"); checkEq("PAID", c.pay("1"), "paid");
checkEq("[pay-1:PENDING]", calls.toString(), "PENDING was stored before the call");
checkEq("PAID", c.pay("1"), "not twice"); checkEq(1, calls.size(), "no second call");
checkEq("FAILED", c.pay("2"), "refused"); checkEq("PAID", c.pay("2"), "new attempt");
checkEq("PENDING", c.pay("3"), "timeout"); checkEq("PENDING", c.pay("3"), "state unknown: do not repeat"); checkEq(4, calls.size(), "calls");
c.pay("4"); c.pay("5");
c.clarify(k -> { if (k.equals("pay-3")) return "OK"; if (k.equals("pay-4")) throw new IllegalStateException(); return null; });
checkEq("PAID PENDING PENDING", c.state("3") + " " + c.state("4") + " " + c.state("5"), "clarified");
c.clarify(k -> { check(!k.equals("pay-1"), "only pending ones"); return "NO"; });
checkEq("FAILED", c.state("4"), "refused later");`, `import java.util.*;
import java.util.function.*;
class Checkout {
  private final Function<String, String> provider;
  private final Map<String, String> states = new TreeMap<>();
  Checkout(Function<String, String> provider) { this.provider = provider; }

  String pay(String id) {
    String now = state(id);
    if (now.equals("PAID") || now.equals("PENDING")) return now;
    states.put(id, "PENDING");
    ask(id, provider);
    return state(id);
  }
  String state(String id) { return states.getOrDefault(id, "NONE"); }

  void clarify(Function<String, String> query) {
    for (String id : List.copyOf(states.keySet())) if (state(id).equals("PENDING")) ask(id, query);
  }
  private void ask(String id, Function<String, String> f) {
    String answer;
    try { answer = f.apply("pay-" + id); } catch (RuntimeException e) { return; }
    if ("OK".equals(answer)) states.put(id, "PAID");
    if ("NO".equals(answer)) states.put(id, "FAILED");
  }
}`],
],
'migrations': [
  ['m', 'What is wrong with `V3_add_index.sql` for Flyway?', ['Nothing', 'Only one underscore: the file is ignored', 'Versions need three digits', 'SQL files are not supported'], 1, 'Between version and description there must be two underscores.'],
  ['m', 'Where does Flyway note which migrations have run?', ['In the table `flyway_schema_history`', 'In a file next to the jar', 'In Git', 'In the application.properties'], 0, 'The information lies in the database it describes.'],
  ['m', 'When does an `R__` script run?', ['Only once', 'At every start', 'After the versioned ones, whenever its checksum has changed', 'Before the versioned ones'], 2, 'So it must describe the complete state, such as create or replace view.'],
  ['m', 'What does `ddl-auto=update` do if you rename a field of an entity?', ['It renames the column', 'It copies the data', 'It fails', 'It creates a new empty column and leaves the old one'], 3, 'Hibernate knows only the target state, not the intention.'],
  ['m', 'Which setting fits production together with Flyway?', ['`create`', '`validate`', '`update`', '`create-drop`'], 1, 'The entities are compared with the schema, nothing is changed.'],
  ['m', '“Migration checksum mismatch for migration version 2”. What has happened?', ['The file V2 was changed after it had run', 'V2 is missing in the database', 'Two files have version 2', 'The database is damaged'], 0, 'Undo the change and write a new migration.'],
  ['m', 'In which database is a failed script with several DDL statements rolled back completely?', ['MySQL', 'Oracle', 'PostgreSQL', 'H2'], 2, 'PostgreSQL has transactional DDL; the others commit each statement.'],
  ['m', 'What does `flyway repair` do?', ['It repairs tables', 'It executes failed scripts again', 'It creates a backup', 'It removes failed entries and adapts checksums in the history'], 3, 'You must tidy up the schema itself.'],
  ['m', 'How does Liquibase identify a change set?', ['By a consecutive number', 'By author, id and file', 'By the date', 'By the table name'], 1, 'So two branches collide less often.'],
  ['m', 'What are contexts for in Liquibase?', ['To execute change sets only in certain environments', 'For translations', 'For transactions', 'To set the schema'], 0, 'Such as sample data only in the demo environment.'],
  ['m', 'Why must a schema fit two versions of the application?', ['Because of the backup', 'Because Flyway requires it', 'During a rolling deployment and after a rollback old code runs on the new schema', 'Because of the licence'], 2, 'That is the reason for expand and contract.'],
  ['m', 'Which change is harmless for the old version of the application?', ['Dropping a column', 'Renaming a table', 'Adding `not null` without a default', 'Adding a nullable column'], 3, 'Old code neither reads nor writes it.'],
  ['m', 'What does “contract” mean in expand and contract?', ['A legal agreement', 'Removing the old structure when nobody uses it any more', 'Compressing the table', 'Adding the new column'], 1, 'It comes last, at least one release after the last use.'],
  ['m', 'Why is `create index concurrently` used in PostgreSQL?', ['Writing to the table remains possible', 'The index becomes smaller', 'It is required for foreign keys', 'It is always faster'], 0, 'It takes longer and must not run in a transaction.'],
  ['m', 'A short `ALTER TABLE` waits for a long-running report. What happens to other queries?', ['They run normally', 'They are cancelled', 'They queue up behind the waiting ALTER', 'They read old data'], 2, 'The requested exclusive lock blocks all later ones; so set lock_timeout.'],
  ['m', 'How do you introduce Flyway for a database that has existed for years?', ['Delete everything', 'With `ddl-auto=create`', 'Not possible', 'With a baseline that notes the present state as a version'], 3, 'baseline-on-migrate or the command baseline.'],
  ['m', 'A colleague merges V12 although V13 has already run. What does Flyway do by default?', ['It silently runs V12', 'Validation fails', 'It deletes V13', 'It renames V12'], 1, 'out-of-order=true would allow it; timestamps as versions make it rarer.'],
  ['m', 'Several instances start at the same time. Why do the migrations not run twice?', ['The tool takes a lock in the database', 'Boot starts one after the other', 'The scripts contain “if not exists”', 'They do run twice'], 0, 'The others wait and then find nothing to do.'],
  ['m', 'What is the advantage of a separate migration step before the deployment?', ['It needs no database', 'Migrations become unnecessary', 'The application needs no rights to change tables, and errors appear before the rollout', 'It is the default in Boot'], 2, 'The start of the instances also stays short.'],
  ['m', 'Where does a data change of 50 million rows belong?', ['Into the V script', 'Into @PostConstruct', 'Into the controller', 'Into a job with small transactions'], 3, 'One huge transaction holds locks and cannot be resumed.'],
  ['o', `import java.util.*;
import org.flywaydb.core.api.MigrationVersion;

public class Main {
  public static void main(String[] args) throws Exception {
    var list = new ArrayList<>(List.of(MigrationVersion.fromVersion("10"), MigrationVersion.fromVersion("9"), MigrationVersion.fromVersion("1.10"), MigrationVersion.fromVersion("1.9")));
    Collections.sort(list);
    System.out.println(list);
  }
}`, ['[1.10, 1.9, 10, 9]', '[1.9, 1.10, 9, 10]', '[1.9, 1.10, 10, 9]', '[9, 10, 1.9, 1.10]'], 1, 'Versions are compared part by part as numbers, not as text.', {lib: 'Flyway 12.11'}],
  ['o', `import java.util.*;
import org.flywaydb.core.api.MigrationVersion;

public class Main {
  public static void main(String[] args) throws Exception {
    System.out.println(MigrationVersion.fromVersion("1.0").equals(MigrationVersion.fromVersion("1")) + " " + MigrationVersion.fromVersion("2_1"));
  }
}`, ['true 2.1', 'false 2.1', 'true 2_1', 'false 2_1'], 0, 'Trailing zeros do not count, and an underscore in a file name means a dot.', {lib: 'Flyway 12.11'}],
  ['o', `import java.util.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var files = new ArrayList<>(List.of("V10__c.sql", "V9__b.sql", "V1__a.sql"));
    Collections.sort(files);
    System.out.println(files);
  }
}`, ['[V1__a.sql, V9__b.sql, V10__c.sql]', '[V9__b.sql, V10__c.sql, V1__a.sql]', '[V10__c.sql, V1__a.sql, V9__b.sql]', '[V10__c.sql, V9__b.sql, V1__a.sql]'], 2, 'Sorted as text, 10 comes before 1_ since the character 0 is smaller than _: a tool must parse the number.'],
  ['o', `import java.util.regex.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var p = Pattern.compile("V([0-9._]+?)__(.+)\\\\.sql");
    for (String f : new String[] { "V2__add_email.sql", "V3_add_index.sql", "v4__x.sql" }) {
      Matcher m = p.matcher(f);
      System.out.print(m.matches() ? m.group(1) + "=" + m.group(2).replace('_', ' ') + " " : "- ");
    }
  }
}`, ['2=add email 3=add index -', '2=add_email - -', '2=add email - 4=x', '2=add email - -'], 3, 'One underscore and a small v do not fit the pattern.'],
  ['o', `import java.util.zip.CRC32;

public class Main {
  public static void main(String[] args) throws Exception {
    String a = "alter table t add x int;", b = "alter table t add x int; -- comment";
    CRC32 c1 = new CRC32(), c2 = new CRC32(), c3 = new CRC32();
    c1.update(a.getBytes()); c2.update(b.getBytes()); c3.update(a.getBytes());
    System.out.println((c1.getValue() == c2.getValue()) + " " + (c1.getValue() == c3.getValue()));
  }
}`, ['true true', 'false true', 'false false', 'true false'], 1, 'Even a comment changes the checksum; the same text gives the same one.'],
  ['o', `import java.util.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var done = new LinkedHashMap<>(Map.of("1", "a"));
    var files = new TreeMap<>(Map.of("1", "a", "2", "b", "3", "c"));
    for (int start = 1; start <= 2; start++) {
      int n = 0;
      for (var f : files.entrySet()) if (done.putIfAbsent(f.getKey(), f.getValue()) == null) n++;
      System.out.print(n + " ");
    }
    files.put("2", "changed");
    for (var f : files.entrySet()) if (!done.get(f.getKey()).equals(f.getValue())) System.out.println("mismatch " + f.getKey());
  }
}`, ['2 0 mismatch 2', '3 0 mismatch 2', '2 2 mismatch 2', '3 3 mismatch 2'], 0, 'Version 1 had already run; the second start finds nothing new.'],
  ['o', `import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

public class Main {
  public static void main(String[] args) {
    var db = JdbcClient.create(new DriverManagerDataSource("jdbc:h2:mem:q;DB_CLOSE_DELAY=-1"));
    db.sql("create table t (x int)").update();
    db.sql("insert into t values (1)").update();
    db.sql("alter table t add column y int default 5 not null").update();
    db.sql("insert into t (x) values (2)").update();
    System.out.println(db.sql("select sum(y) from t").query(Integer.class).single());
  }
}`, ['5', '0', '10', 'An exception'], 2, 'The default fills existing rows and helps old code that does not know the column.', {lib: 'Spring JDBC 7.1 (spring-tx, H2)'}],
  ['o', `import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

public class Main {
  public static void main(String[] args) {
    var db = JdbcClient.create(new DriverManagerDataSource("jdbc:h2:mem:q;DB_CLOSE_DELAY=-1"));
    db.sql("create table t (x int)").update();
    db.sql("insert into t values (1)").update();
    try { db.sql("alter table t add column y int not null").update(); System.out.print("added "); }
    catch (org.springframework.dao.DataAccessException e) { System.out.print("refused "); }
    db.sql("alter table t add column z int").update();
    System.out.println(db.sql("select count(*) from t where z is null").query(Integer.class).single());
  }
}`, ['added 1', 'refused 0', 'added 0', 'refused 1'], 3, 'An existing row would have no value for y; a nullable column is always possible.', {lib: 'Spring JDBC 7.1 (spring-tx, H2)'}],
  ['o', `import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

public class Main {
  public static void main(String[] args) {
    var db = JdbcClient.create(new DriverManagerDataSource("jdbc:h2:mem:q;DB_CLOSE_DELAY=-1"));
    db.sql("create table t (x int)").update();
    db.sql("insert into t values (1)").update();
    db.sql("alter table t alter column x rename to amount").update();
    try { db.sql("select x from t").query(Integer.class).list(); System.out.println("ok"); }
    catch (org.springframework.jdbc.BadSqlGrammarException e) { System.out.println("old code fails"); }
  }
}`, ['ok', 'old code fails', 'null', 'An empty line'], 1, 'This is what the old instances experience during a deployment.', {lib: 'Spring JDBC 7.1 (spring-tx, H2)'}],
  ['o', `import java.util.*;

record App(String name, Set<String> reads) { }

public class Main {
  public static void main(String[] args) throws Exception {
    Set<String> columns = new TreeSet<>(Set.of("full_name", "name"));
    var apps = List.of(new App("v3", Set.of("name")), new App("v2", Set.of("full_name")));
    columns.remove("full_name");
    for (App a : apps) System.out.print(a.name() + " " + columns.containsAll(a.reads()) + " ");
  }
}`, ['v3 true v2 false', 'v3 true v2 true', 'v3 false v2 false', 'v3 false v2 true'], 0, 'Dropped too early: v2 is still reading the old column.'],
  ['o', `import java.util.*;

public class Main {
  public static void main(String[] args) throws Exception {
    int rows = 12, size = 5, last = 0, tx = 0;
    while (last < rows) { last = Math.min(last + size, rows); tx++; if (tx == 2) break; }        // crash after the 2nd portion
    int resumed = 0;
    while (last < rows) { last = Math.min(last + size, rows); resumed++; }
    System.out.println(tx + " " + resumed);
  }
}`, ['3 3', '2 3', '2 1', '1 2'], 2, 'Thanks to the stored progress only the remainder is processed.'],
  ['o', `import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

public class Main {
  public static void main(String[] args) {
    var db = JdbcClient.create(new DriverManagerDataSource("jdbc:h2:mem:q;DB_CLOSE_DELAY=-1"));
    db.sql("create table t (x int)").update();
    db.sql("insert into t values (1)").update();
    db.sql("alter table t add column name varchar(9)").update();
    int total = 0;
    for (int i = 0; i < 2; i++) total += db.sql("update t set name = 'n' || x where name is null").update();
    System.out.println(total + " " + db.sql("select name from t").query(String.class).single());
  }
}`, ['2 n1', '0 null', '1 null', '1 n1'], 3, 'The condition makes the backfill repeatable: the second run changes nothing.', {lib: 'Spring JDBC 7.1 (spring-tx, H2)'}],
  ['t', 'Why do you use a migration tool instead of `ddl-auto=update`?', 'Hibernate compares the present schema with the entities and adds what is missing. It does not know my intention: a renamed field becomes a new, empty column; removed ones stay for ever; data are not converted; indexes, partial constraints, views and rights are not part of the entities. In addition the result depends on the path a database has taken, so test and production are not the same, and nobody can review a change before it happens. With create there is even the danger of deleting data.\nWith Flyway or Liquibase each change is a script in Git. It is reviewed, tested in the pipeline against an empty and a filled database, and runs in the same order everywhere. The history table says what state a database is in. Hibernate remains on validate, which reports at start-up if entity and table do not fit. For the first draft I like to have Hibernate generate the DDL, but then edit it and store it as V1.'],
  ['t', 'Describe how Flyway works at start-up.', 'Boot creates the Flyway bean and makes the EntityManagerFactory depend on it, so migrations are finished before Hibernate starts. Flyway collects scripts from classpath:db/migration, parses version and description from the names, and reads the table flyway_schema_history, which it creates if necessary. If the schema is not empty but has no history, it refuses unless a baseline is configured.\nThen it validates: each executed migration must still exist with the same checksum, and no pending one may have a lower version than the highest executed one, unless out-of-order is allowed. With a lock it prevents several instances from working at the same time. It runs the pending versions in order, on databases with transactional DDL each in its own transaction, and writes an entry with duration and success. Finally the repeatable scripts whose checksum has changed follow. An error stops the start of the application, which is desired: old instances continue, and the new one never becomes ready.'],
  ['t', 'Rename a column in production without downtime. Describe each step.', 'The starting point: during a rolling deployment old and new code use the same schema, and I want to be able to go back at any time. So I break it up. Release 1: the migration adds the column name as nullable; the code writes full_name and name, but still reads full_name. Then a job fills the old rows in portions of a few thousand, by primary key and with the condition name is null, so that it can be repeated. I check that no differences remain.\nRelease 2: the code reads name but still writes both; so going back to release 1 remains possible. Release 3: full_name becomes nullable, and the code only uses name. Release 4, after a safe interval: drop full_name, with a lock timeout. Alternatively a trigger can synchronise both columns if other applications write as well. Before all this I ask whether the renaming is worth it; often @Column(name = "full_name") on a well-named field suffices.'],
  ['t', 'A migration has failed in production. How do you proceed?', 'First I look at the state: which statement failed, and is the database capable of transactional DDL? With PostgreSQL the script has been rolled back; the old instances continue, the new ones do not start. I correct the script, which has not run successfully anywhere, or if it has run in test, I think about why production is different, usually the data. Then a new deployment.\nWith MySQL or Oracle the statements before the error remain. I compare the schema with the script, undo the completed part by hand or finish it, document it, and call repair so that the failed entry disappears. Afterwards the migration runs again. The deployment stays stopped during this time, but since the old version fits the old schema, users notice nothing. For the future: one DDL statement per script, a test against an anonymised copy of production, and checks of the data before constraints are added, for example a query for duplicates before the unique index.'],
  ['t', 'Compare Flyway and Liquibase.', 'Both keep scripts in the project, a history table with checksums and a lock, and are integrated into Boot. Flyway relies on plain SQL files with a version number in the name. It can be explained in ten minutes, and what you see is what runs. Repeatable scripts for views and functions are pleasant, Java migrations are possible. Undo is part of the paid edition, and differences between environments are solved with placeholders or additional folders.\nLiquibase organises change sets in a changelog, in SQL, XML, YAML or JSON. It offers contexts, labels, preconditions, rollback commands, comparison of schemas and abstract changes for several databases. In exchange there is more to learn, and the abstract form hides the actual SQL, whose locks I want to see. My choice: Flyway if we have one database and like SQL; Liquibase if the product is delivered for several databases or if rollbacks and preconditions are demanded. More important than the choice is the discipline not to change executed scripts.'],
  ['t', 'Which dangers lie in schema changes on large tables, and how do you avoid them?', 'The main danger is locks. ALTER TABLE needs an exclusive lock, even if only for a moment. If a long query is running, it waits, and all subsequent queries wait behind it. So I set a lock_timeout of a few seconds and repeat the script if necessary, at a quiet time. The second danger is operations that read or rewrite the whole table: changing a type, a volatile default, setting not null, adding a foreign key.\nFor these there are ways in stages: constraints first not valid, then validate; not null by way of a validated check constraint; indexes concurrently, outside a transaction, and afterwards checking whether the index is valid; type changes with a second column according to expand and contract. Data are moved in portions by a job, with attention to replication lag and disk space. In MySQL I look at which algorithm is used, instant or inplace, or take gh-ost. In every case I measure on a copy of realistic size.'],
  ['t', 'How do you test migrations?', 'On three levels. In each build an integration test starts the same database version in a container and lets all migrations run from the beginning; together with ddl-auto=validate this shows whether schema and entities fit. As all repository tests use this schema, they check indexes and constraints at the same time. This also finds duplicate version numbers after a merge.\nSecond, the migration from the state of production: I restore an anonymised copy or at least a schema dump, and run the new scripts on it. That finds errors that depend on data, such as duplicates before a unique index, and gives the duration. Third, the compatibility: the tests of the previous application version run against the new schema; this is the best check for expand and contract. For large changes I also observe the locks while a load test is running. There are also linters such as squawk that report dangerous statements in the review.'],
  ['t', 'Should migrations run at application start-up or in a separate step?', 'At start-up is simple: the version of the code and the schema belong together, no additional infrastructure, local and in tests the same way. For one or a few instances and quick scripts that is good. The lock prevents double execution. The disadvantages appear later: the application user needs rights to change tables, which enlarges the damage of an SQL injection; long migrations collide with start-up probes, and Kubernetes restarts the pod in the middle; and an error shows only during the rollout.\nA separate step, such as a job in the pipeline or a Helm hook before the deployment, uses its own user, has its own time limit and stops the rollout before the first new instance exists. The application then has flyway.enabled=false and checks with validate. The condition is the same in both cases: the new schema must be compatible with the running old version. For several services I also ensure that each has its own schema, so that nobody migrates tables of others.'],
  ['t', 'How do you deal with version conflicts when several teams add migrations?', 'With consecutive numbers two branches both take V42. After merging Flyway refuses to start because of the duplicate, which the build finds. More treacherous: V42 from an old branch is merged after V43 has already run in test; then validation fails there or, with out-of-order, it runs later than in production. The order would be different per environment.\nTimestamps as versions, such as V20261222_1015, practically exclude duplicates; for the order I allow out-of-order in development environments but not in production, and require that branches are brought up to date before merging. Migrations should be independent of each other and small. More important is the division of the data: each service or module owns its tables and its own history table; then teams do not get in each other’s way. If a shared schema is unavoidable, a common repository for migrations with review by a responsible person helps. With Liquibase the author:id pair and includeAll per module reduce collisions.'],
  ['t', 'Can you roll back a schema change? What is your strategy for failed releases?', 'Technically one can write a reverse script for many changes, and Liquibase supports that. But a dropped column does not get its content back, and data written since the release in the new format may not fit into the old schema. A reverse script is also almost never tested. In production I therefore plan forward: errors in the schema are corrected by a further migration.\nThe quick remedy after a bad release is going back with the application, not with the database. That requires every migration to be compatible with the previous version, so additive changes first, destructive ones at least one release later. Risky behaviour I additionally hide behind a feature flag, then not even a deployment is necessary. For real loss of data there are backups with point-in-time recovery, whose restoration we practise; and before a destructive migration I copy the affected columns into a separate table, which is deleted after a few weeks.'],
  ['c', 'A small migrator', 'Write class `Migrator` with `int migrate(Map<String, String> files)` and `List<String> history()`. Names `V<number>__<text>.sql` run once in **numerical** order, `R__<text>.sql` afterwards, alphabetically, and again if the content has changed. All other names: `IllegalArgumentException`. Before running: if an executed V file has changed or is missing → `IllegalStateException("checksum 2")` / `("missing 2")`; if a new version is smaller than the highest executed one → `("out of order 2")`; the same version twice → `("duplicate 2")`. `history` contains the file names in the order of execution. Return value: number executed.', `import java.util.*;
class Migrator {
  private final Map<String, String> done = new LinkedHashMap<>();
  int migrate(Map<String, String> files) {
    int n = 0;
    for (String f : new TreeSet<>(files.keySet())) if (done.putIfAbsent(f, files.get(f)) == null) n++;
    return n;
  }
  List<String> history() { return new ArrayList<>(done.keySet()); }
}`, `var m = new Migrator();
var f = new HashMap<>(Map.of("V10__c.sql", "c", "V2__b.sql", "b", "V1__a.sql", "a", "R__view.sql", "v1", "R__abc.sql", "x"));
checkEq(5, m.migrate(f), "all"); checkEq("[V1__a.sql, V2__b.sql, V10__c.sql, R__abc.sql, R__view.sql]", m.history().toString(), "order");
checkEq(0, m.migrate(f), "second start");
f.put("R__view.sql", "v2"); f.put("V11__d.sql", "d");
checkEq(2, m.migrate(f), "repeatable again"); checkEq("[V11__d.sql, R__view.sql]", m.history().subList(5, 7).toString(), "V before R");
Function<Consumer<Map<String, String>>, String> fails = change -> { var copy = new HashMap<>(f); change.accept(copy); try { m.migrate(copy); return "no error"; } catch (IllegalStateException e) { return e.getMessage(); } };
checkEq("checksum 2", fails.apply(x -> x.put("V2__b.sql", "other")), "edited"); checkEq("missing 1", fails.apply(x -> x.remove("V1__a.sql")), "removed");
checkEq("out of order 5", fails.apply(x -> x.put("V5__late.sql", "l")), "late"); checkEq("duplicate 12", fails.apply(x -> { x.put("V12__a.sql", "1"); x.put("V12__b.sql", "2"); }), "duplicate");
checkEq(7, m.history().size(), "nothing executed after an error");
boolean name = false; try { m.migrate(Map.of("V3_x.sql", "")); } catch (IllegalArgumentException e) { name = true; }
check(name, "wrong name");`, `import java.util.*;
import java.util.regex.*;
class Migrator {
  private static final Pattern NAME = Pattern.compile("(?:V(\\\\d+)|R)__.+\\\\.sql");
  private final SortedMap<Integer, String> versions = new TreeMap<>();
  private final Map<String, String> repeatables = new HashMap<>();
  private final List<String> history = new ArrayList<>();

  int migrate(Map<String, String> files) {
    var byVersion = new TreeMap<Integer, String>();
    var repeat = new TreeSet<String>();
    for (String name : files.keySet()) {
      Matcher m = NAME.matcher(name);
      if (!m.matches()) throw new IllegalArgumentException(name);
      if (m.group(1) == null) repeat.add(name);
      else if (byVersion.put(Integer.valueOf(m.group(1)), name) != null) throw new IllegalStateException("duplicate " + m.group(1));
    }
    versions.forEach((v, content) -> {
      if (!byVersion.containsKey(v)) throw new IllegalStateException("missing " + v);
      if (!files.get(byVersion.get(v)).equals(content)) throw new IllegalStateException("checksum " + v);
    });
    byVersion.keySet().removeAll(versions.keySet());
    if (!versions.isEmpty() && !byVersion.isEmpty() && byVersion.firstKey() < versions.lastKey()) throw new IllegalStateException("out of order " + byVersion.firstKey());
    int before = history.size();
    byVersion.forEach((v, name) -> { versions.put(v, files.get(name)); history.add(name); });
    for (String name : repeat) if (!files.get(name).equals(repeatables.put(name, files.get(name)))) history.add(name);
    return history.size() - before;
  }
  List<String> history() { return history; }
}`],
  ['c', 'Is this change compatible?', 'Write class `Compat` with `static List<String> check(Map<String, Boolean> before, List<String> ddl)`. `before`: column → `true` if mandatory (not null without a default). The statements are `add x`, `add x notnull`, `add x notnull default`, `drop x`, `rename x y`, `notnull x`, `nullable x`, `index x`. The old application reads and writes exactly the columns of `before`. Return one message per harmful statement, in order: `old code misses x` (dropped or renamed column that it knows), `old code leaves x empty` (a mandatory column that it does not know and that has no default). `notnull x` on a known column is harmless (it writes it). Pay attention to columns that were added earlier in the same list.', `import java.util.*;
class Compat {
  static List<String> check(Map<String, Boolean> before, List<String> ddl) {
    var out = new ArrayList<String>();
    for (String s : ddl) if (s.startsWith("drop") || s.startsWith("rename")) out.add("old code misses " + s.split(" ")[1]);
    return out;
  }
}`, `var t = Map.of("id", true, "full_name", true, "note", false);
checkEq("[]", Compat.check(t, List.of("add name", "index name", "nullable full_name", "add v notnull default")).toString(), "additive");
checkEq("[old code misses full_name]", Compat.check(t, List.of("rename full_name name")).toString(), "rename");
checkEq("[old code misses note, old code leaves email empty]", Compat.check(t, List.of("drop note", "add email notnull")).toString(), "two problems");
checkEq("[old code leaves name empty]", Compat.check(t, List.of("add name", "notnull name")).toString(), "mandatory later");
checkEq("[]", Compat.check(t, List.of("add tmp", "drop tmp", "notnull note")).toString(), "unknown to the old code; it writes note");
checkEq("[]", Compat.check(t, List.of("add d notnull default", "notnull d")).toString(), "has a default");
checkEq("[old code misses note]", Compat.check(t, List.of("drop note", "add note")).toString(), "in between it is missing");
checkEq("[old code leaves b empty]", Compat.check(t, List.of("add a", "rename a b", "notnull b")).toString(), "renamed new column");`, `import java.util.*;
class Compat {
  static List<String> check(Map<String, Boolean> before, List<String> ddl) {
    var out = new ArrayList<String>();
    var known = new HashSet<>(before.keySet());
    var defaults = new HashSet<String>();
    for (String s : ddl) {
      String[] p = s.split(" ");
      String col = p[1];
      switch (p[0]) {
        case "add" -> {
          if (s.endsWith(" default")) defaults.add(col);
          else if (p.length > 2 && !known.contains(col)) out.add("old code leaves " + col + " empty");
        }
        case "drop" -> { if (known.contains(col)) out.add("old code misses " + col); defaults.remove(col); }
        case "rename" -> { if (known.contains(col)) out.add("old code misses " + col); if (defaults.remove(col)) defaults.add(p[2]); }
        case "notnull" -> { if (!known.contains(col) && !defaults.contains(col)) out.add("old code leaves " + col + " empty"); }
        default -> { }
      }
    }
    return out;
  }
}`],
  ['c', 'Backfill in portions', 'Write class `Backfill` with `Backfill(SortedMap<Long, String[]> rows, int size)` (row = `{full_name, name}`), `boolean step()` and `int transactions()`. `step` processes the next at most `size` rows **by ascending key** that have not been visited: where `name` is `null`, `full_name` is copied; existing names stay. Returns `false` if there was nothing left to visit (does not count as a transaction). If `full_name` is `null`, nothing is copied, but the row counts as visited. New rows with a higher key that arrive in the meantime are processed too. A new `Backfill` on the same data must be harmless.', `import java.util.*;
class Backfill {
  private final SortedMap<Long, String[]> rows; private final int size; private int tx;
  Backfill(SortedMap<Long, String[]> rows, int size) { this.rows = rows; this.size = size; }
  boolean step() { for (String[] r : rows.values()) r[1] = r[0]; return tx++ == 0; }
  int transactions() { return tx; }
}`, `var rows = new TreeMap<Long, String[]>();
for (long i = 1; i <= 5; i++) rows.put(i * 10, new String[] { "n" + i, null });
rows.get(20L)[1] = "new value"; rows.get(30L)[0] = null;
var b = new Backfill(rows, 2);
check(b.step(), "first portion"); checkEq("n1", rows.get(10L)[1], "copied"); checkEq("new value", rows.get(20L)[1], "not overwritten"); check(rows.get(40L)[1] == null, "only two rows");
check(b.step(), "second"); checkEq("n4", rows.get(40L)[1], "gaps in the keys do not matter");
rows.put(60L, new String[] { "n6", null }); rows.put(70L, new String[] { "n7", null });
check(b.step(), "third"); check(b.step(), "fourth"); checkEq("n7", rows.get(70L)[1], "new rows");
check(!b.step(), "finished"); checkEq(4, b.transactions(), "transactions");
rows.get(10L)[1] = "edited";
var again = new Backfill(rows, 100); check(again.step(), "again"); check(!again.step(), "one portion"); checkEq("edited", rows.get(10L)[1], "harmless");`, `import java.util.*;
class Backfill {
  private final SortedMap<Long, String[]> rows;
  private final int size;
  private long last = Long.MIN_VALUE;
  private int tx;
  Backfill(SortedMap<Long, String[]> rows, int size) { this.rows = rows; this.size = size; }

  boolean step() {
    var portion = rows.tailMap(last + 1).entrySet().stream().limit(size).toList();
    if (portion.isEmpty()) return false;
    for (var e : portion) {
      String[] r = e.getValue();
      if (r[1] == null) r[1] = r[0];
      last = e.getKey();
    }
    tx++;
    return true;
  }
  int transactions() { return tx; }
}`],
],
'multiple-datasources': [
  ['m', 'What happens to Boot’s auto-configured `DataSource` when you define one of your own?', ['Both exist', 'Boot steps back and creates none', 'The start always fails', 'Yours is ignored'], 1, 'The condition ConditionalOnMissingBean no longer applies.'],
  ['m', 'Two beans of the type `DataSource`, neither is `@Primary`, and one is injected without a qualifier. Result?', ['The start fails: no unique bean, unless the name fits', 'The first one wins', 'The alphabetically first one', 'null'], 0, 'If the parameter name equals a bean name, that one is chosen.'],
  ['m', 'What does `@Transactional` without a name cover with two databases?', ['Both', 'None', 'Only the one of the primary transaction manager', 'The one written to first'], 2, 'The other one works outside, with auto-commit.'],
  ['m', 'How do you choose the second transaction manager?', ['By the package', '`@Transactional(readOnly = true)`', '`@Primary` on the method', '`@Transactional("auditTx")`'], 3, 'The value is the bean name or a qualifier of the manager.'],
  ['m', 'What is a two-phase commit?', ['Two commits one after the other', 'First all participants promise, then all commit', 'A commit with a retry', 'A commit in two threads'], 1, 'The coordinator needs a durable log, and participants keep their locks meanwhile.'],
  ['m', 'Why is the outbox often preferred to XA?', ['It needs only one local transaction and tolerates failures of the second system', 'It is atomic across all systems at the same instant', 'It needs no table', 'It excludes duplicates'], 0, 'The price is delay, and the recipient must be idempotent.'],
  ['m', 'When does `AbstractRoutingDataSource` ask for the key?', ['At application start', 'Per SQL statement', 'Whenever a connection is opened', 'Per HTTP request'], 2, 'Within a transaction the connection then remains the same.'],
  ['m', 'Why is `LazyConnectionDataSourceProxy` necessary for routing by `readOnly`?', ['For security', 'Because of virtual threads', 'It counts connections', 'Otherwise the connection is fetched before the flag is set for the thread'], 3, 'The transaction manager opens the connection at the beginning.'],
  ['m', 'A read-only method is called from a writing transaction. Where does it read?', ['On the replica', 'On the primary, since it joins', 'On both', 'It throws an exception'], 1, 'The transaction already has its connection.'],
  ['m', 'What does “read your own writes” mean?', ['A user sees his own change immediately', 'Only the author may read', 'Reading locks the row', 'Writes are read twice'], 0, 'With a lagging replica special care is needed for this.'],
  ['m', 'Which model fits 50,000 small customers?', ['A database per tenant', 'A schema per tenant', 'A column `tenant_id`', 'A server per tenant'], 2, 'Everything else multiplies migrations and connections.'],
  ['m', 'What is a strong argument for a database per tenant?', ['Lower costs', 'Simpler migrations', 'Fewer connections', 'Individual restore and strict separation'], 3, 'Also an own region or an own encryption key.'],
  ['m', 'What does Hibernate do with `@TenantId`?', ['It creates a schema', 'It fills the column and adds the condition to entity queries', 'It checks the login', 'It encrypts the row'], 1, 'Native SQL remains without the condition.'],
  ['m', 'What is row level security?', ['The database itself checks for each row whether it may be seen', 'Encryption per row', 'A lock per row', 'A Hibernate feature'], 0, 'It also protects against forgotten conditions and native SQL.'],
  ['m', 'A `ThreadLocal` with the tenant is not removed. What can happen?', ['A memory error at once', 'Nothing', 'The next request on this thread works with the wrong tenant', 'The thread ends'], 2, 'Pool threads are reused.'],
  ['m', 'Where should the tenant come from?', ['From a query parameter', 'From the Referer header', 'From the time zone', 'From the verified token of the login'], 3, 'Everything the client can choose freely can be forged.'],
  ['m', '8 instances, 20 data sources, pool size 10. How many connections at most?', ['200', '1600', '160', '28'], 1, '8 × 20 × 10; the limit of the database is easily exceeded.'],
  ['m', 'How does the tenant get into an `@Async` method?', ['With a TaskDecorator that sets and removes it', 'Automatically', 'Through @Primary', 'Not at all'], 0, 'It reads the value when submitting and sets it in the executing thread.'],
  ['m', 'When must the tenant be set for a database per tenant?', ['After the first query', 'At commit', 'Before the transaction begins', 'Any time'], 2, 'The connection is chosen when it is opened and then remains.'],
  ['m', 'What does `setLenientFallback(false)` do?', ['Switches the pool off', 'Allows null', 'Logs more', 'An unknown key becomes an exception instead of the default database'], 3, 'Right for tenants, where a wrong database is worse than an error.'],
  ['o', `import java.util.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.*;
import org.springframework.jdbc.datasource.lookup.AbstractRoutingDataSource;
import org.springframework.jdbc.support.JdbcTransactionManager;
import org.springframework.transaction.support.*;

class Routing extends AbstractRoutingDataSource {
  static String key = "a";
  @Override protected Object determineCurrentLookupKey() { return key; }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var r = new Routing();
    r.setTargetDataSources(Map.of("a", new DriverManagerDataSource("jdbc:h2:mem:a"), "b", new DriverManagerDataSource("jdbc:h2:mem:b")));
    r.afterPropertiesSet();
    for (String k : new String[] { "a", "b" }) { Routing.key = k; try (var c = r.getConnection()) { System.out.print(c.getMetaData().getURL().replace("jdbc:h2:mem:", "") + " "); } }
  }
}`, ['a a ', 'a b ', 'b b ', 'b a '], 1, 'With each getConnection the key is asked for anew.', {lib: 'Spring JDBC 7.1 (spring-tx, H2)'}],
  ['o', `import java.util.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.*;
import org.springframework.jdbc.datasource.lookup.AbstractRoutingDataSource;
import org.springframework.jdbc.support.JdbcTransactionManager;
import org.springframework.transaction.support.*;

class Routing extends AbstractRoutingDataSource {
  static String key = "a";
  @Override protected Object determineCurrentLookupKey() { return key; }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var r = new Routing();
    r.setTargetDataSources(Map.of("a", new DriverManagerDataSource("jdbc:h2:mem:a"), "b", new DriverManagerDataSource("jdbc:h2:mem:b")));
    r.setLenientFallback(false);
    r.afterPropertiesSet();
    Routing.key = "x";
    try { r.getConnection(); System.out.println("ok"); } catch (IllegalStateException e) { System.out.println("no target"); }
  }
}`, ['no target', 'ok', 'null', 'NullPointerException'], 0, 'Without a default and without lenient fallback an unknown key is an error.', {lib: 'Spring JDBC 7.1 (spring-tx, H2)'}],
  ['o', `import java.util.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.*;
import org.springframework.jdbc.datasource.lookup.AbstractRoutingDataSource;
import org.springframework.jdbc.support.JdbcTransactionManager;
import org.springframework.transaction.support.*;

class Routing extends AbstractRoutingDataSource {
  static String key = "a";
  @Override protected Object determineCurrentLookupKey() { return key; }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var r = new Routing();
    r.setTargetDataSources(Map.of("a", new DriverManagerDataSource("jdbc:h2:mem:a"), "b", new DriverManagerDataSource("jdbc:h2:mem:b")));
    r.setDefaultTargetDataSource(new DriverManagerDataSource("jdbc:h2:mem:std"));
    r.afterPropertiesSet();
    Routing.key = "typo";
    try (var c = r.getConnection()) { System.out.println(c.getMetaData().getURL()); }
  }
}`, ['An exception', 'jdbc:h2:mem:a', 'jdbc:h2:mem:std', 'jdbc:h2:mem:typo'], 2, 'The lenient fallback silently uses the default: dangerous for tenants.', {lib: 'Spring JDBC 7.1 (spring-tx, H2)'}],
  ['o', `import java.util.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.*;
import org.springframework.jdbc.datasource.lookup.AbstractRoutingDataSource;
import org.springframework.jdbc.support.JdbcTransactionManager;
import org.springframework.transaction.support.*;

class Log extends DriverManagerDataSource {
  Log() { super("jdbc:h2:mem:l"); }
  @Override public java.sql.Connection getConnection() throws java.sql.SQLException {
    System.out.print("open(" + TransactionSynchronizationManager.isCurrentTransactionReadOnly() + ") ");
    return super.getConnection();
  }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var tx = new TransactionTemplate(new JdbcTransactionManager(new Log()));
    tx.setReadOnly(true);
    tx.executeWithoutResult(s -> System.out.print(TransactionSynchronizationManager.isCurrentTransactionReadOnly()));
  }
}`, ['open(true) true', 'open(false) false', 'true', 'open(false) true'], 3, 'The connection is opened before the flag is set: the reason for the lazy proxy.', {lib: 'Spring JDBC 7.1 (spring-tx, H2)'}],
  ['o', `import java.util.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.*;
import org.springframework.jdbc.datasource.lookup.AbstractRoutingDataSource;
import org.springframework.jdbc.support.JdbcTransactionManager;
import org.springframework.transaction.support.*;

class Log extends DriverManagerDataSource {
  Log() { super("jdbc:h2:mem:l"); }
  @Override public java.sql.Connection getConnection() throws java.sql.SQLException { System.out.print("open "); return super.getConnection(); }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var lazy = new LazyConnectionDataSourceProxy(new Log());
    lazy.setDefaultAutoCommit(true);
    lazy.setDefaultTransactionIsolation(java.sql.Connection.TRANSACTION_READ_COMMITTED);
    var tx = new TransactionTemplate(new JdbcTransactionManager(lazy));
    tx.executeWithoutResult(s -> System.out.print("empty "));
    tx.executeWithoutResult(s -> { System.out.print("query "); JdbcClient.create(lazy).sql("select 1").query(Integer.class).single(); });
  }
}`, ['open empty open query ', 'empty query open ', 'open empty query ', 'empty open query '], 1, 'Without a statement no real connection is fetched.', {lib: 'Spring JDBC 7.1 (spring-tx, H2)'}],
  ['o', `import java.util.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.*;
import org.springframework.jdbc.datasource.lookup.AbstractRoutingDataSource;
import org.springframework.jdbc.support.JdbcTransactionManager;
import org.springframework.transaction.support.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var a = new DriverManagerDataSource("jdbc:h2:mem:a;DB_CLOSE_DELAY=-1"); var b = new DriverManagerDataSource("jdbc:h2:mem:b;DB_CLOSE_DELAY=-1");
    var da = JdbcClient.create(a); var dbb = JdbcClient.create(b);
    da.sql("create table t (x int)").update(); dbb.sql("create table t (x int)").update();
    var tx = new TransactionTemplate(new JdbcTransactionManager(a));
    tx.executeWithoutResult(s -> { da.sql("insert into t values (1)").update(); dbb.sql("insert into t values (1)").update(); s.setRollbackOnly(); });
    System.out.println(da.sql("select count(*) from t").query(Integer.class).single() + " " + dbb.sql("select count(*) from t").query(Integer.class).single());
  }
}`, ['0 1', '0 0', '1 1', '1 0'], 0, 'The manager only knows database a; b was committed at once.', {lib: 'Spring JDBC 7.1 (spring-tx, H2)'}],
  ['o', `import java.util.concurrent.*;

public class Main {
  static final ThreadLocal<String> TENANT = new ThreadLocal<>();
  public static void main(String[] args) throws Exception {
    try (var pool = Executors.newFixedThreadPool(1)) {
      pool.submit(() -> TENANT.set("acme")).get();
      System.out.print(pool.submit(TENANT::get).get() + " ");
      pool.submit(TENANT::remove).get();
      System.out.println(pool.submit(TENANT::get).get());
    }
  }
}`, ['null null', 'acme acme', 'acme null', 'null acme'], 2, 'The same thread serves both tasks, and the value remains until it is removed.'],
  ['o', `import java.util.function.*;

public class Main {
  static final ThreadLocal<String> T = new ThreadLocal<>();
  static void with(String t, Runnable r) {
    String before = T.get();
    T.set(t);
    try { r.run(); } finally { if (before == null) T.remove(); else T.set(before); }
  }
  public static void main(String[] args) {
    with("a", () -> {
      with("b", () -> System.out.print(T.get() + " "));
      System.out.print(T.get() + " ");
    });
    System.out.println(T.get());
  }
}`, ['b b null', 'b a a', 'a b null', 'b a null'], 3, 'Nested calls restore the previous value.'],
  ['o', `import java.util.concurrent.*;

public class Main {
  static final ThreadLocal<String> T = new ThreadLocal<>();
  static Runnable decorate(Runnable r) {
    String t = T.get();                       // still in the submitting thread
    return () -> { T.set(t); try { r.run(); } finally { T.remove(); } };
  }
  public static void main(String[] args) throws Exception {
    T.set("zeta");
    try (var pool = Executors.newFixedThreadPool(1)) {
      pool.submit(() -> System.out.print(T.get() + " ")).get();
      pool.submit(decorate(() -> System.out.print(T.get() + " "))).get();
      pool.submit(() -> System.out.print(T.get())).get();
    }
  }
}`, ['zeta zeta zeta', 'null zeta null', 'null zeta zeta', 'null null null'], 1, 'That is exactly what a TaskDecorator does: read when submitting, set, clean up.'],
  ['o', `import java.util.*;

public class Main {
  record Row(String tenant, String text) { }
  public static void main(String[] args) {
    var rows = List.of(new Row("acme", "a1"), new Row("zeta", "z1"), new Row("acme", "a2"));
    String tenant = "acme";
    System.out.print(rows.stream().filter(r -> r.tenant().equals(tenant)).map(Row::text).toList());
    System.out.println(rows.stream().filter(r -> r.text().endsWith("1")).map(Row::text).toList());   // "native" query
  }
}`, ['[a1, a2][a1, z1]', '[a1, a2][a1]', '[a1][a1, z1]', '[a1, z1][a1, a2]'], 0, 'The second query forgets the tenant and shows foreign data.'],
  ['o', `public class Main {
  public static void main(String[] args) {
    long lag = 2000, stick = 5000;
    long[] lastWrite = {-1, 9000, 4000};
    long now = 10000;
    for (long w : lastWrite) System.out.print((w >= 0 && now - w < stick ? "primary" : "replica") + " ");
  }
}`, ['primary primary replica ', 'replica replica primary ', 'replica primary replica ', 'replica primary primary '], 2, 'Only whoever wrote less than five seconds ago stays on the primary.'],
  ['o', `import com.zaxxer.hikari.HikariConfig;

public class Main {
  public static void main(String[] args) throws Exception {
    var c = new HikariConfig();
    int perTenant = c.getMaximumPoolSize();
    if (perTenant < 0) perTenant = 10;                 // default is set on validation
    System.out.println(4 * 25 * perTenant + " " + 4 * 25 * 2);
  }
}`, ['100 200', '250 50', '1000 100', '1000 200'], 3, 'Four instances, 25 tenants: with the default 1000 connections, with size 2 only 200.', {lib: 'Spring JDBC 7.1, Hikari 7.1'}],
  ['t', 'How do you configure two databases in a Spring Boot application?', 'I give each one its own properties, for example app.shop.datasource and app.audit.datasource, and define for each a DataSourceProperties bean and a DataSource bean. As soon as I do that, Boot’s automatic data source steps back, unless I declare the second with defaultCandidate = false. The main database gets @Primary. For JDBC I need one JdbcClient per data source, with JPA one LocalContainerEntityManagerFactoryBean with its own package of entities, and in each case a transaction manager.\nThe repositories are divided into packages, and per database there is a configuration class with @EnableJpaRepositories, basePackages, entityManagerFactoryRef and transactionManagerRef. Then the assignment is recognisable by the package. Flyway also has to run once per database, with separate folders. In services I name the manager explicitly, best with a composed annotation. An integration test checks that an entity of each package really ends up in the right database.'],
  ['t', 'Why does `@Transactional` not guarantee atomicity across two databases, and what do you do?', 'The annotation works with one PlatformTransactionManager, and this one manages the connection of one data source. Statements to the second database run on another connection, either with auto-commit or in another transaction with its own commit time. If something fails between the two commits, one is stored and the other is not. The ChainedTransactionManager merely reduced this window and is deprecated.\nXA with a two-phase commit would solve it formally, but needs suitable drivers and a coordinator, costs latency, holds locks during failures and is not supported by many services. I prefer to change the design: one database is the source of truth, and in its transaction I also write an outbox entry. A process transfers it to the second system with retries, and the recipient detects duplicates by an id. If a business process with several steps is concerned, it becomes a saga with compensation. Often the honest question also helps: does it really have to be two databases?'],
  ['t', 'Implement read/write separation with Spring. What are the pitfalls?', 'A class extends AbstractRoutingDataSource and returns primary or replica in determineCurrentLookupKey, depending on TransactionSynchronizationManager.isCurrentTransactionReadOnly(). Services are marked with @Transactional(readOnly = true), and writing methods override this. The first pitfall: the transaction manager opens the connection before the flag is set, so everything goes to the primary. That is why I wrap the routing with a LazyConnectionDataSourceProxy, or use its own setReadOnlyDataSource since Spring 6.1.\nThe second is the replication lag: whoever has just saved might see the old state. For a few seconds after a write I direct this user to the primary, and views of one’s own data generally. The third: calls without a transaction count as writing, so repository calls outside of services go to the primary. The fourth: if the replica fails, reads must fall back to the primary, but the primary must be able to carry this load. I monitor lag, distribution of the queries and test the routing with two containers.'],
  ['t', 'Compare the three models for multi-tenancy.', 'With a column tenant_id all customers share the tables. This is the cheapest, scales to very many tenants, and a migration runs once. The separation is in the code, so a forgotten condition is a data leak; row level security and @TenantId reduce the risk. A large tenant can slow down others, and restoring a single one is laborious. With a schema per tenant the tables are separate, a restore is easier, but migrations run per schema, and catalogues with hundreds of thousands of tables make the database slow.\nA database per tenant gives the strongest separation, individual sizes, regions, encryption keys and backups; in exchange operation, costs and connection pools grow with each customer. I decide by number, contractual requirements, distribution of the load and the need to restore individually. Mixed forms are frequent: standard customers share, large ones get their own database, and a directory says where a tenant lives. A tenant_id in every table I always include, since it makes moving possible.'],
  ['t', 'How do you prevent a user from seeing data of another tenant?', 'With several layers. First the origin: the tenant comes from the verified token and not from a parameter; if a user may belong to several, the choice is checked against his memberships. A filter sets the context and removes it in finally. Second the application: Hibernate with @TenantId adds the condition, object lookups by id include the tenant, and a foreign id gives 404.\nThird the database: row level security with a session variable per transaction, and a user who is not the owner of the tables. It also protects native queries, reports and errors in the code. Fourth everything beside the database: cache keys, file paths, search indexes and message topics must contain the tenant; a cache without it is a classic leak. Fifth tests: for each endpoint an automatic test in which tenant B requests the objects of A. In addition an exception if the context is missing, never a default, and the tenant in every log line for later investigation.'],
  ['t', 'What problems do `ThreadLocal` contexts cause, and what are the alternatives?', 'Threads of a pool live longer than a request. Without remove in a finally block the value remains and the next request inherits it: with tenants a data leak, otherwise a memory leak. In other threads the value is missing: @Async, CompletableFuture and parallel streams need an explicit transfer, for example by a TaskDecorator or the context propagation library of Micrometer. InheritableThreadLocal copies only when a thread is created and is therefore wrong for pools.\nWith very many virtual threads each has its own map, which is acceptable for small values. The alternative since Java 25 is ScopedValue: a value applies to a limited code section, is immutable, ends by itself and is inherited by the subtasks of a StructuredTaskScope. The simplest alternative is often a normal parameter: a tenant in the method signature is visible and testable. For cross-cutting concerns such as the choice of a connection a context is justified, but with one single class that sets and cleans up.'],
  ['t', 'How large should a connection pool be, and what changes with several data sources?', 'Smaller than most people think. The database works in parallel only with as many queries as it has cores and disks; a well-known starting value is cores times two plus the number of disks, for the entire database, not per instance. More connections cost memory and context switches. In HikariCP the default is 10. I measure waiting time and use: if hikaricp.connections.pending is above zero for longer, I first look for long transactions and remote calls inside them.\nWith several data sources and instances everything multiplies: instances × data sources × pool size must be below max_connections, including the short doubling during a rolling deployment. For many tenants with their own database I create pools on first use, with a maximum of two or three connections, minimumIdle of zero and closing after inactivity. Beyond that a pooler such as PgBouncer in transaction mode helps; then I must do without session state, such as set without local, and pay attention to prepared statements.'],
  ['t', 'A nightly job is to run for all 300 tenants. How do you build it?', 'The job reads the list of active tenants and processes each one on its own. For each one it sets the tenant context, then calls a transactional service method through its proxy, and removes the context in finally. The order is important: first the tenant, then the transaction, because the connection is chosen at the beginning. An error at one tenant is logged with its name and counted, and the loop continues; at the end the job reports the failed ones, which can be started again individually.\nFor shorter duration I process several in parallel, limited by a semaphore so that the databases and pools are not overloaded; each task sets its own context. The state per tenant is stored in a table (tenant, date, state), so that a restart does not begin from scratch and a double execution does no harm. With several instances of the application a lock such as ShedLock or a queue makes sure that only one does the work. Metrics per tenant show which one takes long.'],
  ['t', 'How do you deal with a lagging replica?', 'First I decide which queries tolerate old data: lists, search, reports, public pages usually do; one’s own basket, the state after saving and all decisions such as stock or limits do not. The latter always go to the primary. After a write a user reads from the primary for a short time, controlled by a timestamp in the session or a cookie. More precise is to remember the log position of the write and read on the replica only when it has reached it.\nA second effect is jumping back in time: two requests go to two replicas with a different lag, and the user sees something and then not any more. Binding a user to one replica helps. Third, monitoring: lag in seconds as a metric with an alarm, and above a threshold the replica is taken out. The cause is often a large transaction or a long query on the replica. In the user interface it can also be solved without the database: show the result of the write from the response, and do not read again at all.'],
  ['t', 'When do you use a second database, a replica or a cache against high load?', 'I begin with measuring. Often a missing index, an N+1 or too much data in the response is to blame, and correcting that brings more than any infrastructure. If the same results are read again and again and may be a few seconds old, a cache is the cheapest: it removes the load completely, but requires a strategy for expiry and invalidation. If reading is varied and hardly cacheable, for example reports or searches with many filters, a replica helps; it must cope with the lag, and it does not relieve the writing.\nIf writing is the bottleneck, neither helps: then I look at transactions, indexes that slow down writing, batches, archiving, partitioning and finally division by tenant or area. A separate database for a separate task, such as a search engine or a column store for analyses, is worthwhile if the access pattern is quite different. Each of these steps brings a second copy of the data and with it questions of consistency, so I take the smallest that suffices.'],
  ['c', 'A tenant context', 'Write class `Tenants` (static) with `<T> T call(String tenant, Supplier<T> work)`, `String current()` and `Runnable carry(Runnable r)`. `call` sets the tenant for this thread and afterwards restores the previous state, even with an exception; `null` or blank: `IllegalArgumentException`. `current` throws `IllegalStateException` without a tenant. `carry` remembers the **present** tenant (throws if there is none) and executes `r` later in any thread with it, and leaves that thread as it was.', `import java.util.function.*;
class Tenants {
  private static String tenant;
  static <T> T call(String t, Supplier<T> work) { tenant = t; return work.get(); }
  static String current() { return tenant; }
  static Runnable carry(Runnable r) { return r; }
}`, `BooleanSupplier none = () -> { try { Tenants.current(); return false; } catch (IllegalStateException e) { return true; } };
check(none.getAsBoolean(), "no tenant at the beginning");
checkEq("b a", Tenants.call("a", () -> Tenants.call("b", Tenants::current) + " " + Tenants.current()), "nested");
check(none.getAsBoolean(), "cleaned up");
try { Tenants.call("a", () -> { throw new UnsupportedOperationException(); }); } catch (UnsupportedOperationException e) { }
check(none.getAsBoolean(), "cleaned up after an exception");
int bad = 0; for (String s : new String[] { null, " " }) try { Tenants.call(s, () -> 1); } catch (IllegalArgumentException e) { bad++; }
checkEq(2, bad, "null and blank");
var seen = new ArrayList<String>();
Runnable r = Tenants.call("zeta", () -> Tenants.carry(() -> seen.add(Tenants.current())));
r.run(); check(none.getAsBoolean(), "carry cleans up");
Tenants.call("a", () -> { r.run(); seen.add(Tenants.current()); return 0; });
checkEq("[zeta, zeta, a]", seen.toString(), "remembered, then restored");
Thread t = new Thread(() -> { try { Tenants.current(); seen.add("leak"); } catch (IllegalStateException e) { seen.add("own thread"); } });
Tenants.call("a", () -> { t.start(); try { t.join(); } catch (InterruptedException e) { } return 0; });
checkEq("own thread", seen.getLast(), "bound to the thread");
boolean threw = false; try { Tenants.carry(() -> { }); } catch (IllegalStateException e) { threw = true; } check(threw, "carry without a tenant");`, `import java.util.function.*;
class Tenants {
  private static final ThreadLocal<String> CURRENT = new ThreadLocal<>();

  static <T> T call(String tenant, Supplier<T> work) {
    if (tenant == null || tenant.isBlank()) throw new IllegalArgumentException("tenant missing");
    String before = CURRENT.get();
    CURRENT.set(tenant);
    try { return work.get(); }
    finally { if (before == null) CURRENT.remove(); else CURRENT.set(before); }
  }
  static String current() {
    String t = CURRENT.get();
    if (t == null) throw new IllegalStateException("no tenant set");
    return t;
  }
  static Runnable carry(Runnable r) {
    String t = current();
    return () -> call(t, () -> { r.run(); return null; });
  }
}`],
  ['c', 'Primary or replica', 'Write class `Router` with `Router(int replicas, long stickMs, long maxLagMs, LongSupplier clock)`, `String write(String user)` (always `"primary"`, remembers the time), `String read(String user)` and `void lag(int replica, long ms)`. `read`: if the user has written less than `stickMs` ago → `"primary"`. Otherwise the replicas in turn (`"replica-0"`, `"replica-1"` …, across all users), skipping those whose lag is **greater** than `maxLagMs`. If none is usable → `"primary"`. At the beginning the lag is 0.', `import java.util.function.*;
class Router {
  private int next; private final int replicas;
  Router(int replicas, long stickMs, long maxLagMs, LongSupplier clock) { this.replicas = replicas; }
  String write(String user) { return "primary"; }
  String read(String user) { return "replica-" + next++ % replicas; }
  void lag(int replica, long ms) { }
}`, `long[] now = {1000};
var r = new Router(3, 500, 100, () -> now[0]);
checkEq("replica-0 replica-1 replica-2 replica-0", r.read("a") + " " + r.read("b") + " " + r.read("a") + " " + r.read("a"), "in turn");
checkEq("primary", r.write("a"), "write"); checkEq("primary", r.read("a"), "own writes"); checkEq("replica-1", r.read("b"), "others are not affected");
now[0] = 1499; checkEq("primary", r.read("a"), "still sticky"); now[0] = 1500; checkEq("replica-2", r.read("a"), "over");
r.lag(0, 101); r.lag(1, 100);
checkEq("replica-1 replica-2 replica-1", r.read("b") + " " + r.read("b") + " " + r.read("b"), "the slow one is skipped, 100 is allowed");
r.lag(1, 999); r.lag(2, 999); checkEq("primary", r.read("b"), "none usable");
r.lag(0, 0); checkEq("replica-0", r.read("b"), "recovered");
checkEq("primary", new Router(0, 1, 1, () -> 0).read("x"), "no replica");`, `import java.util.*;
import java.util.function.*;
class Router {
  private final long[] lag; private final long stickMs, maxLagMs; private final LongSupplier clock;
  private final Map<String, Long> lastWrite = new HashMap<>();
  private int next;
  Router(int replicas, long stickMs, long maxLagMs, LongSupplier clock) { lag = new long[replicas]; this.stickMs = stickMs; this.maxLagMs = maxLagMs; this.clock = clock; }

  synchronized String write(String user) { lastWrite.put(user, clock.getAsLong()); return "primary"; }
  synchronized String read(String user) {
    Long w = lastWrite.get(user);
    if (w != null && clock.getAsLong() - w < stickMs) return "primary";
    for (int i = 0; i < lag.length; i++) {
      int candidate = (next + i) % lag.length;
      if (lag[candidate] <= maxLagMs) { next = (candidate + 1) % lag.length; return "replica-" + candidate; }
    }
    return "primary";
  }
  synchronized void lag(int replica, long ms) { lag[replica] = ms; }
}`],
  ['c', 'An outbox', 'Write class `Outbox` with `void order(String id, boolean fail)`, `int deliver(Predicate<String> sender, int max)`, `List<String> orders()` and `List<String> open()`. `order` stores order and message `placed:<id>` together; with `fail` it throws `IllegalStateException` and **nothing** remains. `deliver` sends at most `max` open messages in order: `true` → done; `false` or an exception → stop, the message stays open and at the front (keeps the order). Returns the number delivered. Plus class `Inbox` with `boolean accept(String message)`: `true` only the first time.', `import java.util.*;
import java.util.function.*;
class Outbox {
  private final List<String> orders = new ArrayList<>(), open = new ArrayList<>();
  void order(String id, boolean fail) { orders.add(id); if (fail) throw new IllegalStateException(id); open.add("placed:" + id); }
  int deliver(Predicate<String> sender, int max) { for (String m : open) sender.test(m); open.clear(); return max; }
  List<String> orders() { return orders; }
  List<String> open() { return open; }
}
class Inbox { boolean accept(String m) { return true; } }`, `var o = new Outbox();
o.order("1", false); try { o.order("2", true); check(false, "exception expected"); } catch (IllegalStateException e) { } o.order("3", false); o.order("4", false);
checkEq("[1, 3, 4]", o.orders().toString(), "orders"); checkEq("[placed:1, placed:3, placed:4]", o.open().toString(), "messages");
var got = new ArrayList<String>();
checkEq(1, o.deliver(m -> { if (m.endsWith("3")) return false; got.add(m); return true; }, 10), "stops at the failure");
checkEq("[placed:3, placed:4]", o.open().toString(), "order kept");
checkEq(0, o.deliver(m -> { got.add(m); throw new IllegalArgumentException("answer lost"); }, 10), "exception: stays open");
checkEq(1, o.deliver(got::add, 1), "limit"); checkEq(1, o.deliver(got::add, 9), "rest"); checkEq(0, o.deliver(got::add, 9), "nothing left");
checkEq("[placed:1, placed:3, placed:3, placed:4]", got.toString(), "at least once: 3 came twice");
var inbox = new Inbox(); checkEq(3L, got.stream().filter(inbox::accept).count(), "duplicates recognised");`, `import java.util.*;
import java.util.function.*;
class Outbox {
  private final List<String> orders = new ArrayList<>();
  private final Deque<String> open = new ArrayDeque<>();

  void order(String id, boolean fail) {
    if (fail) throw new IllegalStateException(id);        // before anything is stored: both or neither
    orders.add(id);
    open.add("placed:" + id);
  }
  int deliver(Predicate<String> sender, int max) {
    int n = 0;
    while (n < max && !open.isEmpty()) {
      boolean ok;
      try { ok = sender.test(open.peek()); } catch (RuntimeException e) { ok = false; }
      if (!ok) break;
      open.remove();
      n++;
    }
    return n;
  }
  List<String> orders() { return orders; }
  List<String> open() { return List.copyOf(open); }
}
class Inbox {
  private final Set<String> seen = new HashSet<>();
  boolean accept(String m) { return seen.add(m); }
}`],
],
'spring-cache': [
  ['m', 'What does `@Cacheable` do if the key is already in the cache?', ['It runs the method and compares', 'It returns the stored value without running the method', 'It deletes the entry', 'It extends the transaction'], 1, 'Side effects in the method do not happen either.'],
  ['m', 'How does `@CachePut` differ from `@Cacheable`?', ['The method always runs and its result is stored', 'It stores asynchronously', 'It works only with Redis', 'It deletes the entry before'], 0, 'It is meant for updates.'],
  ['m', 'What does the default key consist of?', ['Class, method and parameters', 'Only the method name', 'The parameters', 'The return type'], 2, 'So different results need different cache names.'],
  ['m', 'Which cache does Boot use if no library is present?', ['Caffeine', 'Redis', 'None, an error', 'A ConcurrentHashMap without expiry or size limit'], 3, 'Good for trying out, not for production.'],
  ['m', 'A method in the same class calls the `@Cacheable` method. What happens?', ['The cache is used', 'The method runs each time, as the proxy is bypassed', 'A compile error', 'The cache is emptied'], 1, 'As with @Transactional.'],
  ['m', 'What is `unless = "#result == null"` for?', ['null results are not stored', 'null keys are forbidden', 'The method must not return null', 'Evicting null values'], 0, 'unless is evaluated after the call and prevents storing.'],
  ['m', 'When is `condition` evaluated?', ['After the call', 'At start-up', 'Before the call', 'At expiry'], 2, 'If it is false, the cache is ignored completely.'],
  ['m', 'An expensive, popular entry expires and 300 threads load it at once. What is this called?', ['Deadlock', 'Dirty read', 'Cold start', 'Cache stampede'], 3, 'Remedies: sync = true, refreshing in the background, jitter.'],
  ['m', 'What is the effect of `expireAfterAccess` for frequently read data?', ['It expires especially early', 'It may never become fresh', 'It is only counted', 'It reduces the memory'], 1, 'Each access extends the lifetime; expireAfterWrite limits the age.'],
  ['m', 'Why should JPA entities not be cached in the service layer?', ['They are detached, mutable, and their lazy fields fail', 'They are too small', 'Caffeine forbids it', 'They have no equals'], 0, 'Records are better suited.'],
  ['m', 'What is the default lifetime of entries in Spring’s Redis cache?', ['10 minutes', '1 hour', 'Unlimited', '60 seconds'], 2, 'Set spring.cache.redis.time-to-live.'],
  ['m', 'What is a version in the key prefix (`shop:v2:`) good for?', ['For sorting', 'For encryption', 'For faster access', 'When the format of the values changes, old entries are no longer read'], 3, 'Old and new instances also do not disturb each other during a deployment.'],
  ['m', 'Ten instances, each with Caffeine. A product is changed and evicted on one of them. What applies?', ['All are fresh', 'Nine still have the old value until expiry', 'The cache is switched off', 'Spring informs the others'], 1, 'A local cache knows nothing of the others; a short TTL or a message helps.'],
  ['m', 'What does `@CacheEvict(allEntries = true)` do?', ['Empties the whole cache with this name', 'Empties all caches', 'Deletes the table', 'Deletes only expired entries'], 0, 'Useful for search results whose keys you do not know.'],
  ['m', 'The evicting method throws an exception. What happens to the entry by default?', ['It is deleted', 'It is replaced by null', 'It stays', 'The cache is closed'], 2, 'Only with beforeInvocation = true is it deleted in any case.'],
  ['m', 'What belongs into the key if the result depends on the logged-in customer?', ['Nothing additional', 'The session id of the server', 'The time', 'The customer id or tenant id'], 3, 'Otherwise the first customer’s data are delivered to all others.'],
  ['m', 'A search with free text has a hit rate of 3 %. What does this mean?', ['The TTL is too short, increase it', 'A cache hardly helps here', 'The cache is full', 'Redis is too slow'], 1, 'Almost every request is different; better improve the search.'],
  ['m', 'Which value is **not** suitable for a cache with a TTL of 10 minutes?', ['The account balance when paying', 'The list of countries', 'Product descriptions', 'Opening hours'], 0, 'Decisions about money need the current state.'],
  ['m', 'What does jitter in the lifetime prevent?', ['Wrong keys', 'Memory leaks', 'That many entries expire at the same moment', 'Serialisation errors'], 2, 'A random addition spreads the reloading.'],
  ['m', 'How do you recognise whether a cache is worthwhile?', ['By the number of entries', 'By the memory use', 'By the name', 'By the hit rate and the saved time'], 3, 'With recordStats Micrometer supplies cache.gets for hit and miss.'],
  ['o', `import java.util.*;
import org.springframework.cache.annotation.*;
import org.springframework.cache.concurrent.ConcurrentMapCacheManager;
import org.springframework.context.annotation.*;

class S {
  int n;
  @Cacheable("a")
  public int f(int x) { return ++n; }
}
@Configuration
@EnableCaching
class Config {
  @Bean ConcurrentMapCacheManager cacheManager() { return new ConcurrentMapCacheManager(); }
  @Bean S s() { return new S(); }
}

public class Main {
  public static void main(String[] args) throws Exception {
    S s = new AnnotationConfigApplicationContext(Config.class).getBean(S.class);
    System.out.println(s.f(1) + " " + s.f(1) + " " + s.f(2) + " " + s.f(1));
  }
}`, ['1 2 3 4', '1 1 2 1', '1 1 1 1', '1 1 2 2'], 1, 'One entry per parameter; the method runs only twice.', {lib: 'Spring Framework 7.1'}],
  ['o', `import java.util.*;
import org.springframework.cache.annotation.*;
import org.springframework.cache.concurrent.ConcurrentMapCacheManager;
import org.springframework.context.annotation.*;

class S {
  int n;
  @CachePut(cacheNames = "a", key = "#x")
  public int put(int x) { return ++n; }
  @Cacheable("a")
  public int get(int x) { return -1; }
}
@Configuration
@EnableCaching
class Config {
  @Bean ConcurrentMapCacheManager cacheManager() { return new ConcurrentMapCacheManager(); }
  @Bean S s() { return new S(); }
}

public class Main {
  public static void main(String[] args) throws Exception {
    S s = new AnnotationConfigApplicationContext(Config.class).getBean(S.class);
    System.out.println(s.put(1) + " " + s.put(1) + " " + s.get(1) + " " + s.get(2));
  }
}`, ['1 2 2 -1', '1 1 1 -1', '1 2 -1 -1', '1 1 -1 -1'], 0, 'put always runs and overwrites; get finds the last value.', {lib: 'Spring Framework 7.1'}],
  ['o', `import java.util.*;
import org.springframework.cache.annotation.*;
import org.springframework.cache.concurrent.ConcurrentMapCacheManager;
import org.springframework.context.annotation.*;

class S {
  int n;
  @Cacheable("a")
  public Integer f(int x) { n++; return null; }
  @Cacheable(cacheNames = "b", unless = "#result == null")
  public Integer g(int x) { n++; return null; }
  public int n() { return n; }
}
@Configuration
@EnableCaching
class Config {
  @Bean ConcurrentMapCacheManager cacheManager() { return new ConcurrentMapCacheManager(); }
  @Bean S s() { return new S(); }
}

public class Main {
  public static void main(String[] args) throws Exception {
    S s = new AnnotationConfigApplicationContext(Config.class).getBean(S.class);
    s.f(1); s.f(1); System.out.print(s.n() + " ");
    s.g(1); s.g(1); System.out.println(s.n());
  }
}`, ['2 4', '1 2', '1 3', '2 3'], 2, 'null is stored by default; unless prevents it, so g runs twice.', {lib: 'Spring Framework 7.1'}],
  ['o', `import java.util.*;
import org.springframework.cache.annotation.*;
import org.springframework.cache.concurrent.ConcurrentMapCacheManager;
import org.springframework.context.annotation.*;

class S {
  int n;
  @Cacheable(cacheNames = "a", key = "#k")
  public int f(int[] k) { return ++n; }
  @Cacheable("b")
  public int g(int[] k) { return ++n; }
}
@Configuration
@EnableCaching
class Config {
  @Bean ConcurrentMapCacheManager cacheManager() { return new ConcurrentMapCacheManager(); }
  @Bean S s() { return new S(); }
}

public class Main {
  public static void main(String[] args) throws Exception {
    S s = new AnnotationConfigApplicationContext(Config.class).getBean(S.class);
    s.f(new int[] {1}); System.out.print(s.f(new int[] {1}) + " ");
    s.g(new int[] {1}); System.out.println(s.g(new int[] {1}));
  }
}`, ['1 2', '2 4', '1 1', '2 3'], 3, 'With #k the array itself is the key and compares by identity; the default SimpleKey compares its content.', {lib: 'Spring Framework 7.1'}],
  ['o', `import java.util.*;
import org.springframework.cache.annotation.*;
import org.springframework.cache.concurrent.ConcurrentMapCacheManager;
import org.springframework.context.annotation.*;

class S {
  int n;
  @Cacheable("a")
  public int f(int x) { return ++n; }
  public int twice(int x) { return f(x) + f(x); }
}
@Configuration
@EnableCaching
class Config {
  @Bean ConcurrentMapCacheManager cacheManager() { return new ConcurrentMapCacheManager(); }
  @Bean S s() { return new S(); }
}

public class Main {
  public static void main(String[] args) throws Exception {
    S s = new AnnotationConfigApplicationContext(Config.class).getBean(S.class);
    System.out.println(s.f(1) + " " + s.twice(1) + " " + s.f(1));
  }
}`, ['1 2 1', '1 5 1', '1 5 3', '1 4 1'], 1, 'twice calls this.f: 2 + 3; the cached value stays 1.', {lib: 'Spring Framework 7.1'}],
  ['o', `import java.util.*;
import org.springframework.cache.annotation.*;
import org.springframework.cache.concurrent.ConcurrentMapCacheManager;
import org.springframework.context.annotation.*;

class S {
  @Cacheable("a")
  public List<String> f() { return new ArrayList<>(List.of("b", "a")); }
}
@Configuration
@EnableCaching
class Config {
  @Bean ConcurrentMapCacheManager cacheManager() { return new ConcurrentMapCacheManager(); }
  @Bean S s() { return new S(); }
}

public class Main {
  public static void main(String[] args) throws Exception {
    S s = new AnnotationConfigApplicationContext(Config.class).getBean(S.class);
    List<String> mine = s.f();
    mine.sort(null);
    mine.add("c");
    System.out.println(s.f());
  }
}`, ['[a, b, c]', '[b, a]', '[a, b]', '[b, a, c]'], 0, 'A heap cache returns the same object; the change affects everyone.', {lib: 'Spring Framework 7.1'}],
  ['o', `import java.util.*;
import org.springframework.cache.annotation.*;
import org.springframework.cache.concurrent.ConcurrentMapCacheManager;
import org.springframework.context.annotation.*;

class S {
  int n;
  @Cacheable("a")
  public int f(int x) { return ++n; }
  @CacheEvict("a")
  public void del(int x) { if (x == 1) throw new IllegalStateException(); }
}
@Configuration
@EnableCaching
class Config {
  @Bean ConcurrentMapCacheManager cacheManager() { return new ConcurrentMapCacheManager(); }
  @Bean S s() { return new S(); }
}

public class Main {
  public static void main(String[] args) throws Exception {
    S s = new AnnotationConfigApplicationContext(Config.class).getBean(S.class);
    s.f(1); s.f(2);
    try { s.del(1); } catch (IllegalStateException e) { }
    s.del(2);
    System.out.println(s.f(1) + " " + s.f(2));
  }
}`, ['3 4', '1 2', '1 3', '3 2'], 2, 'After an exception the entry stays; beforeInvocation = true would change that.', {lib: 'Spring Framework 7.1'}],
  ['o', `import java.util.*;
import org.springframework.cache.annotation.*;
import org.springframework.cache.concurrent.ConcurrentMapCacheManager;
import org.springframework.context.annotation.*;

class S {
  int n;
  @Cacheable(cacheNames = "a", key = "#q.trim().toLowerCase()", condition = "#q.length() > 2")
  public int f(String q) { return ++n; }
}
@Configuration
@EnableCaching
class Config {
  @Bean ConcurrentMapCacheManager cacheManager() { return new ConcurrentMapCacheManager(); }
  @Bean S s() { return new S(); }
}

public class Main {
  public static void main(String[] args) throws Exception {
    S s = new AnnotationConfigApplicationContext(Config.class).getBean(S.class);
    System.out.println(s.f("Pen") + " " + s.f(" pen") + " " + s.f("pe") + " " + s.f("pe"));
  }
}`, ['1 2 3 4', '1 1 2 2', '1 2 3 3', '1 1 2 3'], 3, 'Normalised keys hit; the short text fulfils the condition not even once.', {lib: 'Spring Framework 7.1'}],
  ['o', `import org.springframework.cache.interceptor.SimpleKeyGenerator;

public class Main {
  public static void main(String[] args) throws Exception {
    System.out.println(SimpleKeyGenerator.generateKey(7) + " | " + SimpleKeyGenerator.generateKey(7, "a") + " | " + SimpleKeyGenerator.generateKey());
    System.out.println(SimpleKeyGenerator.generateKey(1, 2).equals(SimpleKeyGenerator.generateKey(1, 2)));
  }
}`, ['SimpleKey [7] | SimpleKey [7, a] | null\ntrue', '7 | SimpleKey [7, a] | SimpleKey []\ntrue', '7 | 7,a | \nfalse', '7 | SimpleKey [7, a] | SimpleKey []\nfalse'], 1, 'One parameter is the key itself; several are wrapped with equals.', {lib: 'Spring Framework 7.1'}],
  ['o', `import com.github.benmanes.caffeine.cache.*;
import java.time.Duration;
import java.util.concurrent.atomic.AtomicLong;

public class Main {
  public static void main(String[] args) throws Exception {
    var now = new AtomicLong();
    Cache<String, Integer> write = Caffeine.newBuilder().expireAfterWrite(Duration.ofNanos(10)).ticker(now::get).build();
    Cache<String, Integer> access = Caffeine.newBuilder().expireAfterAccess(Duration.ofNanos(10)).ticker(now::get).build();
    write.put("a", 1); access.put("a", 1);
    for (int t = 6; t <= 18; t += 6) { now.set(t); System.out.print((write.getIfPresent("a") != null) + "," + (access.getIfPresent("a") != null) + " "); }
  }
}`, ['true,true false,true false,true ', 'true,true true,true false,false ', 'true,true false,false false,false ', 'true,true true,true true,true '], 0, 'Reading extends only the access variant; it would live for ever if read often.', {lib: 'Caffeine 3.3, Spring Framework 7.1'}],
  ['o', `import com.github.benmanes.caffeine.cache.*;
import java.time.Duration;
import java.util.concurrent.atomic.AtomicLong;

public class Main {
  public static void main(String[] args) throws Exception {
    int[] loads = {0};
    Cache<String, Integer> c = Caffeine.newBuilder().recordStats().build();
    for (String k : "a b a a c b".split(" ")) c.get(k, x -> ++loads[0]);
    System.out.println(loads[0] + " " + c.stats().hitCount() + " " + c.stats().hitRate());
  }
}`, ['6 0 0.0', '3 3 1.0', '3 3 0.5', '2 4 0.5'], 2, 'Three different keys are loaded, three of six accesses are hits.', {lib: 'Caffeine 3.3, Spring Framework 7.1'}],
  ['o', `import java.util.*;

public class Main {
  public static void main(String[] args) {
    var lru = new LinkedHashMap<String, Integer>(16, 0.75f, true) {
      @Override protected boolean removeEldestEntry(Map.Entry<String, Integer> e) { return size() > 2; }
    };
    lru.put("a", 1); lru.put("b", 2);
    lru.get("a");
    lru.put("c", 3);
    System.out.println(lru.keySet());
  }
}`, ['[b, c]', '[a, b]', '[a, b, c]', '[a, c]'], 3, 'With access order the least recently used entry goes: b.'],
  ['t', 'How does Spring’s cache abstraction work?', 'With @EnableCaching beans with cache annotations get a proxy containing a CacheInterceptor. For @Cacheable it evaluates the condition, determines the key with a KeyGenerator or the SpEL expression, gets the Cache by its name from the CacheManager, and looks for the value. On a hit the method is not called. On a miss it runs, and the result is stored unless the expression unless forbids it. @CachePut always runs the method and stores; @CacheEvict deletes after success, or before with beforeInvocation.\nSpring only defines interfaces; the storage comes from Caffeine, Redis, Hazelcast or a simple map. So the provider can be exchanged by configuration, though properties such as expiry are configured at the provider. From the proxy technique follow the well-known limits: calls within the class, private and final methods bypass the cache. And because a hit skips the method, cached methods must have no necessary side effects.'],
  ['t', 'How do you design cache keys?', 'I ask what the result depends on, and all of that belongs in the key: parameters, but also implicit things such as tenant, user, language, currency or a feature flag. A forgotten factor delivers wrong or even foreign data. Each kind of result gets its own cache name, since Spring’s default key contains neither class nor method. Inputs are normalised, for example lower case and trimmed, so that equal questions hit the same entry.\nThe key must have stable equals and hashCode; objects without equals never hit, nor does an array returned by a SpEL expression, whereas the default SimpleKey compares arrays by content. For Redis it must be representable as text, short and readable, with a namespace and a version: shop:v2:product:42. If the value format changes, I increase the version instead of deleting. I limit the number of possible keys, because free text or page numbers without a limit fill the cache with entries nobody asks for again. And personal data do not belong in keys, since these appear in logs and tools.'],
  ['t', 'How do you keep a cache consistent with the database?', 'Completely never, so I first determine with the business how old a value may be. The basis is cache-aside with a lifetime on each entry: even if everything else fails, an error ends after this time. On changes I delete the entry after the commit; deleting is safer than overwriting, because simultaneous writers can arrive in a different order. If I delete before the commit, a reader can store the old state again.\nEven then a small race remains: a reader loads the old value, the writer commits and deletes, and the reader stores afterwards. If this matters, versions in the value or a short second deletion help. With several instances and local caches a message through Redis pub/sub or Kafka informs the others, or the TTL is just short. Changes past the application are caught by change data capture. For decisions about money, stock or rights I read the database directly. A cache is for display, not for deciding.'],
  ['t', 'Caffeine or Redis: how do you decide?', 'Caffeine lives in the heap of the instance. Access costs about a hundred nanoseconds, without serialisation and without a component that can fail. The drawbacks: each instance has its own copy with its own age, memory in the heap, and after a deployment it is empty. It fits small amounts of rarely changed data: configuration, tariffs, lists of countries, public keys for tokens.\nRedis is a common cache for all instances. An entry is loaded once, a deletion applies to all, and it survives restarts. In exchange each access costs a network round trip and serialisation, and I must decide what happens in the event of a failure. It fits larger or expensively calculated data with many instances. Both together as two levels bring the shortest times for very hot keys, but double the invalidation problem; I would do that only after measuring. If the query with a good index takes a millisecond, neither is worthwhile, since a Redis call is hardly faster.'],
  ['t', 'What is a cache stampede, and how do you prevent it?', 'A popular entry expires or is deleted, and before the first request has loaded it again, hundreds more find nothing. All execute the same expensive query. The database, dimensioned for operation with a full cache, slows down, so loading takes even longer, and still more requests arrive. After a restart with an empty cache the same happens for all keys at once.\nRemedies on several levels: per key only one loads and the rest wait, in Spring with sync = true, in Caffeine by default with get and a loader; across instances with a short lock in Redis. Renewal before expiry in the background, such as refreshAfterWrite, delivers the old value meanwhile and avoids waiting entirely. A random addition to the TTL prevents entries filled at the same time from expiring together. In addition the number of simultaneous queries to the database is limited, and the most important keys are warmed up before an instance receives traffic. If loading fails, I would rather deliver the old value for a while than an error.'],
  ['t', '`@Cacheable` has no effect. How do you find the cause?', 'First I switch on logging.level.org.springframework.cache at TRACE; then each access shows cache name, key, hit or miss. If nothing appears at all, the interceptor is not involved: @EnableCaching is missing, the object is not a bean, the call comes from the same class, or the method is private or final. In the debugger I see whether the injected object is a proxy.\nIf there are misses every time, the key is different: an object without equals and hashCode, an array in a SpEL key, a parameter such as a timestamp or a request object. Or the entry was not stored: unless is true, the method threw an exception, or the serialisation to Redis failed and an error handler swallowed it. If it hits on one instance and not on the other, it is a local cache with load balancing. If it works in the first minutes and then not, the size is too small or the TTL too short. An integration test that calls the method twice and counts the loads documents the expected behaviour.'],
  ['t', 'What must be observed with Redis as a Spring cache?', 'First the lifetime: the default is unlimited, so I set a TTL globally and individually per cache. In Redis itself maxmemory and an eviction policy such as allkeys-lru belong to it, otherwise writes fail when it is full. Second the format: the default is Java serialisation, which breaks when classes change and is dangerous with foreign content. I configure JSON with a concrete type per cache and a prefix with a version. During a rolling deployment both versions of the application read the same entries.\nThird failure: without a CacheErrorHandler an unreachable Redis lets every call fail; I treat errors when reading as a miss, set short timeouts and consider whether the database can carry the load then. Fourth transactions: with transactionAware changes to the cache take place only after the commit. Fifth large values and allEntries: deletion by pattern goes through all keys; the strategy with SCAN is gentler than KEYS. Metrics about hit rate, latency and memory are part of it.'],
  ['t', 'Which data do you not cache?', 'Data on which a decision with consequences depends: account balances, stock when buying, permissions, whether a token has been revoked. An old value there means damage. Data that change almost as often as they are read, since then each entry is out of date before it is used. Requests that are hardly ever repeated, such as free text searches or deep pages: they fill the memory without hits. Very large objects that burden heap or network.\nPersonal data I cache only with the user in the key and a short lifetime, and consider that a request for deletion affects the cache too. And I do not cache as a substitute for a repair: if a query takes three seconds because an index is missing, the first call after each expiry still takes three seconds, and after a restart all do. First optimise the query, reduce the data to what is needed, avoid N+1, and then measure whether a cache still brings a noticeable benefit.'],
  ['t', 'How do you test and monitor caching?', 'In the test I check behaviour, not annotations. An integration test with the real CacheManager calls the method twice and verifies with a counting fake that the source was asked once. Further tests: after an update the new value comes, two tenants get different results, null or empty results behave as planned, and an exception is not stored. Caches are emptied between tests, as they live longer than a transaction. Expiry I test with a ticker in Caffeine instead of sleeping. For Redis I use a container, so that the serialisation of every cached type is really tested.\nIn operation I need per cache the hit rate, the number of entries, evictions and the loading time; Micrometer supplies them if statistics are switched on. A falling hit rate after a release points to a changed key. Many evictions mean that the size is too small. I also monitor the load of the database when the cache is empty, and practise this case, for example by deleting it outside of peak times.'],
  ['t', 'Explain the difference between Spring’s cache and Hibernate’s second-level cache.', 'Hibernate has three levels. The first is the persistence context and lives only during a transaction. The second-level cache holds the field values of entities by id across sessions, and the query cache lists of ids for queries. They work inside the ORM: find and lazy associations use them automatically, and changes through Hibernate invalidate them. They save the SQL, but entities are still assembled, and the service logic runs.\nSpring’s cache lies in front of any method. It stores finished results, for example a record composed of four queries and a remote call, so it saves more. In exchange I am responsible for keys and invalidation myself; it knows nothing about entities. I usually prefer Spring’s cache with immutable records, because it is visible where caching takes place. The second-level cache fits reference data that many entities refer to, such as countries or categories, with a read-only strategy. In both cases changes past the application remain unnoticed, and with several instances the store must be shared or short-lived.'],
  ['c', 'A cache with a TTL', 'Write class `Ttl<K, V>` with `Ttl(int max, long ttl, LongSupplier clock)`, `V get(K key, Function<K, V> loader)`, `void evict(K key)`, `int size()` and `String stats()` (`hits/misses/evictions`). An entry is valid while `now < written + ttl`; reading does not extend it. `null` results are **not** stored. If more than `max` entries: first remove expired ones, then the least recently **used** one (these removals by size count as evictions, expired ones do not). An exception of the loader changes nothing but the counter of misses.', `import java.util.*;
import java.util.function.*;
class Ttl<K, V> {
  private final Map<K, V> map = new HashMap<>(); private int hits, misses;
  Ttl(int max, long ttl, LongSupplier clock) { }
  V get(K key, Function<K, V> loader) { if (map.containsKey(key)) { hits++; return map.get(key); } misses++; V v = loader.apply(key); map.put(key, v); return v; }
  void evict(K key) { map.remove(key); }
  int size() { return map.size(); }
  String stats() { return hits + "/" + misses + "/0"; }
}`, `long[] now = {0}; int[] n = {0};
Function<String, Integer> load = k -> ++n[0];
var c = new Ttl<String, Integer>(2, 100, () -> now[0]);
checkEq(1, c.get("a", load), "miss"); now[0] = 99; checkEq(1, c.get("a", load), "hit"); now[0] = 100; checkEq(2, c.get("a", load), "expired, reading did not extend");
checkEq("1/2/0", c.stats(), "stats");
c.get("b", load); c.get("a", load); c.get("c", load);
checkEq(2, c.size(), "limited"); checkEq(2, c.get("a", load), "a was used last"); checkEq(5, c.get("b", load), "b had been removed");
checkEq("3/5/2", c.stats(), "two evictions");
now[0] = 500; c.get("x", load); checkEq("3/6/2", c.stats(), "expired ones do not count"); checkEq(1, c.size(), "expired ones removed when space is needed");
c.evict("x"); checkEq(7, c.get("x", load), "evicted");
int before = c.size(); check(c.get("nil", k -> null) == null, "null returned"); checkEq(before, c.size(), "null not stored");
boolean threw = false; try { c.get("err", k -> { throw new IllegalStateException(); }); } catch (IllegalStateException e) { threw = true; }
check(threw, "exception passes"); checkEq(before, c.size(), "nothing stored");`, `import java.util.*;
import java.util.function.*;
class Ttl<K, V> {
  private record Entry<V>(V value, long end) { }
  private final Map<K, Entry<V>> map = new LinkedHashMap<>(16, 0.75f, true);
  private final int max; private final long ttl; private final LongSupplier clock;
  private int hits, misses, evictions;
  Ttl(int max, long ttl, LongSupplier clock) { this.max = max; this.ttl = ttl; this.clock = clock; }

  V get(K key, Function<K, V> loader) {
    long now = clock.getAsLong();
    Entry<V> e = map.get(key);
    if (e != null && now < e.end()) { hits++; return e.value(); }
    misses++;
    V v = loader.apply(key);
    map.remove(key);
    if (v == null) return null;
    map.put(key, new Entry<>(v, now + ttl));
    if (map.size() > max) map.values().removeIf(x -> now >= x.end());
    if (map.size() > max) { map.remove(map.keySet().iterator().next()); evictions++; }
    return v;
  }
  void evict(K key) { map.remove(key); }
  int size() { return map.size(); }
  String stats() { return hits + "/" + misses + "/" + evictions; }
}`],
  ['c', 'Caching by annotation', 'The annotations `Cached` and `Evict` (with `value` = cache name) are given. Write class `CacheProxy` with `static <T> T wrap(Class<T> type, T target)`. `@Cached` on the interface method: look first (key = cache name + all arguments by content, method irrelevant), otherwise call and store, `null` too. `@Evict`: call first, and only **after success** remove the entry with the same arguments; with no argument empty the whole cache of this name. Exceptions arrive unwrapped and nothing is stored. Other methods are simply called.', `import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;
@Retention(RetentionPolicy.RUNTIME) @interface Cached { String value(); }
@Retention(RetentionPolicy.RUNTIME) @interface Evict { String value(); }
class CacheProxy {
  @SuppressWarnings("unchecked")
  static <T> T wrap(Class<T> type, T target) {
    var cache = new HashMap<Object, Object>();
    return (T) Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[] { type }, (p, m, a) -> {
      if (!m.isAnnotationPresent(Cached.class)) return m.invoke(target, a);
      if (!cache.containsKey(a)) cache.put(a, m.invoke(target, a));
      return cache.get(a);
    });
  }
}`, `interface Shop {
  @Cached("p") String find(int id); @Cached("p") String twin(int id); @Cached("q") String two(String a, int b);
  @Evict("p") void del(int id); @Evict("p") void clear(); int calls();
}
class Impl implements Shop {
  int n;
  public String find(int id) { n++; if (id < 0) throw new IllegalArgumentException("neg"); return id == 0 ? null : "v" + n; }
  public String twin(int id) { n++; return "t"; } public String two(String a, int b) { n++; return a + b; }
  public void del(int id) { if (id == 2) throw new IllegalStateException(); } public void clear() { } public int calls() { return n; }
}
Shop s = CacheProxy.wrap(Shop.class, new Impl());
checkEq("v1 v1", s.find(1) + " " + s.find(1), "hit"); checkEq("v1", s.twin(1), "same cache, same key"); checkEq(1, s.calls(), "one call");
s.find(0); s.find(0); checkEq(2, s.calls(), "null is stored");
s.two("a", 1); s.two(new String("a"), 1); s.two("a", 2); checkEq(4, s.calls(), "several arguments by content");
for (int i = 0; i < 2; i++) try { s.find(-1); check(false, "exception"); } catch (IllegalArgumentException e) { checkEq("neg", e.getMessage(), "unwrapped"); }
checkEq(6, s.calls(), "exceptions are not stored");
s.del(1); checkEq("v7", s.find(1), "evicted"); s.find(2); try { s.del(2); } catch (IllegalStateException e) { } s.find(2); checkEq(8, s.calls(), "no eviction after a failure");
s.clear(); s.find(1); s.find(2); s.two("a", 1); checkEq(10, s.calls(), "only cache p was emptied");`, `import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;
@Retention(RetentionPolicy.RUNTIME) @interface Cached { String value(); }
@Retention(RetentionPolicy.RUNTIME) @interface Evict { String value(); }
class CacheProxy {
  @SuppressWarnings("unchecked")
  static <T> T wrap(Class<T> type, T target) {
    var caches = new HashMap<String, Map<List<Object>, Object>>();
    return (T) Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[] { type }, (p, m, a) -> {
      List<Object> key = a == null ? List.of() : Arrays.asList(a.clone());
      Cached cached = m.getAnnotation(Cached.class);
      Evict evict = m.getAnnotation(Evict.class);
      if (cached != null) {
        var cache = caches.computeIfAbsent(cached.value(), k -> new HashMap<>());
        if (!cache.containsKey(key)) cache.put(key, call(m, target, a));
        return cache.get(key);
      }
      Object result = call(m, target, a);
      if (evict != null) {
        var cache = caches.getOrDefault(evict.value(), new HashMap<>());
        if (key.isEmpty()) cache.clear(); else cache.remove(key);
      }
      return result;
    });
  }
  private static Object call(Method m, Object target, Object[] a) throws Throwable {
    try { m.setAccessible(true); return m.invoke(target, a); } catch (InvocationTargetException e) { throw e.getCause(); }
  }
}`],
  ['c', 'Load only once', 'Write class `Loader<K, V>` with `Loader(Function<K, V> source)` and `CompletableFuture<V> get(K key)`. As long as a value for the key is being loaded or was loaded successfully, all callers get the **same** future. The source is asked in the thread of the first caller. If loading fails, the future ends exceptionally with the original exception, but the next `get` tries again. `void refresh(K key)`: loads a new value; until it is there, `get` delivers the old one; if refreshing fails, the old one stays. Must work with several threads.', `import java.util.concurrent.*;
import java.util.function.*;
class Loader<K, V> {
  private final Function<K, V> source;
  Loader(Function<K, V> source) { this.source = source; }
  CompletableFuture<V> get(K key) { return CompletableFuture.completedFuture(source.apply(key)); }
  void refresh(K key) { }
}`, `int[] n = {0}; boolean[] broken = {false};
var holder = new Object() { Loader<String, String> l; String during; };
holder.l = new Loader<>(k -> { if (broken[0]) throw new IllegalStateException("down"); if (k.equals("r") && n[0] == 1) holder.during = holder.l.get("r").getNow("waiting"); return k + ++n[0]; });
var l = holder.l;
checkEq("a1", l.get("a").join(), "loaded"); check(l.get("a") == l.get("a"), "the same future"); checkEq(1, n[0], "only once");
broken[0] = true; String msg = "";
try { l.get("b").join(); } catch (java.util.concurrent.CompletionException e) { msg = e.getCause().getMessage(); }
checkEq("down", msg, "exceptional future");
l.refresh("a"); checkEq("a1", l.get("a").join(), "old one stays if refreshing fails");
broken[0] = false; checkEq("b2", l.get("b").join(), "new attempt");
n[0] = 0; checkEq("r1", l.get("r").join(), "r"); l.refresh("r"); checkEq("r1", holder.during, "old value during the refresh"); checkEq("r2", l.get("r").join(), "new value afterwards");
l.refresh("new"); checkEq("new3", l.get("new").join(), "refresh of an unknown key loads it"); checkEq(3, n[0], "not loaded twice");`, `import java.util.concurrent.*;
import java.util.function.*;
class Loader<K, V> {
  private final Function<K, V> source;
  private final ConcurrentMap<K, CompletableFuture<V>> map = new ConcurrentHashMap<>();
  Loader(Function<K, V> source) { this.source = source; }

  CompletableFuture<V> get(K key) {
    var mine = new CompletableFuture<V>();
    var there = map.putIfAbsent(key, mine);
    if (there != null) return there;
    try { mine.complete(source.apply(key)); }
    catch (RuntimeException e) { map.remove(key, mine); mine.completeExceptionally(e); }
    return mine;
  }
  void refresh(K key) {
    try { map.put(key, CompletableFuture.completedFuture(source.apply(key))); }
    catch (RuntimeException e) { /* the old value stays */ }
  }
}`],
],
'spring-data-redis-mongo': [
  ['m', 'Which serialiser does `RedisTemplate` use by default?', ['JSON', 'JDK serialisation', 'Plain strings', 'Protobuf'], 1, 'That is why keys look strange in redis-cli; StringRedisTemplate uses strings.'],
  ['m', 'Which Redis structure fits a leaderboard?', ['Sorted set', 'List', 'String', 'Hash'], 0, 'It is always sorted by score, ZINCRBY and ZREVRANGE are enough.'],
  ['m', 'Why is `INCR` correct even with a thousand clients?', ['Each client has a lock', 'Lettuce synchronises', 'Redis executes commands one after the other', 'The counter is replicated'], 2, 'Reading and writing in Java would be two commands and thus a race.'],
  ['m', 'What is dangerous about `KEYS *` in production?', ['It deletes keys', 'It needs admin rights', 'It returns only 100 keys', 'It blocks all other commands while it searches'], 3, 'SCAN goes through the keys in small steps.'],
  ['m', '`INCR` and then `EXPIRE` as two calls: what can go wrong?', ['The counter becomes negative', 'If the process dies in between, the key never expires', 'INCR deletes the TTL', 'Nothing'], 1, 'A Lua script executes both in one piece.'],
  ['m', 'What does `SET lock:x token NX PX 30000` do?', ['Sets the key only if it does not exist, with 30 s of lifetime', 'Overwrites the key', 'Waits 30 s for the lock', 'Creates a queue'], 0, 'NX means “not exists”, PX milliseconds.'],
  ['m', 'For what is a Redis lock not sufficient?', ['Preventing a report from being created twice', 'Saving duplicate loading into the cache', 'Guaranteeing that money is never booked twice', 'Distributing scheduled jobs'], 2, 'It can expire while the owner is still working; correctness needs a constraint or a fencing token.'],
  ['m', 'What does `maxmemory-policy noeviction` do when the memory is full?', ['It deletes the oldest keys', 'It writes to disk', 'It restarts', 'Writes fail with an error'], 3, 'For a pure cache allkeys-lru or allkeys-lfu is right.'],
  ['m', 'What are hash tags such as `cart:{42}` good for in a Redis cluster?', ['For encryption', 'Keys with the same tag lie in the same slot', 'For faster access', 'For expiry'], 1, 'Only then do commands and scripts with several keys work.'],
  ['m', 'What can be lost in a crash with AOF and `appendfsync everysec`?', ['About the last second', 'Nothing', 'Everything', 'Only the TTLs'], 0, 'Asynchronous replication may lose a little more on failover.'],
  ['m', 'What is the maximum size of a MongoDB document?', ['1 MB', '64 KB', '16 MB', 'Unlimited'], 2, 'Unlimited arrays therefore belong into their own collection.'],
  ['m', 'When do you embed data in a document?', ['Always', 'If they are used by many documents', 'If they grow without limit', 'If they belong to the whole, are read with it and stay limited'], 3, 'Such as the lines of an order.'],
  ['m', 'What does `save(order)` do with `MongoTemplate` for an existing document?', ['It changes only modified fields', 'It replaces the whole document', 'It creates a second version', 'It fails'], 1, 'There is no dirty checking; simultaneous changes can be lost.'],
  ['m', 'What is atomic in MongoDB without a transaction?', ['An operation on a single document', 'Every method of a repository', 'A whole collection', 'An aggregation with $merge'], 0, 'So cut documents to fit this.'],
  ['m', 'What is `_class` in documents written by Spring Data?', ['The primary key', 'An index', 'The name of the Java class, for polymorphic fields', 'The version'], 2, 'It can be switched off with a type mapper without a key.'],
  ['m', '`@Indexed` on a field, and no index appears in MongoDB. Why?', ['The field is private', 'Indexes need a transaction', 'MongoDB creates it at midnight', 'Automatic index creation is off by default'], 3, 'Create indexes with a migration.'],
  ['m', 'Why is `@DBRef` rarely a good idea?', ['It is deleted automatically', 'Each reference is loaded with a query of its own', 'It works only with strings', 'It locks the collection'], 1, 'This results in N+1; an id field plus a targeted query is clearer.'],
  ['m', 'Which stage should stand at the beginning of an aggregation?', ['$match', '$sort', '$group', '$lookup'], 0, 'It reduces the documents and can use an index.'],
  ['m', 'Which driver does Boot use for Redis by default, and how does it use connections?', ['Jedis with a pool of 100', 'JDBC', 'Lettuce with one connection shared by all threads', 'A new connection per command'], 2, 'Only blocking commands and transactions need their own.'],
  ['m', 'An application needs a few flexible attributes per product and otherwise joins and transactions. What fits?', ['MongoDB for everything', 'Redis hashes', 'A file', 'PostgreSQL with a jsonb column'], 3, 'One system less to operate, and jsonb can be indexed.'],
  ['o', `import org.springframework.data.redis.serializer.*;

public class Main {
  public static void main(String[] args) throws Exception {
    byte[] a = RedisSerializer.string().serialize("k"), b = RedisSerializer.java().serialize("k");
    System.out.println(a.length + " " + (b.length > a.length) + " " + (b[0] & 0xff));
  }
}`, ['1 true 107', '1 true 172', '1 false 172', '2 true 172'], 1, 'Java serialisation begins with 0xACED; so the key is a different one.', {lib: 'Spring Data Redis 4.2'}],
  ['o', `import io.lettuce.core.cluster.SlotHash;

public class Main {
  public static void main(String[] args) throws Exception {
    int a = SlotHash.getSlot("cart:{7}"), b = SlotHash.getSlot("user:{7}"), c = SlotHash.getSlot("7");
    System.out.println((a == b) + " " + (a == c) + " " + (SlotHash.getSlot("cart:7") == SlotHash.getSlot("user:7")));
  }
}`, ['true true false', 'true false false', 'false false false', 'true true true'], 0, 'If there is a tag, only the text in the braces is hashed.', {lib: 'Spring Data Redis 4.2'}],
  ['o', `import java.time.Duration;
import org.springframework.data.redis.cache.RedisCacheConfiguration;

public class Main {
  public static void main(String[] args) throws Exception {
    var c = RedisCacheConfiguration.defaultCacheConfig();
    System.out.println(c.getKeyPrefixFor("p") + " " + c.getTtlFunction().getTimeToLive("k", "v").isZero() + " " + c.getAllowCacheNullValues());
    System.out.println(c.prefixCacheNameWith("v2:").getKeyPrefixFor("p"));
  }
}`, ['p: false true\nv2:p:', 'p:: false false\nv2:p::', 'p:: true true\nv2:p::', 'p:: true true\np::v2:'], 2, 'A duration of zero means: never expires. Null values are stored by default.', {lib: 'Spring Data Redis 4.2'}],
  ['o', `import org.springframework.data.redis.serializer.*;

record S(String user, int n) { }

public class Main {
  public static void main(String[] args) throws Exception {
    var json = new JacksonJsonRedisSerializer<>(S.class);
    System.out.println(new String(json.serialize(new S("a", 1))));
    System.out.println(json.deserialize("{\\"user\\":\\"b\\",\\"n\\":2,\\"extra\\":true}".getBytes()));
  }
}`, ['S[user=a, n=1]\nS[user=b, n=2]', '{"user":"a","n":1}\nAn exception', '{"@class":"S","user":"a","n":1}\nS[user=b, n=2]', '{"user":"a","n":1}\nS[user=b, n=2]'], 3, 'Only fields are written, and Jackson 3 ignores unknown ones by default.', {lib: 'Spring Data Redis 4.2'}],
  ['o', `import org.springframework.data.mongodb.core.query.*;
import static org.springframework.data.mongodb.core.query.Criteria.where;

public class Main {
  public static void main(String[] args) throws Exception {
    System.out.println(Query.query(where("a").gt(1).lt(5).and("b").is("x")).getQueryObject().toJson());
  }
}`, ['{"a": {"$gt": 1}, "a": {"$lt": 5}, "b": "x"}', '{"a": {"$gt": 1, "$lt": 5}, "b": "x"}', '{"$and": [{"a": 1}, {"b": "x"}]}', '{"a": [1, 5], "b": "x"}'], 1, 'Operators on the same field are collected in one object.', {lib: 'Spring Data MongoDB 5.2'}],
  ['o', `import org.springframework.data.mongodb.core.query.*;
import static org.springframework.data.mongodb.core.query.Criteria.where;

public class Main {
  public static void main(String[] args) throws Exception {
    var u = new Update().set("state", "PAID").inc("version", 1).set("state", "SENT");
    System.out.println(u.getUpdateObject().toJson());
  }
}`, ['{"$set": {"state": "SENT"}, "$inc": {"version": 1}}', '{"$set": {"state": "PAID"}, "$inc": {"version": 1}, "$set": {"state": "SENT"}}', '{"state": "SENT", "version": 1}', 'An exception'], 0, 'One $set object; the last value for a field wins.', {lib: 'Spring Data MongoDB 5.2'}],
  ['o', `import org.springframework.data.mongodb.core.query.*;
import static org.springframework.data.mongodb.core.query.Criteria.where;

public class Main {
  public static void main(String[] args) throws Exception {
    try { System.out.println(Query.query(where("a").is(1)).addCriteria(where("a").is(2)).getQueryObject().toJson()); }
    catch (RuntimeException e) { System.out.println(e.getClass().getSimpleName()); }
  }
}`, ['{"a": 2}', '{"a": 1}', 'InvalidMongoDbApiUsageException', '{"a": [1, 2]}'], 2, 'Two criteria for the same field are refused; combine them with andOperator.', {lib: 'Spring Data MongoDB 5.2'}],
  ['o', `import org.springframework.data.mongodb.core.aggregation.*;
import static org.springframework.data.mongodb.core.aggregation.Aggregation.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var a = newAggregation(unwind("lines"), group("lines.sku").sum("lines.qty").as("sold").count().as("orders"));
    a.toPipeline(Aggregation.DEFAULT_CONTEXT).forEach(d -> System.out.println(d.toJson()));
  }
}`, ['{"$unwind": "lines"}\n{"$group": {"sku": "lines.sku", "sold": "qty"}}', '{"$unwind": "$lines"}\n{"$group": {"_id": "lines.sku", "sold": "$lines.qty"}}', '{"$group": {"_id": "$lines.sku"}}\n{"$unwind": "$lines"}', '{"$unwind": "$lines"}\n{"$group": {"_id": "$lines.sku", "sold": {"$sum": "$lines.qty"}, "orders": {"$sum": 1}}}'], 3, 'Counting is a sum of ones, and the group key becomes _id.', {lib: 'Spring Data MongoDB 5.2'}],
  ['o', `import java.util.*;

public class Main {
  record Line(String sku, int qty) { }
  public static void main(String[] args) {
    var order = List.of(new Line("pen", 1), new Line("ink", 5));
    boolean dots = order.stream().anyMatch(l -> l.sku().equals("pen")) && order.stream().anyMatch(l -> l.qty() >= 2);
    boolean elem = order.stream().anyMatch(l -> l.sku().equals("pen") && l.qty() >= 2);
    System.out.println(dots + " " + elem);
  }
}`, ['true true', 'true false', 'false false', 'false true'], 1, 'lines.sku and lines.qty may be fulfilled by different elements; elemMatch requires the same one.'],
  ['o', `import java.util.*;

public class Main {
  public static void main(String[] args) {
    int limit = 3;
    var windows = new TreeMap<Long, Integer>();
    int ok = 0;
    for (long t : new long[] { 58, 59, 59, 59, 60, 61, 61, 61 })
      if (windows.merge(t / 60, 1, Integer::sum) <= limit) ok++;
    System.out.println(ok + " " + windows);
  }
}`, ['6 {0=4, 1=4}', '3 {0=8}', '8 {0=4, 1=4}', '6 {0=3, 1=3}'], 0, 'Six requests within three seconds in spite of a limit of three per minute: the weakness of fixed windows.'],
  ['o', `import java.util.*;

public class Main {
  static final Map<String, String> REDIS = new HashMap<>();
  static boolean release(String key, String token) { return REDIS.remove(key, token); }
  public static void main(String[] args) {
    REDIS.putIfAbsent("lock", "A");
    REDIS.remove("lock");                       // expired
    REDIS.putIfAbsent("lock", "B");
    System.out.print(release("lock", "A") + " ");
    System.out.print(REDIS + " ");
    System.out.println(release("lock", "B"));
  }
}`, ['true {} false', 'false {lock=A} true', 'false {lock=B} true', 'false {} false'], 2, 'remove(key, value) compares and deletes in one step, like the Lua script.'],
  ['o', `import java.util.*;

public class Main {
  public static void main(String[] args) {
    var score = new HashMap<String, Integer>(Map.of("asha", 50, "ben", 70));
    score.merge("asha", 30, Integer::sum);
    score.merge("chen", 80, Integer::sum);
    System.out.println(score.entrySet().stream()
        .sorted(Map.Entry.<String, Integer>comparingByValue().reversed().thenComparing(Map.Entry.comparingByKey()))
        .limit(2).map(Map.Entry::getKey).toList());
  }
}`, ['[chen, asha]', '[ben, asha]', '[asha, ben]', '[asha, chen]'], 3, 'Both have 80; here the name decides. A sorted set also orders equal scores by member.'],
  ['t', 'What do you use Redis for in a Spring application, and what not?', 'For shared, short-lived state with many accesses: cache for several instances, HTTP sessions with Spring Session, one-time codes with expiry, rate limits with INCR, rankings with sorted sets, a list of revoked tokens, simple coordination of jobs. The strengths are the atomic commands on structures, the lifetime per key, and answers in well under a millisecond.\nI do not use it as the only place for data that must not be lost: persistence with AOF can lose about a second, asynchronous replication something on failover, and the entire data set must fit into memory. Nor for queries on contents or relations between data. For messages with several consumers and replay Kafka or RabbitMQ fit better, although streams suffice for small cases. And I separate cache and permanent data into different instances, because the settings for eviction and persistence contradict each other. Each key has a naming scheme, a lifetime and an owner.'],
  ['t', 'How do you implement a distributed lock with Redis, and what are its limits?', 'I acquire it with SET lock:name token NX PX 30000. The token is a random value per owner, NX ensures that only one gets it, and the expiry frees it if the owner dies. To release I use a Lua script that deletes only if the stored value is my token. In Spring, setIfAbsent with a duration and RedisScript do that; Redisson additionally renews the lifetime while the work is running, and ShedLock covers scheduled jobs.\nThe limit is principal: if the owner is paused, by garbage collection or a network problem, the lock may expire, and a second one works at the same time. On a failover of Redis the lock may also be lost because of asynchronous replication. That is why it serves to avoid duplicate work and not to guarantee correctness. For that the protected resource must check itself: a unique constraint, a version, or an increasing fencing token that the database compares. If I have a relational database anyway, a row lock or an advisory lock there is often simpler.'],
  ['t', 'Which problems does serialisation cause with Redis, and how do you choose the format?', 'RedisTemplate uses JDK serialisation by default. Keys and values then begin with binary data, other applications and redis-cli cannot use them, a change of the class can make old entries unreadable, and deserialising foreign data is a security risk. So I take StringRedisTemplate or set the serialisers: keys as strings, values as JSON with a fixed target type per cache or template.\nThe generic JSON serialiser stores the class name in order to restore any type; this couples the data to packages, and the permitted types must be restricted. For changes I follow the rules of schema evolution: only add fields, tolerate unknown ones, never change meaning. In a rolling deployment old and new versions read the same keys, so for an incompatible change I put a new version into the prefix. For very large amounts binary formats or compression pay off, but readability during troubleshooting is worth a lot. A test per type writes and reads once through the real serialiser.'],
  ['t', 'Embed or reference in MongoDB: explain with examples.', 'I start from the questions the application asks. If a part is always read with the whole, belongs only to it and stays limited in number, I embed it: lines and delivery address of an order. A single access then brings everything, and a change is atomic, since MongoDB guarantees atomicity per document. If a part has a life of its own, is shared by many, or grows without limit, I reference it by id: the customer, or the comments of a post in their own collection with an index on postId and date.\nMixed forms are normal. The order line contains the product id, but also name and price at the time of purchase, because the invoice must not change. A post may contain the three newest comments as a copy, with all in their own collection. For copies I must know who updates them. Large growing arrays are the classic mistake: they make every read and write more expensive and end at the limit of 16 MB. @DBRef I avoid because of the additional queries.'],
  ['t', 'How do you avoid lost updates in MongoDB?', 'The danger lies in reading a document, changing it in Java and writing it back with save, because save replaces the entire document. If two do that at the same time, the later one overwrites the earlier one. The best way is targeted update operators: $set, $inc, $push, $pull change only the fields named, and MongoDB executes them atomically for the document. Business rules go into the filter: update where id = x and state = OPEN, and the number of modified documents says whether it worked; findAndModify returns the document at the same time.\nIf the change depends on complicated logic in Java, I use @Version. Spring Data then adds the version to the filter of the save and throws an OptimisticLockingFailureException if nobody was hit; the operation is repeated with freshly read data. For rules across several documents there are transactions on a replica set. But they cost more and are limited in time, so before that I ask whether the documents should be cut differently.'],
  ['t', 'What does “schemaless” really mean with MongoDB, and how do you deal with it?', 'The database does not force any structure on the documents of a collection. The application still expects one, so the schema has moved from the database to the code. After two years a collection contains documents of all versions: fields are missing, have a different type or an old name. A Java class only shows the newest form, and an old document appears as a null value in the wrong place.\nI deal with it as follows: new fields are optional or have a default in the mapping; for greater changes the document gets a schemaVersion, and a converter brings old forms up to the present state when reading. A migration tool such as Mongock changes data step by step and creates indexes. In addition MongoDB can validate documents with a JSON schema, which I switch on for important collections, so that errors are noticed when writing. Tests contain examples of old documents. The freedom helps with varying attributes; it does not replace thinking about the model.'],
  ['t', 'How do you find and repair slow queries in MongoDB?', 'The profiler or the slow query log shows operations above a threshold, in the application the metrics of the driver and traces show duration and number. With explain("executionStats") I look at whether an index was used (IXSCAN) or the whole collection was read (COLLSCAN), and compare examined with returned documents; if 100,000 are examined for 20, an index is missing or it does not fit.\nFor compound indexes the rule ESR helps: first fields with equality, then those for sorting, then ranges. The query should load only necessary fields by a projection, sometimes the index alone is enough. Paging by skip becomes slow with large numbers, so I page by the last sort value. In aggregations $match and $sort belong to the beginning. In Spring I watch for N+1 through @DBRef or loops with findById, and replace them by an in query. Indexes I create through migrations and in moderation, since each one slows down writing and needs memory; unused ones are shown by $indexStats.'],
  ['t', 'PostgreSQL, Redis or MongoDB: how do you decide in a new project?', 'I begin with PostgreSQL. It gives transactions over any number of tables, constraints that protect the data against errors in the code, joins for questions I do not know yet, and with jsonb and GIN indexes flexible attributes as well. One system means one backup, one monitoring, one kind of knowledge in the team.\nRedis is added when several instances need common, short-lived state or measured load demands a shared cache. MongoDB I choose when the data are naturally documents that are read and written as a whole, their form varies strongly, relations play a minor role, or horizontal distribution is foreseeable: content management, product catalogues with very different attributes, event data. I do not choose it because “the schema is inconvenient”; the inconvenience returns in the code. With each further system I calculate the operation, consistency between the stores, and the failure behaviour. The decision I write down with the access patterns and quantities, so that one can check later whether the assumptions were right.'],
  ['t', 'How do you test code with Redis and MongoDB?', 'With the real servers in containers. Testcontainers starts Redis and MongoDB in seconds, @ServiceConnection connects them with Boot, and slices such as @DataRedisTest and @DataMongoTest load only the necessary part of the application. Replacements in memory behave differently with expiry, Lua, aggregations and indexes, so they give false security. MongoDB as a single-node replica set also allows testing transactions.\nI check what often goes wrong: that keys look as planned and have a lifetime, that serialised values can be read again, also those of an old version, that a script behaves correctly with parallel calls, and that required indexes exist. Expiry I test with short lifetimes and Awaitility or by reading the TTL, not with long sleeps. For the failure case I stop the container or use Toxiproxy and check that a cache failure does not lead to a 500. Logic that does not need the store, such as key construction or converters, I test without a container, as the programs of this lesson show.'],
  ['t', 'A Redis failure must not bring your application down. What do you do?', 'First I classify each use. For a cache a failure is a miss: a CacheErrorHandler logs and lets the method run. For rate limits I normally let requests through and monitor that; for a login I tend to refuse or use a local limit as a replacement. For sessions there is no replacement, so Redis must be highly available there, with Sentinel or a cluster, or I use tokens that need no central state.\nTechnically short timeouts are decisive: the default of 60 seconds means that all threads hang when Redis is slow. I set command timeouts of, say, 200 ms, and a circuit breaker so that not every request waits for the timeout. Then the consequence for the database: if the cache is gone, the full load arrives there. A limit on simultaneous queries and a small local cache with a lifetime of a few seconds absorb the greatest part. Finally I test it: switch Redis off in the load test and see whether the application keeps answering, and whether it recovers by itself.'],
  ['c', 'A sorted set', 'Write class `ZSet` with `double incr(String member, double by)` (returns the new score), `List<String> top(int n)` (highest score first; ties in **descending** order of the name, as with ZREVRANGE), `int rank(String member)` (0 = best, `-1` if unknown), `boolean remove(String member)` and `List<String> range(double min, double max)` (ascending by score, then name, both limits inclusive). `top` and `range` must not go through all members: use a sorted structure.', `import java.util.*;
class ZSet {
  private final Map<String, Double> scores = new HashMap<>();
  double incr(String m, double by) { return scores.merge(m, by, Double::sum); }
  List<String> top(int n) { return scores.keySet().stream().limit(n).toList(); }
  int rank(String m) { return 0; }
  boolean remove(String m) { return scores.remove(m) != null; }
  List<String> range(double min, double max) { return List.of(); }
}`, `var z = new ZSet();
checkEq(50.0, z.incr("asha", 50), "new"); checkEq(80.0, z.incr("asha", 30), "added"); z.incr("ben", 80); z.incr("chen", 20); z.incr("dia", 95);
checkEq("[dia, ben, asha]", z.top(3).toString(), "ties descending by name"); checkEq("[dia, ben, asha, chen]", z.top(99).toString(), "more than there are");
checkEq("0 1 2 3 -1", z.rank("dia") + " " + z.rank("ben") + " " + z.rank("asha") + " " + z.rank("chen") + " " + z.rank("x"), "rank");
checkEq("[chen, asha, ben]", z.range(20, 80).toString(), "limits inclusive"); checkEq("[]", z.range(21, 79).toString(), "empty range");
z.incr("chen", 100); checkEq("chen", z.top(1).get(0), "moved up"); checkEq(4, z.top(99).size(), "no duplicates");
z.incr("dia", -95); checkEq("[dia]", z.range(-1, 0).toString(), "score 0");
check(z.remove("chen"), "removed"); check(!z.remove("chen"), "already gone"); checkEq("[ben, asha, dia]", z.top(9).toString(), "rest");`, `import java.util.*;
class ZSet {
  private record Item(double score, String member) { }
  private final Map<String, Double> scores = new HashMap<>();
  private final TreeSet<Item> sorted = new TreeSet<>(Comparator.comparingDouble(Item::score).thenComparing(Item::member));

  double incr(String m, double by) {
    Double old = scores.get(m);
    if (old != null) sorted.remove(new Item(old, m));
    double now = (old == null ? 0 : old) + by;
    scores.put(m, now);
    sorted.add(new Item(now, m));
    return now;
  }
  List<String> top(int n) { return sorted.descendingSet().stream().limit(n).map(Item::member).toList(); }
  int rank(String m) {
    Double s = scores.get(m);
    return s == null ? -1 : sorted.tailSet(new Item(s, m), false).size();
  }
  boolean remove(String m) {
    Double s = scores.remove(m);
    return s != null && sorted.remove(new Item(s, m));
  }
  List<String> range(double min, double max) {
    var out = new ArrayList<String>();
    for (Item i : sorted.tailSet(new Item(min, ""), true)) { if (i.score() > max) break; out.add(i.member()); }
    return out;
  }
}`],
  ['c', 'A token bucket', 'Write class `Bucket` with `Bucket(int capacity, double perSecond, LongSupplier clockMs)` and `boolean allow(String key, int cost)`, plus `long retryAfterMs(String key, int cost)`. Each key has its own bucket, full at the beginning. Tokens are refilled continuously (also fractions), at most up to `capacity`. If there are enough, `allow` takes `cost`, otherwise nothing. `retryAfterMs`: 0 if possible at once, otherwise the milliseconds rounded up until enough are there; `-1` if `cost > capacity`. It takes nothing.', `import java.util.*;
import java.util.function.*;
class Bucket {
  private final Map<String, Integer> tokens = new HashMap<>(); private final int capacity;
  Bucket(int capacity, double perSecond, LongSupplier clockMs) { this.capacity = capacity; }
  boolean allow(String key, int cost) { int t = tokens.getOrDefault(key, capacity) - cost; tokens.put(key, t); return t >= 0; }
  long retryAfterMs(String key, int cost) { return 0; }
}`, `long[] now = {0};
var b = new Bucket(3, 2, () -> now[0]);
checkEq("true true true false", b.allow("a", 1) + " " + b.allow("a", 1) + " " + b.allow("a", 1) + " " + b.allow("a", 1), "burst up to the capacity");
check(b.allow("b", 3), "own bucket per key");
checkEq(500L, b.retryAfterMs("a", 1), "half a second per token"); now[0] = 499; check(!b.allow("a", 1), "not yet"); checkEq(1L, b.retryAfterMs("a", 1), "rounded up");
now[0] = 500; check(b.allow("a", 1), "refilled"); check(!b.allow("a", 1), "only one");
now[0] = 1250; check(b.allow("a", 1), "1.5 tokens"); now[0] = 1500; check(b.allow("a", 1), "fractions are kept");
now[0] = 100000; checkEq(0L, b.retryAfterMs("a", 3), "full"); check(!b.allow("a", 4), "more than the capacity"); checkEq(-1L, b.retryAfterMs("a", 4), "never possible");
check(b.allow("a", 3), "not more than the capacity saved"); check(!b.allow("a", 1), "empty again");`, `import java.util.*;
import java.util.function.*;
class Bucket {
  private static class State { double tokens; long at; }
  private final Map<String, State> buckets = new HashMap<>();
  private final int capacity; private final double perMs; private final LongSupplier clock;
  Bucket(int capacity, double perSecond, LongSupplier clockMs) { this.capacity = capacity; this.perMs = perSecond / 1000; this.clock = clockMs; }

  private State refill(String key) {
    long now = clock.getAsLong();
    State s = buckets.computeIfAbsent(key, k -> { State n = new State(); n.tokens = capacity; n.at = now; return n; });
    s.tokens = Math.min(capacity, s.tokens + (now - s.at) * perMs);
    s.at = now;
    return s;
  }
  synchronized boolean allow(String key, int cost) {
    State s = refill(key);
    if (s.tokens + 1e-9 < cost) return false;
    s.tokens -= cost;
    return true;
  }
  synchronized long retryAfterMs(String key, int cost) {
    if (cost > capacity) return -1;
    double missing = cost - refill(key).tokens;
    return missing <= 1e-9 ? 0 : (long) Math.ceil(missing / perMs - 1e-6);
  }
}`],
  ['c', 'Document updates', 'Write class `Docs` with `static int update(Map<String, Object> doc, Map<String, Object> filter, Map<String, Map<String, Object>> ops)`. Documents are nested `Map`s and `List`s. The filter compares values by path (`address.city`); `null` fits a missing field. If it does not fit: return 0, nothing changed. Otherwise execute `$set` (creates missing levels), `$inc` (int, missing = 0), `$push` (list, missing = new) and `$unset`, and return 1. If one operation is impossible (`$inc` on a text, `$push` on something that is not a list, a path through a non-map): `IllegalArgumentException`, and the document is **unchanged** (atomic).', `import java.util.*;
class Docs {
  static int update(Map<String, Object> doc, Map<String, Object> filter, Map<String, Map<String, Object>> ops) {
    for (var f : filter.entrySet()) if (!Objects.equals(doc.get(f.getKey()), f.getValue())) return 0;
    doc.putAll(ops.getOrDefault("$set", Map.of()));
    return 1;
  }
}`, `Supplier<Map<String, Object>> fresh = () -> { var d = new TreeMap<String, Object>(); d.put("st", "OPEN"); d.put("n", 1); d.put("address", new TreeMap<>(Map.of("city", "Pune"))); d.put("lines", new ArrayList<>(List.of("pen"))); return d; };
var d = fresh.get();
checkEq(1, Docs.update(d, Map.of("st", "OPEN", "address.city", "Pune"), Map.of("$set", Map.of("st", "PAID", "address.zip", "411"), "$inc", Map.of("n", 2, "stats.views", 1), "$push", Map.of("lines", "ink", "tags", "x"), "$unset", Map.of("address.city", ""))), "matched");
checkEq("{address={zip=411}, lines=[pen, ink], n=3, st=PAID, stats={views=1}, tags=[x]}", d.toString(), "all operators");
checkEq(0, Docs.update(d, Map.of("st", "OPEN"), Map.of("$set", Map.of("st", "X"))), "no longer OPEN"); checkEq("PAID", d.get("st"), "unchanged");
var missing = new HashMap<String, Object>(); missing.put("coupon", null);
checkEq(1, Docs.update(d, missing, Map.of("$set", Map.of("coupon", "Y"))), "null fits a missing field"); checkEq(0, Docs.update(d, missing, Map.of()), "now it is there");
for (var ops : List.<Map<String, Map<String, Object>>>of(Map.of("$set", Map.of("st", "Z"), "$inc", Map.of("address.city", 1)), Map.of("$set", Map.of("address.zip", "9"), "$push", Map.of("n", 1)), Map.of("$inc", Map.of("n", 5), "$set", Map.of("st.x", 1)))) {
  var e = fresh.get(); boolean threw = false;
  try { Docs.update(e, Map.of(), ops); } catch (IllegalArgumentException x) { threw = true; }
  check(threw, "impossible: " + ops.keySet().size()); checkEq(fresh.get().toString(), e.toString(), "atomic");
}`, `import java.util.*;
class Docs {
  static int update(Map<String, Object> doc, Map<String, Object> filter, Map<String, Map<String, Object>> ops) {
    for (var f : filter.entrySet()) if (!Objects.equals(read(doc, f.getKey()), f.getValue())) return 0;
    Map<String, Object> copy = copyMap(doc);                 // work on a copy: all or nothing
    ops.getOrDefault("$set", Map.of()).forEach((p, v) -> parent(copy, p).put(last(p), v));
    ops.getOrDefault("$inc", Map.of()).forEach((p, v) -> {
      Object old = parent(copy, p).getOrDefault(last(p), 0);
      if (!(old instanceof Integer n)) throw new IllegalArgumentException("$inc on " + p);
      parent(copy, p).put(last(p), n + (Integer) v);
    });
    ops.getOrDefault("$push", Map.of()).forEach((p, v) -> {
      Object old = parent(copy, p).computeIfAbsent(last(p), k -> new ArrayList<>());
      if (!(old instanceof List<?> l)) throw new IllegalArgumentException("$push on " + p);
      @SuppressWarnings("unchecked") List<Object> list = (List<Object>) l;
      list.add(v);
    });
    ops.getOrDefault("$unset", Map.of()).forEach((p, v) -> parent(copy, p).remove(last(p)));
    doc.clear();
    doc.putAll(copy);
    return 1;
  }
  private static String last(String path) { return path.substring(path.lastIndexOf('.') + 1); }
  private static Object read(Object at, String path) {
    for (String s : path.split("\\\\.")) at = at instanceof Map<?, ?> m ? m.get(s) : null;
    return at;
  }
  @SuppressWarnings("unchecked")
  private static Map<String, Object> parent(Map<String, Object> doc, String path) {
    String[] parts = path.split("\\\\.");
    for (int i = 0; i < parts.length - 1; i++) {
      Object next = doc.computeIfAbsent(parts[i], k -> new TreeMap<String, Object>());
      if (!(next instanceof Map<?, ?>)) throw new IllegalArgumentException("no document at " + parts[i]);
      doc = (Map<String, Object>) next;
    }
    return doc;
  }
  private static Map<String, Object> copyMap(Map<?, ?> m) {
    var out = new TreeMap<String, Object>();
    m.forEach((k, v) -> out.put((String) k, v instanceof Map<?, ?> x ? copyMap(x) : v instanceof List<?> l ? new ArrayList<>(l) : v));
    return out;
  }
}`],
],
};
