import { lesson } from '../mk.js';

export default {
'spring-data-repositories': lesson({
  min: 22,
  learn: ['Explain who implements a repository interface', 'Choose between Repository, CrudRepository, ListCrudRepository and JpaRepository', 'Predict which SQL save() sends', 'Page and sort without loading everything', 'Add your own methods with a fragment', 'Decide when a repository is the wrong tool'],
  met: ['Call', 'What happens', 'SQL'],
  boxes: [['svc', 'Service', 'gear', 'knows only the interface'], ['repo', 'Repository proxy', 'layers', 'created at start-up'], ['em', 'EntityManager', 'chip', 'persistence context'], ['db', 'Database', 'db', 'tables']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'REPOSITORY', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'An interface without an implementation answers',
      p: ['You write one line: `interface Products extends JpaRepository<Product, Long> { }`. There is no class that implements it, neither in your project nor generated on disk. Yet `products.findById(1L)` returns a product, `save` stores one, and `findAll(PageRequest.of(0, 20))` builds a page with a total count.',
        'Before Spring Data every project had a `ProductDao`, a `CustomerDao` and twenty more classes with the same five methods. They differed only in the type. This lesson shows who does the work now, which SQL a harmless `save` causes, and where the convenience ends. The basics of JPA itself are in the SQL course and in the modules on Hibernate.'],
      c: ['key', 'You declare what you need; the implementation is created when the application starts.'], on: ['svc', 'repo'], f: [['svc', 'repo', 'good', 'findById(1L)']], o: { mem: { c: ['interface Products', 'implementation = ?'], hl: [1] } }, note: 'interface Products extends JpaRepository<Product, Long> { }', m: ['findById(1L)', '?', '?'], hub: [['sql', 'spring-data-jpa']] },
    { tag: 'THEORY', n: 'The proxy', h: 'One JDK proxy in front of one shared class',
      p: ['At start-up `@EnableJpaRepositories` (in Boot: auto-configuration) searches for interfaces that extend `Repository`. For each one a `JpaRepositoryFactoryBean` creates a **JDK proxy** and registers it as a bean. Behind the proxy stands an object of the class `SimpleJpaRepository`, which implements all the CRUD methods with an `EntityManager`. The program prints exactly that: `JDK proxy: true, target: SimpleJpaRepository`.',
        'When you call a method, the proxy decides: is there a query for it (a method such as `findByName`)? Is it part of a fragment you wrote yourself? Otherwise it goes to `SimpleJpaRepository`. The third program builds this mechanism in forty lines. Because queries are prepared at start-up, a typing error in a method name prevents the start instead of failing at night.'],
      c: ['key', 'Proxy → query method, own fragment, or SimpleJpaRepository.'], on: ['repo', 'em'], f: [['repo', 'em', 'good', 'em.find(…)']], o: { mem: { c: ['1. query method?', '2. fragment?', '3. SimpleJpaRepository'], hl: [2] } }, note: 'Proxy.isProxyClass(repo.getClass()) == true', m: ['any method', 'proxy decides', 'depends'] },
    { tag: 'CONCEPT', n: 'The hierarchy', h: 'Repository, CrudRepository, JpaRepository',
      p: ['`Repository<T, ID>` is an empty marker. `CrudRepository` adds `save`, `findById`, `findAll`, `count`, `delete`, `existsById` and returns `Iterable` for several results. `ListCrudRepository` is the same with `List`. `PagingAndSortingRepository` adds `findAll(Pageable)` and `findAll(Sort)`; since Spring Data 3 it no longer extends `CrudRepository`, so you must name both.',
        '`JpaRepository` combines the list variants and adds things that exist only in JPA: `flush`, `saveAndFlush`, `getReferenceById`, `deleteAllInBatch`, query by example. The favourite interview question is “CrudRepository or JpaRepository?”. The honest answer: `JpaRepository` is comfortable, but it exposes JPA details and about thirty methods to every caller. The smaller interface says more about your intention.'],
      c: ['key', 'CrudRepository: CRUD for any store. JpaRepository: lists, paging and JPA extras.'], on: ['repo'], o: { mem: { c: ['Repository', 'CrudRepository', 'ListCrudRepository', 'PagingAndSorting…', 'JpaRepository'], hl: [4] } }, note: 'JpaRepository extends ListCrudRepository, ListPagingAndSortingRepository, QueryByExampleExecutor', m: ['which one?', 'more methods', 'same SQL'],
      table: [['Interface', 'Adds'], ['Repository', 'nothing, marker'], ['CrudRepository', 'save, findById, count, delete … (Iterable)'], ['ListCrudRepository', 'the same with List'], ['PagingAndSortingRepository', 'findAll(Pageable), findAll(Sort)'], ['JpaRepository', 'flush, getReferenceById, deleteAllInBatch …']] },
    { tag: 'THEORY', n: 'What save does', h: 'persist or merge: isNew decides',
      p: ['`save` has only one question: is the entity **new**? If yes, it calls `em.persist(entity)`, an `INSERT`. If not, `em.merge(entity)`: Hibernate loads the row, copies all fields of your object onto the loaded one and sends an `UPDATE` if something differs. That is why the program shows a `select` before the update.',
        'New means by default: a `@Version` field of a wrapper type is `null`, or without a version the id is `null` (or 0 for a primitive). `merge` returns **another object** than the one you passed in; the program prints `same object: false`. Whoever continues to change the old one changes nothing in the database. So always use the return value: `product = repo.save(product)`.'],
      c: ['warn', 'After save, work with the return value. The object you passed in may be a detached copy.'], on: ['repo', 'em', 'db'], f: [['repo', 'em', 'good', 'persist / merge'], ['em', 'db', 'good', 'INSERT / UPDATE']], o: { mem: { c: ['id == null → persist → INSERT', 'id != null → merge → SELECT + UPDATE'], hl: [1] } }, note: 'Product merged = repo.save(pen);   // merged != pen', m: ['save(detached)', 'merge', 'select, update'] },
    { tag: 'PROBLEM', n: 'Assigned keys', h: 'An unnecessary SELECT before each INSERT',
      p: ['A `Country` with the key `"IN"` gets its id from you, not from the database. For Spring Data it therefore never looks new. `save(new Country("IN", "India"))` calls `merge`, and that first asks: `select … where code=?`. With 100,000 imported rows these are 100,000 superfluous queries. The same happens with UUIDs that you assign in the constructor.',
        'Worse than slow: if a row with this key already exists, it is silently **overwritten** instead of reporting a duplicate. Two remedies: a `@Version` field of the type `Long` (then `null` means new), or `implements Persistable<ID>` with your own `isNew()`. The second program shows the difference: with `Persistable` only the `insert` appears, and a duplicate becomes a `DataIntegrityViolationException`.'],
      c: ['warn', 'Own ids without @Version or Persistable: SELECT first, and existing rows are overwritten.'], bad: ['em'], on: ['db'], f: [['em', 'db', 'bad', 'SELECT … nothing'], ['em', 'db', 'good', 'INSERT']], o: { mem: { c: ['id "IN" set → not new', 'merge', 'SELECT', 'INSERT'], hl: [2] } }, note: 'class Currency implements Persistable<String> { public boolean isNew() { return fresh; } }', m: ['save(Country)', 'merge', '2 statements'] },
    { tag: 'CONCEPT', n: 'Without save', h: 'In a transaction changes are written by themselves',
      p: ['Inside a transaction a loaded entity is **managed**. Hibernate keeps a snapshot of its state and compares it at the end (dirty checking). If a field has changed, an `UPDATE` follows. The program changes `cents` in a `TransactionTemplate` without calling `save`, and the update appears in the log all the same.',
        'So `repo.save(order)` at the end of a transactional method with a loaded entity does nothing useful. It does no harm either, and many teams keep it as a readable signal. What matters is knowing the reverse case: a setter call in a transactional method **is** a write operation, even if you only wanted to prepare a value for display. More about this in the lesson on transaction pitfalls.'],
      c: ['key', 'Loaded + changed + commit = UPDATE. save() is needed for new and for detached objects.'], on: ['em', 'db'], f: [['em', 'db', 'good', 'UPDATE at commit']], o: { mem: { c: ['snapshot: 150', 'now: 175', '≠ → UPDATE'], hl: [2] } }, note: 'tx.executeWithoutResult(s -> repo.findById(1L).orElseThrow().cents = 175);', m: ['setter', 'dirty checking', 'update'] },
    { tag: 'CODE', n: 'Paging', h: 'Page, Slice and the price of the total',
      p: ['`findAll(PageRequest.of(0, 2, Sort.by("cents").descending()))` returns a `Page`: content, number, size and total. The total needs a second statement: `select count(…)`. Spring Data leaves it out when it is not necessary, for example if the first page is not full. With millions of rows and filters this count often costs more than the page itself.',
        'If you declare a query method with the return type `Slice`, one additional row is loaded instead of counting, and `hasNext()` knows whether it goes on. For endless lists `Window` with a `ScrollPosition.keyset()` jumps to the place through the index instead of skipping rows. Page numbers start at **0**, and sorting should end with a unique column so that no row appears twice.'],
      c: ['tip', 'Page = 2 queries. Slice = 1 query with one row more. Window with keyset = constant speed.'], on: ['repo', 'db'], f: [['repo', 'db', 'good', 'page'], ['repo', 'db', 'bad', 'count']], o: { mem: { c: ['content: 2 rows', 'count: 3', 'totalPages: 2'], hl: [1] } }, note: 'Slice<Product> findByCentsGreaterThan(int min, Pageable page);', m: ['findAll(page 0)', 'Page', '2 statements'],
      table: [['Return type', 'Knows', 'Extra cost'], ['Page<T>', 'total, number of pages', 'count query'], ['Slice<T>', 'is there a next one', '1 row more'], ['Window<T>', 'position for the next one', 'index on the sort columns'], ['List<T>', 'only this page', 'none']] },
    { tag: 'CONCEPT', n: 'Optional and null', h: 'What comes back if nothing is there',
      p: ['`findById` returns an `Optional`. For your own query methods you choose: `Optional<Product>`, `Product` (then `null`) or `List<Product>` (then empty, never `null`). If a method for a **single** result finds two rows, an `IncorrectResultSizeDataAccessException` follows, no matter whether you declared `Optional` or not.',
        'Two more surprises. `deleteById(9L)` with an unknown id does nothing and reports nothing, as the log shows; it used to throw an exception before Spring Data 3. And `getReferenceById(99L)` returns an object without asking the database: a lazy proxy that throws `EntityNotFoundException` only at the first getter call. It is right for setting a foreign key without a query, and wrong for everything else.'],
      c: ['tip', 'Single result: Optional + orElseThrow with your own exception. Many: List.'], on: ['repo'], bad: ['db'], o: { mem: { c: ['findById → Optional', 'two rows → exception', 'deleteById(unknown) → nothing', 'getReferenceById → proxy'], hl: [1] } }, note: 'repo.findById(id).orElseThrow(() -> new ProductNotFound(id))', m: ['findById(9)', 'Optional.empty', '1 select'] },
    { tag: 'SOLUTION', n: 'Own methods', h: 'A fragment for what no name can express',
      p: ['Sometimes you need JDBC, a stored procedure or a dynamic query. Write an interface with your method, for example `CountrySearch`, and a class with the **same name plus `Impl`**. Then extend your repository with this interface too: `interface Countries extends CrudRepository<Country, String>, CountrySearch`. The class is found by its name, gets its dependencies injected, and callers see one single repository.',
        'The second program does this with `JdbcClient` and a record as the result. Fragments can be used by several repositories. The most common mistake is the suffix: `CountrySearchCustom` is not found, and Spring Data then tries to read the method name as a query and fails with “No property … found”. Changing the base class for all repositories is possible with `repositoryBaseClass`, but rarely necessary.'],
      c: ['key', 'Interface X + class XImpl + extends X. Nothing else to configure.'], on: ['repo', 'db'], f: [['repo', 'db', 'good', 'JdbcClient']], o: { mem: { c: ['CountrySearch', 'CountrySearchImpl', 'Countries extends … , CountrySearch'], hl: [1] } }, note: 'class CountrySearchImpl implements CountrySearch { … }', m: ['startingWith("Ind")', 'fragment', 'own SQL'] },
    { tag: 'TRADE-OFF', n: 'Expose less', h: 'A repository that cannot delete',
      p: ['Every repository that extends `JpaRepository` has `deleteAll()`. For a table with invoices this is an accident waiting to happen. Extend only `Repository<Invoice, Long>` and declare exactly the methods you allow; if their signature corresponds to one in `CrudRepository`, the shared class implements them. The view in the second program has two methods: `count` and `findById`.',
        'If you need the same selection several times, write a base interface and mark it with `@NoRepositoryBean`; without the annotation Spring would try to create a bean for it and fail at the unknown entity type. In domain-driven design this goes further: one repository per **aggregate**, not per table. `OrderLine` gets none, as it is only reached through its `Order`.'],
      c: ['tip', 'The smallest interface that is sufficient is the best documentation.'], on: ['svc', 'repo'], o: { mem: { c: ['findById', 'count', 'deleteAll ✗', 'save ✗'], hl: [0, 1] } }, note: '@NoRepositoryBean interface ReadOnly<T, ID> extends Repository<T, ID> { … }', m: ['view.count()', 'allowed', 'select count'] },
    { tag: 'CASE', n: 'Transactions', h: 'Each repository call is its own transaction',
      p: ['`SimpleJpaRepository` carries `@Transactional(readOnly = true)`, and the changing methods a normal `@Transactional`. So `save` works without your doing anything. The trap: two calls of `save` in a method **without** its own transaction are two transactions. If the second fails, the first remains stored. An order without lines comes into being that way.',
        'Therefore the transaction belongs to the **service method** that describes the business process; the repository calls join in. The second effect: without a surrounding transaction the entity is detached after each call, changes are not tracked, and lazy collections fail. Methods that you declare yourself with `@Modifying` or `deleteBy…` have no writing transaction of their own; without one they throw an `InvalidDataAccessApiUsageException`.'],
      c: ['warn', 'Two saves without @Transactional on the service = two independent commits.'], bad: ['svc'], on: ['db'], f: [['svc', 'repo', 'good', 'save(order)'], ['svc', 'repo', 'bad', 'save(lines) ✗']], o: { mem: { c: ['tx 1: order ✓ committed', 'tx 2: lines ✗'], hl: [1] } }, note: '@Transactional public void place(Cart c) { orders.save(…); lines.saveAll(…); }', m: ['place(cart)', '2 transactions', 'half an order'] },
    { tag: 'TRADE-OFF', n: 'Many rows', h: 'saveAll is a loop',
      p: ['`saveAll(list)` calls `save` for each element, in **one** transaction. The SQL statements are sent one by one unless you set `hibernate.jdbc.batch_size`. And with `GenerationType.IDENTITY` even that does not help: Hibernate needs the generated key immediately, so it cannot collect inserts. With a sequence and `allocationSize = 50` batches work.',
        'For an import of a million rows the repository is the wrong tool, since the persistence context keeps every entity. Take `JdbcTemplate.batchUpdate` or `COPY` of the database. For “set all to closed” one `UPDATE` statement is enough, see the next lesson. `deleteAll()` also loads everything and deletes row by row, while `deleteAllInBatch()` sends a single statement, but ignores cascades and callbacks.'],
      c: ['key', 'Repositories are made for a few objects with behaviour, not for mass data.'], on: ['em'], bad: ['db'], o: { mem: { c: ['INSERT 1', 'INSERT 2', '…', 'INSERT 100000'], hl: [3] } }, note: 'spring.jpa.properties.hibernate.jdbc.batch_size=50   // needs SEQUENCE, not IDENTITY', m: ['saveAll(100000)', 'loop', '100000 inserts'] },
    { tag: 'INTERVIEW', n: 'In the interview', h: 'How does Spring Data create the implementation?',
      p: ['A good answer in four sentences: “At start-up Spring scans for interfaces that extend `Repository`. For each one a factory bean creates a JDK proxy whose target is `SimpleJpaRepository`. Declared query methods are parsed or their `@Query` is validated once, at start-up. At run time the proxy passes the call to the prepared query, a custom fragment or the base class, with exception translation and transactions around it.”',
        'Typical follow-ups: “What does `save` do with an existing id?” Merge: select, then update. “How do you avoid the select with assigned ids?” `Persistable` or `@Version`. “Which exceptions come out?” Subclasses of `DataAccessException`, translated from the JPA and SQL ones, all unchecked. “How do you test it?” With `@DataJpaTest` against the real database in a container.'],
      c: ['key', 'Proxy, SimpleJpaRepository, isNew, exception translation: these four words must occur.'], on: ['svc', 'repo', 'em', 'db'], o: { mem: { c: ['scan', 'proxy', 'SimpleJpaRepository', 'DataAccessException'], hl: [1, 2] } }, note: 'DuplicateKeyException extends DataIntegrityViolationException extends DataAccessException', m: ['interviewer', '4 sentences', 'follow-ups'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['A repository is a proxy in front of `SimpleJpaRepository`. `save` chooses between persist and merge by `isNew`; with your own ids help it with `Persistable` or `@Version`. In a transaction a loaded entity needs no `save`.',
        'Choose the smallest interface, put transactions on the service, use `Slice` if nobody needs the total, and take JDBC for mass data. If a method name cannot express it, write a fragment with the suffix `Impl`.'],
      c: ['key', 'Always ask of a repository call: which SQL does it send, and in which transaction?'], on: ['svc', 'repo', 'em', 'db'], o: { mem: { c: ['proxy', 'isNew', 'dirty checking', 'fragment Impl', 'tx on the service'], hl: [1] } }, note: 'repo.save(x)   →   INSERT?   SELECT + UPDATE?   nothing?', m: ['repo call', 'which SQL?', 'which tx?'],
      table: [['Situation', 'Rule'], ['new entity, generated id', 'save → INSERT'], ['detached entity', 'save → SELECT + UPDATE, use the result'], ['managed entity', 'no save needed'], ['assigned id', 'Persistable or @Version'], ['total not needed', 'Slice or Window'], ['100,000 rows', 'JDBC batch']] },
  ],
  code: { title: 'JAVA', name: 'Repository.java', note: 'Every SQL statement is printed. Boot replaces the whole Config class.', lib: 'Spring Data JPA 4.2 (Hibernate 7, H2)', src: `package shop;

import java.util.*;
import javax.sql.DataSource;
import jakarta.persistence.*;
import org.hibernate.resource.jdbc.spi.StatementInspector;
import org.springframework.aop.support.AopUtils;
import org.springframework.context.annotation.*;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.orm.jpa.*;
import org.springframework.orm.jpa.vendor.HibernateJpaVendorAdapter;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

@Entity
class Product {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
  String name;
  int cents;
  protected Product() { }                                            // JPA needs it
  Product(String name, int cents) { this.name = name; this.cents = cents; }
  @Override public String toString() { return id + ":" + name + ":" + cents; }
}

interface Products extends JpaRepository<Product, Long> { }          // no implementation anywhere

@Configuration
@EnableJpaRepositories
class Config {                                                       // Spring Boot does all of this for you
  @Bean DataSource dataSource() { return new DriverManagerDataSource("jdbc:h2:mem:shop;DB_CLOSE_DELAY=-1"); }
  @Bean LocalContainerEntityManagerFactoryBean entityManagerFactory(DataSource ds) {
    var f = new LocalContainerEntityManagerFactoryBean();
    f.setDataSource(ds);
    f.setPackagesToScan("shop");
    f.setJpaVendorAdapter(new HibernateJpaVendorAdapter());
    StatementInspector log = sql -> { if (Main.log) System.out.println("    SQL " + sql); return sql; };
    f.setJpaPropertyMap(Map.of("hibernate.hbm2ddl.auto", "create", "hibernate.session_factory.statement_inspector", log));
    return f;
  }
  @Bean PlatformTransactionManager transactionManager(EntityManagerFactory emf) { return new JpaTransactionManager(emf); }
}

public class Main {
  static boolean log;

  public static void main(String[] args) {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
      Products repo = ctx.getBean(Products.class);
      var tx = new TransactionTemplate(ctx.getBean(PlatformTransactionManager.class));
      System.out.println("JDK proxy: " + java.lang.reflect.Proxy.isProxyClass(repo.getClass())
          + ", target: " + AopUtils.getTargetClass(repo).getSimpleName());
      log = true;

      System.out.println("save(new)");
      Product pen = repo.save(new Product("pen", 120));
      System.out.println("  " + pen);

      System.out.println("save(detached)");
      pen.cents = 150;
      Product merged = repo.save(pen);
      System.out.println("  same object: " + (merged == pen));

      System.out.println("change inside a transaction, no save");
      tx.executeWithoutResult(s -> repo.findById(1L).orElseThrow().cents = 175);

      System.out.println("saveAll + page");
      repo.saveAll(List.of(new Product("ink", 300), new Product("pad", 90)));
      Page<Product> page = repo.findAll(PageRequest.of(0, 2, Sort.by("cents").descending()));
      System.out.println("  " + page.getContent() + " of " + page.getTotalElements());

      System.out.println("existsById / deleteById");
      System.out.println("  " + repo.existsById(9L));
      repo.deleteById(9L);                                           // unknown id: silently ignored
      repo.deleteById(1L);
      System.out.println("  left: " + repo.count());
    }
  }
}`, out: `JDK proxy: true, target: SimpleJpaRepository
save(new)
    SQL insert into Product (cents,name,id) values (?,?,default)
  1:pen:120
save(detached)
    SQL select p1_0.id,p1_0.cents,p1_0.name from Product p1_0 where p1_0.id=?
    SQL update Product set cents=?,name=? where id=?
  same object: false
change inside a transaction, no save
    SQL select p1_0.id,p1_0.cents,p1_0.name from Product p1_0 where p1_0.id=?
    SQL update Product set cents=?,name=? where id=?
saveAll + page
    SQL insert into Product (cents,name,id) values (?,?,default)
    SQL insert into Product (cents,name,id) values (?,?,default)
    SQL select p1_0.id,p1_0.cents,p1_0.name from Product p1_0 order by p1_0.cents desc offset ? rows fetch first ? rows only
    SQL select count(p1_0.id) from Product p1_0
  [2:ink:300, 1:pen:175] of 3
existsById / deleteById
    SQL select count(*) from Product p1_0 where p1_0.id=?
  false
    SQL select p1_0.id,p1_0.cents,p1_0.name from Product p1_0 where p1_0.id=?
    SQL select p1_0.id,p1_0.cents,p1_0.name from Product p1_0 where p1_0.id=?
    SQL delete from Product where id=?
    SQL select count(*) from Product p1_0
  left: 2` },
  codes: [
    { title: 'JAVA', name: 'KeysAndFragments.java', note: 'Assigned keys, a fragment with JdbcClient, and a repository with only two methods.', lib: 'Spring Data JPA 4.2 (Hibernate 7, H2)', src: `package shop;

import java.util.*;
import javax.sql.DataSource;
import jakarta.persistence.*;
import org.hibernate.resource.jdbc.spi.StatementInspector;
import org.springframework.context.annotation.*;
import org.springframework.data.domain.Persistable;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.data.repository.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.orm.jpa.*;
import org.springframework.orm.jpa.vendor.HibernateJpaVendorAdapter;
import org.springframework.transaction.PlatformTransactionManager;

@Entity
class Country {                                                      // the key comes from us, not from the database
  @Id String code;
  String name;
  protected Country() { }
  Country(String code, String name) { this.code = code; this.name = name; }
}

@Entity
class Currency implements Persistable<String> {                      // says itself whether it is new
  @Id String code;
  @Transient boolean fresh;
  protected Currency() { }
  Currency(String code) { this.code = code; fresh = true; }
  @Override public String getId() { return code; }
  @Override public boolean isNew() { return fresh; }
  @PostPersist @PostLoad void known() { fresh = false; }
}

@NoRepositoryBean
interface ReadOnly<T, ID> extends Repository<T, ID> {                // expose only what you want to allow
  Optional<T> findById(ID id);
  long count();
}

record CountryRow(String code, String name) { }

interface CountrySearch { List<CountryRow> startingWith(String prefix); }

class CountrySearchImpl implements CountrySearch {                   // found by its name: <fragment>Impl
  private final JdbcClient jdbc;
  CountrySearchImpl(DataSource ds) { jdbc = JdbcClient.create(ds); }
  @Override public List<CountryRow> startingWith(String prefix) {
    return jdbc.sql("select code, name from country where name like :p order by name").param("p", prefix + "%").query(CountryRow.class).list();
  }
}

interface Countries extends CrudRepository<Country, String>, CountrySearch { }
interface CountriesView extends ReadOnly<Country, String> { }
interface Currencies extends CrudRepository<Currency, String> { }

@Configuration
@EnableJpaRepositories
class Config {
  @Bean DataSource dataSource() { return new DriverManagerDataSource("jdbc:h2:mem:geo;DB_CLOSE_DELAY=-1"); }
  @Bean LocalContainerEntityManagerFactoryBean entityManagerFactory(DataSource ds) {
    var f = new LocalContainerEntityManagerFactoryBean();
    f.setDataSource(ds);
    f.setPackagesToScan("shop");
    f.setJpaVendorAdapter(new HibernateJpaVendorAdapter());
    StatementInspector log = sql -> { if (Main.log) System.out.println("    SQL " + sql); return sql; };
    f.setJpaPropertyMap(Map.of("hibernate.hbm2ddl.auto", "create", "hibernate.session_factory.statement_inspector", log));
    return f;
  }
  @Bean PlatformTransactionManager transactionManager(EntityManagerFactory emf) { return new JpaTransactionManager(emf); }
}

public class Main {
  static boolean log;

  public static void main(String[] args) {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
      var countries = ctx.getBean(Countries.class);
      log = true;
      System.out.println("assigned key, no hint");
      countries.save(new Country("IN", "India"));                    // merge: asks first
      System.out.println("Persistable");
      ctx.getBean(Currencies.class).save(new Currency("INR"));       // persist: inserts at once
      log = false;

      countries.saveAll(List.of(new Country("ID", "Indonesia"), new Country("FR", "France")));
      System.out.println("fragment: " + countries.startingWith("Ind"));

      var view = ctx.getBean(CountriesView.class);
      System.out.println("read-only: " + view.count() + " rows, " + view.findById("FR").orElseThrow().name);
      System.out.println("methods: " + Arrays.stream(CountriesView.class.getMethods()).map(m -> m.getName()).sorted().toList());
    }
  }
}`, out: `assigned key, no hint
    SQL select c1_0.code,c1_0.name from Country c1_0 where c1_0.code=?
    SQL insert into Country (name,code) values (?,?)
Persistable
    SQL insert into Currency (code) values (?)
fragment: [CountryRow[code=IN, name=India], CountryRow[code=ID, name=Indonesia]]
read-only: 3 rows, France
methods: [count, findById]` },
    { title: 'JAVA', name: 'RepoProxy.java', note: 'How a repository interface gets its implementation: the idea in plain Java.', src: `import java.lang.reflect.*;
import java.util.*;

record Book(Long id, String title) { }

interface CrudRepo<T, ID> { T save(T t); Optional<T> findById(ID id); long count(); }

interface Books extends CrudRepo<Book, Long> {
  List<Book> findByTitle(String title);                              // nobody implements this
}

class SimpleRepo implements CrudRepo<Book, Long> {                   // plays the role of SimpleJpaRepository
  final Map<Long, Book> rows = new TreeMap<>();
  private long next = 1;
  @Override public Book save(Book b) {
    Book stored = b.id() == null ? new Book(next++, b.title()) : b;
    rows.put(stored.id(), stored);
    return stored;
  }
  @Override public Optional<Book> findById(Long id) { return Optional.ofNullable(rows.get(id)); }
  @Override public long count() { return rows.size(); }
}

class RepoFactory {
  @SuppressWarnings("unchecked")
  static <R> R create(Class<R> type, SimpleRepo base) {
    Map<Method, String> queries = new HashMap<>();
    for (Method m : type.getDeclaredMethods()) {                     // at start-up: understand every query method
      if (!m.getName().startsWith("findBy")) throw new IllegalStateException("no property found for " + m.getName());
      queries.put(m, m.getName().substring(6).toLowerCase());
      System.out.println("start-up: " + m.getName() + " -> where " + queries.get(m) + " = ?");
    }
    return (R) Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[] { type }, (proxy, m, args) -> {
      String column = queries.get(m);
      if (column == null) return m.invoke(base, args);               // CRUD: pass on to the base class
      return base.rows.values().stream().filter(b -> b.title().equals(args[0])).toList();
    });
  }
}

interface Broken extends CrudRepo<Book, Long> { List<Book> titleLike(String t); }

public class Main {
  public static void main(String[] args) {
    Books books = RepoFactory.create(Books.class, new SimpleRepo());
    System.out.println(books.save(new Book(null, "Dune")));
    books.save(new Book(null, "Emma"));
    System.out.println(books.findById(2L).orElseThrow() + ", count " + books.count());
    System.out.println(books.findByTitle("Dune"));
    try { RepoFactory.create(Broken.class, new SimpleRepo()); }
    catch (IllegalStateException e) { System.out.println("start fails: " + e.getMessage()); }
  }
}`, out: `start-up: findByTitle -> where title = ?
Book[id=1, title=Dune]
Book[id=2, title=Emma], count 2
[Book[id=1, title=Dune]]
start fails: no property found for titleLike` },
  ],
  quiz: [
    ['What does `save` do with an entity whose generated id is already set?', ['INSERT', 'Nothing', 'merge: SELECT, then UPDATE if something changed', 'It throws an exception'], 2, 'A set id means “not new”, so SimpleJpaRepository calls em.merge.'],
    ['Which class does the work behind a JPA repository interface?', ['SimpleJpaRepository', 'A generated .java file', 'JdbcTemplate', 'The entity'], 0, 'A JDK proxy delegates to this shared class.'],
    ['Two `save` calls in a service method without `@Transactional`. The second fails. What is stored?', ['Nothing', 'Both', 'Random', 'The first one'], 3, 'Each repository call has its own transaction.'],
  ],
  cheat: ['interface X extends JpaRepository<Entity, Id>.', 'JDK proxy → SimpleJpaRepository → EntityManager.', 'save: new → persist, otherwise merge (use the return value).', 'Assigned ids: Persistable.isNew() or @Version Long.', 'Page = count query, Slice = one row more, Window = keyset.', 'Fragment: interface CountrySearch + CountrySearchImpl.', '@NoRepositoryBean for base interfaces.', 'Transactions belong on the service method.'],
}),
'query-methods': lesson({
  min: 23,
  learn: ['Read and write derived query names', 'Know when a name becomes too long', 'Write @Query in JPQL and in native SQL safely', 'Change many rows with @Modifying without stale objects', 'Load only the columns you need with projections', 'Find and repair N+1 queries'],
  met: ['Method', 'Becomes', 'Loads'],
  boxes: [['name', 'Method name', 'doc', 'findByStateAnd…'], ['query', 'Query', 'code', 'JPQL or SQL'], ['ctx', 'Persistence context', 'chip', 'managed objects'], ['res', 'Result', 'eye', 'entity or projection']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'QUERY', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Is the name of a method a query?',
      p: ['`List<Order> findByCustomerIgnoreCaseAndCentsGreaterThanOrderByCentsDesc(String customer, int min);` has no body and no annotation. Spring Data reads the **name** like a sentence and makes this out of it: `where upper(customer) = upper(?) and cents > ? order by cents desc`. The first program prints the SQL.',
        'It is a small language with its own grammar, and it has limits. At some point an explicit query is clearer; at some point the whole entity is too much for a list; and at some point a single statement should change a million rows. This lesson walks through these stages: name, `@Query`, `@Modifying`, projection. At each one you should know which SQL comes out.'],
      c: ['key', 'Name → @Query → projection → your own code: take the first stage that stays readable.'], on: ['name', 'query'], f: [['name', 'query', 'good', 'parsed at start-up']], o: { mem: { c: ['findBy', 'Customer IgnoreCase', 'And', 'Cents GreaterThan', 'OrderBy Cents Desc'], hl: [0] } }, note: 'findByCustomerIgnoreCaseAndCentsGreaterThanOrderByCentsDesc("ASHA", 100)', m: ['findBy…', 'where … order by', '2 rows'] },
    { tag: 'THEORY', n: 'The grammar', h: 'Subject, By, conditions, OrderBy',
      p: ['Before `By` stands the **subject**: `find`, `read`, `get`, `stream`, `count`, `exists`, `delete`, plus `Distinct`, `First` or `Top3`. What else stands there is ignored, so `findWithAuthorBy…` is allowed and helps to distinguish two methods. After `By` come conditions: property plus keyword, connected by `And` and `Or`. `And` binds more strongly; brackets do not exist.',
        'Parameters are assigned **by position**, not by name. The parser first tries `AddressCity` as one property, then `address.city`; with `findByAddress_City` you decide it yourself. The whole thing is checked at start-up: `findByStatus` for a property `state` prevents the start with “No property status found for type Order; Did you mean state?”. The third program is such a parser in fifty lines.'],
      c: ['key', 'Parameters count by position. And binds before Or. Errors appear at start-up.'], on: ['name'], o: { mem: { c: ['find · First · By', 'State', 'OrderBy Cents Asc'], hl: [0] } }, note: 'Optional<Order> findFirstByStateOrderByCentsAsc(String state);', m: ['countByState', 'select count', '1 number'],
      table: [['Keyword', 'SQL'], ['GreaterThanEqual, LessThan, Between', '>=, <, between'], ['In, NotIn', 'in (…)'], ['StartingWith, Containing', 'like ’x%’, like ’%x%’ (escaped)'], ['IsNull, IsNotNull, True, False', 'is null, = true'], ['IgnoreCase', 'upper(a) = upper(b)'], ['Not', '<>']] },
    { tag: 'PROBLEM', n: 'Null and empty', h: 'What a derived query makes of null',
      p: ['`findByName(null)` does not search for “everything”, but creates `where name is null`. Whoever builds a search form with optional fields gets no results and wonders. An empty list for `In` becomes `where 1=0`: always empty, no error. And `Containing` escapes `%` and `_`, so a user who types `%` really searches for a percent sign. With `Like` you must do that yourself.',
        'Return types also decide. `Optional<Order>` with two matches throws `IncorrectResultSizeDataAccessException`; `findFirst…` limits it. A `Stream<Order>` needs a surrounding transaction and a `try`-with-resources, otherwise it is refused. And `existsBy` is cheaper than `count > 0`, since the database may stop after the first row, as the `fetch first` in the log shows.'],
      c: ['warn', 'null means IS NULL, not “do not filter”. For optional filters use Specifications.'], bad: ['name'], on: ['query'], o: { mem: { c: ['null → is null', '[] → 1=0', '% → escaped'], hl: [0] } }, note: 'repo.findByName(null)   →   … where p1_0.name is null', m: ['findByName(null)', 'is null', '0 rows'] },
    { tag: 'TRADE-OFF', n: 'Too long', h: 'findByAAndBOrCAndDNotNull… stop',
      p: ['Derived names are good up to about two conditions. After that the name carries the implementation into every caller: `findByStateInAndCreatedAtBetweenAndCustomerCountryAndTotalGreaterThanOrderBy…`. Nobody reads that aloud, and a change of the condition renames the method in ten places. In addition, `Or` without brackets quickly gives a different meaning from what was intended.',
        'The rule of thumb: if you need the name of the **use case**, write it down and put the query into an annotation. `@Query("…") List<Order> overdue(LocalDate today);` tells the caller what it is about, and the reader of the repository how it works. A `default` method in the interface may also wrap a long derived name and give it a short one.'],
      c: ['tip', 'More than two conditions or any Or: @Query with a name from the business domain.'], on: ['query'], bad: ['name'], o: { mem: { c: ['findByStateInAndCreatedAt…', '→ overdue(today)'], hl: [1] } }, note: '@Query("select o from Order o where o.state = ’OPEN’ and o.due < :today") List<Order> overdue(LocalDate today);', m: ['overdue(today)', 'JPQL', 'entities'] },
    { tag: 'CONCEPT', n: '@Query', h: 'JPQL: entities and fields instead of tables',
      p: ['In `@Query` you write JPQL: `select o from Order o where o.customer in :names`. `Order` is the class, `customer` the field; Hibernate translates it into the SQL of your database. Named parameters `:names` are bound, never inserted into the text, so injection is not possible. If the project is compiled with `-parameters`, as Boot does, `@Param` is superfluous.',
        'The query is checked at start-up. A `Sort` or `Pageable` parameter is appended; Spring Data parses the query for that and also derives the count query of a `Page`. With `distinct`, `group by` or fetch joins, give it a `countQuery` of its own. Hibernate 6 and later understand much more than the standard: window functions, `limit`, subqueries in `from`.'],
      c: ['key', 'JPQL talks about classes and fields; parameters are always bound.'], on: ['query', 'res'], f: [['query', 'res', 'good', 'entities']], o: { mem: { c: ['o.customer in :names', 'o.cents between :lo and :hi', '+ Sort'], hl: [2] } }, note: 'repo.search(List.of("Asha", "Ben"), 100, 600, Sort.by("cents"))', m: ['search(…)', 'JPQL + order by', '2 entities'] },
    { tag: 'CODE', n: 'Native SQL', h: 'When the database can do more', v: '@NativeQuery: Spring Data 3.4',
      p: ['With `@Query(nativeQuery = true)` or shorter `@NativeQuery` you write real SQL: common table expressions, JSON operators, `for update skip locked`, full-text search. Price: it is bound to one database, and nobody checks it at start-up. A typing error appears only at the call, so every native query needs a test against the real database.',
        'Results may be entities (then all columns must be there), `Object[]`, interface projections whose getters fit the column aliases, or records. For a `Page` you should provide a `countQuery`. If you have mainly native queries with records, ask yourself whether `JdbcClient` in a fragment would be more honest: the same SQL without a detour through JPA. And a native query sees only what has been **flushed**.'],
      c: ['warn', 'Native queries are checked only when they run. Test each one against the real database.'], on: ['query', 'res'], o: { mem: { c: ['asha = 900', 'Asha = 500', 'Ben = 200'], hl: [0] } }, note: '@NativeQuery("select customer, sum(cents) as total from orders group by customer")', m: ['totals()', 'SQL as written', 'rows, no entities'] },
    { tag: 'CONCEPT', n: '@Modifying', h: 'One UPDATE instead of a thousand',
      p: ['`@Modifying @Query("update Order o set o.state = ’CLOSED’ where o.state = :from") int close(…)` sends exactly **one** statement and returns the number of changed rows. The alternative with entities would load all orders, change each and send as many updates. Without `@Modifying` Spring Data would treat it as a select and fail.',
        'The method needs a transaction; query methods you declare yourself have no writing one. Without it: `InvalidDataAccessApiUsageException: No active transaction for update or delete query`. Put `@Transactional` on the service, or on the method if it stands alone. Bulk statements bypass everything that lives in the entity: `@PreUpdate`, auditing fields, cascades and the `@Version`. If you need the version, increase it in the statement yourself.'],
      c: ['key', '@Modifying = one statement, number of rows back, no callbacks, transaction required.'], on: ['query'], bad: ['ctx'], f: [['query', 'ctx', 'bad', 'bypassed']], o: { mem: { c: ['UPDATE … 2 rows', '@PreUpdate ✗', '@Version ✗', 'auditing ✗'], hl: [0] } }, note: 'int close(@Param("from") String from);   // 2', m: ['close("OPEN")', '1 update', '2 rows'] },
    { tag: 'PROBLEM', n: 'Stale objects', h: 'The database says CLOSED, your object says OPEN',
      p: ['The program loads order 1, closes all open ones by a bulk statement and reads order 1 again: `findById: OPEN`. Why? The persistence context already has an object with id 1 and returns that one, without asking the database. The bulk update went past it. If you then change a field of this object, the old state may even be written back over the new one.',
        'Remedy: `@Modifying(flushAutomatically = true, clearAutomatically = true)`. First pending changes are written, then the statement runs, then the context is emptied. The next `findById` loads anew: `501`. But all previously loaded objects are now **detached**; the old variable still shows 500, and changes to it are lost. So do bulk operations at the beginning of a transaction, or in one of their own.'],
      c: ['warn', 'After a bulk statement: flush before, clear after, and forget the old objects.'], bad: ['ctx'], on: ['query'], o: { mem: { c: ['context: OPEN', 'database: CLOSED', 'findById → OPEN ✗'], hl: [2] } }, note: '@Modifying(flushAutomatically = true, clearAutomatically = true)', m: ['findById(1)', 'from the context', 'stale'] },
    { tag: 'SOLUTION', n: 'Projections', h: 'Load two columns, not twenty',
      p: ['A list page shows title and price, but the entity has a text of 4000 characters. A **projection** loads only what is needed. The simplest is an interface with getters: `interface TitleOnly { String getTitle(); int getCents(); }`. As the return type of a derived method it changes the SQL: `select title, cents from Book`. Spring creates a proxy per row.',
        'The second form is a **record**: `record Row(String title, String authorName)`. In JPQL you write `select new shop.Row(b.title, a.name) …`; for simple cases Spring Data finds the constructor itself. Records have `equals`, are easy to test and may leave the transaction without danger, since nothing about them is lazy. They are read-only: whoever wants to change something loads the entity.'],
      c: ['key', 'Reading: projection. Changing: entity.'], on: ['query', 'res'], dim: ['ctx'], f: [['query', 'res', 'good', '2 columns']], o: { mem: { c: ['title', 'cents', 'text (4000) not loaded'], hl: [0, 1] } }, note: 'List<TitleOnly> findByCentsLessThanOrderByTitle(int max);', m: ['findBy…', 'select title, cents', '2 columns'] },
    { tag: 'CONCEPT', n: 'Open, dynamic', h: 'Two more kinds, one with a trap',
      p: ['An **open** projection calculates with `@Value("#{target.title + …}")`. It looks elegant, but since the expression may need anything, Spring Data loads the **whole entity** again; the log shows all columns. Better: a `default` method in the interface that combines two getters. Then the projection remains closed and slim.',
        'A **dynamic** projection leaves the choice to the caller: `<T> List<T> findByCentsGreaterThan(int min, Class<T> type)`. With `TitleOnly.class` it loads two columns, with `Book.class` entities. This saves several methods with the same condition. Nested projections, such as `getAuthor().getName()`, work too, but load the complete associated entity; a flat record with a join is more economical.'],
      c: ['warn', '@Value in a projection loads all columns. Use a default method.'], on: ['res'], bad: ['query'], o: { mem: { c: ['closed: 2 columns', 'open: all columns', 'dynamic: Class<T>'], hl: [1] } }, note: 'default String getLabel() { return getTitle() + " / " + getCents(); }', m: ['findByTitle', 'open projection', 'all columns'] },
    { tag: 'CASE', n: 'N+1', h: 'One query for the list, one more per row',
      p: ['The log shows it: one `select` for the books, then one for **each** author as soon as `getName()` is called. With two books that is three statements, with 200 books and different authors 201. On your computer it takes 20 ms, in production with a network of 1 ms per query and 50 users it brings the page to a halt. It is the most frequent performance problem with JPA.',
        'Remedies per query: `@EntityGraph(attributePaths = "author")` on the method, or `join fetch b.author` in JPQL; both give one statement with a join. For lists a projection is even better. Making the association `EAGER` does **not** help: with JPQL the second query comes nevertheless, now always. Fetching a collection together with a `Pageable` is a trap of its own: Hibernate then pages in memory.'],
      c: ['key', 'Count the statements. The number must not grow with the number of rows.'], bad: ['ctx'], on: ['query'], f: [['ctx', 'query', 'bad', '1 per author']], o: { mem: { c: ['1 × books', '+ author 1', '+ author 2', '+ …'], hl: [1, 2, 3] } }, note: '@EntityGraph(attributePaths = "author") List<Book> findWithAuthorByOrderByTitle();', m: ['200 books', '1 + 200', '→ 1 with join'], hub: [['rest', 'n-plus-one']] },
    { tag: 'THEORY', n: 'Sort and inject', h: 'Sorting comes from the client: a gate',
      p: ['Parameters are safe because they are bound. A column name cannot be bound. `Sort.by(request.getParameter("sort"))` is therefore checked: for derived queries Spring Data accepts only properties of the entity, otherwise a `PropertyReferenceException`. In `@Query` it refuses functions in a sort expression unless you explicitly write `JpaSort.unsafe(…)`. The name says what to think of it.',
        'What remains: a user can sort by **any** property, including `passwordHash` or `customer.creditLimit`, and draw conclusions from the order. And sorting by a column without an index makes the database sort a million rows. So keep a list of allowed sort keys in the controller and translate them. Never build JPQL by concatenating strings; for dynamic conditions there is the next lesson.'],
      c: ['warn', 'Allow a fixed list of sort keys. JpaSort.unsafe never with input from outside.'], bad: ['name'], on: ['query'], o: { mem: { c: ['price → cents', 'name → title', 'passwordHash ✗'], hl: [2] } }, note: 'Sort s = ALLOWED.getOrDefault(param, Sort.by("id"));', m: ['?sort=hash', 'refused', '400'] },
    { tag: 'INTERVIEW', n: 'In the interview', h: 'Derived, JPQL, native, Criteria: when which?',
      p: ['Answer with an order: “Derived names for one or two conditions. JPQL in `@Query` for fixed, more complex queries and joins; it is checked at start-up and independent of the database. Native for things only the database can do, with a test in a container. Specifications when the conditions are put together at run time. For reading lists always a projection.”',
        'Then come the traps: “What must you observe with `@Modifying`?” A transaction, the stale persistence context, no callbacks. “How do you notice N+1?” Count statements in a test, for example with Hibernate statistics, or see many identical queries in the trace. “`existsBy` or `count`?” `existsBy`, it stops at the first row. “Fetch join and `Pageable`?” Page over ids first, then load with the join.'],
      c: ['key', 'Say for each kind when it is checked, what it loads and what it bypasses.'], on: ['name', 'query', 'ctx', 'res'], o: { mem: { c: ['derived', 'JPQL', 'native', 'Specification', 'projection'], hl: [1] } }, note: 'hibernate.generate_statistics=true   →   stats.getPrepareStatementCount()', m: ['interviewer', 'five kinds', 'one rule each'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['Short conditions as a name, longer ones as `@Query` with a name from the business domain. `null` becomes `is null`. Native queries need a test. `@Modifying` needs a transaction and leaves stale objects unless you flush and clear.',
        'For reading take projections: closed interfaces or records. Look at the SQL of every new method once and count the statements; the entity graph or a join removes N+1.'],
      c: ['key', 'You are responsible for the SQL, even if you did not write it.'], on: ['name', 'query', 'ctx', 'res'], o: { mem: { c: ['≤ 2 conditions: name', '@Query', '@Modifying + clear', 'projection', 'entity graph'], hl: [3] } }, note: 'logging.level.org.hibernate.SQL=debug', m: ['every method', 'look at the SQL', 'count'],
      table: [['Need', 'Take'], ['1–2 fixed conditions', 'derived name'], ['fixed joins, conditions', '@Query (JPQL)'], ['CTE, JSON, skip locked', '@NativeQuery'], ['change many rows', '@Modifying'], ['list page', 'record or interface projection'], ['association in the list', '@EntityGraph or join fetch']] },
  ],
  code: { title: 'JAVA', name: 'QueryMethods.java', note: 'Derived names, @Query, a native query and two bulk updates: with and without clearing the context.', lib: 'Spring Data JPA 4.2 (Hibernate 7, H2)', src: `package shop;

import java.util.*;
import javax.sql.DataSource;
import jakarta.persistence.*;
import org.hibernate.resource.jdbc.spi.StatementInspector;
import org.springframework.context.annotation.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.orm.jpa.*;
import org.springframework.orm.jpa.vendor.HibernateJpaVendorAdapter;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.*;

@Entity
@Table(name = "orders")
class Order {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
  String customer;
  String state;
  int cents;
  protected Order() { }
  Order(String customer, String state, int cents) { this.customer = customer; this.state = state; this.cents = cents; }
  @Override public String toString() { return id + ":" + customer + ":" + state + ":" + cents; }
}

interface Orders extends JpaRepository<Order, Long> {
  List<Order> findByCustomerIgnoreCaseAndCentsGreaterThanOrderByCentsDesc(String customer, int min);
  Optional<Order> findFirstByStateOrderByCentsAsc(String state);
  long countByState(String state);
  boolean existsByCustomer(String customer);

  @Query("select o from Order o where o.customer in :names and o.cents between :lo and :hi")
  List<Order> search(@Param("names") Collection<String> names, @Param("lo") int lo, @Param("hi") int hi, Sort sort);

  @NativeQuery("select customer, sum(cents) as total from orders group by customer order by total desc")
  List<Object[]> totals();

  @Modifying
  @Transactional
  @Query("update Order o set o.state = 'CLOSED' where o.state = :from")
  int close(@Param("from") String from);

  @Modifying(flushAutomatically = true, clearAutomatically = true)
  @Transactional
  @Query("update Order o set o.cents = o.cents + 1")
  int bump();
}

@Configuration
@EnableJpaRepositories
class Config {                                                       // the part that Spring Boot writes for you
  @Bean DataSource dataSource() { return new DriverManagerDataSource("jdbc:h2:mem:shop;DB_CLOSE_DELAY=-1"); }
  @Bean LocalContainerEntityManagerFactoryBean entityManagerFactory(DataSource ds) {
    var f = new LocalContainerEntityManagerFactoryBean();
    f.setDataSource(ds);
    f.setPackagesToScan("shop");
    f.setJpaVendorAdapter(new HibernateJpaVendorAdapter());
    StatementInspector log = sql -> { if (Main.log) System.out.println("    SQL " + sql); return sql; };
    f.setJpaPropertyMap(Map.of("hibernate.hbm2ddl.auto", "create", "hibernate.session_factory.statement_inspector", log));
    return f;
  }
  @Bean PlatformTransactionManager transactionManager(EntityManagerFactory emf) { return new JpaTransactionManager(emf); }
}

public class Main {
  static boolean log;

  public static void main(String[] args) {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
      var repo = ctx.getBean(Orders.class);
      repo.saveAll(List.of(new Order("Asha", "OPEN", 500), new Order("asha", "PAID", 900), new Order("Ben", "OPEN", 200)));
      log = true;
      System.out.println(repo.findByCustomerIgnoreCaseAndCentsGreaterThanOrderByCentsDesc("ASHA", 100));
      System.out.println(repo.findFirstByStateOrderByCentsAsc("OPEN"));
      System.out.println(repo.countByState("OPEN") + " " + repo.existsByCustomer("Zoe"));
      System.out.println(repo.search(List.of("Asha", "Ben"), 100, 600, Sort.by("cents")));
      log = false;
      for (Object[] row : repo.totals()) System.out.println("  " + row[0] + " = " + row[1]);

      var tx = new org.springframework.transaction.support.TransactionTemplate(ctx.getBean(PlatformTransactionManager.class));
      tx.executeWithoutResult(s -> {
        Order o = repo.findById(1L).orElseThrow();
        System.out.println("closed " + repo.close("OPEN") + ", object in memory: " + o.state + ", findById: " + repo.findById(1L).orElseThrow().state);
      });
      tx.executeWithoutResult(s -> {
        Order o = repo.findById(1L).orElseThrow();
        repo.bump();
        System.out.println("old object: " + o.cents + ", findById after clear: " + repo.findById(1L).orElseThrow().cents);
      });
    }
  }
}`, out: `    SQL select o1_0.id,o1_0.cents,o1_0.customer,o1_0.state from orders o1_0 where upper(o1_0.customer)=upper(?) and o1_0.cents>? order by o1_0.cents desc
[2:asha:PAID:900, 1:Asha:OPEN:500]
    SQL select o1_0.id,o1_0.cents,o1_0.customer,o1_0.state from orders o1_0 where o1_0.state=? order by o1_0.cents fetch first ? rows only
Optional[3:Ben:OPEN:200]
    SQL select count(o1_0.id) from orders o1_0 where o1_0.state=?
    SQL select o1_0.id from orders o1_0 where o1_0.customer=? fetch first ? rows only
2 false
    SQL select o1_0.id,o1_0.cents,o1_0.customer,o1_0.state from orders o1_0 where o1_0.customer in (?,?) and o1_0.cents between ? and ? order by o1_0.cents
[3:Ben:OPEN:200, 1:Asha:OPEN:500]
  asha = 900
  Asha = 500
  Ben = 200
closed 2, object in memory: OPEN, findById: OPEN
old object: 500, findById after clear: 501` },
  codes: [
    { title: 'JAVA', name: 'Projections.java', note: 'Compare the column lists in the SQL: closed, open, dynamic, record, then N+1 against an entity graph.', lib: 'Spring Data JPA 4.2 (Hibernate 7, H2)', src: `package shop;

import java.util.*;
import javax.sql.DataSource;
import jakarta.persistence.*;
import org.hibernate.resource.jdbc.spi.StatementInspector;
import org.springframework.context.annotation.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.orm.jpa.*;
import org.springframework.orm.jpa.vendor.HibernateJpaVendorAdapter;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.Query;

@Entity
class Author {
  @Id Long id;
  String name;
  protected Author() { }
  Author(long id, String name) { this.id = id; this.name = name; }
  String getName() { return name; }                                   // a lazy proxy loads in methods, not in fields
}

@Entity
class Book {
  @Id Long id;
  String title;
  int cents;
  @Column(length = 4000) String text;                                // large: a list page does not need it
  @ManyToOne(fetch = FetchType.LAZY) Author author;
  protected Book() { }
  Book(long id, String title, int cents, Author author) { this.id = id; this.title = title; this.cents = cents; this.author = author; text = "…"; }
  public String getTitle() { return title; }                         // SpEL reads through public getters
  public int getCents() { return cents; }
}

interface TitleOnly { String getTitle(); int getCents(); }           // closed interface projection
interface Label {                                                    // open projection: SpEL needs the whole entity
  @Value("#{target.title + ' / ' + target.cents}") String getLabel();
}
record Row(String title, String authorName) { }                      // class projection: a plain record

interface Books extends JpaRepository<Book, Long> {
  List<TitleOnly> findByCentsLessThanOrderByTitle(int max);
  List<Label> findByTitle(String title);
  <T> List<T> findByCentsGreaterThan(int min, Class<T> type);        // dynamic: the caller decides
  @Query("select new shop.Row(b.title, a.name) from Book b join b.author a order by b.title")
  List<Row> rows();
  List<Book> findByOrderByTitle();
  @EntityGraph(attributePaths = "author")
  List<Book> findWithAuthorByOrderByTitle();
}
interface Authors extends JpaRepository<Author, Long> { }

@Configuration
@EnableJpaRepositories
class Config {                                                       // the part that Spring Boot writes for you
  @Bean DataSource dataSource() { return new DriverManagerDataSource("jdbc:h2:mem:shop;DB_CLOSE_DELAY=-1"); }
  @Bean LocalContainerEntityManagerFactoryBean entityManagerFactory(DataSource ds) {
    var f = new LocalContainerEntityManagerFactoryBean();
    f.setDataSource(ds);
    f.setPackagesToScan("shop");
    f.setJpaVendorAdapter(new HibernateJpaVendorAdapter());
    StatementInspector log = sql -> { if (Main.log) System.out.println("    SQL " + sql); return sql; };
    f.setJpaPropertyMap(Map.of("hibernate.hbm2ddl.auto", "create", "hibernate.session_factory.statement_inspector", log));
    return f;
  }
  @Bean PlatformTransactionManager transactionManager(EntityManagerFactory emf) { return new JpaTransactionManager(emf); }
}

public class Main {
  static boolean log;

  public static void main(String[] args) {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
      var books = ctx.getBean(Books.class);
      var a = ctx.getBean(Authors.class).saveAll(List.of(new Author(1, "Herbert"), new Author(2, "Austen")));
      books.saveAll(List.of(new Book(1, "Dune", 900, a.get(0)), new Book(2, "Emma", 500, a.get(1))));
      log = true;
      books.findByCentsLessThanOrderByTitle(800).forEach(t -> System.out.println("interface: " + t.getTitle() + " " + t.getCents()));
      books.findByTitle("Dune").forEach(l -> System.out.println("open: " + l.getLabel()));
      System.out.println("dynamic: " + books.findByCentsGreaterThan(800, TitleOnly.class).getFirst().getTitle());
      System.out.println("record: " + books.rows());

      var tx = new org.springframework.transaction.support.TransactionTemplate(ctx.getBean(PlatformTransactionManager.class));
      System.out.println("N+1:");
      tx.executeWithoutResult(s -> books.findByOrderByTitle().forEach(b -> System.out.println("  " + b.title + " by " + b.author.getName())));
      System.out.println("entity graph:");
      books.findWithAuthorByOrderByTitle().forEach(b -> System.out.println("  " + b.title + " by " + b.author.getName()));
    }
  }
}`, out: `    SQL select b1_0.title,b1_0.cents from Book b1_0 where b1_0.cents<? order by b1_0.title
interface: Emma 500
    SQL select b1_0.id,b1_0.author_id,b1_0.cents,b1_0.text,b1_0.title from Book b1_0 where b1_0.title=?
open: Dune / 900
    SQL select b1_0.title,b1_0.cents from Book b1_0 where b1_0.cents>?
dynamic: Dune
    SQL select b1_0.title,a1_0.name from Book b1_0 join Author a1_0 on a1_0.id=b1_0.author_id order by b1_0.title
record: [Row[title=Dune, authorName=Herbert], Row[title=Emma, authorName=Austen]]
N+1:
    SQL select b1_0.id,b1_0.author_id,b1_0.cents,b1_0.text,b1_0.title from Book b1_0 order by b1_0.title
    SQL select a1_0.id,a1_0.name from Author a1_0 where a1_0.id=?
  Dune by Herbert
    SQL select a1_0.id,a1_0.name from Author a1_0 where a1_0.id=?
  Emma by Austen
entity graph:
    SQL select b1_0.id,a1_0.id,a1_0.name,b1_0.cents,b1_0.text,b1_0.title from Book b1_0 left join Author a1_0 on a1_0.id=b1_0.author_id order by b1_0.title
  Dune by Herbert
  Emma by Austen` },
    { title: 'JAVA', name: 'NameParser.java', note: 'A small parser for method names. It shows why typing errors are noticed at start-up.', src: `import java.util.*;
import java.util.regex.*;

record Part(String property, String operator) { }

class MethodName {
  private static final Map<String, String> OPS = new LinkedHashMap<>();      // longest suffix first
  static {
    OPS.put("GreaterThanEqual", ">= ?"); OPS.put("GreaterThan", "> ?"); OPS.put("LessThan", "< ?");
    OPS.put("StartingWith", "like ? || '%'"); OPS.put("IsNull", "is null"); OPS.put("Not", "<> ?"); OPS.put("In", "in (?)");
  }

  static String toSql(String method, String table, Set<String> columns) {
    Matcher m = Pattern.compile("(find|count|exists|delete)(First|Top)?(\\\\d*).*?By(.*?)(?:OrderBy(.+?)(Asc|Desc)?)?").matcher(method);
    if (!m.matches()) throw new IllegalArgumentException("not a query method: " + method);
    var where = new StringJoiner(" or ");
    for (String or : m.group(4).split("Or(?=[A-Z])")) {              // and binds more strongly than or
      var ands = new StringJoiner(" and ");
      for (String and : or.split("And(?=[A-Z])")) ands.add(condition(and, columns));
      where.add(ands.toString());
    }
    String head = switch (m.group(1)) { case "count" -> "select count(*)"; case "exists" -> "select 1"; case "delete" -> "delete"; default -> "select *"; };
    String sql = head + " from " + table + " where " + where;
    if (m.group(5) != null) sql += " order by " + column(m.group(5), columns) + ("Desc".equals(m.group(6)) ? " desc" : "");
    if (m.group(2) != null) sql += " limit " + (m.group(3).isEmpty() ? "1" : m.group(3));
    return sql;
  }

  private static String condition(String part, Set<String> columns) {
    for (var op : OPS.entrySet())
      if (part.endsWith(op.getKey())) return column(part.substring(0, part.length() - op.getKey().length()), columns) + " " + op.getValue();
    return column(part, columns) + " = ?";
  }

  private static String column(String property, Set<String> columns) {
    String c = property.toLowerCase();
    if (!columns.contains(c)) throw new IllegalArgumentException("no property '" + c + "'");
    return c;
  }
}

public class Main {
  public static void main(String[] args) {
    var columns = Set.of("state", "cents", "customer", "paid");
    for (String m : List.of("findByState", "findByStateAndCentsGreaterThanEqual", "findTop3ByCustomerOrStateNotOrderByCentsDesc",
        "countByPaidIsNull", "deleteByCustomerStartingWith", "findByStateAndCentsOrCustomer", "findByStatus")) {
      try { System.out.println(m + "\\n  " + MethodName.toSql(m, "orders", columns)); }
      catch (IllegalArgumentException e) { System.out.println(m + "\\n  start fails: " + e.getMessage()); }
    }
  }
}`, out: `findByState
  select * from orders where state = ?
findByStateAndCentsGreaterThanEqual
  select * from orders where state = ? and cents >= ?
findTop3ByCustomerOrStateNotOrderByCentsDesc
  select * from orders where customer = ? or state <> ? order by cents desc limit 3
countByPaidIsNull
  select count(*) from orders where paid is null
deleteByCustomerStartingWith
  delete from orders where customer like ? || '%'
findByStateAndCentsOrCustomer
  select * from orders where state = ? and cents = ? or customer = ?
findByStatus
  start fails: no property 'status'` },
  ],
  quiz: [
    ['`repo.findByName(null)` as a derived query. What happens?', ['All rows are returned', 'An exception', 'where name is null', 'where name = ’null’'], 2, 'null is translated into IS NULL; it does not switch the filter off.'],
    ['After a `@Modifying` update, `findById` in the same transaction returns the old state. Why?', ['The persistence context still has the object', 'The update was not executed', 'The database is slow', 'findById uses a replica'], 0, 'clearAutomatically = true empties the context.'],
    ['Which projection loads all columns of the entity?', ['A closed interface', 'A record with select new', 'A dynamic one with TitleOnly.class', 'An interface with @Value("#{target…}")'], 3, 'The expression may access anything, so the whole entity is loaded.'],
  ],
  cheat: ['findBy / countBy / existsBy / deleteBy + property + keyword.', 'And before Or, parameters by position, null → IS NULL.', '@Query("select o from Order o where …") with :names.', '@NativeQuery: checked only at run time.', '@Modifying(flushAutomatically = true, clearAutomatically = true) + @Transactional.', 'Projection: interface with getters, record, or Class<T> parameter.', '@EntityGraph(attributePaths = "author") or join fetch against N+1.', 'Allowed sort keys as a fixed list.'],
}),
'specifications-auditing': lesson({
  min: 22,
  learn: ['Build search forms with optional filters from small conditions', 'Combine Specifications with and, or, not', 'Say when Querydsl or Query by Example fits better', 'Record who changed what and when', 'Know the gaps of @CreatedDate and @LastModifiedBy', 'Choose between auditing fields and a real history'],
  met: ['Input', 'Condition', 'SQL'],
  boxes: [['form', 'Filter', 'filter', 'every field optional'], ['spec', 'Specification', 'cut', 'one condition each'], ['repo', 'Repository', 'layers', 'findAll(spec)'], ['aud', 'Auditing', 'clock', 'who and when']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'WHERE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'A search form with five optional fields',
      p: ['A page for flats: city, maximum rent, number of rooms, garden, pets. Every field may be empty. With fixed queries you would need a method for each combination, and five fields give 32 of them. The well-known trick `where (:city is null or city = :city) and …` needs only one, but the database must choose **one** execution plan for all cases and often reads the whole table.',
        'What is needed is a condition that comes into being at run time: only the filters that are set appear in the `where`. Exactly that is a `Specification`. The second half of this lesson deals with another question that every company asks sooner or later: **who** changed this contract, and **when**? Spring Data fills such fields by itself.'],
      c: ['key', 'Fixed query → @Query. Query put together at run time → Specification.'], on: ['form'], bad: ['repo'], o: { mem: { c: ['city = Pune', 'maxRent = 1000', 'rooms = —', 'garden = —', 'pets = —'], hl: [0, 1] } }, note: '2⁵ = 32 combinations of filters', m: ['5 fields', '32 queries?', 'or one Specification'] },
    { tag: 'THEORY', n: 'What it is', h: 'A function that returns a condition',
      p: ['`Specification<T>` is an interface with one method: `toPredicate(root, query, cb)`. `root` stands for the entity, `cb` is the `CriteriaBuilder` of JPA, and the result is a `Predicate`, a piece of `where`. As a lambda: `(root, query, cb) -> cb.equal(root.get("city"), c)`. The repository additionally extends `JpaSpecificationExecutor<Flat>` and thus gets `findAll(spec)`, `findAll(spec, pageable)`, `count`, `exists` and `findOne`.',
        'The name comes from domain-driven design: a **rule with a name** that can be combined. `FlatSpecs.maxRent(1000)` is readable in the service and testable by itself. The alternative, the Criteria API directly, gives the same SQL, but every query begins with six lines of preparation. A Specification leaves you only the interesting part.'],
      c: ['key', 'Specification = (root, query, cb) → Predicate. The rest is done by the repository.'], on: ['spec', 'repo'], f: [['spec', 'repo', 'good', 'Predicate']], o: { mem: { c: ['root = Flat', 'cb.equal(…)', '→ city = ?'], hl: [2] } }, note: 'interface Flats extends JpaRepository<Flat, Long>, JpaSpecificationExecutor<Flat> { }', m: ['city("Pune")', 'cb.equal', 'city = ?'] },
    { tag: 'CODE', n: 'Optional filters', h: 'null means: this condition does not exist',
      p: ['Each method in `FlatSpecs` returns a lambda that returns `null` if its value is missing. When combining, `null` is left out. `Specification.allOf(city(…), maxRent(…), minRooms(…), garden(…))` connects the rest with `and`. For the filter `Pune, 1000` the log shows: `where city=? and rent<=?`. With an empty filter there is **no** `where` at all.',
        'This last point is a trap: an empty form returns the whole table. So always search with a `Pageable`, and decide consciously whether an empty search is allowed. Since Spring Data 4, `Specification.where(null)` throws an `IllegalArgumentException`; the neutral element is called `Specification.unrestricted()`. Old code that began with `where(null)` must be adapted.'],
      c: ['warn', 'All filters empty = no where = the whole table. Always use a page.'], on: ['form', 'spec'], f: [['form', 'spec', 'good', 'allOf(…)']], o: { mem: { c: ['city = ?', 'and rent <= ?', 'rooms: null → gone', 'garden: null → gone'], hl: [0, 1] } }, note: 'Specification.allOf(city(f.city()), maxRent(f.maxRent()), minRooms(f.minRooms()), garden(f.garden()))', m: ['Pune, 1000', '2 conditions', '2 rows'], v: 'unrestricted(): Spring Data 4' },
    { tag: 'CONCEPT', n: 'and, or, not', h: 'Conditions are building blocks',
      p: ['`maxRent(750).or(garden(true))` gives a new Specification; `cheapOrGreen.and(Specification.not(city("Goa")))` the next one. The brackets come out right by themselves: `where (rent<=? or garden=?) and city<>?`. With text this is exactly the place where mistakes happen. `anyOf` is the counterpart of `allOf` for `or`.',
        'Note a detail: a missing part is left out in `or` too. `maxRent(null).or(garden(true))` therefore means “only garden”, not “everything”. The third program decides differently, since there “no condition” counts as true: logically correct, but surprising in a form. Think about which meaning you want, and write a test for the empty case.'],
      c: ['key', 'Specifications combine like values: and, or, not, allOf, anyOf.'], on: ['spec'], o: { mem: { c: ['(rent <= ? or garden = ?)', 'and', 'city <> ?'], hl: [0] } }, note: 'cheapOrGreen.and(Specification.not(FlatSpecs.city("Goa")))', m: ['3 blocks', 'or, not, and', 'brackets right'] },
    { tag: 'PROBLEM', n: 'Joins', h: 'A filter on a collection doubles rows',
      p: ['A filter “has a tag *balcony*” needs a join: `root.join("tags")`. If a flat fits twice, it appears twice in the result, and the page has fewer different entries than expected. `query.distinct(true)` repairs that, but is expensive for wide tables. Better is `exists` with a subquery: it asks “is there one” and never multiplies.',
        'The second trap: two Specifications that both call `join("tags")` create two joins. Sometimes that is right (tag A **and** tag B), sometimes a waste. And a `fetch` inside a Specification breaks the count query of a `Page`, as there is nothing to fetch there. Therefore check `query.getResultType()`, or use an entity graph on the overridden `findAll` method.'],
      c: ['warn', 'Conditions on collections: exists subquery instead of a join.'], on: ['spec'], bad: ['repo'], o: { mem: { c: ['flat 2 (balcony)', 'flat 2 (garden)', 'flat 3'], hl: [0, 1] } }, note: 'cb.exists(sub.select(tag).where(cb.equal(tag.get("flat"), root), cb.equal(tag.get("name"), n)))', m: ['join tags', 'rows multiplied', 'exists instead'] },
    { tag: 'CONCEPT', n: 'Safer names', h: '"rent" as a string is a gap',
      p: ['`root.get("rent")` is checked only when the query runs. If someone renames the field to `price`, everything compiles, and the search fails in production. The **static metamodel** helps: the annotation processor `hibernate-processor` generates a class `Flat_` with `Flat_.rent`. Then `cb.lessThanOrEqualTo(root.get(Flat_.rent), r)` is checked by the compiler, including the type.',
        'Spring Data also knows Specifications for changes: `DeleteSpecification` and `UpdateSpecification`. The last line of the program deletes with a single statement: `delete from Flat where rent<?`. For them the same rules hold as for `@Modifying`: no callbacks, stale objects in the context. For anything else, `findBy(spec, q -> q.as(Row.class).limit(10).all())` gives you a projection.'],
      c: ['tip', 'Generate the metamodel (Flat_), then a renamed field is a compile error.'], on: ['spec', 'repo'], o: { mem: { c: ['"rent" ✗ run time', 'Flat_.rent ✓ compile time'], hl: [1] } }, note: 'repo.delete((DeleteSpecification<Flat>) (root, delete, cb) -> cb.lessThan(root.get(Flat_.rent), 750))', m: ['rename field', 'compiler reports', 'no surprise'], v: 'DeleteSpecification: Spring Data 4' },
    { tag: 'TRADE-OFF', n: 'Querydsl, QBE', h: 'Two alternatives and their limits',
      p: ['**Querydsl** generates a class `QFlat` per entity; then you write `flat.city.eq("Pune").and(flat.rent.loe(1000))` and pass it to `QuerydslPredicateExecutor`. This reads better than the Criteria API. The price: a code generator, one more library, and slow maintenance of the original project; there are active forks. For new projects check that first.',
        '**Query by Example** needs nothing at all: fill an object partly and search for similar ones. `Example.of(probe, matcher)` ignores `null` fields. It can do equality and text comparisons (`startsWith`, `ignoreCase`), but no ranges, no `or` between groups, and a primitive `int` is never `null`, so the 0 becomes a condition. Good for small administration pages. In the second program a probe with `"acme"` finds two contracts.'],
      c: ['key', 'Specification: general. Querydsl: comfortable, extra tool. QBE: only simple equality.'], on: ['spec'], o: { mem: { c: ['Specification', 'Querydsl QFlat', 'Example.of(probe)'], hl: [0] } }, note: 'Example.of(probe, matching().withMatcher("customer", m -> m.startsWith().ignoreCase()))', m: ['probe "acme"', 'lower(…) like ?', '2 rows'],
      table: [['', 'Ranges', 'or', 'Type-safe', 'Extra tool'], ['Specification', 'yes', 'yes', 'with metamodel', 'no'], ['Querydsl', 'yes', 'yes', 'yes', 'generator'], ['Query by Example', 'no', 'only anyMatch', 'yes', 'no'], ['@Query + null checks', 'yes', 'yes', 'no', 'no']] },
    { tag: 'CONCEPT', n: 'Auditing', h: 'Four annotations: who, when, first, last',
      p: ['Every business table needs these columns sooner or later: created at, created by, changed at, changed by. Setting them by hand is forgotten in one place out of ten. Spring Data does it: `@CreatedDate`, `@CreatedBy`, `@LastModifiedDate`, `@LastModifiedBy` on the fields, `@EntityListeners(AuditingEntityListener.class)` on the entity and `@EnableJpaAuditing` in the configuration.',
        'If one of the three is missing, the fields silently remain `null`. That is the most frequent question about this topic. Put the four fields into a `@MappedSuperclass` such as `Audited`, then every entity inherits them. `Instant` is the right type: a point in time without a time zone. And `@Column(updatable = false)` on the creation fields prevents a `merge` with empty fields from overwriting them.'],
      c: ['key', 'Field annotation + entity listener + @EnableJpaAuditing. All three are needed.'], on: ['aud', 'repo'], f: [['aud', 'repo', 'good', '@PrePersist, @PreUpdate']], o: { mem: { c: ['createdAt', 'createdBy', 'changedAt', 'changedBy'], hl: [0, 1, 2, 3] } }, note: '@MappedSuperclass @EntityListeners(AuditingEntityListener.class) abstract class Audited { … }', m: ['save(contract)', 'listener', '4 fields set'] },
    { tag: 'CODE', n: 'Who?', h: 'AuditorAware asks for the current user',
      p: ['For the time Spring needs nothing. For the person it asks a bean of the type `AuditorAware<T>`: `Optional<T> getCurrentAuditor()`. In web applications it reads the `SecurityContextHolder`. The type `T` is that of the field: a user name, an id or an entity. Use a stable id; names change. In the program Asha creates the contract, an hour later Ben signs it: `created asha 09:00, changed ben 10:00`.',
        'Think about the cases without a request: a scheduled job, a message listener, an import. There is no logged-in user there. Return a fixed name such as `system:nightly-import` instead of `Optional.empty()`, otherwise the column stays `null`. For tests replace the clock with a `DateTimeProvider`; then the timestamps are fixed and can be compared.'],
      c: ['tip', 'Jobs need a name of their own: “system:invoice-job” says more than null.'], on: ['aud'], f: [['aud', 'repo', 'good', 'ben']], o: { mem: { c: ['request → user id', 'job → system:job', 'none → null ✗'], hl: [0, 1] } }, note: '@Bean AuditorAware<String> currentUser() { return () -> Optional.ofNullable(auth()).map(Authentication::getName); }', m: ['state = SIGNED', 'changedBy = ben', '10:00'] },
    { tag: 'PROBLEM', n: 'The gaps', h: 'What auditing fields do not see',
      p: ['The listener lives in JPA. A bulk update with `@Modifying`, a JDBC statement, a script by the administrator or a second application pass it by, and `changedBy` then names the wrong person. In a bulk statement set the columns yourself: `set o.state = …, o.changedAt = :now, o.changedBy = :user`. Changes in a **collection** alone may not mark the parent as changed either.',
        'Two more points. When creating, the *last modified* fields are filled too; with `modifyOnCreate = false` they remain empty. And the time is that of the application server: with several servers whose clocks differ, “later” is not always later. If order matters, for example in contracts, take the time or a sequence of the database.'],
      c: ['warn', '@Modifying, JDBC and SQL scripts bypass the auditing.'], bad: ['aud'], on: ['repo'], o: { mem: { c: ['save() ✓', '@Modifying ✗', 'JDBC ✗', 'psql ✗'], hl: [1, 2, 3] } }, note: 'update Contract c set c.state = ’CLOSED’, c.changedAt = :now, c.changedBy = :user where …', m: ['bulk update', 'fields old', 'wrong name'] },
    { tag: 'TRADE-OFF', n: 'Real history', h: 'The last change is not a history',
      p: ['Four fields know only the **first** and the **last** event. “What was the price on 3 March?” or “Who set the limit to 10,000 and what was there before?” they cannot answer. For that you need a history: **Hibernate Envers** (`@Audited`) writes a row into a `_AUD` table with every change, readable through `RevisionRepository`. Database triggers also record changes that bypass the application.',
        'The third way is a deliberate log of **business events**: “limit raised from 5,000 to 10,000 by Ben, reason: annual check”. It costs code, but it answers the question *why*, which no table comparison can. For legal requirements it is often decisive that nobody can change the history: insert only, with separate rights. And data protection applies to it too: personal data in histories must be deletable.'],
      c: ['key', 'Fields: the last state. Envers or triggers: every state. Event log: also the reason.'], on: ['aud'], o: { mem: { c: ['rev 1: 5000', 'rev 2: 10000', 'rev 3: 8000'], hl: [1] } }, note: '@Audited class Contract { … }   →   Contract_AUD(id, rev, revtype, …)', m: ['limit on 3 March?', 'history needed', 'Envers / trigger / event'],
      table: [['', 'Knows', 'Sees SQL scripts', 'Effort'], ['4 fields', 'first, last', 'no', 'small'], ['Envers', 'every state', 'no', 'annotation + tables'], ['Trigger', 'every state', 'yes', 'per table'], ['Event log', 'state + reason', 'no', 'code']] },
    { tag: 'CASE', n: 'Lost update', h: 'Auditing shows it, @Version prevents it',
      p: ['Asha and Ben open the same contract. Asha changes the duration, Ben the customer. Ben saves last, and Asha’s change is gone: `merge` writes **all** fields of his older copy. The auditing fields show only “changed by Ben”. With `@Version Integer version` the update becomes `… where id=? and version=?`. If the version no longer fits, zero rows are changed and an `ObjectOptimisticLockingFailureException` follows.',
        'So a table that several people edit gets both: the four fields **and** a version. The client receives the version, as a field or an ETag, and sends it back. The answer to a conflict is a 409 or 412 with the current state, not a silent retry, because only a person can decide whose text is right.'],
      c: ['key', 'Audited tables that people edit also need @Version.'], on: ['repo'], bad: ['aud'], o: { mem: { c: ['Asha: v3 → v4', 'Ben: v3 ✗', '0 rows → exception'], hl: [2] } }, note: 'update Contract set …, version=4 where id=? and version=3', m: ['Ben saves', '0 rows', '409 Conflict'], hub: [['rest', 'optimistic-locking']] },
    { tag: 'INTERVIEW', n: 'In the interview', h: 'How do you build a search with optional filters?',
      p: ['“With Specifications: one small static method per filter that contributes nothing if the value is missing, combined with `allOf`. The repository extends `JpaSpecificationExecutor`. I always pass a `Pageable` with a maximum size and an allow-list for sorting. For the list I load a projection. Then I look at the execution plan of the most frequent combinations and create indexes for them.”',
        'Follow-ups: “Why not `:city is null or …`?” One plan for all cases, often without an index. “When would you leave JPA?” When the search needs relevance, typing errors or facets: then a search engine or the full-text search of the database. “How do you test a Specification?” With a `@DataJpaTest` against the real database: one test per filter, one for the combination, one for the empty form.'],
      c: ['key', 'Small conditions, allOf, page limit, indexes for the frequent combinations.'], on: ['form', 'spec', 'repo'], o: { mem: { c: ['allOf', 'Pageable', 'projection', 'index', 'test: empty form'], hl: [0] } }, note: 'repo.findAll(FlatSpecs.of(filter), PageRequest.of(page, Math.min(size, 100), sort))', m: ['interviewer', '5 points', 'plan + index'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['A Specification is a function that returns a condition. Small named methods, `null` for “not set”, combined with `allOf`. Conditions on collections by `exists`. An empty filter returns everything, so always limit.',
        'Auditing needs three things: field annotations, the listener and `@EnableJpaAuditing`. It does not see bulk statements and knows only the last change. For real histories take Envers, triggers or an event log, and against lost updates `@Version`.'],
      c: ['key', 'Test the empty filter, and check who writes past the auditing.'], on: ['form', 'spec', 'repo', 'aud'], o: { mem: { c: ['allOf', 'exists', 'Pageable', '@EnableJpaAuditing', '@Version'], hl: [0, 3] } }, note: 'Specification.allOf(…)   ·   AuditorAware<String>   ·   @Version', m: ['search', 'audit', 'version'],
      table: [['Question', 'Answer'], ['optional filters', 'Specification.allOf'], ['condition on a collection', 'exists subquery'], ['simple equality search', 'Query by Example'], ['who changed it last', '@LastModifiedBy'], ['all earlier states', 'Envers, trigger, event log'], ['two editors at once', '@Version']] },
  ],
  code: { title: 'JAVA', name: 'FlatSearch.java', note: 'Four optional filters, combinations with or / not, and a delete by Specification.', lib: 'Spring Data JPA 4.2 (Hibernate 7, H2)', src: `package shop;

import java.util.*;
import javax.sql.DataSource;
import jakarta.persistence.*;
import org.hibernate.resource.jdbc.spi.StatementInspector;
import org.springframework.context.annotation.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.orm.jpa.*;
import org.springframework.orm.jpa.vendor.HibernateJpaVendorAdapter;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.domain.*;

@Entity
class Flat {
  @Id Long id;
  String city;
  int rent;
  int rooms;
  boolean garden;
  protected Flat() { }
  Flat(long id, String city, int rent, int rooms, boolean garden) { this.id = id; this.city = city; this.rent = rent; this.rooms = rooms; this.garden = garden; }
  @Override public String toString() { return city + "/" + rooms + "/" + rent; }
}

record Filter(String city, Integer maxRent, Integer minRooms, Boolean garden) { }   // every field may be null

class FlatSpecs {                                                    // one small, named condition each
  static Specification<Flat> city(String c) { return (root, query, cb) -> c == null ? null : cb.equal(root.get("city"), c); }
  static Specification<Flat> maxRent(Integer r) { return (root, query, cb) -> r == null ? null : cb.lessThanOrEqualTo(root.<Integer>get("rent"), r); }
  static Specification<Flat> minRooms(Integer n) { return (root, query, cb) -> n == null ? null : cb.greaterThanOrEqualTo(root.<Integer>get("rooms"), n); }
  static Specification<Flat> garden(Boolean g) { return (root, query, cb) -> g == null ? null : cb.equal(root.get("garden"), g); }

  static Specification<Flat> of(Filter f) {
    return Specification.allOf(city(f.city()), maxRent(f.maxRent()), minRooms(f.minRooms()), garden(f.garden()));
  }
}

interface Flats extends JpaRepository<Flat, Long>, JpaSpecificationExecutor<Flat> { }

@Configuration
@EnableJpaRepositories
class Config {                                                       // the part that Spring Boot writes for you
  @Bean DataSource dataSource() { return new DriverManagerDataSource("jdbc:h2:mem:shop;DB_CLOSE_DELAY=-1"); }
  @Bean LocalContainerEntityManagerFactoryBean entityManagerFactory(DataSource ds) {
    var f = new LocalContainerEntityManagerFactoryBean();
    f.setDataSource(ds);
    f.setPackagesToScan("shop");
    f.setJpaVendorAdapter(new HibernateJpaVendorAdapter());
    StatementInspector log = sql -> { if (Main.log) System.out.println("    SQL " + sql); return sql; };
    f.setJpaPropertyMap(Map.of("hibernate.hbm2ddl.auto", "create", "hibernate.session_factory.statement_inspector", log));
    return f;
  }
  @Bean PlatformTransactionManager transactionManager(EntityManagerFactory emf) { return new JpaTransactionManager(emf); }
}

public class Main {
  static boolean log;

  public static void main(String[] args) {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
      var repo = ctx.getBean(Flats.class);
      repo.saveAll(List.of(new Flat(1, "Pune", 900, 2, false), new Flat(2, "Pune", 1400, 3, true), new Flat(3, "Goa", 700, 1, true), new Flat(4, "Pune", 800, 1, false)));
      log = true;
      System.out.println(repo.findAll(FlatSpecs.of(new Filter("Pune", 1000, null, null)), Sort.by("rent")));
      System.out.println(repo.findAll(FlatSpecs.of(new Filter(null, null, null, null)), PageRequest.of(0, 2, Sort.by("id"))).getTotalElements());

      var cheapOrGreen = FlatSpecs.maxRent(750).or(FlatSpecs.garden(true));
      System.out.println(repo.findAll(cheapOrGreen.and(Specification.not(FlatSpecs.city("Goa")))));
      System.out.println(repo.count(cheapOrGreen) + " " + repo.exists(FlatSpecs.minRooms(5)));
      System.out.println("deleted: " + repo.delete((DeleteSpecification<Flat>) (root, delete, cb) -> cb.lessThan(root.<Integer>get("rent"), 750)));
    }
  }
}`, out: `    SQL select f1_0.id,f1_0.city,f1_0.garden,f1_0.rent,f1_0.rooms from Flat f1_0 where f1_0.city=? and f1_0.rent<=? order by f1_0.rent
[Pune/1/800, Pune/2/900]
    SQL select f1_0.id,f1_0.city,f1_0.garden,f1_0.rent,f1_0.rooms from Flat f1_0 order by f1_0.id offset ? rows fetch first ? rows only
    SQL select count(f1_0.id) from Flat f1_0
4
    SQL select f1_0.id,f1_0.city,f1_0.garden,f1_0.rent,f1_0.rooms from Flat f1_0 where (f1_0.rent<=? or f1_0.garden=?) and f1_0.city<>?
[Pune/3/1400]
    SQL select count(f1_0.id) from Flat f1_0 where f1_0.rent<=? or f1_0.garden=?
    SQL select 1 from Flat f1_0 where f1_0.rooms>=? fetch first ? rows only
2 false
    SQL delete from Flat f1_0 where f1_0.rent<?
deleted: 1` },
  codes: [
    { title: 'JAVA', name: 'Auditing.java', note: 'Who and when, with a fixed clock; then a query by example.', lib: 'Spring Data JPA 4.2 (Hibernate 7, H2)', src: `package shop;

import java.util.*;
import javax.sql.DataSource;
import jakarta.persistence.*;
import org.hibernate.resource.jdbc.spi.StatementInspector;
import org.springframework.context.annotation.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.jpa.repository.config.*;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.orm.jpa.*;
import org.springframework.orm.jpa.vendor.HibernateJpaVendorAdapter;
import org.springframework.transaction.PlatformTransactionManager;
import java.time.*;
import org.springframework.data.annotation.*;
import org.springframework.data.auditing.DateTimeProvider;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

@MappedSuperclass
@EntityListeners(AuditingEntityListener.class)
abstract class Audited {                                             // inherited by every entity that needs it
  @CreatedDate @Column(updatable = false) Instant createdAt;
  @CreatedBy @Column(updatable = false) String createdBy;
  @LastModifiedDate Instant changedAt;
  @LastModifiedBy String changedBy;
  String trail() { return "created " + createdBy + " " + createdAt + ", changed " + changedBy + " " + changedAt; }
}

@Entity
class Contract extends Audited {
  @jakarta.persistence.Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
  String customer;
  String state;
  Integer months;
  @jakarta.persistence.Version Integer version;
  protected Contract() { }
  Contract(String customer, String state, Integer months) { this.customer = customer; this.state = state; this.months = months; }
  @Override public String toString() { return customer + "/" + state + "/" + months; }
}

interface Contracts extends JpaRepository<Contract, Long> { }

@Configuration
@EnableJpaAuditing(dateTimeProviderRef = "clockTime")
class AuditConfig {
  @Bean AuditorAware<String> currentUser() { return () -> Optional.ofNullable(Main.user); }      // normally from the SecurityContext
  @Bean DateTimeProvider clockTime() { return () -> Optional.of(Main.now); }                     // fixed time for the demo
}

@Configuration
@EnableJpaRepositories
class Config {                                                       // the part that Spring Boot writes for you
  @Bean DataSource dataSource() { return new DriverManagerDataSource("jdbc:h2:mem:shop;DB_CLOSE_DELAY=-1"); }
  @Bean LocalContainerEntityManagerFactoryBean entityManagerFactory(DataSource ds) {
    var f = new LocalContainerEntityManagerFactoryBean();
    f.setDataSource(ds);
    f.setPackagesToScan("shop");
    f.setJpaVendorAdapter(new HibernateJpaVendorAdapter());
    StatementInspector log = sql -> { if (Main.log) System.out.println("    SQL " + sql); return sql; };
    f.setJpaPropertyMap(Map.of("hibernate.hbm2ddl.auto", "create", "hibernate.session_factory.statement_inspector", log));
    return f;
  }
  @Bean PlatformTransactionManager transactionManager(EntityManagerFactory emf) { return new JpaTransactionManager(emf); }
}

public class Main {
  static boolean log;
  static String user = "asha";
  static Instant now = Instant.parse("2026-12-01T09:00:00Z");

  public static void main(String[] args) {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class, AuditConfig.class)) {
      var repo = ctx.getBean(Contracts.class);
      Contract c = repo.save(new Contract("Acme", "OPEN", 12));
      System.out.println(c.trail());
      user = "ben"; now = now.plusSeconds(3600);
      c.state = "SIGNED";
      System.out.println(repo.save(c).trail());

      repo.saveAll(List.of(new Contract("Acme India", "OPEN", 24), new Contract("Zeta", "OPEN", 12)));
      log = true;
      var probe = new Contract("acme", null, null);                  // query by example: null fields do not count
      var matcher = ExampleMatcher.matching()
          .withMatcher("customer", m -> m.startsWith().ignoreCase());
      System.out.println(repo.findAll(Example.of(probe, matcher), Sort.by("id")));
    }
  }
}`, out: `created asha 2026-12-01T09:00:00Z, changed asha 2026-12-01T09:00:00Z
created asha 2026-12-01T09:00:00Z, changed ben 2026-12-01T10:00:00Z
    SQL select c1_0.id,c1_0.changedAt,c1_0.changedBy,c1_0.createdAt,c1_0.createdBy,c1_0.customer,c1_0.months,c1_0.state,c1_0.version from Contract c1_0 where lower(c1_0.customer) like ? escape '\\' order by c1_0.id
[Acme/SIGNED/12, Acme India/OPEN/24]` },
    { title: 'JAVA', name: 'SpecInPlainJava.java', note: 'The same idea without JPA: a condition that filters in memory and produces SQL with parameters.', src: `import java.util.*;
import java.util.function.Predicate;

/** A condition that can do both: filter in memory and produce SQL with parameters. */
record Spec<T>(Predicate<T> test, String sql, List<Object> params) {
  static <T> Spec<T> all() { return new Spec<>(t -> true, "", List.of()); }              // neutral element
  boolean isAll() { return sql.isEmpty(); }

  Spec<T> and(Spec<T> o) {
    if (isAll()) return o;
    return o.isAll() ? this : new Spec<>(test.and(o.test), sql + " and " + o.sql, join(params, o.params));
  }
  Spec<T> or(Spec<T> o) {
    if (isAll() || o.isAll()) return all();
    return new Spec<>(test.or(o.test), "(" + sql + " or " + o.sql + ")", join(params, o.params));
  }
  Spec<T> not() { return new Spec<>(test.negate(), "not (" + sql + ")", params); }

  private static List<Object> join(List<Object> a, List<Object> b) { var l = new ArrayList<>(a); l.addAll(b); return l; }
}

record Flat(String city, int rent, boolean garden) { }

public class Main {
  static Spec<Flat> city(String c) { return c == null ? Spec.all() : new Spec<>(f -> f.city().equals(c), "city = ?", List.of(c)); }
  static Spec<Flat> maxRent(Integer r) { return r == null ? Spec.all() : new Spec<>(f -> f.rent() <= r, "rent <= ?", List.of(r)); }
  static Spec<Flat> garden() { return new Spec<>(Flat::garden, "garden = true", List.of()); }

  static void run(String title, Spec<Flat> s) {
    var flats = List.of(new Flat("Pune", 900, false), new Flat("Pune", 1400, true), new Flat("Goa", 700, true));
    System.out.println(title + "\\n  " + (s.isAll() ? "(no where)" : "where " + s.sql()) + "  " + s.params());
    System.out.println("  " + flats.stream().filter(s.test()).toList());
  }

  public static void main(String[] args) {
    run("city only", city("Pune").and(maxRent(null)));
    run("nothing chosen", city(null).and(maxRent(null)));
    run("combined", city("Pune").and(maxRent(1000).or(garden())));
    run("negated", city("Pune").not());
    run("hostile input", city("x' or '1'='1"));
  }
}`, out: `city only
  where city = ?  [Pune]
  [Flat[city=Pune, rent=900, garden=false], Flat[city=Pune, rent=1400, garden=true]]
nothing chosen
  (no where)  []
  [Flat[city=Pune, rent=900, garden=false], Flat[city=Pune, rent=1400, garden=true], Flat[city=Goa, rent=700, garden=true]]
combined
  where city = ? and (rent <= ? or garden = true)  [Pune, 1000]
  [Flat[city=Pune, rent=900, garden=false], Flat[city=Pune, rent=1400, garden=true]]
negated
  where not (city = ?)  [Pune]
  [Flat[city=Goa, rent=700, garden=true]]
hostile input
  where city = ?  [x' or '1'='1]
  []` },
  ],
  quiz: [
    ['All filters of the form are empty and every Specification returns null. What is executed?', ['A query without where: all rows', 'No query', 'where 1=0', 'An exception'], 0, 'Missing conditions are left out, so nothing remains. Limit with a Pageable.'],
    ['`@CreatedDate` remains null although the annotation is there. What is probably missing?', ['A setter', 'A trigger', '@EnableJpaAuditing or the AuditingEntityListener', '@Version'], 2, 'All three parts are necessary, and nothing reports a missing one.'],
    ['“Who changed the limit in March, and what was it before?” What answers this?', ['@LastModifiedBy', '@Version', 'Query by Example', 'A history: Envers, trigger or event log'], 3, 'The auditing fields know only the last change.'],
  ],
  cheat: ['extends JpaSpecificationExecutor<Flat>.', '(root, query, cb) -> value == null ? null : cb.equal(…).', 'Specification.allOf / anyOf / not / unrestricted().', 'Collections: exists subquery, not join.', 'Metamodel Flat_.rent instead of "rent".', 'Example.of(probe, matcher): equality and text only.', '@EnableJpaAuditing + AuditingEntityListener + AuditorAware.', 'Bulk updates and JDBC bypass auditing.'],
}),
'transactional-deep': lesson({
  min: 24,
  learn: ['Say what @Transactional does at the start and end of a method', 'Tell the seven propagations apart by what happens on failure', 'Predict commit or rollback for every exception', 'Choose an isolation level, or something better', 'Use readOnly and timeout for a reason', 'Write the same with TransactionTemplate'],
  met: ['Call', 'Transaction', 'Stored'],
  boxes: [['proxy', 'Interceptor', 'shield', 'begin, commit, rollback'], ['outer', 'Outer method', 'gear', '@Transactional'], ['inner', 'Inner method', 'code', 'its own propagation'], ['db', 'Database', 'db', 'one connection each']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'TRANSACTION', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Caught the exception, and still everything is gone',
      p: ['`placeOrder` stores an order and then calls `audit.log(…)`. The log fails, `placeOrder` catches the exception and carries on, because an order must not be lost for the sake of a log entry. At the end the caller nevertheless gets an `UnexpectedRollbackException`, and the order is not there. The first program shows exactly this in its first block.',
        'Whoever knows only “@Transactional makes it a transaction” cannot explain that. The answer lies in the **propagation**: both methods share one transaction, and the inner one has already marked it as failed. In this lesson you learn all the settings of the annotation; the next one is about the cases in which it does nothing at all.'],
      c: ['key', '@Transactional is a small language: propagation, isolation, rollback rules, readOnly, timeout.'], on: ['outer'], bad: ['inner', 'db'], f: [['outer', 'inner', 'bad', 'fails, caught']], o: { mem: { c: ['insert order', 'audit fails', 'caught', 'commit? ✗'], hl: [3] } }, note: 'UnexpectedRollbackException: Transaction rolled back because it has been marked as rollback-only', m: ['outer.run()', 'REQUIRED', '[]'] },
    { tag: 'THEORY', n: 'The mechanism', h: 'Three steps around your method',
      p: ['A proxy stands in front of the bean; in it works the `TransactionInterceptor`. Before the call it asks the `PlatformTransactionManager` for a transaction: fetch a connection from the pool, `setAutoCommit(false)`, bind the connection to the **thread**. Then your method runs. `JdbcClient` and Hibernate look for the bound connection and use the same one. Afterwards: `commit`, or `rollback` in the event of an exception.',
        'The manager depends on the technology: `JdbcTransactionManager`, `JpaTransactionManager` (which also covers JDBC on the same database), `JmsTransactionManager`. Boot creates the right one. The third program builds all this with a `ThreadLocal` in forty lines. Keep in mind: a transaction is **a connection plus a thread**. Almost every pitfall follows from this sentence.'],
      c: ['key', 'Transaction = one connection, bound to one thread, from before the method to after it.'], on: ['proxy', 'db'], f: [['proxy', 'outer', 'good', 'BEGIN'], ['proxy', 'db', 'good', 'COMMIT']], o: { mem: { c: ['getConnection', 'autoCommit = false', 'bind to thread', 'method', 'commit', 'release'], hl: [2] } }, note: 'TransactionSynchronizationManager.isActualTransactionActive()', m: ['from outside', 'begin … commit', 'all or nothing'], hub: [['sql', 'acid']] },
    { tag: 'CONCEPT', n: 'REQUIRED', h: 'Join in, or begin a new one',
      p: ['The default. If there is a transaction, the method joins; if not, it begins one. That is why a service can call five repositories and everything becomes **one** unit. The inner proxy does not commit; that is only done by whoever began. The program prints the name of the transaction: for the inner method too it is `Outer.run`.',
        'If the inner method throws a `RuntimeException`, its interceptor cannot roll back, since the transaction does not belong to it. It sets a mark: **rollback-only**. From then on the whole is lost. If the outer method catches the exception and returns normally, its interceptor wants to commit, finds the mark, rolls back and reports it with `UnexpectedRollbackException`. The exception is a favour: otherwise the caller would believe in a success.'],
      c: ['warn', 'With REQUIRED a caught inner exception does not save the outer transaction.'], on: ['outer'], bad: ['inner'], f: [['outer', 'inner', 'bad', 'rollback-only']], o: { mem: { c: ['1 transaction', '2 methods', 'mark: rollback-only'], hl: [2] } }, note: '@Transactional   // = propagation REQUIRED', m: ['inner fails', 'the same one', '[]'] },
    { tag: 'CONCEPT', n: 'REQUIRES_NEW', h: 'A second connection, a second result',
      p: ['The outer transaction is **suspended**, a new one begins on a second connection, and it ends with its own commit or rollback. So an audit entry survives the failure of the order: `stored: [requiresNew]`. And vice versa the order survives the failure of the audit, if you catch the exception.',
        'The price: two connections at the same time per request. If ten requests hold the ten connections of the pool and each needs a second one, all wait for each other until the timeout: a deadlock without any lock in the database. In addition the inner one does not see the uncommitted rows of the outer one, and if it changes the same row, it blocks itself forever. So use it rarely, and only for things that are truly independent.'],
      c: ['warn', 'REQUIRES_NEW needs two connections per thread. Pool size > threads, or expect a standstill.'], on: ['inner', 'db'], f: [['outer', 'db', 'good', 'connection 1 (waiting)'], ['inner', 'db', 'good', 'connection 2']], o: { mem: { c: ['conn 1: order (suspended)', 'conn 2: audit → commit'], hl: [1] } }, note: '@Transactional(propagation = Propagation.REQUIRES_NEW) public void log(…)', m: ['outer fails', 'two', '[requiresNew]'] },
    { tag: 'CONCEPT', n: 'NESTED', h: 'A savepoint in the same transaction',
      p: ['`NESTED` sets a **savepoint**. If the inner method fails and you catch the exception, only the part since the savepoint is undone; the rest lives on: `stored: [outer]`. If the outer one fails, everything goes, including the successful inner part. That is the difference from `REQUIRES_NEW`, and a popular interview question.',
        'It needs only one connection. It is suitable for “try this part, otherwise go on without it”, for example with lines of an import. The catch: with `JpaTransactionManager` it is not allowed by default (`NestedTransactionNotSupportedException`), because Hibernate’s persistence context cannot be rolled back to a savepoint. With JDBC it works. Without an outer transaction `NESTED` behaves like `REQUIRED`.'],
      c: ['key', 'NESTED: inner failure is reversible, but the fate of the outer one decides about everything.'], on: ['outer', 'inner'], f: [['inner', 'db', 'bad', 'ROLLBACK TO SAVEPOINT']], o: { mem: { c: ['insert outer', 'SAVEPOINT', 'insert inner ✗', 'back to savepoint', 'COMMIT'], hl: [1, 3] } }, note: 'savepoint sp1; …; rollback to savepoint sp1;', m: ['inner fails', 'one + savepoint', '[outer]'] },
    { tag: 'THEORY', n: 'The other four', h: 'SUPPORTS, NOT_SUPPORTED, MANDATORY, NEVER',
      p: ['**SUPPORTS**: join in if there is one, otherwise run without. Then every statement is final at once; in the program the row remains despite the exception. **NOT_SUPPORTED**: suspend an existing transaction and run without, for example for a long calculation or a report that should not hold locks. **MANDATORY**: only within a transaction, otherwise `IllegalTransactionStateException`.',
        '`MANDATORY` is a useful guard: it says “this method makes sense only as part of a larger operation”, for example `reserveStock`. **NEVER** is the opposite and throws if a transaction is running. In practice you see `REQUIRED` in 95 % of cases, `REQUIRES_NEW` for protocols and outbox processing, `MANDATORY` as protection. The rest you should be able to explain.'],
      c: ['tip', 'MANDATORY turns a forgotten transaction from silent data damage into an exception.'], on: ['inner'], o: { mem: { c: ['SUPPORTS', 'NOT_SUPPORTED', 'MANDATORY', 'NEVER'], hl: [2] } }, note: '@Transactional(propagation = Propagation.MANDATORY) public void reserveStock(…)', m: ['mandatory()', 'none', 'exception'],
      table: [['Propagation', 'Transaction exists', 'None exists'], ['REQUIRED', 'joins', 'new'], ['REQUIRES_NEW', 'suspends, new', 'new'], ['NESTED', 'savepoint', 'new'], ['SUPPORTS', 'joins', 'without'], ['NOT_SUPPORTED', 'suspends, without', 'without'], ['MANDATORY', 'joins', 'exception'], ['NEVER', 'exception', 'without']] },
    { tag: 'PROBLEM', n: 'Rollback rules', h: 'A checked exception commits',
      p: ['By default Spring rolls back for `RuntimeException` and `Error`. With a **checked** exception it commits. The second program: `checked exception: OutOfStock, stored [checked]`. The idea comes from the EJB days: a checked exception is an expected business result, not a failure. Today hardly anyone expects that, and half-finished operations remain in the database.',
        'Remedies: `rollbackFor = OutOfStock.class` or `rollbackFor = Exception.class` on the annotation; for the whole application `@EnableTransactionManagement(rollbackOn = RollbackOn.ALL_EXCEPTIONS)` since Spring 6.2; or simply throw only unchecked exceptions in the domain. `noRollbackFor` is the counterpart. If several rules fit, the one closest to the thrown class wins; at a tie, the rollback rule.'],
      c: ['warn', 'Unchecked → rollback. Checked → commit, unless you say otherwise.'], bad: ['db'], on: ['proxy'], f: [['proxy', 'db', 'bad', 'COMMIT despite exception']], o: { mem: { c: ['RuntimeException → rollback', 'Error → rollback', 'Exception → commit'], hl: [2] } }, note: '@Transactional(rollbackFor = Exception.class)', m: ['throws OutOfStock', 'commit!', '[checked]'], v: 'rollbackOn: Spring 6.2' },
    { tag: 'CONCEPT', n: 'By hand', h: 'setRollbackOnly and programmatic transactions',
      p: ['Sometimes there is no exception, but the result says “no”: a `Result` object, a refused payment. `TransactionAspectSupport.currentTransactionStatus().setRollbackOnly()` discards everything while the method returns normally. This only works for the one that began the transaction; whoever does it in a joined method causes the `UnexpectedRollbackException` further out.',
        'The `TransactionTemplate` makes the boundaries visible: `tx.execute(status -> …)`. It is right when only a **part** of a method should be transactional: first the remote call, then the short transaction. It works without a proxy, so with private methods and calls within the class too. Settings such as propagation, isolation and timeout are properties of the template; create one template per setting.'],
      c: ['tip', 'TransactionTemplate: visible boundaries, no proxy, ideal for short sections.'], on: ['outer', 'db'], o: { mem: { c: ['remote call (no tx)', 'tx.execute(…)', 'send answer (no tx)'], hl: [1] } }, note: 'Integer rows = tx.execute(status -> { db.update(…); return count(); });', m: ['execute(…)', 'begin … commit', 'return value'] },
    { tag: 'THEORY', n: 'Isolation', h: 'What you see of the others',
      p: ['`isolation` is passed to the database. `DEFAULT` means: whatever the database has set, READ_COMMITTED for PostgreSQL and Oracle, REPEATABLE_READ for MySQL. **READ_COMMITTED**: only committed data, but the same query may give different results within a transaction. **REPEATABLE_READ**: rows you have read stay the same. **SERIALIZABLE**: the result is as if everything had run one after the other.',
        'Higher levels do not wait politely, they fail: PostgreSQL ends one of the two transactions with a serialization error (`40001`), which Spring turns into a `ConcurrencyFailureException`. So whoever uses them must **repeat** the whole transaction. A joined method cannot change the level any more; its setting is silently ignored unless `validateExistingTransaction` is set.'],
      c: ['key', 'A higher isolation level always comes with a retry around the whole transaction.'], on: ['db'], o: { mem: { c: ['READ_COMMITTED', 'REPEATABLE_READ', 'SERIALIZABLE + retry'], hl: [0] } }, note: '@Transactional(isolation = Isolation.SERIALIZABLE)', m: ['settings()', 'serializable = true', 'retry on 40001'], hub: [['sql', 'isolation-levels']],
      table: [['Level', 'Dirty read', 'Non-repeatable read', 'Phantom'], ['READ_COMMITTED', 'no', 'possible', 'possible'], ['REPEATABLE_READ', 'no', 'no', 'depends on the database'], ['SERIALIZABLE', 'no', 'no', 'no']] },
    { tag: 'CASE', n: 'Lost update', h: 'READ_COMMITTED does not protect your counter',
      p: ['Two requests read stock 1, both check `stock > 0`, both write 0 and sell the last item twice. READ_COMMITTED permits this. Raising the isolation level is one answer, but usually not the best one. Three others are cheaper and clearer.',
        '**Atomic update**: `update item set stock = stock - 1 where id = ? and stock > 0`, then check whether one row was affected. **Optimistic**: `@Version`; the loser gets an exception and repeats or reports a conflict. **Pessimistic**: `@Lock(PESSIMISTIC_WRITE)` on the query method, that is `select … for update`; the second one waits. The first for counters, the second for people editing forms, the third for short operations with high competition.'],
      c: ['key', 'Counter: atomic update. Form: @Version. Hot row with logic: for update.'], bad: ['db'], on: ['inner'], o: { mem: { c: ['A reads 1', 'B reads 1', 'A writes 0', 'B writes 0 ✗'], hl: [3] } }, note: 'update item set stock = stock - 1 where id = :id and stock > 0   // 1 row or 0', m: ['2 buyers', 'READ_COMMITTED', 'sold twice'], hub: [['sys', 'weak-isolation'], ['sql', 'locking-deadlocks']] },
    { tag: 'CONCEPT', n: 'readOnly', h: 'A hint, not a lock',
      p: ['`readOnly = true` does three things. Hibernate sets the flush mode to manual: no dirty checking, no snapshots, so less memory and work with many entities. The JDBC driver gets `connection.setReadOnly(true)`; PostgreSQL then really refuses writes, H2 and others ignore it. And a routing data source can send the query to a replica.',
        'So it is not a reliable protection. With Hibernate a changed field is silently **not** written, without an exception: the next lesson shows it. If a `readOnly` method is called within a writing transaction, it joins and the flag has no effect. A good pattern: `@Transactional(readOnly = true)` on the service class, and a plain `@Transactional` on the writing methods. The annotation closest to the method wins.'],
      c: ['key', 'readOnly = less work for Hibernate and possibly a replica. No guarantee against writing.'], on: ['proxy', 'db'], o: { mem: { c: ['flush: manual', 'driver: read only', 'routing: replica'], hl: [0] } }, note: '@Service @Transactional(readOnly = true) class OrderService { … @Transactional public void place(…) }', m: ['view(1)', 'read only', 'no dirty checking'] },
    { tag: 'CONCEPT', n: 'timeout', h: 'The deadline is checked, not enforced',
      p: ['`timeout = 5` means five seconds from the beginning. But nobody interrupts your method. The remaining time is given to **each statement** as a query timeout, and with the next statement after the deadline a `TransactionTimedOutException` follows. The program sleeps for 1.2 seconds with a limit of 1: the second `insert` fails, everything is rolled back.',
        'A method that hangs in a remote call or a calculation therefore holds its connection as long as it likes. The timeout helps against slow queries, not against slow code. In addition set limits in the database, such as `idle_in_transaction_session_timeout` and `lock_timeout` in PostgreSQL, and `leakDetectionThreshold` in HikariCP, which reports connections that are kept for too long.'],
      c: ['warn', 'timeout does not stop a sleeping or waiting method. It makes the next statement fail.'], on: ['db'], bad: ['inner'], o: { mem: { c: ['0 s insert ✓', 'sleep 1.2 s', 'insert ✗ timed out'], hl: [2] } }, note: 'spring.transaction.default-timeout=10s', m: ['timeout = 1', '1.2 s', '[]'] },
    { tag: 'INTERVIEW', n: 'In the interview', h: 'REQUIRED, REQUIRES_NEW, NESTED: tell a story',
      p: ['Do not list, tell with an example: “An import of 1000 lines. If all or nothing should count: `REQUIRED`. If bad lines should be skipped and the good ones stored at the end together: `NESTED`, a savepoint per line. If each line counts by itself: `REQUIRES_NEW`, or better a loop **outside** the transaction with one transaction per line, as then only one connection is needed.”',
        'Then come: “What happens if the inner exception is caught?” rollback-only and `UnexpectedRollbackException`. “When is there no rollback?” With checked exceptions. “Is `readOnly` a guarantee?” No. “Where do you put the annotation?” On public service methods, as short as possible. “How do you repeat after a serialization error?” Outside the transaction: the retry must surround the transaction proxy.'],
      c: ['key', 'For each propagation answer two questions: inner fails, what remains? Outer fails, what remains?'], on: ['proxy', 'outer', 'inner', 'db'], o: { mem: { c: ['REQUIRED: all gone', 'NESTED: part gone', 'REQUIRES_NEW: independent'], hl: [0, 1, 2] } }, note: '@Retryable around @Transactional, never inside', m: ['1000 lines', 'which one?', 'tell the outcome'],
      table: [['', 'Inner fails, caught', 'Outer fails afterwards'], ['REQUIRED', 'everything gone', 'everything gone'], ['NESTED', 'only inner gone', 'everything gone'], ['REQUIRES_NEW', 'only inner gone', 'inner remains']] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['A transaction is a connection bound to a thread. `REQUIRED` shares it, and an inner failure marks the whole. `REQUIRES_NEW` takes a second connection, `NESTED` a savepoint. Checked exceptions commit by default.',
        'Isolation above READ_COMMITTED needs a retry; for counters an atomic update is better. `readOnly` is a hint, `timeout` is checked only at the next statement. For short sections in the middle of a method take the `TransactionTemplate`.'],
      c: ['key', 'Before each @Transactional ask: who begins, who commits, and what happens on which exception?'], on: ['proxy', 'outer', 'inner', 'db'], o: { mem: { c: ['REQUIRED', 'rollbackFor', 'READ_COMMITTED', 'readOnly', 'short'], hl: [0, 4] } }, note: '@Transactional(propagation, isolation, rollbackFor, readOnly, timeout)', m: ['begin?', 'commit?', 'which exception?'],
      table: [['Goal', 'Setting'], ['one business operation', 'REQUIRED on the service'], ['entry survives a rollback', 'REQUIRES_NEW'], ['skip a part', 'NESTED (JDBC)'], ['must be part of something', 'MANDATORY'], ['checked exceptions roll back', 'rollbackFor / rollbackOn'], ['only reading', 'readOnly = true']] },
  ],
  code: { title: 'JAVA', name: 'Propagation.java', note: 'All seven propagations: who begins, who fails, and what is stored at the end.', lib: 'Spring JDBC 7.1 (spring-tx, H2)', src: `import java.util.*;
import javax.sql.DataSource;
import org.springframework.context.annotation.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.jdbc.support.JdbcTransactionManager;
import org.springframework.transaction.*;
import org.springframework.transaction.annotation.*;
import org.springframework.transaction.support.TransactionSynchronizationManager;

class Inner {                                                        // one method per propagation
  private final JdbcClient db;
  Inner(JdbcClient db) { this.db = db; }

  private void work(String who, boolean fail) {
    System.out.println("    " + who + ": transaction " + TransactionSynchronizationManager.isActualTransactionActive()
        + ", name " + TransactionSynchronizationManager.getCurrentTransactionName());
    db.sql("insert into log values (?)").param(who).update();
    if (fail) throw new IllegalStateException(who + " fails");
  }

  @Transactional public void required(boolean fail) { work("required", fail); }
  @Transactional(propagation = Propagation.REQUIRES_NEW) public void requiresNew(boolean fail) { work("requiresNew", fail); }
  @Transactional(propagation = Propagation.NESTED) public void nested(boolean fail) { work("nested", fail); }
  @Transactional(propagation = Propagation.SUPPORTS) public void supports(boolean fail) { work("supports", fail); }
  @Transactional(propagation = Propagation.NOT_SUPPORTED) public void notSupported(boolean fail) { work("notSupported", fail); }
  @Transactional(propagation = Propagation.MANDATORY) public void mandatory(boolean fail) { work("mandatory", fail); }
  @Transactional(propagation = Propagation.NEVER) public void never(boolean fail) { work("never", fail); }
}

class Outer {
  private final JdbcClient db;
  Outer(JdbcClient db) { this.db = db; }

  @Transactional public void run(java.util.function.Consumer<Boolean> inner, boolean innerFails, boolean outerFails) {
    db.sql("insert into log values ('outer')").update();
    try { inner.accept(innerFails); }
    catch (IllegalStateException e) { System.out.println("    outer caught: " + e.getMessage()); }
    if (outerFails) throw new IllegalArgumentException("outer fails");
  }
}

@Configuration
@EnableTransactionManagement
class Config {
  @Bean DataSource dataSource() { return new DriverManagerDataSource("jdbc:h2:mem:tx;DB_CLOSE_DELAY=-1"); }
  @Bean JdbcClient jdbcClient(DataSource ds) { return JdbcClient.create(ds); }
  @Bean PlatformTransactionManager transactionManager(DataSource ds) { return new JdbcTransactionManager(ds); }
  @Bean Inner inner(JdbcClient db) { return new Inner(db); }
  @Bean Outer outer(JdbcClient db) { return new Outer(db); }
}

public class Main {
  static JdbcClient db;

  static void show(String title, Runnable action) {
    db.sql("delete from log").update();
    System.out.println(title);
    try { action.run(); } catch (RuntimeException e) { System.out.println("    caller sees " + e.getClass().getSimpleName()); }
    System.out.println("    stored: " + db.sql("select who from log").query(String.class).list());
  }

  public static void main(String[] args) {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
      db = ctx.getBean(JdbcClient.class);
      db.sql("create table log (who varchar(20))").update();
      Inner in = ctx.getBean(Inner.class);
      Outer out = ctx.getBean(Outer.class);
      show("REQUIRED, inner fails, outer catches", () -> out.run(in::required, true, false));
      show("REQUIRES_NEW, inner fails, outer catches", () -> out.run(in::requiresNew, true, false));
      show("REQUIRES_NEW, outer fails", () -> out.run(in::requiresNew, false, true));
      show("NESTED, inner fails, outer catches", () -> out.run(in::nested, true, false));
      show("NESTED, outer fails", () -> out.run(in::nested, false, true));
      show("SUPPORTS without a caller transaction", () -> in.supports(true));
      show("NOT_SUPPORTED, outer fails", () -> out.run(in::notSupported, false, true));
      show("MANDATORY without a transaction", () -> in.mandatory(false));
      show("NEVER inside a transaction", () -> out.run(in::never, false, false));
    }
  }
}`, out: `REQUIRED, inner fails, outer catches
    required: transaction true, name Outer.run
    outer caught: required fails
    caller sees UnexpectedRollbackException
    stored: []
REQUIRES_NEW, inner fails, outer catches
    requiresNew: transaction true, name Inner.requiresNew
    outer caught: requiresNew fails
    stored: [outer]
REQUIRES_NEW, outer fails
    requiresNew: transaction true, name Inner.requiresNew
    caller sees IllegalArgumentException
    stored: [requiresNew]
NESTED, inner fails, outer catches
    nested: transaction true, name Outer.run
    outer caught: nested fails
    stored: [outer]
NESTED, outer fails
    nested: transaction true, name Outer.run
    caller sees IllegalArgumentException
    stored: []
SUPPORTS without a caller transaction
    supports: transaction false, name Inner.supports
    caller sees IllegalStateException
    stored: [supports]
NOT_SUPPORTED, outer fails
    notSupported: transaction false, name Inner.notSupported
    caller sees IllegalArgumentException
    stored: [notSupported]
MANDATORY without a transaction
    caller sees IllegalTransactionStateException
    stored: []
NEVER inside a transaction
    caller sees IllegalTransactionStateException
    stored: []` },
  codes: [
    { title: 'JAVA', name: 'RollbackRules.java', note: 'Which exception rolls back? Plus isolation, readOnly, timeout and the TransactionTemplate.', lib: 'Spring JDBC 7.1 (spring-tx, H2)', src: `import java.io.IOException;
import java.sql.Connection;
import javax.sql.DataSource;
import org.springframework.context.annotation.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.jdbc.support.JdbcTransactionManager;
import org.springframework.transaction.*;
import org.springframework.transaction.annotation.*;
import org.springframework.transaction.interceptor.TransactionAspectSupport;
import org.springframework.transaction.support.*;

class OutOfStock extends Exception { OutOfStock() { super("out of stock"); } }

class Bookings {
  private final JdbcTemplate db;
  Bookings(JdbcTemplate db) { this.db = db; }

  @Transactional public void unchecked() { insert("unchecked"); throw new IllegalStateException(); }
  @Transactional public void checked() throws OutOfStock { insert("checked"); throw new OutOfStock(); }
  @Transactional(rollbackFor = OutOfStock.class) public void checkedWithRule() throws OutOfStock { insert("rule"); throw new OutOfStock(); }
  @Transactional(noRollbackFor = IllegalStateException.class) public void tolerated() { insert("tolerated"); throw new IllegalStateException(); }

  @Transactional public void byHand() {
    insert("byHand");
    TransactionAspectSupport.currentTransactionStatus().setRollbackOnly();        // no exception for the caller
  }

  @Transactional(isolation = Isolation.SERIALIZABLE, readOnly = true, timeout = 5)
  public String settings() {
    int level = db.execute((Connection c) -> c.getTransactionIsolation());
    return "serializable=" + (level == Connection.TRANSACTION_SERIALIZABLE) + ", readOnly=" + TransactionSynchronizationManager.isCurrentTransactionReadOnly();
  }

  @Transactional(timeout = 1) public void slow() throws InterruptedException {
    insert("slow-1");
    Thread.sleep(1200);                                              // nobody interrupts this
    insert("slow-2");                                                // the next statement notices the deadline
  }

  private void insert(String what) { db.update("insert into booking values (?)", what); }
}

@Configuration
@EnableTransactionManagement
class Config {
  @Bean DataSource dataSource() { return new DriverManagerDataSource("jdbc:h2:mem:rules;DB_CLOSE_DELAY=-1"); }
  @Bean JdbcTemplate jdbcTemplate(DataSource ds) { return new JdbcTemplate(ds); }
  @Bean PlatformTransactionManager transactionManager(DataSource ds) { return new JdbcTransactionManager(ds); }
  @Bean Bookings bookings(JdbcTemplate db) { return new Bookings(db); }
}

public class Main {
  interface Action { void run() throws Exception; }

  static void show(String title, JdbcTemplate db, Action a) {
    db.update("delete from booking");
    String end = "returned";
    try { a.run(); } catch (Exception e) { end = e.getClass().getSimpleName(); }
    System.out.println(title + ": " + end + ", stored " + db.queryForList("select what from booking", String.class));
  }

  public static void main(String[] args) {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
      var db = ctx.getBean(JdbcTemplate.class);
      db.execute("create table booking (what varchar(20))");
      var b = ctx.getBean(Bookings.class);
      show("RuntimeException", db, b::unchecked);
      show("checked exception", db, b::checked);
      show("rollbackFor", db, b::checkedWithRule);
      show("noRollbackFor", db, b::tolerated);
      show("setRollbackOnly", db, b::byHand);
      show("timeout", db, b::slow);
      System.out.println(b.settings());

      var tx = new TransactionTemplate(ctx.getBean(PlatformTransactionManager.class));      // the same without annotations
      tx.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
      Integer rows = tx.execute(status -> { db.update("insert into booking values ('t')"); return db.queryForObject("select count(*) from booking", Integer.class); });
      System.out.println("template: " + rows);
    }
  }
}`, out: `RuntimeException: IllegalStateException, stored []
checked exception: OutOfStock, stored [checked]
rollbackFor: OutOfStock, stored []
noRollbackFor: IllegalStateException, stored [tolerated]
setRollbackOnly: returned, stored []
timeout: TransactionTimedOutException, stored []
serializable=true, readOnly=true
template: 1` },
    { title: 'JAVA', name: 'MiniTx.java', note: 'REQUIRED and REQUIRES_NEW in plain Java: a ThreadLocal, a list of writes and a mark.', src: `import java.util.*;

/** What @Transactional does, without Spring: a manager, a thread-bound state, propagation. */
class MiniTx {
  static class Tx { final List<String> writes = new ArrayList<>(); boolean rollbackOnly; }
  static final List<String> database = new ArrayList<>();
  private static final ThreadLocal<Tx> CURRENT = new ThreadLocal<>();

  static void write(String row) {
    Tx tx = CURRENT.get();
    if (tx == null) database.add(row); else tx.writes.add(row);      // without a transaction: immediately final
  }

  static void required(Runnable work) {
    Tx outer = CURRENT.get();
    if (outer == null) { inNew(work); return; }
    try { work.run(); }                                              // join in: no commit here
    catch (RuntimeException e) { outer.rollbackOnly = true; throw e; }
  }

  static void requiresNew(Runnable work) {
    Tx suspended = CURRENT.get();
    try { inNew(work); } finally { CURRENT.set(suspended); }
  }

  private static void inNew(Runnable work) {
    Tx tx = new Tx();
    CURRENT.set(tx);
    try {
      work.run();
      if (tx.rollbackOnly) throw new IllegalStateException("UnexpectedRollback: marked as rollback-only");
      database.addAll(tx.writes);                                    // commit
    } finally { CURRENT.remove(); }                                  // without commit the writes are simply forgotten
  }
}

public class Main {
  static void order(boolean newTx) {
    MiniTx.write("order");
    Runnable audit = () -> { MiniTx.write("audit"); throw new RuntimeException("audit down"); };
    try { if (newTx) MiniTx.requiresNew(audit); else MiniTx.required(audit); }
    catch (RuntimeException e) { System.out.println("  caught: " + e.getMessage()); }
    MiniTx.write("mail");
  }

  static void run(String title, Runnable r) {
    MiniTx.database.clear();
    System.out.println(title);
    try { MiniTx.required(r); System.out.println("  committed"); }
    catch (RuntimeException e) { System.out.println("  " + e.getMessage()); }
    System.out.println("  database: " + MiniTx.database);
  }

  public static void main(String[] args) {
    run("inner REQUIRED", () -> order(false));
    run("inner REQUIRES_NEW", () -> order(true));
    MiniTx.database.clear();
    order(false);
    System.out.println("no outer transaction: " + MiniTx.database);
  }
}`, out: `inner REQUIRED
  caught: audit down
  UnexpectedRollback: marked as rollback-only
  database: []
inner REQUIRES_NEW
  caught: audit down
  committed
  database: [order, mail]
  caught: audit down
no outer transaction: [order, mail]` },
  ],
  quiz: [
    ['Outer and inner method are both REQUIRED. The inner one throws a RuntimeException, the outer one catches it and returns. What happens?', ['Commit of everything', 'Only the inner part is rolled back', 'Rollback of everything and UnexpectedRollbackException', 'Commit, but a warning in the log'], 2, 'The shared transaction was marked as rollback-only.'],
    ['A `@Transactional` method throws an `IOException`. What does Spring do by default?', ['Commit', 'Rollback', 'Retry', 'It depends on the database'], 0, 'Only RuntimeException and Error lead to a rollback unless rollbackFor is set.'],
    ['What is the danger of REQUIRES_NEW under load?', ['It is not standardised', 'It deletes the outer transaction', 'It ignores exceptions', 'Each thread needs two connections, the pool can lock up'], 3, 'The outer transaction keeps its connection while the inner one waits for another.'],
  ],
  cheat: ['REQUIRED: join or begin; inner failure marks rollback-only.', 'REQUIRES_NEW: second connection, own commit.', 'NESTED: savepoint, not with JPA by default.', 'MANDATORY / NEVER / SUPPORTS / NOT_SUPPORTED.', 'Rollback: RuntimeException, Error. Checked: commit → rollbackFor.', 'Higher isolation = retry around the transaction.', 'readOnly: no dirty checking, maybe a replica.', 'timeout is noticed at the next statement.'],
}),
'transaction-pitfalls': lesson({
  min: 23,
  learn: ['Recognise when @Transactional silently does nothing', 'Repair self-invocation in four ways', 'Draw the boundary so that no remote call lies inside', 'Send mails and events only after the commit', 'Explain LazyInitializationException and open-in-view', 'Find accidental writes and missing writes'],
  met: ['Code', 'What you think', 'What happens'],
  boxes: [['caller', 'Caller', 'user', 'controller, job'], ['proxy', 'Proxy', 'shield', 'starts the transaction'], ['bean', 'Your bean', 'code', 'this.save()'], ['db', 'Database', 'db', 'locks, connections']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'STATE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The annotation is there, the transaction is not',
      p: ['`importAll()` calls `save()` for each line, and `save()` carries `@Transactional`. The code compiles, the tests are green, the review praises the clean separation. In production a line fails in the middle, and half of its changes are stored. There never was a transaction. Spring did not report that either, because from its point of view nothing was wrong.',
        'This is the unpleasant property of transactions by annotation: a mistake is **silent**. This lesson collects the cases in which the transaction is missing, too large, rolled back unexpectedly or writes something you did not want. All of them can be derived from two sentences: the proxy starts the transaction, and it is bound to the thread.'],
      c: ['key', 'Two sentences explain almost everything: the proxy starts it, the thread carries it.'], on: ['caller'], bad: ['bean'], o: { mem: { c: ['@Transactional ✓', 'compiles ✓', 'tests ✓', 'transaction ✗'], hl: [3] } }, note: 'public void importAll() { for (Line l : lines) save(l); }   // this.save(l)', m: ['importAll()', 'a tx per line', 'none'] },
    { tag: 'PROBLEM', n: 'Self-invocation', h: 'this.save() does not go through the proxy',
      p: ['The caller holds the proxy. It starts the transaction and calls your object. From there on `this` is the **object**, not the proxy. A call to `save()` within the class is an ordinary Java call, and no interceptor sees it. The program prints `from outside: transaction=true` and `self-invocation: transaction=false`. The third program shows the same with a hand-made proxy.',
        'The same holds for `@Cacheable`, `@Async`, `@Retryable`, `@PreAuthorize`: everything that works through proxies. The reverse case is harmless: if `importAll()` is transactional itself, the inner calls run in its transaction; only their **own** settings, such as `REQUIRES_NEW` or `readOnly`, are ignored. And exactly this is overlooked most often.'],
      c: ['warn', 'Calls within the same class ignore every proxy annotation of the called method.'], on: ['caller', 'proxy'], bad: ['bean'], f: [['caller', 'proxy', 'good', 'importAll()'], ['bean', 'bean', 'bad', 'this.save()']], o: { mem: { c: ['proxy → importAll', 'this → save', 'no BEGIN'], hl: [2] } }, note: 'TransactionSynchronizationManager.isActualTransactionActive()   // false', m: ['viaThis()', 'transaction', 'none'] },
    { tag: 'SOLUTION', n: 'Four repairs', h: 'Another bean is usually the best',
      p: ['**1. A second bean**: move `save` to `LineImporter`; the call goes through its proxy. This is mostly also the better design, since the two methods have different tasks. **2. TransactionTemplate**: `tx.executeWithoutResult(s -> save(l))`; explicit, without a proxy. **3. The transaction one level higher**: put `@Transactional` on `importAll`, if all or nothing is what you want.',
        '**4. Inject yourself**: a constructor parameter of your own type leads to a circular dependency; with `@Lazy` or `ObjectProvider` it works, but every reader stumbles over it. `AopContext.currentProxy()` with `exposeProxy = true` is the same in ugly. AspectJ weaving removes the problem entirely, at the price of a changed build. Take 1 or 2.'],
      c: ['tip', 'First choice: a second bean. Second: TransactionTemplate.'], on: ['proxy', 'bean', 'db'], f: [['bean', 'proxy', 'good', 'other bean']], o: { mem: { c: ['1. second bean', '2. TransactionTemplate', '3. one level higher', '4. self (@Lazy)'], hl: [0, 1] } }, note: 'for (Line l : lines) lineImporter.save(l);   // through its proxy', m: ['viaTemplate()', 'transaction', 'true'] },
    { tag: 'THEORY', n: 'Which methods', h: 'private, final, static: not reachable',
      p: ['A CGLIB proxy is a **subclass** of your bean. It can override only what Java allows to be overridden. `private` and `static` methods are ignored silently. A `final` method is even worse: it is not overridden, so it runs on the proxy object itself, whose fields were never filled. The program shows it: `transaction=false, db==null true`. The result is a `NullPointerException` that nobody understands.',
        'Since Spring 6, `protected` and package-private methods work with class-based proxies, but with interface proxies only what is in the interface. Kotlin classes are `final` by default and need the `spring` plugin. Records and `final` classes cannot be proxied at all: there the start fails, which is at least honest. Rule: `@Transactional` only on `public`, non-final methods.'],
      c: ['warn', 'A final method in a proxied bean sees null fields. Never final in Spring beans.'], bad: ['proxy'], o: { mem: { c: ['public ✓', 'protected ✓ (class proxy)', 'private ✗', 'static ✗', 'final ✗ + null fields'], hl: [4] } }, note: '@Transactional public final String finalMethod()   // db == null', m: ['final method', 'transaction', 'NullPointer'], v: 'protected: Spring 6' },
    { tag: 'PROBLEM', n: 'Swallowed', h: 'Catch, log, carry on: two different disasters',
      p: ['If you catch an exception **inside** the transactional method, the proxy sees nothing and commits. The half-finished work remains. If you catch the exception of **another** transactional method, it has already marked the common transaction, and at the end you get `Transaction rolled back because it has been marked as rollback-only`, thrown at a place where nothing failed.',
        'Which one applies? Ask whether the exception passed through a proxy on its way to your `catch`. To find the cause in the second case, look for the **first** exception in the log, not for the `UnexpectedRollbackException`. Clean solutions: let it pass; decide before the call whether it is possible; or give the inner method its own transaction. And never catch a database exception in order to go on in the same transaction: PostgreSQL refuses every further statement in it.'],
      c: ['key', 'Caught before the proxy: commit. Caught after a proxy: rollback-only.'], bad: ['bean', 'db'], f: [['proxy', 'bean', 'bad', 'marked']], o: { mem: { c: ['catch inside → commit', 'catch after a proxy → rollback-only'], hl: [0, 1] } }, note: 'ERROR: current transaction is aborted, commands ignored until end of transaction block', m: ['swallow()', 'order stored', '0 rows'] },
    { tag: 'CASE', n: 'Too large', h: 'A payment call inside the transaction',
      p: ['`@Transactional placeOrder`: store the order, call the payment provider, store the result. As long as the provider answers in 200 ms, all is well. When it needs 10 seconds, each request keeps its connection for 10 seconds. With 10 connections in the pool the application manages **one order per second**; after that everything waits, including pages that have nothing to do with payments.',
        'And it is not even correct: if the payment succeeds and the commit fails, the customer has paid without an order. HTTP cannot be rolled back. The pattern: transaction 1 stores `PENDING` with an idempotency key; the call runs without a transaction; transaction 2 stores `PAID` or `FAILED`; a job clarifies entries that stay `PENDING`. Each part is short, and each interruption leaves an explainable state.'],
      c: ['key', 'No HTTP, no mail, no waiting for people within a transaction.'], bad: ['db'], on: ['bean'], f: [['bean', 'db', 'bad', '10 s connection held']], o: { mem: { c: ['tx 1: PENDING', 'HTTP (no tx)', 'tx 2: PAID'], hl: [1] } }, note: '10 connections ÷ 10 s = 1 order per second', m: ['provider slow', 'only orders slow', 'everything stands'], hub: [['sys', 'sagas-outbox']] },
    { tag: 'CONCEPT', n: 'After commit', h: '“Your order is confirmed” for an order that does not exist',
      p: ['If the mail is sent in the transaction and it rolls back afterwards, the customer has a confirmation for nothing. With a message to another service it is worse: that service reads the order **before** the commit and does not find it. So side effects belong after the commit. `@TransactionalEventListener(phase = AFTER_COMMIT)` does that: the event is published in the transaction, the listener waits.',
        'The program shows: `mail for A1` comes after `end of method A1`; for A2 no mail. Three subtleties: without a transaction the listener is **not** called, unless `fallbackExecution = true`. In the listener the old transaction is over, so writes need `REQUIRES_NEW`. And if the process dies between commit and mail, the mail is lost. If that is unacceptable, take an **outbox** table.'],
      c: ['key', 'Publish the event inside, act after the commit. If nothing may be lost: outbox.'], on: ['proxy', 'bean'], f: [['bean', 'proxy', 'good', 'publishEvent'], ['proxy', 'caller', 'good', 'commit, then mail']], o: { mem: { c: ['insert', 'publishEvent', 'commit', 'listener: mail'], hl: [2, 3] } }, note: '@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT) void on(OrderPlaced e)', m: ['place(A2) fails', 'mail sent', 'no mail'], hub: [['kafka', 'outbox']] },
    { tag: 'THEORY', n: 'Threads', h: 'A new thread is outside',
      p: ['The transaction lies in a `ThreadLocal`. A new thread, an `@Async` method, a `parallelStream` or `CompletableFuture.supplyAsync` do not see it: `in a new thread: transaction=false`. Their statements run on other connections and are committed at once. They do not even see the rows the first thread has just inserted, since these are not committed yet. Virtual threads change nothing about this.',
        'Entities too must not be passed to another thread: a persistence context is not thread-safe, and lazy fields fail. Pass ids or records. An `@Async` method may carry its own `@Transactional`, which then begins in the new thread. In reactive code everything is different: there the transaction is in the Reactor context, and `TransactionalOperator` or a `Mono` return type take over.'],
      c: ['warn', 'parallelStream in a transactional method: each thread writes on its own, without rollback.'], on: ['db'], bad: ['bean'], o: { mem: { c: ['thread 1: tx, conn 1', 'thread 2: no tx, conn 2'], hl: [1] } }, note: 'lines.parallelStream().forEach(repo::save);   // each save commits by itself', m: ['new Thread', 'joins', 'transaction=false'] },
    { tag: 'PROBLEM', n: 'Lazy', h: 'LazyInitializationException: the session is closed',
      p: ['`service.entity(1)` returns an `Order`. After the transaction the session is closed. In the controller or while creating JSON somebody calls `items`, and Hibernate cannot load any more: `LazyInitializationException`. It is not a mapping mistake; it says: **you access data outside the boundary in which you wanted to load it**.',
        'Bad repairs: `EAGER` everywhere loads too much everywhere; `Hibernate.initialize` scattered around hides the N+1; `hibernate.enable_lazy_load_no_trans` opens a new session per access. Good ones: load exactly what the use case needs, with `join fetch` or an entity graph, and convert to a record **inside** the service. `service.view(1)` does it with a single query and returns something that has nothing lazy left.'],
      c: ['key', 'Entities stay in the service. Records go out.'], bad: ['caller'], on: ['bean'], f: [['bean', 'caller', 'bad', 'entity, lazy']], o: { mem: { c: ['entity → items ✗', 'OrderView(customer, items) ✓'], hl: [1] } }, note: 'return new OrderView(o.customer, List.copyOf(o.items));', m: ['order.items', 'a list', 'exception'] },
    { tag: 'TRADE-OFF', n: 'Open in view', h: 'Boot hides the exception, and shows the bill later',
      p: ['`spring.jpa.open-in-view` is `true` by default; Boot prints a warning at the start. An interceptor keeps the session open until the response has been written. The exception disappears, and lazy fields are loaded while the JSON is being created: outside any service, outside a transaction, one query per field. The second program imitates it: `the template asks for items now`, and the `select` follows.',
        'The price: N+1 in the JSON converter, where nobody looks for it, and the database connection stays occupied during the remote calls and slow clients of this request. For server-rendered pages with little traffic it is comfortable. For APIs set `spring.jpa.open-in-view=false` on the **first day** of the project; later it uncovers a hundred places at once.'],
      c: ['tip', 'New project: spring.jpa.open-in-view=false right away.'], bad: ['db'], on: ['caller'], f: [['caller', 'db', 'bad', 'SELECT during JSON']], o: { mem: { c: ['controller', 'service (tx)', 'JSON → select', 'JSON → select'], hl: [2, 3] } }, note: 'spring.jpa.open-in-view=false', m: ['GET /orders/1', '1 query', '1 + N in the JSON'],
      table: [['', 'open-in-view = true', '= false'], ['lazy field in JSON', 'loads quietly', 'exception'], ['connection held', 'up to the end of the response', 'only during the service'], ['N+1', 'hidden', 'noticed early'], ['good for', 'small server-rendered pages', 'APIs']] },
    { tag: 'PROBLEM', n: 'Writes unasked', h: 'A setter for display ends in the database',
      p: ['`accidentalChange` loads an order and masks the name so that it is not shown in full. No `save` anywhere. But the entity is managed, the transaction writes, so an `UPDATE` follows at commit: the customer is now called `ASHA (masked for display)`. Formatting, trimming, sorting a list in place: everything that touches the object is a change.',
        'The reverse case: `readOnlyChange` changes the name with `readOnly = true`, and **nothing** happens: no update, no error. Somebody added the flag at class level, and since then one method no longer stores anything. Protection: views as records, so that nothing is changed on entities for display; entities without public setters, but with methods such as `rename(…)`; and tests that read anew after `flush` and `clear`.'],
      c: ['warn', 'Managed entity + setter + commit = UPDATE. With readOnly: silence.'], bad: ['db', 'bean'], f: [['bean', 'db', 'bad', 'UPDATE at commit']], o: { mem: { c: ['setter for display', 'dirty checking', 'UPDATE ✗'], hl: [2] } }, note: 'orders.findById(id).orElseThrow().customer = mask(…);   // is stored', m: ['mask(name)', 'only display', 'row changed'] },
    { tag: 'CODE', n: 'Find it', h: 'How to make transactions visible',
      p: ['`logging.level.org.springframework.transaction.interceptor=TRACE` prints `Getting transaction for […]` and `Completing transaction`. If the line is missing for your method, no proxy was involved. `logging.level.org.springframework.orm.jpa.JpaTransactionManager=DEBUG` shows whether it began a new one or joined. In the debugger the stack trace is enough: is a `TransactionInterceptor` between caller and method?',
        'In tests be careful: `@Transactional` on a **test** puts everything into one transaction that is rolled back at the end. Then `REQUIRES_NEW` does not see the data, lazy loading always works, constraint errors do not appear without `flush`, and `AFTER_COMMIT` listeners never run. Tests of transaction behaviour therefore run **without** it, clean up themselves, and read the result in a new transaction.'],
      c: ['tip', 'A @Transactional test hides precisely the mistakes of this lesson.'], on: ['proxy', 'db'], o: { mem: { c: ['Getting transaction for [Orders.save]', 'Completing transaction'], hl: [0] } }, note: 'logging.level.org.springframework.transaction.interceptor=TRACE', m: ['log', 'line missing?', 'no proxy'] },
    { tag: 'INTERVIEW', n: 'In the interview', h: '“@Transactional does not work. Why?”',
      p: ['A list from frequent to rare: “1. Called within the same class. 2. Checked exception, so commit. 3. The exception was caught. 4. Method private, final or static. 5. The object was created with `new` and is not a bean. 6. The work runs in another thread. 7. Wrong transaction manager with several databases. 8. The table does not support transactions, such as MyISAM.” Whoever orders and explains them has passed.',
        'Good follow-up answers: “How do you check it?” `isActualTransactionActive()` or the trace log. “Why not simply `@Transactional` on the controller?” It would include HTTP and JSON, hold the connection longer and mix the layers. “When do you send the message?” After the commit; if it must not be lost, through an outbox table in the same transaction.'],
      c: ['key', 'First check: is there a proxy between caller and method?'], on: ['caller', 'proxy', 'bean', 'db'], o: { mem: { c: ['this', 'checked', 'caught', 'final', 'new', 'thread', 'manager'], hl: [0, 1, 2] } }, note: 'proxy? → rule? → caught? → thread? → manager?', m: ['interviewer', '8 causes', 'ordered'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['The proxy starts the transaction, so calls through `this`, private and final methods have none. The thread carries it, so new threads have none. Caught exceptions change the outcome: commit inside, rollback-only after a proxy.',
        'Keep transactions short and free of remote calls, act after the commit, give records to the outside, and switch open-in-view off. Changes to managed entities are writes, whether you intended them or not.'],
      c: ['key', 'Short, on public service methods, without foreign systems, with records at the exit.'], on: ['caller', 'proxy', 'bean', 'db'], o: { mem: { c: ['no this', 'no final', 'no HTTP', 'after commit', 'records out', 'OSIV off'], hl: [0, 2] } }, note: 'PENDING → call → PAID   ·   AFTER_COMMIT   ·   open-in-view=false', m: ['short', 'visible', 'tested'],
      table: [['Symptom', 'Look at'], ['no rollback', 'this-call, checked or caught exception'], ['UnexpectedRollbackException', 'the first exception further in'], ['NullPointerException in a bean', 'final method'], ['LazyInitializationException', 'entity outside the service'], ['pool exhausted', 'HTTP in the transaction, REQUIRES_NEW, OSIV'], ['mail without an order', 'AFTER_COMMIT missing']] },
  ],
  code: { title: 'JAVA', name: 'Pitfalls.java', note: 'Self-invocation, final methods, swallowed exceptions, threads, and an event after the commit.', lib: 'Spring JDBC 7.1 (spring-tx, H2)', src: `import java.util.*;
import javax.sql.DataSource;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.context.annotation.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.jdbc.support.JdbcTransactionManager;
import org.springframework.transaction.*;
import org.springframework.transaction.annotation.*;
import org.springframework.transaction.event.*;
import org.springframework.transaction.support.*;

record OrderPlaced(String id) { }

class Payments {
  private final JdbcTemplate db;
  Payments(JdbcTemplate db) { this.db = db; }
  @Transactional public void charge() { db.update("insert into t values ('charge')"); throw new IllegalStateException("card refused"); }
}

class Orders {
  private final JdbcTemplate db; private final Payments payments; private final ApplicationEventPublisher events; private final TransactionTemplate tx;
  Orders(JdbcTemplate db, Payments payments, ApplicationEventPublisher events, PlatformTransactionManager tm) {
    this.db = db; this.payments = payments; this.events = events; this.tx = new TransactionTemplate(tm);
  }

  static String active() { return "transaction=" + TransactionSynchronizationManager.isActualTransactionActive(); }

  public String viaThis() { return save(); }                         // this.save(): the proxy is not asked
  @Transactional public String save() { return active(); }
  public String viaTemplate() { return tx.execute(s -> active()); }  // repairs it without a second bean
  @Transactional public final String finalMethod() { return active() + ", db==null " + (db == null); }

  @Transactional public void swallow() {
    db.update("insert into t values ('order')");
    try { payments.charge(); } catch (IllegalStateException e) { System.out.println("  handled: " + e.getMessage()); }
  }

  @Transactional public void otherThread() throws InterruptedException {
    Thread t = new Thread(() -> System.out.println("  in a new thread: " + active()));
    t.start(); t.join();
  }

  @Transactional public void place(String id, boolean fail) {
    db.update("insert into t values (?)", id);
    events.publishEvent(new OrderPlaced(id));
    System.out.println("  end of method " + id);
    if (fail) throw new IllegalArgumentException();
  }
}

class Mailer {
  @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
  public void on(OrderPlaced e) { System.out.println("  mail for " + e.id()); }
}

@Configuration
@EnableTransactionManagement(proxyTargetClass = true)
class Config {
  @Bean DataSource dataSource() { return new DriverManagerDataSource("jdbc:h2:mem:pit;DB_CLOSE_DELAY=-1"); }
  @Bean JdbcTemplate jdbcTemplate(DataSource ds) { return new JdbcTemplate(ds); }
  @Bean PlatformTransactionManager transactionManager(DataSource ds) { return new JdbcTransactionManager(ds); }
  @Bean Payments payments(JdbcTemplate db) { return new Payments(db); }
  @Bean Orders orders(JdbcTemplate db, Payments p, ApplicationEventPublisher e, PlatformTransactionManager tm) { return new Orders(db, p, e, tm); }
  @Bean Mailer mailer() { return new Mailer(); }
}

public class Main {
  public static void main(String[] args) throws Exception {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
      var db = ctx.getBean(JdbcTemplate.class);
      db.execute("create table t (x varchar(20))");
      Orders orders = ctx.getBean(Orders.class);
      System.out.println("from outside: " + orders.save());
      System.out.println("self-invocation: " + orders.viaThis());
      System.out.println("TransactionTemplate: " + orders.viaTemplate());
      System.out.println("final method: " + orders.finalMethod());

      System.out.println("swallowed exception");
      try { orders.swallow(); } catch (UnexpectedRollbackException e) { System.out.println("  " + e.getMessage()); }
      System.out.println("  rows: " + db.queryForObject("select count(*) from t", Integer.class));

      System.out.println("threads");
      orders.otherThread();

      System.out.println("event after commit");
      orders.place("A1", false);
      try { orders.place("A2", true); } catch (IllegalArgumentException e) { System.out.println("  A2 rolled back, no mail"); }
    }
  }
}`, out: `from outside: transaction=true
self-invocation: transaction=false
TransactionTemplate: transaction=true
final method: transaction=false, db==null true
swallowed exception
  handled: card refused
  Transaction rolled back because it has been marked as rollback-only
  rows: 0
threads
  in a new thread: transaction=false
event after commit
  end of method A1
  mail for A1
  end of method A2
  A2 rolled back, no mail` },
  codes: [
    { title: 'JAVA', name: 'LazyAndDirty.java', note: 'Every SQL statement is printed: lazy loading outside the session, a record as the way out, and an update nobody wanted.', lib: 'Spring Data JPA 4.2 (Hibernate 7, H2)', src: `package shop;

import java.util.*;
import javax.sql.DataSource;
import jakarta.persistence.*;
import org.hibernate.resource.jdbc.spi.StatementInspector;
import org.springframework.context.annotation.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.orm.jpa.*;
import org.springframework.orm.jpa.vendor.HibernateJpaVendorAdapter;
import org.springframework.transaction.PlatformTransactionManager;
import org.hibernate.LazyInitializationException;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.*;

@Entity
@Table(name = "orders")
class Order {
  @Id Long id;
  String customer;
  @ElementCollection List<String> items = new ArrayList<>();         // lazy by default
  protected Order() { }
  Order(long id, String customer, String... items) { this.id = id; this.customer = customer; this.items.addAll(List.of(items)); }
}

record OrderView(String customer, List<String> items) { }

interface Orders extends JpaRepository<Order, Long> {
  @Query("select o from Order o left join fetch o.items where o.id = :id")
  Optional<Order> withItems(@Param("id") long id);
}

class OrderService {
  private final Orders orders;
  OrderService(Orders orders) { this.orders = orders; }

  public Order entity(long id) { return orders.findById(id).orElseThrow(); }              // leaves the transaction as an entity

  @Transactional(readOnly = true)
  public OrderView view(long id) {                                   // converts while the session is open
    Order o = orders.withItems(id).orElseThrow();
    return new OrderView(o.customer, List.copyOf(o.items));
  }

  @Transactional(readOnly = true)
  public void readOnlyChange(long id) { orders.findById(id).orElseThrow().customer = "changed"; }

  @Transactional
  public void accidentalChange(long id) { orders.findById(id).orElseThrow().customer = "ASHA (masked for display)"; }
}

@Configuration
@EnableJpaRepositories
class Config {                                                       // the part that Spring Boot writes for you
  @Bean DataSource dataSource() { return new DriverManagerDataSource("jdbc:h2:mem:shop;DB_CLOSE_DELAY=-1"); }
  @Bean LocalContainerEntityManagerFactoryBean entityManagerFactory(DataSource ds) {
    var f = new LocalContainerEntityManagerFactoryBean();
    f.setDataSource(ds);
    f.setPackagesToScan("shop");
    f.setJpaVendorAdapter(new HibernateJpaVendorAdapter());
    StatementInspector log = sql -> { if (Main.log) System.out.println("    SQL " + sql); return sql; };
    f.setJpaPropertyMap(Map.of("hibernate.hbm2ddl.auto", "create", "hibernate.session_factory.statement_inspector", log));
    return f;
  }
  @Bean PlatformTransactionManager transactionManager(EntityManagerFactory emf) { return new JpaTransactionManager(emf); }
}
@Configuration
@EnableTransactionManagement(proxyTargetClass = true)
class Services { @Bean OrderService orderService(Orders o) { return new OrderService(o); } }

public class Main {
  static boolean log;

  public static void main(String[] args) {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class, Services.class)) {
      var repo = ctx.getBean(Orders.class);
      var service = ctx.getBean(OrderService.class);
      repo.save(new Order(1, "Asha", "pen", "ink"));
      log = true;

      Order o = service.entity(1);
      try { System.out.println(o.items.size()); }
      catch (LazyInitializationException e) { System.out.println("LazyInitializationException: no session any more"); }

      System.out.println(service.view(1));

      System.out.println("one session around everything (what open-in-view does)");
      var tx = ctx.getBean(EntityManagerFactory.class);
      try (EntityManager em = tx.createEntityManager()) {
        Order inView = em.find(Order.class, 1L);
        System.out.println("  the template asks for items now");
        System.out.println("  " + inView.items);
      }

      System.out.println("readOnly");
      service.readOnlyChange(1);
      System.out.println("not readOnly");
      service.accidentalChange(1);
      log = false;
      System.out.println(repo.findById(1L).orElseThrow().customer);
    }
  }
}`, out: `    SQL select o1_0.id,o1_0.customer from orders o1_0 where o1_0.id=?
LazyInitializationException: no session any more
    SQL select o1_0.id,o1_0.customer,i1_0.Order_id,i1_0.items from orders o1_0 left join Order_items i1_0 on o1_0.id=i1_0.Order_id where o1_0.id=?
OrderView[customer=Asha, items=[pen, ink]]
one session around everything (what open-in-view does)
    SQL select o1_0.id,o1_0.customer from orders o1_0 where o1_0.id=?
  the template asks for items now
    SQL select i1_0.Order_id,i1_0.items from Order_items i1_0 where i1_0.Order_id=?
  [pen, ink]
readOnly
    SQL select o1_0.id,o1_0.customer from orders o1_0 where o1_0.id=?
not readOnly
    SQL select o1_0.id,o1_0.customer from orders o1_0 where o1_0.id=?
    SQL update orders set customer=? where id=?
ASHA (masked for display)` },
    { title: 'JAVA', name: 'SelfInvocation.java', note: 'Why `this` skips the proxy, in plain Java. Try it in the visualizer.', src: `import java.lang.annotation.*;
import java.lang.reflect.*;

@Retention(RetentionPolicy.RUNTIME) @interface Tx { }

interface Shop { void buy(); void pay(); void importAll(); }

class ShopImpl implements Shop {
  Shop self;                                                         // the proxy, set from outside
  @Override public void buy() { System.out.println("  buy"); }
  @Override @Tx public void pay() { System.out.println("  pay"); }
  @Override public void importAll() { pay(); self.pay(); }           // once direct, once through the proxy
}

public class Main {
  static Shop proxyOf(ShopImpl target) {
    return (Shop) Proxy.newProxyInstance(Shop.class.getClassLoader(), new Class<?>[] { Shop.class }, (p, m, args) -> {
      boolean tx = target.getClass().getMethod(m.getName(), m.getParameterTypes()).isAnnotationPresent(Tx.class);
      if (tx) System.out.println("  BEGIN");
      try {
        Object result = m.invoke(target, args);                      // from here on \`this\` is the target, not the proxy
        if (tx) System.out.println("  COMMIT");
        return result;
      } catch (InvocationTargetException e) {
        if (tx) System.out.println("  ROLLBACK");
        throw e.getCause();
      }
    });
  }

  public static void main(String[] args) {
    ShopImpl target = new ShopImpl();
    Shop shop = proxyOf(target);
    target.self = shop;
    System.out.println("buy()"); shop.buy();
    System.out.println("pay()"); shop.pay();
    System.out.println("importAll()"); shop.importAll();
  }
}`, out: `buy()
  buy
pay()
  BEGIN
  pay
  COMMIT
importAll()
  pay
  BEGIN
  pay
  COMMIT` },
  ],
  quiz: [
    ['`importAll()` without an annotation calls `save()` with `@Transactional(propagation = REQUIRES_NEW)` in the same class. What happens?', ['A new transaction per call', 'One common transaction', 'An exception at start-up', 'No transaction'], 3, 'this.save() bypasses the proxy, so the annotation has no effect.'],
    ['An AFTER_COMMIT listener is to write to the database. What does it need?', ['REQUIRES_NEW, since the old transaction is finished', 'Nothing', 'readOnly = true', '@Async is forbidden'], 0, 'The connection is still bound, but nobody commits any more.'],
    ['What is the main drawback of `spring.jpa.open-in-view=true` in an API?', ['Transactions become longer', 'Lazy loading fails', 'Hidden queries while creating the JSON and a connection held for longer', 'Entities become read-only'], 2, 'The N+1 problem moves to a place where nobody looks.'],
  ],
  cheat: ['this.method() → no proxy → no @Transactional, @Async, @Cacheable.', 'Repair: second bean or TransactionTemplate.', 'private, static, final: no effect; final: null fields.', 'Caught inside → commit; caught after a proxy → rollback-only.', 'No HTTP in the transaction: PENDING → call → PAID.', '@TransactionalEventListener(AFTER_COMMIT), outbox if nothing may be lost.', 'New thread = no transaction.', 'Entities stay inside, records go out; open-in-view=false.'],
}),
'migrations': lesson({
  min: 22,
  learn: ['Say why ddl-auto is not a tool for production', 'Write Flyway migrations and understand the history table', 'Compare Flyway with Liquibase', 'Repair checksum errors, failed and late migrations', 'Rename a column without downtime with expand and contract', 'Change large tables without blocking them'],
  met: ['Step', 'Database', 'Application'],
  boxes: [['repo', 'Scripts in Git', 'folder', 'V1, V2, V3 …'], ['tool', 'Flyway / Liquibase', 'gear', 'runs at start-up'], ['hist', 'History table', 'doc', 'version, checksum'], ['db', 'Schema', 'db', 'tables, indexes']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'MIGRATIONS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Which version does this database have?',
      p: ['The code lies in Git, every state can be restored. And the database? On the test system a column was added by hand, in production somebody forgot the index, and a new colleague needs a day until the application starts locally. The question “which changes are missing here?” nobody can answer with certainty.',
        'Migrations solve this with a simple idea: each change of the schema is a **numbered script in Git**, and a table in the database itself notes which ones have run. At start-up the missing ones are executed. After that every environment has the same history, and an empty database becomes a complete one in a few seconds. That also makes tests with a real database possible.'],
      c: ['key', 'The schema is code: numbered, reviewed, executed automatically, never by hand.'], on: ['repo'], bad: ['db'], o: { mem: { c: ['dev: V7', 'test: V6 + something by hand', 'prod: ?'], hl: [1, 2] } }, note: 'src/main/resources/db/migration/V7__add_index_on_orders.sql', m: ['new column', 'by hand?', 'forgotten in production'], hub: [['sql', 'liquibase-flyway']] },
    { tag: 'PROBLEM', n: 'ddl-auto', h: 'Why Hibernate should not do it',
      p: ['`spring.jpa.hibernate.ddl-auto=update` creates missing tables and columns by itself. In a prototype that is pleasant. But it never deletes anything, does not recognise a renaming (it adds a new, empty column), moves no data and creates no index you did not annotate. The result depends on which versions of the application once ran against this database.',
        '`create` and `create-drop` delete everything, and have already emptied production databases because a profile was set wrongly. Use `ddl-auto=validate` or `none` together with migrations: `validate` checks at start-up whether tables and column types fit the entities. In Boot the default is `create-drop` only for embedded databases, and `none` as soon as Flyway or Liquibase is present.'],
      c: ['warn', 'Production: ddl-auto=validate or none. Never update, never create.'], bad: ['tool', 'db'], o: { mem: { c: ['rename → new empty column', 'drop → never', 'data → never'], hl: [0] } }, note: 'spring.jpa.hibernate.ddl-auto=validate', m: ['rename field', 'second column', 'old data missing'],
      table: [['Value', 'Does', 'For'], ['create-drop', 'deletes, creates, deletes at the end', 'tests with an embedded database'], ['update', 'only adds', 'prototype'], ['validate', 'compares, fails on differences', 'production, with migrations'], ['none', 'nothing', 'production']] },
    { tag: 'CONCEPT', n: 'Flyway', h: 'The file name is the instruction',
      p: ['`V2__add_email.sql`: `V`, the version, **two** underscores, a description. Versions are compared as numbers, so 9 comes before 10; a timestamp such as `V20261222_1015__…` avoids collisions between branches. With a single underscore the file is silently ignored; `validateMigrationNaming` makes an error of it. Boot runs Flyway at start-up **before** Hibernate starts; for PostgreSQL you additionally need `flyway-database-postgresql`.',
        'The program: first start `3 executed`, second start `0 executed`. Files with `R__` are **repeatable**: they run after the versioned ones, and again whenever their content changes. That fits views, functions and reference data, which you describe completely each time. For what SQL cannot do there are Java migrations, classes named `V5__…`.'],
      c: ['key', 'V = exactly once, in order. R = again with every change, always last.'], on: ['repo', 'tool', 'db'], f: [['repo', 'tool', 'good', 'V1, V2, R'], ['tool', 'db', 'good', 'execute']], o: { mem: { c: ['V1 create customer', 'V2 add email', 'R customer names'], hl: [2] } }, note: 'V2__add_email.sql   ·   R__customer_names.sql', m: ['1st start', '3 executed', '2nd start: 0'] },
    { tag: 'THEORY', n: 'History', h: 'Checksums: what has run is unchangeable',
      p: ['`flyway_schema_history` contains for each script the version, description, **checksum**, time, duration and success. At every start Flyway compares the files with it. If someone edits `V2` afterwards, the start fails: `Migration checksum mismatch for migration version 2`. That is intended: the script has already run elsewhere, and the two databases would drift apart unnoticed.',
        'So correct a mistake with a **new** migration, V3, as in the program. Only if the script has run nowhere but on your computer may you change it and rebuild your local database. `flyway repair` rewrites the stored checksums; it is right if only a comment or a line ending has changed, and wrong as a habit. Two servers starting at the same time do no harm: Flyway takes a lock.'],
      c: ['warn', 'Never change an executed migration. Write the next one.'], on: ['hist', 'tool'], bad: ['repo'], f: [['tool', 'hist', 'good', 'compare checksum']], o: { mem: { c: ['V1 ✓ 8f3a', 'V2 ✗ changed', 'V3 = the correction'], hl: [1] } }, note: 'Migration checksum mismatch for migration version 2', m: ['V2 edited', 'unchanged', 'start fails'] },
    { tag: 'PROBLEM', n: 'It failed', h: 'Half executed: the difference between databases',
      p: ['V4 has two statements: the first adds a column, the second contains a typing error. In the program afterwards `phone exists: 1` and the history says `V4 broken false`. H2, MySQL and Oracle commit each DDL statement immediately. The schema is then half changed, and Flyway refuses every further start until you have tidied up and called `repair`.',
        'PostgreSQL and SQL Server can roll DDL back: Flyway runs each script in a transaction, and after a failure everything is as before. For the others: **one DDL statement per file**, then nothing can be half done. In PostgreSQL there is one exception: `create index concurrently` is not allowed in a transaction, so it gets its own script with `executeInTransaction=false`.'],
      c: ['key', 'PostgreSQL: DDL in a transaction. MySQL, Oracle, H2: one statement per script.'], bad: ['db', 'hist'], on: ['tool'], o: { mem: { c: ['add phone ✓ (stays)', 'typing error ✗', 'history: failed'], hl: [0, 2] } }, note: 'FlywayMigrateException → tidy up → flyway repair → migrate', m: ['V4', 'half changed', 'does not start'] },
    { tag: 'CONCEPT', n: 'Liquibase', h: 'Change sets with author, context and way back',
      p: ['Liquibase describes changes as **change sets** in a changelog: in XML, YAML, JSON or, as in the second program, in SQL with comments. An entry is identified by author, id and file, not by a number, so branches collide less often. The table is called `DATABASECHANGELOG`. The same idea as with Flyway: checksums, executed once, a lock table.',
        'What it can do in addition: **contexts** and labels (`context:demo` inserts sample data only there), **preconditions**, a **rollback** per change set, a comparison of two databases, and abstract changes such as `addColumn`, from which it makes the SQL for each database. The program executes three change sets and takes back two. The price is more concepts; the abstract form is worth it only if you support several databases.'],
      c: ['key', 'Flyway: plain SQL, simple. Liquibase: more features, more to learn. Both are fine.'], on: ['tool', 'hist'], o: { mem: { c: ['asha:1', 'ben:2', 'ben:3 (demo)'], hl: [2] } }, note: '--changeset ben:2\nalter table product add column cents int …;\n--rollback alter table product drop column cents;', m: ['rollbackCount 2', '[id, name]', 'only asha:1'],
      table: [['', 'Flyway', 'Liquibase'], ['Order by', 'version number', 'position in the changelog'], ['Format', 'SQL, Java', 'SQL, XML, YAML, JSON'], ['Rollback', 'not in the free edition', 'yes, written by you'], ['Environments', 'locations, placeholders', 'contexts, labels'], ['Several databases', 'folder per database', 'abstract changes']] },
    { tag: 'TRADE-OFF', n: 'Back?', h: 'There is no undo for deleted data',
      p: ['A rollback script for `drop column email` can create the column again, but not its content. And after a failed release hours later new data have arrived in the new format. So in production one almost always goes **forward**: a new migration repairs the problem. Undo scripts are mainly useful during development.',
        'What you really need is the ability to put the **application** back to the old version, while the schema stays new. This succeeds if every migration is compatible with the previous version of the code. That is the central rule of this lesson, and the following steps show how it is done. In addition: a tested backup and point-in-time recovery for the case that a script has destroyed data.'],
      c: ['key', 'Roll the application back, the schema forward. For that the schema must fit both versions.'], on: ['db'], o: { mem: { c: ['app v8 ✗', 'app v7 again ✓', 'schema stays V12'], hl: [2] } }, note: 'schema V12 must work with app v7 AND app v8', m: ['release fails', 'schema stays', 'old code runs'] },
    { tag: 'THEORY', n: 'Two versions', h: 'During the deployment both versions are running',
      p: ['With a rolling deployment there is a period in which old and new instances use the same database. The new one brings its migration along: it runs when the **first** new instance starts, while nine old ones are still answering. If the migration renames `full_name` to `name`, the nine fail at once: `column full_name does not exist`.',
        'The third program checks this mechanically: `rename in one step: v1 reads missing full_name`. Harmful are therefore: dropping, renaming, changing a type, adding `not null` without a default, and new constraints that old code violates. Harmless are: new tables, new nullable columns, new indexes. Hibernate also helps the wrong way here: it selects every mapped column by name.'],
      c: ['warn', 'Renaming a column in one step = downtime, even with the best rolling deployment.'], bad: ['db'], on: ['tool'], o: { mem: { c: ['v7 v7 v7 ✗', 'v8 ✓', 'rename executed'], hl: [0] } }, note: 'ERROR: column "full_name" does not exist', m: ['rename', 'only name', 'old ones fail'], hub: [['sys', 'schema-evolution']] },
    { tag: 'SOLUTION', n: 'Expand, contract', h: 'Four small steps instead of one large one',
      p: ['**Expand**: add `name` as a nullable column; app v2 writes both. **Migrate**: fill the old rows; app v3 reads `name` and still writes both. **Switch off**: `full_name` becomes nullable, app v4 no longer knows it. **Contract**: drop `full_name`, only when no v3 is running any more and going back is out of the question. Between two neighbouring steps the program always reports `ok`.',
        'These are three to four deployments for one renaming. That sounds like a lot, but each step is small, without risk and can be taken back. Often it is cheaper to leave the old name in the database: `@Column(name = "full_name") String name`. Ask first whether the renaming is worth it. If a second application reads the table, a view with the old name can build the bridge.'],
      c: ['key', 'Add → write both → fill → read the new one → stop writing the old one → drop.'], on: ['db', 'tool'], o: { mem: { c: ['1 expand', '2 backfill', '3 switch off', '4 contract'], hl: [0, 3] } }, note: 'V20 add name   ·   V21 backfill   ·   V22 full_name nullable   ·   V23 drop full_name', m: ['4 releases', 'both columns', 'never down'] },
    { tag: 'CASE', n: 'Large tables', h: 'A harmless ALTER blocks for 20 minutes',
      p: ['`alter table orders add column x int` takes milliseconds in PostgreSQL, even with a constant default. But it needs an **exclusive lock**. If a long report is reading the table, the ALTER waits, and behind it **all** other queries queue up. So set `lock_timeout = ’3s’` and let the script fail and try again rather than bring the shop to a halt.',
        '`create index` blocks writing; `create index concurrently` does not. A new foreign key or check: first `not valid`, then `validate constraint`, which only needs a weak lock. `set not null` checks the whole table; prepare it with a validated check constraint. MySQL often offers `algorithm=instant`, otherwise tools such as gh-ost copy the table. Always try it first on a copy of realistic size.'],
      c: ['warn', 'The danger is not the duration of the ALTER but the queue behind its lock.'], bad: ['db'], on: ['tool'], o: { mem: { c: ['report (10 min)', 'ALTER waits', 'SELECT waits', 'SELECT waits …'], hl: [1] } }, note: 'set lock_timeout = ’3s’; alter table …;   ·   create index concurrently …;', m: ['ALTER', 'exclusive lock', 'all wait'] },
    { tag: 'CONCEPT', n: 'Moving data', h: 'Fill 50 million rows in portions',
      p: ['`update customer set name = full_name` on 50 million rows is one transaction: it runs for an hour, holds locks on all rows, inflates the table, and if it is cancelled at 99 % everything begins anew. And while the migration runs in the start-up, the instance does not become ready, Kubernetes kills it and starts it again.',
        'So the migration only creates the column, and the filling is done by a **job** in the background: 5000 rows per transaction by primary key, a short pause, progress noted, repeatable at any time (`where name is null`). Since the application already writes both columns, no gap arises. Only when the job is finished and checked does the next release read the new column.'],
      c: ['key', 'Schema changes in the migration, large data changes in a job with small transactions.'], on: ['db'], o: { mem: { c: ['1–5000 ✓', '5001–10000 ✓', '… 49.99 M'], hl: [1] } }, note: 'update customer set name = full_name where id > :last and id <= :last + 5000 and name is null', m: ['50 M rows', '5000 per tx', 'app keeps running'] },
    { tag: 'TRADE-OFF', n: 'Who runs it', h: 'At start-up, or as a step of the pipeline',
      p: ['Boot’s default, migrating at start-up, is simple and always consistent. With several instances the lock ensures that only one works. The disadvantages: the application needs a database user who may change tables, a long migration delays the start and collides with the probes, and an error is noticed only during the deployment.',
        'The alternative: a separate step before the deployment, such as a Kubernetes Job or the Flyway CLI in the pipeline, with its own user (`spring.flyway.user`). The application then runs with fewer rights and `spring.flyway.enabled=false`. For existing databases: `baseline-on-migrate` notes the present state as version 1; without it Flyway refuses a non-empty schema without a history. Late versions from an old branch need `out-of-order`.'],
      c: ['tip', 'Small projects: at start-up. Several instances or strict rights: a separate step.'], on: ['tool'], o: { mem: { c: ['start-up: simple', 'job: own user, visible, before the rollout'], hl: [1] } }, note: 'spring.flyway.baseline-on-migrate=true   ·   spring.flyway.user=migrator', m: ['when?', 'before the app', 'own rights'] },
    { tag: 'INTERVIEW', n: 'In the interview', h: '“Rename a column without downtime”',
      p: ['The standard question about this topic. Structure the answer: “During the deployment old and new code run in parallel, so each schema version must work with two application versions. Therefore expand and contract: add the new column, write both, fill the old rows in portions, read the new one, stop writing the old one, drop it. Each step is its own release and can be taken back.”',
        'Follow-ups: “How do you fill 50 million rows?” In a job, in portions by key. “What if a migration fails in production?” PostgreSQL has rolled it back; elsewhere tidy up, `repair`, correct with a new version. “How do you test migrations?” On every build against an empty database in a container, and before large changes against a copy with real quantities, measuring time and locks.'],
      c: ['key', 'The key sentence: the schema must always fit the old and the new version of the application.'], on: ['repo', 'tool', 'hist', 'db'], o: { mem: { c: ['expand', 'write both', 'backfill', 'read new', 'contract'], hl: [0, 4] } }, note: 'one release = one compatible step', m: ['interviewer', 'compatible', '0 s downtime'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['Schema changes are numbered scripts in Git, executed by a tool, never edited afterwards. `ddl-auto` stays on `validate`. After an error go forward with a new migration, and know whether your database can roll DDL back.',
        'Each migration must fit the running version of the application too. Break incompatible changes up with expand and contract, set a lock timeout, create indexes concurrently, and move large amounts of data in a job.'],
      c: ['key', 'Additive changes at any time, destructive ones only when nobody needs the old state any more.'], on: ['repo', 'tool', 'hist', 'db'], o: { mem: { c: ['V__ in Git', 'validate', 'forward only', 'expand/contract', 'lock_timeout'], hl: [3] } }, note: 'V21__add_name.sql   →   job   →   V23__drop_full_name.sql', m: ['small', 'compatible', 'repeatable'],
      table: [['Change', 'Safe way'], ['new column', 'nullable or with a constant default'], ['rename, change type', 'expand and contract'], ['index', 'create index concurrently'], ['foreign key, check', 'not valid, then validate'], ['drop a column', 'one release after the last use'], ['fill many rows', 'job in portions']] },
  ],
  code: { title: 'JAVA', name: 'FlywayStory.java', note: 'First start, second start, a repeatable script, an edited script, and one that fails halfway.', lib: 'Flyway 12.11, Spring JDBC 7.1 (H2)', src: `import java.nio.file.*;
import java.util.*;
import org.flywaydb.core.Flyway;
import org.flywaydb.core.api.FlywayException;
import org.flywaydb.core.api.output.MigrateResult;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

public class Main {
  static Path dir;

  static void script(String name, String sql) throws Exception { Files.writeString(dir.resolve(name), sql); }

  static void history(JdbcClient db) {
    db.sql("select \\"version\\", \\"description\\", \\"success\\" from \\"flyway_schema_history\\" where \\"type\\" = 'SQL' order by \\"installed_rank\\"")
        .query((rs, i) -> "    " + (rs.getString(1) == null ? "R" : "V" + rs.getString(1)) + " " + rs.getString(2) + " " + rs.getBoolean(3))
        .list().forEach(System.out::println);
  }

  public static void main(String[] args) throws Exception {
    dir = Files.createTempDirectory("migrations");                   // in a project: src/main/resources/db/migration
    var ds = new DriverManagerDataSource("jdbc:h2:mem:mig;DB_CLOSE_DELAY=-1");
    var db = JdbcClient.create(ds);
    var flyway = Flyway.configure().dataSource(ds).locations("filesystem:" + dir).load();

    script("V1__create_customer.sql", "create table customer (id int primary key, name varchar(50));\\ninsert into customer values (1, 'Asha Rao');");
    script("V2__add_email.sql", "alter table customer add column email varchar(80);");
    script("R__customer_names.sql", "create or replace view customer_names as select name from customer;");
    MigrateResult first = flyway.migrate();
    System.out.println("first start: " + first.migrationsExecuted + " executed, version " + first.targetSchemaVersion);
    System.out.println("second start: " + flyway.migrate().migrationsExecuted + " executed");
    history(db);

    script("R__customer_names.sql", "create or replace view customer_names as select upper(name) as name from customer;");
    System.out.println("repeatable changed: " + flyway.migrate().migrationsExecuted + " executed, " + db.sql("select name from customer_names").query(String.class).single());

    script("V2__add_email.sql", "alter table customer add column email varchar(200);");      // forbidden: already applied
    try { flyway.migrate(); }
    catch (FlywayException e) { System.out.println("edited V2: " + e.getMessage().lines().filter(l -> l.contains("mismatch")).findFirst().orElse("?")); }
    script("V2__add_email.sql", "alter table customer add column email varchar(80);");       // put back, write a new one instead
    script("V3__longer_email.sql", "alter table customer alter column email varchar(200);");
    System.out.println("V3: version " + flyway.migrate().targetSchemaVersion);

    script("V4__broken.sql", "alter table customer add column phone varchar(20);\\nalter table custmer add column oops int;");
    try { flyway.migrate(); }
    catch (FlywayException e) { System.out.println("V4 fails: " + e.getClass().getSimpleName()); }
    System.out.println("phone exists: " + db.sql("select count(*) from information_schema.columns where column_name = 'PHONE'").query(Integer.class).single());
    history(db);

    try (var files = Files.list(dir)) { for (Path p : files.toList()) Files.delete(p); }
    Files.delete(dir);
  }
}`, out: `first start: 3 executed, version 2
second start: 0 executed
    V1 create customer true
    V2 add email true
    R customer names true
repeatable changed: 1 executed, ASHA RAO
edited V2: Migration checksum mismatch for migration version 2
V3: version 3
V4 fails: FlywayMigrateException
phone exists: 1
    V1 create customer true
    V2 add email true
    R customer names true
    R customer names true
    V3 longer email true
    V4 broken false` },
  codes: [
    { title: 'JAVA', name: 'LiquibaseStory.java', note: 'A changelog in SQL with contexts and a rollback of two change sets.', lib: 'Liquibase 5.0, Spring JDBC 7.1 (H2)', src: `import java.nio.file.*;
import java.sql.*;
import java.util.*;
import liquibase.Scope;
import liquibase.command.CommandScope;
import liquibase.resource.DirectoryResourceAccessor;
import liquibase.ui.LoggerUIService;

public class Main {
  static final String CHANGELOG = """
      --liquibase formatted sql

      --changeset asha:1
      create table product (id int primary key, name varchar(50));
      --rollback drop table product;

      --changeset ben:2
      alter table product add column cents int default 0 not null;
      --rollback alter table product drop column cents;

      --changeset ben:3 context:demo
      insert into product (id, name, cents) values (1, 'pen', 120);
      --rollback delete from product where id = 1;
      """;

  static void show(Connection c, String title) throws SQLException {
    var ids = new ArrayList<String>();
    try (var rs = c.createStatement().executeQuery("select author, id from databasechangelog order by orderexecuted")) {
      while (rs.next()) ids.add(rs.getString(1) + ":" + rs.getString(2));
    }
    var columns = new ArrayList<String>();
    try (var rs = c.getMetaData().getColumns(null, null, "PRODUCT", null)) { while (rs.next()) columns.add(rs.getString("COLUMN_NAME").toLowerCase()); }
    System.out.println(title + ": change sets " + ids + ", product" + columns);
  }

  public static void main(String[] args) throws Exception {
    Path dir = Files.createTempDirectory("changelog");
    Files.writeString(dir.resolve("changelog.sql"), CHANGELOG);
    String url = "jdbc:h2:mem:liqui;DB_CLOSE_DELAY=-1";
    try (Connection c = DriverManager.getConnection(url); var files = new DirectoryResourceAccessor(dir)) {
      Scope.child(Map.of(Scope.Attr.resourceAccessor.name(), files, Scope.Attr.ui.name(), new LoggerUIService()), () -> {
        for (String contexts : List.of("prod", "demo")) {
          new CommandScope("update").addArgumentValue("url", url).addArgumentValue("changelogFile", "changelog.sql")
              .addArgumentValue("contexts", contexts).setOutput(java.io.OutputStream.nullOutputStream()).execute();
          show(c, "update --contexts=" + contexts);
        }
        new CommandScope("rollbackCount").addArgumentValue("url", url).addArgumentValue("changelogFile", "changelog.sql")
            .addArgumentValue("count", 2).setOutput(java.io.OutputStream.nullOutputStream()).execute();
        show(c, "rollbackCount 2");
      });
    }
    Files.delete(dir.resolve("changelog.sql"));
    Files.delete(dir);
  }
}`, out: `update --contexts=prod: change sets [asha:1, ben:2], product[id, name, cents]
update --contexts=demo: change sets [asha:1, ben:2, ben:3], product[id, name, cents]
rollbackCount 2: change sets [asha:1], product[id, name]` },
    { title: 'JAVA', name: 'ExpandContract.java', note: 'Checks each step against all application versions that are running at that moment.', src: `import java.util.*;

/** Old and new application versions against each step of a column rename (full_name → name). */
public class Main {
  record App(String version, Set<String> reads, Set<String> writes) {
    String problems(Set<String> columns, Set<String> mandatory) {
      var bad = new TreeSet<String>();
      for (String c : reads) if (!columns.contains(c)) bad.add("reads missing " + c);
      for (String c : writes) if (!columns.contains(c)) bad.add("writes missing " + c);
      for (String c : mandatory) if (!writes.contains(c)) bad.add("leaves " + c + " empty");
      return bad.isEmpty() ? "ok" : String.join(", ", bad);
    }
  }
  record Step(String what, Set<String> columns, Set<String> mandatory, List<App> running) { }

  static final App V1 = new App("v1", Set.of("full_name"), Set.of("full_name"));
  static final App V2 = new App("v2", Set.of("full_name"), Set.of("full_name", "name"));       // writes both
  static final App V3 = new App("v3", Set.of("name"), Set.of("full_name", "name"));            // reads the new one
  static final App V4 = new App("v4", Set.of("name"), Set.of("name"));                         // old one forgotten

  static void run(String title, List<Step> steps) {
    System.out.println(title);
    for (Step s : steps) {
      var line = new StringJoiner("; ");
      for (App a : s.running()) line.add(a.version() + " " + a.problems(s.columns(), s.mandatory()));
      System.out.println("  " + s.what() + ": " + line);
    }
  }

  public static void main(String[] args) {
    Set<String> old = Set.of("full_name"), both = Set.of("full_name", "name"), fresh = Set.of("name");
    run("rename in one step", List.of(
        new Step("before", old, old, List.of(V1)),
        new Step("rolling deployment", fresh, fresh, List.of(V1, V4))));
    run("expand and contract", List.of(
        new Step("1 expand: add name, nullable", both, old, List.of(V1, V2)),
        new Step("2 backfill, v3 reads name", both, old, List.of(V2, V3)),
        new Step("3 full_name nullable, deploy v4", both, fresh, List.of(V3, V4)),
        new Step("4 contract: drop full_name", fresh, fresh, List.of(V4))));
    run("contract too early", List.of(new Step("drop while v3 is running", fresh, fresh, List.of(V3, V4))));
  }
}`, out: `rename in one step
  before: v1 ok
  rolling deployment: v1 leaves name empty, reads missing full_name, writes missing full_name; v4 ok
expand and contract
  1 expand: add name, nullable: v1 ok; v2 ok
  2 backfill, v3 reads name: v2 ok; v3 ok
  3 full_name nullable, deploy v4: v3 ok; v4 ok
  4 contract: drop full_name: v4 ok
contract too early
  drop while v3 is running: v3 writes missing full_name; v4 ok` },
  ],
  quiz: [
    ['V5 has run in production and contains a wrong column length. What do you do?', ['Edit V5 and call repair', 'Write V6 with the correction', 'Delete the row in the history table', 'Set ddl-auto=update'], 1, 'Executed migrations are unchangeable; otherwise the environments drift apart.'],
    ['Why does renaming a column in one step cause errors with a rolling deployment?', ['Flyway cannot rename', 'The lock takes hours', 'Old instances are still using the old name', 'Hibernate caches the schema'], 2, 'For a while two versions of the application use the same schema.'],
    ['What should a large backfill of 50 million rows look like?', ['One UPDATE in the migration', 'ddl-auto=create', 'An R__ script', 'A repeatable job with small transactions'], 3, 'So neither locks nor the start of the application become a problem.'],
  ],
  cheat: ['db/migration/V7__description.sql: two underscores.', 'R__ scripts run again when changed.', 'Checksum mismatch → new migration, not an edit.', 'spring.jpa.hibernate.ddl-auto=validate.', 'Liquibase: --changeset author:id, contexts, --rollback.', 'Expand → write both → backfill → read new → contract.', 'lock_timeout, create index concurrently, not valid + validate.', 'baseline-on-migrate for existing databases.'],
}),
'multiple-datasources': lesson({
  min: 22,
  learn: ['Configure two databases side by side', 'Explain why one @Transactional covers only one of them', 'Send reads to a replica, without stale surprises', 'Choose a model for multi-tenancy', 'Carry the tenant safely through threads and jobs', 'Size connection pools with several databases'],
  met: ['Call', 'Connection to', 'Result'],
  boxes: [['svc', 'Service', 'gear', '@Transactional'], ['route', 'Routing', 'route', 'asks for a key'], ['a', 'Primary', 'db', 'reads and writes'], ['b', 'Replica / second', 'db', 'a little behind']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'CONNECTIONS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Three reasons for a second database',
      p: ['One application, one database: Boot configures that with three lines. Then a second one arrives, and there are three very different reasons. **Another system**: you read from the old warehouse system or write to an audit database. **Load**: a read replica is to relieve the primary. **Customers**: every tenant gets its own database or its own schema.',
        'The technique is related, since each time there are several `DataSource` objects and something decides which one gives the connection. But the questions differ: in the first case it is about transactions over two systems, in the second about stale data, in the third about never mixing up customers. This lesson goes through the three in this order.'],
      c: ['key', 'Two systems, two copies or many customers: first name the reason, then choose the technique.'], on: ['svc'], o: { mem: { c: ['shop + audit', 'primary + replica', 'tenant A, B, C'], hl: [0, 1, 2] } }, note: 'spring.datasource.url=…   // exactly one', m: ['1 DataSource', 'Boot does it', '2: you do it'] },
    { tag: 'CODE', n: 'Two databases', h: 'Everything twice, one of them @Primary',
      p: ['As soon as you define a `DataSource` bean of your own, Boot’s auto-configuration steps back. For two databases you therefore define two data sources, two `JdbcClient`s or `EntityManagerFactory`s and two transaction managers. One of each gets `@Primary`: that is what is injected without a qualifier. For the other one write `@Qualifier("auditDb")`.',
        'The second program does this with JDBC. With JPA there are separate packages in addition: `@EnableJpaRepositories(basePackages = "shop.audit", entityManagerFactoryRef = "auditEmf", transactionManagerRef = "auditTx")`. If the reference is forgotten, the repositories silently work with the primary database. In Boot, `@Bean(defaultCandidate = false)` keeps the second data source out of the way of the auto-configuration, so the first remains configured automatically.'],
      c: ['tip', 'Separate packages per database: then one annotation decides, and nobody mixes them up.'], on: ['svc', 'a', 'b'], f: [['svc', 'a', 'good', '@Primary'], ['svc', 'b', 'good', '@Qualifier']], o: { mem: { c: ['shopDs @Primary', 'auditDs', 'shopTx @Primary', 'auditTx'], hl: [0, 2] } }, note: '@Bean @ConfigurationProperties("app.audit") DataSourceProperties auditProps() { … }', m: ['JdbcClient', 'which one?', '@Primary'], v: 'defaultCandidate: Spring 6.2' },
    { tag: 'PROBLEM', n: 'One transaction?', h: '@Transactional knows exactly one manager',
      p: ['`both(true)` writes an order into the shop database and an entry into the audit database, then throws. The result: `orders 0 … audit entries 1`. The annotation without a name takes the primary manager, and that one has only the connection to the shop. The audit statement ran on a connection of its own with auto-commit and was final at once.',
        'With `@Transactional("auditTx")` you choose the other one, but again only that one. Nesting both also leaves a gap: first one commits, then the other, and in between the process may crash. The name of the manager is part of the correctness here, and nobody reports when it is wrong. So give each database an annotation of its own, such as `@AuditTransactional`, which contains the name.'],
      c: ['warn', 'One @Transactional = one transaction manager = one database.'], on: ['a'], bad: ['b', 'svc'], f: [['svc', 'a', 'good', 'rollback'], ['svc', 'b', 'bad', 'already committed']], o: { mem: { c: ['orders 0', 'audit entries 1 ✗'], hl: [1] } }, note: '@Target(METHOD) @Retention(RUNTIME) @Transactional("auditTx") @interface AuditTransactional { }', m: ['both(true)', 'only shopTx', 'audit remains'] },
    { tag: 'TRADE-OFF', n: 'Two systems', h: '2PC, or an outbox',
      p: ['There is a protocol for transactions over several databases: **two-phase commit** with JTA/XA. First everyone promises that they can commit, then they are told to. It costs several round trips, needs a coordinator with a durable log, and if the coordinator fails between the two phases, rows stay locked. Many cloud databases and Kafka do not offer XA. That is why it has become rare.',
        'The usual way: write into **one** database, and everything else as a note in the same one. The `outbox` in the program lies next to `orders`; either both are there or neither. A separate process carries the entry to the second system and repeats until it succeeds. The recipient must tolerate duplicates. You exchange “at the same time” for “a little later, but certainly”.'],
      c: ['key', 'Two systems, one truth: write into one, carry over reliably to the other.'], on: ['a'], dim: ['b'], f: [['svc', 'a', 'good', 'order + outbox'], ['a', 'b', 'good', 'later, repeatable']], o: { mem: { c: ['orders +1', 'outbox +1', '→ audit later'], hl: [0, 1] } }, note: 'insert into orders …; insert into outbox …; commit;', m: ['withOutbox(true)', 'one tx', '0 / 0 / 0'], hub: [['sys', 'distributed-transactions'], ['sys', 'sagas-outbox']],
      table: [['', 'XA / 2PC', 'Outbox'], ['consistency', 'at the same time', 'shortly afterwards'], ['if one fails', 'everything waits', 'is delivered later'], ['requires', 'XA drivers, coordinator', 'a table and a sender'], ['duplicates', 'no', 'possible: idempotent recipient']] },
    { tag: 'CONCEPT', n: 'Routing', h: 'AbstractRoutingDataSource asks for a key',
      p: ['For a replica you do not want two repositories but the same one with a different connection. `AbstractRoutingDataSource` is itself a `DataSource` and contains a map of the real ones. With each `getConnection()` it calls `determineCurrentLookupKey()`, and your implementation returns `"primary"` or `"replica"`. It typically asks `isCurrentTransactionReadOnly()`.',
        'So the service decides, by `@Transactional(readOnly = true)`. The nice thing: the code remains as it is, and without a replica the routing simply points to the same database. A missing key falls back to the default; with `setLenientFallback(false)` it becomes an exception, which is right for tenants and wrong for replicas.'],
      c: ['key', 'One DataSource outside, several inside; a key from the thread decides per connection.'], on: ['route', 'b'], f: [['svc', 'route', 'good', 'getConnection()'], ['route', 'b', 'good', 'readOnly → replica']], o: { mem: { c: ['readOnly? → replica', 'otherwise → primary'], hl: [0] } }, note: 'protected Object determineCurrentLookupKey() { return isCurrentTransactionReadOnly() ? "replica" : "primary"; }', m: ['all()', 'replica?', 'let’s see'] },
    { tag: 'PROBLEM', n: 'Too early', h: 'Everything goes to the primary, and nobody notices',
      p: ['Look at the first half of the output: `all()` is read-only, and still `connection to primary`. The transaction manager fetches the connection **at the beginning** of the transaction and sets the read-only flag for the thread only **afterwards**. At the moment of the question it is still `false`. The code looks right, the replica idles, and only a metric reveals it.',
        'The solution is `LazyConnectionDataSourceProxy` around the routing. It gives the manager a placeholder and fetches the real connection only with the **first statement**. In the second half `all()` goes to the replica. A second benefit: `fromCache()` executes no SQL and uses no connection at all. Since Spring 6.1 this class can also do it alone, with `setReadOnlyDataSource(replica)`.'],
      c: ['warn', 'Routing by readOnly works only with LazyConnectionDataSourceProxy.'], bad: ['route'], on: ['a'], f: [['route', 'a', 'bad', 'readOnly is still false']], o: { mem: { c: ['1. getConnection → key?', '2. readOnly = true', '→ too late'], hl: [2] } }, note: 'new LazyConnectionDataSourceProxy(routing)', m: ['readOnly', 'primary ✗', 'with proxy: replica ✓'], v: 'setReadOnlyDataSource: Spring 6.1' },
    { tag: 'CASE', n: 'Stale', h: '“I have just saved it, and it is gone”',
      p: ['The replica runs behind, usually by milliseconds, under load by seconds. The user saves, the page reloads, the read goes to the replica: the old state. In the program the copy never catches up, so `all()` returns `[]` although `pen` was added. But `addAndRead` sees everything, because the inner read-only method joins the writing transaction and stays on the primary.',
        'Strategies: after a write, this user reads from the primary for a few seconds (a cookie or session entry with the time); pages for one’s own data always from the primary, lists and reports from the replica; or wait until the replica has reached a certain position in the log. And watch the lag as a metric: if it exceeds a limit, take the replica out of the routing.'],
      c: ['key', 'Reading your own writes: from the primary. Everything that may be old: from the replica.'], on: ['a'], bad: ['b'], f: [['svc', 'a', 'good', 'insert pen'], ['svc', 'b', 'bad', '[]']], o: { mem: { c: ['primary: [pen]', 'replica: []', 'lag 2 s'], hl: [1] } }, note: 'if (now - lastWrite(user) < 5 s) → primary', m: ['add, then all', 'replica', '[] stale'], hub: [['sys', 'replication-lag']] },
    { tag: 'THEORY', n: 'Tenants', h: 'Three models: row, schema, database',
      p: ['**Column `tenant_id`** in every table: cheap, one schema, thousands of customers; but a forgotten condition shows foreign data. **One schema per tenant**: separate tables in the same database; migrations run once per schema, so with 2000 tenants they take hours. **One database per tenant**: the strongest separation, individual backup and restore, own region; expensive, and each one needs connections.',
        'Many products mix: small customers share, large ones get their own database. Decide with four questions: How many tenants? Do contracts demand separation? Must one be restored individually? Does a single one produce most of the load? A later change from column to database is laborious, the reverse even more so. A `tenant_id` in every table does no harm in any model.'],
      c: ['key', 'Many small customers: column. Few large ones: database. In between: schema.'], on: ['a', 'b'], o: { mem: { c: ['row: tenant_id', 'schema: acme.orders', 'database: acme-db'], hl: [0, 1, 2] } }, note: 'create index on orders (tenant_id, created_at);', m: ['2000 tenants', 'column', '1 schema'],
      table: [['', 'Column', 'Schema', 'Database'], ['Separation', 'by code / RLS', 'medium', 'strong'], ['Number of tenants', '100,000', 'hundreds', 'tens to hundreds'], ['Migration', 'once', 'per schema', 'per database'], ['Restore one tenant', 'laborious', 'possible', 'simple'], ['Cost per tenant', '≈ 0', 'small', 'high']] },
    { tag: 'CONCEPT', n: 'In Hibernate', h: '@TenantId adds the condition', v: '@TenantId: Hibernate 6',
      p: ['For the column model annotate a field with `@TenantId` and provide a `CurrentTenantIdentifierResolver`. Hibernate then fills the column at every insert and adds `tenant_id = ?` to each query of entities, also with `find`. For schema and database there is `MultiTenantConnectionProvider`, which sets the schema or chooses the pool.',
        'The gap: **native** SQL and JDBC do not get the condition. A second lock in the database itself closes it: **row level security** in PostgreSQL. A policy compares `tenant_id` with a session variable that you set at the beginning of the transaction (`set local app.tenant = …`). Then even a forgotten condition returns nothing. Note that the owner of the table and superusers bypass the policy.'],
      c: ['key', 'Two locks: @TenantId in Hibernate and row level security in the database.'], on: ['svc', 'a'], o: { mem: { c: ['JPQL → + tenant_id = ?', 'native SQL → nothing ✗', 'RLS → always'], hl: [2] } }, note: 'create policy t on orders using (tenant_id = current_setting(’app.tenant’));', m: ['findAll()', '+ tenant_id', 'own rows'] },
    { tag: 'PROBLEM', n: 'Wrong customer', h: 'The thread still belongs to the previous request',
      p: ['The tenant usually lies in a `ThreadLocal`. Threads of a pool are reused. If request 1 does not clean up, request 2 works with the tenant of request 1: `request 2 sees acme`. This is not a crash but a **data leak**, and it shows only under load. So set and remove belong in **one** place, a filter with `try/finally`. In the program that is `TenantContext.call(…)`.',
        'The second trap is the default. If the tenant is missing, `determineCurrentLookupKey()` returns `null`, and with the lenient fallback the default database answers. For tenants set `setLenientFallback(false)` and no default, so that a missing or unknown tenant becomes an exception. And take the tenant from the **token** of the login, never from a header or parameter the client can choose freely.'],
      c: ['warn', 'No tenant → exception. Never a default. Always remove in finally.'], bad: ['svc', 'route'], f: [['svc', 'route', 'bad', 'acme (left over)']], o: { mem: { c: ['request 1: acme, not removed', 'request 2: acme ✗'], hl: [1] } }, note: 'try { chain.doFilter(req, res); } finally { TenantContext.clear(); }', m: ['request 2 (zeta)', 'acme', 'data leak'] },
    { tag: 'CONCEPT', n: 'Other threads', h: 'Jobs, @Async and messages have no tenant',
      p: ['`asynchronous work sees null`: a `ThreadLocal` is not passed on. For `@Async` there is a `TaskDecorator` that reads the value when submitting, sets it in the other thread and removes it afterwards. Messages carry the tenant in a header; the listener sets it before processing. `InheritableThreadLocal` is no solution, as pool threads were created long before.',
        'A nightly job runs for **all** tenants: a loop that sets the tenant, begins a transaction **per tenant** and goes on after an error with the next one. Important: the tenant must be set **before** the transaction begins, since the connection depends on it. Changing it in the middle has no effect. With Java 25, `ScopedValue` is the safer means: `where(TENANT, "acme").run(…)` ends by itself and is inherited by structured concurrency.'],
      c: ['tip', 'Set the tenant before the transaction, pass it on explicitly, one transaction per tenant.'], on: ['svc', 'route'], o: { mem: { c: ['for acme: tx', 'for zeta: tx ✗ → log', 'for yoda: tx'], hl: [1] } }, note: 'ScopedValue.where(TENANT, "acme").run(() -> service.closeMonth());', m: ['@Async', 'null', 'TaskDecorator'], v: 'ScopedValue: Java 25' },
    { tag: 'TRADE-OFF', n: 'Pools', h: 'Connections multiply',
      p: ['Each `DataSource` has its own pool, by default 10 connections with HikariCP. 8 instances × 50 tenants × 10 = 4000 connections; PostgreSQL has a limit of 100 by default, and each one is a process with memory. So: small pools per tenant (`maximumPoolSize = 2`, `minimumIdle = 0`), create them on first use, close them after a period of inactivity. Or put PgBouncer in between.',
        'The right size is smaller than expected: a common starting value is `cores × 2 + number of disks` for the **whole** database. More connections do not make it faster, only the queue moves into the database. With the schema model all tenants can share one pool and switch the schema when a connection is borrowed; then it must be **reset** when it is returned, otherwise the next one gets the wrong one.'],
      c: ['warn', 'Instances × data sources × pool size must stay below the limit of the database.'], bad: ['a'], on: ['route'], o: { mem: { c: ['8 instances', '× 50 tenants', '× 10', '= 4000 ✗'], hl: [3] } }, note: 'maximumPoolSize=2   ·   minimumIdle=0   ·   idleTimeout=60000', m: ['50 tenants', '4000', 'too many clients'], hub: [['sql', 'jdbc']] },
    { tag: 'INTERVIEW', n: 'In the interview', h: '“How do you separate reads and writes?”',
      p: ['“An `AbstractRoutingDataSource` with primary and replica, the key from `isCurrentTransactionReadOnly()`. Around it a `LazyConnectionDataSourceProxy`, because the transaction manager otherwise fetches the connection before the flag is set. Services carry `readOnly = true`, writing methods override it. For reading one’s own writes the user stays on the primary for a short time. I monitor the lag.”',
        'Further questions: “How do you write into two databases atomically?” Not at all if possible: an outbox. “How do you separate tenants?” Name the three models, weigh them up, then the double lock of `@TenantId` and row level security. “What is the most dangerous mistake?” A `ThreadLocal` that is not removed. “When do you even need a replica?” When reading demonstrably saturates the primary, after indexes and caching.'],
      c: ['key', 'Lazy proxy, reading your own writes, outbox, tenant in finally: these are the points that show experience.'], on: ['svc', 'route', 'a', 'b'], o: { mem: { c: ['routing', 'lazy proxy', 'lag', 'outbox', 'tenant'], hl: [1] } }, note: 'LazyConnectionDataSourceProxy → Routing → { primary, replica }', m: ['interviewer', 'readOnly', 'lazy + lag'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['Two databases: everything twice, `@Primary`, separate packages, and a transaction per database. For consistency across both take an outbox instead of XA. Replica: routing by `readOnly`, with the lazy proxy, and a plan for stale data.',
        'Tenants: choose the model by number and duty of separation, set the tenant from the token before the transaction, remove it in `finally`, no default. And calculate the sum of all connections before you add another data source.'],
      c: ['key', 'A connection is chosen when it is opened. Everything that decides must be known before.'], on: ['svc', 'route', 'a', 'b'], o: { mem: { c: ['@Primary + @Qualifier', 'lazy proxy', 'outbox', 'finally', 'pool sum'], hl: [1, 3] } }, note: 'key known → getConnection() → transaction', m: ['before', 'open', 'fixed'],
      table: [['Need', 'Means'], ['second system', 'second DataSource, own manager'], ['both or neither', 'outbox'], ['relieve reading', 'routing + LazyConnectionDataSourceProxy'], ['many small customers', 'tenant_id + RLS'], ['strict separation', 'database per tenant'], ['tenant in another thread', 'TaskDecorator, ScopedValue']] },
  ],
  code: { title: 'JAVA', name: 'ReadWriteRouting.java', note: 'Which database gets the connection? First without, then with the lazy proxy. The replica here never catches up.', lib: 'Spring JDBC 7.1 (spring-tx, H2)', src: `import java.util.*;
import javax.sql.DataSource;
import org.springframework.context.annotation.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.*;
import org.springframework.jdbc.datasource.lookup.AbstractRoutingDataSource;
import org.springframework.jdbc.support.JdbcTransactionManager;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.*;
import org.springframework.transaction.support.TransactionSynchronizationManager;

class ReadWriteRouting extends AbstractRoutingDataSource {
  @Override protected Object determineCurrentLookupKey() {           // asked whenever a connection is opened
    String key = TransactionSynchronizationManager.isCurrentTransactionReadOnly() ? "replica" : "primary";
    System.out.println("    connection to " + key);
    return key;
  }
}

class Catalog {
  private final JdbcClient db;
  Catalog(JdbcClient db) { this.db = db; }
  @Transactional public void add(String name) { db.sql("insert into item values (?)").param(name).update(); }
  @Transactional(readOnly = true) public List<String> all() { return db.sql("select name from item").query(String.class).list(); }
  @Transactional public List<String> addAndRead(String name) { add(name); return all(); }        // all() joins: primary
  @Transactional(readOnly = true) public String fromCache() { return "cached"; }
}

@Configuration
@EnableTransactionManagement
class Config {
  static DataSource h2(String name) {
    var ds = new DriverManagerDataSource("jdbc:h2:mem:" + name + ";DB_CLOSE_DELAY=-1");
    JdbcClient.create(ds).sql("create table item (name varchar(20))").update();
    return ds;
  }
  @Bean ReadWriteRouting routing() {
    var r = new ReadWriteRouting();
    DataSource primary = h2("primary"), replica = h2("replica");     // here nothing replicates: the lag never ends
    r.setTargetDataSources(Map.of("primary", primary, "replica", replica));
    r.setDefaultTargetDataSource(primary);
    return r;
  }
  @Bean @Primary DataSource dataSource(ReadWriteRouting routing) {
    if (!Main.lazy) return routing;
    var proxy = new LazyConnectionDataSourceProxy(routing);          // fetches a connection only for the first statement
    proxy.setDefaultAutoCommit(true);                                // saves one connection for finding out the defaults
    proxy.setDefaultTransactionIsolation(java.sql.Connection.TRANSACTION_READ_COMMITTED);
    return proxy;
  }
  @Bean JdbcClient jdbcClient(DataSource ds) { return JdbcClient.create(ds); }
  @Bean PlatformTransactionManager transactionManager(DataSource ds) { return new JdbcTransactionManager(ds); }
  @Bean Catalog catalog(JdbcClient db) { return new Catalog(db); }
}

public class Main {
  static boolean lazy;

  public static void main(String[] args) {
    for (boolean l : new boolean[] { false, true }) {
      lazy = l;
      System.out.println(lazy ? "with LazyConnectionDataSourceProxy" : "routing alone");
      try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
        var catalog = ctx.getBean(Catalog.class);
        System.out.println("  add"); catalog.add("pen");
        System.out.println("  all"); System.out.println("    " + catalog.all());
        System.out.println("  addAndRead"); System.out.println("    " + catalog.addAndRead("ink"));
        System.out.println("  fromCache"); catalog.fromCache();
        for (String n : List.of("primary", "replica")) JdbcClient.create(new DriverManagerDataSource("jdbc:h2:mem:" + n)).sql("drop table item").update();
      }
    }
  }
}`, out: `routing alone
  add
    connection to primary
  all
    connection to primary
    [pen]
  addAndRead
    connection to primary
    [pen, ink]
  fromCache
    connection to primary
with LazyConnectionDataSourceProxy
  add
    connection to primary
  all
    connection to replica
    []
  addAndRead
    connection to primary
    [pen, ink]
  fromCache` },
  codes: [
    { title: 'JAVA', name: 'TwoDatabases.java', note: 'One @Transactional and two databases: what remains after a failure, and the outbox as the way out.', lib: 'Spring JDBC 7.1 (spring-tx, H2)', src: `import java.util.*;
import javax.sql.DataSource;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.jdbc.support.JdbcTransactionManager;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.*;

class Transfer {
  private final JdbcClient shop, audit;
  Transfer(@Qualifier("shopDb") JdbcClient shop, @Qualifier("auditDb") JdbcClient audit) { this.shop = shop; this.audit = audit; }

  @Transactional                                                     // the primary manager: shop only
  public void both(boolean fail) {
    shop.sql("insert into orders values ('o')").update();
    audit.sql("insert into entries values ('order placed')").update();        // runs outside: committed at once
    if (fail) throw new IllegalStateException("boom");
  }

  @Transactional("auditTx")
  public void auditOnly(boolean fail) {
    audit.sql("insert into entries values ('checked')").update();
    if (fail) throw new IllegalStateException("boom");
  }

  @Transactional                                                     // outbox: the note lies in the same database
  public void withOutbox(boolean fail) {
    shop.sql("insert into orders values ('o')").update();
    shop.sql("insert into outbox values ('order placed')").update();
    if (fail) throw new IllegalStateException("boom");
  }
}

@Configuration
@EnableTransactionManagement
class Config {
  @Bean @Primary DataSource shopDs() { return new DriverManagerDataSource("jdbc:h2:mem:shop;DB_CLOSE_DELAY=-1"); }
  @Bean DataSource auditDs() { return new DriverManagerDataSource("jdbc:h2:mem:audit;DB_CLOSE_DELAY=-1"); }
  @Bean JdbcClient shopDb(DataSource ds) { return JdbcClient.create(ds); }                                 // @Primary
  @Bean JdbcClient auditDb(@Qualifier("auditDs") DataSource ds) { return JdbcClient.create(ds); }
  @Bean @Primary PlatformTransactionManager shopTx(DataSource ds) { return new JdbcTransactionManager(ds); }
  @Bean PlatformTransactionManager auditTx(@Qualifier("auditDs") DataSource ds) { return new JdbcTransactionManager(ds); }
  @Bean Transfer transfer(@Qualifier("shopDb") JdbcClient s, @Qualifier("auditDb") JdbcClient a) { return new Transfer(s, a); }
}

public class Main {
  public static void main(String[] args) {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
      var shop = ctx.getBean("shopDb", JdbcClient.class);
      var audit = ctx.getBean("auditDb", JdbcClient.class);
      shop.sql("create table orders (x varchar(20))").update();
      shop.sql("create table outbox (x varchar(20))").update();
      audit.sql("create table entries (x varchar(20))").update();
      var transfer = ctx.getBean(Transfer.class);

      var cases = new LinkedHashMap<String, java.util.function.Consumer<Boolean>>();
      cases.put("both databases, one @Transactional", transfer::both);
      cases.put("@Transactional(\\"auditTx\\")", transfer::auditOnly);
      cases.put("outbox", transfer::withOutbox);
      cases.forEach((title, action) -> {
        shop.sql("delete from orders").update(); shop.sql("delete from outbox").update(); audit.sql("delete from entries").update();
        try { action.accept(true); } catch (IllegalStateException e) { System.out.println(title + ", then a failure"); }
        System.out.println("  orders " + count(shop, "orders") + ", outbox " + count(shop, "outbox") + ", audit entries " + count(audit, "entries"));
      });
    }
  }
  static int count(JdbcClient db, String table) { return db.sql("select count(*) from " + table).query(Integer.class).single(); }
}`, out: `both databases, one @Transactional, then a failure
  orders 0, outbox 0, audit entries 1
@Transactional("auditTx"), then a failure
  orders 0, outbox 0, audit entries 0
outbox, then a failure
  orders 0, outbox 0, audit entries 0` },
    { title: 'JAVA', name: 'TenantContext.java', note: 'A thread-bound tenant: forgotten, cleaned up, and lost in another thread.', src: `import java.util.*;
import java.util.concurrent.*;
import java.util.function.Supplier;

/** Tenant routing: which database belongs to the current request? */
class TenantContext {
  private static final ThreadLocal<String> CURRENT = new ThreadLocal<>();
  static <T> T call(String tenant, Supplier<T> work) {
    String before = CURRENT.get();
    CURRENT.set(tenant);
    try { return work.get(); }
    finally { if (before == null) CURRENT.remove(); else CURRENT.set(before); }       // pool threads are reused
  }
  static void setAndForget(String tenant) { CURRENT.set(tenant); }                   // the bug
  static String get() { return CURRENT.get(); }
}

class TenantRouter {
  private final Map<String, List<String>> databases = new TreeMap<>(Map.of("acme", new ArrayList<>(), "zeta", new ArrayList<>()));
  List<String> current() {
    String t = TenantContext.get();
    if (t == null) throw new IllegalStateException("no tenant set");                  // never fall back to a default
    List<String> db = databases.get(t);
    if (db == null) throw new IllegalStateException("unknown tenant " + t);
    return db;
  }
  Map<String, List<String>> all() { return databases; }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var router = new TenantRouter();
    TenantContext.call("acme", () -> router.current().add("invoice 1"));
    TenantContext.call("zeta", () -> router.current().add("invoice 7"));
    System.out.println(router.all());

    for (String t : Arrays.asList(null, "evil")) {
      try { TenantContext.call(t, router::current); } catch (IllegalStateException e) { System.out.println(e.getMessage()); }
    }

    try (var pool = Executors.newFixedThreadPool(1)) {
      pool.submit(() -> TenantContext.setAndForget("acme")).get();                    // request 1 does not clean up
      System.out.println("request 2 sees " + pool.submit(TenantContext::get).get());  // same thread, wrong customer
      pool.submit(() -> TenantContext.setAndForget(null)).get();
      pool.submit(() -> TenantContext.call("acme", () -> "work")).get();
      System.out.println("with cleaning up: " + pool.submit(TenantContext::get).get());
      String child = TenantContext.call("zeta", () -> { try { return pool.submit(TenantContext::get).get(); } catch (Exception e) { return "?"; } });
      System.out.println("asynchronous work sees " + child);                          // not inherited: pass it on
    }
  }
}`, out: `{acme=[invoice 1], zeta=[invoice 7]}
no tenant set
unknown tenant evil
request 2 sees acme
with cleaning up: null
asynchronous work sees null` },
  ],
  quiz: [
    ['A read-only transaction still goes to the primary although the routing asks for readOnly. Why?', ['The replica is off', 'The connection was fetched before the flag was set', 'readOnly is only for JPA', 'The key must be a number'], 1, 'LazyConnectionDataSourceProxy delays fetching until the first statement.'],
    ['`@Transactional` writes to two databases and then fails. What remains?', ['Nothing', 'Both', 'What was written to the database of the other manager', 'It cannot start'], 2, 'Only the primary manager rolls back; the second connection had auto-commit.'],
    ['What should happen if the tenant is missing?', ['An exception', 'The default database', 'The last tenant', 'All tenants'], 0, 'A fallback would show or write foreign data.'],
  ],
  cheat: ['Second DataSource: own JdbcClient/EMF + transaction manager, one @Primary.', '@Transactional("auditTx") chooses the manager.', 'Outbox instead of XA.', 'LazyConnectionDataSourceProxy(AbstractRoutingDataSource).', 'Reading own writes: primary for a few seconds.', 'Tenants: column, schema, database.', '@TenantId + row level security; native SQL has no filter.', 'ThreadLocal: remove in finally; instances × pools × size < limit.'],
}),
'spring-cache': lesson({
  min: 23,
  learn: ['Use @Cacheable, @CachePut and @CacheEvict correctly', 'Design keys that never mix two results', 'Avoid the silent failures: this, null, mutable objects', 'Configure Caffeine with size, expiry and metrics', 'Know what changes with Redis as a shared cache', 'Decide what should not be cached at all'],
  met: ['Call', 'Cache', 'Method'],
  boxes: [['svc', 'Caller', 'user', 'find(1)'], ['proxy', 'Cache proxy', 'shield', 'key, lookup, store'], ['cache', 'Cache', 'layers', 'Caffeine, Redis'], ['db', 'Method / DB', 'db', 'only on a miss']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'CACHE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The same product, 5000 times per minute',
      p: ['The product page reads the same 200 bestsellers over and over again. Each time the database does the same work and returns the same rows. If you write one annotation above the method, `@Cacheable("products")`, the second call no longer reaches it. The response time falls from 20 ms to microseconds, and the database is bored.',
        'It is tempting to do that everywhere. But with the first cache you have the data **twice**, and from now on you must answer: how old may the copy be? Who deletes it after a change? What is the key? And what happens when it is empty at the busiest moment? The annotation is written in five seconds; the rest of this lesson is about the answers.'],
      c: ['key', 'A cache is a second copy of the data. Decide its maximum age before you build it.'], on: ['cache'], dim: ['db'], f: [['svc', 'cache', 'good', 'hit']], o: { mem: { c: ['1 → pen 120', '2 → ink 300'], hl: [0] } }, note: '@Cacheable("products") public Product find(long id)', m: ['find(1), 2nd time', 'hit', 'not called'], hub: [['sys', 'caching-basics']] },
    { tag: 'CONCEPT', n: '@Cacheable', h: 'Look first, call only on a miss',
      p: ['`@EnableCaching` switches the abstraction on. The proxy forms a key from the parameters, asks the cache, and returns the value it finds. Only on a miss does your method run, and its result is stored. In the program `load 1` appears once although `find(1)` was called twice. Exceptions are not stored: a method that fails is called again each time.',
        'Spring itself has no cache; it offers an **abstraction** with `CacheManager` and `Cache`. Behind it stand Caffeine, Redis, Hazelcast or a simple `ConcurrentHashMap`. The last is Boot’s default if nothing else is found: without a size limit and without expiry. Good for a demo, in production a slow memory leak.'],
      c: ['warn', 'The default ConcurrentMapCache never expires and never shrinks. Choose a real cache.'], on: ['proxy', 'cache', 'db'], f: [['proxy', 'cache', 'bad', 'miss'], ['proxy', 'db', 'good', 'load 1']], o: { mem: { c: ['key = 1', 'miss', 'load', 'store'], hl: [1] } }, note: '@Configuration @EnableCaching class CacheConfig { … }', m: ['find(1)', 'miss → store', 'load 1'] },
    { tag: 'THEORY', n: 'The key', h: 'All parameters, but not the method name',
      p: ['The default key: with one parameter that parameter itself, with several a `SimpleKey` of all, with none `SimpleKey.EMPTY`. The class and the method name are **not** included. If `find(long)` and `nameOf(long)` use the same cache name, they overwrite each other; in the program that ends in a `ClassCastException`. So: one cache name per kind of result.',
        'With SpEL you determine the key yourself: `key = "#q.toLowerCase() + ’:’ + #page"`. That makes `PEN` and `pen` one entry. Check what the result really depends on: the language? The **tenant**? The rights of the user? What is missing in the key is delivered to the wrong person. Objects as keys need `equals` and `hashCode`; records have them. The default key compares arrays by content, but `key = "#ids"` with an array never matches.'],
      c: ['warn', 'Everything the result depends on belongs in the key, above all the tenant and the user.'], on: ['proxy'], bad: ['cache'], o: { mem: { c: ['products::2 → Product', 'nameOf(2) → ClassCastException'], hl: [1] } }, note: 'key = "#tenant + ’:’ + #q.toLowerCase() + ’:’ + #page"', m: ['search(PEN), search(pen)', '1 entry', '1 call'] },
    { tag: 'CONCEPT', n: 'After changes', h: '@CacheEvict deletes, @CachePut replaces',
      p: ['`@CacheEvict("products")` on `delete` removes the entry after the method has succeeded. `@CachePut(key = "#p.id")` on `update` **always** runs the method and stores its result under the key: the next `find(1)` gives 150 without a query. `allEntries = true` empties a whole cache; that is right for search results, of which nobody knows which ones contain the product. `@Caching` combines several.',
        'Evict or put? Evict is more robust. With put two simultaneous updates can arrive in the cache in the wrong order, and the return value must be exactly what `find` would return. If the method is transactional, the cache is by default changed **before** the commit or independently of it; `TransactionAwareCacheManagerProxy` or `transactionAware()` in Redis postpones it until after the commit.'],
      c: ['key', 'If in doubt: evict. The next reader loads the truth.'], on: ['proxy', 'cache', 'db'], f: [['proxy', 'db', 'good', 'update'], ['proxy', 'cache', 'good', 'put / evict']], o: { mem: { c: ['1 → pen 150 (new)', 'search → emptied'], hl: [0, 1] } }, note: '@Caching(put = @CachePut(…), evict = @CacheEvict(cacheNames = "search", allEntries = true))', m: ['update(pen 150)', 'replaced', 'always called'] },
    { tag: 'PROBLEM', n: 'Silent failures', h: 'this, null and shared objects',
      p: ['**Self-invocation**: `viaThis(1)` calls `find(1)` directly, past the proxy, so `load 1` appears again. **null**: a result of `null` is stored too; in the program `find(9)` loads only once. That protects against senseless queries for unknown ids, but a product created afterwards remains invisible until expiry. `unless = "#result == null"` prevents it. For `Optional` the content is stored, an empty one as null.',
        '**Shared objects**: a cache in the heap returns the **same** object to everyone. If a caller sorts the list or calls a setter, he changes it for all. So store immutable things: records, `List.copyOf`. And never JPA entities: they are detached, their lazy fields fail, and `merge` can write their old state back. A cache in the service layer holds records.'],
      c: ['warn', 'Store immutable records, no entities and no mutable lists.'], bad: ['proxy', 'cache'], o: { mem: { c: ['this.find → no cache', 'null → stored', 'list.sort → for everyone ✗'], hl: [2] } }, note: '@Cacheable(cacheNames = "search", unless = "#result.isEmpty()")', m: ['viaThis(1)', 'bypassed', 'load 1'] },
    { tag: 'CODE', n: 'Conditions', h: 'condition before, unless after the call',
      p: ['`condition` is checked **before** the call: if false, the cache is neither asked nor filled. In the example only the first three pages are cached, since hardly anyone looks at page 5. `unless` is checked **afterwards** and knows `#result`: empty search results are not stored. The program shows both: `zzz` and `page 5` are executed twice.',
        'Expressions are strings; a typing error appears only at the call. `#nope` gives `Null key returned for cache operation`. Parameter names need `-parameters`, which Boot sets. If the expression becomes longer than a line, write a method: `key = "@keys.search(#q, #page)"` calls a bean. Then it can be tested and has a name.'],
      c: ['tip', 'Long SpEL is untested code. Move it into a bean: "@keys.search(#q)".'], on: ['proxy'], o: { mem: { c: ['condition: #page < 3', 'unless: #result.isEmpty()'], hl: [0, 1] } }, note: 'condition = "#page < 3", unless = "#result.isEmpty()"', m: ['search(pen, 5) ×2', 'not used', '2 calls'] },
    { tag: 'CONCEPT', n: 'Caffeine', h: 'The cache in the heap: size, time, statistics',
      p: ['Caffeine is the usual local cache. Three settings matter: `maximumSize` (otherwise it grows without limit), `expireAfterWrite` (the maximum age) and `recordStats`. In Boot: `spring.cache.caffeine.spec=maximumSize=10000,expireAfterWrite=10m`. Different settings per cache are possible with `registerCustomCache`, as in the second program: `rates` lives for 60 seconds with at most two entries.',
        'It does not simply throw out the oldest entry but estimates by frequency (W-TinyLFU), so a single pass over all products does not destroy the popular ones. The program turns a **ticker** instead of waiting: after 59 s still 1, after 60 s a new value. `expireAfterAccess` extends with every read: good for sessions, dangerous for data, since a popular entry then never becomes fresh.'],
      c: ['key', 'maximumSize + expireAfterWrite + recordStats: never a cache without these three.'], on: ['cache'], o: { mem: { c: ['EUR 59 s ✓', 'EUR 60 s ✗', 'size 2 of 2'], hl: [1] } }, note: 'Caffeine.newBuilder().maximumSize(10_000).expireAfterWrite(Duration.ofMinutes(10)).recordStats()', m: ['after 60 s', 'expired', 'loads anew'], hub: [['sys', 'eviction-policies']] },
    { tag: 'PROBLEM', n: 'Stampede', h: 'The entry expires, and 500 threads load it',
      p: ['A popular entry expires at the busiest time. All requests that arrive in the next 200 ms find nothing and start the same expensive query: a **cache stampede**. The database, which had been idle because of the cache, gets 500 times the load at once. The program with eight threads shows several loads.',
        '`@Cacheable(sync = true)` lets one thread load per key while the others wait: exactly one load. It works per JVM; with 20 instances at most 20 loads remain, which is usually fine. `sync` cannot be combined with `unless` or several cache names. Further means: `refreshAfterWrite` renews in the background and delivers the old value meanwhile, and a random addition to the lifetime (**jitter**) so that not everything expires together.'],
      c: ['key', 'sync = true for expensive, popular entries. Jitter against simultaneous expiry.'], bad: ['db'], on: ['proxy'], f: [['proxy', 'db', 'bad', '8 × load']], o: { mem: { c: ['without sync: many', 'sync = true: 1'], hl: [1] } }, note: '@Cacheable(cacheNames = "slow", sync = true)', m: ['8 threads', 'expired', '1 load'], hub: [['sys', 'cache-stampede']] },
    { tag: 'TRADE-OFF', n: 'Local or shared', h: 'Caffeine or Redis?',
      p: ['A **local** cache answers in under a microsecond, needs no server and does not fail. But each instance has its own: with ten instances the same product is loaded ten times, and after a change nine still have the old value. A **shared** cache in Redis is the same for all and survives a deployment. In exchange each access is a network call of about 0.5 ms plus serialisation, and Redis becomes a component that can fail.',
        'The combination of both (near cache) is the fastest and the hardest to keep correct. Rule: small, rarely changed things such as countries, tariffs, settings: Caffeine with a short lifetime. Large or expensive things that all instances need: Redis. If the source answers in 1 ms anyway, no cache is the right answer.'],
      c: ['key', 'Local: fastest, but one copy per instance. Redis: one copy, but a network call.'], on: ['cache'], o: { mem: { c: ['instance 1: 150', 'instance 2: 120 (old)', 'Redis: 150'], hl: [1] } }, note: 'heap ≈ 100 ns   ·   Redis ≈ 0.5 ms   ·   database ≈ 1–20 ms', m: ['10 instances', '10 copies', 'different ages'],
      table: [['', 'Caffeine', 'Redis'], ['Access', '≈ 100 ns', '≈ 0.5 ms'], ['Copies', 'one per instance', 'one'], ['Serialisation', 'no, the same object', 'yes, a copy'], ['After a restart', 'empty', 'filled'], ['Failure', 'not possible', 'must be handled']] },
    { tag: 'CONCEPT', n: 'Redis', h: 'Lifetime, prefix, JSON',
      p: ['With `spring-boot-starter-data-redis` and `spring.cache.type=redis` the annotations stay as they are. Set at once: `spring.cache.redis.time-to-live=10m`, since the default is **unlimited**. The key is `products::7`; with `prefixCacheNameWith("shop:v2:")` it becomes `shop:v2:products::7`. The version in the prefix is worth its weight in gold: if the record changes, increase it, and old entries are simply no longer found.',
        'The default serialiser is Java serialisation: the classes must be `Serializable`, a change of the class breaks reading, and it is a security risk. Take JSON per cache with the concrete type. During a rolling deployment old and new code read the **same** cache; without a new prefix one of them fails at the foreign format. And set an error handler, so that an unreachable Redis means “miss” and not “500”.'],
      c: ['warn', 'Redis cache without a TTL and without a version in the prefix: two problems for later.'], on: ['cache'], f: [['proxy', 'cache', 'good', 'GET shop:v2:products::7']], o: { mem: { c: ['shop:v2:products::7', 'TTL 600 s', 'JSON'], hl: [0] } }, note: 'RedisCacheConfiguration.defaultCacheConfig().entryTtl(ofMinutes(10)).prefixCacheNameWith("shop:v2:")', m: ['find(7)', 'GET, then SET EX', 'JSON'] },
    { tag: 'THEORY', n: 'Staleness', h: 'Between write and evict lies a gap',
      p: ['Even with a correct `@CacheEvict` an old value can remain. Reader A finds nothing and reads **old** from the database. Now writer B changes the row and evicts. Then A stores its old value: it stays until expiry. The window is small, but at a thousand requests per second it is hit. A second path are changes past the application: SQL scripts, another service.',
        'Therefore **every** entry needs a lifetime, even if you invalidate by hand: it limits how long an error lasts. If that is not enough, store a version with it and refuse older ones, or let the events of the database (change data capture) invalidate. And where stale data cause damage, such as for prices at checkout, stock and rights, do not read from the cache at all.'],
      c: ['key', 'Evict makes it mostly fresh. The TTL guarantees that a mistake ends.'], bad: ['cache'], on: ['db'], f: [['db', 'cache', 'bad', 'old value stored']], o: { mem: { c: ['A reads 120', 'B writes 150, evicts', 'A stores 120 ✗'], hl: [2] } }, note: 'maximum error = lifetime of the entry', m: ['A and B', '120 again', 'until the TTL'], hub: [['sys', 'cache-invalidation']] },
    { tag: 'TRADE-OFF', n: 'Better not', h: 'What does not belong in the cache',
      p: ['Do not cache: what changes with every read; what is hardly ever asked for twice (search with free text: hit rate 3 %); what must be exact (balances, stock, permissions); personal data without the user in the key; and slow queries that lack an index. A cache in front of a bad query hides it until the first restart, when everything has to be loaded at once.',
        'Measure the hit rate: `cache.gets{result="hit"}` against `miss` in Micrometer; Boot binds the metrics if statistics are recorded. Below about 50 % the effort is hardly worth it. And ask what happens if the cache is **empty**: can the database carry the full load? If not, the cache is no longer an optimisation but a component without which you are down.'],
      c: ['tip', 'First the index, then the cache. And measure the hit rate.'], on: ['db'], dim: ['cache'], o: { mem: { c: ['hit rate 95 % ✓', 'hit rate 3 % ✗', 'balance ✗'], hl: [0] } }, note: 'cache.gets{cache="products",result="hit"}', m: ['free text search', '3 % hits', 'pointless'] },
    { tag: 'INTERVIEW', n: 'In the interview', h: '“You add @Cacheable and it does not work”',
      p: ['Causes in order: `@EnableCaching` is missing; the call comes from the same class; the method is private or final; the key differs each time (an object without `equals`, a timestamp, an array in `key = "#ids"`); `condition` or `unless` prevents it; the method throws; each instance has its own cache. Turn on `logging.level.org.springframework.cache=TRACE` to see key, hit and miss.',
        'Then the design question: “How do you keep the cache correct?” A lifetime always, evict after the commit on changes, a version in the prefix, no exact data. “What happens if a popular key expires?” Stampede: `sync`, refresh ahead, jitter. “Caffeine or Redis?” By number of instances, size, tolerated age. “What if Redis is down?” Treat it as a miss, with a short timeout, and protect the database by a limit.'],
      c: ['key', 'Name for each cache: key, lifetime, who invalidates, what happens when it is empty.'], on: ['svc', 'proxy', 'cache', 'db'], o: { mem: { c: ['key', 'TTL', 'evict', 'empty?'], hl: [0, 1, 2, 3] } }, note: 'logging.level.org.springframework.cache=TRACE', m: ['interviewer', '4 questions', 'per cache'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['`@Cacheable` asks first, `@CachePut` always runs, `@CacheEvict` deletes. All three work only through the proxy. One name per kind of result, everything relevant in the key, immutable records as values.',
        'Never without a maximum size and a lifetime. `sync = true` for expensive entries. In Redis JSON, TTL and a version in the prefix. And first ask whether the database simply lacks an index.'],
      c: ['key', 'A cache makes correct things fast and wrong things hard to find.'], on: ['svc', 'proxy', 'cache', 'db'], o: { mem: { c: ['key', 'size', 'TTL', 'sync', 'records', 'metrics'], hl: [2] } }, note: '@Cacheable(cacheNames = "products", key = "#id", sync = true)', m: ['key', 'TTL', 'hit rate'],
      table: [['Annotation', 'Method runs', 'Cache'], ['@Cacheable', 'only on a miss', 'reads, stores'], ['@CachePut', 'always', 'stores'], ['@CacheEvict', 'always', 'deletes after success'], ['… allEntries = true', 'always', 'empties everything'], ['… beforeInvocation = true', 'always', 'deletes before, also on failure']] },
  ],
  code: { title: 'JAVA', name: 'CacheAnnotations.java', note: '“load” is printed only when the method really runs. Look for the lines that are missing.', lib: 'Spring Framework 7.1 (spring-context)', src: `import java.util.*;
import org.springframework.cache.*;
import org.springframework.cache.annotation.*;
import org.springframework.cache.concurrent.ConcurrentMapCacheManager;
import org.springframework.context.annotation.*;

record Product(long id, String name, int cents) { }

class Catalog {
  final Map<Long, Product> table = new TreeMap<>(Map.of(1L, new Product(1, "pen", 120), 2L, new Product(2, "ink", 300)));

  @Cacheable("products")
  public Product find(long id) { System.out.println("    load " + id); return table.get(id); }

  @Cacheable(cacheNames = "search", key = "#q.toLowerCase() + ':' + #page", condition = "#page < 3", unless = "#result.isEmpty()")
  public List<String> search(String q, int page) {
    System.out.println("    search " + q + " page " + page);
    return table.values().stream().map(Product::name).filter(n -> n.contains(q.toLowerCase())).toList();
  }

  @Caching(put = @CachePut(cacheNames = "products", key = "#p.id"), evict = @CacheEvict(cacheNames = "search", allEntries = true))
  public Product update(Product p) { System.out.println("    update " + p.id()); table.put(p.id(), p); return p; }

  @CacheEvict("products")
  public void delete(long id) { System.out.println("    delete " + id); table.remove(id); }

  public Product viaThis(long id) { return find(id); }               // self-invocation: no proxy, no cache

  @Cacheable("products")
  public String nameOf(long id) { return "name of " + id; }          // same cache, same key, different type
}

@Configuration
@EnableCaching
class Config {
  @Bean CacheManager cacheManager() { return new ConcurrentMapCacheManager("products", "search"); }
  @Bean Catalog catalog() { return new Catalog(); }
}

public class Main {
  public static void main(String[] args) {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
      Catalog c = ctx.getBean(Catalog.class);
      Cache products = ctx.getBean(CacheManager.class).getCache("products");
      System.out.println("find twice"); c.find(1); System.out.println("  " + c.find(1));
      System.out.println("update"); c.update(new Product(1, "pen", 150)); System.out.println("  " + c.find(1));
      System.out.println("null is cached too"); c.find(9); c.find(9);
      System.out.println("search"); c.search("PEN", 0); c.search("pen", 0); c.search("zzz", 0); c.search("zzz", 0); c.search("pen", 5); c.search("pen", 5);
      System.out.println("self-invocation"); c.viaThis(1);
      System.out.println("delete"); c.delete(1); System.out.println("  in the cache: " + (products.get(1L) != null));
      System.out.println("shared cache name"); c.find(2);
      try { String s = c.nameOf(2); } catch (ClassCastException e) { System.out.println("  ClassCastException"); }
    }
  }
}`, out: `find twice
    load 1
  Product[id=1, name=pen, cents=120]
update
    update 1
  Product[id=1, name=pen, cents=150]
null is cached too
    load 9
search
    search PEN page 0
    search zzz page 0
    search zzz page 0
    search pen page 5
    search pen page 5
self-invocation
    load 1
delete
    delete 1
  in the cache: false
shared cache name
    load 2
  ClassCastException` },
  codes: [
    { title: 'JAVA', name: 'CaffeineCache.java', note: 'Expiry with a clock that is turned by hand, statistics, and eight threads with and without sync.', lib: 'Caffeine 3.3, Spring Framework 7.1 (context-support)', src: `import java.time.Duration;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import com.github.benmanes.caffeine.cache.Caffeine;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.*;
import org.springframework.cache.caffeine.*;
import org.springframework.context.annotation.*;

class Rates {
  static final AtomicInteger loads = new AtomicInteger();
  @Cacheable("rates")
  public int rate(String c) { return loads.incrementAndGet(); }

  @Cacheable(cacheNames = "slow", sync = true)                       // one thread loads, the others wait
  public int guarded(String c) { return work(); }
  @Cacheable("slow")
  public int unguarded(String c) { return work(); }

  private int work() {
    int n = loads.incrementAndGet();
    try { Thread.sleep(500); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    return n;
  }
}

@Configuration
@EnableCaching
class Config {
  static final AtomicLong NOW = new AtomicLong();                    // a clock we can turn, instead of waiting
  @Bean CacheManager cacheManager() {
    var m = new CaffeineCacheManager();
    m.setCaffeine(Caffeine.newBuilder().maximumSize(100).expireAfterWrite(Duration.ofMinutes(10)));       // for all others
    m.registerCustomCache("rates", Caffeine.newBuilder().maximumSize(2).expireAfterWrite(Duration.ofSeconds(60))
        .ticker(NOW::get).executor(Runnable::run).recordStats().build());
    return m;
  }
  @Bean Rates rates() { return new Rates(); }
}

public class Main {
  static int inParallel(Rates r, java.util.function.Consumer<String> call, String key) throws Exception {
    Rates.loads.set(0);
    var start = new CountDownLatch(1);
    try (var pool = Executors.newFixedThreadPool(8)) {
      for (int i = 0; i < 8; i++) pool.submit(() -> { start.await(); call.accept(key); return 0; });
      start.countDown();
    }
    return Rates.loads.get();
  }

  public static void main(String[] args) throws Exception {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
      Rates r = ctx.getBean(Rates.class);
      System.out.println("first " + r.rate("EUR") + ", again " + r.rate("EUR"));
      Config.NOW.addAndGet(Duration.ofSeconds(59).toNanos());
      System.out.println("after 59 s " + r.rate("EUR"));
      Config.NOW.addAndGet(Duration.ofSeconds(1).toNanos());
      System.out.println("after 60 s " + r.rate("EUR"));

      for (String c : List.of("USD", "INR", "JPY")) r.rate(c);
      var cache = (CaffeineCache) ctx.getBean(CacheManager.class).getCache("rates");
      cache.getNativeCache().cleanUp();
      var s = cache.getNativeCache().stats();
      System.out.println("size " + cache.getNativeCache().estimatedSize() + " of 2, hits " + s.hitCount() + ", misses " + s.missCount() + ", evicted " + s.evictionCount());

      int without = inParallel(r, k -> r.unguarded(k), "a"), with = inParallel(r, k -> r.guarded(k), "b");
      System.out.println("8 threads, without sync: more than one load " + (without > 1) + "; with sync: " + with);
    }
  }
}`, out: `first 1, again 1
after 59 s 1
after 60 s 2
size 2 of 2, hits 2, misses 5, evicted 3
8 threads, without sync: more than one load true; with sync: 1` },
    { title: 'JAVA', name: 'TtlCache.java', note: 'A cache with expiry, LRU and jitter in plain Java.', src: `import java.util.*;
import java.util.function.*;

/** Cache-aside with expiry, jitter and an early refresh: the ideas behind every caching library. */
class TtlCache<K, V> {
  private record Entry<V>(V value, long expires) { }
  private final Map<K, Entry<V>> map = new LinkedHashMap<>(16, 0.75f, true);        // access order = LRU
  private final int max; private final long ttl; private final LongSupplier clock; private final IntUnaryOperator jitter;
  int hits, misses, evictions;

  TtlCache(int max, long ttl, LongSupplier clock, IntUnaryOperator jitter) { this.max = max; this.ttl = ttl; this.clock = clock; this.jitter = jitter; }

  V get(K key, Function<K, V> load) {
    Entry<V> e = map.get(key);
    if (e != null && clock.getAsLong() < e.expires()) { hits++; return e.value(); }
    misses++;
    V v = load.apply(key);
    map.put(key, new Entry<>(v, clock.getAsLong() + ttl + jitter.applyAsInt((int) ttl / 10)));
    if (map.size() > max) { map.remove(map.keySet().iterator().next()); evictions++; }
    return v;
  }
  void evict(K key) { map.remove(key); }
  Set<K> keys() { return map.keySet(); }
}

public class Main {
  public static void main(String[] args) {
    long[] now = {0};
    var db = new HashMap<>(Map.of("a", 1, "b", 2, "c", 3));
    int[] queries = {0};
    Function<String, Integer> load = k -> { queries[0]++; return db.get(k); };

    var cache = new TtlCache<String, Integer>(2, 100, () -> now[0], bound -> 0);
    cache.get("a", load); cache.get("a", load); cache.get("b", load); cache.get("a", load);
    cache.get("c", load);                                            // b was unused the longest
    System.out.println("keys " + cache.keys() + ", queries " + queries[0] + ", hits " + cache.hits);

    db.put("a", 10);
    System.out.println("stale: " + cache.get("a", load));            // up to the end of the lifetime
    cache.evict("a");
    System.out.println("evicted: " + cache.get("a", load));
    now[0] = 100;
    db.put("a", 11);
    System.out.println("expired: " + cache.get("a", load));

    // 1000 entries, all filled at the same moment: how many expire in the worst millisecond?
    var random = new Random(7);
    for (int spread : new int[] { 1, 20 }) {
      var perTick = new TreeMap<Long, Integer>();
      for (int i = 0; i < 1000; i++) perTick.merge(100L + random.nextInt(spread), 1, Integer::sum);
      System.out.println("jitter up to " + (spread - 1) + " ms: worst moment " + Collections.max(perTick.values()) + " reloads");
    }
  }
}`, out: `keys [a, c], queries 3, hits 2
stale: 1
evicted: 10
expired: 11
jitter up to 0 ms: worst moment 1000 reloads
jitter up to 19 ms: worst moment 61 reloads` },
  ],
  quiz: [
    ['Two methods `find(long)` and `nameOf(long)` both use `@Cacheable("products")`. What happens?', ['They share entries: ClassCastException or a wrong value', 'Spring adds the method name', 'An error at start-up', 'Nothing special'], 0, 'The default key consists only of the parameters.'],
    ['What does `sync = true` do?', ['Synchronises several instances', 'Writes to Redis at once', 'Only one thread per key loads, the others wait', 'Makes the cache transactional'], 2, 'That avoids the stampede within a JVM.'],
    ['Why does an entry need a TTL although every change evicts it?', ['Because of the memory', 'Evict works only once', 'Redis requires it', 'Races and changes past the application would otherwise remain forever'], 3, 'The lifetime limits the duration of any error.'],
  ],
  cheat: ['@EnableCaching + CacheManager (Caffeine, Redis).', '@Cacheable(cacheNames, key, condition, unless, sync).', '@CachePut stores the result, @CacheEvict(allEntries, beforeInvocation).', 'Key = all parameters, not the method; add tenant, user, language.', 'this.find() bypasses the cache.', 'Caffeine: maximumSize, expireAfterWrite, recordStats.', 'Redis: time-to-live, JSON, prefix with a version.', 'Never cache entities, balances or permissions.'],
}),
'spring-data-redis-mongo': lesson({
  min: 23,
  learn: ['Use StringRedisTemplate and choose serialisers deliberately', 'Name the Redis structure for a counter, a ranking, a lock, a queue', 'Build a lock and a rate limit that do not break', 'Model documents: embed or reference', 'Write queries, updates and aggregations with MongoTemplate', 'Say when PostgreSQL alone is enough'],
  met: ['Task', 'Command', 'Result'],
  boxes: [['app', 'Spring application', 'gear', 'templates, repositories'], ['conv', 'Serialiser / converter', 'code', 'objects → bytes, BSON'], ['redis', 'Redis', 'bolt', 'structures in memory'], ['mongo', 'MongoDB', 'db', 'documents']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'DATA', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Two stores beside the relational database',
      p: ['Sooner or later a Java team meets two names. **Redis**: a server that holds data structures in memory and answers in under a millisecond. It counts, limits, ranks, locks, and keeps sessions and caches. **MongoDB**: a database for documents, that is for nested objects without a fixed table schema, with queries and indexes on any field.',
        'Spring Data covers both with the pattern you know: repositories for the simple, templates for the rest. The Java side is quickly learned. The hard questions are different ones: which bytes really end up in the store, what is atomic, what is lost in a crash, and how do you cut a document? This lesson answers them without a server: the programs show what Spring **would send**.'],
      c: ['key', 'Redis: structures and speed. MongoDB: documents and flexible queries. Neither is “SQL, only faster”.'], on: ['app'], o: { mem: { c: ['counter', 'ranking', 'session', 'product with 40 attributes'], hl: [0, 1, 2, 3] } }, note: 'spring-boot-starter-data-redis   ·   spring-boot-starter-data-mongodb', m: ['which store?', 'depends on the access', 'not on fashion'], hub: [['sql', 'sql-vs-nosql']] },
    { tag: 'CONCEPT', n: 'The template', h: 'StringRedisTemplate: one method group per structure',
      p: ['Boot creates two beans: `RedisTemplate<Object, Object>` and `StringRedisTemplate`. The operations are grouped by structure: `opsForValue()` for strings and counters, `opsForHash()`, `opsForList()`, `opsForSet()`, `opsForZSet()`. `opsForValue().set("otp:asha", "4711", Duration.ofMinutes(5))` corresponds to the command `SET otp:asha 4711 EX 300`.',
        'The driver underneath is **Lettuce**: one connection shared by all threads, since Redis executes commands one after the other anyway. A pool is needed only for blocking commands and transactions. Set `spring.data.redis.timeout`; the default is 60 seconds, far too long for a cache. A template method returns `null` if the key does not exist, and within a pipeline too, which leads to surprising `NullPointerException`s.'],
      c: ['tip', 'Take StringRedisTemplate, readable keys such as session:42, and a short timeout.'], on: ['app', 'redis'], f: [['app', 'redis', 'good', 'SET … EX 300']], o: { mem: { c: ['otp:asha = 4711', 'TTL 300'], hl: [0] } }, note: 'redis.opsForValue().set("otp:asha", "4711", Duration.ofMinutes(5));', m: ['store the code', 'SET … EX 300', 'gone by itself'] },
    { tag: 'PROBLEM', n: 'Which bytes', h: '\\xac\\xed\\x00\\x05t\\x00 in front of your key',
      p: ['You store with `RedisTemplate` under `session:42`, look with `redis-cli` and find `"\\xac\\xed\\x00\\x05t\\x00\\nsession:42"`. That is Java serialisation, the default of `RedisTemplate`. The first program prints it: `....t..session:42`. Other languages cannot read it, `redis-cli` does not find the key, and `StringRedisTemplate` in the same application does not either.',
        'So decide on the format yourself: keys as strings, values as JSON with a concrete type. `JacksonJsonRedisSerializer<>(Session.class)` writes only the fields. The generic variant writes the class name into the JSON, which ties the data to your package structure and, with loose settings, opens a door for attacks. And think of the next version: new fields must be tolerated, renamed ones break old entries.'],
      c: ['warn', 'Never leave the default Java serialisation: keys as strings, values as JSON.'], bad: ['conv'], on: ['redis'], f: [['conv', 'redis', 'bad', '\\xac\\xed…']], o: { mem: { c: ['....t..session:42 ✗', 'session:42 ✓', '{"user":"asha",…}'], hl: [0] } }, note: 'template.setKeySerializer(RedisSerializer.string()); template.setValueSerializer(json);', m: ['KEYS session:*', 'nothing found', 'wrong bytes'] },
    { tag: 'CONCEPT', n: 'Structures', h: 'Choose the structure, not only the key',
      p: ['Whoever stores everything as a JSON string gives away the best part. A **hash** holds fields that change individually: `HINCRBY cart:7 pen 1`. A **sorted set** is a ranking that is always sorted: `ZINCRBY board 30 asha`, `ZREVRANGE board 0 9`. A **set** answers “has this user already voted?”. A **list** or better a **stream** is a queue; a **HyperLogLog** counts different visitors with 12 KB.',
        'The third program rebuilds four of them. The gain lies in **atomicity**: Redis executes commands one after the other in a single thread, so `INCR` is correct with a thousand clients, whereas “read, add one, write” in Java loses updates. This thread also means: a slow command, such as `KEYS *` on ten million keys, stops everyone. Use `SCAN` instead.'],
      c: ['key', 'One command = atomic. Several commands = a race, unless Lua or MULTI.'], on: ['redis'], o: { mem: { c: ['asha = 80', 'ben = 70', 'chen = 20'], hl: [0] } }, note: 'redis.opsForZSet().incrementScore("board", "asha", 30);', m: ['top 2', 'ZREVRANGE 0 1', '[asha, ben]'],
      table: [['Task', 'Structure', 'Command'], ['cache, one-time code', 'string + TTL', 'SET k v EX 300'], ['counter, rate limit', 'string', 'INCR, EXPIRE'], ['basket, session', 'hash', 'HSET, HINCRBY'], ['ranking', 'sorted set', 'ZINCRBY, ZREVRANGE'], ['seen already?', 'set', 'SADD → 0 or 1'], ['work queue', 'stream', 'XADD, XREADGROUP']] },
    { tag: 'CASE', n: 'Rate limit', h: 'INCR, then EXPIRE: two commands, one gap',
      p: ['At most 100 requests per minute and user: `INCR rate:asha`, and if the result is 1, `EXPIRE rate:asha 60`. If the process dies between the two, the counter has no expiry, and Asha is locked out **forever**. The remedy is a small Lua script, which Redis executes in one piece, or `SET key 0 NX EX 60` before the `INCR`. In Spring: `redis.execute(RedisScript.of(lua, Long.class), keys, args)`.',
        'The fixed window has a second weakness: 100 requests at 11:59:59 and another 100 at 12:00:00 are allowed. A sliding window with a sorted set or a **token bucket** prevents that. And decide what applies if Redis does not answer: let requests through (*fail open*) for normal APIs, refuse them for a login. The third program shows the simple variant: `[200, 200, 200, 429, 429]`.'],
      c: ['warn', 'Two commands are not one. Counter and expiry belong in one Lua script.'], on: ['redis'], bad: ['app'], o: { mem: { c: ['INCR → 1', '✗ crash', 'no EXPIRE: locked for ever'], hl: [2] } }, note: 'local n = redis.call("INCR", KEYS[1]); if n == 1 then redis.call("EXPIRE", KEYS[1], ARGV[1]) end; return n', m: ['5 requests', 'INCR', '3 × 200, 2 × 429'], hub: [['rest', 'rate-limit-algorithms'], ['sys', 'rate-limiting']] },
    { tag: 'PROBLEM', n: 'Locks', h: 'A lock that expires while you are working',
      p: ['`SET lock:report A NX PX 30000` gives exactly one instance the lock, and the expiry protects against a crash. But: A pauses for 40 seconds (garbage collection, slow query). The lock expires, B gets it, and now **two** are working. When A finishes and simply deletes, it deletes B’s lock. Therefore the value is a random token, and the release checks it in a Lua script. The third program shows it: `A releases a foreign lock: false`.',
        'Even then two may work at the same time for a moment. So use such a lock only for **efficiency** (“the report should not run twice”), never for **correctness** (“money must not be booked twice”). For that you need a unique constraint, a version or a fencing token that the database checks. For scheduled jobs ShedLock is enough, Redisson renews locks automatically.'],
      c: ['key', 'A Redis lock saves double work. It does not guarantee correctness.'], bad: ['app'], on: ['redis'], o: { mem: { c: ['A: 0–30 s', 'A pauses', 'B: from 30 s', 'A deletes? ✗'], hl: [3] } }, note: 'if redis.call("GET", KEYS[1]) == ARGV[1] then return redis.call("DEL", KEYS[1]) else return 0 end', m: ['A slow', 'lock expired', 'A and B work'] },
    { tag: 'THEORY', n: 'Durability', h: 'What a Redis crash costs you',
      p: ['Redis works in memory and writes to disk on the side. **RDB**: a snapshot every few minutes; on a crash the changes since then are gone. **AOF** with `everysec`: at most about one second. Replication is asynchronous, so a failover can lose confirmed writes. If the memory is full, `maxmemory-policy` decides: `noeviction` (the default) refuses writes, `allkeys-lru` throws out old keys. For a cache you want the latter, for baskets never.',
        'So separate cache and data into two instances. In a **cluster** keys are distributed over 16384 slots; commands with several keys need all of them in the same slot. A **hash tag** achieves that: only the part in braces counts. The program computes it: `cart:42` and `user:42` have different slots, `cart:{42}` and `user:{42}` the same one, 8000.'],
      c: ['key', 'Ask for each key: may it be gone tomorrow? If not, is Redis the right place?'], on: ['redis'], o: { mem: { c: ['cart:42 → 15749', 'user:42 → 15880', 'cart:{42} → 8000', 'user:{42} → 8000'], hl: [2, 3] } }, note: 'maxmemory 4gb   ·   maxmemory-policy allkeys-lru   ·   appendfsync everysec', m: ['crash', 'last second', 'may be gone'] },
    { tag: 'CONCEPT', n: 'Documents', h: 'A record becomes a document',
      p: ['MongoDB stores BSON: nested objects and lists, up to 16 MB per document. The second program writes an order with address and lines: **one** document, where a relational model needs three tables. `@Document("orders")` names the collection, `@Id` becomes `_id`, `@Field("st")` shortens a name. Records work, with the constructor as the way back.',
        'By default Spring adds a field `_class` with the class name, needed for polymorphic fields; with a `DefaultMongoTypeMapper(null)` it disappears. A document of a different form is no error: if `address` is missing, the field is `null`, and unknown fields are ignored. Flexible for the store means: **your code** has to cope with all forms that ever existed. The schema has not disappeared, it has moved into the application.'],
      c: ['key', 'No fixed schema does not mean no schema: now the code carries it.'], on: ['app', 'conv', 'mongo'], f: [['conv', 'mongo', 'good', 'BSON']], o: { mem: { c: ['_id: o-1', 'st: OPEN', 'address: {city, zip}', 'lines: [{…}, {…}]'], hl: [2, 3] } }, note: '@Document("orders") record Order(@Id String id, @Field("st") String state, Address address, List<Line> lines) { }', m: ['save(order)', '1 document', 'instead of 3 tables'] },
    { tag: 'TRADE-OFF', n: 'Embed, refer', h: 'What is read together is stored together',
      p: ['**Embed** if the parts belong to the whole, are read with it and stay limited: lines of an order, addresses. Then one read fetches everything, and one write changes everything atomically. **Reference** by id if the part has a life of its own, is used by many or grows without limit: customer, product, comments of a popular post. An array that grows forever makes every read slower and ends at 16 MB.',
        'In between lies the deliberate **copy**: the order line contains the name and price at the time of purchase. This is not redundancy but business truth, since the invoice must not change if the product does. Avoid `@DBRef`: it loads with one query per reference, that is N+1. Model starting from the **queries**, not from the entities: that is the greatest change for people from the SQL world.'],
      c: ['key', 'Belongs to it and limited → embed. Life of its own or unlimited → reference.'], on: ['mongo'], o: { mem: { c: ['order { lines [2] } ✓', 'post { comments [90000] } ✗', 'productId + name + price ✓'], hl: [0, 2] } }, note: 'comments: own collection, index on { postId: 1, createdAt: -1 }', m: ['90,000 comments', 'own collection', 'index'],
      table: [['', 'Embed', 'Reference'], ['Reading', 'one access', 'several or $lookup'], ['Atomic change', 'yes', 'only with a transaction'], ['Growth', 'limited (16 MB)', 'any'], ['Changes of the part', 'in every copy', 'in one place']] },
    { tag: 'CODE', n: 'Queries', h: 'Criteria with the names of your fields',
      p: ['`MongoRepository` offers derived names as in JPA. For more there is `MongoTemplate`: `query(where("state").is("OPEN").and("address.city").in("Pune", "Goa"))`. The program prints what becomes of it: `{"st": "OPEN", "address.city": {"$in": [...]}}`. The converter translates `state` into `st`. For conditions on **one** list element you need `elemMatch`; without it a pen with quantity 1 and an ink with quantity 5 would together fulfil “pen and at least 2”.',
        'Without an index MongoDB reads every document. `@CompoundIndex` and `@Indexed` only describe; they are not created automatically (`auto-index-creation` is off), and that is right: create indexes with a migration tool such as Mongock. `explain()` shows `IXSCAN` or `COLLSCAN`. Never build queries from the raw JSON of the client: `{"$ne": null}` as a password is a classic injection.'],
      c: ['warn', 'Several conditions on one list element: elemMatch.'], on: ['app', 'conv', 'mongo'], f: [['app', 'conv', 'good', 'state'], ['conv', 'mongo', 'good', 'st']], o: { mem: { c: ['st = OPEN', 'address.city in …', 'lines elemMatch {pen, ≥ 2}'], hl: [2] } }, note: 'where("lines").elemMatch(where("sku").is("pen").and("qty").gte(2))', m: ['find(q)', '{ st: …, lines: … }', 'max. 20'] },
    { tag: 'CONCEPT', n: 'Changes', h: 'Update a field, not the whole document',
      p: ['`save(order)` replaces the **whole** document. If two do that at the same time, one change is lost, as with JPA; there is no dirty checking here. Better are targeted updates: `new Update().set("state", "PAID").inc("version", 1).push("lines", …)` become `$set`, `$inc`, `$push`, and MongoDB executes them **atomically per document**. With a condition in the query (`state = OPEN`) this is a check and change in one step.',
        '`@Version` works too: `save` then compares the version and throws `OptimisticLockingFailureException`. Transactions over several documents exist, with a replica set and a `MongoTransactionManager`; but if you need them constantly, the documents are cut wrongly. How securely something is written is decided by `writeConcern: majority`, the default since MongoDB 5.'],
      c: ['key', 'Atomic is the single document. Cut documents so that this suffices.'], on: ['mongo'], f: [['app', 'mongo', 'good', '$set $inc $push']], o: { mem: { c: ['$set st: PAID', '$inc version: 1', '$push lines: pad'], hl: [0] } }, note: 'mongo.updateFirst(query(where("id").is(id).and("state").is("OPEN")), update, Order.class)', m: ['pay', '1 atomic update', 'modified 1 or 0'] },
    { tag: 'CONCEPT', n: 'Aggregation', h: 'A pipeline instead of GROUP BY',
      p: ['Analyses are a chain of stages: `$match` filters, `$unwind` makes a document out of each list element, `$group` sums, `$sort`, `$limit`. In the program: the three best-selling articles from paid orders. Each stage gets the result of the previous one, like a Java stream, only in the database. `$match` belongs at the beginning, since only there can an index help.',
        '`$lookup` is a left join; it is allowed, but if every page needs it, the relational model was the better choice. The names in the Java builder are checked only at run time; pay attention to mapped names (`st` instead of `state`) if you use untyped aggregations. For reports on large amounts run them on a secondary or in a separate analysis system.'],
      c: ['tip', '$match first: fewer documents, and the index works.'], on: ['mongo'], o: { mem: { c: ['$match', '$unwind', '$group', '$sort', '$limit'], hl: [0] } }, note: 'newAggregation(match(…), unwind("lines"), group("lines.sku").sum("lines.qty").as("sold"), sort(DESC, "sold"), limit(3))', m: ['top 3', '5 stages', '3 documents'] },
    { tag: 'INTERVIEW', n: 'In the interview', h: '“When NoSQL, when PostgreSQL?”',
      p: ['A mature answer begins with the access: “PostgreSQL is my default: transactions, joins, constraints, and with `jsonb` flexible attributes too. Redis is added when I need shared, short-lived state with very fast access: cache, sessions, rate limits, rankings. MongoDB if the data really are documents, are read as a whole, vary in form and must be distributed across several servers.”',
        'Follow-ups: “Is Redis single-threaded?” Commands are executed one after the other, I/O may use several threads. “How do you release a lock?” With a token and Lua. “Is a Redis lock safe?” For efficiency, not for correctness. “Embed or reference?” By reading together, growth and own life. “Does MongoDB have transactions?” Yes, but the single document is atomic, and you should design for that.'],
      c: ['key', 'Name the access pattern first, then the product. And the price: one more system to operate.'], on: ['app', 'redis', 'mongo'], o: { mem: { c: ['PostgreSQL: default', 'Redis: + fast, short-lived', 'MongoDB: documents'], hl: [0] } }, note: 'jsonb + GIN index covers many “we need MongoDB” cases', m: ['interviewer', 'access first', 'then the product'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['Redis: string keys, JSON values, a TTL and a suitable structure. Single commands are atomic, several need Lua. Locks with a token, for efficiency only. Ask what a crash may cost, and separate cache from data.',
        'MongoDB: model by queries, embed what belongs together and stays limited. Update with `$set` instead of `save`, `elemMatch` for list elements, indexes by migration. The single document is the unit of atomicity. And if PostgreSQL is enough, stay with it.'],
      c: ['key', 'Every additional store is a second truth, a second backup and a second on-call plan.'], on: ['app', 'conv', 'redis', 'mongo'], o: { mem: { c: ['StringRedisTemplate', 'TTL', 'Lua', 'embed', '$set', 'elemMatch'], hl: [0, 3] } }, note: 'redis: SET k v NX PX 30000   ·   mongo: updateFirst(query, $set)', m: ['structure', 'atomicity', 'durability'],
      table: [['Need', 'Means'], ['one-time code, session', 'Redis string or hash + TTL'], ['ranking', 'sorted set'], ['rate limit', 'INCR + EXPIRE in Lua'], ['job only once', 'lock with a token, ShedLock'], ['object with nested parts', 'MongoDB document'], ['flexible attributes in SQL', 'PostgreSQL jsonb']] },
  ],
  code: { title: 'JAVA', name: 'RedisBytes.java', note: 'No server: the bytes, keys and cluster slots that Spring Data Redis would use.', lib: 'Spring Data Redis 4.2 (Jackson 3)', src: `import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.*;
import org.springframework.data.redis.cache.RedisCacheConfiguration;
import org.springframework.data.redis.hash.ObjectHashMapper;
import org.springframework.data.redis.serializer.*;

record Session(String user, List<String> roles, int visits) { }

class Person implements java.io.Serializable { public String name = "Asha"; public int age = 31; }

/** Everything here happens before the network: which bytes would RedisTemplate send? */
public class Main {
  static String text(byte[] b) {                                     // unprintable bytes as a dot
    var s = new StringBuilder();
    for (byte x : b) s.append(x >= 32 && x < 127 ? (char) x : '.');
    return s.toString();
  }

  public static void main(String[] args) {
    var string = RedisSerializer.string();
    var java = RedisSerializer.java();
    var json = new JacksonJsonRedisSerializer<>(Session.class);
    Session s = new Session("asha", List.of("ADMIN"), 3);

    System.out.println("key, StringRedisTemplate: " + text(string.serialize("session:42")));
    System.out.println("key, RedisTemplate default: " + text(java.serialize("session:42")));       // the classic trap
    byte[] bytes = json.serialize(s);
    System.out.println("value as JSON (" + bytes.length + " bytes): " + text(bytes));
    System.out.println("back: " + json.deserialize(bytes));
    System.out.println("value, Java serialization: " + java.serialize(new Person()).length + " bytes, starts with " + text(Arrays.copyOf(java.serialize(new Person()), 14)));

    var hash = new TreeMap<String, String>();                        // @RedisHash stores an object as a hash
    new ObjectHashMapper().toHash(new Person()).forEach((k, v) -> hash.put(text(k), text(v)));
    System.out.println("as a hash: " + hash);

    var cache = RedisCacheConfiguration.defaultCacheConfig().entryTtl(Duration.ofMinutes(10)).prefixCacheNameWith("shop:v2:").disableCachingNullValues();
    System.out.println("cache key: " + cache.getKeyPrefixFor("products") + "7, ttl " + cache.getTtlFunction().getTimeToLive("7", null)
        + ", null allowed " + cache.getAllowCacheNullValues());
    System.out.println("cluster slots: " + slot("cart:42") + " " + slot("user:42") + ", with a tag: " + slot("cart:{42}") + " " + slot("user:{42}"));
  }

  static int slot(String key) { return io.lettuce.core.cluster.SlotHash.getSlot(key.getBytes(StandardCharsets.UTF_8)); }
}`, out: `key, StringRedisTemplate: session:42
key, RedisTemplate default: ....t..session:42
value as JSON (44 bytes): {"user":"asha","roles":["ADMIN"],"visits":3}
back: Session[user=asha, roles=[ADMIN], visits=3]
value, Java serialization: 72 bytes, starts with ....sr..Person
as a hash: {_class=Person, age=31, name=Asha}
cache key: shop:v2:products::7, ttl PT10M, null allowed false
cluster slots: 15749 15880, with a tag: 8000 8000` },
  codes: [
    { title: 'JAVA', name: 'MongoDocuments.java', note: 'No server either: a record as a document, then query, update and aggregation as MongoDB receives them.', lib: 'Spring Data MongoDB 5.2', src: `import java.time.*;
import java.util.*;
import org.bson.Document;
import org.springframework.data.annotation.*;
import org.springframework.data.domain.*;
import org.springframework.data.mongodb.core.aggregation.*;
import org.springframework.data.mongodb.core.convert.*;
import org.springframework.data.mongodb.core.mapping.*;
import org.springframework.data.mongodb.core.mapping.Field;
import org.springframework.data.mongodb.core.query.*;
import static org.springframework.data.mongodb.core.aggregation.Aggregation.*;
import static org.springframework.data.mongodb.core.query.Criteria.where;

record Line(String sku, int qty, int cents) { }
record Address(String city, String zip) { }

@org.springframework.data.mongodb.core.mapping.Document("orders")
record Order(@Id String id, String customer, @Field("st") String state, Address address, List<Line> lines, @Version Long version) { }

/** No server needed: we look at the documents and queries that Spring Data would send. */
public class Main {
  public static void main(String[] args) {
    var context = new MongoMappingContext();
    var converter = new MappingMongoConverter(NoOpDbRefResolver.INSTANCE, context);
    converter.setTypeMapper(new DefaultMongoTypeMapper(null));       // null: no _class field in the documents
    converter.afterPropertiesSet();

    var order = new Order("o-1", "Asha", "OPEN", new Address("Pune", "411001"), List.of(new Line("pen", 2, 120), new Line("ink", 1, 300)), 0L);
    var doc = new Document();
    converter.write(order, doc);
    System.out.println(doc.toJson());
    System.out.println("equal after reading: " + converter.read(Order.class, doc).equals(order));

    doc.append("coupon", "XMAS").remove("address");                  // an older or newer document
    System.out.println("other shape: address " + converter.read(Order.class, doc).address());

    var mapper = new QueryMapper(converter);
    var entity = context.getRequiredPersistentEntity(Order.class);
    Query q = Query.query(where("state").is("OPEN").and("address.city").in("Pune", "Goa").and("lines").elemMatch(where("sku").is("pen").and("qty").gte(2)))
        .with(Sort.by("customer")).limit(20);
    System.out.println("find: " + mapper.getMappedObject(q.getQueryObject(), entity).toJson());
    System.out.println("sort: " + mapper.getMappedSort(q.getSortObject(), entity).toJson() + ", limit " + q.getLimit());

    Update u = new Update().set("state", "PAID").inc("version", 1).push("lines", new Document("sku", "pad"));
    System.out.println("update: " + new UpdateMapper(converter).getMappedObject(u.getUpdateObject(), entity).toJson());

    var revenue = newAggregation(match(where("st").is("PAID")), unwind("lines"),
        group("lines.sku").sum("lines.qty").as("sold"), sort(Sort.Direction.DESC, "sold"), limit(3));
    revenue.toPipeline(Aggregation.DEFAULT_CONTEXT).forEach(stage -> System.out.println("  " + stage.toJson()));
  }
}`, out: `{"_id": "o-1", "customer": "Asha", "st": "OPEN", "address": {"city": "Pune", "zip": "411001"}, "lines": [{"sku": "pen", "qty": 2, "cents": 120}, {"sku": "ink", "qty": 1, "cents": 300}], "version": 0}
equal after reading: true
other shape: address null
find: {"st": "OPEN", "address.city": {"$in": ["Pune", "Goa"]}, "lines": {"$elemMatch": {"sku": "pen", "qty": {"$gte": 2}}}}
sort: {"customer": 1}, limit 20
update: {"$set": {"st": "PAID"}, "$inc": {"version": 1}, "$push": {"lines": {"sku": "pad"}}}
  {"$match": {"st": "PAID"}}
  {"$unwind": "$lines"}
  {"$group": {"_id": "$lines.sku", "sold": {"$sum": "$lines.qty"}}}
  {"$sort": {"sold": -1}}
  {"$limit": 3}` },
    { title: 'JAVA', name: 'MiniRedis.java', note: 'Lock, rate limit and ranking rebuilt in plain Java, with a clock turned by hand.', src: `import java.util.*;
import java.util.stream.*;

/** Four Redis structures in plain Java: string with expiry, counter, hash, sorted set. */
class MiniRedis {
  private final Map<String, Object> data = new HashMap<>();
  private final Map<String, Long> expiry = new HashMap<>();
  long now;                                                          // milliseconds, turned by hand

  private Object live(String key) {                                  // expired keys disappear when they are touched
    Long end = expiry.get(key);
    if (end != null && now >= end) { data.remove(key); expiry.remove(key); }
    return data.get(key);
  }
  boolean setNx(String key, String value, long ttl) {                // SET key value NX PX ttl
    if (live(key) != null) return false;
    data.put(key, value);
    expiry.put(key, now + ttl);
    return true;
  }
  boolean deleteIfEquals(String key, String value) {                 // in Redis a small Lua script: one atomic step
    if (!value.equals(live(key))) return false;
    data.remove(key); expiry.remove(key);
    return true;
  }
  long incr(String key, long ttlWhenNew) {
    if (live(key) == null) { data.put(key, 0L); expiry.put(key, now + ttlWhenNew); }
    return (long) data.merge(key, 1L, (a, b) -> (Long) a + (Long) b);
  }
  @SuppressWarnings("unchecked") private Map<String, Double> zset(String key) { return (Map<String, Double>) data.computeIfAbsent(key, k -> new HashMap<String, Double>()); }
  void zincrby(String key, double by, String member) { zset(key).merge(member, by, Double::sum); }
  List<String> zrevrange(String key, int n) {
    return zset(key).entrySet().stream()
        .sorted(Map.Entry.<String, Double>comparingByValue().reversed().thenComparing(Map.Entry.comparingByKey()))
        .limit(n).map(e -> e.getKey() + "=" + e.getValue().intValue()).toList();
  }
}

public class Main {
  public static void main(String[] args) {
    var redis = new MiniRedis();

    System.out.println("lock A: " + redis.setNx("lock:report", "A", 1000) + ", lock B: " + redis.setNx("lock:report", "B", 1000));
    redis.now = 1500;                                                // A is slow, its lock has expired
    System.out.println("B gets it: " + redis.setNx("lock:report", "B", 1000));
    System.out.println("A releases a foreign lock: " + redis.deleteIfEquals("lock:report", "A"));

    var answers = IntStream.range(0, 5).mapToObj(i -> redis.incr("rate:asha", 1000) <= 3 ? "200" : "429").toList();
    System.out.println("rate limit 3: " + answers);
    redis.now = 2500;
    System.out.println("next window: " + redis.incr("rate:asha", 1000));

    for (String s : List.of("asha:50", "ben:70", "chen:20", "asha:30")) redis.zincrby("board", Integer.parseInt(s.split(":")[1]), s.split(":")[0]);
    System.out.println("top 2: " + redis.zrevrange("board", 2));
  }
}`, out: `lock A: true, lock B: false
B gets it: true
A releases a foreign lock: false
rate limit 3: [200, 200, 200, 429, 429]
next window: 1
top 2: [asha=80, ben=70]` },
    { title: 'JAVA', name: 'WithServer.java', norun: true, note: 'The same tasks against a real Redis, as you would write them in a service.', src: `@Service
class Limits {
  private static final RedisScript<Long> HIT = RedisScript.of("""
      local n = redis.call('INCR', KEYS[1])
      if n == 1 then redis.call('PEXPIRE', KEYS[1], ARGV[1]) end
      return n
      """, Long.class);
  private static final RedisScript<Long> RELEASE = RedisScript.of("""
      if redis.call('GET', KEYS[1]) == ARGV[1] then return redis.call('DEL', KEYS[1]) end
      return 0
      """, Long.class);
  private final StringRedisTemplate redis;

  Limits(StringRedisTemplate redis) { this.redis = redis; }

  boolean allowed(String user) {
    Long n = redis.execute(HIT, List.of("rate:" + user), "60000");
    return n != null && n <= 100;
  }

  void once(String job, Duration max, Runnable work) {
    String token = UUID.randomUUID().toString();
    if (!Boolean.TRUE.equals(redis.opsForValue().setIfAbsent("lock:" + job, token, max))) return;
    try { work.run(); }
    finally { redis.execute(RELEASE, List.of("lock:" + job), token); }        // only the own lock
  }

  List<String> top(int n) {
    return List.copyOf(redis.opsForZSet().reverseRange("board", 0, n - 1));
  }
}` },
  ],
  quiz: [
    ['`redis-cli` does not find the key `session:42` that `RedisTemplate` has written. Why?', ['It has expired', 'The default serialiser writes keys in the Java serialisation format', 'Redis is case-sensitive', 'Lettuce encrypts'], 1, 'Use StringRedisTemplate or set a string serialiser for keys.'],
    ['How do you release a Redis lock correctly?', ['DEL lock', 'Wait for the expiry', 'EXPIRE lock 0', 'Compare the own token and delete, in one Lua script'], 3, 'Otherwise you might delete the lock of somebody else.'],
    ['Comments of a post can grow without limit. How do you model them in MongoDB?', ['As their own collection with an index on postId', 'As an array in the post', 'As @DBRef in the post', 'As a string'], 0, 'Growing arrays slow down every read and end at 16 MB.'],
  ],
  cheat: ['StringRedisTemplate: opsForValue / Hash / List / Set / ZSet.', 'Default RedisTemplate = Java serialisation: change it.', 'One command is atomic; several → Lua script.', 'Lock: SET k token NX PX ms, release by comparing the token.', 'Cluster: cart:{42} and user:{42} in one slot.', 'MongoDB: @Document, @Id, @Field; embed limited parts.', 'Update().set().inc().push() instead of save().', 'elemMatch for several conditions on one element; $match first.'],
}),
};
