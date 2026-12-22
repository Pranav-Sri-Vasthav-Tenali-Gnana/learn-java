import { lesson } from '../mk.js';

export default {
'jpa-entities': lesson({
  min: 24,
  learn: ['Say what JPA is and what Hibernate is', 'Map a class to a table and control names, types and lengths', 'Choose between IDENTITY, SEQUENCE and UUID keys', 'Embed value objects and convert custom types', 'Map composite keys', 'Write equals and hashCode that survive persist'],
  met: ['Java side', 'Table side', 'Decided by'],
  boxes: [['cls', 'Entity class', 'code', '@Entity, @Id'], ['hib', 'Hibernate', 'gear', 'reads the annotations'], ['ddl', 'Schema', 'doc', 'tables, constraints'], ['db', 'Database', 'db', 'rows']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'MAPPING', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How does a field become a column?',
      p: ['With JDBC you write the `INSERT`, set nine parameters by position, and read nine columns back into an object. Add a column and you touch three places. An **object-relational mapper** (ORM) turns this around: you describe once how the class corresponds to the table, and the SQL is derived from that description. In the first program one call of `em.persist(ana)` produces an `INSERT` with ten columns that nobody typed.',
        'The description consists of annotations on an ordinary class. Most of them are optional, because there are defaults for everything, and that is exactly where the surprises come from: enums stored as numbers, columns with 255 characters, keys that prevent batching. This lesson goes through the mapping of a single class, field by field. Relationships between classes follow two lessons later.'],
      c: ['key', 'You describe the mapping once; Hibernate writes the SQL from it.'], on: ['cls'], f: [['cls', 'hib', 'good', 'annotations']], o: { mem: { c: ['class Customer', '?', 'table customers'], hl: [1] } }, note: 'em.persist(ana);   // insert into customers (…10 columns…) values (…)', m: ['object', 'row', '?'], hub: [['sql', 'jpa-hibernate']] },
    { tag: 'THEORY', n: 'JPA and Hibernate', h: 'A specification and its implementation',
      p: ['**Jakarta Persistence** (JPA, formerly Java Persistence API) is a specification: interfaces such as `EntityManager`, annotations such as `@Entity`, and the query language JPQL. It contains no code that talks to a database. **Hibernate** implements it, and so does EclipseLink. The imports show which side you are on: `jakarta.persistence.*` is the standard, `org.hibernate.*` is specific to the product.',
        'Up to JPA 2.2 the package was `javax.persistence`; since 3.0 it is `jakarta.persistence`, which is why Spring Boot 3 needed changed imports. Hibernate 6 implements 3.0 and 3.1, Hibernate 7 implements 3.2, and that is what runs here. Spring Data JPA sits one level higher: it creates repositories which call an `EntityManager`. In an interview keep the three levels apart: Spring Data uses JPA, JPA is implemented by Hibernate, Hibernate uses JDBC.'],
      c: ['key', 'JPA = the contract. Hibernate = the code. Spring Data JPA = convenience on top.'], on: ['hib'], v: 'JPA 3.2', o: { mem: { c: ['Spring Data JPA', 'JPA (jakarta.persistence)', 'Hibernate', 'JDBC driver'], hl: [1, 2] } }, note: 'import jakarta.persistence.*;   // standard    import org.hibernate.annotations.*;   // Hibernate only', m: ['EntityManager', '—', 'specification'] },
    { tag: 'CONCEPT', n: 'The minimum', h: 'What an entity must have',
      p: ['Two annotations are enough: `@Entity` on the class and `@Id` on one field. In addition the class needs a **constructor without arguments**, at least `protected`, since Hibernate creates the object first and fills the fields afterwards. The class must not be `final`, or lazy proxies cannot be created as subclasses. The third program builds a tiny mapper and shows the reason in `fromRow`: `getDeclaredConstructor()` without parameters.',
        'A **record** cannot be an entity: it is final, has no such constructor, and its fields cannot change. It is suitable for embeddable values, ids and query results, though. If you put `@Id` on a field, Hibernate reads and writes **fields** directly; if it stands on a getter, it calls getters and setters. Do not mix the two: an annotation on the wrong side is silently ignored.'],
      c: ['tip', 'Make the empty constructor protected: Hibernate can use it, your colleagues will not by accident.'], on: ['cls', 'hib'], f: [['hib', 'cls', 'good', 'new Customer()']], o: { mem: { c: ['@Entity', '@Id', 'protected Customer() { }', 'not final'], hl: [2] } }, note: 'protected Customer() { }   // for Hibernate', m: ['class', 'row', '@Entity + @Id'] },
    { tag: 'CONCEPT', n: 'Names and columns', h: '@Table and @Column, and what the defaults do',
      p: ['Without further information the table is called like the class and the column like the field; the program shows `memberSince`. Spring Boot adds a naming strategy that turns this into `member_since`. A class called `Order` or `User` needs `@Table(name = "orders")`, since both are reserved words in SQL. A string without a length becomes `varchar(255)`.',
        '`nullable`, `length`, `unique` and `precision` influence only the **generated schema**. They do not check anything in Java: a name with 200 characters goes to the database, which refuses it. For checks before that use Bean Validation (`@NotBlank`, `@Size`). For money use `BigDecimal` with `precision` and `scale`, here `numeric(12,2)`, and never `double`.'],
      c: ['warn', '@Column(length = 120) describes the column. It does not validate the value.'], on: ['cls', 'ddl'], f: [['cls', 'ddl', 'good', 'length = 120']], o: { mem: { c: ['email → varchar(120) not null', 'credit → numeric(12,2)', 'memberSince → date', 'visitsToday → —'], hl: [0] } }, note: '@Column(nullable = false, length = 120) private String email;', m: ['String', 'varchar(255)', 'default'],
      table: [['Annotation', 'Effect'], ['@Table(name = "orders")', 'table name, unique constraints, indexes'], ['@Column(name, nullable, length)', 'column definition'], ['@Transient', 'no column at all'], ['@Lob', 'clob or blob'], ['@Basic(fetch = LAZY)', 'only works with bytecode enhancement']] },
    { tag: 'PROBLEM', n: 'Enums', h: 'The default stores a number, and then somebody reorders the enum',
      p: ['An enum field without an annotation is stored as its **ordinal**: `BASIC` is 0, `GOLD` is 1. One day someone inserts `SILVER` between them, and all gold customers in the table are suddenly silver. No error message, no failing test, simply wrong data. With `@Enumerated(EnumType.STRING)` the name is stored, and the order no longer matters.',
        'The name has a price of its own: renaming the constant makes old rows unreadable. Hibernate 6 and later go further and create a real enum type or a check constraint, as the DDL shows: `level enum (\'BASIC\',\'GOLD\')`. If you add a constant, this constraint must be changed by a **migration**, otherwise the first `INSERT` fails. For stable short codes a converter is the third way.'],
      c: ['warn', 'Always write @Enumerated(EnumType.STRING). The default depends on the order of the constants.'], bad: ['db'], on: ['cls'], f: [['cls', 'db', 'bad', 'GOLD → 1']], o: { mem: { c: ['BASIC = 0', 'SILVER = 1 (new)', 'GOLD = 2', 'old rows say 1'], hl: [1, 3] } }, note: '@Enumerated(EnumType.STRING) private Level level;', m: ['Level.GOLD', '1 or \'GOLD\'', '@Enumerated'] },
    { tag: 'CONCEPT', n: 'Embeddables', h: 'Several columns, one value object',
      p: ['An address has no identity of its own; it belongs to the customer. `@Embeddable` on a class or, since JPA 3.2, on a **record** says: these fields live as columns in the table of the owner. `private Address home;` becomes `street` and `city` in `customers`, without a join. The domain gets a type that can validate itself, and the table stays flat.',
        'If the same type occurs twice, the column names collide, and `@AttributeOverride` gives the second one new names. Look closely at the DDL: `city varchar(40)`, but `billing_city varchar(255)`. The override replaces the **whole** column definition, so the length must be repeated. And another surprise: if all columns are `NULL`, Hibernate returns `null` instead of an empty address, as `billing=null` shows.'],
      c: ['key', 'Entity = has an identity and its own table. Embeddable = a value inside somebody else’s row.'], on: ['cls', 'ddl'], v: 'JPA 3.2: records', o: { mem: { c: ['home → street(80), city(40)', 'billing → billing_street(255), billing_city(255)'], hl: [1] } }, note: '@Embeddable record Address(String street, String city) { }', m: ['Address', '2 columns', '@Embedded'] },
    { tag: 'CONCEPT', n: 'Converters', h: 'Your own type for a column',
      p: ['What if the field is a `Currency`, a list of tags or an encrypted number? An `AttributeConverter<X, Y>` has two methods, one for each direction. With `autoApply = true` it is valid for all fields of that type. In the program `INR` stands in the column, but the entity works with `java.util.Currency`. A typing error in the text is noticed when loading and not three layers higher.',
        'Two limits. A converter may not be used on ids, and Hibernate must be able to compare values for dirty checking: a mutable list whose content changes is compared via its converted form, so conversion happens often and should be cheap. For JSON columns there is a better way since Hibernate 6: `@JdbcTypeCode(SqlTypes.JSON)` maps an object to `jsonb` or `json`, depending on the database.'],
      c: ['tip', 'java.time types, UUID, BigDecimal and enums need no converter. Write one only for your own types.'], on: ['cls', 'hib', 'db'], f: [['hib', 'db', 'good', '\'INR\'']], o: { mem: { c: ['Currency.getInstance("INR")', '⇄', '\'INR\''], hl: [1] } }, note: '@Converter(autoApply = true) class CurrencyConverter implements AttributeConverter<Currency, String>', m: ['Currency', 'varchar', 'converter'] },
    { tag: 'THEORY', n: 'Generated ids', h: 'IDENTITY, SEQUENCE, UUID, AUTO',
      p: ['`IDENTITY` lets the database assign the number during the `INSERT`. The price: Hibernate must know the key immediately, so `persist` sends the `INSERT` at once, as the second program shows, and **batching is impossible**. `SEQUENCE` fetches a number beforehand with a separate statement; the `INSERT` can wait until the commit and be sent in a batch.',
        'So that not every row costs a question, the sequence grows in steps: `allocationSize = 50` gives 50 ids per call. The number must match the `INCREMENT BY` in the database, or you get duplicate keys or an error at start-up. `AUTO` chooses per database. A `UUID` is created in Java without asking anyone. MySQL has no sequences, so there `IDENTITY` is the normal way.'],
      c: ['key', 'SEQUENCE + allocationSize 50 for PostgreSQL and Oracle; IDENTITY for MySQL.'], on: ['hib', 'db'], f: [['hib', 'db', 'good', 'next value']], o: { mem: { c: ['id 1 ← call', 'id 2 ← call', 'id 3', 'id 4', 'id 5 ← call'], hl: [0, 1, 4] } }, note: '@GeneratedValue(strategy = GenerationType.SEQUENCE) @SequenceGenerator(name = "invoice_seq", allocationSize = 3)', m: ['persist', 'INSERT now or later', 'strategy'],
      table: [['Strategy', 'Who assigns', 'INSERT at persist', 'Batching'], ['IDENTITY', 'database, during INSERT', 'immediately', 'no'], ['SEQUENCE', 'database, in blocks', 'at flush', 'yes'], ['UUID', 'Java', 'at flush', 'yes'], ['none (assigned)', 'you', 'at flush', 'yes']] },
    { tag: 'CASE', n: 'Reading the log', h: 'Five invoices, three questions to the sequence',
      p: ['In the second program `allocationSize` is 3. The log shows `select next value` before id 1, once more before id 2, and then only before id 5. The **pooled** optimizer reads the returned number as the end of a block: the first call returns 1, the second returns 4, so ids 2, 3 and 4 are free without another question. The third call returns 7 and stands for 5, 6 and 7.',
        'If the application stops now, ids 6 and 7 are lost. That is harmless: ids need to be unique, not gapless. If an invoice number must have no gaps by law, it does not belong in a sequence but in a table row of its own which is locked and incremented in the same transaction. Note also that the five `INSERT` statements appear only after “before commit”.'],
      c: ['key', 'Two calls at the beginning, then one per block. Gaps after a restart are normal.'], on: ['hib', 'db'], o: { mem: { c: ['call 1 → 1', 'call 2 → 4: ids 2–4', 'call 3 → 7: ids 5–7'], hl: [1] } }, note: 'select next value for invoice_seq   // 3 × for 5 rows, 200 × for 10,000 rows with size 50', m: ['5 persists', '3 + 5 statements', 'allocationSize'] },
    { tag: 'CONCEPT', n: 'Composite keys', h: '@EmbeddedId and @IdClass',
      p: ['A seat is identified by hall **and** number. With `@EmbeddedId` the key is one object: `em.find(Seat.class, new SeatId("A", 7))`. A record is ideal, since `equals` and `hashCode` over all components are required and included. `@IdClass` is the alternative: the entity keeps two separate `@Id` fields, and a second class with the same names serves for `find`.',
        'In queries the difference is visible: `s.id.hall` with the embedded key, `s.hall` with the id class. Composite keys make sense for join tables with additional columns. For everything else a generated key plus a `UNIQUE` constraint is easier: foreign keys stay narrow, URLs have one id, and nobody has to change a primary key if the hall is renamed.'],
      c: ['tip', 'New schema: one generated id plus UNIQUE(hall, number). Composite ids mainly for join entities.'], on: ['cls', 'db'], o: { mem: { c: ['SeatId[hall=A, number=7]', '= primary key (hall, number)'], hl: [0] } }, note: '@Embeddable record SeatId(String hall, int number) { }', m: ['SeatId', '2 key columns', '@EmbeddedId'] },
    { tag: 'PROBLEM', n: 'equals and hashCode', h: 'A HashSet that loses its element',
      p: ['Generate `equals` and `hashCode` over the id, put a new entity into a `HashSet`, and then call `persist`. The id changes from `null` to 1, the hash code changes too, and `set.contains(entity)` is false although the object is inside. If you leave out `equals` completely, identity counts: correct within one persistence context, wrong as soon as the same row is loaded twice.',
        'Three clean ways. **Assigned UUID**: the constructor sets the id, so it never changes; the second program shows that the reloaded device is found. **Business key**: compare something that is unique and immutable, such as the ISBN. **Generated id**: `equals` is true only if the id is not null and equal, and `hashCode` returns a **constant** such as `getClass().hashCode()`. That is slower in huge sets, but right. Lombok’s `@Data` is a bad idea on entities: it uses all fields and loads lazy collections.'],
      c: ['warn', 'hashCode must not change while the object is in a set. A generated id does change at persist.'], bad: ['cls'], o: { mem: { c: ['before: id null → bucket 0', 'after: id 1 → bucket 1', 'contains → false'], hl: [2] } }, note: '@Override public int hashCode() { return Device.class.hashCode(); }   // constant for generated ids', m: ['HashSet', '—', 'equals / hashCode'] },
    { tag: 'TRADE-OFF', n: 'Who owns the schema?', h: 'Generating tables is for tests, not for production',
      p: ['`hibernate.hbm2ddl.auto` or the standard property `schema-generation.database.action` creates tables at start-up. In the demo programs that is practical. In production `update` is dangerous: it adds columns, but never removes or renames any, does not migrate data, and nobody reviews the result. `create` and `create-drop` delete everything.',
        'The professional distribution of tasks: Flyway or Liquibase scripts change the schema, and Hibernate runs with `validate`, comparing at start-up whether tables and columns match the entities. The generated DDL is still useful as a **draft** for the first script; the first program writes it into a string with `schema-generation.scripts.create-target`. Then you add what no annotation knows: partial indexes, comments, sensible types.'],
      c: ['key', 'Migrations own the schema; Hibernate only validates it.'], on: ['ddl', 'db'], bad: ['hib'], f: [['ddl', 'db', 'good', 'Flyway'], ['hib', 'db', 'bad', 'ddl-auto: update']], o: { mem: { c: ['none', 'validate ✓', 'update ✗', 'create ✗', 'create-drop: tests'], hl: [1] } }, note: 'spring.jpa.hibernate.ddl-auto: validate', m: ['entities', 'schema', 'migrations'] },
    { tag: 'INTERVIEW', n: 'In the interview', h: 'Questions that come up about entity mapping',
      p: ['“What is the difference between JPA and Hibernate?” Specification and implementation. “Which requirements does an entity have?” `@Entity`, an `@Id`, a non-private constructor without arguments, no final class. “Why does an entity need the empty constructor?” Because the object is created by reflection before the fields are filled. “IDENTITY or SEQUENCE?” Sequence if the database has it, because of batching.',
        'Follow-ups with depth: “How do you store an enum?” As a string, and mention what happens to the ordinal. “Is `@Column(nullable = false)` a validation?” Only in the generated schema, although Hibernate also checks for null at flush. “Can a record be an entity?” No, but it can be an embeddable, an id or a projection. “What is in your `hashCode`?” That question separates those who have had the bug from those who have not.'],
      c: ['tip', 'Name the consequence with every annotation: what stands in the table, and which SQL is sent when?'], on: ['cls', 'hib', 'db'], o: { mem: { c: ['spec vs impl', 'empty constructor', 'SEQUENCE → batching', 'STRING enums', 'stable hashCode'], hl: [2] } }, note: 'Spring Data JPA → JPA → Hibernate → JDBC → database', m: ['annotation', 'column', 'consequence'] },
    { tag: 'RECAP', n: 'Rules', h: 'Entity mapping in one table',
      p: ['An entity is an ordinary class with an identity. Hibernate reads its annotations once at start-up, builds the SQL statements from them, and later only fills in values. The defaults are convenient, but four of them deserve an explicit decision: how enums are stored, how ids are generated, how long strings may become, and who creates the schema.',
        'With this you can map any single table. The next lesson follows an object through its life: when is it new, when is it watched, and at which moment does the SQL leave the program? That is the most important lesson about Hibernate, since nearly every mysterious behaviour has its cause there.'],
      c: ['key', 'STRING enums, SEQUENCE with 50, explicit lengths, migrations for the schema.'], on: ['cls', 'hib', 'ddl', 'db'], o: { mem: { c: ['@Entity', '@Id', '@Column', '@Embeddable', '@Converter'], hl: [] } }, note: 'next: the persistence context', m: ['class', 'table', 'annotations'],
      table: [['Situation', 'Rule'], ['Enum', '@Enumerated(EnumType.STRING)'], ['Key on PostgreSQL / Oracle', 'SEQUENCE, allocationSize = 50 = INCREMENT BY'], ['Key on MySQL', 'IDENTITY, accept no insert batching'], ['Value object', '@Embeddable record, repeat the length in overrides'], ['Own type', 'AttributeConverter'], ['equals / hashCode', 'assigned UUID, business key, or constant hashCode'], ['Schema', 'Flyway + ddl-auto: validate']] },
  ],
  code: { title: 'JAVA', name: 'Entities.java', lib: 'Hibernate 7.4 (JPA 3.2, H2 database)', note: 'First the DDL that Hibernate derives from the annotations, then the SQL of one insert and one find.', src: `import jakarta.persistence.*;
import java.io.StringWriter;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Currency;
import org.hibernate.jpa.HibernatePersistenceConfiguration;
import org.hibernate.resource.jdbc.spi.StatementInspector;

enum Level { BASIC, GOLD }

@Embeddable
record Address(@Column(length = 80) String street, @Column(length = 40) String city) { }

@Converter(autoApply = true)
class CurrencyConverter implements AttributeConverter<Currency, String> {
  public String convertToDatabaseColumn(Currency c) { return c == null ? null : c.getCurrencyCode(); }
  public Currency convertToEntityAttribute(String s) { return s == null ? null : Currency.getInstance(s); }
}

@Entity
@Table(name = "customers", uniqueConstraints = @UniqueConstraint(name = "uq_customer_email", columnNames = "email"))
class Customer {
  @Id
  @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "customer_seq")
  @SequenceGenerator(name = "customer_seq", allocationSize = 50)
  private Long id;
  @Column(nullable = false, length = 120)
  private String email;
  @Enumerated(EnumType.STRING)
  private Level level = Level.BASIC;
  @Column(precision = 12, scale = 2)
  private BigDecimal credit = new BigDecimal("0.00");
  private Currency currency = Currency.getInstance("INR");
  private LocalDate memberSince;
  @Embedded
  private Address home;
  @Embedded
  @AttributeOverride(name = "street", column = @Column(name = "billing_street"))
  @AttributeOverride(name = "city", column = @Column(name = "billing_city"))
  private Address billing;
  @Transient
  private int visitsToday;                                     // no column

  protected Customer() { }                                     // for Hibernate
  Customer(String email, Address home, LocalDate since) { this.email = email; this.home = home; this.memberSince = since; }
  Long id() { return id; }
  @Override public String toString() { return email + " " + level + " " + currency + " " + home + " billing=" + billing; }
}

public class Main {
  static boolean log;

  public static void main(String[] args) {
    var ddl = new StringWriter();
    StatementInspector inspector = sql -> { if (log) System.out.println("  SQL " + sql); return sql; };
    try (var emf = new HibernatePersistenceConfiguration("shop")
        .managedClasses(Customer.class, Address.class, CurrencyConverter.class)
        .jdbcUrl("jdbc:h2:mem:shop")
        .property("jakarta.persistence.schema-generation.database.action", "create")
        .property("jakarta.persistence.schema-generation.scripts.action", "create")
        .property("jakarta.persistence.schema-generation.scripts.create-target", ddl)
        .property("hibernate.session_factory.statement_inspector", inspector)
        .createEntityManagerFactory()) {
      System.out.println(ddl.toString().replace(", ", ",\\n    ").strip());
      log = true;
      emf.runInTransaction(em -> {
        var ana = new Customer("ana@example.com", new Address("MG Road 1", "Pune"), LocalDate.of(2026, 1, 15));
        System.out.println("id before persist: " + ana.id());
        em.persist(ana);
        System.out.println("id after persist:  " + ana.id());
      });
      emf.runInTransaction(em -> System.out.println("found: " + em.find(Customer.class, 1L)));
    }
  }
}`, out: `create sequence customer_seq start with 1 increment by 50;
create table customers (credit numeric(12,2),
    memberSince date,
    id bigint not null,
    city varchar(40),
    street varchar(80),
    email varchar(120) not null,
    billing_city varchar(255),
    billing_street varchar(255),
    currency varchar(255),
    level enum ('BASIC','GOLD'),
    primary key (id),
    constraint uq_customer_email unique (email));
id before persist: null
  SQL select next value for customer_seq
id after persist:  1
  SQL insert into customers (billing_street,billing_city,credit,currency,email,street,city,level,memberSince,id) values (?,?,?,?,?,?,?,?,?,?)
  SQL select c1_0.id,c1_0.billing_street,c1_0.billing_city,c1_0.credit,c1_0.currency,c1_0.email,c1_0.street,c1_0.city,c1_0.level,c1_0.memberSince from customers c1_0 where c1_0.id=?
found: ana@example.com BASIC INR Address[street=MG Road 1, city=Pune] billing=null` },
  codes: [{ title: 'JAVA', name: 'Identifiers.java', lib: 'Hibernate 7.4 (JPA 3.2, H2 database)', note: 'When does the INSERT happen, and what do composite keys and equals look like?', src: `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;
import org.hibernate.resource.jdbc.spi.StatementInspector;

@Entity
class Ticket {                                                 // the database assigns the id during the INSERT
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  Long id;
  String title;
  protected Ticket() { }
  Ticket(String title) { this.title = title; }
}

@Entity
class Invoice {                                                // ids come from a sequence in blocks
  @Id
  @GeneratedValue(strategy = GenerationType.SEQUENCE)
  @SequenceGenerator(name = "invoice_seq", allocationSize = 3)
  Long id;
}

@Embeddable
record SeatId(String hall, int number) { }

@Entity
class Seat {                                                   // composite key as one object
  @EmbeddedId
  SeatId id;
  String category;
  protected Seat() { }
  Seat(SeatId id, String category) { this.id = id; this.category = category; }
}

@Entity
class Device {                                                 // the constructor assigns the id: equals is safe from the start
  @Id
  UUID id;
  String name;
  protected Device() { }
  Device(UUID id, String name) { this.id = id; this.name = name; }
  @Override public boolean equals(Object o) { return o instanceof Device d && id.equals(d.id); }
  @Override public int hashCode() { return id.hashCode(); }
}

public class Main {
  static boolean log;
  static void step(String s) { System.out.println(s); }

  public static void main(String[] args) {
    StatementInspector inspector = sql -> { if (log) System.out.println("  SQL " + sql); return sql; };
    try (var emf = new HibernatePersistenceConfiguration("ids")
        .managedClasses(Ticket.class, Invoice.class, SeatId.class, Seat.class, Device.class)
        .jdbcUrl("jdbc:h2:mem:ids")
        .property("jakarta.persistence.schema-generation.database.action", "create")
        .property("hibernate.session_factory.statement_inspector", inspector)
        .createEntityManagerFactory()) {
      log = true;
      emf.runInTransaction(em -> {
        step("IDENTITY: two persists");
        em.persist(new Ticket("a"));
        em.persist(new Ticket("b"));
        step("before commit");
      });
      emf.runInTransaction(em -> {
        step("SEQUENCE, allocationSize 3: five persists");
        for (int i = 0; i < 5; i++) { var inv = new Invoice(); em.persist(inv); step("  id " + inv.id); }
        step("before commit");
      });
      emf.runInTransaction(em -> {
        step("composite key");
        em.persist(new Seat(new SeatId("A", 7), "balcony"));
      });
      emf.runInTransaction(em -> step("  " + em.find(Seat.class, new SeatId("A", 7)).category));

      log = false;
      var set = new HashSet<Device>();
      var d = new Device(new UUID(1, 1), "scanner");
      set.add(d);
      emf.runInTransaction(em -> em.persist(d));
      emf.runInTransaction(em -> step("set finds the reloaded device: " + set.contains(em.find(Device.class, d.id))));
    }
  }
}`, out: `IDENTITY: two persists
  SQL insert into Ticket (title,id) values (?,default)
  SQL insert into Ticket (title,id) values (?,default)
before commit
SEQUENCE, allocationSize 3: five persists
  SQL select next value for invoice_seq
  id 1
  SQL select next value for invoice_seq
  id 2
  id 3
  id 4
  SQL select next value for invoice_seq
  id 5
before commit
  SQL insert into Invoice (id) values (?)
  SQL insert into Invoice (id) values (?)
  SQL insert into Invoice (id) values (?)
  SQL insert into Invoice (id) values (?)
  SQL insert into Invoice (id) values (?)
composite key
  SQL insert into Seat (category,hall,number) values (?,?,?)
  SQL select s1_0.hall,s1_0.number,s1_0.category from Seat s1_0 where (s1_0.hall,s1_0.number) in ((?,?))
  balcony
set finds the reloaded device: true` }, { title: 'JAVA', name: 'MiniOrm.java', note: 'Plain Java: what an object-relational mapper does with annotations, in fifty lines of reflection.', src: `import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;

@Retention(RetentionPolicy.RUNTIME) @interface Entity { }
@Retention(RetentionPolicy.RUNTIME) @interface Id { }
@Retention(RetentionPolicy.RUNTIME) @interface Column { String name() default ""; boolean nullable() default true; int length() default 255; }
@Retention(RetentionPolicy.RUNTIME) @interface Skip { }

@Entity
class Book {
  @Id long isbn;
  @Column(nullable = false, length = 80) String title;
  @Column(name = "price_cents") int cents;
  @Skip int timesOpened;
  Book() { }
  Book(long isbn, String title, int cents) { this.isbn = isbn; this.title = title; this.cents = cents; }
}

class MiniOrm {
  static List<Field> fields(Class<?> type) {
    if (!type.isAnnotationPresent(Entity.class)) throw new IllegalArgumentException("Not an entity: " + type.getSimpleName());
    return Arrays.stream(type.getDeclaredFields()).filter(f -> !f.isAnnotationPresent(Skip.class)).toList();
  }
  static String column(Field f) {
    Column c = f.getAnnotation(Column.class);
    return c == null || c.name().isEmpty() ? f.getName() : c.name();
  }
  static String ddl(Class<?> type) {
    var cols = new ArrayList<String>();
    for (Field f : fields(type)) {
      Column c = f.getAnnotation(Column.class);
      String sql = f.getType() == String.class ? "varchar(" + (c == null ? 255 : c.length()) + ")" : f.getType() == long.class ? "bigint" : "integer";
      if (f.isAnnotationPresent(Id.class)) sql += " primary key";
      else if (c != null && !c.nullable() || f.getType().isPrimitive()) sql += " not null";
      cols.add(column(f) + " " + sql);
    }
    return "create table " + type.getSimpleName() + " (" + String.join(", ", cols) + ")";
  }
  static Map<String, Object> toRow(Object entity) throws IllegalAccessException {
    var row = new LinkedHashMap<String, Object>();
    for (Field f : fields(entity.getClass())) { f.setAccessible(true); row.put(column(f), f.get(entity)); }
    return row;
  }
  static <T> T fromRow(Class<T> type, Map<String, Object> row) throws ReflectiveOperationException {
    Constructor<T> c = type.getDeclaredConstructor();          // this is why JPA wants a no-argument constructor
    c.setAccessible(true);
    T entity = c.newInstance();
    for (Field f : fields(type)) { f.setAccessible(true); f.set(entity, row.get(column(f))); }
    return entity;
  }
}

public class Main {
  public static void main(String[] args) throws Exception {
    System.out.println(MiniOrm.ddl(Book.class));
    Map<String, Object> row = MiniOrm.toRow(new Book(978L, "Emma", 1250));
    System.out.println(row);
    Book copy = MiniOrm.fromRow(Book.class, row);
    System.out.println(copy.title + " " + copy.cents + " opened=" + copy.timesOpened);
    try { MiniOrm.ddl(String.class); } catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }
  }
}`, out: `create table Book (isbn bigint primary key, title varchar(80) not null, price_cents integer not null)
{isbn=978, title=Emma, price_cents=1250}
Emma 1250 opened=0
Not an entity: String` }],
  quiz: [['Why does `GenerationType.IDENTITY` prevent insert batching?', ['The driver does not support it', 'The key exists only after the INSERT, so it must be sent at once', 'Identity columns cannot be indexed', 'Because of the transaction'], 1, 'Hibernate needs the id at persist to register the object in the persistence context.'],
    ['How is an enum stored without `@Enumerated`?', ['By its name', 'It is an error', 'By its ordinal', 'As JSON'], 2, 'Reordering the constants then changes the meaning of old rows.'],
    ['What may a record be in JPA 3.2?', ['An entity', 'A mapped superclass', 'Nothing', 'An embeddable or a composite id'], 3, 'Entities must be mutable and non-final; values need not.']],
  cheat: ['JPA is the specification, Hibernate the implementation.', 'Entity: @Entity, @Id, protected empty constructor, not final.', 'Enum: always EnumType.STRING.', 'SEQUENCE + allocationSize 50 allows batches; IDENTITY does not.', '@Embeddable = columns in the owner’s table; records allowed.', '@AttributeOverride replaces the whole @Column definition.', 'hashCode constant, or id assigned in the constructor.', 'Flyway changes the schema, Hibernate validates.']
}),
'persistence-context': lesson({
  min: 26,
  learn: ['Name the four entity states and the transitions', 'Explain dirty checking with snapshots', 'Predict when SQL is sent', 'Tell flush from commit', 'Use merge without losing changes', 'Know the fixed order of statements in a flush'],
  met: ['Object state', 'SQL sent', 'In the database'],
  boxes: [['app', 'Your code', 'code', 'setters, persist, find'], ['pc', 'Persistence context', 'layers', 'identity map + snapshots'], ['tx', 'Transaction', 'lock', 'begin … commit'], ['db', 'Database', 'db', 'rows']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'PERSISTENCE CONTEXT', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Who wrote this UPDATE?',
      p: ['A method loads an account, sets `a.cents = 175` and ends. No `save`, no `update`, no SQL. Nevertheless the log shows `update Account set cents=?,owner=? where id=?`. In another method the same assignment has no effect at all. And in a third one an `INSERT` appears in the middle of a harmless count query. All three are correct behaviour.',
        'The explanation is one object that you rarely see: the **persistence context**, managed by the `EntityManager`. It knows every entity you have loaded or saved in this unit of work, and at certain moments compares the objects with the database. If you understand this one mechanism, you can explain nine out of ten riddles about Hibernate, including the lazy errors and the N+1 problem of the later lessons.'],
      c: ['key', 'You change objects. The persistence context finds out which SQL that means.'], on: ['app', 'pc'], f: [['app', 'pc', 'good', 'a.cents = 175']], o: { mem: { c: ['Account#1 cents 150 → 175', 'who sends the SQL?'], hl: [1] } }, note: 'var a = em.find(Account.class, 1L); a.cents = 175;   // nothing else', m: ['managed', 'UPDATE', '175'] },
    { tag: 'THEORY', n: 'What it is', h: 'A map of objects plus a copy of their first state',
      p: ['The persistence context is, simplified, two maps. The first leads from the key (class + id) to the **one** Java object for this row. The second holds a **snapshot**: the field values as they came from the database. The third program builds exactly this in plain Java, in about forty lines: `managed`, `snapshots` and a set of removed ids.',
        'The first map gives you the guarantee of identity: two `find` calls with the same id return the same object, `a == b` is `true`, and the second one sends no SQL. This is also called the **first-level cache**, but its real purpose is correctness: there are never two versions of the same row in one unit of work. The second map makes it possible to recognise changes.'],
      c: ['key', 'One row = one object per persistence context.'], on: ['pc'], o: { mem: { c: ['(Account, 1) → object', '(Account, 1) → snapshot {Ana, 150}'], hl: [0, 1] } }, note: 'em.find(Account.class, 1L) == em.find(Account.class, 1L)   // true, one SELECT', m: ['managed', '1 SELECT', '—'] },
    { tag: 'CONCEPT', n: 'Four states', h: 'Transient, managed, detached, removed',
      p: ['An object that you create with `new` is **transient**: Hibernate does not know it. After `persist` or `find` it is **managed**: every change is noticed. When the context is closed or `detach`/`clear` is called, it becomes **detached**: it has an id and data, but nobody is watching. After `remove` it is **removed**: still in memory, but scheduled for a `DELETE`.',
        'In Spring the context usually lives as long as the transaction. Therefore an entity that leaves a `@Transactional` method is detached, without your having called anything. That is the reason why the same setter works in one place and does nothing in another. `em.contains(x)` answers the question about the state; the first program calls it at every station.'],
      c: ['key', 'Only managed objects are written automatically.'], on: ['pc'], dim: ['db'], o: { mem: { c: ['transient', 'managed', 'detached', 'removed'], hl: [1] } }, note: 'em.contains(ana)   // true only for managed', m: ['4 states', '—', '—'],
      table: [['State', 'Known to the context?', 'Row exists?', 'How to get there'], ['transient', 'no', 'no', 'new'], ['managed', 'yes', 'yes or soon', 'persist, find, query, merge result'], ['detached', 'no', 'yes', 'context closed, detach, clear'], ['removed', 'yes, for deletion', 'until the flush', 'remove']] },
    { tag: 'CONCEPT', n: 'persist', h: 'persist registers, it does not necessarily insert',
      p: ['`em.persist(ana)` makes the object managed and gives it an id. The `INSERT` comes with the flush; in the log it appears after the line “commit follows”. (With `IDENTITY` ids it must be sent at once.) `persist` returns nothing, because the object you pass in is itself the managed one.',
        'The program shows a detail: after `persist` the balance is changed to 150, and the log shows an `INSERT` **and** an `UPDATE`. Hibernate remembers the values at the moment of `persist` for the insert and finds the difference at the flush. So set all values first and call `persist` last; that saves a statement per object. Calling `persist` for an object with an id that already exists leads to an exception at the flush or, for a detached object, at once.'],
      c: ['tip', 'Fill the object first, then persist: one INSERT instead of INSERT + UPDATE.'], on: ['app', 'pc'], f: [['app', 'pc', 'good', 'persist'], ['pc', 'db', 'good', 'at flush']], o: { mem: { c: ['persist: {Ana, 100}', 'later: 150', 'INSERT 100, UPDATE 150'], hl: [2] } }, note: 'em.persist(ana); ana.cents = 150;   // insert … + update …', m: ['managed', 'INSERT + UPDATE', '150'] },
    { tag: 'THEORY', n: 'Dirty checking', h: 'At the flush every managed object is compared',
      p: ['At the flush Hibernate goes through **all** managed entities, compares each field with the snapshot, and writes an `UPDATE` for each one that differs. In the third program that is the line with `Arrays.equals(p.state(), snapshots.get(p.id))`. If nothing has changed, no statement follows, no matter how many setters you have called.',
        'By default the `UPDATE` contains all columns, also unchanged ones, since then the same prepared statement can be used again and again; `@DynamicUpdate` changes that. The comparison costs time: with 10,000 loaded objects each flush checks 10,000 snapshots, and each object occupies memory about twice. For pure reading `@Transactional(readOnly = true)` switches off the automatic flush, and Hibernate need not keep snapshots.'],
      c: ['key', 'Dirty = field differs from the snapshot. Setters are not recorded, states are compared.'], on: ['pc', 'db'], f: [['pc', 'db', 'good', 'UPDATE']], o: { mem: { c: ['snapshot {Ana, 150}', 'object {Ana, 175}', '≠ → UPDATE'], hl: [2] } }, note: 'update Account set cents=?,owner=? where id=?   // all columns, cached statement', m: ['managed, dirty', 'UPDATE', '175'] },
    { tag: 'THEORY', n: 'Flush', h: 'When is the SQL sent?',
      p: ['A **flush** brings the database up to the state of the objects. It happens at three moments: before the commit, before a query whose result could be affected, and when you call `em.flush()`. In the second program the `INSERT` is therefore sent before the `select count(…)`, and the count is 1. This mode is called `FlushModeType.AUTO` and is the default.',
        'With `FlushModeType.COMMIT` the query does not flush first: the program then counts 0, although a member has just been saved. `em.find` by id never flushes, since it looks in the map first. Native SQL is a special case: Hibernate cannot see which tables are used. If it was started through JPA, it flushes everything to be safe; otherwise you name the tables with `addSynchronizedEntityClass`.'],
      c: ['key', 'Flush = before commit, before an affected query, or on request.'], on: ['pc', 'db'], f: [['pc', 'db', 'good', 'flush']], o: { mem: { c: ['commit → flush', 'query → flush', 'em.flush()', 'find(id) → no flush'], hl: [1] } }, note: 'em.persist(m); em.createQuery("select count(m) …")   // INSERT is sent before the SELECT', m: ['managed', 'INSERT, SELECT', 'visible to this transaction only'] },
    { tag: 'CONCEPT', n: 'Flush or commit?', h: 'Sent is not the same as final',
      p: ['A flush sends SQL **within** the running transaction. Other connections do not see the rows (from `READ COMMITTED` upwards), and a rollback removes them again. The second program proves it: flushed, counted 1, rollback, and the next transaction counts 0. Only the **commit** makes the changes permanent and visible, and it does a flush beforehand.',
        'Two consequences. Errors appear late: a duplicate key is reported at the flush, that is often at the closing brace of the method, outside your `try` block. If you want to react to it, call `flush()` inside the `try` (or `saveAndFlush`). And after an exception from the `EntityManager` its state is undefined: roll back, throw the context away, begin again. Never catch and continue working with the same one.'],
      c: ['warn', 'A constraint violation comes at the flush, not at the line with persist.'], on: ['tx', 'db'], bad: ['app'], f: [['tx', 'db', 'good', 'COMMIT']], o: { mem: { c: ['persist', 'flush: SQL sent', 'commit: final', 'rollback: all gone'], hl: [1, 2] } }, note: 'try { em.persist(m); em.flush(); } catch (PersistenceException e) { … }', m: ['managed', 'at flush', 'after commit'],
      table: [['', 'flush', 'commit'], ['Sends SQL', 'yes', 'yes (flush first)'], ['Can be undone', 'yes, by rollback', 'no'], ['Visible to others', 'no', 'yes'], ['Ends the transaction', 'no', 'yes']] },
    { tag: 'PROBLEM', n: 'merge', h: 'The object you pass in stays detached',
      p: ['`em.merge(ana)` loads the row (a `SELECT`), copies **all** fields of the detached object onto the managed one, and returns the managed one. The program prints `managed == ana: false`. Whoever ignores the return value and continues to change `ana` changes nothing in the database: `ana.cents = -1` disappears without a trace.',
        'The second trap lies in “all fields”. If a REST request supplies only name and e-mail address, and you build an entity from it and merge it, then all other columns are overwritten with `null`. So the better pattern for changes is: load inside the transaction, set the permitted fields, finish. `merge` is meant for objects that were edited completely while detached; `save` in Spring Data calls it for everything that is not new.'],
      c: ['warn', 'merge copies every field, including the null ones, and returns a different object.'], bad: ['app'], on: ['pc'], f: [['app', 'pc', 'bad', 'copy all fields']], o: { mem: { c: ['ana (detached) 999', '→ copy →', 'managed 999', 'ana.cents = -1 ✗'], hl: [2] } }, note: 'Account managed = em.merge(ana);   // continue with managed', m: ['detached + managed', 'SELECT + UPDATE', '999'] },
    { tag: 'CASE', n: 'Order of statements', h: 'Inserts before deletes, whatever your code says',
      p: ['The task: replace a member by a new one with the same e-mail address. The code calls `remove(old)` and then `persist(replacement)`. The log shows only the `INSERT`, then a unique constraint violation. The reason: a flush does not send statements in the order of your calls, but in a fixed one: **inserts, updates, changes to collections, deletes**.',
        'This order avoids most foreign-key problems and makes batches possible. If you need another one, put a `flush()` between the steps, as the second attempt in the program does: `DELETE`, then `INSERT`. Often there is a better solution: change the existing row instead of deleting and creating it. The same trap appears when a collection is emptied and refilled with equal values under a unique constraint.'],
      c: ['key', 'Flush order: insert → update → collections → delete.'], bad: ['db'], on: ['pc'], f: [['pc', 'db', 'bad', 'INSERT first']], o: { mem: { c: ['1. INSERT', '2. UPDATE', '3. collections', '4. DELETE'], hl: [0, 3] } }, note: 'em.remove(old); em.flush(); em.persist(replacement);', m: ['removed + managed', 'INSERT ✗', 'unique violation'] },
    { tag: 'CONCEPT', n: 'detach, clear, refresh', h: 'Intervening by hand',
      p: ['`detach(x)` takes one object out of the context; its changes are lost, as station 4 in the program shows. `clear()` takes out all of them, including those that have not been flushed. In a loop over many rows `flush()` followed by `clear()` every 50 objects keeps memory constant; without it the context grows with each row and each flush becomes slower.',
        '`refresh(x)` goes in the other direction: it reads the row again and overwrites the object. You need it after a bulk update or if a trigger has changed columns. `find` does **not** do that: if the object is already in the context, you get the old state, even if another transaction has changed the row in the meantime. In effect you get repeatable reads per object.'],
      c: ['tip', 'Batch loop: every 50 rows flush(), then clear(). In the wrong order the changes are gone.'], on: ['app', 'pc'], o: { mem: { c: ['detach: one out', 'clear: all out', 'refresh: database → object'], hl: [2] } }, note: 'if (i % 50 == 49) { em.flush(); em.clear(); }', m: ['detached', 'none', 'unchanged'] },
    { tag: 'TRADE-OFF', n: 'How long does it live?', h: 'Per transaction, per request, or too long',
      p: ['In a Spring service the context begins and ends with the transaction. In web applications Spring Boot additionally opens it for the **whole request** (`spring.jpa.open-in-view=true`, with a warning in the log at start-up). Then lazy collections work even in the JSON serialisation, but invisible queries run outside the transaction, and the connection can stay occupied until the response is written.',
        'An `EntityManager` is **not thread-safe** and not meant for a long life. One for the whole application collects every row it has ever seen, shows old data and mixes the changes of several users. Spring injects a proxy that leads to the context of the current thread, so a field `EntityManager em` in a singleton is fine. The `EntityManagerFactory`, by contrast, is expensive and exists once.'],
      c: ['key', 'EntityManagerFactory: one per application. EntityManager: one per unit of work.'], on: ['pc', 'tx'], o: { mem: { c: ['factory: 1 ×, thread-safe', 'EntityManager: per transaction', 'open-in-view: false'], hl: [1] } }, note: 'spring.jpa.open-in-view=false', m: ['managed until commit', '—', '—'] },
    { tag: 'INTERVIEW', n: 'Rapid-fire', h: 'The usual questions with short answers',
      p: ['This topic is asked in nearly every Spring interview, mostly with a small code example: “What does this method write to the database?” Think aloud in three steps. Is the object managed? Does a flush take place? Is there a commit? With these three questions you solve all of them, and the interviewer sees that you have a model and not a list of memorised facts.',
        'Expect the classic comparison `save`, `persist`, `merge`, `update`. The old Hibernate methods `save`, `update` and `saveOrUpdate` are **removed in Hibernate 7**; today there are `persist` for new and `merge` for detached objects. The `save` in Spring Data is a different method, which chooses between these two.'],
      c: ['tip', 'Managed? Flushed? Committed? Three questions answer every puzzle.'], on: ['pc'], o: { mem: { c: ['managed?', 'flushed?', 'committed?'], hl: [0] } }, note: 'persist = new · merge = detached · remove = delete · find = by id', m: ['3 questions', '—', '—'],
      table: [['Question', 'Answer'], ['persist or merge?', 'persist makes your object managed; merge copies and returns another one'], ['find or getReference?', 'find selects now and returns null; getReference gives a proxy and fails at first access'], ['Is save() needed for a loaded entity?', 'No, dirty checking writes it at commit'], ['Can the first-level cache be switched off?', 'No, only cleared; StatelessSession has none'], ['When LazyInitializationException?', 'Lazy access after the context is closed'], ['Is the EntityManager thread-safe?', 'No, the factory is']] },
    { tag: 'PROBLEM', n: 'Accidental writes', h: 'A display format lands in the table',
      p: ['A method prepares customers for display: `c.setName(c.getName().toUpperCase())`. It carries `@Transactional`, because it reads lazily. From this day on all displayed customers stand in capital letters in the database. Nobody called `save`, and the code review did not notice anything. Dirty checking cannot know that the change was only meant for the screen.',
        'Protection: copy into a DTO or record and change that; load with `readOnly = true` when nothing is to be written; use projections that are not entities at all. As a rule of thumb: within a transaction a setter on an entity **is** a write operation. If you turn this into a habit of thought, you will also find the opposite bug faster, the change after the end of the transaction that never arrives.'],
      c: ['warn', 'In a transaction every setter on an entity is a pending UPDATE.'], bad: ['db'], on: ['app'], f: [['app', 'pc', 'bad', 'setName(upper)'], ['pc', 'db', 'bad', 'UPDATE']], o: { mem: { c: ['ana → ANA', 'dirty', 'UPDATE at commit'], hl: [2] } }, note: 'record CustomerView(String name) { }   // change the view, not the entity', m: ['managed', 'unwanted UPDATE', 'ANA'] },
    { tag: 'RECAP', n: 'Rules', h: 'The persistence context in one table',
      p: ['Keep the picture of the two maps in your head: one object per row, one snapshot per object. `find` fills the maps, setters change only the objects, a flush compares and sends SQL, the commit makes it final, and at the end of the transaction the maps disappear and the objects are detached. Nothing about it is magic; the third program does all that in plain Java.',
        'So far each entity stood alone. The next lesson connects them, and there the context gets an additional task: it has to translate references between objects into foreign keys. For this it looks at only **one** of the two sides, and whoever does not know which one saves orders without lines.'],
      c: ['key', 'Load, change, commit. Everything else is a special case.'], on: ['app', 'pc', 'tx', 'db'], o: { mem: { c: ['find', 'change', 'flush', 'commit', 'detached'], hl: [] } }, note: 'next: relationships and the owning side', m: ['managed', 'at flush', 'at commit'],
      table: [['You want to', 'Do'], ['save something new', 'fill the object, then persist'], ['change something', 'load in the transaction, set, done'], ['take over a detached object', 'x = em.merge(x), all fields must be right'], ['see a constraint error early', 'flush() inside the try block'], ['delete and insert the same key', 'flush() in between'], ['process many rows', 'flush() + clear() every 50'], ['only read', 'readOnly = true, or DTOs']] },
  ],
  code: { title: 'JAVA', name: 'Lifecycle.java', lib: 'Hibernate 7.4 (JPA 3.2, H2 database)', note: 'One entity walks through all four states. Every SQL statement is printed at the moment it is sent.', src: `import jakarta.persistence.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;
import org.hibernate.resource.jdbc.spi.StatementInspector;

@Entity
class Account {
  @Id Long id;
  String owner;
  int cents;
  protected Account() { }
  Account(Long id, String owner, int cents) { this.id = id; this.owner = owner; this.cents = cents; }
}

public class Main {
  static boolean log;
  static void step(String s) { System.out.println(s); }

  public static void main(String[] args) {
    StatementInspector inspector = sql -> { if (log) System.out.println("    SQL " + sql); return sql; };
    try (var emf = new HibernatePersistenceConfiguration("bank")
        .managedClasses(Account.class).jdbcUrl("jdbc:h2:mem:bank")
        .property("jakarta.persistence.schema-generation.database.action", "create")
        .property("hibernate.session_factory.statement_inspector", inspector)
        .createEntityManagerFactory()) {
      log = true;
      var ana = new Account(1L, "Ana", 100);                   // transient: Hibernate knows nothing about it

      emf.runInTransaction(em -> {
        step("1. persist: transient -> managed");
        em.persist(ana);
        step("   contains: " + em.contains(ana));
        ana.cents = 150;                                       // still managed: tracked
        step("   commit follows");
      });

      emf.runInTransaction(em -> {
        step("2. two finds, one object");
        var a = em.find(Account.class, 1L);
        var b = em.find(Account.class, 1L);
        step("   a == b: " + (a == b) + ", a == ana: " + (a == ana) + " (ana is detached now)");
        a.cents = 175;                                         // no update() anywhere
        step("   commit follows");
      });

      ana.cents = 999;                                         // detached: nobody is watching
      emf.runInTransaction(em -> {
        step("3. merge: copy the detached state onto a managed instance");
        var managed = em.merge(ana);
        step("   managed == ana: " + (managed == ana) + ", contains(ana): " + em.contains(ana));
        ana.cents = -1;                                        // changes the detached object only
      });

      emf.runInTransaction(em -> {
        step("4. detach: changes are lost");
        var a = em.find(Account.class, 1L);
        em.detach(a);
        a.cents = 0;
      });

      emf.runInTransaction(em -> {
        step("5. remove: managed -> removed");
        var a = em.find(Account.class, 1L);
        step("   cents in the database: " + a.cents);
        em.remove(a);
        step("   contains: " + em.contains(a) + ", find: " + em.find(Account.class, 1L));
      });
    }
  }
}`, out: `1. persist: transient -> managed
   contains: true
   commit follows
    SQL insert into Account (cents,owner,id) values (?,?,?)
    SQL update Account set cents=?,owner=? where id=?
2. two finds, one object
    SQL select a1_0.id,a1_0.cents,a1_0.owner from Account a1_0 where a1_0.id=?
   a == b: true, a == ana: false (ana is detached now)
   commit follows
    SQL update Account set cents=?,owner=? where id=?
3. merge: copy the detached state onto a managed instance
    SQL select a1_0.id,a1_0.cents,a1_0.owner from Account a1_0 where a1_0.id=?
   managed == ana: false, contains(ana): false
    SQL update Account set cents=?,owner=? where id=?
4. detach: changes are lost
    SQL select a1_0.id,a1_0.cents,a1_0.owner from Account a1_0 where a1_0.id=?
5. remove: managed -> removed
    SQL select a1_0.id,a1_0.cents,a1_0.owner from Account a1_0 where a1_0.id=?
   cents in the database: 999
   contains: false, find: null
    SQL delete from Account where id=?` },
  codes: [{ title: 'JAVA', name: 'FlushAndCommit.java', lib: 'Hibernate 7.4 (JPA 3.2, H2 database)', note: 'A flush sends SQL, a commit makes it final. Part 3 shows the fixed order of the statements.', src: `import jakarta.persistence.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;
import org.hibernate.resource.jdbc.spi.StatementInspector;

@Entity
class Member {
  @Id Long id;
  @Column(unique = true) String email;
  protected Member() { }
  Member(Long id, String email) { this.id = id; this.email = email; }
}

public class Main {
  static boolean log;
  static void step(String s) { System.out.println(s); }
  static long count(EntityManager em) { return em.createQuery("select count(m) from Member m", Long.class).getSingleResult(); }

  public static void main(String[] args) {
    StatementInspector inspector = sql -> { if (log) System.out.println("    SQL " + sql); return sql; };
    try (var emf = new HibernatePersistenceConfiguration("club")
        .managedClasses(Member.class).jdbcUrl("jdbc:h2:mem:club")
        .property("jakarta.persistence.schema-generation.database.action", "create")
        .property("hibernate.session_factory.statement_inspector", inspector)
        .createEntityManagerFactory()) {
      log = true;

      step("1. AUTO: a query flushes first");
      try (var em = emf.createEntityManager()) {
        em.getTransaction().begin();
        em.persist(new Member(1L, "ana@x.org"));
        step("   count = " + count(em));
        em.getTransaction().rollback();                        // flushed, but never committed
      }
      emf.runInTransaction(em -> step("   after the rollback: " + count(em)));

      step("2. FlushModeType.COMMIT: the query misses the new row");
      emf.runInTransaction(em -> {
        em.setFlushMode(FlushModeType.COMMIT);
        em.persist(new Member(1L, "ana@x.org"));
        step("   count = " + count(em));
      });

      step("3. order inside one flush: inserts before deletes");
      try {
        emf.runInTransaction(em -> {
          em.remove(em.find(Member.class, 1L));
          em.persist(new Member(2L, "ana@x.org"));             // same e-mail address
        });
      } catch (RuntimeException e) {
        step("   " + e.getClass().getSimpleName());
      }
      emf.runInTransaction(em -> {
        em.remove(em.find(Member.class, 1L));
        em.flush();                                            // send the DELETE now
        em.persist(new Member(2L, "ana@x.org"));
      });

      step("4. refresh throws away local changes");
      emf.runInTransaction(em -> {
        var m = em.find(Member.class, 2L);
        m.email = "typo";
        em.refresh(m);
        step("   " + m.email);
      });
    }
  }
}`, out: `1. AUTO: a query flushes first
    SQL insert into Member (email,id) values (?,?)
    SQL select count(m1_0.id) from Member m1_0
   count = 1
    SQL select count(m1_0.id) from Member m1_0
   after the rollback: 0
2. FlushModeType.COMMIT: the query misses the new row
    SQL select count(m1_0.id) from Member m1_0
   count = 0
    SQL insert into Member (email,id) values (?,?)
3. order inside one flush: inserts before deletes
    SQL select m1_0.id,m1_0.email from Member m1_0 where m1_0.id=?
    SQL insert into Member (email,id) values (?,?)
   RollbackException
    SQL select m1_0.id,m1_0.email from Member m1_0 where m1_0.id=?
    SQL delete from Member where id=?
    SQL insert into Member (email,id) values (?,?)
4. refresh throws away local changes
    SQL select m1_0.id,m1_0.email from Member m1_0 where m1_0.id=?
    SQL select m1_0.id,m1_0.email from Member m1_0 where m1_0.id=?
   ana@x.org` }, { title: 'JAVA', name: 'MiniContext.java', note: 'Plain Java: identity map + snapshots + flush. This is the core of every persistence context.', src: `import java.util.*;

class Person {
  final long id; String name; int age;
  Person(long id, String name, int age) { this.id = id; this.name = name; this.age = age; }
  Object[] state() { return new Object[] {name, age}; }
}

class MiniContext {
  private final Map<Long, Object[]> table;                     // the "database"
  private final Map<Long, Person> managed = new LinkedHashMap<>();
  private final Map<Long, Object[]> snapshots = new HashMap<>();
  private final Set<Long> removed = new LinkedHashSet<>();
  final List<String> sql = new ArrayList<>();
  MiniContext(Map<Long, Object[]> table) { this.table = table; }

  Person find(long id) {
    if (removed.contains(id)) return null;
    Person known = managed.get(id);
    if (known != null) return known;                           // identity map: no SQL
    sql.add("select " + id);
    Object[] row = table.get(id);
    if (row == null) return null;
    Person p = new Person(id, (String) row[0], (Integer) row[1]);
    managed.put(id, p);
    snapshots.put(id, row.clone());                            // the state as loaded
    return p;
  }
  void persist(Person p) { managed.put(p.id, p); }             // no snapshot: new
  void remove(Person p) { removed.add(p.id); }
  void detach(Person p) { managed.remove(p.id); snapshots.remove(p.id); }

  void flush() {
    for (Person p : managed.values()) {                        // 1. inserts
      if (snapshots.containsKey(p.id) || removed.contains(p.id)) continue;
      sql.add("insert " + p.id); write(p);
    }
    for (Person p : managed.values()) {                        // 2. updates: dirty checking
      if (removed.contains(p.id) || Arrays.equals(p.state(), snapshots.get(p.id))) continue;
      sql.add("update " + p.id); write(p);
    }
    for (long id : removed) {                                  // 3. deletes
      sql.add("delete " + id); table.remove(id); managed.remove(id); snapshots.remove(id);
    }
    removed.clear();
  }
  private void write(Person p) { table.put(p.id, p.state()); snapshots.put(p.id, p.state()); }
}

public class Main {
  public static void main(String[] args) {
    Map<Long, Object[]> table = new TreeMap<>();
    table.put(1L, new Object[] {"Ana", 30});
    table.put(2L, new Object[] {"Ben", 41});
    var ctx = new MiniContext(table);
    Person ana = ctx.find(1), again = ctx.find(1), ben = ctx.find(2);
    System.out.println("same object: " + (ana == again));
    ana.age = 31;                                              // dirty
    ctx.remove(ben);
    ctx.persist(new Person(3, "Cleo", 25));
    System.out.println("before flush: " + ctx.sql);
    ctx.flush();
    System.out.println("after flush:  " + ctx.sql);
    ctx.flush();                                               // nothing is dirty any more
    ctx.detach(ana);
    ana.age = 99;
    ctx.flush();
    System.out.println("statements:   " + ctx.sql.size() + ", Ana in the table: " + table.get(1L)[1]);
  }
}`, out: `same object: true
before flush: [select 1, select 2]
after flush:  [select 1, select 2, insert 3, update 1, delete 2]
statements:   5, Ana in the table: 31` }],
  quiz: [['A loaded entity is changed inside a transaction, `save` is not called. What happens at commit?', ['Nothing', 'An exception', 'An UPDATE through dirty checking', 'An INSERT'], 2, 'The entity is managed; its state differs from the snapshot.'],
    ['What does `merge(x)` return?', ['x itself, now managed', 'Nothing', 'The number of changed rows', 'A managed copy; x stays detached'], 3, 'Continue with the return value.'],
    ['`remove(old); persist(new)` with the same unique value fails. Why?', ['Inserts are sent before deletes', 'remove is asynchronous', 'persist flushes first', 'The id is the same'], 0, 'A flush in between sends the DELETE first.']],
  cheat: ['Persistence context = identity map + snapshots.', 'transient → managed → detached / removed.', 'Dirty checking: managed + changed + flush = UPDATE.', 'Flush: before commit, before affected queries, on request.', 'Flush order: insert, update, collections, delete.', 'merge copies all fields and returns another object.', 'Constraint errors appear at the flush.', 'EntityManager per transaction, factory once.']
}),
'relationships': lesson({
  min: 25,
  learn: ['Find the owning side of any relationship', 'Map 1:N, N:1, 1:1 and M:N', 'Keep both sides in step with helper methods', 'Know which SQL a List and a Set cause in @ManyToMany', 'Turn a join table into an entity', 'Decide when a relationship should be one-directional'],
  met: ['Java', 'Foreign key', 'Statements'],
  boxes: [['one', 'Order', 'doc', 'List<Line> lines'], ['many', 'Line', 'layers', 'Order order'], ['fk', 'Foreign key', 'key', 'order_id'], ['db', 'Database', 'db', 'orders, line']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'REFERENCES AND KEYS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The line is saved, but it belongs to nobody',
      p: ['`order.lines.add(new Line("tea")); em.persist(order);` looks complete. Afterwards there is an order and a line in the database, but `order_id` in the line is `NULL`. On the next page view the order is empty: “Ana has 0 lines”. No exception, no warning. That is the most common mistake with JPA relationships, and the first program reproduces it.',
        'The cause is a difference between the two worlds. In Java a relationship can have **two** references: the order knows its lines, and each line knows its order. In the table there is only **one** column. If the two references contradict each other, someone must decide which one counts. That is the question of the owning side, and once it is answered the rest is a matter of annotations.'],
      c: ['key', 'Two references in Java, one column in the table: only one side is written.'], on: ['one'], bad: ['fk'], f: [['one', 'many', 'good', 'lines.add'], ['many', 'fk', 'bad', 'NULL']], o: { mem: { c: ['order.lines = [tea]', 'tea.order = null', 'order_id = NULL'], hl: [1, 2] } }, note: 'order.lines.add(new Line("tea"));   // order_id stays NULL', m: ['list filled', 'NULL', '2 inserts'] },
    { tag: 'THEORY', n: 'Owning side', h: 'The side with the foreign key decides',
      p: ['The **owning side** is the entity whose table contains the foreign key; it carries `@JoinColumn`. In a one-to-many relationship that is always the “many” side: `Line` has `@ManyToOne` and the column `order_id`. When Hibernate writes the line, it looks only at the field `line.order`.',
        'The other side is the **inverse side**. It carries `mappedBy = "order"`, which means in words: “This list is a mirror of the field `order` in `Line`; nothing about it is written.” Changes to the list are ignored during saving. The name of the owning side is unfortunate, as the order feels like the owner of its lines. Do not think of ownership in the domain, but of the column.'],
      c: ['key', '@JoinColumn = owner = is written. mappedBy = mirror = is only read.'], on: ['many', 'fk'], dim: ['one'], f: [['many', 'fk', 'good', 'line.order']], o: { mem: { c: ['Line.order → @JoinColumn', 'Order.lines → mappedBy'], hl: [0] } }, note: '@OneToMany(mappedBy = "order") List<Line> lines;     @ManyToOne @JoinColumn(name = "order_id") Order order;', m: ['line.order', 'order_id', 'owner decides'] },
    { tag: 'SOLUTION', n: 'Helper methods', h: 'One method sets both sides',
      p: ['So that nobody forgets a side, the parent gets a method: `void add(Line l) { lines.add(l); l.order = this; }`. The program saves Ben’s order in this way, and both lines carry `order_id = 2`. Strictly speaking the owning side would be enough for the database. But within the same transaction the list in memory should be right too, otherwise a calculation of the total misses the new line.',
        'The third program shows the complete version in plain Java, including the move: a player who changes teams must first leave the old one. Hand out the list only as `Collections.unmodifiableList(lines)`; then `order.getLines().add(…)` fails immediately with an `UnsupportedOperationException`, instead of silently losing data. For removing you need the counterpart, which sets the reference to `null`.'],
      c: ['tip', 'add and remove belong in the parent class; the getter returns a read-only view.'], on: ['one', 'many', 'fk'], f: [['one', 'many', 'good', 'add(line)'], ['many', 'fk', 'good', '2']], o: { mem: { c: ['lines.add(l)', 'l.order = this'], hl: [1] } }, note: 'void add(Line l) { lines.add(l); l.order = this; }', m: ['both sides', '2', 'inserts with key'] },
    { tag: 'CONCEPT', n: '@ManyToOne', h: 'The most important annotation, with a wrong default',
      p: ['`@ManyToOne` is the natural mapping of a foreign key. It is also the cheapest one: it needs neither a list nor a join table. Its default for loading is `EAGER`, that is: whoever loads a line also loads its order, and the order’s customer, and the customer’s address. So always write `@ManyToOne(fetch = FetchType.LAZY)`. The next lesson explains why.',
        '`optional = false` or `@JoinColumn(nullable = false)` says that there must be a parent. That gives a `NOT NULL` column, and the mistake from the first step would have been reported on the first day. Do not forget the **index** on the foreign-key column: MySQL creates it automatically, PostgreSQL and Oracle do not, and Hibernate does not generate one either.'],
      c: ['key', '@ManyToOne(fetch = LAZY, optional = false) plus an index on the column.'], on: ['many', 'fk'], o: { mem: { c: ['fetch = LAZY', 'optional = false', 'index(order_id)'], hl: [0] } }, note: '@ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "order_id") Order order;', m: ['Order order', 'NOT NULL + index', '—'] },
    { tag: 'CONCEPT', n: 'getReference', h: 'Set a foreign key without loading the parent',
      p: ['To add a line to order 2 you need no order, only the number 2. `em.getReference(Order.class, 2L)` returns a proxy that knows the id and nothing else. The log of the program shows a single `INSERT` and no `SELECT`. In Spring Data the method is called `getReferenceById`.',
        'If there is no order 2, the database reports a violation of the foreign key at the flush. That is often exactly what you want: the check happens where it is reliable. If, on the other hand, you touch the proxy, for example with a log output of its name, it is loaded after all or throws an `EntityNotFoundException`. So: use it only for setting references.'],
      c: ['tip', 'Only the id is needed? getReference saves the SELECT.'], on: ['many', 'db'], f: [['many', 'db', 'good', 'INSERT']], o: { mem: { c: ['proxy Order#2', 'line.order = proxy', '1 INSERT'], hl: [2] } }, note: 'l.order = em.getReference(Order.class, 2L);', m: ['proxy', '2', '1 insert'] },
    { tag: 'TRADE-OFF', n: 'One direction', h: '@OneToMany without mappedBy is expensive',
      p: ['You can leave out the back reference: `@OneToMany List<Line> lines` without `mappedBy`. Without further information Hibernate then creates a **join table** `orders_line`, which nobody expected: three tables for a one-to-many relationship. With `@JoinColumn(name = "order_id")` the column is in the line again, but now the order must write it: an additional `UPDATE line set order_id=?` per line after the inserts.',
        'Rule: for a one-to-many relationship start with the `@ManyToOne` side alone. Often that is enough, since the lines of an order can be found with a query. Add the list with `mappedBy` only if parent and children are really handled together, as with order and lines. A customer with 50,000 orders needs no list `customer.orders`: nobody ever wants to load it completely.'],
      c: ['warn', '@OneToMany without mappedBy and without @JoinColumn = an extra table.'], bad: ['db'], on: ['many'], o: { mem: { c: ['orders', 'orders_line ✗', 'line'], hl: [1] } }, note: 'select l from Line l where l.order.id = :id   // instead of customer.getOrders()', m: ['only list', 'extra table or UPDATE', 'more'],
      table: [['Mapping', 'Tables', 'SQL per child'], ['@ManyToOne only', '2', '1 INSERT'], ['@ManyToOne + mappedBy', '2', '1 INSERT'], ['@OneToMany + @JoinColumn', '2', 'INSERT + UPDATE'], ['@OneToMany alone', '3', '2 INSERTs']] },
    { tag: 'CONCEPT', n: '@ManyToMany', h: 'A join table that you do not see',
      p: ['Posts have several tags, tags belong to several posts. A foreign key alone cannot express that; a **join table** with two keys is necessary. `@ManyToMany` with `@JoinTable` hides it. Here too one side owns: the one without `mappedBy`. Changes to its collection insert and delete rows of the join table.',
        'Cascades are dangerous here. `CascadeType.REMOVE` or `ALL` on a many-to-many relationship means: if a post is deleted, its tags are deleted too, though other posts still use them. Only `PERSIST` and `MERGE` are reasonable. And the list on the other side, `tag.posts`, is a candidate for leaving out: a popular tag has a hundred thousand posts.'],
      c: ['warn', 'Never CascadeType.ALL on @ManyToMany.'], on: ['one', 'many', 'db'], o: { mem: { c: ['post 1', 'post_tag (1, java)', 'post_tag (1, jpa)', 'tag java, jpa'], hl: [1, 2] } }, note: '@ManyToMany @JoinTable(name = "post_tag") Set<Tag> tags = new HashSet<>();', m: ['Set<Tag>', 'join table', '1 row per pair'] },
    { tag: 'CASE', n: 'List or Set?', h: 'One tag removed, three statements or one',
      p: ['The second program removes the tag `jpa` from a post with three tags. With a `List` the log shows: `delete from post_tag_list where Post_id=?`, then two `INSERT` statements for the remaining ones. Hibernate treats a `List` without an order column as a **bag**: duplicates would be possible, so it cannot name the one row that must go. It deletes all and writes the rest again.',
        'With a `Set` it is a single `DELETE … where Post_id=? and set_name=?`. With a thousand tags that is a difference of a thousand statements. A `Set` needs a correct `equals`/`hashCode`, see the first lesson. For `@OneToMany(mappedBy = …)` the question is harmless, since the list is not written; there a `List` is normal and even faster when adding, as it need not be loaded.'],
      c: ['key', '@ManyToMany: Set. @OneToMany with mappedBy: List is fine.'], bad: ['one'], on: ['db'], f: [['one', 'db', 'bad', 'DELETE all + INSERT rest']], o: { mem: { c: ['List: 1 DELETE + 2 INSERT', 'Set: 1 DELETE'], hl: [1] } }, note: 'delete from post_tag_set where Post_id=? and set_name=?', m: ['remove(jpa)', '1 pair', '3 or 1'] },
    { tag: 'SOLUTION', n: 'Join entity', h: 'As soon as the connection has a property, it is an entity',
      p: ['A student attends a course: many-to-many. But there is a grade, a date, a status. A hidden join table has no place for them. So the connection becomes a class of its own, `Enrolment`, with two `@ManyToOne` relationships and the field `grade`. The key consists of both ids: `@EmbeddedId`, and `@MapsId("studentId")` says that this part of the key comes from the relationship.',
        'That is the usual solution in real projects, and many teams use it from the beginning, since sooner or later every connection gets an additional column. The code becomes clearer too: “enrol” is a process of the domain, and with the entity it has a name. Alternatively give it a generated id and a `UNIQUE(student_id, course_id)`; that is easier to handle in URLs and repositories.'],
      c: ['key', 'M:N with a property = two N:1 and an entity with its own name.'], on: ['one', 'many', 'fk'], o: { mem: { c: ['Student 7', 'Enrolment (7, 3) grade 9', 'Course 3'], hl: [1] } }, note: '@ManyToOne(fetch = FetchType.LAZY) @MapsId("studentId") Student student;', m: ['Enrolment', '2 keys', '1 insert'] },
    { tag: 'CONCEPT', n: '@OneToOne', h: 'Shared primary key, and a lazy trap',
      p: ['A profile belongs to exactly one student. The best mapping: the profile has no number of its own but uses that of the student: `@OneToOne @MapsId`. Primary key and foreign key are the same column, `student_id`, and `em.find(Profile.class, 7L)` finds the profile of student 7. No additional index is needed.',
        'The trap is on the other side. A field `@OneToOne(mappedBy = "student") Profile profile` in `Student` is loaded **immediately**, even with `LAZY`. Hibernate must know whether to put `null` or a proxy there, and the student’s row does not say; so it asks. With a list of 100 students that is 100 additional queries. Leave out this field, or load it in the same query, or use bytecode enhancement.'],
      c: ['warn', 'The mappedBy side of a @OneToOne is not lazy. Prefer one direction with @MapsId.'], on: ['many', 'fk'], bad: ['one'], o: { mem: { c: ['Student 7', 'Profile student_id = 7 (PK and FK)'], hl: [1] } }, note: '@Id Long id;  @OneToOne(fetch = FetchType.LAZY) @MapsId Student student;', m: ['Profile', 'PK = FK', '1 insert'] },
    { tag: 'CONCEPT', n: 'Order in the list', h: '@OrderBy and @OrderColumn',
      p: ['A table has no order, so the list comes back in any order. `@OrderBy("position")` appends an `ORDER BY` when loading; the order in memory is not maintained afterwards. `@OrderColumn` stores the index in a column of its own. That sounds convenient, but inserting at the beginning changes the number of all following rows.',
        'For a list of tasks that users move around, neither is ideal. A field of your own, `position`, which you set in the domain method, is transparent and works with `@OrderBy`. If you leave gaps (10, 20, 30), moving usually costs one `UPDATE`. For all other lists sorting in the query is enough, since every use case wants another order anyway.'],
      c: ['tip', '@OrderBy sorts when loading. A position column of your own is easier to control than @OrderColumn.'], on: ['one', 'db'], o: { mem: { c: ['10 tea', '20 cup', '15 pot ← moved'], hl: [2] } }, note: '@OneToMany(mappedBy = "order") @OrderBy("position") List<Line> lines;', m: ['List', '—', 'ORDER BY'] },
    { tag: 'PROBLEM', n: 'Going round in circles', h: 'toString, JSON and Lombok',
      p: ['Order knows its lines, line knows its order. An automatically generated `toString` prints the lines, each prints its order, which prints its lines: `StackOverflowError`. The same happens with `hashCode` from Lombok’s `@Data` and with Jackson when an entity is returned from a controller. Jackson aborts at a nesting depth of 500, or after it has loaded half the database.',
        'The clean solution is always the same: do not return entities, but **DTOs** that contain exactly what the client needs. `@JsonIgnore` or `@JsonManagedReference` treat the symptom, and the next field brings the next surprise. In `toString` print only simple fields and the id. A one-directional relationship has none of these problems.'],
      c: ['warn', 'No collections and no back references in toString, equals and hashCode.'], bad: ['one', 'many'], f: [['one', 'many', 'bad', 'lines'], ['many', 'one', 'bad', 'order']], o: { mem: { c: ['order → lines → order → lines → …'], hl: [0] } }, note: 'record OrderView(Long id, List<String> items) { }', m: ['cycle', '—', 'many SELECTs'] },
    { tag: 'INTERVIEW', n: 'In the interview', h: '“What does mappedBy mean?”',
      p: ['A good answer: “A bidirectional relationship has two references but one foreign key. The side with the foreign key is the owning side; Hibernate writes only that one. `mappedBy` marks the inverse side and names the field on the owning side. If I add a child only to the list, the foreign key stays null; therefore I have helper methods which set both sides.” Then draw both tables; that convinces more than any annotation.',
        'Typical follow-ups: “What happens without `mappedBy`?” Two independent relationships, that is a join table. “How do you map many-to-many with an additional column?” As an entity with two `@ManyToOne`. “List or Set?” Bag semantics, delete all and insert again. “Would you make every relationship bidirectional?” No: only where parent and child are changed together.'],
      c: ['tip', 'Draw the tables first, then the classes. The column shows the owner.'], on: ['one', 'many', 'fk'], o: { mem: { c: ['owner = foreign key', 'mappedBy = mirror', 'helper = both'], hl: [0] } }, note: 'Who has the column? That side is written.', m: ['2 references', '1 column', 'owner'] },
    { tag: 'RECAP', n: 'Rules', h: 'Relationships in one table',
      p: ['Begin with the table, look for the foreign key, and map this side with `@ManyToOne(fetch = LAZY)`. Everything else is optional comfort. Add a list if parent and children form a unit, then with `mappedBy`, helper methods and a read-only getter. A join table with properties becomes an entity.',
        'Two questions are still open. What happens to the lines when the order is deleted? And when are they loaded at all? The next lesson answers both: cascades, `orphanRemoval`, and the difference between `LAZY` and `EAGER`, including the famous `LazyInitializationException`.'],
      c: ['key', 'The column shows the owner; the owner is written.'], on: ['one', 'many', 'fk', 'db'], o: { mem: { c: ['N:1', '1:N', '1:1', 'M:N'], hl: [] } }, note: 'next: cascade, orphanRemoval, LAZY and EAGER', m: ['references', 'foreign keys', '—'],
      table: [['Relationship', 'Recommended mapping'], ['N:1', '@ManyToOne(fetch = LAZY) + index'], ['1:N, handled together', 'mappedBy + helper methods'], ['1:N, many children', 'no list, a query'], ['1:1', '@OneToOne @MapsId on the dependent side'], ['M:N without properties', '@ManyToMany with Set, no REMOVE cascade'], ['M:N with properties', 'join entity with two @ManyToOne']] },
  ],
  code: { title: 'JAVA', name: 'OwningSide.java', lib: 'Hibernate 7.4 (JPA 3.2, H2 database)', note: 'Only the owning side writes the foreign key. The same order is saved wrongly first and then correctly.', src: `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;
import org.hibernate.resource.jdbc.spi.StatementInspector;

@Entity
@Table(name = "orders")
class Order {
  @Id @GeneratedValue Long id;
  String customer;
  @OneToMany(mappedBy = "order", cascade = CascadeType.PERSIST)   // inverse side: a mirror, read-only for the database
  List<Line> lines = new ArrayList<>();
  protected Order() { }
  Order(String customer) { this.customer = customer; }
  void add(Line l) { lines.add(l); l.order = this; }              // helper keeps both sides in step
}

@Entity
class Line {
  @Id @GeneratedValue Long id;
  String item;
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "order_id")                                   // owning side: this field IS the column
  Order order;
  protected Line() { }
  Line(String item) { this.item = item; }
}

public class Main {
  static boolean log;

  public static void main(String[] args) {
    StatementInspector inspector = sql -> { if (log) System.out.println("  SQL " + sql); return sql; };
    try (var emf = new HibernatePersistenceConfiguration("shop")
        .managedClasses(Order.class, Line.class).jdbcUrl("jdbc:h2:mem:shop")
        .property("jakarta.persistence.schema-generation.database.action", "create")
        .property("hibernate.session_factory.statement_inspector", inspector)
        .createEntityManagerFactory()) {
      emf.runInTransaction(em -> {
        var wrong = new Order("Ana");
        wrong.lines.add(new Line("tea"));                          // only the mirror
        em.persist(wrong);
        var right = new Order("Ben");
        right.add(new Line("cup"));
        right.add(new Line("pot"));
        em.persist(right);
      });
      emf.runInTransaction(em -> {
        System.out.println("rows in Line:");
        for (Object[] r : em.createQuery("select l.item, l.order.id from Line l left join l.order order by l.id", Object[].class).getResultList())
          System.out.println("  " + r[0] + " -> order " + r[1]);
        for (Order o : em.createQuery("select o from Order o order by o.id", Order.class).getResultList())
          System.out.println("  " + o.customer + " has " + o.lines.size() + " lines");
      });
      log = true;
      emf.runInTransaction(em -> {
        System.out.println("add a line without loading the order:");
        var l = new Line("lid");
        l.order = em.getReference(Order.class, 2L);                // proxy with the id only
        em.persist(l);
      });
    }
  }
}`, out: `rows in Line:
  tea -> order null
  cup -> order 2
  pot -> order 2
  Ana has 0 lines
  Ben has 2 lines
add a line without loading the order:
  SQL insert into Line (item,order_id,id) values (?,?,?)` },
  codes: [{ title: 'JAVA', name: 'ManyToManyAndOneToOne.java', lib: 'Hibernate 7.4 (JPA 3.2, H2 database)', note: 'Remove one tag from a List and from a Set; a join entity with its own column; a shared primary key.', src: `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;
import org.hibernate.resource.jdbc.spi.StatementInspector;

@Entity
class Tag {
  @Id String name;
  protected Tag() { }
  Tag(String name) { this.name = name; }
}

@Entity
class Post {
  @Id Long id;
  @ManyToMany @JoinTable(name = "post_tag_list")
  List<Tag> list = new ArrayList<>();
  @ManyToMany @JoinTable(name = "post_tag_set")
  Set<Tag> set = new HashSet<>();
  protected Post() { }
  Post(Long id) { this.id = id; }
}

@Embeddable
record EnrolmentId(Long studentId, Long courseId) { }

@Entity
class Student { @Id Long id; protected Student() { } Student(Long id) { this.id = id; } }
@Entity
class Course { @Id Long id; protected Course() { } Course(Long id) { this.id = id; } }

@Entity
class Enrolment {                                               // the join table became an entity: it has a grade
  @EmbeddedId EnrolmentId id;
  @ManyToOne(fetch = FetchType.LAZY) @MapsId("studentId") Student student;
  @ManyToOne(fetch = FetchType.LAZY) @MapsId("courseId") Course course;
  int grade;
  protected Enrolment() { }
  Enrolment(Student s, Course c, int grade) { id = new EnrolmentId(s.id, c.id); student = s; course = c; this.grade = grade; }
}

@Entity
class Profile {                                                 // 1:1 with a shared primary key
  @Id Long id;
  @OneToOne(fetch = FetchType.LAZY) @MapsId Student student;
  String bio;
  protected Profile() { }
  Profile(Student s, String bio) { student = s; this.bio = bio; }
}

public class Main {
  static boolean log;

  public static void main(String[] args) {
    StatementInspector inspector = sql -> { if (log) System.out.println("  SQL " + sql); return sql; };
    try (var emf = new HibernatePersistenceConfiguration("school")
        .managedClasses(Tag.class, Post.class, EnrolmentId.class, Student.class, Course.class, Enrolment.class, Profile.class)
        .jdbcUrl("jdbc:h2:mem:school")
        .property("jakarta.persistence.schema-generation.database.action", "create")
        .property("hibernate.session_factory.statement_inspector", inspector)
        .createEntityManagerFactory()) {
      emf.runInTransaction(em -> {
        var post = new Post(1L);
        for (String n : List.of("java", "jpa", "sql")) { var t = new Tag(n); em.persist(t); post.list.add(t); post.set.add(t); }
        em.persist(post);
      });
      for (String kind : List.of("List", "Set")) {
        emf.runInTransaction(em -> {
          var p = em.find(Post.class, 1L);
          Collection<Tag> tags = kind.equals("List") ? p.list : p.set;
          tags.size();
          System.out.println(kind + ".remove(jpa):");
          log = true;
          tags.remove(em.find(Tag.class, "jpa"));
          em.flush();
          log = false;
        });
      }
      emf.runInTransaction(em -> {
        var s = new Student(7L); var c = new Course(3L);
        em.persist(s); em.persist(c); em.flush();
        System.out.println("join entity and shared key:");
        log = true;
        em.persist(new Enrolment(s, c, 9));
        em.persist(new Profile(s, "likes graphs"));
        em.flush();
        log = false;
      });
      emf.runInTransaction(em -> {
        System.out.println("grade: " + em.find(Enrolment.class, new EnrolmentId(7L, 3L)).grade);
        System.out.println("profile 7: " + em.find(Profile.class, 7L).bio);
      });
    }
  }
}`, out: `List.remove(jpa):
  SQL delete from post_tag_list where Post_id=?
  SQL insert into post_tag_list (Post_id,list_name) values (?,?)
  SQL insert into post_tag_list (Post_id,list_name) values (?,?)
Set.remove(jpa):
  SQL delete from post_tag_set where Post_id=? and set_name=?
join entity and shared key:
  SQL insert into Enrolment (grade,student_id,course_id) values (?,?,?)
  SQL insert into Profile (bio,student_id) values (?,?)
grade: 9
profile 7: likes graphs` }, { title: 'JAVA', name: 'TwoSides.java', note: 'Plain Java: objects have two references, the table has one column. A flush reads only the owning side.', src: `import java.util.*;

class Team {
  final String name;
  private final List<Player> players = new ArrayList<>();
  Team(String name) { this.name = name; }
  List<Player> players() { return Collections.unmodifiableList(players); }
  void add(Player p) {
    if (p.team == this) return;
    if (p.team != null) p.team.players.remove(p);              // leave the old team first
    players.add(p);
    p.team = this;
  }
  void remove(Player p) { if (players.remove(p)) p.team = null; }
  void addOnlyHere(Player p) { players.add(p); }               // the classic bug
}

class Player {
  final String name;
  Team team;                                                   // owning side
  Player(String name) { this.name = name; }
}

public class Main {
  static Map<String, String> flush(Player... all) {            // table player(name, team_name)
    var table = new TreeMap<String, String>();
    for (Player p : all) table.put(p.name, p.team == null ? "NULL" : p.team.name);
    return table;
  }

  public static void main(String[] args) {
    var red = new Team("red"); var blue = new Team("blue");
    var ana = new Player("Ana"); var ben = new Player("Ben"); var cleo = new Player("Cleo");
    red.add(ana);
    red.add(ben);
    red.addOnlyHere(cleo);
    System.out.println("red in memory: " + red.players().size() + ", table: " + flush(ana, ben, cleo));
    blue.add(ben);                                             // moves: both lists are right
    System.out.println("red " + red.players().size() + ", blue " + blue.players().size() + ", table: " + flush(ana, ben, cleo));
    red.remove(ana);
    System.out.println("table: " + flush(ana, ben, cleo));
  }
}`, out: `red in memory: 3, table: {Ana=red, Ben=red, Cleo=NULL}
red 2, blue 1, table: {Ana=red, Ben=blue, Cleo=NULL}
table: {Ana=NULL, Ben=blue, Cleo=NULL}` }],
  quiz: [['Which side of a bidirectional 1:N relationship is written to the database?', ['The list with `mappedBy`', 'Both', 'The side with the foreign key, `@ManyToOne`', 'The one that was changed last'], 2, 'mappedBy marks a mirror that is ignored during saving.'],
    ['Why is a `Set` better than a `List` for `@ManyToMany`?', ['It is sorted', 'Removing one element deletes one row instead of all', 'Lists are not allowed', 'It loads faster'], 1, 'A List is a bag: Hibernate deletes all rows and inserts the rest again.'],
    ['A many-to-many relationship needs a date. What do you do?', ['`@Column` on the collection', 'A second join table', 'It is impossible in JPA', 'Make the join table an entity'], 3, 'Two @ManyToOne plus the additional field.']],
  cheat: ['Owning side = foreign key = @JoinColumn = is written.', 'mappedBy = inverse side = ignored when saving.', 'add()/remove() helpers set both sides.', '@ManyToOne: always LAZY, plus an index.', 'getReference(id): foreign key without SELECT.', '@ManyToMany with Set; never cascade REMOVE.', 'Join table with a property = entity.', '@OneToOne: @MapsId, one direction.']
}),
'cascade-orphan-fetch': lesson({
  min: 25,
  learn: ['Choose cascade types deliberately', 'Tell orphanRemoval from cascade REMOVE', 'Explain what a lazy proxy is and when it loads', 'Cure a LazyInitializationException properly', 'Avoid the traps of proxies in equals', 'Decide where deletion belongs: JPA or database'],
  met: ['Operation', 'Reaches', 'SQL'],
  boxes: [['par', 'Parent', 'doc', 'Cart, Author'], ['ch', 'Children', 'layers', 'Item, Book'], ['px', 'Proxy', 'filter', 'loads at first access'], ['db', 'Database', 'db', 'rows']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'WHAT HAPPENS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'Two questions', h: 'How far does an operation reach, and how much is loaded?',
      p: ['Entities form a graph: a cart has items, an item belongs to a cart, a cart to a customer. Two questions arise with every operation. If I save, change or delete the cart, what happens to the items? That is decided by the **cascade**. And if I load the cart, are the items loaded as well? That is decided by the **fetch type**.',
        'The two have nothing to do with each other, but are constantly mixed up, because both stand as attributes on the same annotation. `cascade` answers “which operations are passed on?”, `fetch` answers “when is it loaded?”. The defaults are: no cascade at all, `LAZY` for collections, and `EAGER` for single references. The last one is the most expensive default in JPA.'],
      c: ['key', 'cascade = operations go along. fetch = data come along.'], on: ['par', 'ch'], f: [['par', 'ch', 'good', '?']], o: { mem: { c: ['cascade: persist, remove …', 'fetch: LAZY, EAGER'], hl: [0, 1] } }, note: '@OneToMany(mappedBy = "cart", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)', m: ['persist(cart)', 'items?', '?'] },
    { tag: 'CONCEPT', n: 'Cascade types', h: 'Six types, and usually two decisions',
      p: ['`PERSIST` saves new children with the parent. `MERGE` copies detached children as well. `REMOVE` deletes them too. `REFRESH` and `DETACH` pass on the operations of the same name, and `ALL` is all five together. In the first program `em.persist(cart)` is enough to insert one cart and three items; without the cascade you would have to call `persist` for each item.',
        'The rule comes from the domain, not from convenience: cascade from a parent to children that **cannot exist without it**. Cart and items, order and lines, invoice and positions: `ALL`. Item and product, order and customer: nothing. A cascade never belongs on `@ManyToOne`, since then deleting a line would delete the order, or even the customer with all orders.'],
      c: ['key', 'Private children: CascadeType.ALL. Independent or shared entities: no cascade.'], on: ['par', 'ch', 'db'], f: [['par', 'ch', 'good', 'PERSIST'], ['ch', 'db', 'good', '3 INSERT']], o: { mem: { c: ['PERSIST', 'MERGE', 'REMOVE', 'REFRESH', 'DETACH', 'ALL'], hl: [5] } }, note: 'em.persist(cart);   // 1 cart + 3 items', m: ['persist(cart)', '3 items', '4 inserts'],
      table: [['Relationship', 'Cascade'], ['Order → lines', 'ALL + orphanRemoval'], ['Line → order', 'none'], ['Order → customer', 'none'], ['Post ↔ tags', 'none or PERSIST, MERGE'], ['Student → profile', 'ALL']] },
    { tag: 'PROBLEM', n: 'Transient reference', h: 'A new object at the end of a foreign key',
      p: ['`note.cart = new Cart(); em.persist(note);` fails at the flush: the note needs a foreign key, but the cart has no row. Hibernate throws a `TransientPropertyValueException`, older texts speak of `TransientObjectException`: “object references an unsaved transient instance”. The message even names the entity and the field.',
        'There are three possible meanings. The referenced object is really new: persist it first, or put a cascade on the relationship if it is a private child. It already exists, but you have built it with `new Cart()` and set the id: use `getReference(Cart.class, id)`. Or it was not supposed to be there at all. A reflexive `cascade = ALL` makes the exception disappear, but in the second case creates duplicates.'],
      c: ['warn', '“Unsaved transient instance” is a question about your model, not a request for CascadeType.ALL.'], bad: ['par'], on: ['ch'], f: [['ch', 'par', 'bad', 'no row']], o: { mem: { c: ['note.cart → new Cart()', 'cart_id = ?', 'exception at the flush'], hl: [1] } }, note: 'TransientPropertyValueException', m: ['persist(note)', 'not the cart', 'none'] },
    { tag: 'CONCEPT', n: 'orphanRemoval', h: 'Removed from the list means deleted from the table',
      p: ['With `cascade = REMOVE` children are deleted if the **parent** is deleted. But what if only one item leaves the cart? Without anything further `cart.items.remove(item)` does nothing, as the list with `mappedBy` is a mirror. `orphanRemoval = true` closes the gap: a child that is no longer in the collection is deleted. In the log a single `DELETE from Item where id=?` appears.',
        '`orphanRemoval` includes the cascade for deletion. Consequently a child cannot move to another parent: it would be deleted at the old one. And never **replace** the collection. `cart.items = new ArrayList<>()` leads to “A collection with orphan deletion was no longer referenced by the owning entity instance”. Hibernate has put its own list there, which must remain: call `items.clear()` and then `items.addAll(…)`.'],
      c: ['key', 'REMOVE: parent goes, children go. orphanRemoval: also if the child is taken out of the list.'], on: ['par', 'db'], bad: ['ch'], f: [['par', 'db', 'good', 'DELETE id=2']], o: { mem: { c: ['tea', 'cup ✗ removed', 'pot'], hl: [1] } }, note: 'cart.items.removeIf(i -> i.name.equals("cup"));   // delete from Item where id=?', m: ['items.remove', 'the child', '1 delete'] },
    { tag: 'CASE', n: 'The immortal child', h: 'em.remove(child) without any effect',
      p: ['You load the cart with its items and call `em.remove(cart.items.get(0))`. No exception, but also no `DELETE`: after the commit the item is still there. What happened? The cart is managed and still contains the item in its list. At the flush the cascade `PERSIST` goes from the cart to all its items and makes the removed one managed again. The deletion is taken back, silently.',
        'The remedy is to do it from the parent: `cart.items.remove(item)` with `orphanRemoval`. Or remove the child from the list in addition to `em.remove`. The same mechanism explains why `itemRepository.delete(item)` in Spring Data sometimes “does nothing”. As so often, the two sides of the relationship contradict each other, and the managed parent wins.'],
      c: ['warn', 'A child still in the list of a managed parent with cascade PERSIST is not deleted.'], bad: ['ch'], on: ['par'], f: [['par', 'ch', 'bad', 'PERSIST again']], o: { mem: { c: ['em.remove(item)', 'flush: cart.items contains item', '→ managed again'], hl: [2] } }, note: 'cart.items.remove(item);   // instead of em.remove(item)', m: ['remove(item)', 'taken back', 'no DELETE'] },
    { tag: 'TRADE-OFF', n: 'Who deletes?', h: 'JPA one by one, or the database all at once',
      p: ['`em.remove(cart)` first loads the items and then sends a `DELETE` for each: with two remaining items there are two `SELECT` and three `DELETE` statements. In return callbacks such as `@PreRemove` run, the second-level cache is updated, and further cascades take effect. With three lines that is fine; with a hundred thousand log entries it is not.',
        'The alternative is the database: `ON DELETE CASCADE` on the foreign key, in Hibernate documented with `@OnDelete(action = OnDeleteAction.CASCADE)`. Then one `DELETE` on the parent is enough. A JPQL bulk `delete from Cart` ignores JPA cascades completely; without the rule in the database it fails because of the foreign key. In many systems nothing is deleted at all but marked: Hibernate has `@SoftDelete` for that.'],
      c: ['key', 'Few children with logic: JPA. Many children without logic: ON DELETE CASCADE.'], on: ['par', 'ch', 'db'], o: { mem: { c: ['SELECT cart', 'SELECT items', 'DELETE item', 'DELETE item', 'DELETE cart'], hl: [2, 3] } }, note: 'em.remove(cart);   // 2 SELECT + 3 DELETE', m: ['remove(cart)', '2 items', '5 statements'] },
    { tag: 'THEORY', n: 'LAZY and proxies', h: 'A stand-in that knows only the id',
      p: ['For a lazy `@ManyToOne` Hibernate puts a **proxy** into the field: an object of a generated subclass of `Author` that contains only the id. The first call of another method loads the row, and from then on the proxy passes calls on. In the log you see it: `getId()` needs no SQL, `getName()` triggers the `SELECT`. For collections a wrapper of its own takes this role, `PersistentBag` or `PersistentSet`.',
        'The third program builds the mechanism by hand and shows a trap: **field access** on a proxy is not intercepted. `c.name` returns `null`, only `c.getName()` loads. So use getters, also within the entity when you access another object. And the id is recognised without loading only if the getter is `public`; with a package-private `getId()` Hibernate loads the row.'],
      c: ['key', 'Proxy = subclass + id + “load at the first method call”.'], on: ['px'], f: [['px', 'db', 'good', 'SELECT at getName()']], o: { mem: { c: ['getId() → 1, no SQL', 'getName() → SELECT', 'getClass() → Author$HibernateProxy'], hl: [1] } }, note: 'Hibernate.isInitialized(author) → false', m: ['getName()', 'the author', '1 select'] },
    { tag: 'CONCEPT', n: 'EAGER', h: 'Always loaded, whether you need it or not',
      p: ['`EAGER` is a statement about **every** use of the entity. `em.find` loads it with a join; in the log the eager author arrives with the book. A JPQL query, on the other hand, first sends exactly your SQL and then loads each eager reference with a **separate** `SELECT`. That is visible even in part 3 of the second program: the query fetches books, and the eager author follows with an additional statement.',
        'You cannot switch `EAGER` off for a single query (except with an entity graph of the type fetch). `LAZY`, by contrast, can be extended in any query by `join fetch`. Therefore: set **everything** to `LAZY`, and state per use case what is needed. The default is `EAGER` for `@ManyToOne` and `@OneToOne`, so it must be written explicitly there.'],
      c: ['key', 'LAZY in the mapping, join fetch in the query.'], bad: ['px'], on: ['db'], o: { mem: { c: ['@ManyToOne: EAGER ✗', '@OneToOne: EAGER ✗', '@OneToMany: LAZY ✓', '@ManyToMany: LAZY ✓'], hl: [0, 1] } }, note: '@ManyToOne(fetch = FetchType.LAZY)   // always write it', m: ['find(book)', 'eager author', 'join or extra select'],
      table: [['Annotation', 'Default', 'Recommendation'], ['@ManyToOne', 'EAGER', 'LAZY'], ['@OneToOne', 'EAGER', 'LAZY (owning side)'], ['@OneToMany', 'LAZY', 'LAZY'], ['@ManyToMany', 'LAZY', 'LAZY'], ['@ElementCollection', 'LAZY', 'LAZY']] },
    { tag: 'PROBLEM', n: 'LazyInitializationException', h: 'The proxy is there, the session is gone',
      p: ['The service returns an author, the transaction ends, the controller calls `author.getBooks().size()`. The collection wants to load now, but its persistence context is closed: `LazyInitializationException: Cannot lazily initialize collection of role … (no session)`. The error does not say that something is broken; it says that data are being requested **outside** the unit of work which nobody has fetched.',
        'That is useful information. Without it the data would be loaded with an unplanned query. The third program shows the same situation: a proxy that was loaded before closing continues to work, the other one fails. So it depends on whether someone happened to access it earlier, which explains why the error sometimes appears only after a harmless change such as removing a log line.'],
      c: ['warn', 'The exception is a missing fetch plan and not a missing transaction in the controller.'], bad: ['px'], dim: ['db'], f: [['px', 'db', 'bad', 'no session']], o: { mem: { c: ['transaction closed', 'books: not loaded', 'size() → exception'], hl: [2] } }, note: 'Cannot lazily initialize collection of role \'Author.books\' (no session)', m: ['getBooks()', 'nothing', 'exception'] },
    { tag: 'SOLUTION', n: 'The right cure', h: 'Fetch what the use case needs, or return a DTO',
      p: ['Good cures: a query with `left join fetch a.books` for exactly this use case; an `@EntityGraph` on the repository method; or best of all a **DTO** which is built within the transaction and contains no entities. Then the question can no longer arise outside.',
        'Bad cures: switching to `EAGER` (loads everywhere, always). `open-in-view=true` (hides the queries). `hibernate.enable_lazy_load_no_trans=true` (opens a new connection per access, N+1 with extra costs and without consistency). `@Transactional` on the controller. All of them make the message disappear and leave the cause. `Hibernate.initialize(x)` is in order for a single object, but it is one more query.'],
      c: ['key', 'join fetch, entity graph or DTO. Never EAGER as a remedy.'], on: ['par', 'ch', 'db'], f: [['par', 'ch', 'good', 'join fetch']], o: { mem: { c: ['✓ join fetch', '✓ entity graph', '✓ DTO', '✗ EAGER', '✗ open-in-view', '✗ enable_lazy_load_no_trans'], hl: [0, 1, 2] } }, note: 'select a from Author a left join fetch a.books where a.id = :id', m: ['getBooks()', 'loaded before', '1 select'] },
    { tag: 'CASE', n: 'Proxies in equals', h: 'getClass() says no, although it is the same author',
      p: ['`a.getClass() == Author.class` is `false` for a proxy, `a instanceof Author` is `true`; both are in the output. An `equals` generated by the IDE often compares `getClass()` and then fields directly: `other.name`. With a proxy the first comparison fails, and if it did not, the second would read `null`, since fields are not intercepted.',
        'So in entities: `o instanceof Author other`, then `getId()` instead of `other.id`. If you need the real object, for example for a `switch` over subclasses, `Hibernate.unproxy(a)` returns it. The same applies to pattern matching: a lazy reference to an abstract `Animal` is a proxy of `Animal`, and `instanceof Dog` is `false`, even if a dog is behind it.'],
      c: ['warn', 'equals in entities: instanceof and getters. For subclass checks unproxy first.'], bad: ['px'], o: { mem: { c: ['getClass() == Author → false', 'instanceof Author → true', 'other.name → null', 'other.getName() → Jane'], hl: [0, 2] } }, note: 'Author real = Hibernate.unproxy(a, Author.class);', m: ['equals(proxy)', '—', '—'] },
    { tag: 'INTERVIEW', n: 'Rapid-fire', h: 'Cascade and fetch in the interview',
      p: ['The classics: “LAZY or EAGER, and what is the default?”, “What causes a `LazyInitializationException`?”, “What is the difference between `CascadeType.REMOVE` and `orphanRemoval`?”. Answer the first with the default per annotation, as this shows practice, and add the recommendation “everything lazy, fetch per query”.',
        'If the interviewer goes deeper, talk about the mechanism: proxies are generated subclasses, therefore no `final` classes; collections are replaced by wrappers, therefore never assign a new list; a JPQL query ignores `EAGER` joins and loads afterwards. With every cure say what it costs. Someone who recommends `EAGER` against the exception has usually failed this part.'],
      c: ['tip', 'Default, recommendation, mechanism, cost: four sentences per answer.'], on: ['par', 'px'], o: { mem: { c: ['default', 'recommendation', 'mechanism', 'cost'], hl: [] } }, note: 'to-one: EAGER by default · to-many: LAZY by default', m: ['—', '—', '—'],
      table: [['Question', 'Answer'], ['REMOVE vs orphanRemoval', 'parent deleted vs. child taken out of the collection'], ['Why no cascade on @ManyToOne?', 'deleting a child would delete the parent'], ['How do you check whether something is loaded?', 'Hibernate.isInitialized or PersistenceUnitUtil.isLoaded'], ['Can LAZY on @Basic work?', 'only with bytecode enhancement'], ['Does a bulk delete respect cascades?', 'no, only rules in the database'], ['Proxy and final class?', 'no proxy possible, loaded at once']] },
    { tag: 'TRADE-OFF', n: 'Aggregates', h: 'The boundary for cascades is the boundary of the aggregate',
      p: ['Domain-driven design supplies the rule with which most questions answer themselves. An **aggregate** is a group of objects that is changed as a unit, with one root: the order with its lines. Within it: `cascade = ALL`, `orphanRemoval = true`, one repository for the root only. Across the boundary: no cascade, a lazy reference, or even just the id as a value: `Long customerId`.',
        'Small aggregates have additional advantages: less is loaded, less is locked, and later a part can move to its own service. A model in which everything is connected to everything via cascades is the opposite: a `merge` of a customer from a form then goes through orders, lines and products, and nobody can predict which rows it touches.'],
      c: ['tip', 'Inside the aggregate cascade everything; outside refer by id.'], on: ['par', 'ch'], o: { mem: { c: ['[Order + lines]', '→ customerId', '→ productId'], hl: [0] } }, note: 'class Order { Long customerId; @OneToMany(cascade = ALL, orphanRemoval = true) List<Line> lines; }', m: ['save(order)', 'the lines', '—'] },
    { tag: 'RECAP', n: 'Rules', h: 'Cascade and fetch in one table',
      p: ['Cascade follows life: children that die with the parent get `ALL` and `orphanRemoval`, all others nothing. Fetch follows the use case: everything is lazy in the mapping, and each query says what it needs. The proxy is the price: use getters, `instanceof`, and do not access it after the transaction.',
        'One danger remains. `LAZY` without `join fetch` works without any exception as long as the transaction is open, only with one query per object. With 20 authors there are 21 statements. That is the N+1 problem, the most frequent performance bug with JPA, and the subject of the next lesson.'],
      c: ['key', 'Everything lazy, fetch per query, cascade only to private children.'], on: ['par', 'ch', 'px', 'db'], o: { mem: { c: ['cascade', 'orphanRemoval', 'LAZY', 'join fetch'], hl: [] } }, note: 'next: the N+1 problem', m: ['—', '—', '—'],
      table: [['Situation', 'Do'], ['Child belongs only to the parent', 'cascade = ALL, orphanRemoval = true'], ['Reference to something independent', 'no cascade, LAZY'], ['Delete one child', 'take it out of the list'], ['Exchange all children', 'clear() + addAll(), never a new list'], ['LazyInitializationException', 'join fetch, entity graph or DTO'], ['Millions of children', 'ON DELETE CASCADE or bulk delete'], ['Compare with a proxy', 'instanceof and getters']] },
  ],
  code: { title: 'JAVA', name: 'CascadeAndOrphans.java', lib: 'Hibernate 7.4 (JPA 3.2, H2 database)', note: 'Cascade passes an operation on; orphanRemoval deletes a child that has lost its parent.', src: `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;
import org.hibernate.resource.jdbc.spi.StatementInspector;

@Entity
class Cart {
  @Id @GeneratedValue Long id;
  @OneToMany(mappedBy = "cart", cascade = CascadeType.ALL, orphanRemoval = true)
  List<Item> items = new ArrayList<>();
  @OneToMany(mappedBy = "cart")                                // no cascade
  List<Note> notes = new ArrayList<>();
  void add(String name) { items.add(new Item(this, name)); }
}

@Entity
class Item {
  @Id @GeneratedValue Long id;
  @ManyToOne(fetch = FetchType.LAZY) Cart cart;
  String name;
  protected Item() { }
  Item(Cart cart, String name) { this.cart = cart; this.name = name; }
}

@Entity
class Note {
  @Id @GeneratedValue Long id;
  @ManyToOne(fetch = FetchType.LAZY) Cart cart;
}

public class Main {
  static boolean log;
  static void step(String s) { System.out.println(s); }

  public static void main(String[] args) {
    StatementInspector inspector = sql -> { if (log && !sql.contains("next value")) System.out.println("    SQL " + sql); return sql; };
    try (var emf = new HibernatePersistenceConfiguration("shop")
        .managedClasses(Cart.class, Item.class, Note.class).jdbcUrl("jdbc:h2:mem:shop")
        .property("jakarta.persistence.schema-generation.database.action", "create")
        .property("hibernate.session_factory.statement_inspector", inspector)
        .createEntityManagerFactory()) {
      log = true;
      step("1. persist(cart) reaches the items");
      emf.runInTransaction(em -> {
        var cart = new Cart();
        cart.add("tea"); cart.add("cup"); cart.add("pot");
        em.persist(cart);
      });

      step("2. an owning reference to a new object without cascade");
      try {
        emf.runInTransaction(em -> {
          var n = new Note();
          n.cart = new Cart();                                 // never persisted
          em.persist(n);
        });
      } catch (RuntimeException e) {
        Throwable t = e;
        while (t.getCause() != null) t = t.getCause();
        step("   " + t.getClass().getSimpleName());
      }

      step("3. orphanRemoval: removing from the list deletes the row");
      emf.runInTransaction(em -> {
        var cart = em.find(Cart.class, 1L);
        cart.items.removeIf(i -> i.name.equals("cup"));
      });

      step("4. remove(cart) removes the items one by one");
      emf.runInTransaction(em -> em.remove(em.find(Cart.class, 1L)));
    }
  }
}`, out: `1. persist(cart) reaches the items
    SQL insert into Cart (id) values (?)
    SQL insert into Item (cart_id,name,id) values (?,?,?)
    SQL insert into Item (cart_id,name,id) values (?,?,?)
    SQL insert into Item (cart_id,name,id) values (?,?,?)
2. an owning reference to a new object without cascade
   TransientPropertyValueException
3. orphanRemoval: removing from the list deletes the row
    SQL select c1_0.id from Cart c1_0 where c1_0.id=?
    SQL select i1_0.cart_id,i1_0.id,i1_0.name from Item i1_0 where i1_0.cart_id=?
    SQL delete from Item where id=?
4. remove(cart) removes the items one by one
    SQL select c1_0.id from Cart c1_0 where c1_0.id=?
    SQL select i1_0.cart_id,i1_0.id,i1_0.name from Item i1_0 where i1_0.cart_id=?
    SQL delete from Item where id=?
    SQL delete from Item where id=?
    SQL delete from Cart where id=?` },
  codes: [{ title: 'JAVA', name: 'LazyAndEager.java', lib: 'Hibernate 7.4 (JPA 3.2, H2 database)', note: 'What a proxy knows, when it loads, and what happens after the persistence context is closed.', src: `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.Hibernate;
import org.hibernate.LazyInitializationException;
import org.hibernate.jpa.HibernatePersistenceConfiguration;
import org.hibernate.resource.jdbc.spi.StatementInspector;

@Entity
class Author {
  @Id private Long id;
  private String name;
  @OneToMany(mappedBy = "lazyAuthor") private List<Book> books = new ArrayList<>();
  protected Author() { }
  Author(Long id, String name) { this.id = id; this.name = name; }
  public Long getId() { return id; }                           // public: the proxy recognises the id getter
  String getName() { return name; }
  List<Book> getBooks() { return books; }
}

@Entity
class Book {
  @Id private Long id;
  @ManyToOne(fetch = FetchType.LAZY) private Author lazyAuthor;
  @ManyToOne private Author eagerAuthor;                       // the default for @ManyToOne is EAGER
  protected Book() { }
  Book(Long id, Author a, Author b) { this.id = id; lazyAuthor = a; eagerAuthor = b; }
  Author getLazyAuthor() { return lazyAuthor; }
  Author getEagerAuthor() { return eagerAuthor; }
}

public class Main {
  static boolean log;
  static void step(String s) { System.out.println(s); }

  public static void main(String[] args) {
    StatementInspector inspector = sql -> { if (log) System.out.println("    SQL " + sql); return sql; };
    try (var emf = new HibernatePersistenceConfiguration("library")
        .managedClasses(Author.class, Book.class).jdbcUrl("jdbc:h2:mem:library")
        .property("jakarta.persistence.schema-generation.database.action", "create")
        .property("hibernate.session_factory.statement_inspector", inspector)
        .createEntityManagerFactory()) {
      emf.runInTransaction(em -> {
        var jane = new Author(1L, "Jane"); var karl = new Author(2L, "Karl");
        em.persist(jane); em.persist(karl);
        em.persist(new Book(10L, jane, karl));
      });
      log = true;

      emf.runInTransaction(em -> {
        step("1. find(book): EAGER is joined, LAZY becomes a proxy");
        Book book = em.find(Book.class, 10L);
        Author a = book.getLazyAuthor();
        step("   eager loaded: " + Hibernate.isInitialized(book.getEagerAuthor()) + ", lazy loaded: " + Hibernate.isInitialized(a));
        step("   exactly Author? " + (a.getClass() == Author.class) + ", instanceof Author? " + (a instanceof Author));
        step("   id: " + a.getId() + " (no SQL needed)");
        step("   name: " + a.getName());
        step("   behind the proxy: " + Hibernate.unproxy(a).getClass().getSimpleName());
      });

      step("2. after closing the context");
      Author jane = emf.callInTransaction(em -> em.find(Author.class, 1L));
      try {
        jane.getBooks().size();
      } catch (LazyInitializationException e) {
        step("   LazyInitializationException");
      }

      step("3. the fix: fetch what this use case needs");
      Author full = emf.callInTransaction(em -> em.createQuery(
          "select a from Author a left join fetch a.books where a.id = 1", Author.class).getSingleResult());
      step("   books: " + full.getBooks().size());
    }
  }
}`, out: `1. find(book): EAGER is joined, LAZY becomes a proxy
    SQL select b1_0.id,ea1_0.id,ea1_0.name,b1_0.lazyAuthor_id from Book b1_0 left join Author ea1_0 on ea1_0.id=b1_0.eagerAuthor_id where b1_0.id=?
   eager loaded: true, lazy loaded: false
   exactly Author? false, instanceof Author? true
   id: 1 (no SQL needed)
    SQL select a1_0.id,a1_0.name from Author a1_0 where a1_0.id=?
   name: Jane
   behind the proxy: Author
2. after closing the context
    SQL select a1_0.id,a1_0.name from Author a1_0 where a1_0.id=?
   LazyInitializationException
3. the fix: fetch what this use case needs
    SQL select a1_0.id,b1_0.lazyAuthor_id,b1_0.id,b1_0.eagerAuthor_id,a1_0.name from Author a1_0 left join Book b1_0 on a1_0.id=b1_0.lazyAuthor_id where a1_0.id=1
    SQL select a1_0.id,a1_0.name from Author a1_0 where a1_0.id=?
   books: 1` }, { title: 'JAVA', name: 'MiniProxy.java', note: 'Plain Java: a lazy proxy is a subclass that loads at the first method call, as long as its session is open.', src: `import java.util.*;
import java.util.function.*;

class Country {
  protected String name;                                       // fields are NOT intercepted, methods are
  protected Country() { }
  Country(String name) { this.name = name; }
  String getName() { return name; }
}

class Session {
  boolean open = true;
  int selects = 0;
  final Map<Integer, Country> table = Map.of(91, new Country("India"), 49, new Country("Germany"));
  Country load(int id) { selects++; return table.get(id); }
  Country reference(int id) { return new CountryProxy(id, this); }
}

class CountryProxy extends Country {                           // Hibernate generates this class with Byte Buddy
  private final int id;
  private final Session session;
  private Country target;
  CountryProxy(int id, Session session) { this.id = id; this.session = session; }
  int getId() { return id; }                                   // known without loading
  boolean isInitialized() { return target != null; }
  private Country target() {
    if (target == null) {
      if (!session.open) throw new IllegalStateException("could not initialize proxy: no session");
      target = session.load(id);
    }
    return target;
  }
  @Override String getName() { return target().getName(); }
}

public class Main {
  public static void main(String[] args) {
    var session = new Session();
    var c = (CountryProxy) session.reference(91);
    System.out.println("id " + c.getId() + ", selects " + session.selects);
    System.out.println("field access: " + c.name);             // the proxy's own empty field
    System.out.println("getter: " + c.getName() + " " + c.getName() + ", selects " + session.selects);
    System.out.println("same class: " + Country.class.equals(c.getClass()) + ", instanceof: " + (c instanceof Country));
    Country late = session.reference(49);
    session.open = false;
    System.out.println("already loaded: " + c.getName());
    try { late.getName(); } catch (IllegalStateException e) { System.out.println(e.getMessage()); }
  }
}`, out: `id 91, selects 0
field access: null
getter: India India, selects 1
same class: false, instanceof: true
already loaded: India
could not initialize proxy: no session` }],
  quiz: [['What does `orphanRemoval = true` do in addition to `CascadeType.REMOVE`?', ['It deletes the parent', 'It deletes a child that is taken out of the collection', 'It sets the foreign key to null', 'It speeds up deletion'], 1, 'REMOVE alone takes effect only when the parent is deleted.'],
    ['What is the best remedy for a `LazyInitializationException`?', ['`FetchType.EAGER`', '`open-in-view=true`', 'Fetch the data in the query or return a DTO', '`enable_lazy_load_no_trans`'], 2, 'The others hide the missing fetch plan.'],
    ['Why is `a.getClass() == Author.class` false for a lazy reference?', ['The class was loaded twice', 'a is null', 'Because of the cache', 'a is an object of a generated subclass'], 3, 'Use instanceof, or Hibernate.unproxy.']],
  cheat: ['cascade = operations, fetch = loading: independent of each other.', 'ALL + orphanRemoval only for private children.', 'Never a cascade on @ManyToOne.', 'To-one is EAGER by default: always write LAZY.', 'Proxy: getters load, field access returns null.', 'LazyInitializationException → join fetch, entity graph, DTO.', 'Never replace a managed collection; clear() + addAll().', 'em.remove(child) is taken back if it is still in the parent’s list.']
}),
'n-plus-one': lesson({
  min: 25,
  learn: ['Recognise N+1 in the log and in a test', 'Fix it with join fetch, entity graphs, batch fetching or DTOs', 'Say which cure fits which situation', 'Page correctly together with collections', 'Avoid the product of two collections', 'Prevent relapses with a query counter'],
  met: ['Statements', 'Rows', 'Verdict'],
  boxes: [['app', 'Your loop', 'code', 'a.books.size()'], ['pc', 'Persistence context', 'layers', 'lazy collections'], ['net', 'Network', 'route', 'one round trip per statement'], ['db', 'Database', 'db', '20 authors, 60 books']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'STATEMENTS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why does a page with 20 rows need 21 queries?',
      p: ['`for (Author a : authors) sum += a.books.size();` is harmless Java. The first query loads the authors, and each `size()` then loads the books of one author: 1 + N statements. In the first program there are 21 for 20 authors. On your computer each one takes 0.1 ms, and nobody notices. In production there is a network with perhaps 1 to 2 ms in between, and the list has 500 entries.',
        'That is the **N+1 problem**, the most frequent performance bug with any ORM. It is treacherous because every single statement is fast; no slow-query log reports it. The REST course treats it from the API side. This lesson is about the Java side: how you find it, six ways to write the same report, and three traps in the remedies.'],
      c: ['key', '1 query for the list + 1 query per element = the time grows with the data.'], on: ['app'], bad: ['net'], f: [['app', 'db', 'bad', '21 ×']], o: { mem: { c: ['1 × authors', '20 × books where author_id = ?'], hl: [1] } }, note: 'lazy loop       21 statements, 80 entities, 60 books', m: ['21', '80', 'N+1'], hub: [['rest', 'n-plus-one']] },
    { tag: 'THEORY', n: 'Where the time goes', h: 'Not the database is slow, but the way to it',
      p: ['A statement by primary key costs the database some ten microseconds. The round trip costs more: serialise, network, wait, deserialise, create objects. Within one data centre that is 0.5 to 2 ms, between availability zones more. 501 statements × 1 ms are half a second in which the server does practically nothing, but occupies a thread and a connection from the pool.',
        'So the measure is not “how long does the query take” but **“how many round trips does this request need?”**. The third program counts them in plain Java: 10 calls for the loop, 4 with blocks of 4, 1 with a join, at the same number of books. If the connection pool is small, N+1 has a second effect: connections are held longer, and other requests wait.'],
      c: ['key', 'Count round trips, not milliseconds per query.'], bad: ['net'], on: ['db'], f: [['app', 'net', 'bad', '1 ms'], ['net', 'db', 'good', '0.05 ms']], o: { mem: { c: ['lazy: 10 calls, 20 ms', 'batch: 4 calls, 8 ms', 'join: 1 call, 2 ms'], hl: [0] } }, note: 'time ≈ number of statements × round trip', m: ['10 → 1', 'the same', 'latency'] },
    { tag: 'CONCEPT', n: 'Finding it', h: 'Statistics, logs, and a test that fails',
      p: ['Switch on the SQL log in development: `logging.level.org.hibernate.SQL=debug`. The pattern is unmistakable: the same `SELECT` with a different parameter, again and again. More reliable is counting. `hibernate.generate_statistics=true` supplies `getPrepareStatementCount()`; the first program measures with it.',
        'The best protection is a **test**: insert three authors, execute the use case, and expect at most two statements. Then insert ten and expect the same number. If it grows with the data, the test is red. Libraries such as datasource-proxy or Hypersistence’s SQLStatementCountValidator do the same in a comfortable way; in production tracing shows it as a comb of equal database spans.'],
      c: ['tip', 'Write tests with 3 and with 10 rows: the number of statements must be equal.'], on: ['app', 'pc'], o: { mem: { c: ['select … where author_id=1', 'select … where author_id=2', 'select … where author_id=3', '…'], hl: [0, 1, 2] } }, note: 'stats.clear(); useCase(); assertThat(stats.getPrepareStatementCount()).isLessThanOrEqualTo(2);', m: ['counted', '—', 'red or green'] },
    { tag: 'SOLUTION', n: 'join fetch', h: 'One query that brings everything along',
      p: ['`select a from Author a left join fetch a.books` loads authors and books with **one** statement. `fetch` is the decisive word: a plain `join` only filters, the collection stays lazy, and the N+1 remains. `left` is necessary for authors without books to appear. The result has 60 rows, but Hibernate returns 20 authors: since version 6 duplicates are removed automatically, `distinct` is no longer necessary.',
        'The price is repetition: the author’s columns are transferred with each book. With 3 books per author that is irrelevant, with 5,000 long texts it is not. Do not put a condition on the fetched collection (`where b.year > 2020`): then `a.books` contains only part of the books, although the object claims to be complete, and that part would be managed.'],
      c: ['key', 'join = filter. join fetch = filter and load.'], on: ['app', 'db'], f: [['app', 'db', 'good', '1 ×']], o: { mem: { c: ['1 statement', '60 rows', '20 authors, 60 books'], hl: [0] } }, note: 'select a from Author a left join fetch a.books', m: ['1', '60', 'good for one collection'] },
    { tag: 'SOLUTION', n: 'Entity graphs', h: 'The fetch plan separate from the query',
      p: ['A graph describes **what** is loaded, while the query describes **which** objects. In Spring Data you write `@EntityGraph(attributePaths = {"books", "publisher"})` above a repository method, even above a derived one such as `findByCity`. The effect is the same as with `join fetch`: one statement in the measurement.',
        'The hint has two variants. `jakarta.persistence.fetchgraph`: only what is in the graph is loaded, everything else is lazy (at Hibernate also relationships marked `EAGER`). `jakarta.persistence.loadgraph`: the graph in addition to the defaults of the mapping. Spring Data uses `FETCH` as the default. A graph is practical if the same query is needed with different depth.'],
      c: ['tip', '@EntityGraph(attributePaths = "books") is a join fetch without writing JPQL.'], on: ['app', 'pc', 'db'], o: { mem: { c: ['query: which authors', 'graph: with books'], hl: [1] } }, note: '@EntityGraph(attributePaths = "books") List<Author> findByCity(String city);', m: ['1', '60', 'like join fetch'] },
    { tag: 'SOLUTION', n: 'Batch fetching', h: 'Lazy, but in packets',
      p: ['With `@BatchSize(size = 10)` Hibernate loads, at the first access to a lazy collection, those of up to nine other authors in the context as well: `where author_id in (?, ?, …)`. From 21 statements 3 remain: one for the authors, two for 20 collections. Globally this is switched on with `hibernate.default_batch_fetch_size=50`, without any change in the code.',
        'That is not the minimum, but the best **safety net**: every forgotten fetch costs N/50 instead of N. There is no repetition of columns, paging works without problems, and several collections can be loaded one after the other. `@Fetch(FetchMode.SUBSELECT)` is related: it loads the collections of **all** authors of the last query with a subquery, always two statements in total.'],
      c: ['key', 'hibernate.default_batch_fetch_size = 50 belongs in every project.'], on: ['pc', 'db'], f: [['pc', 'db', 'good', 'in (?, ?, … 10)']], o: { mem: { c: ['authors', 'books of 1–10', 'books of 11–20'], hl: [1, 2] } }, note: 'spring.jpa.properties.hibernate.default_batch_fetch_size=50', m: ['3', '80', 'safety net'] },
    { tag: 'SOLUTION', n: 'DTO projection', h: 'Do not load what you only count',
      p: ['The report needs the name and the number of books. 80 entities for that are waste: memory, snapshots, dirty checking. `select new Row(a.name, count(b)) from Author a left join a.books b group by a.id, a.name` lets the database count. The measurement shows 1 statement and **0 entities**. Since Hibernate 6 `new` may even be omitted if the result type is a record.',
        'For lists, tables and exports this is usually the best answer; the N+1 cannot arise, because there is no lazy collection. Entities are worthwhile where something is to be **changed**. In Spring Data an interface with getters or a record as the return type is enough. You lose nothing: the use case “edit the author” loads the entity separately anyway.'],
      c: ['key', 'Reading: projection. Changing: entity.'], on: ['app', 'db'], dim: ['pc'], f: [['app', 'db', 'good', '1 ×, 20 rows']], o: { mem: { c: ['Row[author 1, 3]', 'Row[author 2, 3]', '…'], hl: [0] } }, note: 'DTO              1 statements,  0 entities, 60 books', m: ['1', '20', 'best for lists'] },
    { tag: 'CONCEPT', n: 'EAGER is no cure', h: 'With JPQL it makes the problem worse',
      p: ['Intuition says: then load it immediately. The second program tries it: `Shop.city` is `EAGER` by default, and `select s from Shop s` causes 5 statements for 4 shops. JPQL is translated literally; only then does Hibernate notice that the cities are missing and fetches each one separately. The N+1 thus occurs even if you **never** access the city.',
        '`EAGER` only helps with `em.find`, where Hibernate itself builds the join. Lists come from queries, though. So the first step of a cleanup is: set all `@ManyToOne` and `@OneToOne` to `LAZY`. Afterwards some places will show a `LazyInitializationException`, and these are exactly the places that need a fetch plan.'],
      c: ['warn', 'EAGER + JPQL = N+1 without a loop.'], bad: ['pc', 'net'], f: [['pc', 'db', 'bad', '4 × city']], o: { mem: { c: ['select shops', 'city 1', 'city 2', 'city 3', 'city 4'], hl: [1, 2, 3, 4] } }, note: '1. EAGER + JPQL: 5 statements for 4 shops in 4 cities', m: ['5', '8', 'worse'] },
    { tag: 'PROBLEM', n: 'Paging', h: 'join fetch plus limit: two shops or two rows?',
      p: ['A page with 2 shops, each with 5 offers. If `LIMIT 2` were attached to the join, you would get two **rows**: one shop with two offers. In Hibernate 5 and 6, therefore, the limit was left out of the SQL: **all** rows were loaded, and the page was cut out in memory, with the warning `HHH90003004: firstResult/maxResults specified with collection fetch; applying in memory`. With a million rows that ends in an `OutOfMemoryError`.',
        'Hibernate 7.4, which runs here, solves it: the log shows a subquery that limits the shops first and only then joins the offers. The cure that works in **every** version consists of two queries: first the ids of the page, then the objects with `join fetch … where s.id in :ids`. Setting `hibernate.query.fail_on_pagination_over_collection_fetch=true` turns the warning into an error.'],
      c: ['warn', 'Know your version: up to Hibernate 6, paging with a collection fetch loads everything.'], bad: ['net'], on: ['db'], f: [['app', 'db', 'good', 'ids, then objects']], o: { mem: { c: ['1. select s.id … limit 2', '2. … join fetch … where s.id in (1, 2)'], hl: [0] } }, note: 'HHH90003004: … applying in memory   // Hibernate 5 and 6', m: ['2', '2 + 10', 'safe everywhere'],
      table: [['Way', 'Hibernate 5 / 6', '7.4 here'], ['join fetch a collection + maxResults', 'loads everything, cuts in memory', 'subquery with limit'], ['ids first, then join fetch', 'works', 'works'], ['page + batch fetching', 'works', 'works'], ['join fetch a to-one + maxResults', 'works', 'works']] },
    { tag: 'PROBLEM', n: 'Two collections', h: '5 offers × 5 reviews = 25 rows per shop',
      p: ['If you fetch offers and reviews in the same query, the join combines every offer with every review. The second program counts: 100 rows for 20 offers and 20 reviews. With 50 × 50 there are 2,500 per shop. For two `List`s Hibernate refuses it with a `MultipleBagFetchException`, since it cannot recognise the duplicates.',
        'A popular tip on the internet is: “change `List` to `Set`”. Then the exception is gone, but the **product** remains, and the database transfers it. Correct are two queries: first the shops with the offers, then the same shops with the reviews. Both within one transaction; the persistence context assembles the objects. Or batch fetching for the second collection.'],
      c: ['warn', 'At most one to-many relationship per query. Set instead of List only hides the product.'], bad: ['db', 'net'], f: [['db', 'net', 'bad', '100 rows']], o: { mem: { c: ['offers 5', '×', 'reviews 5', '= 25 rows per shop'], hl: [3] } }, note: 'MultipleBagFetchException', m: ['1', '100 instead of 40', 'split it'] },
    { tag: 'TRADE-OFF', n: 'Which cure?', h: 'A decision in four questions',
      p: ['Will something be changed? If not: projection. Is it a to-one relationship? Then `join fetch`, as many as you like, since the number of rows does not grow. Is it **one** collection and no paging? `join fetch` too. Are there several collections, or pages? Batch fetching or a second query.',
        'Two queries are not a failure. The variant “two queries” in the first program collects the authors and loads all books with `where b.author in :as`; it needs no annotation and is the pattern on which GraphQL DataLoaders are based as well. The important thing is that the number of statements is **constant**. Whether 1, 2 or 3 is a matter of taste; 21 is not.'],
      c: ['key', 'The goal is a constant number of statements and not necessarily a single one.'], on: ['app', 'pc', 'db'], o: { mem: { c: ['read only → DTO', 'to-one → join fetch', 'one collection → join fetch', 'several, pages → batch'], hl: [0] } }, note: 'select b from Book b where b.author in :authors', m: ['constant', '—', 'decided'],
      table: [['Cure', 'Statements', 'Suitable for', 'Watch out for'], ['join fetch', '1', 'to-one, one collection', 'paging, two collections'], ['entity graph', '1', 'repository methods', 'the same'], ['batch size', '1 + N/size', 'default for everything', 'not visible in the code'], ['subselect', '2', 'whole lists', 'paging loads too much'], ['two queries', '2', 'full control', 'a little code'], ['DTO', '1', 'reading', 'not for changing']] },
    { tag: 'CASE', n: 'A real case', h: 'Order overview: 12 seconds, then 40 milliseconds',
      p: ['An overview shows 100 orders with customer, number of lines and total. The entity `Order` has an eager customer, the customer an eager address, and the total is calculated in Java from the lines. Statements: 1 + 100 customers + 100 addresses + 100 lines = 301; for the lines another 1,500 products come along, since `Line.product` is eager as well. Each is fast; together it takes seconds.',
        'Step 1: a test that counts. Step 2: everything lazy; now there are 1 + 100 + 100. Step 3: `join fetch o.customer`, `default_batch_fetch_size=50`: 1 + 2. Step 4, because the page only displays: a projection with `count(l)` and `sum(l.quantity * l.price)`, one statement with 100 short rows. The numbers of this case are an illustrative calculation, but the order of the steps is what counts: measure, lazy, fetch, project.'],
      c: ['tip', 'Measure → everything lazy → fetch per use case → projection for lists.'], on: ['app', 'db'], o: { mem: { c: ['1801', '→ 201', '→ 3', '→ 1'], hl: [3] } }, note: 'select new OrderRow(o.id, c.name, count(l), sum(l.quantity * l.price)) from Order o join o.customer c left join o.lines l group by o.id, c.name', m: ['1801 → 1', '100', 'solved'] },
    { tag: 'INTERVIEW', n: 'In the interview', h: '“What is the N+1 problem, and how do you solve it?”',
      p: ['This is probably the most frequently asked JPA question. A complete answer: “One query loads N parents, and accessing a lazy relationship sends one more query per parent. The database is fast, but the round trips add up. I find it with the SQL log or a statement counter in the test. I solve it with `join fetch` or an entity graph, for several collections with batch fetching, and for pure display with a projection.”',
        'Then come the traps, and here you can stand out: `EAGER` does not solve it. `join fetch` with paging was calculated in memory up to Hibernate 6. Two collections multiply. And a counter-question that shows experience: “Is N+1 always bad?” With 3 elements or everything in the second-level cache it is not; there a round trip is not even necessary.'],
      c: ['tip', 'Definition, detection, three cures, two traps. That is a complete answer.'], on: ['app'], o: { mem: { c: ['definition', 'detection', 'cures', 'traps'], hl: [] } }, note: '1 + N → 1, 2 or 1 + N/50', m: ['1 + N', '—', '—'] },
    { tag: 'RECAP', n: 'Rules', h: 'N+1 in one table',
      p: ['The number of statements must not depend on the number of rows. Everything in this lesson follows from this sentence: the counter in the test checks it, `join fetch`, graphs, batches and projections establish it, and `EAGER`, paging in memory and products of collections are ways to believe that one has established it.',
        'Many cures were queries. The next lesson looks at them systematically: JPQL and HQL, the Criteria API for dynamic searches, native SQL when nothing else helps, projections and pagination. There you will also see why a bulk update does not change the objects in memory.'],
      c: ['key', 'Constant number of statements, checked by a test.'], on: ['app', 'pc', 'net', 'db'], o: { mem: { c: ['count', 'lazy', 'fetch', 'project'], hl: [] } }, note: 'next: JPQL, Criteria and native queries', m: ['constant', '—', '—'],
      table: [['Situation', 'Rule'], ['Every project', 'to-one LAZY, default_batch_fetch_size = 50'], ['List for display', 'projection'], ['Parent with one collection', 'left join fetch'], ['Page with collections', 'ids first, or batch fetching'], ['Two collections', 'two queries'], ['Protection', 'statement counter in the test']] },
  ],
  code: { title: 'JAVA', name: 'CountTheQueries.java', lib: 'Hibernate 7.4 (JPA 3.2, H2 database)', note: 'The same report over 20 authors with 3 books each, six ways. Hibernate’s statistics count the SQL statements.', src: `import jakarta.persistence.*;
import java.util.*;
import java.util.function.Function;
import org.hibernate.SessionFactory;
import org.hibernate.annotations.BatchSize;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Author {
  @Id Long id;
  String name;
  @OneToMany(mappedBy = "author")
  Set<Book> books = new HashSet<>();
  @OneToMany(mappedBy = "author")
  @BatchSize(size = 10)
  Set<Book> batched = new HashSet<>();
  protected Author() { }
  Author(Long id) { this.id = id; name = "author " + id; }
}

@Entity
class Book {
  @Id Long id;
  @ManyToOne(fetch = FetchType.LAZY) Author author;
  protected Book() { }
  Book(Long id, Author a) { this.id = id; author = a; }
}

record Row(String name, long books) { }

public class Main {
  public static void main(String[] args) {
    try (var emf = new HibernatePersistenceConfiguration("library")
        .managedClasses(Author.class, Book.class).jdbcUrl("jdbc:h2:mem:library")
        .property("jakarta.persistence.schema-generation.database.action", "create")
        .property("hibernate.generate_statistics", true)
        .createEntityManagerFactory()) {
      emf.runInTransaction(em -> {
        for (long a = 1; a <= 20; a++) {
          var author = new Author(a);
          em.persist(author);
          for (long b = 1; b <= 3; b++) em.persist(new Book(a * 10 + b, author));
        }
      });

      measure(emf, "lazy loop", em -> sum(em.createQuery("select a from Author a", Author.class).getResultList()));
      measure(emf, "join fetch", em -> sum(em.createQuery("select a from Author a left join fetch a.books", Author.class).getResultList()));
      measure(emf, "entity graph", em -> {
        EntityGraph<Author> g = em.createEntityGraph(Author.class);
        g.addAttributeNodes("books");
        return sum(em.createQuery("select a from Author a", Author.class).setHint("jakarta.persistence.fetchgraph", g).getResultList());
      });
      measure(emf, "@BatchSize(10)", em -> em.createQuery("select a from Author a", Author.class).getResultList()
          .stream().mapToInt(a -> a.batched.size()).sum());
      measure(emf, "two queries", em -> {                      // no annotation needed: collect the ids yourself
        var authors = em.createQuery("select a from Author a", Author.class).getResultList();
        return em.createQuery("select b from Book b where b.author in :as", Book.class).setParameter("as", authors).getResultList().size();
      });
      measure(emf, "DTO", em -> em.createQuery(
          "select new Row(a.name, count(b)) from Author a left join a.books b group by a.id, a.name", Row.class)
          .getResultList().stream().mapToInt(r -> (int) r.books()).sum());
    }
  }

  static int sum(List<Author> authors) { return authors.stream().mapToInt(a -> a.books.size()).sum(); }

  static void measure(EntityManagerFactory emf, String name, Function<EntityManager, Integer> report) {
    var stats = emf.unwrap(SessionFactory.class).getStatistics();
    stats.clear();
    int books = emf.callInTransaction(report::apply);
    System.out.printf("%-15s %2d statements, %2d entities, %d books%n", name, stats.getPrepareStatementCount(), stats.getEntityLoadCount(), books);
  }
}`, out: `lazy loop       21 statements, 80 entities, 60 books
join fetch       1 statements, 80 entities, 60 books
entity graph     1 statements, 80 entities, 60 books
@BatchSize(10)   3 statements, 80 entities, 60 books
two queries      2 statements, 80 entities, 60 books
DTO              1 statements,  0 entities, 60 books` },
  codes: [{ title: 'JAVA', name: 'FetchTraps.java', lib: 'Hibernate 7.4 (JPA 3.2, H2 database)', note: 'Three traps of the cures: EAGER with JPQL, paging with a collection fetch, and two bags.', src: `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.SessionFactory;
import org.hibernate.jpa.HibernatePersistenceConfiguration;
import org.hibernate.resource.jdbc.spi.StatementInspector;

@Entity
class Shop {
  @Id Long id;
  @ManyToOne City city;                                        // EAGER by default
  @OneToMany(mappedBy = "shop") List<Offer> offers = new ArrayList<>();
  @OneToMany(mappedBy = "shop") List<Review> reviews = new ArrayList<>();
  protected Shop() { }
  Shop(Long id, City c) { this.id = id; city = c; }
}
@Entity
class City { @Id Long id; protected City() { } City(Long id) { this.id = id; } }
@Entity
class Offer { @Id @GeneratedValue Long id; @ManyToOne(fetch = FetchType.LAZY) Shop shop; protected Offer() { } Offer(Shop s) { shop = s; } }
@Entity
class Review { @Id @GeneratedValue Long id; @ManyToOne(fetch = FetchType.LAZY) Shop shop; protected Review() { } Review(Shop s) { shop = s; } }

public class Main {
  static boolean log;
  static void step(String s) { System.out.println(s); }

  public static void main(String[] args) {
    StatementInspector inspector = sql -> { if (log) System.out.println("    SQL " + sql); return sql; };
    try (var emf = new HibernatePersistenceConfiguration("mall")
        .managedClasses(Shop.class, City.class, Offer.class, Review.class).jdbcUrl("jdbc:h2:mem:mall")
        .property("jakarta.persistence.schema-generation.database.action", "create")
        .property("hibernate.generate_statistics", true)
        .property("hibernate.session_factory.statement_inspector", inspector)
        .createEntityManagerFactory()) {
      emf.runInTransaction(em -> {
        for (long i = 1; i <= 4; i++) {
          var c = new City(i); em.persist(c);
          var s = new Shop(i, c); em.persist(s);
          for (int k = 0; k < 5; k++) { em.persist(new Offer(s)); em.persist(new Review(s)); }
        }
      });
      var stats = emf.unwrap(SessionFactory.class).getStatistics();

      stats.clear();
      emf.runInTransaction(em -> em.createQuery("select s from Shop s", Shop.class).getResultList());
      step("1. EAGER + JPQL: " + stats.getPrepareStatementCount() + " statements for 4 shops in 4 cities");

      log = true;
      step("2. a page of 2 shops with join fetch");
      emf.runInTransaction(em -> {
        var page = em.createQuery("select s from Shop s join fetch s.city join fetch s.offers order by s.id", Shop.class).setMaxResults(2).getResultList();
        step("   shops: " + page.size());
      });
      step("   the cure: first the ids, then the objects");
      emf.runInTransaction(em -> {
        List<Long> ids = em.createQuery("select s.id from Shop s order by s.id", Long.class).setMaxResults(2).getResultList();
        var page = em.createQuery("select s from Shop s join fetch s.city join fetch s.offers where s.id in :ids order by s.id", Shop.class)
            .setParameter("ids", ids).getResultList();
        step("   shops: " + page.size());
      });
      log = false;

      step("3. two bags at once");
      try {
        emf.runInTransaction(em -> em.createQuery("select s from Shop s join fetch s.offers join fetch s.reviews", Shop.class).getResultList());
      } catch (RuntimeException e) {
        step("   " + (e.getCause() == null ? e : e.getCause()).getClass().getSimpleName());
      }
      emf.runInTransaction(em -> {
        long rows = em.createQuery("select count(*) from Shop s join s.offers o join s.reviews r", Long.class).getSingleResult();
        step("   as Sets it would work, but the join returns " + rows + " rows for 20 offers and 20 reviews");
      });
    }
  }
}`, out: `1. EAGER + JPQL: 5 statements for 4 shops in 4 cities
2. a page of 2 shops with join fetch
    SQL select s1_0.id,s1_0.c1_0_id,o1_0.shop_id,o1_0.id from (select s1_0.id,s1_0.city_id,c1_0.id from Shop s1_0 join City c1_0 on c1_0.id=s1_0.city_id where exists(select 1 from Offer o1_0 where s1_0.id=o1_0.shop_id) order by s1_0.id offset ? rows fetch first ? rows only) s1_0(id,city_id,c1_0_id) join Offer o1_0 on s1_0.id=o1_0.shop_id order by s1_0.id
   shops: 2
   the cure: first the ids, then the objects
    SQL select s1_0.id from Shop s1_0 order by s1_0.id fetch first ? rows only
    SQL select s1_0.id,c1_0.id,o1_0.shop_id,o1_0.id from Shop s1_0 join City c1_0 on c1_0.id=s1_0.city_id join Offer o1_0 on s1_0.id=o1_0.shop_id where s1_0.id in (?,?) order by s1_0.id
   shops: 2
3. two bags at once
   MultipleBagFetchException
   as Sets it would work, but the join returns 100 rows for 20 offers and 20 reviews` }, { title: 'JAVA', name: 'RoundTrips.java', note: 'Plain Java: a database that counts calls. Change N and the batch size.', src: `import java.util.*;

class Db {
  int calls, rows;
  final Map<Integer, List<String>> books = new TreeMap<>();
  Db(int authors) { for (int a = 1; a <= authors; a++) books.put(a, List.of("b" + a + "x", "b" + a + "y")); }
  List<Integer> authors() { calls++; rows += books.size(); return new ArrayList<>(books.keySet()); }
  List<String> booksOf(int author) { calls++; rows += books.get(author).size(); return books.get(author); }
  Map<Integer, List<String>> booksOf(Collection<Integer> authors) {        // where author_id in (?, ?, …)
    calls++;
    var out = new TreeMap<Integer, List<String>>();
    for (int a : authors) { out.put(a, books.get(a)); rows += books.get(a).size(); }
    return out;
  }
  Map<Integer, List<String>> join() { calls++; books.values().forEach(b -> rows += b.size()); return books; }
}

public class Main {
  static final int N = 9, BATCH = 4;
  static void report(String name, Db db, int books) {
    System.out.printf("%-8s calls %2d  rows %2d  books %d  at 2 ms per call: %d ms%n", name, db.calls, db.rows, books, db.calls * 2);
  }
  public static void main(String[] args) {
    var db = new Db(N);
    int n = 0;
    for (int a : db.authors()) n += db.booksOf(a).size();
    report("lazy", db, n);

    db = new Db(N); n = 0;
    List<Integer> ids = db.authors();
    for (int i = 0; i < ids.size(); i += BATCH)
      for (var b : db.booksOf(ids.subList(i, Math.min(i + BATCH, ids.size()))).values()) n += b.size();
    report("batch", db, n);

    db = new Db(N); n = 0;
    for (var b : db.join().values()) n += b.size();
    report("join", db, n);
  }
}`, out: `lazy     calls 10  rows 27  books 18  at 2 ms per call: 20 ms
batch    calls  4  rows 27  books 18  at 2 ms per call: 8 ms
join     calls  1  rows 18  books 18  at 2 ms per call: 2 ms` }],
  quiz: [['100 orders are loaded, then `order.customer.getName()` is called for each. LAZY, all customers different. How many statements?', ['1', '2', '101', '200'], 2, 'One for the orders and one per customer proxy.'],
    ['Which statement about `EAGER` is right?', ['It solves N+1', 'With JPQL it loads each relationship afterwards with a separate statement', 'It is the default for collections', 'It works like join fetch everywhere'], 1, 'Only em.find builds a join from EAGER.'],
    ['Two collections of a parent are to be loaded. What is best?', ['Two `join fetch` with `Set`', 'EAGER for both', 'A `MultipleBagFetchException` cannot be avoided', 'Two queries or batch fetching'], 3, 'A single query would multiply both collections.']],
  cheat: ['N+1: one query for the list, one per element.', 'Cost = round trips × latency.', 'Detect: SQL log, Statistics.getPrepareStatementCount(), test.', 'join fetch / @EntityGraph: to-one and one collection.', 'default_batch_fetch_size = 50 as a safety net.', 'DTO projection for everything that is only displayed.', 'Two collections: two queries, not Set.', 'Paging + collection fetch: ids first (in memory up to Hibernate 6).']
}),
'querying': lesson({
  min: 25,
  learn: ['Write JPQL with joins, grouping and projections', 'Page with offset and with a keyset', 'Build dynamic queries with the Criteria API', 'Know what HQL can do beyond JPQL', 'Use native SQL safely', 'Handle bulk updates and the persistence context'],
  met: ['Tool', 'Result', 'Checked when'],
  boxes: [['q', 'Query', 'search', 'JPQL, Criteria, SQL'], ['hib', 'Hibernate', 'gear', 'parses, translates'], ['db', 'Database', 'db', 'executes SQL'], ['res', 'Result', 'doc', 'entities or records']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'QUERY', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Four languages for one SELECT',
      p: ['`em.find` can only load by key. For everything else you need a query, and JPA offers several ways: **JPQL**, a language similar to SQL that speaks of entities instead of tables; **HQL**, the extended version by Hibernate; the **Criteria API**, which assembles queries from Java objects; and **native SQL**. On top of that Spring Data generates queries from method names.',
        'They are not competitors but tools for different tasks. A fixed query is best written as text, a search form with ten optional filters needs a builder, and a recursive evaluation with JSON functions is SQL. This lesson shows each with its output, plus two topics which concern all of them: paging, and the relationship to the persistence context.'],
      c: ['key', 'Fixed: JPQL. Dynamic: Criteria. Special: native SQL.'], on: ['q', 'hib', 'db'], f: [['q', 'hib', 'good', 'JPQL'], ['hib', 'db', 'good', 'SQL']], o: { mem: { c: ['JPQL', 'HQL', 'Criteria', 'native SQL', 'method names'], hl: [] } }, note: 'select e from Emp e where e.dept.name = :d', m: ['?', '?', '?'], hub: [['sql', 'spring-data-jpa']] },
    { tag: 'CONCEPT', n: 'JPQL', h: 'Classes and fields instead of tables and columns',
      p: ['In JPQL `Emp` is the name of the **entity** and `e.salary` that of the field; names of classes and fields are case-sensitive. The result of `select e` is a list of managed entities. The most elegant part is the path expression: `e.dept.name = :d` navigates over the relationship, and Hibernate makes a `join` out of it, as the log shows.',
        'Careful, this implicit join is an **inner** join: employees without a department disappear, even with `order by e.dept.name`. If you want to keep them, write `left join e.dept d` explicitly. `e.dept.id` needs no join, since the foreign key is in the table itself; see the bulk update in the program: `where e1_0.dept_id=2`.'],
      c: ['warn', 'e.dept.name is an inner join. For optional relationships write left join.'], on: ['q', 'hib'], o: { mem: { c: ['e.dept.name', '→ join Dept d on d.id = e.dept_id', '→ d.name = ?'], hl: [1] } }, note: 'select … from Emp e1_0 join Dept d1_0 on d1_0.id=e1_0.dept_id where d1_0.name=?', m: ['JPQL', 'List<Emp>', 'at first use or at start-up'] },
    { tag: 'PROBLEM', n: 'Parameters', h: 'Concatenation is an injection here as well',
      p: ['`"… where i.name = \'" + input + "\'"` is just as dangerous in JPQL as in SQL. The second program enters `x\' or \'1\'=\'1` and gets all 5 rows; with a parameter `:n` it gets 0. The danger is somewhat smaller, as JPQL allows only one statement and knows only mapped entities, but reading foreign data is bad enough.',
        'Parameters also improve performance: Hibernate caches the translated query (**query plan cache**) by its text, and the database its execution plan. A text with a changing number fills both with thousands of entries. For `in :ids` the text depends on the length of the list; `hibernate.query.in_clause_parameter_padding=true` rounds it up to powers of two.'],
      c: ['warn', 'Values always as :parameters. Column names cannot be parameters: allow-list.'], bad: ['q'], on: ['db'], f: [['q', 'db', 'bad', '\'1\'=\'1\'']], o: { mem: { c: ['concatenated: 5 rows', 'parameter: 0 rows'], hl: [0] } }, note: '.setParameter("n", evil)', m: ['JPQL', '5 or 0', '—'] },
    { tag: 'CONCEPT', n: 'Projections', h: 'Records as results',
      p: ['If you need three columns, do not load an entity with thirty. `select new DeptStats(d.name, count(e), avg(e.salary)) …` fills a record. Aggregates return defined types: `count` is a `Long`, `avg` a `Double`, `sum` over an `int` a `Long`. With Hibernate 6 and later the constructor expression is optional if the result class is a record with a suitable constructor.',
        'The query in the program contains the subtle points of SQL: `left join`, so that the department without employees appears, `count(e)` instead of `count(*)`, so that it gets 0, and `coalesce`, since the average over nothing is `NULL`. Results of projections are **not managed**: there is no dirty checking for them, and changes go nowhere. For display that is precisely the advantage.'],
      c: ['key', 'A projection loads only the columns needed and creates no managed objects.'], on: ['db', 'res'], f: [['db', 'res', 'good', '3 columns']], o: { mem: { c: ['DeptStats[HR, 2, 67.5]', 'DeptStats[Ops, 0, 0.0]'], hl: [1] } }, note: 'em.createQuery("select new DeptStats(…) …", DeptStats.class)', m: ['JPQL', 'record', '—'],
      table: [['Result type', 'When'], ['Entity', 'something will be changed'], ['Record (constructor expression)', 'lists, reports, API responses'], ['Object[] / Tuple', 'one-off, generic code'], ['Interface projection', 'Spring Data']] },
    { tag: 'CONCEPT', n: 'One result', h: 'getSingleResult and its two exceptions',
      p: ['`getSingleResult()` throws a `NoResultException` if there is nothing, and a `NonUniqueResultException` if there are two rows. The first is a nuisance, since “not found” is often a normal case. Since JPA 3.2 there is therefore `getSingleResultOrNull()`; Hibernate additionally has `uniqueResultOptional()`, and Spring Data returns an `Optional`.',
        'Do not confuse this with `setMaxResults(1).getResultList()`, which silently ignores further rows. If two rows for one e-mail address are an error, you want to notice it. If you search for the newest order, `order by` with `setMaxResults(1)` is exactly right. The type of query expresses your expectation.'],
      c: ['tip', 'JPA 3.2: getSingleResultOrNull() saves the try/catch.'], on: ['res'], v: 'JPA 3.2', o: { mem: { c: ['0 rows → NoResultException', '1 row → object', '2 rows → NonUniqueResultException'], hl: [0, 2] } }, note: 'Emp e = query.getSingleResultOrNull();', m: ['JPQL', '0, 1 or many', 'at run time'] },
    { tag: 'CONCEPT', n: 'Offset paging', h: 'Page 2 is cheap, page 5,000 is not',
      p: ['`setFirstResult(2).setMaxResults(2)` becomes `offset ? rows fetch first ? rows only`, or `limit … offset …`, depending on the database. Two rules. First, the order must be **unique**: with `order by salary` alone, employees with the same salary may appear on two pages or none. So append the id, as the named query in the program does.',
        'Second, `offset 100000` means: the database produces 100,000 rows and throws them away. Moreover the pages shift if someone inserts a row while you are leafing through. For an admin table with ten pages neither matters. For endless lists, exports and public interfaces it does. The total number for “page 3 of 812” costs a second query, which is often the more expensive one.'],
      c: ['key', 'Always sort by something unique at the end: order by salary desc, id.'], on: ['q', 'db'], o: { mem: { c: ['Ana 90', 'Cleo 80', '| Eva 75', '| Ben 70', 'Dan 60'], hl: [2, 3] } }, note: 'setFirstResult(page * size).setMaxResults(size)', m: ['JPQL', '1 page', '—'], hub: [['rest', 'pagination']] },
    { tag: 'SOLUTION', n: 'Keyset paging', h: 'Go on from the last row instead of counting',
      p: ['Instead of a page number you remember the **last row**: salary 75, id 5. The next page is `where e.salary < 75 or (e.salary = 75 and e.id > 5)`. With an index on `(salary, id)` the database jumps directly to the place; page 5,000 is as fast as page 1, and newly inserted rows do not shift anything.',
        'The price: no jumping to page 17, only forward and backward, and the condition must fit the sorting exactly, including directions. Hibernate has `getKeyedResultList` for this, and Spring Data offers `ScrollPosition.keyset()` with the return type `Window`. For interfaces the last key is packed into an opaque **cursor**.'],
      c: ['key', 'Offset counts rows, keyset searches a value. Only the second uses the index.'], on: ['q', 'db'], f: [['q', 'db', 'good', 'after (75, 5)']], o: { mem: { c: ['… Eva 75 #5', '→ Ben 70', '→ Dan 60'], hl: [1, 2] } }, note: 'where (e.salary < :s or e.salary = :s and e.id > :id) order by e.salary desc, e.id', m: ['JPQL', 'next page', '—'],
      table: [['', 'Offset', 'Keyset'], ['Page 5,000', 'slow', 'as fast as page 1'], ['New rows meanwhile', 'duplicates, gaps', 'stable'], ['Jump to page n', 'yes', 'no'], ['Needs', 'unique order', 'unique order + index']] },
    { tag: 'CONCEPT', n: 'Criteria API', h: 'A query out of building blocks',
      p: ['A search form has optional filters. With text you would have to concatenate `and` and spaces. With the Criteria API you collect `Predicate` objects in a list and pass them all to `where`. The second program shows it: once two conditions, once none, the same method. The sorting comes from outside, so it is checked against an **allow-list**; `cents; drop table item` simply leads to the default.',
        'The price is readability: `cb.le(item.get("cents"), max)` is longer than `i.cents <= :max`, and the field name is a text. The **static metamodel** helps, `Item_.cents`, generated by an annotation processor, so that a renamed field is reported by the compiler. Spring Data packs Criteria into `Specification`s; QueryDSL and jOOQ are alternatives with nicer syntax.'],
      c: ['tip', 'Criteria for optional filters, JPQL for everything fixed.'], on: ['q', 'hib'], o: { mem: { c: ['category = ?', 'cents <= ?', 'order by cents'], hl: [0, 1] } }, note: 'if (f.maxCents() != null) where.add(cb.le(item.get("cents"), f.maxCents()));', m: ['Criteria', 'List<Item>', 'metamodel: compiler'] },
    { tag: 'CONCEPT', n: 'HQL', h: 'More than the standard, still portable',
      p: ['HQL is a superset of JPQL. Since Hibernate 6 it can do a great deal for which native SQL used to be necessary: subqueries in `from`, window functions, `with` (CTEs, also recursive), `limit` and `offset` in the text, `union`, `lateral`, functions for dates and JSON. The program finds the most expensive article per category with `rank() over (partition by …)`.',
        'The dialect translates this for each database, so the query stays portable between H2, PostgreSQL and Oracle, provided they know the feature. The disadvantage is the tie to Hibernate; in practice that is acceptable, since hardly anyone changes the provider. Old HQL queries must be checked when moving from 5 to 6 or 7, because the new parser is stricter with types.'],
      c: ['key', 'Before writing native SQL: check whether HQL can already do it.'], on: ['q', 'hib', 'db'], v: 'Hibernate 6', o: { mem: { c: ['rank() over', 'with …', 'limit', 'union', 'insert … select'], hl: [0] } }, note: 'rank() over (partition by i.category order by i.cents desc)', m: ['HQL', 'List<Ranked>', '—'] },
    { tag: 'CONCEPT', n: 'Native SQL', h: 'The way out, with a few rules',
      p: ['For hints, full-text search, `jsonb` operators or a query tuned by a DBA there is `createNativeQuery`. If you specify an entity class, you get **managed** entities; the program shows `managed: true`. For that all mapped columns must be in the result. For records there is `@SqlResultSetMapping`, or Hibernate’s tuple transformer; often `JdbcClient` is simpler.',
        'Three rules. Parameters here too, never concatenation. Hibernate does not understand the SQL, so before the query it flushes everything to be on the safe side, and after a native `UPDATE` it does not know what has changed: the second-level cache is then emptied completely, unless you name the tables. And no portability: with an H2 test and PostgreSQL in production you test another language; Testcontainers are the solution.'],
      c: ['warn', 'Native = correct for one database only. Test against the same one.'], on: ['q', 'db'], dim: ['hib'], f: [['q', 'db', 'good', 'unchanged']], o: { mem: { c: ['select * from Item where cents < ?', '→ managed entities'], hl: [1] } }, note: 'em.createNativeQuery("select * from Item where cents < ?1", Item.class)', m: ['SQL', 'entities or Object[]', 'only by the database'] },
    { tag: 'PROBLEM', n: 'Bulk updates', h: 'The table says 70, the object says 60',
      p: ['`update Emp e set e.salary = e.salary + 10 where …` changes two rows with one statement. The alternative, load and set each, needs a `SELECT` and N `UPDATE`s. So bulk is right for mass changes. But it goes **past the persistence context**: Dan was loaded with 60 and still has 60 in memory, although the table says 70.',
        'If you continue to work with it and set another field, the `UPDATE` writes **all** columns, including the old salary, and the raise is gone. So: carry out bulk statements at the beginning of the transaction, or then `clear()`, in Spring Data `@Modifying(clearAutomatically = true, flushAutomatically = true)`. Cascades, `@PreUpdate` and `@Version` are ignored too; for the version there is `update versioned`.'],
      c: ['warn', 'After a bulk update the loaded objects are out of date: clear() or refresh().'], bad: ['res'], on: ['db'], f: [['q', 'db', 'good', '2 rows']], o: { mem: { c: ['table: Dan 70', 'object: Dan 60'], hl: [1] } }, note: '2 rows, object says 60 … after refresh 70', m: ['JPQL update', 'number of rows', '—'] },
    { tag: 'TRADE-OFF', n: 'When is it checked?', h: 'Errors at start-up are cheap, errors at night are not',
      p: ['A JPQL text in `createQuery` is parsed only when it is executed: a typing error `e.salry` then gives an `IllegalArgumentException` at run time. A `@NamedQuery` is checked when the `EntityManagerFactory` is built, and so is every `@Query` in a Spring Data repository. This alone is a reason to place fixed queries there.',
        'Native queries are checked by nobody before the database. For them only a test helps which executes them once. Even earlier are the generated classes: the static metamodel, and since JPA 3.2 with Hibernate’s processor also **Jakarta Data** repositories, in which the query is checked during compilation. The order from good to bad: compiler, start-up, test, production.'],
      c: ['tip', 'Fixed queries in @Query or @NamedQuery: a typing error prevents the start instead of the invoice run.'], on: ['q', 'hib'], o: { mem: { c: ['compiler: metamodel', 'start-up: @Query, @NamedQuery', 'run time: createQuery', 'never: native'], hl: [1] } }, note: 'Could not resolve attribute \'salry\' of \'Emp\'', m: ['all', '—', 'compared'] },
    { tag: 'INTERVIEW', n: 'In the interview', h: 'Typical questions about queries',
      p: ['“JPQL or native SQL?” JPQL by default, because it is checked, portable, and returns entities; native for features of the database. “What is the difference between HQL and JPQL?” Superset. “How do you prevent SQL injection with JPA?” Parameters, also in JPQL and native queries, and an allow-list for sort columns. “How would you implement a search with optional filters?” Criteria or Specification.',
        'With paging the interviewer waits for the keyword **keyset** and for the unique sort order. With bulk updates it is the stale persistence context. If you are asked to write a query, first say what one row of the result means. The most frequent mistake is forgetting the `left join` for groups without elements, exactly like in the example with the department Ops.'],
      c: ['tip', 'First say what a row in the result is, then write the query.'], on: ['q'], o: { mem: { c: ['JPQL vs SQL', 'injection', 'keyset', 'stale context'], hl: [] } }, note: 'left join + count(e) → departments with 0 people', m: ['—', '—', '—'],
      table: [['Question', 'Short answer'], ['join vs join fetch', 'filter vs filter and load'], ['Is distinct needed with join fetch?', 'not since Hibernate 6'], ['Why does e.dept.name lose rows?', 'implicit inner join'], ['in with an empty list?', 'Hibernate writes 1=0: no rows'], ['Named query advantage?', 'checked at start-up'], ['What does executeUpdate ignore?', 'context, cascades, callbacks, version']] },
    { tag: 'RECAP', n: 'Rules', h: 'Querying in one table',
      p: ['Choose the simplest tool that is sufficient: a method name for one condition, JPQL for fixed queries, Criteria for optional filters, HQL for window functions, SQL for the special things. Load entities only to change them. Page with a unique order, and with a keyset if the list is long. Values are parameters, without exception.',
        'So far every entity had exactly one table. The next lesson asks what happens to class hierarchies: a payment is a card payment or a UPI payment. SQL knows no inheritance, so there are three ways to imitate it, and each one makes something else slow.'],
      c: ['key', 'The simplest tool, parameters, unique order, projections for reading.'], on: ['q', 'hib', 'db', 'res'], o: { mem: { c: ['JPQL', 'Criteria', 'HQL', 'SQL'], hl: [] } }, note: 'next: inheritance mapping', m: ['—', '—', '—'],
      table: [['Task', 'Tool'], ['One or two conditions', 'Spring Data method name'], ['Fixed query', 'JPQL in @Query'], ['Optional filters', 'Criteria, Specification'], ['Window functions, CTE', 'HQL'], ['Database features, hints', 'native SQL'], ['Mass change', 'bulk update + clear()'], ['Long lists', 'keyset paging']] },
  ],
  code: { title: 'JAVA', name: 'Jpql.java', lib: 'Hibernate 7.4 (JPA 3.2, H2 database)', note: 'Queries over entities, not tables: projection, aggregation, paging, and a bulk update with its trap.', src: `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;
import org.hibernate.resource.jdbc.spi.StatementInspector;

@Entity
class Dept { @Id Long id; String name; protected Dept() { } Dept(Long id, String n) { this.id = id; name = n; } }

@Entity
@NamedQuery(name = "Emp.richerThan", query = "select e from Emp e where e.salary > :min order by e.salary desc, e.id")
class Emp {
  @Id Long id; String name; int salary;
  @ManyToOne(fetch = FetchType.LAZY) Dept dept;
  protected Emp() { }
  Emp(Long id, String n, int s, Dept d) { this.id = id; name = n; salary = s; dept = d; }
  @Override public String toString() { return name + ":" + salary; }
}

record DeptStats(String dept, long people, double average) { }

public class Main {
  static boolean log;
  static void step(String s) { System.out.println(s); }

  public static void main(String[] args) {
    StatementInspector inspector = sql -> { if (log) System.out.println("    SQL " + sql); return sql; };
    try (var emf = new HibernatePersistenceConfiguration("hr")
        .managedClasses(Dept.class, Emp.class).jdbcUrl("jdbc:h2:mem:hr")
        .property("jakarta.persistence.schema-generation.database.action", "create")
        .property("hibernate.session_factory.statement_inspector", inspector)
        .createEntityManagerFactory()) {
      emf.runInTransaction(em -> {
        var it = new Dept(1L, "IT"); var hr = new Dept(2L, "HR"); var ops = new Dept(3L, "Ops");
        em.persist(it); em.persist(hr); em.persist(ops);
        String[] names = {"Ana", "Ben", "Cleo", "Dan", "Eva"}; int[] pay = {90, 70, 80, 60, 75};
        for (int i = 0; i < 5; i++) em.persist(new Emp(i + 1L, names[i], pay[i], i < 3 ? it : hr));
      });
      log = true;
      emf.runInTransaction(em -> {
        step("1. a path expression becomes a join");
        step("   " + em.createQuery("select e from Emp e where e.dept.name = :d order by e.name", Emp.class).setParameter("d", "IT").getResultList());

        step("2. projection into a record");
        em.createQuery("""
            select new DeptStats(d.name, count(e), coalesce(avg(e.salary), 0))
            from Dept d left join Emp e on e.dept = d
            group by d.id, d.name having count(e) < 3 order by d.name""", DeptStats.class).getResultList().forEach(r -> step("   " + r));

        step("3. named query, page 2 of size 2");
        step("   " + em.createNamedQuery("Emp.richerThan", Emp.class).setParameter("min", 50).setFirstResult(2).setMaxResults(2).getResultList());

        step("4. keyset: go on after (75, 5)");
        step("   " + em.createQuery("select e from Emp e where (e.salary < :s or e.salary = :s and e.id > :id) order by e.salary desc, e.id", Emp.class)
            .setParameter("s", 75).setParameter("id", 5L).setMaxResults(2).getResultList());

        step("5. bulk update goes past the persistence context");
        Emp dan = em.find(Emp.class, 4L);
        int n = em.createQuery("update Emp e set e.salary = e.salary + 10 where e.dept.id = 2").executeUpdate();
        step("   " + n + " rows, object says " + dan.salary);
        em.refresh(dan);
        step("   after refresh " + dan.salary);
      });
      log = false;
      for (long id : new long[] {1, 99})
        try (var em = emf.createEntityManager()) {
          step("getSingleResult for id " + id + ": " + em.createQuery("select e from Emp e where e.id = " + id, Emp.class).getSingleResult());
        } catch (NoResultException e) { step("getSingleResult for id " + id + ": NoResultException"); }
    }
  }
}`, out: `1. a path expression becomes a join
    SQL select e1_0.id,e1_0.dept_id,e1_0.name,e1_0.salary from Emp e1_0 join Dept d1_0 on d1_0.id=e1_0.dept_id where d1_0.name=? order by e1_0.name
   [Ana:90, Ben:70, Cleo:80]
2. projection into a record
    SQL select d1_0.name,count(e1_0.id),coalesce(avg(cast(e1_0.salary as float(53))),0) from Dept d1_0 left join Emp e1_0 on e1_0.dept_id=d1_0.id group by d1_0.id,d1_0.name having count(e1_0.id)<3 order by d1_0.name
   DeptStats[dept=HR, people=2, average=67.5]
   DeptStats[dept=Ops, people=0, average=0.0]
3. named query, page 2 of size 2
    SQL select e1_0.id,e1_0.dept_id,e1_0.name,e1_0.salary from Emp e1_0 where e1_0.salary>? order by e1_0.salary desc,e1_0.id offset ? rows fetch first ? rows only
   [Eva:75, Ben:70]
4. keyset: go on after (75, 5)
    SQL select e1_0.id,e1_0.dept_id,e1_0.name,e1_0.salary from Emp e1_0 where (e1_0.salary<? or e1_0.salary=? and e1_0.id>?) order by e1_0.salary desc,e1_0.id fetch first ? rows only
   [Ben:70, Dan:60]
5. bulk update goes past the persistence context
    SQL update Emp e1_0 set salary=(e1_0.salary+10) where e1_0.dept_id=2
   2 rows, object says 60
    SQL select e1_0.id,e1_0.dept_id,e1_0.name,e1_0.salary from Emp e1_0 where e1_0.id=?
   after refresh 70
getSingleResult for id 1: Ana:90
getSingleResult for id 99: NoResultException` },
  codes: [{ title: 'JAVA', name: 'CriteriaAndNative.java', lib: 'Hibernate 7.4 (JPA 3.2, H2 database)', note: 'A dynamic search with the Criteria API, HQL beyond the JPA standard, and native SQL.', src: `import jakarta.persistence.*;
import jakarta.persistence.criteria.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;
import org.hibernate.resource.jdbc.spi.StatementInspector;

@Entity
class Item {
  @Id Long id; String name; String category; int cents;
  protected Item() { }
  Item(Long id, String n, String c, int cents) { this.id = id; name = n; category = c; this.cents = cents; }
  @Override public String toString() { return name; }
}

record Filter(String category, Integer maxCents, String sort) { }
record Ranked(String category, String name, long place) { }

public class Main {
  static boolean log;
  static void step(String s) { System.out.println(s); }

  static List<Item> search(EntityManager em, Filter f) {
    CriteriaBuilder cb = em.getCriteriaBuilder();
    CriteriaQuery<Item> q = cb.createQuery(Item.class);
    Root<Item> item = q.from(Item.class);
    var where = new ArrayList<Predicate>();
    if (f.category() != null) where.add(cb.equal(item.get("category"), f.category()));
    if (f.maxCents() != null) where.add(cb.le(item.get("cents"), f.maxCents()));
    var allowed = Set.of("name", "cents");                     // never trust a column name from outside
    String sort = f.sort() != null && allowed.contains(f.sort()) ? f.sort() : "id";
    q.select(item).where(where.toArray(Predicate[]::new)).orderBy(cb.asc(item.get(sort)));
    return em.createQuery(q).getResultList();
  }

  public static void main(String[] args) {
    StatementInspector inspector = sql -> { if (log) System.out.println("    SQL " + sql); return sql; };
    try (var emf = new HibernatePersistenceConfiguration("shop")
        .managedClasses(Item.class).jdbcUrl("jdbc:h2:mem:shop")
        .property("jakarta.persistence.schema-generation.database.action", "create")
        .property("hibernate.session_factory.statement_inspector", inspector)
        .createEntityManagerFactory()) {
      emf.runInTransaction(em -> {
        em.persist(new Item(1L, "tea", "drink", 300)); em.persist(new Item(2L, "coffee", "drink", 450));
        em.persist(new Item(3L, "cup", "ware", 700)); em.persist(new Item(4L, "pot", "ware", 1900)); em.persist(new Item(5L, "juice", "drink", 250));
      });
      log = true;
      emf.runInTransaction(em -> {
        step("1. criteria with all filters, then with none");
        step("   " + search(em, new Filter("drink", 400, "cents")));
        step("   " + search(em, new Filter(null, null, "cents; drop table item")));

        step("2. HQL: a window function in a subquery");
        em.createQuery("""
            select new Ranked(r.category, r.name, r.place)
            from (select i.category as category, i.name as name,
                         rank() over (partition by i.category order by i.cents desc) as place from Item i) r
            where r.place = 1 order by r.category""", Ranked.class).getResultList().forEach(r -> step("   " + r));

        step("3. native SQL, as entities and as a record");
        @SuppressWarnings("unchecked")
        List<Item> cheap = em.createNativeQuery("select * from Item where cents < ?1 order by cents", Item.class).setParameter(1, 400).getResultList();
        step("   " + cheap + ", managed: " + em.contains(cheap.get(0)));

        step("4. concatenated input is an injection, a parameter is not");
        String evil = "x' or '1'='1";
        step("   concatenated: " + em.createQuery("select i from Item i where i.name = '" + evil + "'", Item.class).getResultList().size());
        step("   parameter:    " + em.createQuery("select i from Item i where i.name = :n", Item.class).setParameter("n", evil).getResultList().size());
      });
    }
  }
}`, out: `1. criteria with all filters, then with none
    SQL select i1_0.id,i1_0.category,i1_0.cents,i1_0.name from Item i1_0 where i1_0.category=? and i1_0.cents<=? order by i1_0.cents
   [juice, tea]
    SQL select i1_0.id,i1_0.category,i1_0.cents,i1_0.name from Item i1_0 order by i1_0.id
   [tea, coffee, cup, pot, juice]
2. HQL: a window function in a subquery
    SQL select r1_0.c0,r1_0.c1,r1_0.c2 from (select i1_0.category,i1_0.name,rank() over(partition by i1_0.category order by i1_0.cents desc) from Item i1_0) r1_0(c0,c1,c2) where r1_0.c2=1 order by r1_0.c0
   Ranked[category=drink, name=coffee, place=1]
   Ranked[category=ware, name=pot, place=1]
3. native SQL, as entities and as a record
    SQL select * from Item where cents < ? order by cents
   [juice, tea], managed: true
4. concatenated input is an injection, a parameter is not
    SQL select i1_0.id,i1_0.category,i1_0.cents,i1_0.name from Item i1_0 where i1_0.name='x' or '1'='1'
   concatenated: 5
    SQL select i1_0.id,i1_0.category,i1_0.cents,i1_0.name from Item i1_0 where i1_0.name=?
   parameter:    0` }, { title: 'JAVA', name: 'DynamicWhere.java', note: 'Plain Java: a tiny query builder. Values always go into the parameter list, column names only through an allow-list.', src: `import java.util.*;

class Search {
  private static final Set<String> COLUMNS = Set.of("name", "category", "cents");
  private final List<String> where = new ArrayList<>();
  private final List<Object> params = new ArrayList<>();
  private String order = "id";
  private Integer limit;

  private static String column(String c) {
    if (!COLUMNS.contains(c)) throw new IllegalArgumentException("Unknown column: " + c);
    return c;
  }
  Search eq(String col, Object value) { return add(column(col) + " = ?", value); }
  Search max(String col, Integer value) { return add(column(col) + " <= ?", value); }
  Search in(String col, Collection<?> values) {
    if (values == null) return this;                           // no filter
    if (values.isEmpty()) { where.add("1 = 0"); return this; } // an empty list matches nothing
    where.add(column(col) + " in (" + String.join(", ", Collections.nCopies(values.size(), "?")) + ")");
    params.addAll(values);
    return this;
  }
  private Search add(String sql, Object value) {
    if (value != null) { where.add(sql); params.add(value); }
    return this;
  }
  Search orderBy(String col) { order = column(col) + ", id"; return this; }   // id makes the order unique
  Search limit(int n) { limit = n; return this; }
  String sql() {
    return "select * from item" + (where.isEmpty() ? "" : " where " + String.join(" and ", where))
        + " order by " + order + (limit == null ? "" : " fetch first " + limit + " rows only");
  }
  List<Object> params() { return List.copyOf(params); }
}

public class Main {
  public static void main(String[] args) {
    var all = new Search();
    System.out.println(all.sql());
    var some = new Search().eq("category", "drink").max("cents", null).in("name", List.of("tea", "x' or '1'='1")).orderBy("cents").limit(10);
    System.out.println(some.sql());
    System.out.println(some.params());
    System.out.println(new Search().in("name", List.of()).sql());
    try { new Search().orderBy("cents; drop table item"); } catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }
  }
}`, out: `select * from item order by id
select * from item where category = ? and name in (?, ?) order by cents, id fetch first 10 rows only
[drink, tea, x' or '1'='1]
select * from item where 1 = 0 order by id
Unknown column: cents; drop table item` }],
  quiz: [['`select e from Emp e order by e.dept.name`: an employee has no department. What happens?', ['He comes first', 'He comes last', 'He is missing from the result', 'An exception'], 2, 'The path expression creates an inner join.'],
    ['Why is `offset 100000` slow?', ['The database must produce and skip all rows before it', 'Because of the network', 'Because of Java', 'Offset is not indexed in H2'], 0, 'Keyset paging jumps to the place through the index.'],
    ['A bulk `update` was executed. What applies to objects already loaded?', ['They are updated', 'They keep their old values', 'They become null', 'They are locked'], 1, 'Use refresh or clear afterwards.']],
  cheat: ['JPQL speaks of entities and fields, not tables.', 'e.dept.name = inner join; optional → left join.', 'Values as parameters; sort columns through an allow-list.', 'Records via select new …, not managed.', 'getSingleResultOrNull() since JPA 3.2.', 'Paging: unique order; keyset for long lists.', 'HQL: window functions, CTE, limit, union.', 'Bulk update bypasses the context: clear().']
}),
'inheritance-mapping': lesson({
  min: 23,
  learn: ['Compare SINGLE_TABLE, JOINED and TABLE_PER_CLASS', 'Read the SQL of a polymorphic query', 'Handle NOT NULL in a single table', 'Use @MappedSuperclass for shared columns', 'Query subclasses with type and treat', 'Recognise when composition is better'],
  met: ['Tables', 'Polymorphic read', 'Constraints'],
  boxes: [['base', 'Payment', 'doc', 'id, cents'], ['sub', 'Card, Upi', 'layers', 'last4 · handle'], ['map', 'Strategy', 'gear', 'how rows are laid out'], ['db', 'Tables', 'db', '1, 2 or 3']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'TABLES', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'SQL knows no “extends”',
      p: ['A payment is a card payment with four digits or a UPI payment with a handle. In Java: an abstract class `Payment` and two subclasses. `payment.fee()` is calculated differently, and the code that calls it does not care. Tables have no such concept. Rows have fixed columns, and a foreign key points to exactly one table.',
        'JPA offers three ways to imitate inheritance, and each makes something else expensive. The first program maps the same three classes three times and shows tables, `INSERT` and `SELECT`. It is worth reading these few lines carefully: the choice of strategy is difficult to change later, since it determines the shape of the tables and thus every existing row.'],
      c: ['key', 'One class hierarchy, three possible table layouts.'], on: ['base', 'sub'], f: [['sub', 'base', 'good', 'extends'], ['map', 'db', 'good', '?']], o: { mem: { c: ['Payment', 'Card extends Payment', 'Upi extends Payment', '→ tables?'], hl: [3] } }, note: 'abstract class Payment   ·   class Card extends Payment   ·   class Upi extends Payment', m: ['?', '?', '?'] },
    { tag: 'CONCEPT', n: 'SINGLE_TABLE', h: 'One wide table with a type column',
      p: ['All classes share **one** table that has the columns of all subclasses, plus a **discriminator** which says what the row is: `kind` with the value `CARD` or `UPI`. This is the default if you specify no strategy. The `INSERT` is one statement, the polymorphic `SELECT` reads one table, without any join. Nothing is faster.',
        'The price is columns that do not apply: a card payment has no `handle`, so `NULL` is there. With two subclasses that is harmless; with twelve of five columns each, 55 columns of every row are empty, as the third program calculates. Modern databases store `NULL` cheaply, but the table becomes confusing. Set `@DiscriminatorValue` explicitly, otherwise the class name stands in the data and a renaming becomes a migration.'],
      c: ['key', 'SINGLE_TABLE: default, fastest, but nullable columns.'], on: ['map', 'db'], f: [['map', 'db', 'good', '1 table']], o: { mem: { c: ['id 1 · CARD · 500 · 4242 · NULL', 'id 2 · UPI · 300 · NULL · ana@upi'], hl: [0] } }, note: '@Inheritance(strategy = InheritanceType.SINGLE_TABLE) @DiscriminatorColumn(name = "kind")', m: ['1', '1 table, no join', 'subclass columns nullable'] },
    { tag: 'PROBLEM', n: 'NOT NULL', h: 'A mandatory field of the card blocks UPI',
      p: ['`S_Card.last4` is marked `@Column(nullable = false)`. In the single table this becomes `last4 varchar(255) not null`, for **all** rows. The program then tries to save a UPI payment, which has no `last4`, and is refused. With Hibernate 7.4 the generated DDL really contains this mistake; so never trust the generated schema blindly.',
        'The rule must be conditional: `check (kind <> \'CARD\' or last4 is not null)`. Put that in the migration and leave the column itself nullable. In Java, `@NotNull` from Bean Validation on the field of the subclass is right, as it applies only to objects of this class. That is the real weakness of the strategy: the database can no longer express simple rules simply.'],
      c: ['warn', 'In a single table a subclass column must be nullable; the rule belongs in a CHECK with the type.'], bad: ['db'], on: ['sub'], f: [['sub', 'db', 'bad', 'UPI: last4 NULL']], o: { mem: { c: ['last4 not null', 'UPI row → refused', 'check (kind <> \'CARD\' or last4 is not null)'], hl: [1] } }, note: 'a UPI payment without last4: refused, NOT NULL column', m: ['1', '—', 'CHECK with type'] },
    { tag: 'CONCEPT', n: 'JOINED', h: 'One table per class, connected by the key',
      p: ['The common columns are in `J_Payment`, those of the subclass in `J_Card` and `J_Upi`, with the same primary key, which is also a foreign key. That is what a database designer would draw: no empty columns, real `NOT NULL` constraints, and foreign keys to `J_Payment` work for all types.',
        'The price can be read in the log. Saving a card costs **two** `INSERT`s. The polymorphic query joins **all** subclass tables with `left join` and finds the type with a `case when … is not null`. With two subclasses that is no problem, with twelve there are twelve joins for each query that only wanted the amounts. If you only need base columns, use a projection: then Hibernate can leave the joins out.'],
      c: ['key', 'JOINED: clean tables, but n joins for polymorphic reads and 2 INSERTs.'], on: ['map', 'db'], f: [['map', 'db', 'good', '1 + n tables']], o: { mem: { c: ['J_Payment (1, 500)', 'J_Card (1, 4242)', 'J_Upi —'], hl: [0, 1] } }, note: 'from J_Payment p left join J_Card c on p.id=c.id left join J_Upi u on p.id=u.id', m: ['1 + n', 'n left joins', 'NOT NULL works'] },
    { tag: 'CONCEPT', n: 'TABLE_PER_CLASS', h: 'Each concrete class has everything',
      p: ['There is no table for the abstract base class. `T_Card` and `T_Upi` each contain all columns, including the inherited ones. Whoever works with one subclass only has an ordinary table: one `INSERT`, one `SELECT`, all constraints. As soon as you ask for `T_Payment`, a `union all` over all tables arises, with artificial `null` columns and a number `clazz_` for the type.',
        'The serious disadvantage: a **foreign key** to “a payment” is impossible, since there is no table to which it could point. Ids must also be unique across tables, so `IDENTITY` is not permitted; a common sequence is necessary. JPA even describes support for this strategy as optional. In practice you rarely see it, and usually `@MappedSuperclass` was what was wanted.'],
      c: ['warn', 'TABLE_PER_CLASS: no foreign key to the base type, and UNION for polymorphic queries.'], on: ['map', 'db'], bad: ['base'], f: [['map', 'db', 'good', 'n tables']], o: { mem: { c: ['T_Card (1, 500, 4242)', 'T_Upi (2, 300, ana@upi)', 'T_Payment ✗'], hl: [2] } }, note: 'select … from T_Card union all select … from T_Upi', m: ['n', 'UNION ALL', 'no FK to the base'] },
    { tag: 'TRADE-OFF', n: 'Comparison', h: 'What each strategy makes cheap',
      p: ['Most systems read far more often than they write, and often polymorphically: “all payments of this order”. That speaks for `SINGLE_TABLE`. If the subclasses have many fields of their own with strict rules and are mostly loaded individually, `JOINED` is better. Mixed forms exist: `@SecondaryTable` moves the large columns of a single subclass out of the single table.',
        'As a rule of thumb: few additional columns → `SINGLE_TABLE`. Many additional columns and integrity important → `JOINED`. No common queries → no inheritance in the mapping, but `@MappedSuperclass`. If someone asks in an interview which is “best”, the right answer is a question: how will it be read?'],
      c: ['key', 'Begin with SINGLE_TABLE and change only for a reason.'], on: ['map'], o: { mem: { c: ['reads polymorphic → SINGLE_TABLE', 'strict columns → JOINED', 'never together → @MappedSuperclass'], hl: [0] } }, note: 'How is it read? That decides.', m: ['1 / 1+n / n', 'scan / join / union', 'CHECK / NOT NULL / NOT NULL'],
      table: [['', 'SINGLE_TABLE', 'JOINED', 'TABLE_PER_CLASS'], ['Insert', '1 statement', '2 statements', '1 statement'], ['Load one subclass', '1 table', '1 join', '1 table'], ['Load all types', '1 table', 'n left joins', 'union of n tables'], ['NOT NULL per subclass', 'only with CHECK', 'yes', 'yes'], ['Foreign key to the base', 'yes', 'yes', 'no'], ['New subclass', 'add columns', 'new table', 'new table']] },
    { tag: 'CONCEPT', n: '@MappedSuperclass', h: 'Inherit columns, not a type',
      p: ['Every entity should have `id`, `createdOn` and `version`. For this there is a base class with `@MappedSuperclass`: its fields are mapped as if they stood in each subclass. There is no table `Base` and no entity `Base`; the program lists as entities only `Animal, Cat, Dog, Shelter`. Callbacks such as `@PrePersist` are inherited too.',
        'So a relationship to `Base` is impossible, and according to the JPA standard a query over it as well. Hibernate is more generous: `select b from Base b` runs over all entities below it, as the last line of the output shows, by means of several queries. Interesting for a tool, dangerous by accident. Use it for technical commonality; for “is a” in the domain use `@Inheritance`.'],
      c: ['key', '@MappedSuperclass = copy the columns. @Inheritance = a real common type.'], on: ['base', 'db'], o: { mem: { c: ['Base: id, createdOn', '→ Shelter(id, createdOn, name)', '→ Animal(id, createdOn, name, …)'], hl: [0] } }, note: '@MappedSuperclass abstract class Base { @Id @GeneratedValue Long id; LocalDate createdOn; }', m: ['none of its own', 'not by the standard', '—'] },
    { tag: 'CODE', n: 'Polymorphic queries', h: 'select a from Animal a returns dogs and cats',
      p: ['A query over the base class returns objects of the right subclasses: `[Bo says woof, Mia says meow, Rex says woof]`. The code calls `sound()` without asking for the type; that is the whole benefit of inheritance. `select d from Dog d` adds `where species=\'dog\'` to the SQL by itself.',
        '`em.find(Dog.class, 3L)`, where 3 is a cat, returns `null` and not a `ClassCastException`. An index on the discriminator alone is of little use with two values; combined with the column you filter by, for example `(species, name)`, it can be useful. With relationships `@OneToMany List<Animal>` everything works in the same way: one list, various types.'],
      c: ['tip', 'If you constantly write if (type == …) after the query, you are not using the inheritance.'], on: ['base', 'sub', 'db'], f: [['db', 'sub', 'good', 'species']], o: { mem: { c: ['Bo: Dog', 'Mia: Cat', 'Rex: Dog'], hl: [] } }, note: 'select d from Dog d   →   … where d1_0.species=\'dog\'', m: ['1', '1 SELECT', '—'] },
    { tag: 'CONCEPT', n: 'type() and treat()', h: 'Asking for the subclass in JPQL',
      p: ['`where type(a) = Cat` filters by type, also with `in (Cat, Dog)`. `treat(a as Dog).trained` makes the fields of a subclass accessible; without it `a.trained` does not exist, as `Animal` has no such field. The log shows that both end in simple conditions on the single table.',
        'In Java the counterpart is `instanceof` with pattern matching or a `switch` over a sealed hierarchy. Entities may be `sealed`, but then proxies of the abstract base cannot be generated, because a proxy is a subclass that is not permitted; lazy references to it are loaded at once. And a lazy proxy of `Animal` is never an `instanceof Dog`: call `Hibernate.unproxy` first.'],
      c: ['warn', 'instanceof on a lazy reference to a base class is false for every subclass. Unproxy first.'], on: ['sub'], o: { mem: { c: ['type(a) = Cat → [Mia]', 'treat(a as Dog).trained → [Rex]'], hl: [] } }, note: 'select a from Animal a where treat(a as Dog).trained = true', m: ['1', 'filter', '—'] },
    { tag: 'PROBLEM', n: 'Changing the type', h: 'A lead becomes a customer, and Java says no',
      p: ['`Lead` and `Customer` inherit from `Contact`. One day a lead buys something. An object cannot change its class, and Hibernate offers no method for it. What remains: delete and create anew, which changes the id and breaks foreign keys, or a native `UPDATE` of the discriminator column, past Hibernate.',
        'The need to do so shows that the model is wrong. Being a customer is a **state** or a role and not a kind of being. Better: one entity `Contact` with a status, plus a `CustomerProfile` that is added when needed. The question “can an instance change its type during its life?” sorts out half of all inheritance ideas: a payment never changes from card to UPI, a contact does.'],
      c: ['warn', 'If an object can change its kind, it is a state and not a subclass.'], bad: ['sub'], on: ['base'], o: { mem: { c: ['Lead#7', '→ Customer#7 ?', 'not possible'], hl: [2] } }, note: 'class Contact { Status status; @OneToOne CustomerProfile profile; }', m: ['—', '—', '—'] },
    { tag: 'TRADE-OFF', n: 'Alternatives', h: 'Composition, an enum, or JSON',
      p: ['Often the subclasses differ only in **behaviour** and not in data. Then an enum with a method or a strategy object is enough: `PaymentType.CARD.fee(cents)`. If there are data of its own, the payment can have an optional detail object: `@OneToOne CardDetails`. This is `JOINED` by hand, but without automatic joins, and a payment can later have both.',
        'If the variants are numerous and change often, such as the attributes of articles from phones to shoes, a `jsonb` column is a realistic solution: common columns for what is searched, a document for the rest. In Java it becomes a sealed interface with records, which Jackson distinguishes by a type field. So polymorphism is preserved without the tables knowing about it.'],
      c: ['tip', 'Different behaviour only? Enum or strategy. Different data in many variants? JSON column.'], on: ['base', 'map'], o: { mem: { c: ['enum + method', '@OneToOne details', 'jsonb + sealed records'], hl: [] } }, note: '@JdbcTypeCode(SqlTypes.JSON) Details details;', m: ['1', 'simple', 'partly in Java'] },
    { tag: 'CASE', n: 'Twelve kinds of notification', h: 'JOINED with 13 tables, and a slow inbox',
      p: ['A system has `Notification` with twelve subclasses and `JOINED`. The inbox shows the newest 20 of a user: twelve `left join`s for a title and a date. The third program calculates it: “find base” touches 13 tables. With each new kind the query becomes slower, though the inbox does not need any of the special fields.',
        'Three steps back. First a projection on the base columns: `select new Row(n.id, n.title, n.createdOn) …`; Hibernate then leaves the subclass tables out. Second, check whether the subclasses really have behaviour. Third, the redesign: one table with `kind`, `title`, `created_on` and a JSON column `payload`. It was not inheritance that was wrong, but the choice of a strategy without looking at the most frequent query.'],
      c: ['key', 'Choose the strategy for the most frequent query and not for the prettiest diagram.'], bad: ['db'], on: ['map'], o: { mem: { c: ['13 tables per read', '→ projection: 1 table', '→ single table + payload'], hl: [0] } }, note: 'JOINED              13        2        13         2      0', m: ['13', '12 joins', '—'] },
    { tag: 'INTERVIEW', n: 'In the interview', h: 'Which inheritance strategy would you choose?',
      p: ['Structure of a good answer: name the three strategies with one sentence each on the tables, then the criterion: “How are they read?” Then the recommendation: `SINGLE_TABLE` as the default, because of polymorphic queries without joins; `JOINED` if the subclasses have many mandatory columns. Finally the disadvantage of your choice, unasked: nullable columns, and how you secure them with a `CHECK`.',
        'Follow-ups: “What is a discriminator?” The column with the type. “Difference from `@MappedSuperclass`?” No common entity type, no polymorphic relationship. “Why not `TABLE_PER_CLASS`?” `UNION` and no foreign key to the base. If you add that you often avoid inheritance in entities entirely, justify it with the example of the changing type; that shows experience.'],
      c: ['tip', 'Three sentences on the tables, one criterion, one recommendation, its disadvantage.'], on: ['map', 'db'], o: { mem: { c: ['1 table', '1 + n tables', 'n tables'], hl: [0] } }, note: 'default of @Inheritance: SINGLE_TABLE', m: ['1 / 1+n / n', 'scan / join / union', '—'] },
    { tag: 'RECAP', n: 'Rules', h: 'Inheritance in one table',
      p: ['Ask three questions in this order. Is there really a common type that is queried or referenced? Otherwise `@MappedSuperclass` or nothing. Can an instance change its kind? Then it is a state. How is it read most often? Polymorphically: `SINGLE_TABLE`; individually with strict columns: `JOINED`.',
        'With this the mapping is complete: classes, relationships, queries, hierarchies. The last two lessons of the module are about operation: what may be cached, and what happens when two users change the same row at the same time.'],
      c: ['key', 'SINGLE_TABLE first, with a CHECK for mandatory fields.'], on: ['base', 'sub', 'map', 'db'], o: { mem: { c: ['SINGLE_TABLE', 'JOINED', 'TABLE_PER_CLASS', '@MappedSuperclass'], hl: [0] } }, note: 'next: caches and locks', m: ['—', '—', '—'],
      table: [['Situation', 'Choice'], ['Few extra columns, mixed lists', 'SINGLE_TABLE'], ['Many mandatory columns per type', 'JOINED'], ['Only id, version, timestamps in common', '@MappedSuperclass'], ['Only behaviour differs', 'enum or strategy'], ['Kind can change', 'status + optional details'], ['Many changing variants', 'JSON column']] },
  ],
  code: { title: 'JAVA', name: 'ThreeStrategies.java', lib: 'Hibernate 7.4 (JPA 3.2, H2 database)', note: 'The same three classes mapped three times. Compare the tables and the polymorphic SELECT.', src: `import jakarta.persistence.*;
import java.io.StringWriter;
import org.hibernate.jpa.HibernatePersistenceConfiguration;
import org.hibernate.resource.jdbc.spi.StatementInspector;

@Entity
@Inheritance(strategy = InheritanceType.SINGLE_TABLE)
@DiscriminatorColumn(name = "kind", length = 10)
abstract class S_Payment { @Id Long id; int cents; }
@Entity
@DiscriminatorValue("CARD")
class S_Card extends S_Payment { @Column(nullable = false) String last4; }
@Entity
@DiscriminatorValue("UPI")
class S_Upi extends S_Payment { String handle; }

@Entity
@Inheritance(strategy = InheritanceType.JOINED)
abstract class J_Payment { @Id Long id; int cents; }
@Entity
class J_Card extends J_Payment { @Column(nullable = false) String last4; }
@Entity
class J_Upi extends J_Payment { String handle; }

@Entity
@Inheritance(strategy = InheritanceType.TABLE_PER_CLASS)
abstract class T_Payment { @Id Long id; int cents; }
@Entity
class T_Card extends T_Payment { @Column(nullable = false) String last4; }
@Entity
class T_Upi extends T_Payment { String handle; }

public class Main {
  static boolean log;

  static void show(String title, Class<?> base, Class<?> card, Class<?> upi, String entity, Object newCard, Object newUpi) {
    System.out.println("== " + title);
    var ddl = new StringWriter();
    StatementInspector inspector = sql -> { if (log) System.out.println("  SQL " + sql); return sql; };
    try (var emf = new HibernatePersistenceConfiguration(title)
        .managedClasses(base, card, upi).jdbcUrl("jdbc:h2:mem:" + title)
        .property("jakarta.persistence.schema-generation.database.action", "create")
        .property("jakarta.persistence.schema-generation.scripts.action", "create")
        .property("jakarta.persistence.schema-generation.scripts.create-target", ddl)
        .property("hibernate.session_factory.statement_inspector", inspector)
        .createEntityManagerFactory()) {
      ddl.toString().lines().filter(l -> l.startsWith("create table")).forEach(l -> System.out.println("  " + l));
      log = true;
      emf.runInTransaction(em -> em.persist(newCard));
      emf.runInTransaction(em -> em.createQuery("select p from " + entity + " p", base).getResultList()
          .forEach(p -> System.out.println("  -> " + p.getClass().getSimpleName())));
      log = false;
      try {
        emf.runInTransaction(em -> em.persist(newUpi));
        System.out.println("  a UPI payment without last4: saved");
      } catch (RuntimeException e) {
        System.out.println("  a UPI payment without last4: refused, NOT NULL column");
      }
    }
  }

  public static void main(String[] args) {
    var s = new S_Card(); s.id = 1L; s.cents = 500; s.last4 = "4242";
    var j = new J_Card(); j.id = 1L; j.cents = 500; j.last4 = "4242";
    var t = new T_Card(); t.id = 1L; t.cents = 500; t.last4 = "4242";
    var su = new S_Upi(); su.id = 2L;
    var ju = new J_Upi(); ju.id = 2L;
    var tu = new T_Upi(); tu.id = 2L;
    show("SINGLE_TABLE", S_Payment.class, S_Card.class, S_Upi.class, "S_Payment", s, su);
    show("JOINED", J_Payment.class, J_Card.class, J_Upi.class, "J_Payment", j, ju);
    show("TABLE_PER_CLASS", T_Payment.class, T_Card.class, T_Upi.class, "T_Payment", t, tu);
  }
}`, out: `== SINGLE_TABLE
  create table S_Payment (cents integer not null, id bigint not null, kind varchar(10) not null check ((kind in ('CARD','UPI'))), handle varchar(255), last4 varchar(255) not null, primary key (id));
  SQL insert into S_Payment (cents,last4,kind,id) values (?,?,'CARD',?)
  SQL select sp1_0.id,sp1_0.kind,sp1_0.cents,sp1_0.last4,sp1_0.handle from S_Payment sp1_0
  -> S_Card
  a UPI payment without last4: refused, NOT NULL column
== JOINED
  create table J_Card (id bigint not null, last4 varchar(255) not null, primary key (id));
  create table J_Payment (cents integer not null, id bigint not null, primary key (id));
  create table J_Upi (id bigint not null, handle varchar(255), primary key (id));
  SQL insert into J_Payment (cents,id) values (?,?)
  SQL insert into J_Card (last4,id) values (?,?)
  SQL select jp1_0.id,case when jp1_1.id is not null then 1 when jp1_2.id is not null then 2 end,jp1_0.cents,jp1_1.last4,jp1_2.handle from J_Payment jp1_0 left join J_Card jp1_1 on jp1_0.id=jp1_1.id left join J_Upi jp1_2 on jp1_0.id=jp1_2.id
  -> J_Card
  a UPI payment without last4: saved
== TABLE_PER_CLASS
  create table T_Card (cents integer not null, id bigint not null, last4 varchar(255) not null, primary key (id));
  create table T_Upi (cents integer not null, id bigint not null, handle varchar(255), primary key (id));
  SQL insert into T_Card (cents,last4,id) values (?,?,?)
  SQL select tp1_0.id,tp1_0.clazz_,tp1_0.cents,tp1_0.last4,tp1_0.handle from (select cents, id, last4, null as handle, 1 as clazz_ from T_Card union all select cents, id, null as last4, handle, 2 as clazz_ from T_Upi) tp1_0
  -> T_Card
  a UPI payment without last4: saved` },
  codes: [{ title: 'JAVA', name: 'SuperclassAndQueries.java', lib: 'Hibernate 7.4 (JPA 3.2, H2 database)', note: '@MappedSuperclass shares columns without being an entity; type() and treat() ask about the subclass.', src: `import jakarta.persistence.*;
import java.time.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;
import org.hibernate.resource.jdbc.spi.StatementInspector;

@MappedSuperclass
abstract class Base {
  @Id @GeneratedValue Long id;
  LocalDate createdOn;
  @PrePersist void stamp() { createdOn = LocalDate.of(2026, 1, 1); }
}

@Entity
class Shelter extends Base {
  String name;
  @OneToMany(cascade = CascadeType.ALL) @JoinColumn(name = "shelter_id") List<Animal> animals = new ArrayList<>();
}

@Entity
@Inheritance(strategy = InheritanceType.SINGLE_TABLE)
@DiscriminatorColumn(name = "species")
abstract class Animal extends Base {
  String name;
  abstract String sound();                                     // behaviour is the reason for inheritance
  @Override public String toString() { return name + " says " + sound(); }
}
@Entity
@DiscriminatorValue("dog")
class Dog extends Animal {
  boolean trained;
  protected Dog() { }
  Dog(String n, boolean t) { name = n; trained = t; }
  String sound() { return "woof"; }
}
@Entity
@DiscriminatorValue("cat")
class Cat extends Animal {
  int lives = 9;
  protected Cat() { }
  Cat(String n) { name = n; }
  String sound() { return "meow"; }
}

public class Main {
  static boolean log;
  static void step(String s) { System.out.println(s); }

  public static void main(String[] args) {
    StatementInspector inspector = sql -> { if (log) System.out.println("    SQL " + sql); return sql; };
    try (var emf = new HibernatePersistenceConfiguration("shelter")
        .managedClasses(Base.class, Shelter.class, Animal.class, Dog.class, Cat.class).jdbcUrl("jdbc:h2:mem:shelter")
        .property("jakarta.persistence.schema-generation.database.action", "create")
        .property("hibernate.session_factory.statement_inspector", inspector)
        .createEntityManagerFactory()) {
      emf.runInTransaction(em -> {
        var s = new Shelter(); s.name = "North";
        s.animals.addAll(List.of(new Dog("Rex", true), new Dog("Bo", false), new Cat("Mia")));
        em.persist(s);
      });
      step("entities: " + emf.getMetamodel().getEntities().stream().map(e -> e.getName()).sorted().toList());
      log = true;
      emf.runInTransaction(em -> {
        step("1. polymorphic query");
        step("   " + em.createQuery("select a from Animal a order by a.name", Animal.class).getResultList());
        step("2. only one subclass");
        step("   " + em.createQuery("select d from Dog d order by d.name", Dog.class).getResultList());
        step("3. type() and treat()");
        step("   " + em.createQuery("select a from Animal a where type(a) = Cat", Animal.class).getResultList());
        step("   " + em.createQuery("select a from Animal a where treat(a as Dog).trained = true", Animal.class).getResultList());
      });
      log = false;
      emf.runInTransaction(em -> step("find(Dog, id of a cat): " + em.find(Dog.class, 3L)));
      emf.runInTransaction(em -> step("HQL extension, query over the mapped superclass: "
          + em.createQuery("select b from Base b", Base.class).getResultList().size() + " objects"));
    }
  }
}`, out: `entities: [Animal, Cat, Dog, Shelter]
1. polymorphic query
    SQL select a1_0.id,a1_0.species,a1_0.createdOn,a1_0.name,a1_0.lives,a1_0.trained from Animal a1_0 order by a1_0.name
   [Bo says woof, Mia says meow, Rex says woof]
2. only one subclass
    SQL select d1_0.id,d1_0.createdOn,d1_0.name,d1_0.trained from Animal d1_0 where d1_0.species='dog' order by d1_0.name
   [Bo says woof, Rex says woof]
3. type() and treat()
    SQL select a1_0.id,a1_0.species,a1_0.createdOn,a1_0.name,a1_0.lives,a1_0.trained from Animal a1_0 where a1_0.species='cat'
   [Mia says meow]
    SQL select a1_0.id,a1_0.species,a1_0.createdOn,a1_0.name,a1_0.lives,a1_0.trained from Animal a1_0 where a1_0.trained=true
   [Rex says woof]
find(Dog, id of a cat): null
HQL extension, query over the mapped superclass: 4 objects` }, { title: 'JAVA', name: 'TableCost.java', note: 'Plain Java: tables read per query and NULL cells per strategy, for any hierarchy.', src: `import java.util.*;

record Type(String name, int ownColumns, int rows) { }

public class Main {
  static void compare(int baseColumns, List<Type> types) {
    int rows = types.stream().mapToInt(Type::rows).sum();
    int own = types.stream().mapToInt(Type::ownColumns).sum();
    int nulls = 0;
    for (Type t : types) nulls += t.rows() * (own - t.ownColumns());
    int k = types.size();
    System.out.println(k + " subclasses, " + rows + " objects");
    System.out.printf("  %-16s %6s %8s %9s %9s %6s%n", "strategy", "tables", "find sub", "find base", "insert", "NULLs");
    System.out.printf("  %-16s %6d %8d %9d %9d %6d%n", "SINGLE_TABLE", 1, 1, 1, 1, nulls);
    System.out.printf("  %-16s %6d %8d %9d %9d %6d%n", "JOINED", k + 1, 2, k + 1, 2, 0);
    System.out.printf("  %-16s %6d %8d %9d %9d %6d%n", "TABLE_PER_CLASS", k, 1, k, 1, 0);
  }

  public static void main(String[] args) {
    compare(3, List.of(new Type("Card", 2, 1000), new Type("Upi", 1, 3000)));
    var many = new ArrayList<Type>();
    for (int i = 1; i <= 12; i++) many.add(new Type("T" + i, 5, 100));
    compare(3, many);
  }
}`, out: `2 subclasses, 4000 objects
  strategy         tables find sub find base    insert  NULLs
  SINGLE_TABLE          1        1         1         1   7000
  JOINED                3        2         3         2      0
  TABLE_PER_CLASS       2        1         2         1      0
12 subclasses, 1200 objects
  strategy         tables find sub find base    insert  NULLs
  SINGLE_TABLE          1        1         1         1  66000
  JOINED               13        2        13         2      0
  TABLE_PER_CLASS      12        1        12         1      0` }],
  quiz: [['Which strategy needs no join and no union for “all payments”?', ['JOINED', 'SINGLE_TABLE', 'TABLE_PER_CLASS', 'None'], 1, 'All types are in one table and are told apart by the discriminator.'],
    ['Why is `@Column(nullable = false)` in a subclass problematic with SINGLE_TABLE?', ['It is ignored by the compiler', 'It makes queries slower', 'Rows of the other subclasses have no value for it', 'It needs an index'], 2, 'Make the column nullable and use a CHECK that includes the type.'],
    ['What is the difference between `@MappedSuperclass` and `@Inheritance`?', ['@MappedSuperclass is not an entity: no table, no relationship to it', 'None', '@Inheritance copies the columns only', '@MappedSuperclass is faster'], 0, 'It only passes its mapping on.']],
  cheat: ['SINGLE_TABLE: default, one table, discriminator, nullable columns.', 'JOINED: base table + one per subclass, 2 INSERTs, joins.', 'TABLE_PER_CLASS: UNION, no foreign key to the base.', 'Mandatory subclass field in a single table: CHECK with the type.', '@MappedSuperclass: shared columns, no common entity.', 'type(a) = Dog, treat(a as Dog).trained.', 'An object cannot change its class: use a status.', 'Lazy base reference: Hibernate.unproxy before instanceof.']
}),
'caching-locking': lesson({
  min: 27,
  learn: ['Tell first-level, second-level and query cache apart', 'Decide what belongs in the second-level cache', 'Explain a lost update', 'Use @Version and handle the conflict', 'Use pessimistic locks with a timeout', 'Choose between the two kinds of locking'],
  met: ['Mechanism', 'SQL', 'Protects against'],
  boxes: [['a', 'User A', 'user', 'EntityManager 1'], ['b', 'User B', 'user', 'EntityManager 2'], ['l2', 'Second-level cache', 'layers', 'shared by the application'], ['db', 'Database', 'db', 'row + version']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'STATE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Two users, one row, two problems',
      p: ['Country names are read a million times a day and changed once a year: why ask the database every time? Stock numbers are changed a hundred times per minute: how do you make sure that two sales do not overwrite each other? The first is a question for a **cache**, the second for a **lock**. Both arise as soon as more than one user works with the same row.',
        'They belong together, because each makes the other more difficult. A cache hands out copies, and copies can be out of date. A lock guarantees that nobody works with an old state. Hibernate has tools for both. The first program shows when a cache prevents SQL, the second one shows what happens when two `EntityManager`s change the same stock.'],
      c: ['key', 'Cache: read less often. Lock: do not lose any change.'], on: ['a', 'b'], f: [['a', 'db', 'good', 'read'], ['b', 'db', 'good', 'read']], o: { mem: { c: ['Country IN: read 1,000,000 ×', 'Stock tea: changed 100 × per minute'], hl: [] } }, note: 'cache what is read · lock what is changed', m: ['cache / lock', '?', '?'], hub: [['rest', 'optimistic-locking'], ['sql', 'locking-deadlocks']] },
    { tag: 'CONCEPT', n: 'First level', h: 'The cache you cannot switch off',
      p: ['The first-level cache is the persistence context: the second `find` in the same `EntityManager` sends no SQL. It lives as long as the transaction and belongs to one thread, so it brings nothing between two requests. Its purpose is one object per row.',
        'It works with **ids** only. A JPQL query is always sent; the rows found are then assigned to the objects already known. And the object keeps its state: if another transaction has changed the row in the meantime, you still see the old value in the object, even though the query has just read the new one. Whoever needs the current state calls `refresh`, or locks, which we will come to.'],
      c: ['key', 'First level: per EntityManager, by id, for identity.'], on: ['a'], dim: ['l2'], f: [['a', 'db', 'good', '1 SELECT']], o: { mem: { c: ['find(IN) → SELECT', 'find(IN) → same object'], hl: [1] } }, note: 'em.find(Country.class, "IN"); em.find(Country.class, "IN");   // 1 SELECT', m: ['persistence context', '1 for 2 finds', '—'] },
    { tag: 'CONCEPT', n: 'Second level', h: 'Shared by all EntityManagers of the application',
      p: ['The second-level cache belongs to the `SessionFactory` and is optional. An entity takes part if it is marked with `@Cache(usage = …)` (Hibernate) or `@Cacheable` (JPA), and a provider is present: `hibernate-jcache` with Caffeine or Ehcache. In the program two new `EntityManager`s load the same country, and no SQL is sent.',
        'It does not store objects, but the **column values** of the row. Each context builds its own object from them, so `same object? false`, and nobody can change the object of another. Relationships are stored as ids; collections need a `@Cache` of their own. Together with it a `find` by id becomes a memory access; JPQL queries are not affected.'],
      c: ['key', 'Second level: per application, by id, stores values and not objects.'], on: ['a', 'b', 'l2'], dim: ['db'], f: [['a', 'l2', 'good', 'hit'], ['b', 'l2', 'good', 'hit']], o: { mem: { c: ['Country#IN → {India}'], hl: [0] } }, note: '@Entity @Cache(usage = CacheConcurrencyStrategy.READ_WRITE) class Country', m: ['region Country', '0 on a hit', '—'] },
    { tag: 'CONCEPT', n: 'Query cache', h: 'Remembers ids, and is discarded with every change',
      p: ['The query cache stores the result of a query under its text and parameters, for entities essentially the list of ids. The objects themselves come from the second-level cache; without it, a hit in the query cache causes one `SELECT` per id, which is N+1 through caching. It must be switched on and additionally requested for each query with a hint.',
        'The catch is shown in part 3 of the program: after a new country has been inserted, the stored result is invalid, although the new country has nothing to do with the search for India. Hibernate notes for each **table** the time of the last change, and all older results are worthless. So it is useful only for tables which practically never change, and for queries that are often repeated with the same parameters.'],
      c: ['warn', 'Every INSERT, UPDATE or DELETE in the table invalidates all its cached queries.'], on: ['l2'], bad: ['db'], f: [['db', 'l2', 'bad', 'table changed']], o: { mem: { c: ['“name = India” → [IN]', 'INSERT Nepal', '→ result worthless'], hl: [2] } }, note: 'query.setHint("org.hibernate.cacheable", true)', m: ['query cache', '0, 1 or N', '—'] },
    { tag: 'TRADE-OFF', n: 'What to cache?', h: 'Read often, change rarely, a little old is fine',
      p: ['Good candidates: countries, currencies, categories, tariffs, configuration. Bad ones: stock, balances, orders. The strategies: `READ_ONLY` for what never changes (changes throw an exception), `NONSTRICT_READ_WRITE` tolerates a short time with old values, `READ_WRITE` protects with soft locks, `TRANSACTIONAL` needs JTA.',
        'The biggest danger comes from the side: **other writers**. A SQL script, a second service, and with a local cache also the second instance of your own application change the row, and your cache does not notice it. Then you need short expiry times or a distributed cache. Bulk statements in JPQL clear the affected region, as part 4 shows. Many teams prefer Spring Cache at the service level: it stores finished DTOs and is more visible in the code.'],
      c: ['warn', 'Several instances with a local cache: each one has its own truth until expiry.'], on: ['l2'], bad: ['b'], f: [['b', 'db', 'bad', 'UPDATE past the cache']], o: { mem: { c: ['✓ countries', '✓ tariffs', '✗ stock', '✗ balances'], hl: [0, 1] } }, note: 'expiry + max size for each region', m: ['L2 region', '—', '—'],
      table: [['', 'First level', 'Second level', 'Query cache', 'Spring Cache'], ['Lives in', 'EntityManager', 'SessionFactory', 'SessionFactory', 'application or Redis'], ['Key', 'class + id', 'class + id', 'query + parameters', 'method arguments'], ['Stores', 'objects', 'column values', 'ids', 'any object'], ['Default', 'always on', 'off', 'off', 'off'], ['Invalid when', 'transaction ends', 'entity is changed', 'table is changed', 'you say so']] },
    { tag: 'PROBLEM', n: 'Lost update', h: '10 − 3 − 2 = 8',
      p: ['Two users open the same article: 10 pieces. A sells 3 and saves 7. B sells 2, still has the 10 on the screen, and saves 8. The second program does it with two `EntityManager`s: result 8, three sales have vanished. No error, since each `UPDATE` by itself is correct. This is the **lost update**.',
        'The normal isolation level `READ COMMITTED` does not prevent it: between reading and writing the other one was allowed to commit. With a browser form there are minutes in between, and no transaction in the world may stay open that long. There are three remedies: calculate in the database (`set pieces = pieces - 2`), recognise the conflict with a version, or keep the others out with a lock.'],
      c: ['warn', 'Read, calculate in Java, write back: without protection the last one wins.'], bad: ['db'], on: ['a', 'b'], f: [['a', 'db', 'good', '= 7'], ['b', 'db', 'bad', '= 8']], o: { mem: { c: ['A reads 10', 'B reads 10', 'A writes 7', 'B writes 8 ✗'], hl: [3] } }, note: 'update Counter set pieces=? where id=?   // nobody checks the old value', m: ['none', 'UPDATE … where id=?', 'nothing'] },
    { tag: 'SOLUTION', n: '@Version', h: 'The UPDATE checks whether the row is still the same',
      p: ['A field `@Version int version` is enough. When loading, the number comes along, and each `UPDATE` reads: `set pieces=?, version=? where id=? and version=?`. If someone else was faster, the number no longer matches, the statement changes **0 rows**, and Hibernate throws an `OptimisticLockException` and rolls back. In Spring it is called `ObjectOptimisticLockingFailureException`.',
        'It is “optimistic” because nobody is kept waiting: one assumes that conflicts are rare and only checks at the end. There is no lock in the database, therefore no deadlock on reading, and the time between reading and writing can be as long as desired. The type should be `int`, `long` or their wrappers; timestamps are possible, but two changes can fall into the same tick. Never set the field yourself.'],
      c: ['key', '0 rows changed = somebody was faster.'], on: ['a', 'db'], bad: ['b'], f: [['a', 'db', 'good', 'v0 → v1'], ['b', 'db', 'bad', 'where version=0']], o: { mem: { c: ['row: 7 pieces, version 1', 'B expects version 0', '→ 0 rows → exception'], hl: [2] } }, note: 'update Stock set pieces=?,version=? where id=? and version=?', m: ['optimistic', '… and version=?', 'lost updates'] },
    { tag: 'SOLUTION', n: 'After the conflict', h: 'Read again, not just try again',
      p: ['After an `OptimisticLockException` the transaction is finished and the persistence context is unusable. A retry must therefore begin **in a new transaction** and load the row again; part 3 of the program does it: 7 − 2 = 5. In Spring: `@Retryable` around, that is outside, `@Transactional`, with a small number of attempts and a short random pause.',
        'Automatic retry is only right if the operation can be repeated without a human, such as “subtract 2”. If a user has edited a text, you must ask them: show the current state, let them decide, answer with HTTP 409 or 412. For that the version must travel along to the browser and back, for example as an `ETag`. If you only load the entity again when saving, you compare the new version with itself, and the protection is gone.'],
      c: ['warn', 'The version must come from the time when the user read the data, not from a fresh load.'], on: ['b', 'db'], f: [['b', 'db', 'good', 'new attempt: v1 → v2']], o: { mem: { c: ['attempt 1: expected 0, found 1', 'attempt 2: reads 7, writes 5, version 2'], hl: [1] } }, note: 'if (dto.version() != entity.getVersion()) throw new OptimisticLockException();', m: ['retry', 'SELECT + UPDATE', '—'] },
    { tag: 'CONCEPT', n: 'Pessimistic locks', h: 'Whoever reads for changing locks the row',
      p: ['`em.find(Stock.class, 1L, LockModeType.PESSIMISTIC_WRITE)` sends `select … for update`. The row is locked until the end of the transaction; others who also want to lock or change it wait. Ordinary reading remains possible in databases with MVCC. In the program the second user has a timeout of 0, which becomes `for update nowait`, and immediately gets a `LockTimeoutException`.',
        'Always set a timeout, otherwise a request waits as long as the database permits, in PostgreSQL without limit by default. Keep the transaction short: no call to a payment service while the lock is held. And with several rows always lock in the same order, for example by ascending id, otherwise there is a deadlock. In Spring Data: `@Lock(LockModeType.PESSIMISTIC_WRITE)` on the query method.'],
      c: ['key', 'SELECT … FOR UPDATE: conflicts cannot arise, the others wait.'], on: ['a', 'db'], bad: ['b'], f: [['a', 'db', 'good', 'for update'], ['b', 'db', 'bad', 'waits / LockTimeout']], o: { mem: { c: ['row 1 locked by A', 'B: nowait → LockTimeoutException'], hl: [0] } }, note: 'select … from Stock where id=? for update nowait', m: ['pessimistic', 'select … for update', 'lost updates, by waiting'],
      table: [['LockModeType', 'Effect'], ['OPTIMISTIC', 'checks the version at the end, also when only reading'], ['OPTIMISTIC_FORCE_INCREMENT', 'raises the version even without a change'], ['PESSIMISTIC_READ', 'shared lock, for share'], ['PESSIMISTIC_WRITE', 'exclusive lock, for update'], ['PESSIMISTIC_FORCE_INCREMENT', 'exclusive lock + higher version']] },
    { tag: 'TRADE-OFF', n: 'Which one?', h: 'How often do they really collide?',
      p: ['Optimistic: no waiting, no locks, but lost work in the case of a conflict. Right for forms, master data, everything where two people rarely edit the same thing. It should be the default: `@Version` in every entity that is changed. Pessimistic: waiting, but certain success. Right for heavily contested rows, such as the last seats of a concert, or if the work cannot be repeated.',
        'Often there is a third, better way: **one atomic statement**. `update Stock set pieces = pieces - 2 where id = 1 and pieces >= 2` needs neither: the database locks only during the statement, and the number of changed rows says whether there was enough. For counters and stock this is the fastest solution. It goes past the context, though, so increase the version as well if you mix both ways.'],
      c: ['key', 'Default: @Version. Contested row: atomic UPDATE. Longer calculation: FOR UPDATE.'], on: ['db'], o: { mem: { c: ['rare conflicts → @Version', 'counter → atomic UPDATE', 'frequent + complex → FOR UPDATE'], hl: [0] } }, note: 'update Stock s set s.pieces = s.pieces - :n where s.id = :id and s.pieces >= :n', m: ['3 ways', '—', '—'],
      table: [['', 'Optimistic', 'Pessimistic', 'Atomic UPDATE'], ['Lock while thinking', 'none', 'the whole time', 'none'], ['On a conflict', 'exception, repeat', 'wait', '0 rows'], ['Deadlock possible', 'hardly', 'yes', 'hardly'], ['Over several requests', 'yes', 'no', '—'], ['Typical', 'forms', 'booking, queues', 'counters, stock']] },
    { tag: 'CASE', n: 'Aggregates', h: 'Two lines changed, one rule broken',
      p: ['Rule: an order may be at most 1,000 euros. It stands at 900. A adds a line for 80, B at the same time one for 90. Each checks 900 + own line ≤ 1,000, each inserts a **different** row, and no version clashes: result 1,070. The version of the order was not touched, since only `Line` rows arose.',
        'Hibernate increases the version of the owner when a collection it **owns** changes, but not with a `mappedBy` list. The solution: `em.find(Order.class, id, LockModeType.OPTIMISTIC_FORCE_INCREMENT)`; part 5 shows the `UPDATE` which changes only the version. Now the second one collides. So the root of the aggregate becomes the guard for rules that affect several rows.'],
      c: ['tip', 'Rules over several rows need a common version: that of the aggregate root.'], bad: ['db'], on: ['a', 'b'], f: [['a', 'db', 'good', 'line 80, order v+1'], ['b', 'db', 'bad', 'line 90 → conflict']], o: { mem: { c: ['900', '+80 (A)', '+90 (B)', '= 1070 ✗'], hl: [3] } }, note: 'update Stock set version=? where id=? and version=?   // FORCE_INCREMENT', m: ['force increment', 'UPDATE version', 'broken rules'] },
    { tag: 'CASE', n: 'SKIP LOCKED', h: 'A work queue in the table',
      p: ['Several workers fetch jobs from a table. With `for update` alone they all queue up at the same first row. `for update skip locked` skips locked rows: each worker gets others, without waiting. In JPA you set the timeout to `-2` (`LockOptions.SKIP_LOCKED` in Hibernate), in Spring Data with `@QueryHints`.',
        'With this, PostgreSQL, Oracle and MySQL 8 provide a robust little queue without any further system: fetch ten jobs, process, mark as done, commit. If the worker crashes, the locks disappear and others take over the jobs. The outbox pattern and schedulers such as JobRunr or db-scheduler use exactly this. For millions of messages per hour a broker is nevertheless the better tool.'],
      c: ['tip', 'FOR UPDATE SKIP LOCKED = many workers, one table, no waiting.'], on: ['a', 'b', 'db'], f: [['a', 'db', 'good', 'jobs 1–10'], ['b', 'db', 'good', 'jobs 11–20']], o: { mem: { c: ['1–10 locked by A', '11–20 locked by B', '21 … free'], hl: [0, 1] } }, note: 'select … from job where done = false order by id limit 10 for update skip locked', m: ['pessimistic', '… skip locked', 'double processing'] },
    { tag: 'INTERVIEW', n: 'In the interview', h: '“Optimistic or pessimistic locking?”',
      p: ['Begin with the problem, not with the annotations: “Two transactions read 10, both calculate, the second overwrites the first.” Then both solutions with the SQL: `where version = ?` and `for update`. Then the criterion: the frequency of conflicts and whether the work can be repeated. If you add the atomic `UPDATE` as a third way, you stand out from most answers.',
        'Follow-ups about the cache: “First or second level?” Scope and default. “Why does a query not hit the second-level cache?” It works by id. “When would you not use it?” With several writers or fast-changing data. A favourite trap: “Does `synchronized` solve the lost update?” Only within one JVM, and not even there if the transaction commits after the block.'],
      c: ['tip', 'Problem → two SQL statements → criterion → third way.'], on: ['a', 'b', 'db'], o: { mem: { c: ['where version = ?', 'for update', 'pieces = pieces - 2'], hl: [] } }, note: 'synchronized protects one JVM, not the database', m: ['—', '—', '—'],
      table: [['Question', 'Answer'], ['What happens on a version conflict?', '0 rows, OptimisticLockException, rollback'], ['Does READ COMMITTED prevent lost updates?', 'no'], ['What does REPEATABLE READ do in PostgreSQL?', 'the second UPDATE fails with a serialization error'], ['Is @Version changed by bulk updates?', 'no, use update versioned'], ['Where is the retry?', 'outside the transaction'], ['Is the second-level cache on by default?', 'no']] },
    { tag: 'RECAP', n: 'Rules', h: 'Caches and locks in one table',
      p: ['The first level is always there, the second only for data that are read often and changed rarely, the query cache almost never. For changes: `@Version` in every entity as a default, atomic `UPDATE` for counters, `FOR UPDATE` with a timeout for contested rows. A conflict is not a bug but a message: somebody was faster, look again.',
        'The last lesson of the module collects the performance topics that remain: how to save 10,000 rows with 400 round trips instead of 20,000, what a `StatelessSession` leaves out, and what has changed with Hibernate 6 and 7.'],
      c: ['key', '@Version everywhere; everything else for a reason.'], on: ['a', 'b', 'l2', 'db'], o: { mem: { c: ['L1', 'L2', '@Version', 'FOR UPDATE'], hl: [2] } }, note: 'next: Hibernate performance', m: ['—', '—', '—'],
      table: [['Situation', 'Means'], ['Reference data', 'second-level cache or Spring Cache with expiry'], ['Form edited by people', '@Version, 409 on a conflict'], ['Counter, stock', 'atomic UPDATE with a condition'], ['Contested, complex calculation', 'PESSIMISTIC_WRITE + timeout'], ['Rule over several rows', 'version of the root, FORCE_INCREMENT'], ['Work queue', 'FOR UPDATE SKIP LOCKED']] },
  ],
  code: { title: 'JAVA', name: 'SecondLevelCache.java', lib: 'Hibernate 7.4 with JCache (Caffeine), JPA 3.2, H2 database', note: 'First level: per EntityManager. Second level: per application. Watch when SQL is sent.', src: `import jakarta.persistence.*;
import org.hibernate.SessionFactory;
import org.hibernate.annotations.Cache;
import org.hibernate.annotations.CacheConcurrencyStrategy;
import org.hibernate.jpa.HibernatePersistenceConfiguration;
import org.hibernate.resource.jdbc.spi.StatementInspector;

@Entity
@Cache(usage = CacheConcurrencyStrategy.READ_WRITE)
class Country {
  @Id String code;
  String name;
  protected Country() { }
  Country(String code, String name) { this.code = code; this.name = name; }
}

public class Main {
  static boolean log;
  static void step(String s) { System.out.println(s); }
  static String byName(EntityManager em, String n) {
    return em.createQuery("select c from Country c where c.name = :n", Country.class)
        .setParameter("n", n).setHint("org.hibernate.cacheable", true).getSingleResult().code;
  }

  public static void main(String[] args) {
    StatementInspector inspector = sql -> { if (log) System.out.println("    SQL " + sql); return sql; };
    try (var emf = new HibernatePersistenceConfiguration("geo")
        .managedClasses(Country.class).jdbcUrl("jdbc:h2:mem:geo")
        .property("jakarta.persistence.schema-generation.database.action", "create")
        .property("hibernate.cache.region.factory_class", "jcache")
        .property("hibernate.javax.cache.missing_cache_strategy", "create")
        .property("hibernate.cache.use_query_cache", true)
        .property("hibernate.generate_statistics", true)
        .property("hibernate.session_factory.statement_inspector", inspector)
        .createEntityManagerFactory()) {
      emf.runInTransaction(em -> em.persist(new Country("IN", "India")));
      var cache = emf.getCache();
      cache.evictAll();
      log = true;

      step("1. first EntityManager: miss, then first-level hit");
      emf.runInTransaction(em -> { em.find(Country.class, "IN"); em.find(Country.class, "IN"); });
      step("2. second EntityManager: second-level hit, no SQL");
      Country[] seen = new Country[2];
      for (int i = 0; i < 2; i++) { int k = i; emf.runInTransaction(em -> seen[k] = em.find(Country.class, "IN")); }
      step("   same object? " + (seen[0] == seen[1]) + " (the cache stores values, not objects)");

      step("3. query cache: stores ids, the entities come from the second level");
      emf.runInTransaction(em -> byName(em, "India"));
      emf.runInTransaction(em -> byName(em, "India"));
      step("   any change to the table makes the result stale");
      emf.runInTransaction(em -> em.persist(new Country("NP", "Nepal")));
      emf.runInTransaction(em -> byName(em, "India"));

      step("4. a JPQL update clears the region");
      emf.runInTransaction(em -> em.createQuery("update Country c set c.name = 'Bharat' where c.code = 'IN'").executeUpdate());
      step("   in the cache: " + cache.contains(Country.class, "IN"));
      emf.runInTransaction(em -> step("   " + em.find(Country.class, "IN").name));

      log = false;
      var s = emf.unwrap(SessionFactory.class).getStatistics();
      step("second level: " + s.getSecondLevelCacheHitCount() + " hits, " + s.getSecondLevelCacheMissCount() + " misses; query cache: "
          + s.getQueryCacheHitCount() + " hits, " + s.getQueryCacheMissCount() + " misses");
    }
  }
}`, out: `1. first EntityManager: miss, then first-level hit
    SQL select c1_0.code,c1_0.name from Country c1_0 where c1_0.code=?
2. second EntityManager: second-level hit, no SQL
   same object? false (the cache stores values, not objects)
3. query cache: stores ids, the entities come from the second level
    SQL select c1_0.code,c1_0.name from Country c1_0 where c1_0.name=?
   any change to the table makes the result stale
    SQL insert into Country (name,code) values (?,?)
    SQL select c1_0.code,c1_0.name from Country c1_0 where c1_0.name=?
4. a JPQL update clears the region
    SQL update Country c1_0 set name='Bharat' where c1_0.code='IN'
   in the cache: false
    SQL select c1_0.code,c1_0.name from Country c1_0 where c1_0.code=?
   Bharat
second level: 2 hits, 2 misses; query cache: 1 hits, 2 misses` },
  codes: [{ title: 'JAVA', name: 'OptimisticAndPessimistic.java', lib: 'Hibernate 7.4 (JPA 3.2, H2 database)', note: 'Two EntityManagers play two users who edit the same row.', src: `import jakarta.persistence.*;
import java.util.Map;
import org.hibernate.jpa.HibernatePersistenceConfiguration;
import org.hibernate.resource.jdbc.spi.StatementInspector;

@Entity
class Stock {
  @Id Long id;
  int pieces;
  @Version int version;
  protected Stock() { }
  Stock(Long id, int pieces) { this.id = id; this.pieces = pieces; }
}

@Entity
class Counter {                                                // no version: the last one wins
  @Id Long id;
  int pieces;
  protected Counter() { }
  Counter(Long id, int pieces) { this.id = id; this.pieces = pieces; }
}

public class Main {
  static boolean log;
  static void step(String s) { System.out.println(s); }
  static String root(Throwable t) { while (t.getCause() != null && !(t instanceof PersistenceException && !(t instanceof RollbackException))) t = t.getCause(); return t.getClass().getSimpleName(); }

  public static void main(String[] args) {
    StatementInspector inspector = sql -> { if (log) System.out.println("    SQL " + sql); return sql; };
    try (var emf = new HibernatePersistenceConfiguration("store")
        .managedClasses(Stock.class, Counter.class).jdbcUrl("jdbc:h2:mem:store")
        .property("jakarta.persistence.schema-generation.database.action", "create")
        .property("hibernate.session_factory.statement_inspector", inspector)
        .createEntityManagerFactory()) {
      emf.runInTransaction(em -> { em.persist(new Stock(1L, 10)); em.persist(new Counter(1L, 10)); });

      step("1. without a version: a lost update");
      try (var a = emf.createEntityManager(); var b = emf.createEntityManager()) {
        a.getTransaction().begin(); b.getTransaction().begin();
        var ca = a.find(Counter.class, 1L); var cb = b.find(Counter.class, 1L);
        ca.pieces -= 3; a.getTransaction().commit();
        cb.pieces -= 2; b.getTransaction().commit();
      }
      emf.runInTransaction(em -> step("   10 - 3 - 2 = " + em.find(Counter.class, 1L).pieces));

      step("2. @Version: the second one is told");
      log = true;
      try (var a = emf.createEntityManager(); var b = emf.createEntityManager()) {
        a.getTransaction().begin(); b.getTransaction().begin();
        var sa = a.find(Stock.class, 1L); var sb = b.find(Stock.class, 1L);
        sa.pieces -= 3; a.getTransaction().commit();
        sb.pieces -= 2;
        try { b.getTransaction().commit(); } catch (RollbackException e) { step("   " + root(e)); }
      }

      step("3. retry in a NEW persistence context");
      emf.runInTransaction(em -> em.find(Stock.class, 1L).pieces -= 2);
      emf.runInTransaction(em -> { var s = em.find(Stock.class, 1L); step("   pieces " + s.pieces + ", version " + s.version); });

      step("4. pessimistic: the row is locked while reading");
      try (var a = emf.createEntityManager(); var b = emf.createEntityManager()) {
        a.getTransaction().begin(); b.getTransaction().begin();
        a.find(Stock.class, 1L, LockModeType.PESSIMISTIC_WRITE);
        try { b.find(Stock.class, 1L, LockModeType.PESSIMISTIC_WRITE, Map.of("jakarta.persistence.lock.timeout", 0)); }
        catch (PersistenceException e) { step("   second user: " + e.getClass().getSimpleName()); }
        b.getTransaction().rollback(); a.getTransaction().rollback();
      }

      step("5. FORCE_INCREMENT: protect the whole aggregate");
      emf.runInTransaction(em -> em.find(Stock.class, 1L, LockModeType.OPTIMISTIC_FORCE_INCREMENT));
    }
  }
}`, out: `1. without a version: a lost update
   10 - 3 - 2 = 8
2. @Version: the second one is told
    SQL select s1_0.id,s1_0.pieces,s1_0.version from Stock s1_0 where s1_0.id=?
    SQL select s1_0.id,s1_0.pieces,s1_0.version from Stock s1_0 where s1_0.id=?
    SQL update Stock set pieces=?,version=? where id=? and version=?
    SQL update Stock set pieces=?,version=? where id=? and version=?
   OptimisticLockException
3. retry in a NEW persistence context
    SQL select s1_0.id,s1_0.pieces,s1_0.version from Stock s1_0 where s1_0.id=?
    SQL update Stock set pieces=?,version=? where id=? and version=?
    SQL select s1_0.id,s1_0.pieces,s1_0.version from Stock s1_0 where s1_0.id=?
   pieces 5, version 2
4. pessimistic: the row is locked while reading
    SQL select s1_0.id,s1_0.pieces,s1_0.version from Stock s1_0 where s1_0.id=? for update
    SQL select s1_0.id,s1_0.pieces,s1_0.version from Stock s1_0 where s1_0.id=? for update nowait
   second user: LockTimeoutException
5. FORCE_INCREMENT: protect the whole aggregate
    SQL select s1_0.id,s1_0.pieces,s1_0.version from Stock s1_0 where s1_0.id=?
    SQL update Stock set version=? where id=? and version=?` }, { title: 'JAVA', name: 'VersionedStore.java', note: 'Plain Java: optimistic locking is a compare-and-set on the version, and a retry reads again.', src: `import java.util.*;
import java.util.function.IntUnaryOperator;

record Row(int value, int version) { }

class ConflictException extends RuntimeException {
  ConflictException(int expected, int found) { super("expected version " + expected + ", found " + found); }
}

class VersionedStore {
  private final Map<String, Row> rows = new HashMap<>();
  int writes, conflicts;
  void insert(String key, int value) { rows.put(key, new Row(value, 0)); }
  Row read(String key) { return rows.get(key); }

  // update … set value = ?, version = version + 1 where id = ? and version = ?
  synchronized int update(String key, int value, int expected) {
    Row r = rows.get(key);
    if (r == null || r.version() != expected) return 0;        // 0 rows changed
    rows.put(key, new Row(value, expected + 1));
    writes++;
    return 1;
  }
  void save(String key, int value, Row loaded) {
    if (update(key, value, loaded.version()) == 0) { conflicts++; throw new ConflictException(loaded.version(), rows.get(key).version()); }
  }
  int withRetry(String key, IntUnaryOperator change, int attempts, Runnable disturbance) {
    for (int i = 1; ; i++) {
      Row loaded = read(key);                                  // a fresh read in every attempt
      if (i == 1) disturbance.run();                           // somebody else is faster once
      try { save(key, change.applyAsInt(loaded.value()), loaded); return i; }
      catch (ConflictException e) { System.out.println("attempt " + i + ": " + e.getMessage()); if (i == attempts) throw e; }
    }
  }
}

public class Main {
  public static void main(String[] args) {
    var store = new VersionedStore();
    store.insert("tea", 10);
    int attempts = store.withRetry("tea", v -> v - 2, 3, () -> store.save("tea", 7, store.read("tea")));
    System.out.println("attempts " + attempts + ", " + store.read("tea") + ", conflicts " + store.conflicts);
    Row old = new Row(10, 0);
    try { store.save("tea", 99, old); } catch (ConflictException e) { System.out.println("stale write: " + e.getMessage()); }
  }
}`, out: `attempt 1: expected version 0, found 1
attempts 2, Row[value=5, version=2], conflicts 1
stale write: expected version 0, found 2` }],
  quiz: [['What does the second-level cache store for an entity?', ['The Java object itself', 'The SQL text', 'Its column values under class and id', 'The ResultSet'], 2, 'Each persistence context builds its own object from them.'],
    ['How does Hibernate recognise a conflict with `@Version`?', ['With a trigger', 'The UPDATE with the old version changes 0 rows', 'With a lock in the database', 'By comparing timestamps in Java'], 1, 'where id = ? and version = ? no longer matches.'],
    ['Stock is to be reduced by 1 a thousand times per second. What is best?', ['`@Version` with retry', 'The second-level cache', '`synchronized`', 'An atomic `UPDATE … set pieces = pieces - 1 where pieces > 0`'], 3, 'No reading beforehand, only a very short lock, and the row count shows success.']],
  cheat: ['L1: per EntityManager, always on. L2: per application, opt-in, by id.', 'Query cache stores ids; any change to the table invalidates it.', 'Cache only what is read often and changed rarely.', 'Lost update: READ COMMITTED does not prevent it.', '@Version: update … where version = ?; 0 rows → exception.', 'Retry in a new transaction with a fresh read.', 'PESSIMISTIC_WRITE = FOR UPDATE; always with a timeout.', 'Counters: atomic UPDATE. Queues: SKIP LOCKED.']
}),
'hibernate-performance': lesson({
  min: 25,
  learn: ['Turn on JDBC batching and check that it works', 'Log SQL and find slow statements', 'Use StatelessSession and bulk statements for mass data', 'Reduce the work of the persistence context', 'Know what bytecode enhancement does', 'Name the important changes in Hibernate 6 and 7'],
  met: ['Technique', 'Round trips', 'When'],
  boxes: [['app', 'Application', 'code', '10,000 objects'], ['pc', 'Hibernate', 'gear', 'context, batches'], ['net', 'Network', 'route', 'round trips'], ['db', 'Database', 'db', 'executes']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'ROUND TRIPS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Is Hibernate slow?',
      p: ['“We replaced Hibernate with JDBC, and now it is fast.” Usually something else was slow: N+1 queries, inserts one by one, thousands of managed objects for a table on the screen. The generation of the SQL itself costs microseconds. The first program saves 100 rows once with 103 statements and once with 7, with the same code and one different setting.',
        'This lesson collects the levers in the order in which they usually help: measure, reduce round trips, relieve the persistence context, and only then the special tools. The biggest lever, the fetch plan, had a lesson of its own. In the end there is an overview of what has changed in Hibernate 6 and 7, because half of the tips on the internet refer to version 5.'],
      c: ['key', 'Measure first: number of statements, then their duration.'], on: ['app', 'pc'], bad: ['net'], f: [['pc', 'db', 'bad', '103 ×']], o: { mem: { c: ['SEQUENCE, no batch: 103', 'SEQUENCE, batch 25: 7'], hl: [1] } }, note: 'hibernate.jdbc.batch_size=25', m: ['—', '103 → 7', 'always'] },
    { tag: 'CONCEPT', n: 'Seeing the SQL', h: 'Logging that helps, and logging that harms',
      p: ['For development: `logging.level.org.hibernate.SQL=debug` shows the statements, `org.hibernate.orm.jdbc.bind=trace` the parameters. `spring.jpa.show-sql=true` writes to standard output past the logger; avoid it. For production there is `hibernate.log_slow_query=50`: only statements above 50 ms are logged, through the category `org.hibernate.SQL_SLOW`.',
        '`hibernate.generate_statistics=true` counts sessions, statements, cache hits and loaded entities; with Micrometer they appear as metrics. Counting costs a little, writing the parameters costs a lot, and they can contain personal data, so not in production. `hibernate.use_sql_comments=true` writes the JPQL as a comment in front of the SQL, so the DBA sees which query it came from.'],
      c: ['tip', 'Development: org.hibernate.SQL. Production: log_slow_query and metrics.'], on: ['pc'], o: { mem: { c: ['org.hibernate.SQL', 'org.hibernate.orm.jdbc.bind', 'log_slow_query', 'generate_statistics'], hl: [2] } }, note: 'spring.jpa.properties.hibernate.log_slow_query=50', m: ['measure', '—', 'first'] },
    { tag: 'SOLUTION', n: 'Batching', h: 'Send 25 inserts in one packet',
      p: ['By default Hibernate sends each `INSERT` on its own. With `hibernate.jdbc.batch_size=25` it collects equal statements and sends them as a JDBC batch: one prepared statement with 25 sets of parameters, one round trip. The measurement: 100 rows need 4 packets plus 3 questions to the sequence. For the updates 101 statements become 2: one `SELECT` and one `UPDATE` that is sent in 4 packets. The statistics count prepared statements, not packets.',
        'Batches only form from **equal** statements that follow each other. If you save order, line, order, line, the text changes each time. `hibernate.order_inserts=true` and `order_updates=true` sort by entity first. Sensible sizes are 20 to 100; above that there is little gain, and memory is needed. With MySQL add `rewriteBatchedStatements=true`, with PostgreSQL `reWriteBatchedInserts=true` to the JDBC URL.'],
      c: ['key', 'batch_size + order_inserts + order_updates: three lines, a tenth of the round trips.'], on: ['pc', 'db'], f: [['pc', 'db', 'good', '4 × 25']], o: { mem: { c: ['[1–25]', '[26–50]', '[51–75]', '[76–100]'], hl: [] } }, note: 'hibernate.jdbc.batch_size=50 · hibernate.order_inserts=true · hibernate.order_updates=true', m: ['JDBC batch', '100 → 4', 'every project'] },
    { tag: 'PROBLEM', n: 'IDENTITY', h: 'Batching is switched on and does nothing',
      p: ['The same setting, but the id is `GenerationType.IDENTITY`: 100 statements for 100 rows. Hibernate must know the key immediately after `persist`, so it sends each `INSERT` at once. It switches batching off silently, without a warning. Many projects have `batch_size=50` in their configuration and have never had a single batch.',
        'Solutions: a sequence with `allocationSize` of at least the batch size, on PostgreSQL also for existing `identity` columns, as there is a sequence behind them. UUIDs from Java. Or for the mass import `JdbcTemplate.batchUpdate`, `COPY` on PostgreSQL, `LOAD DATA` on MySQL. The third program calculates it for 10,000 rows: 10,001 round trips with `IDENTITY`, 401 with sequence and batches of 50.'],
      c: ['warn', 'IDENTITY switches insert batching off without telling you. Check with a counter.'], bad: ['pc', 'net'], f: [['pc', 'db', 'bad', '100 × 1']], o: { mem: { c: ['IDENTITY: 10001', 'SEQUENCE 50 + batch 50: 401', 'UUID + batch 50: 201'], hl: [0] } }, note: 'IDENTITY, batch 25, insert         100 statements', m: ['SEQUENCE', '10001 → 401', 'mass inserts'] },
    { tag: 'CONCEPT', n: 'A loop with many rows', h: 'flush and clear in the rhythm of the batches',
      p: ['Even with batches the persistence context grows with each object: memory, and each flush compares everything. So the classic loop: every 25 or 50 objects `flush()`, then `clear()`. The first program does it. Without `clear()` you keep 100,000 entities plus snapshots, and the flushes together make a hundred million comparisons.',
        'After `clear()` everything is detached, including objects that you still need, such as the category to which all new articles refer. Use `getReference` for it in every round. Also commit in portions if the process permits: a transaction with a million rows holds locks, fills the log, and a mistake at the end rolls everything back. Spring Batch provides chunks, restart and counters for exactly this purpose.'],
      c: ['tip', 'flush() and clear() every batch_size objects; references again with getReference.'], on: ['app', 'pc'], o: { mem: { c: ['25 objects', 'flush → 1 batch', 'clear → 0 objects'], hl: [2] } }, note: 'if (i % 25 == 24) { em.flush(); em.clear(); }', m: ['flush + clear', 'the same', 'more than 1,000 rows'] },
    { tag: 'SOLUTION', n: 'Bulk statements', h: '100 rows, one statement',
      p: ['Updating 100 objects costs one `SELECT` and, with batches of 25, four packets; without batching 100 `UPDATE`s. The JPQL statement `update BySequence set v = 2` costs **one**, no matter how many rows. If the change can be expressed in SQL, this is always the fastest solution: raise prices by 3 %, mark old sessions, delete old logs. HQL can also do `insert … select`.',
        'The restrictions are known: the persistence context, callbacks, cascades and versions are bypassed. For very large amounts divide by key ranges, for example 10,000 ids each with a commit in between, so that locks are short and replicas keep up. Avoid `deleteAll()` in Spring Data for tables: it loads everything and deletes one by one; `deleteAllInBatch()` is one statement.'],
      c: ['key', 'Can it be said as one UPDATE? Then do not load objects.'], on: ['db'], dim: ['pc'], f: [['app', 'db', 'good', '1 UPDATE']], o: { mem: { c: ['objects: 101 or 2', 'bulk: 1'], hl: [1] } }, note: 'em.createQuery("update BySequence set v = 2").executeUpdate()', m: ['bulk JPQL', '1', 'the same change for many'] },
    { tag: 'CONCEPT', n: 'StatelessSession', h: 'Hibernate without a persistence context',
      p: ['A `StatelessSession` uses the mapping, but has no first-level cache, no dirty checking, no cascades, no automatic flush. Each call is a statement: `insert`, `update`, `delete`, `get`. The second program shows it: changing the object causes nothing, `update` is necessary, and two `get`s give two objects. For imports and exports this is ideal, as memory stays constant.',
        'With Hibernate 7 it has become a tool of its own: it uses the second-level cache, supports batch methods such as `insertMultiple`, and it is the basis for **Jakarta Data** repositories, whose methods are directly SQL statements without a “managed” state. Whoever is annoyed by dirty checking gets a direct model here, close to `JdbcClient`, but with the mapping of entities.'],
      c: ['key', 'StatelessSession: you say when SQL is sent; nothing happens by itself.'], on: ['app', 'db'], dim: ['pc'], v: 'Hibernate 7', f: [['app', 'db', 'good', 'insert(p)']], o: { mem: { c: ['no identity map', 'no snapshots', 'no cascades', 'update(p) by hand'], hl: [] } }, note: 'sf.inStatelessTransaction(ss -> { ss.insert(p); … ss.update(p); });', m: ['StatelessSession', '1 per call', 'import, export'] },
    { tag: 'CONCEPT', n: 'Reading a lot', h: 'readOnly, streams and fetch size',
      p: ['`setReadOnly(true)` or `@Transactional(readOnly = true)` loads without snapshots: half the memory, no comparison at the flush. In the program a change to such an object is not written. For very many rows use a stream: `getResultStream()` with `setFetchSize(100)` fetches rows in packets while you process them. After each one `detach`, so that nothing piles up: “still managed: 0”.',
        'Pay attention to the driver. PostgreSQL uses the fetch size only within a transaction (`autoCommit=false`), otherwise it loads everything at once. MySQL needs `Integer.MIN_VALUE` or `useCursorFetch=true`. Close the stream with try-with-resources, otherwise the cursor stays open. And before you optimise: 100,000 entities for a CSV export are unnecessary; a projection streams just as well.'],
      c: ['tip', 'Export: projection + stream + fetch size, in a read-only transaction.'], on: ['pc', 'db'], f: [['db', 'pc', 'good', '100 rows each']], o: { mem: { c: ['fetch 100', 'process', 'detach', 'fetch 100 …'], hl: [] } }, note: 'try (var rows = query.setFetchSize(100).getResultStream()) { rows.forEach(…); }', m: ['stream', 'rows / fetch size', 'export'] },
    { tag: 'TRADE-OFF', n: '@DynamicUpdate', h: 'All columns, or only the changed ones?',
      p: ['Normally an `UPDATE` contains all columns: `set a=?,b=?,n=?`. That looks wasteful but has advantages: one text per entity, which can be prepared in advance, cached and collected in batches. With `@DynamicUpdate` only the changed columns are listed: `update Dynamic set n=?`.',
        'It is worthwhile for wide tables, large text or JSON columns, many indexes on unchanged columns, and if two processes change different columns. It costs: the SQL is generated for each update, and there are different texts, so batches break up. In PostgreSQL an update always writes a new version of the row anyway; large TOAST values are kept if unchanged. So measure and do not sprinkle it everywhere.'],
      c: ['key', 'Default: one SQL for all. @DynamicUpdate only for wide or heavily indexed tables.'], on: ['pc', 'db'], o: { mem: { c: ['set a=?, b=?, n=?', 'set n=?'], hl: [1] } }, note: '@Entity @DynamicUpdate class Dynamic', m: ['@DynamicUpdate', 'the same', 'wide tables'] },
    { tag: 'CONCEPT', n: 'Bytecode enhancement', h: 'The build changes your entity classes',
      p: ['A Maven or Gradle plugin rewrites the entity classes during the build. This makes three things possible. **Dirty tracking**: setters remember what has changed, and comparing snapshots is no longer necessary. **Lazy attributes**: `@Basic(fetch = LAZY)` for a large text really works, and the `mappedBy` side of a `@OneToOne` can be lazy. **Association management**: both sides are kept in step, which is rather confusing and deprecated today.',
        'The price is an additional build step and classes that behave differently from the source code. For most applications it is not worthwhile. If a table has a 2 MB column, there is a simpler solution: a second entity with `@OneToOne @MapsId`, or a projection for lists. Quarkus carries out the enhancement always and automatically; there you have it without thinking about it.'],
      c: ['tip', 'First projection or a separate table; enhancement if dirty checking shows up in the profiler.'], on: ['pc'], o: { mem: { c: ['dirty tracking', 'lazy attributes', 'lazy @OneToOne'], hl: [] } }, note: '<enableDirtyTracking>true</enableDirtyTracking> <enableLazyInitialization>true</enableLazyInitialization>', m: ['enhancement', '—', 'rarely'] },
    { tag: 'VERSION', n: 'Hibernate 6', h: 'A new engine under the bonnet',
      p: ['Hibernate 6 (2022, from Spring Boot 3) reads the `ResultSet` by **position** and no longer by name, therefore the aliases such as `c1_0` and faster reading. HQL got a new parser with window functions, CTEs and set operations. Duplicates in `join fetch` are removed. The old Criteria API of Hibernate is gone, `jakarta.*` replaces `javax.*`, and types are chosen with `@JdbcTypeCode`.',
        'A change that surprises during migration: the default for sequences. A sequence of its own is now used per entity, `Customer_SEQ`, with the increment 50, instead of a common `hibernate_sequence`. Existing databases need `hibernate.id.db_structure_naming_strategy=legacy` or matching sequences, otherwise the start fails, or ids collide.'],
      c: ['warn', 'Migration 5 → 6: check sequences, implicit types and native queries.'], on: ['pc'], v: 'Hibernate 6', o: { mem: { c: ['jakarta.*', 'reads by position', 'HQL: windows, CTE', 'Entity_SEQ, 50'], hl: [3] } }, note: 'create sequence Customer_SEQ start with 1 increment by 50', m: ['6.x', '—', 'Spring Boot 3'] },
    { tag: 'VERSION', n: 'Hibernate 7', h: 'JPA 3.2 and a cleaned-up API',
      p: ['Hibernate 7 (2025, in Spring Boot 4) implements Jakarta Persistence 3.2: records as embeddables, `getSingleResultOrNull`, `union` and `cast` in JPQL, `runInTransaction` on the factory, and a configuration in Java with `PersistenceConfiguration`, which all programs in this module use. `save`, `update`, `saveOrUpdate` and `load` have been removed from `Session`; `persist`, `merge` and `getReference` remain. The licence changed from LGPL to Apache 2.',
        'Also new: `findMultiple` to load many ids at once, `@SoftDelete` with a timestamp, better restrictions for dynamic filters, and Jakarta Data repositories, checked during compilation. The 7.4 used here limits parents with a subquery when paging with a collection fetch, as you saw in the lesson on N+1. Before copying a tip, look at which version it was written for.'],
      c: ['key', 'New in 7: JPA 3.2, no save/update any more, Jakarta Data, Apache licence.'], on: ['pc'], v: 'Hibernate 7', o: { mem: { c: ['save → persist', 'update → merge', 'load → getReference', 'get → find'], hl: [] } }, note: 'emf.runInTransaction(em -> em.persist(customer));', m: ['7.x', '—', 'Spring Boot 4'],
      table: [['Version', 'JPA', 'Spring Boot', 'Watch out for'], ['5.6', '2.2 (javax)', '2.x', 'end of life'], ['6.x', '3.0 / 3.1 (jakarta)', '3.x', 'sequences, new HQL parser'], ['7.x', '3.2', '4.x', 'removed Session methods']] },
    { tag: 'CASE', n: 'An import', h: '10,000 articles: from minutes to a second',
      p: ['Starting point: a CSV import calls `repository.save(article)` in a loop, without a transaction around it. For each row that is a transaction with commit, a `SELECT` because of the assigned id (`merge`), and an `INSERT`: 30,000 round trips. Step 1: one transaction per 1,000 rows. Step 2: `Persistable` or a generated id, so that `persist` is used. Step 3: a sequence and `batch_size=50`.',
        'Now there are about 400 round trips according to the calculation in the third program. Step 4, if it still is not enough: `StatelessSession.insertMultiple` or `COPY`. The order matters: each step removes the largest remaining item, and after the third the network is no longer the bottleneck. Whoever begins with `COPY` has a second way of writing to maintain, for a gain that nobody would have needed.'],
      c: ['tip', 'Transaction → no SELECT → sequence + batch → only then special tools.'], on: ['app', 'pc', 'net', 'db'], o: { mem: { c: ['30000', '→ 20010', '→ 10010', '→ 401'], hl: [3] } }, note: 'SEQUENCE     50    50     401     200 ms', m: ['4 steps', '30000 → 401', 'import'] },
    { tag: 'RECAP', n: 'Rules', h: 'Hibernate performance in one table',
      p: ['Hibernate is as fast as the number of its round trips and the size of its persistence context. Both can be counted. Set the four properties once in every project, load projections for reading, write bulk statements for mass changes, and use `StatelessSession` or JDBC for imports. The rest is SQL: indexes and execution plans.',
        'That completes the module. You can map classes, follow an object through its states, connect entities, fetch them deliberately, query them, and protect them from simultaneous changes. The next module leaves the relational world: documents, keys, search indexes, and the question when a second kind of database is worth its price.'],
      c: ['key', 'Few round trips, small persistence context, projections for reading.'], on: ['app', 'pc', 'net', 'db'], o: { mem: { c: ['batch_size=50', 'order_inserts', 'order_updates', 'default_batch_fetch_size=50'], hl: [] } }, note: 'next: NoSQL, cache and search from Java', m: ['—', '—', '—'],
      table: [['Goal', 'Means'], ['Many inserts', 'SEQUENCE or UUID, batch_size, flush + clear'], ['The same change for many', 'bulk UPDATE'], ['Import and export', 'StatelessSession, JDBC, COPY'], ['Lists', 'projections'], ['Large result', 'stream + fetch size, readOnly'], ['Finding slow things', 'statement counter, log_slow_query'], ['Every project', 'open-in-view=false, everything LAZY']] },
  ],
  code: { title: 'JAVA', name: 'Batching.java', lib: 'Hibernate 7.4 (JPA 3.2, H2 database)', note: 'Prepared statements for 100 rows. The inserts are flushed every 25 objects, so there one statement is one packet. The 100 updates go out in one flush: one statement, sent in 4 packets.', src: `import jakarta.persistence.*;
import java.util.*;
import java.util.function.Consumer;
import org.hibernate.SessionFactory;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class ByIdentity { @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id; int v; }
@Entity
class BySequence { @Id @GeneratedValue(strategy = GenerationType.SEQUENCE) @SequenceGenerator(name = "bs", allocationSize = 50) Long id; int v; }

public class Main {
  static final int N = 100;

  static void run(String title, int batch, Class<?> type) {
    try (var emf = new HibernatePersistenceConfiguration("b")
        .managedClasses(ByIdentity.class, BySequence.class).jdbcUrl("jdbc:h2:mem:b" + batch)
        .property("jakarta.persistence.schema-generation.database.action", "create")
        .property("hibernate.jdbc.batch_size", batch)
        .property("hibernate.order_inserts", true)
        .property("hibernate.generate_statistics", true)
        .createEntityManagerFactory()) {
      var stats = emf.unwrap(SessionFactory.class).getStatistics();
      count(stats, title + ", insert", () -> emf.runInTransaction(em -> {
        try {
          for (int i = 0; i < N; i++) {
            em.persist(type.getDeclaredConstructor().newInstance());
            if (i % 25 == 24) { em.flush(); em.clear(); }      // keep the context small
          }
        } catch (ReflectiveOperationException e) { throw new IllegalStateException(e); }
      }));
      if (type == BySequence.class) {
        count(stats, title + ", update objects", () -> emf.runInTransaction(em ->
            em.createQuery("select x from BySequence x", BySequence.class).getResultList().forEach(x -> x.v = 1)));
        count(stats, title + ", update query", () -> emf.runInTransaction(em ->
            em.createQuery("update BySequence set v = 2").executeUpdate()));
      }
    }
  }

  static void count(org.hibernate.stat.Statistics stats, String title, Runnable r) {
    stats.clear();
    r.run();
    System.out.printf("%-34s %3d statements%n", title, stats.getPrepareStatementCount());
  }

  public static void main(String[] args) {
    run("IDENTITY, batch 25", 25, ByIdentity.class);
    run("SEQUENCE, no batch", 0, BySequence.class);
    run("SEQUENCE, batch 25", 25, BySequence.class);
  }
}`, out: `IDENTITY, batch 25, insert         100 statements
SEQUENCE, no batch, insert         103 statements
SEQUENCE, no batch, update objects 101 statements
SEQUENCE, no batch, update query     1 statements
SEQUENCE, batch 25, insert           7 statements
SEQUENCE, batch 25, update objects   2 statements
SEQUENCE, batch 25, update query     1 statements` },
  codes: [{ title: 'JAVA', name: 'StatelessAndDynamic.java', lib: 'Hibernate 7.4 (JPA 3.2, H2 database)', note: 'StatelessSession without a persistence context, streaming, a read-only query and @DynamicUpdate.', src: `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.*;
import org.hibernate.annotations.DynamicUpdate;
import org.hibernate.jpa.HibernatePersistenceConfiguration;
import org.hibernate.resource.jdbc.spi.StatementInspector;

@Entity
class Plain { @Id Long id; String a = "a", b = "b"; int n; }
@Entity
@DynamicUpdate
class Dynamic { @Id Long id; String a = "a", b = "b"; int n; }

public class Main {
  static boolean log;
  static void step(String s) { System.out.println(s); }

  public static void main(String[] args) {
    StatementInspector inspector = sql -> { if (log) System.out.println("    SQL " + sql); return sql; };
    try (var emf = new HibernatePersistenceConfiguration("perf")
        .managedClasses(Plain.class, Dynamic.class).jdbcUrl("jdbc:h2:mem:perf")
        .property("jakarta.persistence.schema-generation.database.action", "create")
        .property("hibernate.session_factory.statement_inspector", inspector)
        .createEntityManagerFactory()) {
      SessionFactory sf = emf.unwrap(SessionFactory.class);
      log = true;

      step("1. StatelessSession: every call is one statement, now");
      sf.inStatelessTransaction(ss -> {
        for (long i = 1; i <= 2; i++) { var p = new Plain(); p.id = i; ss.insert(p); }
        var p = ss.get(Plain.class, 1L);
        p.n = 7;                                               // nobody compares this
        step("   changed the object, no update follows by itself");
        ss.update(p);
        step("   same object twice? " + (ss.get(Plain.class, 1L) == ss.get(Plain.class, 1L)));
      });

      step("2. all columns or only the changed ones");
      sf.inTransaction(s -> { var d = new Dynamic(); d.id = 1L; s.persist(d); });
      sf.inTransaction(s -> { s.find(Plain.class, 2L).n = 1; s.find(Dynamic.class, 1L).n = 1; });

      step("3. a read-only query: no snapshots, no dirty checking");
      sf.inTransaction(s -> {
        var list = s.createSelectionQuery("from Plain order by id", Plain.class).setReadOnly(true).getResultList();
        list.get(0).a = "changed";
      });

      step("4. stream with a fetch size, clear as you go");
      sf.inTransaction(s -> {
        int[] sum = {0};
        try (var rows = s.createSelectionQuery("from Plain order by id", Plain.class).setFetchSize(100).getResultStream()) {
          rows.forEach(p -> { sum[0] += p.n; s.detach(p); });
        }
        step("   sum " + sum[0] + ", still managed: " + s.getStatistics().getEntityCount());
      });
    }
  }
}`, out: `1. StatelessSession: every call is one statement, now
    SQL insert into Plain (a,b,n,id) values (?,?,?,?)
    SQL insert into Plain (a,b,n,id) values (?,?,?,?)
    SQL select p1_0.id,p1_0.a,p1_0.b,p1_0.n from Plain p1_0 where p1_0.id=?
   changed the object, no update follows by itself
    SQL update Plain set a=?,b=?,n=? where id=?
    SQL select p1_0.id,p1_0.a,p1_0.b,p1_0.n from Plain p1_0 where p1_0.id=?
    SQL select p1_0.id,p1_0.a,p1_0.b,p1_0.n from Plain p1_0 where p1_0.id=?
   same object twice? false
2. all columns or only the changed ones
    SQL insert into Dynamic (a,b,n,id) values (?,?,?,?)
    SQL select p1_0.id,p1_0.a,p1_0.b,p1_0.n from Plain p1_0 where p1_0.id=?
    SQL select d1_0.id,d1_0.a,d1_0.b,d1_0.n from Dynamic d1_0 where d1_0.id=?
    SQL update Plain set a=?,b=?,n=? where id=?
    SQL update Dynamic set n=? where id=?
3. a read-only query: no snapshots, no dirty checking
    SQL select p1_0.id,p1_0.a,p1_0.b,p1_0.n from Plain p1_0 order by p1_0.id
4. stream with a fetch size, clear as you go
    SQL select p1_0.id,p1_0.a,p1_0.b,p1_0.n from Plain p1_0 order by p1_0.id
   sum 8, still managed: 0` }, { title: 'JAVA', name: 'RoundTripMath.java', note: 'Plain Java: what batching, IDs and network distance do to an import of 10,000 rows.', src: `import java.util.*;

public class Main {
  static int ceil(int a, int b) { return (a + b - 1) / b; }

  // round trips for an insert of \`rows\` rows
  static int trips(int rows, String ids, int allocation, int batch) {
    int forIds = ids.equals("SEQUENCE") ? ceil(rows, allocation) : 0;
    int inserts = ids.equals("IDENTITY") ? rows : ceil(rows, Math.max(1, batch));   // IDENTITY switches batching off
    return forIds + inserts + 1;                               // + commit
  }

  public static void main(String[] args) {
    int rows = 10_000;
    Object[][] cases = {{"IDENTITY", 0, 50}, {"SEQUENCE", 1, 50}, {"SEQUENCE", 50, 0}, {"SEQUENCE", 50, 50}, {"SEQUENCE", 1000, 1000}, {"UUID", 0, 50}};
    System.out.printf("%-9s %5s %5s %7s %10s%n", "ids", "alloc", "batch", "trips", "at 0.5 ms");
    for (Object[] c : cases) {
      int t = trips(rows, (String) c[0], (Integer) c[1], (Integer) c[2]);
      System.out.printf("%-9s %5d %5d %7d %7d ms%n", c[0], c[1], c[2], t, t / 2);
    }
  }
}`, out: `ids       alloc batch   trips  at 0.5 ms
IDENTITY      0    50   10001    5000 ms
SEQUENCE      1    50   10201    5100 ms
SEQUENCE     50     0   10201    5100 ms
SEQUENCE     50    50     401     200 ms
SEQUENCE   1000  1000      21      10 ms
UUID          0    50     201     100 ms` }],
  quiz: [['`batch_size=50` is set, yet each INSERT is sent individually. What is the most likely cause?', ['The driver', 'The transaction', 'The pool', '`GenerationType.IDENTITY`'], 3, 'The key is only known after the INSERT, so Hibernate switches batching off.'],
    ['What does a `StatelessSession` not have?', ['Transactions', 'Mapping', 'Dirty checking and a first-level cache', 'SQL'], 2, 'Every change needs an explicit call.'],
    ['All prices are to be raised by 3 %. What do you use?', ['A JPQL bulk `update`', 'Load all and call setters', '`saveAll`', 'A StatelessSession with a loop'], 0, 'One statement for any number of rows.']],
  cheat: ['Measure: statement counter, org.hibernate.SQL, log_slow_query.', 'batch_size=50, order_inserts, order_updates.', 'IDENTITY switches insert batching off.', 'Loop: flush() + clear() every batch.', 'Mass change: one bulk UPDATE.', 'StatelessSession: no context, no dirty checking.', 'Big reads: readOnly, stream, fetch size.', 'Hibernate 7: JPA 3.2, save/update removed, Entity_SEQ since 6.']
}),
};
