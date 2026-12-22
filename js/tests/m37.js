export default {
'jpa-entities': [
  ['m', 'What is JPA?', ['A JDBC driver', 'A specification with interfaces and annotations', 'A part of Spring', 'Another name for Hibernate'], 1, 'Hibernate and EclipseLink implement it; Spring Data JPA builds on it.'],
  ['m', 'Which import belongs to the standard and not to a product?', ['`org.hibernate.annotations.BatchSize`', '`org.springframework.data.annotation.Id`', '`jakarta.persistence.Entity`', '`org.hibernate.Session`'], 2, 'Everything below jakarta.persistence is specified by JPA.'],
  ['m', 'What does every entity need besides `@Entity`?', ['`@Table`', '`Serializable`', 'Getters and setters', 'An `@Id`'], 3, 'Without an identifier Hibernate refuses to start; the rest is optional.'],
  ['m', 'Why does an entity need a constructor without arguments?', ['Hibernate creates the object first and fills the fields afterwards', 'For serialisation', 'The specification forbids others', 'For Jackson'], 0, 'Other constructors are allowed in addition. protected is enough.'],
  ['m', 'Why should an entity class not be `final`?', ['Final classes cannot have annotations', 'Lazy proxies are generated subclasses', 'Final classes are slower', 'Because of the hash code'], 1, 'A final class cannot be extended, so references to it are loaded at once.'],
  ['m', 'Can a record be an entity?', ['Yes, since Java 16', 'Yes, since JPA 3.2', 'No, but it can be an embeddable, an id or a query result', 'Only with Lombok'], 2, 'Records are final and immutable and have no empty constructor.'],
  ['m', 'What does `@Column(length = 120)` do with a text of 200 characters?', ['It cuts it off', 'It throws before the INSERT is sent', 'It stores it in a second column', 'Nothing in Java; the database refuses the INSERT'], 3, 'It only describes the column. Use @Size for a check in Java.'],
  ['m', 'How long is a `String` column in the generated schema by default?', ['255', 'Unlimited', '100', '4000'], 0, 'varchar(255) comes from the default value of @Column(length).'],
  ['m', 'A field should not be stored. What do you write?', ['`@Ignore`', '`@Transient`', '`@Column(insertable = false)`', '`@Basic(optional = true)`'], 1, 'The Java keyword transient works as well, but also affects serialisation.'],
  ['m', 'How is an enum stored if you write nothing?', ['As its name', 'As JSON', 'As its ordinal number', 'It is refused at start-up'], 2, 'Inserting a constant in the middle then changes the meaning of old rows.'],
  ['m', 'What is a disadvantage of `EnumType.STRING`?', ['It is not portable', 'It cannot be indexed', 'The order is lost', 'Renaming a constant makes old rows unreadable'], 3, 'A migration has to rename the stored values as well.'],
  ['m', 'What does `@Embedded` do with an `Address`?', ['Its fields become columns in the table of the owner', 'It creates a table address with a foreign key', 'It stores JSON', 'It stores a serialised object'], 0, 'No join is necessary, and the address has no identity.'],
  ['m', '`city` is mapped with `length = 40` in the embeddable. You override only the name with `@AttributeOverride`. How long is the new column?', ['40', '255', '80', 'It fails at start-up'], 1, 'The override replaces the complete column definition, so repeat the length.'],
  ['m', 'What does Hibernate return for an embedded object if all its columns are `NULL`?', ['An object with null fields', 'An exception', '`null`', 'An empty Optional'], 2, 'So the calling code must expect a null address.'],
  ['m', 'What is an `AttributeConverter` for?', ['Converting entities to DTOs', 'Changing the table name', 'Calling stored procedures', 'Translating between a Java type and a column type'], 3, 'It has two methods, one per direction, for example Currency and String.'],
  ['m', 'Why does `IDENTITY` switch off insert batching?', ['The id is only known after the INSERT, so it is sent at once', 'Because it needs a table lock', 'The driver forbids it', 'It uses a different connection'], 0, 'The persistence context needs the key at persist.'],
  ['m', 'What does `allocationSize = 50` achieve?', ['50 rows per INSERT', 'One question to the sequence yields 50 ids', 'At most 50 entities per transaction', 'A cache of 50 entities'], 1, 'INCREMENT BY in the database must have the same value.'],
  ['m', 'After a restart 30 ids are missing in the table. What is this?', ['Data loss', 'A bug in the sequence', 'Normal: the rest of the reserved block was discarded', 'A failed migration'], 2, 'Generated ids are unique but not gapless.'],
  ['m', 'Which statement about `hashCode` with a generated id is right?', ['It may use the id without concern', 'It should use all fields', 'It should use the lazy collections', 'It should be constant, since the id changes at persist'], 3, 'Otherwise the object can no longer be found in a HashSet after saving.'],
  ['m', 'Which `ddl-auto` value is suitable for production?', ['`validate`', '`update`', '`create`', '`create-drop`'], 0, 'Schema changes come from Flyway or Liquibase, Hibernate only compares.'],
  ['o', `enum Level { BASIC, GOLD }
enum Later { BASIC, SILVER, GOLD }
public class Main {
    public static void main(String[] args) {
        int stored = Level.GOLD.ordinal();                 // written last year
        System.out.println(stored + " " + Later.values()[stored]);
    }
}`, ['1 GOLD', '2 GOLD', '1 SILVER', '1 BASIC'], 2, 'The number stays the same, its meaning has moved.'],
  ['o', `import java.util.*;
class E {
    Long id;
    @Override public boolean equals(Object o) { return o instanceof E e && Objects.equals(id, e.id); }
    @Override public int hashCode() { return Objects.hash(id); }
}
public class Main {
    public static void main(String[] args) {
        Set<E> set = new HashSet<>();
        E e = new E();
        set.add(e);
        e.id = 1L;                                         // persist
        System.out.println(set.contains(e) + " " + set.size());
    }
}`, ['true 1', 'false 1', 'false 0', 'true 0'], 1, 'The object sits in the bucket of its old hash code.'],
  ['o', `import java.util.*;
class E {
    Long id;
    @Override public boolean equals(Object o) { return o instanceof E e && id != null && id.equals(e.id); }
    @Override public int hashCode() { return 31; }
}
public class Main {
    public static void main(String[] args) {
        Set<E> set = new HashSet<>();
        E a = new E(), b = new E();
        set.add(a); set.add(b);
        a.id = 1L; b.id = 2L;
        System.out.println(set.contains(a) + " " + set.contains(b) + " " + set.size());
    }
}`, ['true true 2', 'false false 2', 'true false 1', 'true true 1'], 0, 'Two new objects differ, and the constant hash code survives persist.'],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Ticket {
    @Id @GeneratedValue(strategy = GenerationType.SEQUENCE) Long id;
}

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Ticket.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            emf.runInTransaction(em -> {
                var t = new Ticket();
                System.out.print(t.id + " ");
                em.persist(t);
                System.out.println(t.id);
            });
        }
    }
}`, ['null null', '1 1', '0 1', 'null 1'], 3, 'The number comes from the sequence at persist, before the INSERT.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

enum Mood { SAD, GLAD }
@Entity
class Person {
    @Id Long id;
    Mood a;
    @Enumerated(EnumType.STRING) Mood b;
}

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Person.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            emf.runInTransaction(em -> {
                var p = new Person(); p.id = 1L; p.a = Mood.GLAD; p.b = Mood.GLAD;
                em.persist(p);
            });
            emf.runInTransaction(em -> {
                Object[] r = (Object[]) em.createNativeQuery("select cast(a as varchar), cast(b as varchar) from Person").getSingleResult();
                System.out.println(r[0] + " " + r[1]);
            });
        }
    }
}`, ['GLAD GLAD', '0 GLAD', '1 GLAD', '1 1'], 2, 'Without the annotation the ordinal is stored.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Embeddable
record Address(String street, String city) { }
@Entity
class Shop {
    @Id Long id;
    @Embedded Address address;
}

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Shop.class, Address.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            emf.runInTransaction(em -> {
                var s = new Shop(); s.id = 1L; s.address = new Address(null, null);
                em.persist(s);
            });
            emf.runInTransaction(em -> System.out.println(em.find(Shop.class, 1L).address));
        }
    }
}`, ['Address[street=null, city=null]', 'null', 'Address[street=, city=]', 'An exception'], 1, 'If all columns are NULL, the embedded object is null after loading.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `// allocationSize 50, pooled optimizer: one call at the start, one more, then one per block
int rows = 200, size = 50, calls = 0, last = 0;
for (int id = 1; id <= rows; id++)
    if (id > last) { calls++; last = last == 0 ? 1 : last + size; }
System.out.println(calls);`, ['4', '200', '6', '5'], 3, 'Id 1 needs one call, then the blocks end at 51, 101, 151 and 201.'],
  ['o', `import java.lang.reflect.*;
class Customer {
    private String name;
    protected Customer() { name = "from constructor"; }
}
public class Main {
    public static void main(String[] args) throws Exception {
        Constructor<Customer> c = Customer.class.getDeclaredConstructor();
        Customer x = c.newInstance();
        Field f = Customer.class.getDeclaredField("name");
        f.setAccessible(true);
        System.out.print(f.get(x) + ", ");
        f.set(x, "from the row");
        System.out.println(f.get(x));
    }
}`, ['null, from the row', 'from the row, from the row', 'from constructor, from the row', 'An exception, since the field is private'], 2, 'This is how a mapper works: first the constructor, then the fields by reflection.'],
  ['o', `Map<String, String> columns = new TreeMap<>();
for (String field : List.of("memberSince", "name", "billingCity"))
    columns.put(field, field.replaceAll("([a-z])([A-Z])", "$1_$2").toLowerCase());
System.out.println(columns.values());`, ['[billing_city, member_since, name]', '[billingcity, membersince, name]', '[member_since, name, billing_city]', '[billing_City, member_Since, name]'], 0, 'This is what the naming strategy of Spring Boot does; the TreeMap sorts by field name.'],
  ['o', `record SeatId(String hall, int number) { }
class Main {
    public static void main(String[] args) {
        var map = new java.util.HashMap<SeatId, String>();
        map.put(new SeatId("A", 7), "balcony");
        System.out.println(map.get(new SeatId("A", 7)) + " " + map.get(new SeatId("a", 7)));
    }
}`, ['null null', 'balcony null', 'balcony balcony', 'null balcony'], 1, 'Records compare all components, exactly what a composite key needs.'],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Converter(autoApply = true)
class CurrencyConverter implements AttributeConverter<Currency, String> {
    public String convertToDatabaseColumn(Currency c) { return c == null ? null : c.getCurrencyCode().toLowerCase(); }
    public Currency convertToEntityAttribute(String s) { return s == null ? null : Currency.getInstance(s.toUpperCase()); }
}
@Entity
class Coin { @Id Long id; Currency currency; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Coin.class, CurrencyConverter.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            emf.runInTransaction(em -> { var c = new Coin(); c.id = 1L; c.currency = Currency.getInstance("INR"); em.persist(c); });
            emf.runInTransaction(em -> System.out.println(
                em.createNativeQuery("select currency from Coin").getSingleResult() + " " + em.find(Coin.class, 1L).currency));
        }
    }
}`, ['INR INR', 'inr inr', 'INR inr', 'inr INR'], 3, 'The column holds the converted form, the entity the Java type.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `java.math.BigDecimal price = new java.math.BigDecimal("19.999");
double d = 0.1 + 0.2;
System.out.println(price.setScale(2, java.math.RoundingMode.HALF_UP) + " " + (d == 0.3));`, ['20.00 false', '19.99 true', '20 false', '19.99 false'], 0, 'numeric(12,2) stores two decimals exactly; double cannot represent 0.3.'],
  ['t', 'Explain the relationship between JPA, Hibernate, Spring Data JPA and JDBC.', 'JPA is a specification: interfaces such as EntityManager, annotations such as @Entity, and the query language JPQL. Hibernate implements it and adds its own features, for example @BatchSize or StatelessSession. At the bottom Hibernate uses JDBC, so every action ends in a PreparedStatement.\nSpring Data JPA lies on top: from a repository interface it generates an implementation that calls the EntityManager. So if repository.save is slow, I look one level lower for the SQL and not in Spring. In code I prefer imports from jakarta.persistence and use Hibernate annotations deliberately, since changing the provider hardly ever happens, but the reader should see what is standard.'],
  ['t', 'Which requirements does an entity class have, and why?', 'It has @Entity and exactly one identifier, simple or composite. It needs a constructor without arguments, at least protected, because Hibernate creates the object by reflection and then fills the fields. It should not be final and should have no final methods, since lazy references are generated subclasses that override the methods.\nIt must be a normal top-level class or static nested class, not a record, because its state changes. Getters and setters are not required if @Id stands on a field: Hibernate then accesses the fields directly. I use this to leave out setters and offer domain methods such as cancel() instead.'],
  ['t', 'IDENTITY, SEQUENCE or UUID: how do you decide?', 'With IDENTITY the database assigns the number during the INSERT. Hibernate must therefore send each INSERT at persist and cannot use batches. With SEQUENCE it fetches ids in blocks, for example 50 per call, and sends the inserts bundled at the flush. So on PostgreSQL and Oracle I take SEQUENCE with allocationSize 50 and the same INCREMENT BY; on MySQL IDENTITY remains, and for mass imports I use JDBC.\nUUIDs are created in Java without the database. That is good if ids are needed before saving, if several systems generate them, or if they appear in URLs. Version 7 is approximately sorted by time and therefore friendlier to the index than version 4. They cost 16 bytes per key and foreign key.'],
  ['t', 'How do you implement `equals` and `hashCode` for entities?', 'The problem: a generated id is null before persist and has a value afterwards. If hashCode depends on it, an object in a HashSet can no longer be found after saving. Without equals, on the other hand, two objects for the same row from different persistence contexts are different.\nThree solutions. If there is a unique, immutable business key such as an ISBN, I compare it. If the constructor assigns a UUID, I compare that. With a generated id equals returns true only for non-null equal ids, and hashCode returns a constant per class. In equals I use instanceof and getters instead of getClass() and fields, because the other object can be a lazy proxy. I avoid @Data from Lombok, since it includes all fields and relationships.'],
  ['t', 'When do you use an embeddable and when an entity of its own?', 'The question is whether the thing has an identity. An address of a customer, an amount with a currency or a period are values: if two are equal, they are interchangeable, and they disappear with their owner. I map them as @Embeddable, preferably as a record. The fields lie in the table of the owner, no join is needed, and the type can check itself in the constructor.\nIf the address is shared by several customers, has a history or is referenced by others, it becomes an entity with an id and its own table. If there is a list of values per owner, @ElementCollection is possible, but when changing it Hibernate may delete and rewrite all rows, so for longer lists I prefer a child entity.'],
  ['t', 'What can go wrong with enums in entities?', 'Without an annotation the ordinal is stored. If someone sorts the constants or inserts one in the middle, old rows get a different meaning without any error. So I always write @Enumerated(EnumType.STRING). Then the order does not matter, but a constant may no longer be renamed without a migration of the data.\nNew versions of Hibernate create an enum type or a check constraint in the generated schema. A new constant is then refused by the database until a migration extends the constraint. If the database is shared with other systems, I use an AttributeConverter with a stable short code, so that Java names and stored values are independent of each other.'],
  ['t', 'Why should Hibernate not create the schema in production?', 'With ddl-auto=update Hibernate adds missing tables and columns, but it does not rename, does not remove, does not move data, and its statements are reviewed by nobody. A renamed field leads to a new empty column next to the old full one. create and create-drop delete the tables at start-up.\nI use versioned scripts with Flyway or Liquibase. They are in Git, are reviewed, run in every environment in the same order, and can contain data changes and special indexes. Hibernate runs with validate and reports at start-up if an entity does not fit the schema. For the first draft of a script I like to use the DDL that Hibernate generates.'],
  ['t', 'Field access or property access: what is the difference?', 'The position of @Id decides. If it is on a field, Hibernate reads and writes all fields directly by reflection; if it is on a getter, it uses getters and setters. Annotations on the wrong side are ignored, which leads to puzzling errors, for example a @Column length without effect.\nI use field access. The class then needs no setters which exist only for Hibernate, and logic in getters is not executed when loading. With property access a setter with a validation would run for every loaded row. If a single attribute needs the other way, @Access(AccessType.PROPERTY) can be set on it. My own code should nevertheless go through methods, since direct field access on a lazy proxy returns null.'],
  ['t', 'How do you map a money amount?', 'With BigDecimal and a column numeric(12,2) or, if many currencies are involved, more decimal places, plus a currency column. Never double, since 0.1 + 0.2 is not 0.3 and sums drift. In Java I combine both in an embeddable record Money(BigDecimal amount, Currency currency) that offers plus and rounds in one place; the currency goes through a converter to a three-letter code.\nAn alternative is a long with the smallest unit, that is paise or cents. This is compact and fast, but the number of decimals depends on the currency and must be known everywhere. With BigDecimal I compare with compareTo, because equals also compares the scale, so 1.0 and 1.00 are different.'],
  ['t', 'What does Hibernate do with your annotations at start-up?', 'It reads all entity classes, builds a metamodel with tables, columns, types and relationships, and checks it: a missing @Id, an unknown mappedBy or a duplicate column name prevents the start. From this it prepares the SQL for insert, update, delete and loading by id once per entity. If wanted, it compares the model with the schema or creates it.\nThat is why building an EntityManagerFactory is expensive, seconds in large projects, and why there is only one per application. At run time only values are filled into prepared statements. The benefit for me: many mapping errors appear when the application starts or in a single @DataJpaTest and not with the first customer.'],
  ['c', 'Column names', 'Write `class Naming` with `static String column(String field)`: camel case becomes snake case as in Spring Boot: `memberSince` → `member_since`, `name` → `name`, `billingCityCode` → `billing_city_code`. Consecutive capitals stay together: `userID` → `user_id`, `aURLPath` → `a_urlpath`. An underscore is only set between a lower-case letter or digit and a capital letter.',
    `class Naming {
    static String column(String field) { return field.toLowerCase(); }
}`,
    `checkEq("member_since", Naming.column("memberSince"), "two words");
checkEq("name", Naming.column("name"), "one word");
checkEq("billing_city_code", Naming.column("billingCityCode"), "three words");
checkEq("user_id", Naming.column("userID"), "capitals together");
checkEq("a_urlpath", Naming.column("aURLPath"), "only lower to upper");
checkEq("line2_text", Naming.column("line2Text"), "digit before a capital");`,
    `class Naming {
    static String column(String field) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < field.length(); i++) {
            char c = field.charAt(i);
            if (i > 0 && Character.isUpperCase(c)) {
                char p = field.charAt(i - 1);
                if (Character.isLowerCase(p) || Character.isDigit(p)) sb.append('_');
            }
            sb.append(Character.toLowerCase(c));
        }
        return sb.toString();
    }
}`],
  ['c', 'A pooled id generator', 'Write `class PooledIds` with the constructor `PooledIds(java.util.function.LongSupplier sequence, int size)` and `long next()`. The sequence starts at 1 and grows by `size` (1, 51, 101 …). The first value is used directly as the first id. Every later value is the **end** of a block: 51 means the ids 2 to 51. Ask the sequence only when the block is used up.',
    `import java.util.function.*;

class PooledIds {
    private final LongSupplier sequence;
    PooledIds(LongSupplier sequence, int size) { this.sequence = sequence; }
    long next() { return sequence.getAsLong(); }
}`,
    `long[] seq = {1 - 3}; int[] calls = {0};
PooledIds ids = new PooledIds(() -> { calls[0]++; return seq[0] += 3; }, 3);
List<Long> got = new ArrayList<>();
for (int i = 0; i < 7; i++) got.add(ids.next());
checkEq(List.of(1L, 2L, 3L, 4L, 5L, 6L, 7L), got, "ids without gaps");
checkEq(3, calls[0], "three calls for seven ids");
long[] s2 = {1 - 50}; int[] c2 = {0};
PooledIds big = new PooledIds(() -> { c2[0]++; return s2[0] += 50; }, 50);
for (int i = 0; i < 51; i++) big.next();
checkEq(2, c2[0], "51 ids need two calls");
checkEq(52L, big.next(), "third block starts");
long[] s3 = {101 - 10};
PooledIds later = new PooledIds(() -> s3[0] += 10, 10);
checkEq(101L, later.next(), "first value is used directly");
checkEq(102L, later.next(), "then the next block 102 to 111");`,
    `import java.util.function.*;

class PooledIds {
    private final LongSupplier sequence;
    private final int size;
    private long next, end;
    private boolean started;
    PooledIds(LongSupplier sequence, int size) { this.sequence = sequence; this.size = size; }
    long next() {
        if (!started) {
            started = true;
            next = end = sequence.getAsLong();
        } else if (next > end) {
            end = sequence.getAsLong();
            next = end - size + 1;
        }
        return next++;
    }
}`],
  ['c', 'Detect a schema mismatch', 'Write `class SchemaValidator` with `static java.util.List<String> validate(java.util.Map<String, String> entity, java.util.Map<String, String> table)`. Both maps lead from column name to type. Report in alphabetical order of the columns: `"missing column: x"` if the entity has a column that the table lacks, and `"wrong type: x is int, expected bigint"` if the types differ (ignore upper and lower case, also in names). Additional columns in the table are allowed.',
    `import java.util.*;

class SchemaValidator {
    static List<String> validate(Map<String, String> entity, Map<String, String> table) {
        List<String> errors = new ArrayList<>();
        for (String c : entity.keySet()) if (!table.containsKey(c)) errors.add("missing column: " + c);
        return errors;
    }
}`,
    `checkEq(List.of(), SchemaValidator.validate(Map.of("id", "bigint"), Map.of("ID", "BIGINT", "extra", "int")), "case and extra columns");
checkEq(List.of("missing column: email", "wrong type: id is int, expected bigint"),
    SchemaValidator.validate(Map.of("id", "bigint", "email", "varchar"), Map.of("id", "int")), "both errors, sorted");
checkEq(List.of("missing column: a", "missing column: b", "missing column: c"),
    SchemaValidator.validate(Map.of("c", "int", "a", "int", "b", "int"), Map.of()), "sorted");
checkEq(List.of(), SchemaValidator.validate(Map.of(), Map.of("x", "int")), "empty entity");`,
    `import java.util.*;

class SchemaValidator {
    static List<String> validate(Map<String, String> entity, Map<String, String> table) {
        Map<String, String> have = new TreeMap<>(String.CASE_INSENSITIVE_ORDER);
        have.putAll(table);
        List<String> errors = new ArrayList<>();
        for (Map.Entry<String, String> e : new TreeMap<>(entity).entrySet()) {
            String type = have.get(e.getKey());
            if (type == null) errors.add("missing column: " + e.getKey());
            else if (!type.equalsIgnoreCase(e.getValue())) errors.add("wrong type: " + e.getKey() + " is " + type + ", expected " + e.getValue());
        }
        return errors;
    }
}`],
],
'persistence-context': [
  ['m', 'What does the persistence context hold?', ['Open database connections', 'The managed objects and a snapshot of each', 'Prepared SQL statements', 'All rows of a table'], 1, 'An identity map for uniqueness and snapshots for dirty checking.'],
  ['m', 'Two `find` calls with the same id in one `EntityManager`: what applies?', ['Two objects, two SELECTs', 'Two objects, one SELECT', 'The same object, one SELECT', 'The same object, two SELECTs'], 2, 'The second one is answered from the identity map.'],
  ['m', 'In which state is an object after `new Account()`?', ['managed', 'detached', 'removed', 'transient'], 3, 'Hibernate does not know it yet.'],
  ['m', 'What happens to managed objects when the persistence context is closed?', ['They become detached', 'They are deleted', 'They are set to null', 'They stay managed'], 0, 'They keep their data, but nobody watches them any more.'],
  ['m', 'A loaded entity is changed in a `@Transactional` method, `save` is missing. What happens?', ['The change is lost', 'Dirty checking writes an UPDATE at the commit', 'An exception', 'An INSERT is sent'], 1, 'The object is managed, so save is not necessary.'],
  ['m', 'How does Hibernate notice a change by default?', ['It intercepts the setters', 'With database triggers', 'It compares the fields with the snapshot at the flush', 'You must report it'], 2, 'Only bytecode enhancement would record changes in the setters.'],
  ['m', 'What is the difference between flush and commit?', ['None', 'A flush ends the transaction', 'A commit sends no SQL', 'A flush sends SQL, a commit makes it final'], 3, 'After a flush a rollback can still undo everything.'],
  ['m', 'When does Hibernate flush in the mode `AUTO`?', ['Before the commit and before affected queries', 'After each setter', 'Every second', 'Only on request'], 0, 'So queries see the changes of their own transaction.'],
  ['m', '`em.persist(x)` with a sequence id: when is the `INSERT` sent?', ['Immediately', 'At the next flush', 'When the id is read', 'Never without save'], 1, 'With IDENTITY it would be sent immediately.'],
  ['m', 'What does `em.merge(x)` return for a detached `x`?', ['`x`, now managed', '`void`', 'A managed copy; `x` remains detached', '`true`'], 2, 'Changes to x after that are lost.'],
  ['m', 'A PATCH request supplies only the name. You build an entity with id and name and call `merge`. What happens?', ['Only the name changes', 'An exception', 'Nothing', 'All other columns are overwritten with null'], 3, 'merge copies every field. Load the entity and set the name instead.'],
  ['m', 'In which order does a flush send the statements?', ['INSERT, UPDATE, collections, DELETE', 'In the order of the calls', 'DELETE, INSERT, UPDATE', 'Alphabetically by table'], 0, 'So delete and insert with the same unique value fail without a flush in between.'],
  ['m', 'Where is a duplicate e-mail address reported?', ['At the constructor', 'At the flush, often only at the commit', 'At `persist`, always', 'At the next start'], 1, 'Call flush() inside the try block if you want to react to it.'],
  ['m', 'What should you do after a `PersistenceException` from the flush?', ['Repeat the flush', 'Call `clear()` and go on', 'Roll back and work with a new EntityManager', 'Ignore it'], 2, 'The state of the persistence context is undefined after an exception.'],
  ['m', 'What does `em.refresh(x)` do?', ['Writes x to the database', 'Reloads the page', 'Makes x detached', 'Reads the row again and overwrites the object'], 3, 'Local changes that have not been flushed are lost.'],
  ['m', 'A loop saves 100,000 objects and becomes slower and slower. What helps?', ['`flush()` and `clear()` every 50 objects', 'A bigger connection pool', '`refresh()` after each one', '`merge` instead of `persist`'], 0, 'Otherwise the context grows and each flush checks all objects.'],
  ['m', 'Which object may be shared between threads?', ['`EntityManager`', '`EntityManagerFactory`', 'A managed entity', 'The transaction'], 1, 'An EntityManager belongs to one unit of work.'],
  ['m', 'What does `spring.jpa.open-in-view=true` do?', ['It opens the H2 console', 'It creates database views', 'It keeps the persistence context open until the response has been written', 'It switches caching on'], 2, 'Lazy loading then works in the view, but hides queries outside the service.'],
  ['m', 'What does `@Transactional(readOnly = true)` change in Hibernate?', ['It forbids SELECT', 'It locks the rows', 'It doubles the memory', 'No automatic flush, and snapshots can be left out'], 3, 'Less memory and no accidental UPDATE.'],
  ['m', 'Which methods no longer exist in Hibernate 7?', ['`Session.save`, `update`, `saveOrUpdate`', '`persist` and `merge`', '`find` and `remove`', '`flush` and `clear`'], 0, 'Use persist for new and merge for detached objects.'],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Account { @Id Long id; int cents; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Account.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            emf.runInTransaction(em -> { var a = new Account(); a.id = 1L; a.cents = 100; em.persist(a); });
            emf.runInTransaction(em -> em.find(Account.class, 1L).cents = 150);
            emf.runInTransaction(em -> { var a = em.find(Account.class, 1L); em.detach(a); a.cents = 999; });
            emf.runInTransaction(em -> System.out.println(em.find(Account.class, 1L).cents));
        }
    }
}`, ['100', '150', '999', '0'], 1, 'The managed change is written, the detached one is lost.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Account { @Id Long id; int cents; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Account.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            var a = new Account(); a.id = 1L; a.cents = 1;
            emf.runInTransaction(em -> em.persist(a));
            a.cents = 2;
            emf.runInTransaction(em -> {
                Account m = em.merge(a);
                a.cents = 3;
                System.out.print((m == a) + " ");
            });
            emf.runInTransaction(em -> System.out.println(em.find(Account.class, 1L).cents));
        }
    }
}`, ['true 3', 'false 3', 'false 2', 'true 2'], 2, 'merge has copied the 2; the 3 only changes the detached object.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Account { @Id Long id; int cents; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Account.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .property("hibernate.generate_statistics", true)
                .createEntityManagerFactory()) {
            var stats = emf.unwrap(org.hibernate.SessionFactory.class).getStatistics();
            emf.runInTransaction(em -> { var a = new Account(); a.id = 1L; em.persist(a); });
            stats.clear();
            emf.runInTransaction(em -> {
                em.find(Account.class, 1L);
                em.find(Account.class, 1L);
                em.clear();
                em.find(Account.class, 1L);
            });
            System.out.println(stats.getPrepareStatementCount());
        }
    }
}`, ['3', '1', '0', '2'], 3, 'The second find hits the first level, clear() empties it.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Account { @Id Long id; int cents; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Account.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            emf.runInTransaction(em -> {
                var a = new Account(); a.id = 1L;
                em.persist(a);
                String q = "select count(x) from Account x";
                em.setFlushMode(FlushModeType.COMMIT);
                System.out.print(em.createQuery(q, Long.class).getSingleResult() + " ");
                em.setFlushMode(FlushModeType.AUTO);
                System.out.println(em.createQuery(q, Long.class).getSingleResult());
            });
        }
    }
}`, ['0 1', '1 1', '0 0', '1 0'], 0, 'With COMMIT the query does not flush first; with AUTO it does.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Account { @Id Long id; int cents; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Account.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .property("hibernate.generate_statistics", true)
                .createEntityManagerFactory()) {
            var stats = emf.unwrap(org.hibernate.SessionFactory.class).getStatistics();
            stats.clear();
            emf.runInTransaction(em -> {
                var a = new Account(); a.id = 1L;
                em.persist(a);
                a.cents = 5;
                a.cents = 7;
            });
            System.out.println(stats.getEntityInsertCount() + " " + stats.getEntityUpdateCount());
        }
    }
}`, ['1 0', '1 1', '1 2', '0 1'], 1, 'The INSERT uses the state at persist, one UPDATE brings the final difference.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Account { @Id Long id; int cents; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Account.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            try (var em = emf.createEntityManager()) {
                em.getTransaction().begin();
                var a = new Account(); a.id = 1L;
                em.persist(a);
                em.flush();
                em.getTransaction().rollback();
            }
            emf.runInTransaction(em -> System.out.println(em.find(Account.class, 1L)));
        }
    }
}`, ['Account@1', '0', 'null', 'An EntityNotFoundException'], 2, 'Flushed but not committed: the rollback removes the row, and find returns null.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `Map<Long, int[]> managed = new HashMap<>(), snapshot = new HashMap<>();
for (long id = 1; id <= 3; id++) { managed.put(id, new int[] {10}); snapshot.put(id, new int[] {10}); }
managed.get(1L)[0] = 20;
managed.get(2L)[0] = 20; managed.get(2L)[0] = 10;       // changed and changed back
int updates = 0;
for (long id : managed.keySet()) if (!Arrays.equals(managed.get(id), snapshot.get(id))) updates++;
System.out.println(updates);`, ['0', '2', '3', '1'], 3, 'States are compared, not setter calls: object 2 is equal to its snapshot again.'],
  ['o', `List<String> calls = List.of("delete old", "insert new", "update x");
List<String> order = List.of("insert", "update", "delete");
List<String> sql = new ArrayList<>(calls);
sql.sort(Comparator.comparingInt(s -> order.indexOf(s.split(" ")[0])));
System.out.println(sql);`, ['[insert new, update x, delete old]', '[delete old, insert new, update x]', '[update x, insert new, delete old]', '[insert new, delete old, update x]'], 0, 'This is the fixed order inside a flush.'],
  ['o', `import java.util.*;
class P { String name = "Ana", mail = "ana@x.org"; }
public class Main {
    static void merge(P from, P managed) { managed.name = from.name; managed.mail = from.mail; }
    public static void main(String[] args) {
        P row = new P();
        P request = new P(); request.name = "Anna"; request.mail = null;   // the client sent only the name
        merge(request, row);
        System.out.println(row.name + " " + row.mail);
    }
}`, ['Anna ana@x.org', 'Anna null', 'Ana null', 'Ana ana@x.org'], 1, 'merge copies all fields, including those the client did not send.'],
  ['o', `int context = 0, compared = 0;
for (int i = 1; i <= 100; i++) {
    context++;
    if (i % 25 == 0) { compared += context; }              // flush without clear
}
System.out.println(compared);`, ['100', '2500', '250', '400'], 2, '25 + 50 + 75 + 100: without clear() every flush checks all objects again.'],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Account { @Id Long id; int cents; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Account.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            var a = new Account(); a.id = 1L;
            emf.runInTransaction(em -> {
                System.out.print(em.contains(a) + " ");
                em.persist(a);
                System.out.print(em.contains(a) + " ");
                em.remove(a);
                System.out.print(em.contains(a) + " ");
            });
            boolean later = emf.callInTransaction(em -> em.contains(a));
            System.out.println(later);
        }
    }
}`, ['false true true false', 'true true false false', 'false false false false', 'false true false false'], 3, 'transient, managed, removed, and unknown to the new context.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Account { @Id Long id; int cents; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Account.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            emf.runInTransaction(em -> { var a = new Account(); a.id = 1L; a.cents = 100; em.persist(a); });
            emf.runInTransaction(em -> {
                var a = em.find(Account.class, 1L);
                em.createQuery("update Account x set x.cents = 500").executeUpdate();
                System.out.print(a.cents + " " + em.find(Account.class, 1L).cents + " ");
                em.refresh(a);
                System.out.println(a.cents);
            });
        }
    }
}`, ['100 100 500', '500 500 500', '100 500 500', '100 100 100'], 0, 'A bulk update goes past the context; find returns the known object, refresh reads again.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['t', 'Explain the entity states and the transitions between them.', 'A new object is transient: the EntityManager does not know it, and there is no row. With persist it becomes managed, and also after find or as a query result. Managed means: it is in the identity map, has a snapshot, and changes are written at the flush. With remove it is marked for deletion and the DELETE follows at the flush.\nWhen the persistence context ends, or with detach and clear, managed objects become detached. They have an id and data, but changes have no effect, and lazy relationships can no longer be loaded. With merge the state of a detached object is copied onto a managed one; the return value is managed, the argument stays detached. In Spring the change usually happens at the end of the @Transactional method.'],
  ['t', 'How does dirty checking work, and what does it cost?', 'When loading, Hibernate keeps the field values as a snapshot next to the object. At a flush it goes through all managed entities, compares each field with the snapshot, and creates an UPDATE for each difference. Setters are not intercepted; if a value is changed and changed back, nothing is sent.\nThe cost is memory for the snapshots and time for the comparison, proportional to the number of managed objects, and that for each flush, including those before queries. With a few hundred objects this is irrelevant. With tens of thousands I read with readOnly = true, use DTO projections, or clear the context regularly. Bytecode enhancement can replace the comparison by recording changes in the setters.'],
  ['t', 'What is the difference between flush and commit? Give an example where it matters.', 'A flush translates the changes in the persistence context into SQL and sends it within the running transaction. The commit ends the transaction and makes everything permanent and visible to others; it does a flush first. After a flush a rollback is still possible.\nExample: I save a user and want to answer a duplicate e-mail address with a clear message. The constraint violation does not arise at persist but at the flush, normally at the commit, which is after my method. So I call flush inside the try block, or saveAndFlush, and catch the exception there. Second example: a native query or a stored procedure should see the changes, so I flush before it.'],
  ['t', '`persist`, `merge` and `save`: when do you use which?', 'persist is for new objects: the passed object itself becomes managed, and an INSERT follows. merge is for detached objects: Hibernate loads the row, copies all fields over and returns the managed copy, so an additional SELECT and a different object. If there is no row, merge inserts one.\nsave in Spring Data decides between them: if the entity is new, persist, otherwise merge. For an entity loaded in the same transaction I need none of them, since dirty checking is enough. The typical error with merge is to build an entity from incomplete input and thereby set columns to null. For changes I therefore load the entity and set only the permitted fields.'],
  ['t', 'A colleague says: “I never called save, but the data in the table have changed.” Explain.', 'The entity was loaded within a transaction, so it was managed. Some code changed a field, perhaps only for display, such as upper case or rounding. At the commit dirty checking found the difference from the snapshot and sent an UPDATE. For Hibernate a setter on a managed entity is a request to write.\nI would search for setters on entities in read paths and change three things: read methods get readOnly = true, so there is no automatic flush; for the output I map to a DTO or record and format there; and entities get fewer setters. A test with a SQL counter that expects no UPDATE for the read path prevents a relapse.'],
  ['t', 'Why does replacing an entity by a new one with the same unique value fail?', 'I call remove for the old and persist for the new object, both within one transaction. Hibernate does not send the statements in this order but, at the flush, first all inserts, then updates, then changes to collections, and deletes at the end. So the INSERT meets the old row, and the unique constraint reports an error.\nThe simplest remedy is em.flush() after the remove, so that the DELETE is sent before. Often it is better to change the existing row instead of deleting it; then id, history and foreign keys remain. The same thing happens with collections with orphanRemoval if I call clear() and then add equal elements: there I compare old and new contents and change only the differences.'],
  ['t', 'What does `open-in-view` do, and would you leave it switched on?', 'With open-in-view Spring Boot opens an EntityManager at the beginning of the web request and closes it after the response has been written. Lazy relationships can then still be loaded in the controller or while generating JSON. It is switched on by default and is mentioned in the log with a warning.\nI switch it off. Otherwise queries run outside the service and its transaction, N+1 problems arise invisibly during serialisation, and the database connection can be occupied for longer than necessary, also while a remote service is being called. Without it a forgotten fetch fails immediately with a LazyInitializationException, in the test, and not with slow pages in production. The service then returns DTOs that are completely loaded.'],
  ['t', 'How do you process a million rows with JPA without running out of memory?', 'The persistence context keeps every loaded or saved object including its snapshot. So I limit its size: every 50 or 100 objects flush() and then clear(), together with hibernate.jdbc.batch_size of the same size. The order matters, since clear without flush throws the changes away. For reading I use a stream or pages by key with a fetch size, and detach what has been processed.\nBut first I ask whether objects are needed at all. If the change can be written as one UPDATE statement, that is by far the fastest. For imports I use JdbcTemplate.batchUpdate, a StatelessSession or COPY. And I commit in portions, so that a restart can continue and locks are not held for hours.'],
  ['t', 'Is the persistence context a cache?', 'It is called first-level cache, and it does save SELECTs when the same id is requested again. But its main purpose is a different one: it guarantees that there is only one object per row in a unit of work, so changes from different places in the code meet. And it collects the changes until the flush.\nIt differs from a real cache in several ways: it lives only as long as the transaction, belongs to one thread, cannot be switched off, and has no expiry. Queries are sent every time; only the resulting rows are assigned to the existing objects, without overwriting their state. Data shared between requests belong in the second-level cache or a cache in the service layer.'],
  ['t', 'What happens if an `EntityManager` is used by two threads?', 'It is not thread-safe. The identity map, the snapshots and the action queue are ordinary collections; two threads can damage them, and the JDBC connection behind it can only execute one conversation at a time. The errors are irregular: ConcurrentModificationException, missing updates, strange lazy errors.\nIn Spring the injected EntityManager is a proxy which leads to the context of the current thread, so a field in a singleton is fine. It becomes dangerous if I pass managed entities to another thread, for example in a parallelStream or an @Async method, and lazy loading happens there. So I pass ids or DTOs, and each thread opens its own transaction and loads what it needs.'],
  ['c', 'A mini persistence context', 'Write `class Ctx` with the constructor `Ctx(java.util.Map<Integer, String> table)` and an entity `class Item { final int id; String name; Item(int id, String name) }` (given). Methods: `Item find(int id)` (same object for the same id, `null` if unknown), `void persist(Item i)`, `void detach(Item i)`, `void flush()` and `java.util.List<String> sql()`. SQL entries: `"select 1"`, `"insert 1"`, `"update 1"`. `flush` sends all inserts first (in the order of persist), then updates of changed managed items in ascending id. A second flush without changes sends nothing.',
    `import java.util.*;

class Item { final int id; String name; Item(int id, String name) { this.id = id; this.name = name; } }

class Ctx {
    private final Map<Integer, String> table;
    private final List<String> sql = new ArrayList<>();
    Ctx(Map<Integer, String> table) { this.table = table; }
    Item find(int id) { sql.add("select " + id); return table.containsKey(id) ? new Item(id, table.get(id)) : null; }
    void persist(Item i) { sql.add("insert " + i.id); table.put(i.id, i.name); }
    void detach(Item i) { }
    void flush() { }
    List<String> sql() { return sql; }
}`,
    `Map<Integer, String> t = new TreeMap<>(Map.of(1, "tea", 2, "cup"));
Ctx c = new Ctx(t);
Item a = c.find(1);
check(a == c.find(1), "same object");
checkEq(List.of("select 1"), c.sql(), "one select");
Item b = c.find(2);
b.name = "mug"; a.name = "chai";
Item n = new Item(3, "pot"); c.persist(n);
checkEq(List.of("select 1", "select 2"), c.sql(), "persist does not insert at once");
c.flush();
checkEq(List.of("select 1", "select 2", "insert 3", "update 1", "update 2"), c.sql(), "inserts first");
checkEq("{1=chai, 2=mug, 3=pot}", t.toString(), "table");
c.flush();
checkEq(5, c.sql().size(), "nothing dirty");
c.detach(a); a.name = "lost"; n.name = "jug"; c.flush();
checkEq("{1=chai, 2=mug, 3=jug}", t.toString(), "detached change is lost, persisted item stays managed");
check(c.find(3) == n, "persisted object is managed");
check(new Ctx(t).find(9) == null, "unknown id");
Item late = new Item(4, "a"); c.persist(late); late.name = "b"; c.flush();
checkEq("b", t.get(4), "last state counts");`,
    `import java.util.*;

class Item { final int id; String name; Item(int id, String name) { this.id = id; this.name = name; } }

class Ctx {
    private final Map<Integer, String> table;
    private final Map<Integer, Item> managed = new TreeMap<>();
    private final Map<Integer, String> snapshots = new HashMap<>();
    private final Set<Item> fresh = new LinkedHashSet<>();
    private final List<String> sql = new ArrayList<>();
    Ctx(Map<Integer, String> table) { this.table = table; }
    Item find(int id) {
        Item known = managed.get(id);
        if (known != null) return known;
        sql.add("select " + id);
        if (!table.containsKey(id)) return null;
        Item i = new Item(id, table.get(id));
        managed.put(id, i);
        snapshots.put(id, i.name);
        return i;
    }
    void persist(Item i) { managed.put(i.id, i); fresh.add(i); }
    void detach(Item i) { managed.remove(i.id); snapshots.remove(i.id); fresh.remove(i); }
    void flush() {
        for (Item i : fresh) write("insert ", i);
        fresh.clear();
        for (Item i : managed.values()) if (!Objects.equals(i.name, snapshots.get(i.id))) write("update ", i);
    }
    private void write(String verb, Item i) { sql.add(verb + i.id); table.put(i.id, i.name); snapshots.put(i.id, i.name); }
    List<String> sql() { return sql; }
}`],
  ['c', 'The order of a flush', 'Write `class ActionQueue` with `void add(String kind, String target)` (kind is `"insert"`, `"update"` or `"delete"`) and `java.util.List<String> flush()`. `flush` returns the statements as `"insert a"` in the order inserts, updates, deletes, each group in the order in which they were added, and empties the queue. An object that was inserted and deleted within the same queue produces no statement at all; an update of an object that is deleted is dropped.',
    `import java.util.*;

class ActionQueue {
    private final List<String> all = new ArrayList<>();
    void add(String kind, String target) { all.add(kind + " " + target); }
    List<String> flush() { return all; }
}`,
    `ActionQueue q = new ActionQueue();
q.add("delete", "old"); q.add("insert", "new"); q.add("update", "x"); q.add("insert", "new2");
checkEq(List.of("insert new", "insert new2", "update x", "delete old"), q.flush(), "fixed order");
checkEq(List.of(), q.flush(), "queue is empty");
q.add("insert", "t"); q.add("update", "t"); q.add("delete", "t"); q.add("update", "y"); q.add("delete", "y");
checkEq(List.of("delete y"), q.flush(), "insert + delete vanish, update of a deleted one is dropped");`,
    `import java.util.*;

class ActionQueue {
    private final Set<String> inserts = new LinkedHashSet<>(), updates = new LinkedHashSet<>(), deletes = new LinkedHashSet<>();
    void add(String kind, String target) {
        switch (kind) {
            case "insert" -> inserts.add(target);
            case "update" -> updates.add(target);
            default -> {
                updates.remove(target);
                if (!inserts.remove(target)) deletes.add(target);
            }
        }
    }
    List<String> flush() {
        List<String> sql = new ArrayList<>();
        inserts.forEach(t -> sql.add("insert " + t));
        updates.forEach(t -> sql.add("update " + t));
        deletes.forEach(t -> sql.add("delete " + t));
        inserts.clear(); updates.clear(); deletes.clear();
        return sql;
    }
}`],
  ['c', 'Patch instead of merge', 'Write `class Patch` with `static java.util.Map<String, Object> apply(java.util.Map<String, Object> row, java.util.Map<String, Object> request, java.util.Set<String> allowed)`. The result is a **new** map with the row’s values in which only the keys present in the request are changed. A key that is present with the value `null` sets the column to `null`; a missing key changes nothing. Keys that are not allowed lead to an `IllegalArgumentException` with the message `"Not allowed: <key>"`.',
    `import java.util.*;

class Patch {
    static Map<String, Object> apply(Map<String, Object> row, Map<String, Object> request, Set<String> allowed) {
        for (String k : row.keySet()) row.put(k, request.get(k));     // like merge
        return row;
    }
}`,
    `Map<String, Object> row = new HashMap<>(); row.put("name", "Ana"); row.put("mail", "a@x.org"); row.put("role", "USER");
Map<String, Object> req = new HashMap<>(); req.put("name", "Anna");
Map<String, Object> out = Patch.apply(row, req, Set.of("name", "mail"));
checkEq("Anna", out.get("name"), "name changed");
checkEq("a@x.org", out.get("mail"), "missing key changes nothing");
checkEq("Ana", row.get("name"), "row itself unchanged");
req.put("mail", null);
out = Patch.apply(row, req, Set.of("name", "mail"));
check(out.containsKey("mail") && out.get("mail") == null, "explicit null");
String msg = "";
try { Patch.apply(row, Map.of("role", "ADMIN"), Set.of("name")); } catch (IllegalArgumentException e) { msg = e.getMessage(); }
checkEq("Not allowed: role", msg, "forbidden key");`,
    `import java.util.*;

class Patch {
    static Map<String, Object> apply(Map<String, Object> row, Map<String, Object> request, Set<String> allowed) {
        Map<String, Object> out = new HashMap<>(row);
        for (Map.Entry<String, Object> e : request.entrySet()) {
            if (!allowed.contains(e.getKey())) throw new IllegalArgumentException("Not allowed: " + e.getKey());
            out.put(e.getKey(), e.getValue());
        }
        return out;
    }
}`],
],
'relationships': [
  ['m', 'Which side of a bidirectional relationship is written to the database?', ['The one whose table contains the foreign key', 'The one with `mappedBy`', 'Both', 'The one saved first'], 0, 'The owning side carries @JoinColumn; the other one is a mirror.'],
  ['m', 'What does `mappedBy = "order"` mean?', ['The column is called order', 'The list is sorted by order', 'This relationship is already described by the field `order` on the other side', 'A join table is created'], 2, 'It names the Java field on the owning side, not a column.'],
  ['m', '`order.lines.add(line)`, `line.order` stays null. What is in `order_id`?', ['The id of the order', '0', 'The save fails in every case', '`NULL`'], 3, 'Only the owning side counts. With a NOT NULL column you would get an error.'],
  ['m', 'What are helper methods such as `add(Line l)` in the parent for?', ['They set both sides consistently', 'They send the SQL', 'They replace the transaction', 'JPA requires them'], 0, 'Lists in memory and the foreign key then say the same.'],
  ['m', 'What is the default fetch type of `@ManyToOne`?', ['LAZY', 'EAGER', 'It depends on the database', 'SELECT'], 1, 'So always write fetch = FetchType.LAZY explicitly.'],
  ['m', 'What is `em.getReference(Order.class, 2L)` good for?', ['It locks the row', 'It loads all lines', 'It sets a foreign key without loading the parent', 'It checks whether the row exists'], 2, 'The proxy knows only the id, and that is enough for the INSERT.'],
  ['m', 'What does `@OneToMany` without `mappedBy` and without `@JoinColumn` create?', ['Nothing', 'A foreign key in the parent', 'A foreign key in the child', 'A join table'], 3, 'Three tables for a 1:N relationship are rarely intended.'],
  ['m', 'What is the disadvantage of `@OneToMany @JoinColumn` in one direction?', ['An additional UPDATE for each child', 'It is not portable', 'It cannot be lazy', 'It needs a Set'], 0, 'The child is inserted first and then gets its foreign key from the parent.'],
  ['m', 'Why should `@ManyToMany` use a `Set`?', ['Because of the sorting', 'Removing one element otherwise deletes and rewrites all rows', 'A List is a compile error', 'A Set needs less memory'], 1, 'Without an index column a List is a bag in which rows cannot be told apart.'],
  ['m', 'Which cascade is dangerous on `@ManyToMany`?', ['`PERSIST`', '`MERGE`', '`REMOVE`', '`REFRESH`'], 2, 'It deletes shared objects that others still refer to.'],
  ['m', 'A student attends a course, and there is a grade. How do you map this?', ['`@ManyToMany` with a Map', 'The grade in Student', 'The grade in Course', 'An entity Enrolment with two `@ManyToOne`'], 3, 'A connection with properties of its own is an entity.'],
  ['m', 'What does `@MapsId` do?', ['Uses the key of the related entity as (part of) its own primary key', 'Creates a HashMap', 'Generates ids', 'Maps a map'], 0, 'With @OneToOne primary key and foreign key are the same column.'],
  ['m', 'Why is the inverse side of a `@OneToOne` loaded immediately even with LAZY?', ['It is a bug', 'Hibernate must know whether it is null or a proxy', 'Because of the cache', 'Because the table is small'], 1, 'The own row does not contain the information, so a query is needed.'],
  ['m', 'Where must you usually create the index on a foreign key yourself?', ['MySQL (InnoDB)', 'Nowhere', 'PostgreSQL and Oracle', 'Only in H2'], 2, 'InnoDB creates it automatically. Without it deleting a parent scans the child table.'],
  ['m', 'What does `@OrderBy("position")` do?', ['Sorts the list in memory after each add', 'Creates an index', 'Renumbers the rows', 'Adds ORDER BY when loading'], 3, 'In memory the order is not maintained.'],
  ['m', 'A customer has 50,000 orders. What about `customer.orders`?', ['Leave it out and query with paging', 'Load EAGER', 'Use a Set', 'Use CascadeType.ALL'], 0, 'Nobody ever needs this list completely.'],
  ['m', 'An entity with a bidirectional relationship is returned as JSON. What is the danger?', ['The ids are missing', 'An endless recursion order → lines → order', 'The dates are wrong', 'None'], 1, 'Return DTOs instead of entities.'],
  ['m', 'What does the `@JoinColumn(nullable = false)` on `Line.order` help with?', ['It makes loading lazy', 'It creates an index', 'A forgotten owning side is noticed at once', 'It cascades'], 2, 'Instead of silent NULL values you get an error at the flush.'],
  ['m', 'Which statement about unidirectional `@ManyToOne` is right?', ['It needs a join table', 'It cannot be queried from the parent', 'It is deprecated', 'It is the cheapest mapping and is often enough'], 3, 'select l from Line l where l.order.id = :id replaces the list.'],
  ['m', 'What is a correct way to protect the list of a parent?', ['The getter returns `Collections.unmodifiableList(lines)`', 'Make the list static', 'Make it `final` and public', 'Return null'], 0, 'Changes then go through add and remove, which set both sides.'],
  ['o', `import java.util.*;
class Order { List<Line> lines = new ArrayList<>(); void add(Line l) { lines.add(l); l.order = this; } }
class Line { Order order; }
public class Main {
    public static void main(String[] args) {
        Order o = new Order();
        Line a = new Line(), b = new Line();
        o.lines.add(a);
        o.add(b);
        System.out.println(o.lines.size() + " " + (a.order == o) + " " + (b.order == o));
    }
}`, ['2 true true', '1 false true', '2 false true', '2 false false'], 2, 'Only the helper sets the owning side, so only b would get a foreign key.'],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity @Table(name = "orders")
class Order { @Id Long id; @OneToMany(mappedBy = "order", cascade = CascadeType.ALL) List<Line> lines = new ArrayList<>(); }
@Entity
class Line { @Id Long id; @ManyToOne(fetch = FetchType.LAZY) Order order; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Order.class, Line.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            emf.runInTransaction(em -> {
                var o = new Order(); o.id = 1L;
                var l = new Line(); l.id = 10L;
                o.lines.add(l);
                em.persist(o);
            });
            emf.runInTransaction(em -> System.out.println(em.find(Order.class, 1L).lines.size() + " " + em.find(Line.class, 10L).order));
        }
    }
}`, ['1 null', '0 null', '1 Order', 'An exception'], 1, 'The line exists, but its owning side was never set.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity @Table(name = "orders")
class Order { @Id Long id; @OneToMany(mappedBy = "order") List<Line> lines = new ArrayList<>(); }
@Entity
class Line { @Id Long id; @ManyToOne(fetch = FetchType.LAZY) Order order; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Order.class, Line.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            emf.runInTransaction(em -> {
                var o = new Order(); o.id = 1L; em.persist(o);
                var l = new Line(); l.id = 10L; l.order = o; em.persist(l);    // only the owning side
                System.out.print(o.lines.size() + " ");
            });
            emf.runInTransaction(em -> System.out.println(em.find(Order.class, 1L).lines.size()));
        }
    }
}`, ['0 1', '1 1', '0 0', '1 0'], 0, 'The database is right, but the list in memory only after loading again.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity @Table(name = "orders")
class Order { @Id Long id; }
@Entity
class Line { @Id Long id; @ManyToOne(fetch = FetchType.LAZY) Order order; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Order.class, Line.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .property("hibernate.generate_statistics", true)
                .createEntityManagerFactory()) {
            var stats = emf.unwrap(org.hibernate.SessionFactory.class).getStatistics();
            emf.runInTransaction(em -> { var o = new Order(); o.id = 1L; em.persist(o); });
            stats.clear();
            emf.runInTransaction(em -> {
                var l = new Line(); l.id = 10L;
                l.order = em.getReference(Order.class, 1L);
                em.persist(l);
            });
            System.out.println(stats.getPrepareStatementCount());
        }
    }
}`, ['2', '3', '0', '1'], 3, 'Only the INSERT: the proxy supplies the id without a SELECT.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Tag { @Id String name; }
@Entity
class Post { @Id Long id; @ManyToMany List<Tag> tags = new ArrayList<>(); }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Post.class, Tag.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .property("hibernate.generate_statistics", true)
                .createEntityManagerFactory()) {
            var stats = emf.unwrap(org.hibernate.SessionFactory.class).getStatistics();
            emf.runInTransaction(em -> {
                var p = new Post(); p.id = 1L;
                for (String n : List.of("a", "b", "c", "d")) { var t = new Tag(); t.name = n; em.persist(t); p.tags.add(t); }
                em.persist(p);
            });
            emf.runInTransaction(em -> {
                var p = em.find(Post.class, 1L);
                p.tags.size();
                stats.clear();
                p.tags.remove(0);
                em.flush();
                System.out.println(stats.getPrepareStatementCount());
            });
        }
    }
}`, ['1', '2', '4', '3'], 2, 'One DELETE for all rows and three INSERTs for the remaining tags.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Tag { @Id String name; }
@Entity
class Post { @Id Long id; @ManyToMany Set<Tag> tags = new HashSet<>(); }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Post.class, Tag.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .property("hibernate.generate_statistics", true)
                .createEntityManagerFactory()) {
            var stats = emf.unwrap(org.hibernate.SessionFactory.class).getStatistics();
            emf.runInTransaction(em -> {
                var p = new Post(); p.id = 1L;
                for (String n : List.of("a", "b", "c", "d")) { var t = new Tag(); t.name = n; em.persist(t); p.tags.add(t); }
                em.persist(p);
            });
            emf.runInTransaction(em -> {
                var p = em.find(Post.class, 1L);
                p.tags.size();
                stats.clear();
                p.tags.remove(em.find(Tag.class, "a"));
                em.flush();
                System.out.println(stats.getPrepareStatementCount());
            });
        }
    }
}`, ['4', '1', '3', '0'], 1, 'In a Set the row (post, tag) is unique, so one DELETE is enough.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `// rows of a join table for posts and tags
Map<String, List<String>> posts = new TreeMap<>(Map.of("p1", List.of("java", "jpa"), "p2", List.of("java"), "p3", List.of()));
int rows = posts.values().stream().mapToInt(List::size).sum();
long java = posts.values().stream().filter(t -> t.contains("java")).count();
System.out.println(rows + " " + java);`, ['3 2', '4 2', '3 1', '6 2'], 0, 'One row per pair; a post without tags has none.'],
  ['o', `import java.util.*;
class Node { String name; Node parent; List<Node> kids = new ArrayList<>(); Node(String n) { name = n; }
    @Override public String toString() { return name + (parent == null ? "" : "<" + parent.name) + kids; } }
public class Main {
    public static void main(String[] args) {
        Node a = new Node("a"), b = new Node("b");
        a.kids.add(b); b.parent = a;
        System.out.println(a);
    }
}`, ['a[b]', 'StackOverflowError', 'a[b<a[b]]', 'a[b<a[]]'], 3, 'It ends because only the name of the parent is printed and not the parent itself.'],
  ['o', `class Student { long id = 7; }
class Profile { Long id; Student student; void beforeInsert() { id = student.id; } }   // @MapsId
public class Main {
    public static void main(String[] args) {
        Profile p = new Profile();
        p.student = new Student();
        System.out.print(p.id + " ");
        p.beforeInsert();
        System.out.println(p.id);
    }
}`, ['0 7', 'null 7', '7 7', 'null 0'], 1, 'With @MapsId the key comes from the related entity.'],
  ['o', `List<Integer> positions = new ArrayList<>(List.of(0, 1, 2, 3, 4));   // @OrderColumn
int updates = 0;
positions.add(0, 99);                                    // insert at the front
for (int i = 1; i < positions.size(); i++) if (positions.get(i) != i) updates++;
System.out.println(updates);`, ['1', '0', '5', '6'], 2, 'All following rows get a new index.'],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity @Table(name = "orders")
class Order { @Id Long id; @OneToMany(cascade = CascadeType.ALL) List<Line> lines = new ArrayList<>(); }
@Entity
class Line { @Id Long id; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Order.class, Line.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            emf.runInTransaction(em -> {
                var tables = em.createNativeQuery("select lower(table_name) from information_schema.tables where table_schema = 'PUBLIC' order by 1").getResultList();
                System.out.println(tables);
            });
        }
    }
}`, ['[line, orders]', '[line, orders, orders_line]', '[line_orders]', '[orders]'], 1, 'Without mappedBy and @JoinColumn a join table is created.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `List<String> lines = new ArrayList<>(List.of("tea"));
List<String> view = Collections.unmodifiableList(lines);
lines.add("cup");
System.out.print(view.size() + " ");
try { view.add("pot"); } catch (UnsupportedOperationException e) { System.out.println("refused"); }`, ['1 refused', '2 pot', '3 refused', '2 refused'], 3, 'The view follows the list but cannot be changed itself.'],
  ['t', 'What is the owning side of a relationship, and what does `mappedBy` mean?', 'In Java a relationship can have two references, in the table there is one foreign key. The owning side is the entity whose table contains this column; it has @JoinColumn, and only its field is evaluated when saving. For 1:N that is always the side with @ManyToOne. mappedBy marks the other side as a mirror and names the field of the owning side.\nThe consequence: if I only add a line to the list of the order, the line is stored with order_id NULL. So the parent class gets methods add and remove which set both sides, and the getter returns a read-only list. With optional = false the mistake is reported at once.'],
  ['t', 'How do you map a many-to-many relationship in a real project?', 'If the connection is only a connection, @ManyToMany with a @JoinTable and a Set is enough. A Set, because with a List Hibernate deletes all rows of the join table and inserts the rest again when one element is removed. No CascadeType.REMOVE, since the other objects are shared.\nIn practice the connection usually has properties: enrolled on, grade, role. Then I make it an entity, for example Enrolment, with two lazy @ManyToOne relationships and either an @EmbeddedId with @MapsId or a generated id plus a unique constraint. This gives the process a name in the domain, additional columns are easy, and queries go directly to the entity instead of through collections.'],
  ['t', 'When would you make a relationship bidirectional?', 'My default is one direction: @ManyToOne on the child, lazy. It is the cheapest mapping, and the children can be found with a query, also filtered and in pages. The list in the parent is justified if parent and children form a unit: an order and its lines are created, checked and deleted together.\nThen I take mappedBy with cascades, orphanRemoval and helper methods. I leave the list out if it can become large, for example the orders of a customer, or if it only exists because a query would be convenient that way. Each additional direction means more code to keep in step, the danger of recursion in toString and JSON, and the temptation to load too much.'],
  ['t', 'What happens in the database with a unidirectional `@OneToMany`?', 'Without further information Hibernate creates a join table with the ids of parent and child, that is three tables. For each child there are two inserts. With a List and without an order column, removing an element deletes all rows of the parent and inserts the rest again.\nWith @JoinColumn the foreign key is in the child table, but the parent manages it. Hibernate therefore inserts the child and then sets the foreign key with an additional UPDATE; with a NOT NULL column it must also be declared nullable = false. The best version remains the bidirectional one with mappedBy or just @ManyToOne: one INSERT per child that contains the foreign key from the start.'],
  ['t', 'Explain the pitfalls of `@OneToOne`.', 'Normally each side has its own id and one of them a foreign key with a unique constraint. It is better to share the primary key: the dependent entity uses @MapsId, so that primary key and foreign key are the same column. This saves an index, and both rows are found with the same id.\nThe pitfall is lazy loading. On the side with mappedBy the own row does not show whether a partner exists. Hibernate must decide between null and a proxy and therefore sends a query, even with LAZY; for a list of students one query for each. So I leave out the field on the parent side and load the profile by id when I need it, or fetch it in the same query. Often the simplest question is whether both belong in one table.'],
  ['t', 'How do you prevent endless recursion with bidirectional entities?', 'The causes are generated methods and serialisation: toString of the order prints the lines, each line prints its order. The same applies to equals and hashCode from Lombok’s @Data, and to Jackson if the controller returns the entity. Lazy collections are loaded along the way, so before the StackOverflowError there are many queries.\nI return DTOs or records from the service, containing just the fields for this response. In entities I write toString by hand with id and simple fields, and equals only with the id or a business key. @JsonIgnore or @JsonManagedReference work, but couple the database model to the API, so that every change of the entity can change the interface.'],
  ['t', '`List` or `Set` for collections in entities?', 'For @OneToMany with mappedBy a List is practical: the collection is not written, and adding an element does not require loading it. Two Lists cannot be fetched in the same query, though; Hibernate reports a MultipleBagFetchException. For @ManyToMany and other collections that Hibernate writes itself I take a Set, since a single row can then be deleted specifically.\nA Set requires correct equals and hashCode. If hashCode depends on a generated id, new objects cannot be found after persist. And before adding, Hibernate may have to load the collection to check for duplicates. If the order matters, I use @OrderBy with a column of the domain; LinkedHashSet keeps it in memory.'],
  ['t', 'How do you add a child to a parent without loading the parent?', 'I need only the foreign key. em.getReference(Order.class, id), in Spring Data getReferenceById, returns a proxy that knows its id but has not been loaded. I set it in the owning side of the child and persist the child: a single INSERT, no SELECT.\nIf the parent does not exist, the foreign-key constraint reports it at the flush, which is more reliable than a check beforehand, since it cannot be overtaken by a parallel deletion. I must not touch other properties of the proxy, otherwise it is loaded or throws EntityNotFoundException. If I need a clear 404 for the client or business rules of the parent, such as “order still open”, I do load the parent, because then the SELECT has a purpose.'],
  ['t', 'Why does a foreign key need an index, and who creates it?', 'Two operations search by the foreign key. Loading the children of a parent, that is where order_id = ?, and deleting or changing the key of a parent, where the database must check whether children still exist. Without an index both read the whole child table, and during the check locks are held for longer, which can lead to waiting and deadlocks.\nMySQL with InnoDB creates the index automatically together with the constraint. PostgreSQL, Oracle and SQL Server do not, and Hibernate does not generate one from @ManyToOne either. So I add @Index in @Table for test schemas and above all write it in the migration script. For the join table of an M:N relationship the primary key covers one direction, the other one needs its own index.'],
  ['t', 'Design the entities for an order with lines and products. Which directions and options do you choose?', 'Order has a generated id, a customer as lazy @ManyToOne, a status, and a list lines with mappedBy = "order", cascade = ALL and orphanRemoval = true, since lines do not exist without an order. Line has the lazy owning side order with optional = false, a lazy @ManyToOne to product, the quantity and the price at the time of the order.\nOrder offers addLine(product, quantity) and removeLine, which set both sides and check rules, and a read-only getter. Product knows nothing about lines, because this list would be enormous. There is no cascade to product, since products live on their own. Indexes are on order_id and product_id. For the overview page I do not load this graph but a projection with number of lines and total.'],
  ['c', 'Both sides in step', 'Write `class Team` and `class Player` (fields `final String name`, both with a constructor `(String name)`). `Team`: `void add(Player p)`, `void remove(Player p)`, `java.util.List<Player> players()` (read-only). `Player`: `Team team()`. After every call both sides are consistent: a player who is added to another team leaves the old one; adding twice changes nothing; removing a player of another team changes nothing.',
    `import java.util.*;

class Team {
    final String name; private final List<Player> players = new ArrayList<>();
    Team(String name) { this.name = name; }
    void add(Player p) { players.add(p); }
    void remove(Player p) { players.remove(p); }
    List<Player> players() { return players; }
}
class Player {
    final String name; Team team;
    Player(String name) { this.name = name; }
    Team team() { return team; }
}`,
    `Team red = new Team("red"), blue = new Team("blue");
Player ana = new Player("Ana"), ben = new Player("Ben");
red.add(ana); red.add(ben); red.add(ana);
checkEq(2, red.players().size(), "no duplicates");
check(ana.team() == red, "owning side is set");
blue.add(ana);
checkEq(1, red.players().size(), "left the old team");
check(ana.team() == blue && blue.players().contains(ana), "moved");
red.remove(ana);
check(ana.team() == blue, "removing from the wrong team changes nothing");
blue.remove(ana);
check(ana.team() == null && blue.players().isEmpty(), "removed on both sides");
boolean refused = false;
try { red.players().add(ana); } catch (UnsupportedOperationException e) { refused = true; }
check(refused, "the getter is read-only");`,
    `import java.util.*;

class Team {
    final String name; private final List<Player> players = new ArrayList<>();
    Team(String name) { this.name = name; }
    void add(Player p) {
        if (p.team == this) return;
        if (p.team != null) p.team.remove(p);
        players.add(p);
        p.team = this;
    }
    void remove(Player p) {
        if (p.team != this) return;
        players.remove(p);
        p.team = null;
    }
    List<Player> players() { return Collections.unmodifiableList(players); }
}
class Player {
    final String name; Team team;
    Player(String name) { this.name = name; }
    Team team() { return team; }
}`],
  ['c', 'SQL for a changed Set', 'Write `class JoinTable` with `static java.util.List<String> diff(int owner, java.util.Set<String> before, java.util.Set<String> now)`. It returns the statements that turn the old rows into the new ones: first `"delete (1, x)"` for removed elements, then `"insert (1, y)"` for added ones, each alphabetically. Unchanged elements cause no statement.',
    `import java.util.*;

class JoinTable {
    static List<String> diff(int owner, Set<String> before, Set<String> now) {
        List<String> sql = new ArrayList<>();
        sql.add("delete all " + owner);
        for (String s : now) sql.add("insert (" + owner + ", " + s + ")");
        return sql;
    }
}`,
    `checkEq(List.of("delete (1, b)"), JoinTable.diff(1, Set.of("a", "b", "c"), Set.of("a", "c")), "one removed");
checkEq(List.of("delete (2, a)", "delete (2, b)", "insert (2, x)", "insert (2, y)"), JoinTable.diff(2, Set.of("b", "a"), Set.of("y", "x")), "deletes first, sorted");
checkEq(List.of(), JoinTable.diff(3, Set.of("a"), Set.of("a")), "no change");
checkEq(List.of("insert (4, k)"), JoinTable.diff(4, Set.of(), Set.of("k")), "new");`,
    `import java.util.*;

class JoinTable {
    static List<String> diff(int owner, Set<String> before, Set<String> now) {
        List<String> sql = new ArrayList<>();
        for (String s : new TreeSet<>(before)) if (!now.contains(s)) sql.add("delete (" + owner + ", " + s + ")");
        for (String s : new TreeSet<>(now)) if (!before.contains(s)) sql.add("insert (" + owner + ", " + s + ")");
        return sql;
    }
}`],
  ['c', 'From flat rows to objects', 'A join returns flat rows. Write `record Row(int orderId, String customer, String item)`, `record Order(int id, String customer, java.util.List<String> items)` and `class Mapper` with `static java.util.List<Order> toOrders(java.util.List<Row> rows)`. One order per id, in the order of first appearance; `item == null` (left join without lines) gives an empty list.',
    `import java.util.*;

record Row(int orderId, String customer, String item) { }
record Order(int id, String customer, List<String> items) { }
class Mapper {
    static List<Order> toOrders(List<Row> rows) {
        List<Order> out = new ArrayList<>();
        for (Row r : rows) out.add(new Order(r.orderId(), r.customer(), List.of(String.valueOf(r.item()))));
        return out;
    }
}`,
    `List<Order> got = Mapper.toOrders(List.of(new Row(7, "Ana", "tea"), new Row(3, "Ben", null), new Row(7, "Ana", "cup"), new Row(7, "Ana", "tea")));
checkEq(2, got.size(), "one object per order");
checkEq(new Order(7, "Ana", List.of("tea", "cup", "tea")), got.get(0), "items collected, duplicates stay");
checkEq(new Order(3, "Ben", List.of()), got.get(1), "order without lines");
checkEq(List.of(), Mapper.toOrders(List.of()), "no rows");`,
    `import java.util.*;

record Row(int orderId, String customer, String item) { }
record Order(int id, String customer, List<String> items) { }
class Mapper {
    static List<Order> toOrders(List<Row> rows) {
        Map<Integer, Order> byId = new LinkedHashMap<>();
        for (Row r : rows) {
            Order o = byId.computeIfAbsent(r.orderId(), id -> new Order(id, r.customer(), new ArrayList<>()));
            if (r.item() != null) o.items().add(r.item());
        }
        return List.copyOf(byId.values());
    }
}`],
],
'cascade-orphan-fetch': [
  ['m', 'What does `cascade` on a relationship determine?', ['When the data are loaded', 'Which EntityManager operations are passed on to the related objects', 'In which order rows are sorted', 'How long objects are cached'], 1, 'Loading is a matter of fetch; the two are independent.'],
  ['m', 'What is the default for `cascade`?', ['`ALL`', '`PERSIST`', 'None at all', '`MERGE`'], 2, 'Without a cascade you must call persist for each child.'],
  ['m', 'Which operations does `CascadeType.ALL` include?', ['Only PERSIST and REMOVE', 'PERSIST, MERGE, REMOVE', 'All SQL statements', 'PERSIST, MERGE, REMOVE, REFRESH, DETACH'], 3, 'orphanRemoval is a separate attribute and not part of it.'],
  ['m', 'Where is `CascadeType.ALL` right?', ['From an order to its lines', 'From a line to its order', 'From an order to the customer', 'Between posts and tags'], 0, 'Only for children that cannot exist without the parent.'],
  ['m', 'What does `cascade = REMOVE` on `@ManyToOne` cause?', ['Nothing', 'Deleting a child also deletes the parent', 'Deleting the parent sets NULL', 'A compile error'], 1, 'With further cascades even the siblings disappear.'],
  ['m', 'What is the difference between `REMOVE` and `orphanRemoval`?', ['None', 'orphanRemoval is faster', 'orphanRemoval also deletes a child that is taken out of the collection', 'REMOVE works only for lists'], 2, 'REMOVE takes effect only when the parent itself is deleted.'],
  ['m', '`cart.items = new ArrayList<>()` with `orphanRemoval`. What happens at the flush?', ['All items are deleted', 'Nothing', 'The items get a NULL key', 'An exception: the collection is no longer referenced'], 3, 'Hibernate’s own collection must stay; use clear() and addAll().'],
  ['m', 'What does “object references an unsaved transient instance” mean?', ['A foreign key points to a new object that was not persisted', 'The session is closed', 'The id exists twice', 'The table is missing'], 0, 'Persist it first, use getReference, or cascade if it is a private child.'],
  ['m', '`em.remove(cart.items.get(0))` has no effect, the item survives. Why?', ['remove needs an id', 'The managed cart still contains it, and cascade PERSIST makes it managed again', 'Deletes run at night', 'A flush is missing'], 1, 'Take the item out of the list instead.'],
  ['m', 'What is the default fetch type of `@OneToMany`?', ['EAGER', 'JOIN', 'LAZY', 'None'], 2, 'Collections are lazy, single references are eager by default.'],
  ['m', 'What does a lazy proxy know without a query?', ['Everything', 'The name of the table and all columns', 'Nothing', 'The id of the entity'], 3, 'The foreign key was in the row of the owner.'],
  ['m', 'What is a Hibernate proxy technically?', ['An object of a generated subclass', 'A JDK proxy for an interface', 'A copy of the row', 'A database view'], 0, 'So the entity class must not be final.'],
  ['m', 'Direct field access `proxy.name` on an uninitialised proxy returns …', ['the loaded name', '`null`', 'an exception', 'the id'], 1, 'Only method calls are intercepted. Use getters.'],
  ['m', 'When does a `LazyInitializationException` arise?', ['When the table is empty', 'When a query returns two rows', 'On access to something not loaded after the persistence context was closed', 'When the proxy is loaded twice'], 2, 'Within an open context the access would simply send a query.'],
  ['m', 'Which is a good remedy for it?', ['`FetchType.EAGER`', '`open-in-view=true`', '`enable_lazy_load_no_trans=true`', '`join fetch` in the query of this use case'], 3, 'Or a DTO or an entity graph. The others only hide the problem.'],
  ['m', 'What happens to an `EAGER` reference in a JPQL query without a fetch?', ['It is loaded with an additional SELECT', 'It is ignored', 'It becomes a join', 'It becomes lazy'], 0, 'JPQL is translated literally, then the missing objects are loaded.'],
  ['m', 'How do you compare types in `equals` of an entity?', ['`getClass() == o.getClass()`', '`o instanceof Author`', '`o.toString()`', 'With the name of the class'], 1, 'A proxy is a subclass, so getClass() differs.'],
  ['m', 'Does a JPQL `delete from Cart c` respect the JPA cascades?', ['Yes, always', 'Only REMOVE', 'No, only rules in the database such as ON DELETE CASCADE', 'Only with orphanRemoval'], 2, 'Bulk statements go past the persistence context.'],
  ['m', 'A parent has 100,000 log entries and is to be deleted. What is suitable?', ['`cascade = REMOVE`', '`orphanRemoval`', 'A loop with `em.remove`', '`ON DELETE CASCADE` or a bulk delete'], 3, 'JPA would load all entries and delete them one by one.'],
  ['m', 'How do you check whether a relationship has been loaded?', ['`Hibernate.isInitialized(x)`', '`x != null`', '`x.getClass() == null`', '`em.contains(x)`'], 0, 'The standard has PersistenceUnitUtil.isLoaded for the same purpose.'],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Cart { @Id Long id; @OneToMany(mappedBy = "cart", cascade = CascadeType.ALL, orphanRemoval = true) List<Item> items = new ArrayList<>(); }
@Entity
class Item { @Id Long id; @ManyToOne(fetch = FetchType.LAZY) Cart cart; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Cart.class, Item.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            emf.runInTransaction(em -> {
                var c = new Cart(); c.id = 1L;
                for (long i = 1; i <= 3; i++) { var it = new Item(); it.id = i; it.cart = c; c.items.add(it); }
                em.persist(c);
            });
            emf.runInTransaction(em -> em.find(Cart.class, 1L).items.remove(0));
            emf.runInTransaction(em -> System.out.println(em.createQuery("select count(i) from Item i", Long.class).getSingleResult()));
        }
    }
}`, ['3', '0', '2', '1'], 2, 'orphanRemoval deletes the item that was taken out of the list.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Cart { @Id Long id; @OneToMany(mappedBy = "cart", cascade = CascadeType.ALL) List<Item> items = new ArrayList<>(); }
@Entity
class Item { @Id Long id; @ManyToOne(fetch = FetchType.LAZY) Cart cart; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Cart.class, Item.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            emf.runInTransaction(em -> {
                var c = new Cart(); c.id = 1L;
                for (long i = 1; i <= 3; i++) { var it = new Item(); it.id = i; it.cart = c; c.items.add(it); }
                em.persist(c);
            });
            emf.runInTransaction(em -> em.find(Cart.class, 1L).items.remove(0));
            emf.runInTransaction(em -> System.out.println(em.find(Cart.class, 1L).items.size()));
        }
    }
}`, ['3', '2', '0', 'An exception'], 0, 'Without orphanRemoval the list is only a mirror; the row keeps its foreign key.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Cart { @Id Long id; @OneToMany(mappedBy = "cart", cascade = CascadeType.ALL) List<Item> items = new ArrayList<>(); }
@Entity
class Item { @Id Long id; @ManyToOne(fetch = FetchType.LAZY) Cart cart; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Cart.class, Item.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            emf.runInTransaction(em -> {
                var c = new Cart(); c.id = 1L;
                var it = new Item(); it.id = 5L; it.cart = c; c.items.add(it);
                em.persist(c);
            });
            emf.runInTransaction(em -> {
                var c = em.find(Cart.class, 1L);
                em.remove(c.items.get(0));                             // still in the list
            });
            emf.runInTransaction(em -> System.out.println(em.find(Item.class, 5L) != null));
        }
    }
}`, ['false', 'null', 'An exception', 'true'], 3, 'The cascade PERSIST from the managed cart takes the removal back at the flush.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Author { @Id private Long id; public Long getId() { return id; } void setId(Long i) { id = i; } String name() { return "n" + id; } }
@Entity
class Book { @Id Long id; @ManyToOne(fetch = FetchType.LAZY) Author author; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Book.class, Author.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            emf.runInTransaction(em -> {
                var a = new Author(); a.setId(1L); em.persist(a);
                var b = new Book(); b.id = 9L; b.author = a; em.persist(b);
            });
            emf.runInTransaction(em -> {
                var a = em.find(Book.class, 9L).author;
                System.out.print(org.hibernate.Hibernate.isInitialized(a) + " ");
                a.getId();
                System.out.print(org.hibernate.Hibernate.isInitialized(a) + " ");
                a.name();
                System.out.println(org.hibernate.Hibernate.isInitialized(a));
            });
        }
    }
}`, ['false true true', 'false false true', 'true true true', 'false false false'], 1, 'The id is known to the proxy; any other method loads the row.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Author { @Id Long id; @OneToMany(mappedBy = "author") List<Book> books = new ArrayList<>(); }
@Entity
class Book { @Id Long id; @ManyToOne(fetch = FetchType.LAZY) Author author; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Author.class, Book.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            emf.runInTransaction(em -> { var a = new Author(); a.id = 1L; em.persist(a); });
            var a = emf.callInTransaction(em -> em.find(Author.class, 1L));
            var b = emf.callInTransaction(em -> { var x = em.find(Author.class, 1L); x.books.size(); return x; });
            for (var x : List.of(a, b))
                try { System.out.print(x.books.size() + " "); }
                catch (org.hibernate.LazyInitializationException e) { System.out.print("lazy "); }
            System.out.println();
        }
    }
}`, ['0 0', 'lazy lazy', 'lazy 0', '0 lazy'], 2, 'The second collection was loaded while the context was open.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Cart { @Id @GeneratedValue Long id; }
@Entity
class Note { @Id @GeneratedValue Long id; @ManyToOne Cart cart; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Note.class, Cart.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            try {
                emf.runInTransaction(em -> { var n = new Note(); n.cart = new Cart(); em.persist(n); });
                System.out.println("saved");
            } catch (RuntimeException e) {
                Throwable t = e;
                while (t.getCause() != null) t = t.getCause();
                System.out.println(t.getClass().getSimpleName().startsWith("Transient"));
            }
        }
    }
}`, ['saved', 'false', 'nothing', 'true'], 3, 'The new cart has no row to which the foreign key could point.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `class Author { String name; String getName() { return name; } }
class Proxy extends Author {
    private Author target;
    @Override String getName() { if (target == null) { target = new Author(); target.name = "Jane"; } return target.name; }
}
public class Main {
    public static void main(String[] args) {
        Author a = new Proxy();
        System.out.print(a.name + " " + a.getName() + " " + a.name);
        System.out.println();
    }
}`, ['null Jane null', 'null Jane Jane', 'Jane Jane Jane', 'null null null'], 0, 'The field of the proxy itself stays empty, even after loading.'],
  ['o', `class Animal { }
class Dog extends Animal { }
class AnimalProxy extends Animal { final Animal target = new Dog(); }
public class Main {
    public static void main(String[] args) {
        Animal a = new AnimalProxy();
        System.out.print((a instanceof Dog) + " ");
        Animal real = a instanceof AnimalProxy p ? p.target : a;     // Hibernate.unproxy
        System.out.println(real instanceof Dog);
    }
}`, ['true true', 'false true', 'false false', 'true false'], 1, 'The proxy is a subclass of Animal and not of Dog.'],
  ['o', `import java.util.*;
class Item { boolean managed = true, removed; }
class Cart { List<Item> items = new ArrayList<>(); }
public class Main {
    static void flush(Cart c) { for (Item i : c.items) i.removed = false; }     // cascade PERSIST
    public static void main(String[] args) {
        Cart c = new Cart(); Item a = new Item(), b = new Item();
        c.items.add(a); c.items.add(b);
        a.removed = true;                                  // em.remove(a)
        b.removed = true; c.items.remove(b);
        flush(c);
        System.out.println(a.removed + " " + b.removed);
    }
}`, ['true true', 'true false', 'false true', 'false false'], 2, 'Only the item that was also taken out of the list stays deleted.'],
  ['o', `// statements for em.remove(parent) with cascade REMOVE, children not loaded yet
int children = 40;
int select = 1 + 1;                       // parent, children
int delete = children + 1;
System.out.println(select + delete);`, ['3', '42', '41', '43'], 3, 'The children are loaded with one SELECT but deleted one at a time.'],
  ['o', `Map<String, String> defaults = new TreeMap<>(Map.of("ManyToOne", "EAGER", "OneToOne", "EAGER", "OneToMany", "LAZY", "ManyToMany", "LAZY"));
System.out.println(defaults.entrySet().stream().filter(e -> e.getValue().equals("EAGER")).map(Map.Entry::getKey).toList());`, ['[ManyToOne, OneToOne]', '[OneToMany, ManyToMany]', '[OneToOne]', '[ManyToMany, ManyToOne]'], 0, 'Everything that ends in One is eager by default.'],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Parent { @Id Long id; @OneToMany(mappedBy = "parent", cascade = CascadeType.ALL, orphanRemoval = true) List<Child> kids = new ArrayList<>(); }
@Entity
class Child { @Id Long id; @ManyToOne(fetch = FetchType.LAZY) Parent parent; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Parent.class, Child.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            emf.runInTransaction(em -> {
                var p = new Parent(); p.id = 1L;
                var c = new Child(); c.id = 1L; c.parent = p; p.kids.add(c);
                em.persist(p);
            });
            for (int way = 1; way <= 2; way++) {
                int w = way;
                try {
                    emf.runInTransaction(em -> { var p = em.find(Parent.class, 1L); if (w == 1) p.kids = new ArrayList<>(); else p.kids.clear(); });
                    System.out.print("ok ");
                } catch (RuntimeException e) { System.out.print("error "); }
            }
            System.out.println();
        }
    }
}`, ['ok ok', 'error ok', 'ok error', 'error error'], 1, 'The managed collection must not be replaced, but it may be emptied.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['t', 'Explain the cascade types and when you use them.', 'A cascade passes an operation on the EntityManager from one entity to related ones: PERSIST when saving, MERGE for detached objects, REMOVE when deleting, REFRESH and DETACH correspondingly, ALL means all five. By default nothing is passed on. It says nothing about loading, that is the task of fetch.\nI decide by lifetime. If the child belongs only to this parent, as an order line to an order, I take ALL together with orphanRemoval. For independent or shared objects, such as customer, product or tags, I take none. I never put a cascade on @ManyToOne, since otherwise deleting a line would delete the order. In terms of domain-driven design: cascades end at the border of the aggregate.'],
  ['t', 'What is the difference between `CascadeType.REMOVE` and `orphanRemoval = true`?', 'CascadeType.REMOVE reacts to one event: the parent is deleted with em.remove, and the operation is passed on to the children. If a child is only taken out of the collection, nothing happens, or, for a unidirectional relationship, the foreign key becomes NULL.\norphanRemoval covers this second case as well: a child that is no longer referenced by its parent is deleted. That fits private children such as order lines, for which removing from the list means deletion. It excludes moving a child to another parent. In addition the collection must never be replaced by a new one, otherwise Hibernate reports an exception; I call clear() and addAll() or provide methods in the parent.'],
  ['t', 'What is a lazy proxy, and which traps does it have?', 'With a lazy @ManyToOne Hibernate does not load the related entity but sets an object of a generated subclass that knows only the id. The first call of a method other than the id getter loads the row and delegates from then on. For collections Hibernate uses its own implementations such as PersistentBag.\nTraps: the class must not be final. Field access is not intercepted, so other.name returns null and other.getName() the value; this matters in equals. getClass() returns the subclass, so I use instanceof. A proxy for an abstract type is not an instance of the concrete subclass, for which there is Hibernate.unproxy. And after the persistence context is closed, access ends in a LazyInitializationException.'],
  ['t', 'How do you deal with a `LazyInitializationException`?', 'First I read what it says: which collection or entity was not loaded, and where the access happens. Usually it is in the controller, the JSON serialisation or a toString, after the transaction in the service has ended. So the service returns something that is not completely loaded for this purpose.\nThe remedy is a fetch plan for this use case: join fetch in the query, an entity graph on the repository method, or a DTO that I build within the transaction. I do not switch to EAGER, because then every other use of the entity pays for it. open-in-view and hibernate.enable_lazy_load_no_trans remove the message, but lead to hidden queries outside the transaction and usually to N+1.'],
  ['t', 'Why should all relationships be `LAZY`?', 'Because one can add but not take away. A lazy relationship can be fetched in each query if it is needed. An eager one is loaded with every use of the entity, even where only the name is displayed, and it continues transitively: line, order, customer, address. With JPQL it is worse, since Hibernate first executes the query and then sends a separate SELECT for each eager reference, that is N+1 without any loop in the code.\nThe defaults do not follow this recommendation: @ManyToOne and @OneToOne are EAGER. So I write fetch = LAZY there explicitly, and an ArchUnit test can enforce it. The exception is the mappedBy side of a @OneToOne, which cannot be lazy without bytecode enhancement; I leave it out.'],
  ['t', 'Deleting an entity via the repository has no effect. How do you proceed?', 'I look at the SQL log: is a DELETE sent at all? If not, the typical cause is a managed parent whose collection still contains the object. At the flush the cascade PERSIST goes through this collection and makes the removed child managed again; the deletion is cancelled without a message. The solution is to remove it from the list of the parent, with orphanRemoval, instead of deleting it separately.\nOther causes: no transaction, or a rollback because of a later exception; the entity was detached or had another id; a @SoftDelete or @SQLDelete turns the DELETE into an UPDATE; or the DELETE happens and the same data are inserted again later in the flush. The order of the statements in the log distinguishes these cases.'],
  ['t', 'JPA cascade or `ON DELETE CASCADE` in the database?', 'With the JPA cascade Hibernate loads the children and deletes each one with its own statement. Callbacks such as @PreRemove run, versions are checked, the persistence context and the second-level cache stay correct. That suits aggregates with a few children. For thousands it is slow and needs memory.\nWith ON DELETE CASCADE the database does it with one statement, also when somebody deletes with SQL or a bulk JPQL statement. But Hibernate notices nothing: objects already loaded remain in the context, and callbacks do not run. With @OnDelete I can declare the rule in the mapping. I use the database variant for mass data such as logs and history and the JPA variant for real aggregates. For important data I consider a status instead of deletion.'],
  ['t', 'How do you exchange all children of a parent according to a form?', 'I load the parent with its children in the transaction. The new state comes as DTOs, some with an id, some without. Then I compare: children whose id is missing in the form are removed from the list, and orphanRemoval deletes them; existing ones get their new values; those without an id are created and added via the helper method. At the commit just the necessary INSERT, UPDATE and DELETE statements arise.\nI avoid two shortcuts. Setting a new list leads to an exception because of the missing reference to the managed collection. clear() followed by adding everything works, but deletes and inserts all rows, changes the ids, and can violate unique constraints, as inserts are sent before deletes. A version on the parent protects against two simultaneous edits.'],
  ['t', 'What does the term aggregate have to do with JPA mappings?', 'An aggregate is a group of objects that is changed as a unit and has one root through which everything goes: the order with its lines. That gives a rule for the annotations. Inside the aggregate I use cascade ALL, orphanRemoval, helper methods in the root, and only the root gets a repository and usually a @Version. Outside I refer to other aggregates with a lazy @ManyToOne without a cascade or simply with their id.\nThe advantage: it is predictable which rows an operation touches, transactions are small, and locks are short. If everything is connected with cascades, a merge of a customer can go through half the database. Small aggregates also make it easier to move a part into a module or service of its own later.'],
  ['t', 'What does `open-in-view` have to do with lazy loading, and how do you migrate a project away from it?', 'With open-in-view the persistence context stays open until the response has been written. Lazy relationships can therefore be loaded in the controller and by Jackson, and no exception shows that a fetch is missing. The queries run outside the service transaction, often as N+1, and hold a connection.\nTo get rid of it I first set it to false in the tests and in one environment. Every LazyInitializationException then marks a place without a fetch plan. I go through them one by one: display cases get a DTO projection, others a join fetch or an entity graph. In parallel I count the statements of the most important endpoints. When the tests are green, I switch it off in production. Controllers then no longer return entities, which also decouples the interface from the schema.'],
  ['c', 'Changes to a child list', 'A form sends the new state of the lines. Write `record Line(Integer id, String item)`, `record Plan(java.util.List<Line> insert, java.util.List<Line> update, java.util.List<Integer> delete)` and `class LineSync` with `static Plan plan(java.util.List<Line> old, java.util.List<Line> now)`. `id == null` → insert; known id with a different text → update; ids missing in `now` → delete (ascending). An unknown id throws an `IllegalArgumentException` with the message `"Unknown line: 9"`.',
    `import java.util.*;

record Line(Integer id, String item) { }
record Plan(List<Line> insert, List<Line> update, List<Integer> delete) { }
class LineSync {
    static Plan plan(List<Line> old, List<Line> now) {
        return new Plan(now, List.of(), old.stream().map(Line::id).toList());      // delete all, insert all
    }
}`,
    `List<Line> old = List.of(new Line(3, "pot"), new Line(1, "tea"), new Line(2, "cup"));
Plan p = LineSync.plan(old, List.of(new Line(1, "tea"), new Line(2, "mug"), new Line(null, "lid")));
checkEq(List.of(new Line(null, "lid")), p.insert(), "insert");
checkEq(List.of(new Line(2, "mug")), p.update(), "update only changed ones");
checkEq(List.of(3), p.delete(), "delete");
checkEq(List.of(1, 2, 3), LineSync.plan(old, List.of()).delete(), "ascending");
String msg = "";
try { LineSync.plan(old, List.of(new Line(9, "x"))); } catch (IllegalArgumentException e) { msg = e.getMessage(); }
checkEq("Unknown line: 9", msg, "unknown id");
Plan same = LineSync.plan(old, old);
check(same.insert().isEmpty() && same.update().isEmpty() && same.delete().isEmpty(), "no change");`,
    `import java.util.*;

record Line(Integer id, String item) { }
record Plan(List<Line> insert, List<Line> update, List<Integer> delete) { }
class LineSync {
    static Plan plan(List<Line> old, List<Line> now) {
        Map<Integer, Line> rest = new TreeMap<>();
        for (Line l : old) rest.put(l.id(), l);
        List<Line> insert = new ArrayList<>(), update = new ArrayList<>();
        for (Line l : now) {
            if (l.id() == null) { insert.add(l); continue; }
            Line before = rest.remove(l.id());
            if (before == null) throw new IllegalArgumentException("Unknown line: " + l.id());
            if (!before.equals(l)) update.add(l);
        }
        return new Plan(insert, update, List.copyOf(rest.keySet()));
    }
}`],
  ['c', 'A lazy reference', 'Write `class Lazy<T>` with the constructor `Lazy(Object id, java.util.function.Supplier<T> loader)` and the methods `Object id()` (never loads), `boolean loaded()`, `T get()` (loads once, also if the result is `null`) and `void close()`. After `close()` an already loaded value is still available; otherwise `get()` throws an `IllegalStateException` with the message `"no session: 7"` (with the id).',
    `import java.util.function.*;

class Lazy<T> {
    private final Object id; private final Supplier<T> loader;
    Lazy(Object id, Supplier<T> loader) { this.id = id; this.loader = loader; }
    Object id() { return id; }
    boolean loaded() { return false; }
    T get() { return loader.get(); }
    void close() { }
}`,
    `int[] n = {0};
Lazy<String> a = new Lazy<>(7, () -> { n[0]++; return "Jane"; });
checkEq(7, a.id(), "id"); check(!a.loaded() && n[0] == 0, "id does not load");
checkEq("Jane", a.get(), "value"); a.get();
checkEq(1, n[0], "loaded once"); check(a.loaded(), "loaded");
a.close(); checkEq("Jane", a.get(), "still available after close");
Lazy<String> b = new Lazy<>(7, () -> "x"); b.close();
String msg = "";
try { b.get(); } catch (IllegalStateException e) { msg = e.getMessage(); }
checkEq("no session: 7", msg, "closed before loading");
int[] m = {0};
Lazy<String> c = new Lazy<>(1, () -> { m[0]++; return null; });
c.get(); c.get();
checkEq(1, m[0], "null is remembered as well");`,
    `import java.util.function.*;

class Lazy<T> {
    private final Object id; private final Supplier<T> loader;
    private T value; private boolean loaded, closed;
    Lazy(Object id, Supplier<T> loader) { this.id = id; this.loader = loader; }
    Object id() { return id; }
    boolean loaded() { return loaded; }
    T get() {
        if (!loaded) {
            if (closed) throw new IllegalStateException("no session: " + id);
            value = loader.get();
            loaded = true;
        }
        return value;
    }
    void close() { closed = true; }
}`],
  ['c', 'What does a delete reach?', 'Write `class Cascade` with `static java.util.Set<String> deleted(String start, java.util.Map<String, java.util.List<String>> remove)`. The map contains for each entity those to which `REMOVE` is passed on. Return all deleted entities including the start in alphabetical order. The relationships can contain cycles.',
    `import java.util.*;

class Cascade {
    static Set<String> deleted(String start, Map<String, List<String>> remove) {
        Set<String> out = new TreeSet<>(remove.getOrDefault(start, List.of()));
        out.add(start);
        return out;
    }
}`,
    `Map<String, List<String>> safe = Map.of("order", List.of("line1", "line2"));
checkEq("[line1, line2, order]", Cascade.deleted("order", safe).toString(), "children");
checkEq("[line1]", Cascade.deleted("line1", safe).toString(), "nothing upwards");
Map<String, List<String>> bad = Map.of("customer", List.of("order1", "order2"), "order1", List.of("line1", "customer"), "order2", List.of("line2", "customer"), "line1", List.of("order1"));
checkEq("[customer, line1, line2, order1, order2]", Cascade.deleted("line1", bad).toString(), "a cascade on ManyToOne deletes everything");
checkEq("[x]", Cascade.deleted("x", Map.of("x", List.of("x"))).toString(), "self-reference");`,
    `import java.util.*;

class Cascade {
    static Set<String> deleted(String start, Map<String, List<String>> remove) {
        Set<String> out = new TreeSet<>();
        Deque<String> todo = new ArrayDeque<>(List.of(start));
        while (!todo.isEmpty()) {
            String e = todo.pop();
            if (out.add(e)) todo.addAll(remove.getOrDefault(e, List.of()));
        }
        return out;
    }
}`],
],
'n-plus-one': [
  ['m', 'What is the N+1 problem?', ['N tables with one row', 'One query for the list and one more per element', 'N users with one connection', 'One query with N joins'], 1, 'The number of statements grows with the number of rows.'],
  ['m', 'Why does a slow-query log not show N+1?', ['It is switched off', 'It only shows errors', 'Each single statement is fast', 'Because the queries are cached'], 2, 'The time is spent on the many round trips.'],
  ['m', '50 orders, for each `order.lines.size()` (lazy). How many statements?', ['1', '2', '50', '51'], 3, 'One for the orders, one per collection.'],
  ['m', 'What is the difference between `join` and `join fetch`?', ['`join fetch` also loads the relationship', '`join` is faster', '`join fetch` is only for native SQL', 'None'], 0, 'With a plain join the collection remains lazy, and N+1 as well.'],
  ['m', 'Why `left join fetch` instead of `join fetch`?', ['It is faster', 'Parents without children are kept', 'It avoids duplicates', 'It is required for lists'], 1, 'An inner join removes authors without books from the result.'],
  ['m', 'What does `@BatchSize(size = 25)` do with 100 lazy collections?', ['1 query', '100 queries', '4 queries', '25 queries'], 2, 'Each query loads up to 25 collections with an IN list.'],
  ['m', 'Which setting is a good safety net for the whole project?', ['`open-in-view=true`', '`FetchType.EAGER`', '`ddl-auto=update`', '`hibernate.default_batch_fetch_size=50`'], 3, 'Every forgotten fetch then costs only N/50 statements.'],
  ['m', 'What is best for a list that only shows name and number of books?', ['A DTO projection with `count` and `group by`', '`join fetch` of all books', 'EAGER', 'A loop with `size()`'], 0, 'One statement, no entity, no snapshot.'],
  ['m', 'A `@ManyToOne` is `EAGER`. What does `select b from Book b` do?', ['A join to the author', 'The query and then a SELECT per missing author', 'It loads nothing of the author', 'It throws an exception'], 1, 'JPQL is translated literally. EAGER helps only with em.find.'],
  ['m', 'Two `List` collections in one `join fetch`: what happens?', ['It works without problems', 'Only the first is loaded', 'A `MultipleBagFetchException`', 'The second becomes lazy'], 2, 'The rows of the product cannot be assigned to two bags.'],
  ['m', 'You change both lists into `Set`. What about the problem?', ['It is solved', 'The query becomes faster', 'It returns wrong objects', 'The exception is gone, but the product of rows remains'], 3, '50 offers and 50 reviews still give 2,500 rows per shop.'],
  ['m', 'What did Hibernate 5 and 6 do with `join fetch` of a collection plus `setMaxResults(20)`?', ['They loaded all rows and cut the page in memory', 'They limited the parents with a subquery', 'They refused the query', 'They returned 20 rows'], 0, 'Warning HHH90003004. Hibernate 7.4 writes a subquery with a limit.'],
  ['m', 'What is a safe way for pages with collections in every version?', ['EAGER', 'First the ids of the page, then the objects with `join fetch … where id in`', 'A bigger heap', '`distinct`'], 1, 'Or page the parents and leave the collections to batch fetching.'],
  ['m', 'How many to-one relationships can be fetched in one query without danger?', ['Exactly one', 'None', 'Any number, since the number of rows stays the same', 'At most two'], 2, 'Only to-many relationships multiply rows.'],
  ['m', 'What does an `@EntityGraph(attributePaths = "books")` on a repository method do?', ['It draws a diagram', 'It creates an index', 'It changes the mapping permanently', 'It loads the books in the same query, like a join fetch'], 3, 'It separates which objects from what is loaded with them.'],
  ['m', 'How do you protect a use case permanently against N+1?', ['A test that counts the statements with different numbers of rows', 'A comment in the code', 'A bigger connection pool', 'A cache'], 0, 'The number must be equal for 3 and for 10 rows.'],
  ['m', 'Is `distinct` necessary for `select a from Author a join fetch a.books`?', ['Always', 'Not since Hibernate 6, duplicates are removed', 'Only for sets', 'Only on Oracle'], 1, 'In Hibernate 5 you got one author per row.'],
  ['m', 'Why is a condition on a fetched collection dangerous (`join fetch a.books b where b.year > 2020`)?', ['It is a syntax error', 'It is slow', 'The collection contains only a part but looks complete', 'It locks rows'], 2, 'And it is managed: changes to it can delete or duplicate data.'],
  ['m', 'What does N+1 have to do with the connection pool?', ['Nothing', 'Each query opens a new connection', 'The pool counts the queries', 'The connection is occupied for longer, so others wait'], 3, 'Many round trips lengthen the transaction.'],
  ['m', 'What does `FetchMode.SUBSELECT` do?', ['Loads the collections of all parents of the last query with one additional query', 'Loads one collection per query', 'Avoids any query', 'Uses a temporary table'], 0, 'Two statements in total, whatever the number of parents.'],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Author { @Id Long id; @OneToMany(mappedBy = "author") List<Book> books = new ArrayList<>(); }
@Entity
class Book { @Id Long id; @ManyToOne(fetch = FetchType.LAZY) Author author; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Author.class, Book.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .property("hibernate.generate_statistics", true)
                .createEntityManagerFactory()) {
            var stats = emf.unwrap(org.hibernate.SessionFactory.class).getStatistics();
            emf.runInTransaction(em -> {
                for (long i = 1; i <= 7; i++) { var a = new Author(); a.id = i; em.persist(a); var b = new Book(); b.id = i; b.author = a; em.persist(b); }
            });
            stats.clear();
            emf.runInTransaction(em -> em.createQuery("select a from Author a", Author.class).getResultList().forEach(a -> a.books.size()));
            System.out.println(stats.getPrepareStatementCount());
        }
    }
}`, ['1', '7', '8', '14'], 2, 'One for the authors and seven for the collections.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Author { @Id Long id; @OneToMany(mappedBy = "author") List<Book> books = new ArrayList<>(); }
@Entity
class Book { @Id Long id; @ManyToOne(fetch = FetchType.LAZY) Author author; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Author.class, Book.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .property("hibernate.generate_statistics", true)
                .createEntityManagerFactory()) {
            var stats = emf.unwrap(org.hibernate.SessionFactory.class).getStatistics();
            emf.runInTransaction(em -> {
                for (long i = 1; i <= 7; i++) { var a = new Author(); a.id = i; em.persist(a); var b = new Book(); b.id = i; b.author = a; em.persist(b); }
            });
            stats.clear();
            emf.runInTransaction(em -> {
                em.createQuery("select b from Book b", Book.class).getResultList();
                em.createQuery("select a from Author a", Author.class).getResultList().size();
            });
            System.out.println(stats.getPrepareStatementCount());
        }
    }
}`, ['8', '1', '9', '2'], 3, 'Nobody touches a lazy relationship, so there are only the two queries.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Author { @Id Long id; @org.hibernate.annotations.BatchSize(size = 5) @OneToMany(mappedBy = "author") List<Book> books = new ArrayList<>(); }
@Entity
class Book { @Id Long id; @ManyToOne(fetch = FetchType.LAZY) Author author; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Author.class, Book.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .property("hibernate.generate_statistics", true)
                .createEntityManagerFactory()) {
            var stats = emf.unwrap(org.hibernate.SessionFactory.class).getStatistics();
            emf.runInTransaction(em -> {
                for (long i = 1; i <= 12; i++) { var a = new Author(); a.id = i; em.persist(a); }
            });
            stats.clear();
            emf.runInTransaction(em -> em.createQuery("select a from Author a", Author.class).getResultList().forEach(a -> a.books.size()));
            System.out.println(stats.getPrepareStatementCount());
        }
    }
}`, ['4', '3', '13', '2'], 0, 'One for the authors, then 5 + 5 + 2 collections in three queries.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class City { @Id Long id; }
@Entity
class Shop { @Id Long id; @ManyToOne City city; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(City.class, Shop.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .property("hibernate.generate_statistics", true)
                .createEntityManagerFactory()) {
            var stats = emf.unwrap(org.hibernate.SessionFactory.class).getStatistics();
            emf.runInTransaction(em -> {
                for (long c = 1; c <= 3; c++) { var x = new City(); x.id = c; em.persist(x); }
                for (long s = 1; s <= 9; s++) { var x = new Shop(); x.id = s; x.city = em.find(City.class, s % 3 + 1); em.persist(x); }
            });
            stats.clear();
            emf.runInTransaction(em -> em.createQuery("select s from Shop s", Shop.class).getResultList());
            System.out.println(stats.getPrepareStatementCount());
        }
    }
}`, ['1', '4', '10', '9'], 1, 'EAGER loads each distinct city once: the persistence context remembers it.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Author { @Id Long id; @OneToMany(mappedBy = "author") List<Book> books = new ArrayList<>(); }
@Entity
class Book { @Id Long id; @ManyToOne(fetch = FetchType.LAZY) Author author; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Author.class, Book.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .property("hibernate.generate_statistics", true)
                .createEntityManagerFactory()) {
            var stats = emf.unwrap(org.hibernate.SessionFactory.class).getStatistics();
            emf.runInTransaction(em -> {
                var a = new Author(); a.id = 1L; em.persist(a);
                var b = new Author(); b.id = 2L; em.persist(b);
                for (long i = 1; i <= 3; i++) { var x = new Book(); x.id = i; x.author = a; em.persist(x); }
            });
            emf.runInTransaction(em -> System.out.println(
                em.createQuery("select a from Author a join fetch a.books", Author.class).getResultList().size() + " "
                + em.createQuery("select a from Author a left join fetch a.books", Author.class).getResultList().size()));
        }
    }
}`, ['3 4', '3 2', '1 2', '2 2'], 2, 'The inner join loses the author without books; duplicates are removed since Hibernate 6.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `int shops = 4, offers = 5, reviews = 5;
int joined = shops * offers * reviews;
int separate = shops + shops * offers + shops * reviews;
System.out.println(joined + " " + separate);`, ['40 44', '100 40', '20 24', '100 44'], 3, 'One join multiplies, separate queries add.'],
  ['o', `int n = 120, batch = 50;
int statements = 1 + (n + batch - 1) / batch;
System.out.println(statements);`, ['4', '3', '121', '2'], 0, 'Three blocks of 50, 50 and 20, plus the query for the list.'],
  ['o', `record Row(int shop, int offer) { }
class Main {
    public static void main(String[] args) {
        var rows = new java.util.ArrayList<Row>();
        for (int s = 1; s <= 3; s++) for (int o = 1; o <= 5; o++) rows.add(new Row(s, o));
        var page = rows.stream().limit(4).map(Row::shop).distinct().toList();       // LIMIT 4 on the join
        System.out.println(page);
    }
}`, ['[1, 2, 3]', '[1]', '[1, 2, 3, 4]', '[1, 1, 1, 1]'], 1, 'The limit counts joined rows, so the page contains a single shop with four of its five offers.'],
  ['o', `int[] calls = {0};
Map<Integer, List<String>> db = Map.of(1, List.of("a"), 2, List.of("b", "c"));
Function<Integer, List<String>> booksOf = id -> { calls[0]++; return db.get(id); };
Map<Integer, List<String>> context = new HashMap<>();
int books = 0;
for (int author : List.of(1, 2, 1, 2, 1)) books += context.computeIfAbsent(author, booksOf).size();
System.out.println(calls[0] + " " + books);`, ['5 7', '1 7', '2 7', '2 3'], 2, 'The persistence context loads each collection once.'],
  ['o', `double latencyMs = 1.5; int n = 400;
System.out.println((1 + n) * latencyMs + " " + 2 * latencyMs);`, ['400.0 3.0', '600.0 1.5', '1.5 3.0', '601.5 3.0'], 3, 'Only the waiting for the network, without any work in the database.'],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Author { @Id Long id; String name; @OneToMany(mappedBy = "author") List<Book> books = new ArrayList<>(); }
@Entity
class Book { @Id Long id; @ManyToOne(fetch = FetchType.LAZY) Author author; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Author.class, Book.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .property("hibernate.generate_statistics", true)
                .createEntityManagerFactory()) {
            var stats = emf.unwrap(org.hibernate.SessionFactory.class).getStatistics();
            emf.runInTransaction(em -> { for (long i = 1; i <= 5; i++) { var a = new Author(); a.id = i; a.name = "n" + i; em.persist(a); } });
            stats.clear();
            emf.runInTransaction(em -> em.createQuery("select a.name, size(a.books) from Author a", Object[].class).getResultList());
            System.out.println(stats.getPrepareStatementCount() + " " + stats.getEntityLoadCount());
        }
    }
}`, ['1 0', '6 5', '1 5', '6 0'], 0, 'A projection counts in the database and loads no entity.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `List<Integer> authorIds = List.of(3, 1, 2);
List<int[]> books = List.of(new int[] {1, 10}, new int[] {3, 30}, new int[] {1, 11});     // author, book: one query with IN
Map<Integer, List<Integer>> byAuthor = books.stream().collect(Collectors.groupingBy(b -> b[0], Collectors.mapping(b -> b[1], Collectors.toList())));
System.out.println(authorIds.stream().map(a -> byAuthor.getOrDefault(a, List.of())).toList());`, ['[[10, 11], [], [30]]', '[[30], [10, 11], []]', '[[30], [10, 11]]', '[[10], [30], [11]]'], 1, 'This is the DataLoader pattern: one query, then distribute in the order of the authors.'],
  ['t', 'Explain the N+1 problem with an example and its effect.', 'I load 100 orders with one query and call order.getCustomer().getName() for each in a loop. The customer is a lazy proxy, so each access sends a SELECT by primary key: 1 + 100 statements. In the code nothing can be seen of it, since it is an ordinary getter.\nEach statement takes only microseconds in the database, but a round trip takes about a millisecond. The request time therefore grows linearly with the number of rows, and during this time a thread and a pooled connection are occupied. With small test data nobody notices, with production data the page takes seconds. The aim is a number of statements which does not depend on the number of rows.'],
  ['t', 'How do you find N+1 problems, and how do you prevent new ones?', 'In development I switch on the SQL log and look for the same SELECT with changing parameters. Hibernate’s statistics count statements per session. In production, tracing shows a comb of many equal database spans in one request, and pg_stat_statements shows queries with a very high number of calls and a short time.\nTo prevent them I write tests for important use cases that count: clear the statistics, execute, compare the number of statements. I run the test with 3 and with 10 rows and require the same number. All to-one relationships are LAZY, checked with ArchUnit, open-in-view is off, and default_batch_fetch_size limits the damage if something slips through.'],
  ['t', 'Which solutions are there, and when do you choose which?', 'For pure display I use a projection into a record: one query, no entities, only the necessary columns. If entities are needed, I fetch to-one relationships and at most one collection with join fetch or an entity graph. For several collections or pages I let batch fetching load them, or I write a second query with where parent in :parents.\nAs a basic setting default_batch_fetch_size = 50 is always on. It is not optimal, but turns 1 + N into 1 + N/50 without changing any code. EAGER is not on the list, since with JPQL it creates the additional queries itself. The number of statements need not be one; it must be constant.'],
  ['t', 'Why is `FetchType.EAGER` not a solution?', 'EAGER determines that the relationship must be loaded, but not how. With em.find Hibernate builds a join, that looks good in the first test. A JPQL query, however, is translated literally: select o from Order o fetches the orders, and then Hibernate loads the missing customers one by one. So N+1 occurs even if nobody accesses the customer.\nIn addition EAGER applies everywhere: every use of the entity pays for it, and it continues to the relationships of the customer. A query cannot simply switch it off. With LAZY it is the other way round: the mapping loads nothing, and each use case fetches precisely what it needs. So a cleanup starts with setting all to-one relationships to LAZY.'],
  ['t', 'What happens when you combine paging with `join fetch` of a collection?', 'The database would apply the limit to the rows of the join and not to the parents: limit 10 could be one order with ten lines. Hibernate must therefore act. In versions 5 and 6 it leaves the limit out, loads the entire result and cuts the page in memory, with the warning HHH90003004. With large tables this ends in an OutOfMemoryError. Hibernate 7.4 generates a subquery which limits the parents first.\nIndependent of the version these work: first page the ids, then load the objects with join fetch and where id in; or page the parents without a fetch and load the collections with batch fetching. With hibernate.query.fail_on_pagination_over_collection_fetch=true the dangerous case becomes an error in the test. To-one relationships can be fetched with paging without a problem.'],
  ['t', 'How do you load two collections of the same parents efficiently?', 'Not in one query, since the join combines each element of the first collection with each of the second: 50 offers and 50 reviews become 2,500 rows per shop. With two Lists Hibernate throws a MultipleBagFetchException. Changing to Set removes the exception but not the product; the database still produces and transfers all rows.\nI use two queries in one transaction: first the shops with join fetch of the offers, then the same shops with join fetch of the reviews. The persistence context returns the same objects, so both collections are filled afterwards. Alternatively I fetch one collection and leave the other to @BatchSize. For display the question is often superfluous, since I only need counts, and these come from a projection.'],
  ['t', 'Is N+1 always a problem?', 'No. If the N is small and fixed, for example three categories on the start page, nobody notices the additional statements. If the related objects are in the second-level cache, as countries or currencies are, no round trip arises at all. And sometimes only a few of the relationships are accessed, so that loading everything in advance would be more expensive than individual queries.\nIt is a problem if N grows with the data or is determined by the user, such as lists, exports and serialised object graphs. So I do not optimise by reflex, but measure the number of statements and their share of the response time. The safety net with batch fetching costs nothing; for hot paths I write a suitable query.'],
  ['t', 'What are entity graphs, and how do they differ from `join fetch`?', 'An entity graph describes which attributes are to be loaded, separately from the query that says which objects. In Spring Data I write @EntityGraph(attributePaths = {"customer", "lines"}) above a repository method and can use it with derived queries, where there is no JPQL text for a join fetch. The generated SQL is usually the same join.\nThere are two modes: fetchgraph loads only the attributes named, everything else lazily; loadgraph adds them to the defaults of the mapping. A graph is good if the same query is needed with different depths, for example for list and detail. join fetch is more visible in the query and permits conditions and sorting on the joined alias. The traps with two collections and with paging are the same for both.'],
  ['t', 'How does the DataLoader in GraphQL relate to N+1?', 'In GraphQL each field has its own resolver. For a list of orders with customer the resolver for customer is called once per order, which is N+1 at the level of the interface, regardless of JPA. A DataLoader collects the ids of all calls of one level, executes a single query with where id in (…), and distributes the results to the calls.\nIn Spring for GraphQL this is done by @BatchMapping: a method gets a list of orders and returns a map from order to customer. The idea is the same as with batch fetching in Hibernate and with my own two queries: collect, load once, assign. Whoever does this with JPA must take care to return the results in the right order and an empty list for missing ones.'],
  ['t', 'A page with 100 orders takes 4 seconds. Describe your approach.', 'I measure first: number of statements and time per request, via tracing or the statistics. If I see, for example, 1 + 100 customers + 100 collections of lines, the cause is clear. If there are only two statements, I look at the execution plan instead.\nThen I write a test that records the current number, and set eager to-one relationships to LAZY. I ask what the page displays. If it is only number, name, count of lines and total, a projection with join and group by is enough, one statement with 100 narrow rows. If entities are needed, I fetch the customer with join fetch and let batch fetching load the lines. Finally I check the index on order_line.order_id and compare the measurement before and after. The test stays, so that nobody brings the problem back.'],
  ['c', 'Collect and distribute', 'Write `class Loader` with `static java.util.Map<Integer, java.util.List<String>> load(java.util.List<Integer> parents, int batch, java.util.function.Function<java.util.List<Integer>, java.util.Map<Integer, java.util.List<String>>> query)`. Call `query` with at most `batch` **different** ids per call, in the order of first appearance. The result contains every parent (also without children: empty list) in this order. No call for an empty list of parents.',
    `import java.util.*;
import java.util.function.*;

class Loader {
    static Map<Integer, List<String>> load(List<Integer> parents, int batch, Function<List<Integer>, Map<Integer, List<String>>> query) {
        Map<Integer, List<String>> out = new LinkedHashMap<>();
        for (Integer p : parents) out.putAll(query.apply(List.of(p)));     // N + 1
        return out;
    }
}`,
    `List<List<Integer>> calls = new ArrayList<>();
Map<Integer, List<String>> db = Map.of(1, List.of("a"), 3, List.of("b", "c"));
Function<List<Integer>, Map<Integer, List<String>>> q = ids -> { calls.add(List.copyOf(ids)); Map<Integer, List<String>> m = new HashMap<>(); for (int i : ids) if (db.containsKey(i)) m.put(i, db.get(i)); return m; };
Map<Integer, List<String>> r = Loader.load(List.of(3, 2, 3, 1, 5, 4), 2, q);
checkEq(List.of(List.of(3, 2), List.of(1, 5), List.of(4)), calls, "blocks of two, no duplicates");
checkEq("{3=[b, c], 2=[], 1=[a], 5=[], 4=[]}", r.toString(), "all parents in order");
calls.clear();
checkEq("{}", Loader.load(List.of(), 2, q).toString(), "empty");
checkEq(0, calls.size(), "no call for nothing");`,
    `import java.util.*;
import java.util.function.*;

class Loader {
    static Map<Integer, List<String>> load(List<Integer> parents, int batch, Function<List<Integer>, Map<Integer, List<String>>> query) {
        List<Integer> ids = new ArrayList<>(new LinkedHashSet<>(parents));
        Map<Integer, List<String>> out = new LinkedHashMap<>();
        for (int i = 0; i < ids.size(); i += batch) {
            List<Integer> block = ids.subList(i, Math.min(i + batch, ids.size()));
            Map<Integer, List<String>> found = query.apply(block);
            for (Integer id : block) out.put(id, found.getOrDefault(id, List.of()));
        }
        return out;
    }
}`],
  ['c', 'Find N+1 in the log', 'Write `class LogCheck` with `static java.util.Map<String, Integer> suspects(java.util.List<String> sql, int limit)`. Normalise each statement: every number and every text in single quotes becomes `?`, and lists such as `(?, ?, ?)` become `(?)`. Return, sorted alphabetically, the normalised statements that occur **more** than `limit` times, with their number.',
    `import java.util.*;

class LogCheck {
    static Map<String, Integer> suspects(List<String> sql, int limit) {
        Map<String, Integer> n = new TreeMap<>();
        for (String s : sql) n.merge(s, 1, Integer::sum);
        n.values().removeIf(v -> v <= limit);
        return n;
    }
}`,
    `List<String> log = new ArrayList<>(List.of("select * from author"));
for (int i = 1; i <= 4; i++) log.add("select * from book where author_id = " + i);
log.add("select * from tag where name = \\u0027java 21\\u0027");
log.add("select * from tag where name = \\u0027sql\\u0027");
log.add("select * from x where id in (1, 2, 3)"); log.add("select * from x where id in (4)"); log.add("select * from x where id in (5, 6)");
checkEq(Map.of("select * from book where author_id = ?", 4), LogCheck.suspects(log, 3), "more than three");
checkEq("{select * from book where author_id = ?=4, select * from tag where name = ?=2, select * from x where id in (?)=3}", LogCheck.suspects(log, 1).toString(), "texts and lists normalised");
checkEq(Map.of(), LogCheck.suspects(List.of(), 0), "empty log");`,
    `import java.util.*;

class LogCheck {
    static Map<String, Integer> suspects(List<String> sql, int limit) {
        Map<String, Integer> n = new TreeMap<>();
        for (String s : sql) {
            String norm = s.replaceAll("\\u0027[^\\u0027]*\\u0027", "?").replaceAll("\\\\b\\\\d+\\\\b", "?").replaceAll("\\\\(\\\\?(, \\\\?)+\\\\)", "(?)");
            n.merge(norm, 1, Integer::sum);
        }
        n.values().removeIf(v -> v <= limit);
        return n;
    }
}`],
  ['c', 'Page the parents, not the rows', 'Joined rows arrive sorted: `record Row(int shop, String offer)`. Write `class Pager` with `static java.util.Map<Integer, java.util.List<String>> page(java.util.List<Row> rows, int page, int size)`. Return the **shops** of the page (0-based) with **all** their offers, in the order of appearance. A page behind the end is empty.',
    `import java.util.*;

record Row(int shop, String offer) { }
class Pager {
    static Map<Integer, List<String>> page(List<Row> rows, int page, int size) {
        Map<Integer, List<String>> out = new LinkedHashMap<>();
        rows.stream().skip((long) page * size).limit(size).forEach(r -> out.computeIfAbsent(r.shop(), k -> new ArrayList<>()).add(r.offer()));
        return out;
    }
}`,
    `List<Row> rows = List.of(new Row(1, "a"), new Row(1, "b"), new Row(1, "c"), new Row(4, "d"), new Row(2, "e"), new Row(2, "f"));
checkEq("{1=[a, b, c], 4=[d]}", Pager.page(rows, 0, 2).toString(), "two shops with all offers");
checkEq("{2=[e, f]}", Pager.page(rows, 1, 2).toString(), "last page");
checkEq("{}", Pager.page(rows, 2, 2).toString(), "behind the end");
checkEq("{4=[d]}", Pager.page(rows, 1, 1).toString(), "size 1");`,
    `import java.util.*;

record Row(int shop, String offer) { }
class Pager {
    static Map<Integer, List<String>> page(List<Row> rows, int page, int size) {
        Map<Integer, List<String>> all = new LinkedHashMap<>();
        for (Row r : rows) all.computeIfAbsent(r.shop(), k -> new ArrayList<>()).add(r.offer());
        Map<Integer, List<String>> out = new LinkedHashMap<>();
        all.entrySet().stream().skip((long) page * size).limit(size).forEach(e -> out.put(e.getKey(), e.getValue()));
        return out;
    }
}`],
],
'querying': [
  ['m', 'What does `Emp` mean in `select e from Emp e`?', ['The table', 'The entity class', 'An alias', 'The repository'], 1, 'JPQL speaks of entities and their fields, not of tables and columns.'],
  ['m', 'What does Hibernate make of `e.dept.name = :d`?', ['A subquery', 'Two queries', 'An inner join to the department', 'A function call'], 2, 'So employees without a department are missing.'],
  ['m', 'Does `e.dept.id = 2` need a join?', ['Always', 'Only on Oracle', 'Only with LAZY', 'No, the foreign key is in the own table'], 3, 'The log shows where dept_id=2 without a join.'],
  ['m', 'How do you protect JPQL against injection?', ['With named parameters', 'JPQL cannot be attacked', 'By escaping quotes yourself', 'With a length limit'], 0, 'Concatenated input also changes the condition in JPQL.'],
  ['m', 'The sort column comes from the request. What do you do?', ['Pass it as a parameter `:sort`', 'Compare it with an allow-list', 'Append it to the text', 'Put it in quotes'], 1, 'Names cannot be parameters, so only known values are allowed.'],
  ['m', 'Are the records of a `select new …` query managed?', ['Yes', 'Only in a transaction', 'No, changes to them have no effect', 'Only with an id'], 2, 'That saves snapshots and dirty checking.'],
  ['m', 'What does `getSingleResult()` do with 0 rows?', ['Returns null', 'Returns an empty Optional', 'Waits', 'Throws a `NoResultException`'], 3, 'Since JPA 3.2 there is getSingleResultOrNull().'],
  ['m', 'What does paging need so that no row appears twice?', ['A unique sort order, for example with the id at the end', 'A primary key of type Long', 'An index', 'A transaction over all pages'], 0, 'With equal salaries the order is otherwise undefined.'],
  ['m', 'What is the advantage of keyset paging?', ['You can jump to any page', 'Page 5,000 is as fast as page 1', 'It needs no sorting', 'It counts all rows'], 1, 'The index leads directly to the place after the last row.'],
  ['m', 'When is the Criteria API worthwhile?', ['For every query', 'For native SQL', 'For queries with optional filters', 'For inserts'], 2, 'Fixed queries are easier to read as JPQL.'],
  ['m', 'What does the static metamodel (`Item_`) provide?', ['Faster queries', 'Table statistics', 'Caching', 'Field names checked by the compiler'], 3, 'A renamed field then becomes a compile error.'],
  ['m', 'What can HQL do since version 6 that JPQL cannot?', ['Window functions and CTEs', '`join`', '`group by`', 'Parameters'], 0, 'Native SQL is therefore needed less often.'],
  ['m', 'A native query with an entity class as the result type returns …', ['copies', 'managed entities', 'only ids', 'always Object[]'], 1, 'All mapped columns must be part of the result.'],
  ['m', 'What does Hibernate do before a native query (started through JPA)?', ['Nothing', 'It clears the context', 'It flushes everything, as it does not know the tables', 'It opens a new connection'], 2, 'The query should see the changes of the transaction.'],
  ['m', 'A JPQL bulk update changes rows. What about loaded objects?', ['They are refreshed', 'They are deleted', 'They are locked', 'They keep the old values'], 3, 'clear() or refresh() afterwards, or clearAutomatically = true.'],
  ['m', 'What does a bulk `delete` ignore?', ['Cascades, callbacks and orphanRemoval', 'The where condition', 'Transactions', 'Foreign keys'], 0, 'It is only one SQL statement; foreign keys still apply.'],
  ['m', 'When is a `@NamedQuery` with a typing error noticed?', ['At the first call', 'When the EntityManagerFactory is built', 'Never', 'At the commit'], 1, 'As with @Query in Spring Data: an error prevents the start.'],
  ['m', 'What is the type of `count(e)` in JPQL?', ['`Integer`', '`BigInteger`', '`Long`', '`Double`'], 2, 'avg returns a Double, sum over an int a Long.'],
  ['m', 'What does `where e.id in :ids` return for an empty list?', ['All rows', 'An SQL syntax error', 'An exception', 'No rows, Hibernate writes 1=0'], 3, 'So an empty filter list must be treated as “no filter” explicitly if that is intended.'],
  ['m', 'Departments without employees should appear with 0. What do you write?', ['`left join` and `count(e)`', '`join` and `count(*)`', '`left join` and `count(*)`', '`join` and `count(e)`'], 0, 'count(*) would count the row filled with NULL and return 1.'],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Dept { @Id Long id; String name; }
@Entity
class Emp { @Id Long id; @ManyToOne(fetch = FetchType.LAZY) Dept dept; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Dept.class, Emp.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            emf.runInTransaction(em -> {
                var d = new Dept(); d.id = 1L; d.name = "IT"; em.persist(d);
                for (long i = 1; i <= 3; i++) { var e = new Emp(); e.id = i; if (i < 3) e.dept = d; em.persist(e); }
            });
            emf.runInTransaction(em -> System.out.println(
                em.createQuery("select e from Emp e order by e.dept.name", Emp.class).getResultList().size() + " "
                + em.createQuery("select e from Emp e left join e.dept d order by d.name", Emp.class).getResultList().size()));
        }
    }
}`, ['3 3', '2 3', '3 2', '2 2'], 1, 'The path expression is an inner join and loses the employee without a department.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Dept { @Id Long id; }
@Entity
class Emp { @Id Long id; @ManyToOne(fetch = FetchType.LAZY) Dept dept; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Dept.class, Emp.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            emf.runInTransaction(em -> { var d = new Dept(); d.id = 1L; em.persist(d); });
            emf.runInTransaction(em -> {
                String q = " from Dept d left join Emp e on e.dept = d group by d.id";
                System.out.println(em.createQuery("select count(*)" + q, Long.class).getSingleResult() + " "
                    + em.createQuery("select count(e)" + q, Long.class).getSingleResult());
            });
        }
    }
}`, ['0 0', '1 1', '1 0', '0 1'], 2, 'count(*) counts the row of the left join, count(e) only employees.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Item { @Id Long id; int cents; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Item.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            emf.runInTransaction(em -> { var i = new Item(); i.id = 1L; i.cents = 100; em.persist(i); });
            emf.runInTransaction(em -> {
                var i = em.find(Item.class, 1L);
                int n = em.createQuery("update Item x set x.cents = x.cents * 2").executeUpdate();
                System.out.print(n + " " + i.cents + " ");
                em.clear();
                System.out.println(em.find(Item.class, 1L).cents);
            });
        }
    }
}`, ['1 100 200', '1 200 200', '0 100 100', '1 100 100'], 0, 'The object in memory is stale until the context has been cleared.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Item { @Id Long id; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Item.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            emf.runInTransaction(em -> { for (long i = 1; i <= 2; i++) { var x = new Item(); x.id = i; em.persist(x); } });
            for (String where : List.of("x.id = 1", "x.id = 9", "x.id > 0"))
                emf.runInTransaction(em -> {
                    try { System.out.print(em.createQuery("select x from Item x where " + where, Item.class).getSingleResult().id + " "); }
                    catch (PersistenceException e) { System.out.print(e.getClass().getSimpleName().substring(0, 5) + " "); }
                });
            System.out.println();
        }
    }
}`, ['1 null 1', '1 NoRes NoRes', '1 null NonUn', '1 NoRes NonUn'], 3, 'Nothing found and too many found are two different exceptions.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Item { @Id Long id; String name; }
record View(String name, Long id) { }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Item.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            emf.runInTransaction(em -> { var x = new Item(); x.id = 4L; x.name = "tea"; em.persist(x); });
            emf.runInTransaction(em -> {
                View v = em.createQuery("select new View(x.name, x.id) from Item x", View.class).getSingleResult();
                System.out.println(v + " " + (em.unwrap(org.hibernate.Session.class).getStatistics().getEntityCount()));
            });
        }
    }
}`, ['View[name=tea, id=4] 1', 'View[name=tea, id=4] 0', 'View[name=4, id=tea] 0', 'An exception'], 1, 'A projection creates no managed entity.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Item { @Id Long id; String name; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Item.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            emf.runInTransaction(em -> { for (String n : List.of("a", "b", "c")) { var x = new Item(); x.id = (long) n.charAt(0); x.name = n; em.persist(x); } });
            emf.runInTransaction(em -> {
                String input = "z' or 'a'='a";
                int bad = em.createQuery("select x from Item x where x.name = '" + input + "'", Item.class).getResultList().size();
                int good = em.createQuery("select x from Item x where x.name = :n", Item.class).setParameter("n", input).getResultList().size();
                System.out.println(bad + " " + good);
            });
        }
    }
}`, ['0 0', '3 3', '3 0', '0 3'], 2, 'The concatenated input changes the condition, the parameter stays a value.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `List<int[]> rows = List.of(new int[] {90, 1}, new int[] {75, 2}, new int[] {75, 5}, new int[] {75, 7}, new int[] {60, 4});   // salary desc, id
int s = 75, id = 5;
System.out.println(rows.stream().filter(r -> r[0] < s || r[0] == s && r[1] > id).map(r -> r[1]).toList());`, ['[4]', '[2, 7, 4]', '[7]', '[7, 4]'], 3, 'Same salary with a higher id, then all lower salaries.'],
  ['o', `List<String> names = new ArrayList<>(List.of("a", "b", "c", "d", "e", "f"));
List<String> page1 = List.copyOf(names.subList(0, 2));
names.add(0, "NEW");                                       // somebody inserts at the front
List<String> page2 = List.copyOf(names.subList(2, 4));
System.out.println(page1 + " " + page2);`, ['[a, b] [b, c]', '[a, b] [c, d]', '[a, b] [d, e]', '[NEW, a] [b, c]'], 0, 'With offset paging b appears twice; a keyset would continue after b.'],
  ['o', `Set<String> allowed = Set.of("name", "cents");
for (String sort : List.of("cents", "CENTS", "cents; drop table item"))
    System.out.print((allowed.contains(sort) ? sort : "id") + " ");
System.out.println();`, ['cents cents id', 'cents id id', 'id id id', 'cents CENTS id'], 1, 'Only exact names from the list get through.'],
  ['o', `// in-clause padding: list lengths are rounded up to a power of two
Set<Integer> plans = new TreeSet<>();
for (int n = 1; n <= 20; n++) plans.add(n == 1 ? 1 : Integer.highestOneBit(n - 1) * 2);
System.out.println(plans.size() + " " + plans);`, ['20 [1, 2, 3, …]', '5 [2, 4, 8, 16, 32]', '6 [1, 2, 4, 8, 16, 32]', '4 [4, 8, 16, 32]'], 2, 'Six different SQL texts instead of twenty fill the plan cache.'],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Item { @Id Long id; String category; int cents; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Item.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            emf.runInTransaction(em -> {
                int[] c = {300, 450, 700};
                for (int i = 0; i < 3; i++) { var x = new Item(); x.id = i + 1L; x.category = i < 2 ? "drink" : "ware"; x.cents = c[i]; em.persist(x); }
            });
            emf.runInTransaction(em -> System.out.println(em.createQuery(
                "select x.category from Item x group by x.category having sum(x.cents) > 700 order by x.category", String.class).getResultList()));
        }
    }
}`, ['[drink, ware]', '[ware]', '[]', '[drink]'], 3, 'having filters groups: 750 for drink, exactly 700 for ware.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `StringBuilder jpql = new StringBuilder("select i from Item i");
Map<String, Object> filters = new LinkedHashMap<>();
filters.put("category", "drink"); filters.put("name", null); filters.put("cents", 300);
String glue = " where ";
for (var f : filters.entrySet())
    if (f.getValue() != null) { jpql.append(glue).append("i.").append(f.getKey()).append(" = :").append(f.getKey()); glue = " and "; }
System.out.println(jpql);`, ['select i from Item i where i.category = :category and i.cents = :cents', 'select i from Item i where i.category = drink and i.cents = 300', 'select i from Item i where i.category = :category and i.name = :name and i.cents = :cents', 'select i from Item i and i.category = :category and i.cents = :cents'], 0, 'Optional filters without Criteria: fixed names in the text, values as parameters.'],
  ['t', 'JPQL, Criteria, native SQL: how do you choose?', 'JPQL is my default for fixed queries. It is readable, refers to entities, is checked at start-up in @Query, and is translated for each database. Hibernate’s version HQL also covers window functions, CTEs and limits, so I reach the edge less often than before.\nI take the Criteria API, usually as a Specification in Spring Data, if filters are optional and the query is put together at run time. Native SQL remains for features of the database, such as jsonb operators, full-text search or hints, and for queries that a DBA has tuned. There I note that nobody checks them before execution, and test them with Testcontainers against the real database. If a project consists mostly of such queries, jOOQ is the better tool.'],
  ['t', 'Compare offset and keyset pagination.', 'With offset the database produces all rows before the page and discards them, so page 5,000 is slow. In addition the pages shift when rows are inserted or deleted in the meantime, and entries appear twice or not at all. In return any page can be addressed, and it is easy to implement: setFirstResult and setMaxResults.\nWith a keyset I remember the sort values of the last row and ask for everything after it, for example salary < :s or salary = :s and id > :id. With a matching index each page costs the same, and insertions do not disturb. It is only possible to go forward and backward, though. For admin tables I use offset, for feeds, exports and public APIs keyset, there usually packed as an opaque cursor. Both need a unique order.'],
  ['t', 'What are projections, and why are they often faster than entities?', 'A projection returns just the required columns, in JPQL with select new OrderRow(…) into a record, in Spring Data also through an interface. An entity query loads all columns, creates managed objects with snapshots, and at the flush each is compared; lazy relationships can cause further queries.\nThe projection avoids all that: fewer bytes, possibly an index-only scan, no persistence context, no N+1. Aggregates such as the number of lines are calculated by the database. In return the result is read-only; changes have no effect. My rule: for lists, reports and API responses projections, for changes entities. The record is also a stable contract, as opposed to an entity that is changed together with the table.'],
  ['t', 'What must you consider with JPQL bulk updates?', 'A bulk statement such as update Emp e set … is sent directly as one SQL statement. For mass changes that is far better than loading and changing thousands of objects. But it goes past the persistence context: objects already loaded keep their old values, and if they are changed later, the UPDATE overwrites all columns with stale data.\nSo I execute it at the beginning of a transaction or clear the context afterwards; in Spring Data with @Modifying(flushAutomatically = true, clearAutomatically = true). Callbacks, cascades and orphanRemoval are not executed, a @Version is not incremented automatically, and audit fields stay unchanged unless I set them in the statement. A transaction is required. And a change of millions of rows I divide into portions because of locks and the log.'],
  ['t', 'How do you implement a search with ten optional filters?', 'I accept the filters as a record with nullable fields. Then I build the query from parts: with the Criteria API or a Spring Data Specification, one small method per filter that returns a Predicate or null, and combine those that are present with and. Values become parameters automatically. For the sort column I have an allow-list and always append the id.\nAn alternative in JPQL is (:name is null or i.name = :name) for each filter. That is short, but the database gets one plan for all combinations and often uses no index. For the result I return a page as a projection. I consider which filter combinations are frequent and create indexes for them; if free text is among them, a search engine or the full-text index of the database is a better choice than like with a leading percent sign.'],
  ['t', 'How can SQL injection happen despite JPA?', 'Whenever user input becomes part of the query text instead of a parameter. That is possible in JPQL, in native queries, and with sort columns: "order by " + sort. JPQL limits the damage a little, since there is only one statement and only mapped entities, but a condition such as or 1=1 reveals foreign data.\nRemedies: values always with setParameter, also in native queries. Names of columns and tables cannot be parameters, therefore I compare them with a fixed list and take the constant from my code. In Spring Data I avoid JpaSort.unsafe with input. A static analysis such as SpotBugs with FindSecBugs finds concatenated queries, and the database user of the application has only the rights that it needs, so that one gap does not open everything.'],
  ['t', 'Why can `order by e.dept.name` lose rows?', 'A path expression over a relationship is an implicit join, and according to the JPQL specification this is an inner join. Employees whose department is NULL have no partner and are not in the result, although no where condition mentions it. This is noticed late, since test data usually have a department.\nThe solution is an explicit left join: select e from Emp e left join e.dept d order by d.name. Then those without a department also appear, and with nulls last I decide where. I treat path expressions with care: they are practical for mandatory relationships and for ids, where e.dept.id needs no join at all. In reviews I ask for each implicit join whether the relationship is optional.'],
  ['t', 'What does a window function do, and how do you use it with Hibernate?', 'A window function calculates a value over a group of rows without combining them, in contrast to group by. rank() over (partition by category order by price desc) numbers the articles within each category. With it questions such as “the three most expensive per category” or “difference from the previous month” can be answered in one query.\nThe result of the function cannot be used in where on the same level, so it goes into a subquery, and I filter outside with place <= 3. Since version 6 HQL knows both, subqueries in from and window functions, so no native SQL is necessary. The result goes into a record. Without this tool one would load all articles into Java and sort there, or send one query per category, which is N+1 again.'],
  ['t', 'How do you test queries?', 'Queries need a real database; mocks only confirm what I have written. In Spring Boot I use @DataJpaTest with Testcontainers and the same version as in production, because H2 differs with functions, sorting, locks and types. Migrations run beforehand, so that the schema is right as well.\nFor each query I create a few specific rows, among them the edge cases: null in the relationship, equal sort values, an empty group, a row that must not be found. Then I compare the complete result including the order. For important queries I also count the statements. I call flush() and clear() between setting up and reading, as otherwise objects come from the persistence context and mapping errors remain hidden. I check execution plans separately with realistic amounts of data.'],
  ['t', 'What is the query plan cache, and how can it cause problems?', 'Hibernate parses each JPQL text and translates it into SQL. The result is stored under the text, so that the next call is cheap. By default there are 2,048 entries. If values are concatenated into the text, each value creates a new entry: the cache is useless, needs memory, and the plans of the database are not reused either.\nThe less obvious case is in :ids. The SQL depends on the number of elements, so lists with 1 to 1,000 ids create up to 1,000 variants. With hibernate.query.in_clause_parameter_padding=true the number is rounded up to a power of two, and the last value is repeated; ten variants remain. On PostgreSQL I alternatively pass an array with = any(?). In a heap dump the problem can be recognised by a large BoundedConcurrentHashMap in the SessionFactory.'],
  ['c', 'A keyset page', 'Write `record Emp(int id, int salary)`, `record Page(java.util.List<Emp> items, String cursor)` and `class Keyset` with `static Page next(java.util.List<Emp> all, String cursor, int size)`. Order: salary descending, then id ascending. The cursor is `"salary:id"` of the last item; `null` starts at the beginning. If nothing follows, the returned cursor is `null`.',
    `import java.util.*;

record Emp(int id, int salary) { }
record Page(List<Emp> items, String cursor) { }
class Keyset {
    static Page next(List<Emp> all, String cursor, int size) {
        int from = cursor == null ? 0 : Integer.parseInt(cursor);
        List<Emp> items = all.stream().skip(from).limit(size).toList();
        return new Page(items, String.valueOf(from + size));
    }
}`,
    `List<Emp> all = new ArrayList<>(List.of(new Emp(5, 75), new Emp(1, 90), new Emp(2, 75), new Emp(7, 75), new Emp(4, 60)));
Page p1 = Keyset.next(all, null, 2);
checkEq(List.of(new Emp(1, 90), new Emp(2, 75)), p1.items(), "first page");
checkEq("75:2", p1.cursor(), "cursor of the last item");
all.add(new Emp(9, 99));
Page p2 = Keyset.next(all, p1.cursor(), 2);
checkEq(List.of(new Emp(5, 75), new Emp(7, 75)), p2.items(), "an insert at the front does not shift");
Page p3 = Keyset.next(all, p2.cursor(), 2);
checkEq(List.of(new Emp(4, 60)), p3.items(), "last page");
check(p3.cursor() == null, "no further page");
check(Keyset.next(all, null, 6).cursor() == null, "exactly all items: nothing follows");
check(Keyset.next(List.of(), null, 3).items().isEmpty(), "empty");`,
    `import java.util.*;

record Emp(int id, int salary) { }
record Page(List<Emp> items, String cursor) { }
class Keyset {
    static Page next(List<Emp> all, String cursor, int size) {
        Comparator<Emp> order = Comparator.comparingInt(Emp::salary).reversed().thenComparingInt(Emp::id);
        Emp after = null;
        if (cursor != null) {
            String[] p = cursor.split(":");
            after = new Emp(Integer.parseInt(p[1]), Integer.parseInt(p[0]));
        }
        Emp a = after;
        List<Emp> found = all.stream().filter(e -> a == null || order.compare(e, a) > 0).sorted(order).limit(size + 1L).toList();
        List<Emp> items = found.subList(0, Math.min(size, found.size()));
        Emp last = items.isEmpty() ? null : items.get(items.size() - 1);
        return new Page(items, found.size() > size ? last.salary() + ":" + last.id() : null);
    }
}`],
  ['c', 'Build a safe query', 'Write `record Query(String jpql, java.util.Map<String, Object> params)` and `class ItemSearch` with `static Query build(String category, Integer maxCents, java.util.List<Long> ids, String sort)`. Text: `"select i from Item i"`, then with `" where "` / `" and "` the filters that are not null, in the order `i.category = :category`, `i.cents <= :maxCents`, `i.id in :ids`; at the end `" order by i.<sort>, i.id"`. Allowed sort values are `name` and `cents`; everything else (also null) gives `" order by i.id"`. An empty `ids` list gives the condition `1 = 0` without a parameter.',
    `import java.util.*;

record Query(String jpql, Map<String, Object> params) { }
class ItemSearch {
    static Query build(String category, Integer maxCents, List<Long> ids, String sort) {
        return new Query("select i from Item i where i.category = '" + category + "' order by i." + sort, Map.of());
    }
}`,
    `Query q = ItemSearch.build(null, null, null, null);
checkEq("select i from Item i order by i.id", q.jpql(), "no filter");
checkEq(Map.of(), q.params(), "no params");
q = ItemSearch.build("drink", 400, List.of(1L, 2L), "cents");
checkEq("select i from Item i where i.category = :category and i.cents <= :maxCents and i.id in :ids order by i.cents, i.id", q.jpql(), "all filters");
checkEq(Map.of("category", "drink", "maxCents", 400, "ids", List.of(1L, 2L)), q.params(), "values are parameters");
q = ItemSearch.build(null, 5, List.of(), "cents; drop table item");
checkEq("select i from Item i where i.cents <= :maxCents and 1 = 0 order by i.id", q.jpql(), "empty list and unknown sort");
checkEq(Map.of("maxCents", 5), q.params(), "no param for the empty list");`,
    `import java.util.*;

record Query(String jpql, Map<String, Object> params) { }
class ItemSearch {
    static Query build(String category, Integer maxCents, List<Long> ids, String sort) {
        List<String> where = new ArrayList<>();
        Map<String, Object> params = new HashMap<>();
        if (category != null) { where.add("i.category = :category"); params.put("category", category); }
        if (maxCents != null) { where.add("i.cents <= :maxCents"); params.put("maxCents", maxCents); }
        if (ids != null && ids.isEmpty()) where.add("1 = 0");
        else if (ids != null) { where.add("i.id in :ids"); params.put("ids", ids); }
        String order = "name".equals(sort) || "cents".equals(sort) ? "i." + sort + ", i.id" : "i.id";
        return new Query("select i from Item i" + (where.isEmpty() ? "" : " where " + String.join(" and ", where)) + " order by " + order, params);
    }
}`],
  ['c', 'Rank within groups', 'Write `record Item(String category, String name, int cents)`, `record Ranked(String category, String name, int place)` and `class Top` with `static java.util.List<Ranked> top(java.util.List<Item> items, int n)`: what `rank() over (partition by category order by cents desc)` with `place <= n` returns. Equal prices get the same place, and the next place is skipped (1, 1, 3). Order of the result: category, place, name.',
    `import java.util.*;

record Item(String category, String name, int cents) { }
record Ranked(String category, String name, int place) { }
class Top {
    static List<Ranked> top(List<Item> items, int n) {
        List<Ranked> out = new ArrayList<>();
        int i = 0;
        for (Item x : items) if (++i <= n) out.add(new Ranked(x.category(), x.name(), i));
        return out;
    }
}`,
    `List<Item> items = List.of(new Item("ware", "cup", 700), new Item("drink", "tea", 300), new Item("drink", "wine", 900), new Item("drink", "beer", 900), new Item("ware", "pot", 1900), new Item("drink", "milk", 200));
checkEq(List.of(new Ranked("drink", "beer", 1), new Ranked("drink", "wine", 1), new Ranked("ware", "pot", 1)), Top.top(items, 1), "ties share place 1");
checkEq(List.of("beer", "wine", "pot", "cup"), Top.top(items, 2).stream().map(Ranked::name).toList(), "place 2 is skipped after a tie");
checkEq(3, Top.top(items, 3).stream().filter(r -> r.name().equals("tea")).findFirst().get().place(), "tea is third");
checkEq(List.of(), Top.top(List.of(), 3), "empty");`,
    `import java.util.*;

record Item(String category, String name, int cents) { }
record Ranked(String category, String name, int place) { }
class Top {
    static List<Ranked> top(List<Item> items, int n) {
        List<Ranked> out = new ArrayList<>();
        for (Item x : items) {
            int place = 1;
            for (Item y : items) if (y.category().equals(x.category()) && y.cents() > x.cents()) place++;
            if (place <= n) out.add(new Ranked(x.category(), x.name(), place));
        }
        out.sort(Comparator.comparing(Ranked::category).thenComparingInt(Ranked::place).thenComparing(Ranked::name));
        return out;
    }
}`],
],
'inheritance-mapping': [
  ['m', 'Which strategy does `@Inheritance` use without further information?', ['`JOINED`', '`SINGLE_TABLE`', '`TABLE_PER_CLASS`', 'None'], 1, 'It is also the fastest one for polymorphic queries.'],
  ['m', 'What is a discriminator column for?', ['It sorts the rows', 'It is the foreign key', 'It says to which class a row belongs', 'It counts versions'], 2, 'For example kind = CARD or UPI in the single table.'],
  ['m', 'What is the weakness of `SINGLE_TABLE`?', ['Many joins', 'No polymorphic queries', 'Two inserts per object', 'Columns of subclasses cannot simply be NOT NULL'], 3, 'Rows of the other classes have no value there; use a CHECK with the type.'],
  ['m', 'How many INSERTs does a card payment need with `JOINED` (base class and subclass)?', ['Two', 'One', 'Three', 'None'], 0, 'One for the base table and one for the subclass table.'],
  ['m', 'What does `select p from Payment p` become with `JOINED` and five subclasses?', ['Five queries', 'A left join over five tables', 'A union', 'One table scan without joins'], 1, 'Hibernate must find the type and the fields of each row.'],
  ['m', 'What does it become with `TABLE_PER_CLASS`?', ['A join', 'One query per object', 'A `union all` over the tables of the subclasses', 'An error'], 2, 'With artificial null columns and a number for the type.'],
  ['m', 'Which strategy does not permit a foreign key to the base class?', ['`SINGLE_TABLE`', '`JOINED`', 'All of them', '`TABLE_PER_CLASS`'], 3, 'There is no table for the base class.'],
  ['m', 'What is `@MappedSuperclass` for?', ['Sharing columns such as id and createdOn', 'Polymorphic relationships', 'Faster joins', 'Abstract tables'], 0, 'It is not an entity and has no table of its own.'],
  ['m', 'Can there be a `@ManyToOne` to a `@MappedSuperclass`?', ['Yes', 'No, it is not an entity', 'Only LAZY', 'Only with JOINED'], 1, 'There is no table to which the foreign key could point.'],
  ['m', 'Why set `@DiscriminatorValue` explicitly?', ['It is faster', 'It is mandatory', 'Otherwise the class name is in the data, and renaming it breaks old rows', 'Because of the index'], 2, 'The default for strings is the name of the entity.'],
  ['m', 'What does `em.find(Dog.class, 3L)` return if 3 is a cat?', ['The cat', 'A ClassCastException', 'A dog with empty fields', '`null`'], 3, 'There is no dog with this id.'],
  ['m', 'What does `treat(a as Dog).trained` allow in JPQL?', ['Access to a field of the subclass', 'Changing the class', 'Creating a dog', 'A cast in Java'], 0, 'Animal itself has no field trained.'],
  ['m', 'How do you restrict a query to one type?', ['`where a.class = \'Dog\'` in SQL', '`where type(a) = Dog` or `select d from Dog d`', 'With `instanceof`', 'Not at all'], 1, 'Both become a condition on the discriminator or a join.'],
  ['m', 'A lead becomes a customer; both are subclasses of Contact. What about this model?', ['It is ideal', 'JOINED solves it', 'An object cannot change its class: a status fits better', 'A merge changes the class'], 2, 'If a kind can change, it is a state or a role.'],
  ['m', 'A lazy reference `Animal a` points to a dog. What is `a instanceof Dog`?', ['`true`', 'A compile error', 'It loads and is then true', '`false`, since a is a proxy of Animal'], 3, 'Use Hibernate.unproxy(a) before checking the type.'],
  ['m', 'The subclasses differ only in how a fee is calculated. What is simplest?', ['An enum or strategy without inheritance in the mapping', 'JOINED', 'TABLE_PER_CLASS', 'A table per fee'], 0, 'Without different data no different tables are needed.'],
  ['m', 'Many variants with different attributes that change often. What suits?', ['One subclass per variant', 'A JSON column plus common columns', 'A table per attribute', 'Null columns up to 200'], 1, 'What is searched for stays a real column.'],
  ['m', 'Why is `IDENTITY` not possible with `TABLE_PER_CLASS`?', ['It is too slow', 'It is not portable', 'Ids must be unique across all tables of the hierarchy', 'Because of the union'], 2, 'Every table would count from 1 for itself; use a common sequence.'],
  ['m', 'The inbox needs only title and date of a `JOINED` hierarchy. How do you avoid the joins?', ['EAGER', 'A bigger cache', '`distinct`', 'A projection on columns of the base class'], 3, 'Then Hibernate reads only the base table.'],
  ['m', 'What is the first question when choosing a strategy?', ['How are the objects read most often?', 'How many developers are there?', 'Which IDE is used?', 'How long are the class names?'], 0, 'Polymorphic reading favours SINGLE_TABLE, individual reading with strict columns JOINED.'],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
@Inheritance(strategy = InheritanceType.SINGLE_TABLE)
abstract class Pay { @Id Long id; abstract int fee(); }
@Entity
class Card extends Pay { int fee() { return 20; } }
@Entity
class Upi extends Pay { int fee() { return 0; } }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Pay.class, Card.class, Upi.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            emf.runInTransaction(em -> {
                var a = new Card(); a.id = 1L; em.persist(a);
                var b = new Upi(); b.id = 2L; em.persist(b);
                var c = new Card(); c.id = 3L; em.persist(c);
            });
            emf.runInTransaction(em -> System.out.println(
                em.createQuery("select p from Pay p", Pay.class).getResultList().stream().mapToInt(Pay::fee).sum() + " "
                + em.createQuery("select c from Card c", Card.class).getResultList().size()));
        }
    }
}`, ['40 3', '20 2', '40 2', '0 1'], 2, 'The query returns the right subclasses, and Card filters by the discriminator.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
@Inheritance(strategy = InheritanceType.JOINED)
abstract class Pay { @Id Long id; }
@Entity
class Card extends Pay { String last4; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Pay.class, Card.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .property("hibernate.generate_statistics", true)
                .createEntityManagerFactory()) {
            var stats = emf.unwrap(org.hibernate.SessionFactory.class).getStatistics();
            stats.clear();
            emf.runInTransaction(em -> { for (long i = 1; i <= 3; i++) { var c = new Card(); c.id = i; em.persist(c); } });
            System.out.println(stats.getEntityInsertCount() + " " + stats.getPrepareStatementCount());
        }
    }
}`, ['3 3', '6 6', '3 4', '3 6'], 3, 'Three objects, but two statements each: base table and subclass table.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
@Inheritance(strategy = InheritanceType.TABLE_PER_CLASS)
abstract class Pay { @Id Long id; }
@Entity
class Card extends Pay { }
@Entity
class Upi extends Pay { }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Pay.class, Card.class, Upi.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            emf.runInTransaction(em -> System.out.println(em.createNativeQuery(
                "select lower(table_name) from information_schema.tables where lower(table_name) in ('pay', 'card', 'upi') order by 1").getResultList()));
        }
    }
}`, ['[card, pay, upi]', '[card, upi]', '[pay]', '[card_pay, upi_pay]'], 1, 'The abstract base class has no table of its own.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
abstract class Animal { @Id Long id; }
@Entity
class Dog extends Animal { }
@Entity
class Cat extends Animal { }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Dog.class, Cat.class, Animal.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            emf.runInTransaction(em -> { var d = new Dog(); d.id = 1L; em.persist(d); });
            emf.runInTransaction(em -> System.out.println((em.find(Cat.class, 1L) == null) + " " + em.find(Animal.class, 1L).getClass().getSimpleName()));
        }
    }
}`, ['true Dog', 'false Dog', 'true Animal', 'false Cat'], 0, 'Without a strategy SINGLE_TABLE applies; find checks the type and builds the right class.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
abstract class Animal { @Id Long id; }
@Entity
class Dog extends Animal { boolean trained; }
@Entity
class Cat extends Animal { }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Dog.class, Cat.class, Animal.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            emf.runInTransaction(em -> {
                for (long i = 1; i <= 4; i++) { Animal a; if (i < 4) { var d = new Dog(); d.trained = i == 2; a = d; } else a = new Cat(); a.id = i; em.persist(a); }
            });
            emf.runInTransaction(em -> System.out.println(
                em.createQuery("select a.id from Animal a where treat(a as Dog).trained = true", Long.class).getResultList() + " "
                + em.createQuery("select count(a) from Animal a where type(a) = Dog", Long.class).getSingleResult()));
        }
    }
}`, ['[2] 4', '[1, 2, 3] 3', '[2] 3', '[] 3'], 2, 'treat reaches the field of the subclass, type filters by class.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@MappedSuperclass
abstract class Base { @Id Long id; String createdBy; @PrePersist void who() { createdBy = "system"; } }
@Entity
class A extends Base { }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Base.class, A.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            emf.runInTransaction(em -> { var a = new A(); a.id = 1L; em.persist(a); });
            emf.runInTransaction(em -> System.out.println(em.find(A.class, 1L).createdBy + " " + emf.getMetamodel().getEntities().size()));
        }
    }
}`, ['null 1', 'system 2', 'null 2', 'system 1'], 3, 'Columns and callbacks are inherited, but Base is not an entity.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `record T(String name, int own, int rows) { }
class Main {
    public static void main(String[] args) {
        var types = java.util.List.of(new T("Card", 2, 10), new T("Upi", 1, 30), new T("Cash", 0, 60));
        int own = types.stream().mapToInt(T::own).sum();
        System.out.println(types.stream().mapToInt(t -> t.rows() * (own - t.own())).sum());
    }
}`, ['250', '300', '60', '100'], 0, 'Single table: 10 × 1 + 30 × 2 + 60 × 3 cells are NULL.'],
  ['o', `sealed interface Pay permits Card, Upi { }
record Card(int cents) implements Pay { }
record Upi(int cents) implements Pay { }
class Main {
    static int fee(Pay p) { return switch (p) { case Card c -> c.cents() / 50; case Upi u -> 0; }; }
    public static void main(String[] args) { System.out.println(fee(new Card(500)) + fee(new Upi(900)) + " " + fee(new Card(49))); }
}`, ['100 0', '10 0', '10 1', '28 0'], 1, 'A sealed hierarchy in Java, for example stored as JSON; 10 + 0 is added first.'],
  ['o', `enum Kind {
    CARD { int fee(int c) { return c * 2 / 100; } }, UPI { int fee(int c) { return 0; } };
    abstract int fee(int cents);
}
public class Main {
    public static void main(String[] args) {
        int sum = 0;
        for (Kind k : Kind.values()) sum += k.fee(1000);
        System.out.println(sum + " " + Kind.valueOf("CARD").ordinal());
    }
}`, ['40 0', '20 1', '20 0', '0 0'], 2, 'Different behaviour without different tables: an enum with methods.'],
  ['o', `class Animal { }
class Dog extends Animal { }
class Proxy extends Animal { Animal target = new Dog(); }
public class Main {
    static String kind(Animal a) { return a instanceof Dog ? "dog" : "unknown"; }
    public static void main(String[] args) {
        Proxy lazy = new Proxy();
        System.out.println(kind(lazy) + " " + kind(lazy.target));
    }
}`, ['dog dog', 'dog unknown', 'unknown unknown', 'unknown dog'], 3, 'A lazy reference to the base type hides the subclass.'],
  ['o', `List<Map<String, Object>> rows = new ArrayList<>();
rows.add(new TreeMap<>(Map.of("kind", "CARD", "last4", "4242")));
rows.add(new TreeMap<>(Map.of("kind", "UPI")));
rows.add(new TreeMap<>(Map.of("kind", "CARD")));
Predicate<Map<String, Object>> notNull = r -> r.get("last4") != null;
Predicate<Map<String, Object>> check = r -> !r.get("kind").equals("CARD") || r.get("last4") != null;
System.out.println(rows.stream().filter(notNull).count() + " " + rows.stream().filter(check).count());`, ['1 2', '1 1', '2 2', '1 3'], 0, 'NOT NULL refuses the UPI row as well; the CHECK refuses only the card without digits.'],
  ['o', `int subclasses = 12;
int single = 1, joined = 1 + subclasses, perClass = subclasses;
System.out.println(single + " " + joined + " " + perClass);`, ['1 12 13', '1 13 12', '12 13 1', '1 2 12'], 1, 'Tables that a polymorphic query touches in each strategy.'],
  ['t', 'Compare the three inheritance strategies of JPA.', 'SINGLE_TABLE puts all classes into one table with a discriminator column. Reading and writing are fast, polymorphic queries need no join, but the columns of the subclasses must be nullable. JOINED has one table for the base class and one per subclass with the same key. The schema is normalised, NOT NULL and foreign keys work, but each insert needs two statements and a polymorphic query joins all tables.\nTABLE_PER_CLASS gives each concrete class a complete table. Individually that is quick, polymorphically a UNION arises, and no foreign key to the base type is possible. My default is SINGLE_TABLE, since most queries are polymorphic; JOINED with many mandatory fields; TABLE_PER_CLASS practically never.'],
  ['t', 'How do you secure mandatory fields of a subclass with `SINGLE_TABLE`?', 'The column must be nullable in the common table, because rows of other types have no value. If I leave @Column(nullable = false) in the subclass, Hibernate can generate NOT NULL for the whole table, and all other types can no longer be stored.\nSo I secure it in two places. In Java with @NotNull from Bean Validation on the field of the subclass, or in its constructor. In the database with a check constraint that includes the type: check (kind <> CARD or last4 is not null), written in the Flyway script. If there are many such rules, this is a sign that JOINED or a separate detail table fits better, since there a simple NOT NULL is enough.'],
  ['t', 'What is the difference between `@MappedSuperclass` and `@Inheritance`?', '@MappedSuperclass passes on mappings: id, version, timestamps and callbacks appear in the table of each subclass. The class itself is not an entity, has no table, and cannot be the target of a relationship. The subclasses have nothing to do with each other in the database.\n@Inheritance makes the base class an entity. There is a common type that I can query polymorphically, to which relationships can point, and whose objects are loaded as the right subclass. So I use the first for technical commonality of all entities, the second only if there is a real “is a” in the domain and code works with the base type. Hibernate can also query a mapped superclass in HQL, but that is an extension and usually unintended.'],
  ['t', 'When would you avoid inheritance in entities?', 'If the subclasses differ only in behaviour, an enum with methods or a strategy is enough. If an object can change its kind, such as a lead that becomes a customer, inheritance is wrong, since a Java object cannot change its class; a status or an optional detail object is right. If the variants are numerous and change often, I store the special attributes as JSON and describe them in Java with a sealed interface.\nWhat remains are stable hierarchies with few types, common fields and real polymorphism, for example kinds of payment. Even there I check whether anyone works with the base type at all. Composition, that is a Payment with optional CardDetails, is easier to extend and causes no surprises with proxies.'],
  ['t', 'Which problems do lazy proxies cause with inheritance?', 'A lazy @ManyToOne Animal gets a proxy, that is a generated subclass of Animal. At this moment Hibernate does not know whether there is a dog or a cat in the row. So a instanceof Dog is false, a cast fails with a ClassCastException, and pattern matching in a switch takes the wrong branch, although a.sound() works correctly, since the call is delegated.\nThe solutions: call polymorphic methods instead of asking for the type; that is cleaner anyway. If I need the type, Hibernate.unproxy(a) returns the real object. Or the query fetches the relationship with join fetch, so that no proxy arises, provided the proxy is not already in the persistence context. If the hierarchy is sealed, no proxy can be generated, and the reference is loaded at once.'],
  ['t', 'A `JOINED` hierarchy with twelve subclasses is slow. What do you do?', 'I look at which query is slow. Usually it is a list that shows only common fields, such as title and date, but loads entities; Hibernate then joins all twelve tables with left join. The quickest step is a projection on the base class: only its table is read then. For the detail view of one object of a known type, one join is enough.\nIf complete objects of all types are really needed often, I consider changing to SINGLE_TABLE. That is a migration: create new columns, copy the data, set the discriminator, replace the constraints by checks. If the subclasses hardly have any behaviour of their own, a table with a JSON column for the special fields is more flexible. I also check the index on the base table for the filter and the sort order.'],
  ['t', 'How do polymorphic relationships work, for example comments on posts and photos?', 'If post and photo have a common base entity Content with SINGLE_TABLE or JOINED, Comment has a normal @ManyToOne Content with a foreign key to the base table. This is safe and easy to query. With TABLE_PER_CLASS it does not work, since there is no base table.\nWithout a common base class people like to store two columns, target_type and target_id. Hibernate has @Any for that. But the database cannot check it with a foreign key, orphans arise, and joins become complicated. I prefer either two nullable foreign keys with a CHECK that exactly one is set, or a separate comment table per target. With only two or three targets that is clear and fast; with many, the common base entity is worthwhile.'],
  ['t', 'How would you map products with very different attributes?', 'Phones have a screen size, shoes a size and colour, books an ISBN, and each month a category is added. One subclass per category would mean new classes and columns for each category, and with SINGLE_TABLE hundreds of empty columns. An entity-attribute-value table is flexible, but queries become unreadable and types are lost.\nI use a table product with real columns for what all have and what is filtered and sorted: name, price, category, brand. The special attributes go into a jsonb column, in Java with @JdbcTypeCode(SqlTypes.JSON) as a map or a sealed interface with records. A GIN index supports searches in it. For the faceted search on the website a search engine is filled from it. The rules per category are checked in the application, for example with a schema per category.'],
  ['t', 'How do you change from one inheritance strategy to another in a running system?', 'The mapping is changed quickly, the data are the work. From JOINED to SINGLE_TABLE: with a migration I add the nullable columns and the discriminator to the base table, fill them with an UPDATE from the subclass tables in portions, and add checks. Then I deploy the version with the new mapping and later delete the old tables.\nFor operation without interruption I follow expand and contract: first a schema that both versions tolerate, then write to both places or migrate again afterwards, then switch over, then clean up. I test the migration with a copy of production data and compare numbers of rows per type. Because this is so laborious, I look at the most frequent queries before the first release instead of choosing the strategy by taste.'],
  ['t', 'What does a polymorphic query return, and how do you use it well?', 'select p from Payment p returns a list of the base type whose elements are objects of the right subclasses. The code calls payment.fee() for each without knowing the type. That is the purpose: new kinds of payment only need a new class, the calling code stays the same.\nIf I find myself writing instanceof or switch over the type after the query, the behaviour belongs in the class instead. Exceptions are borders of the system, such as mapping to DTOs for the API; there a switch over a sealed hierarchy is clean, because the compiler reminds me of new types. For filters I use type(p) = Card, for fields of a subclass treat(p as Card).last4. And I know the SQL: one table, n joins or a union, depending on the strategy.'],
  ['c', 'Rows into subclasses', 'Write `sealed interface Pay permits Card, Upi`, `record Card(int id, int cents, String last4) implements Pay`, `record Upi(int id, int cents, String handle) implements Pay` and `class PayMapper` with `static Pay fromRow(java.util.Map<String, Object> row)` and `static java.util.Map<String, Object> toRow(Pay p)`. Columns: `id`, `kind` (`"CARD"`/`"UPI"`), `cents`, `last4`, `handle`; columns that do not apply are present with the value `null`. An unknown kind throws an `IllegalStateException` with the message `"Unknown kind: X"`.',
    `import java.util.*;

sealed interface Pay permits Card, Upi { }
record Card(int id, int cents, String last4) implements Pay { }
record Upi(int id, int cents, String handle) implements Pay { }
class PayMapper {
    static Pay fromRow(Map<String, Object> row) { return new Card((Integer) row.get("id"), (Integer) row.get("cents"), (String) row.get("last4")); }
    static Map<String, Object> toRow(Pay p) { return new HashMap<>(); }
}`,
    `Map<String, Object> r = PayMapper.toRow(new Card(1, 500, "4242"));
checkEq("CARD", r.get("kind"), "kind"); checkEq("4242", r.get("last4"), "last4");
check(r.containsKey("handle") && r.get("handle") == null, "foreign column is NULL"); checkEq(5, r.size(), "five columns");
checkEq(new Card(1, 500, "4242"), PayMapper.fromRow(r), "round trip card");
Pay u = new Upi(2, 300, "ana@upi");
checkEq(u, PayMapper.fromRow(PayMapper.toRow(u)), "round trip upi");
Map<String, Object> bad = new HashMap<>(r); bad.put("kind", "CASH");
String msg = "";
try { PayMapper.fromRow(bad); } catch (IllegalStateException e) { msg = e.getMessage(); }
checkEq("Unknown kind: CASH", msg, "unknown kind");`,
    `import java.util.*;

sealed interface Pay permits Card, Upi { }
record Card(int id, int cents, String last4) implements Pay { }
record Upi(int id, int cents, String handle) implements Pay { }
class PayMapper {
    static Pay fromRow(Map<String, Object> row) {
        int id = (Integer) row.get("id"), cents = (Integer) row.get("cents");
        String kind = (String) row.get("kind");
        return switch (kind) {
            case "CARD" -> new Card(id, cents, (String) row.get("last4"));
            case "UPI" -> new Upi(id, cents, (String) row.get("handle"));
            default -> throw new IllegalStateException("Unknown kind: " + kind);
        };
    }
    static Map<String, Object> toRow(Pay p) {
        Map<String, Object> row = new LinkedHashMap<>();
        switch (p) {
            case Card c -> { row.put("id", c.id()); row.put("kind", "CARD"); row.put("cents", c.cents()); row.put("last4", c.last4()); row.put("handle", null); }
            case Upi u -> { row.put("id", u.id()); row.put("kind", "UPI"); row.put("cents", u.cents()); row.put("last4", null); row.put("handle", u.handle()); }
        }
        return row;
    }
}`],
  ['c', 'Tables for each strategy', 'Write `class Ddl` with `static java.util.Map<String, java.util.List<String>> tables(String strategy, String base, java.util.List<String> baseColumns, java.util.Map<String, java.util.List<String>> subclasses)`. The first base column is the key. `SINGLE_TABLE`: one table `base` with base columns, `"kind"`, then the columns of the subclasses in alphabetical order of the **subclass names**. `JOINED`: the table `base` with its columns, per subclass a table with the key and its own columns. `TABLE_PER_CLASS`: per subclass base columns plus its own ones.',
    `import java.util.*;

class Ddl {
    static Map<String, List<String>> tables(String strategy, String base, List<String> baseColumns, Map<String, List<String>> subclasses) {
        Map<String, List<String>> out = new TreeMap<>();
        out.put(base, new ArrayList<>(baseColumns));
        return out;
    }
}`,
    `Map<String, List<String>> subs = Map.of("Upi", List.of("handle"), "Card", List.of("last4", "expiry"));
List<String> b = List.of("id", "cents");
checkEq(Map.of("Pay", List.of("id", "cents", "kind", "last4", "expiry", "handle")), Ddl.tables("SINGLE_TABLE", "Pay", b, subs), "single table");
checkEq(Map.of("Pay", b, "Card", List.of("id", "last4", "expiry"), "Upi", List.of("id", "handle")), Ddl.tables("JOINED", "Pay", b, subs), "joined");
checkEq(Map.of("Card", List.of("id", "cents", "last4", "expiry"), "Upi", List.of("id", "cents", "handle")), Ddl.tables("TABLE_PER_CLASS", "Pay", b, subs), "table per class");`,
    `import java.util.*;

class Ddl {
    static Map<String, List<String>> tables(String strategy, String base, List<String> baseColumns, Map<String, List<String>> subclasses) {
        Map<String, List<String>> out = new TreeMap<>();
        Map<String, List<String>> subs = new TreeMap<>(subclasses);
        switch (strategy) {
            case "SINGLE_TABLE" -> {
                List<String> all = new ArrayList<>(baseColumns);
                all.add("kind");
                subs.values().forEach(all::addAll);
                out.put(base, all);
            }
            case "JOINED" -> {
                out.put(base, new ArrayList<>(baseColumns));
                subs.forEach((n, cols) -> { List<String> c = new ArrayList<>(List.of(baseColumns.get(0))); c.addAll(cols); out.put(n, c); });
            }
            default -> subs.forEach((n, cols) -> { List<String> c = new ArrayList<>(baseColumns); c.addAll(cols); out.put(n, c); });
        }
        return out;
    }
}`],
  ['c', 'Conditional mandatory fields', 'Write `class KindCheck` with the constructor `KindCheck(java.util.Map<String, java.util.Set<String>> required)` (type → mandatory columns) and `java.util.List<String> violations(java.util.Map<String, Object> row)`. The row has a column `kind`. Report in alphabetical order `"CARD needs last4"` for missing or null mandatory columns **and** `"CARD must not have handle"` for set columns that are mandatory only for other types. All `needs` messages come first. An unknown type gives exactly `"unknown kind X"`.',
    `import java.util.*;

class KindCheck {
    private final Map<String, Set<String>> required;
    KindCheck(Map<String, Set<String>> required) { this.required = required; }
    List<String> violations(Map<String, Object> row) {
        List<String> out = new ArrayList<>();
        for (Set<String> cols : required.values()) for (String c : cols) if (row.get(c) == null) out.add(row.get("kind") + " needs " + c);
        return out;
    }
}`,
    `KindCheck k = new KindCheck(Map.of("CARD", Set.of("last4", "expiry"), "UPI", Set.of("handle")));
checkEq(List.of(), k.violations(Map.of("kind", "UPI", "handle", "ana@upi")), "valid upi");
checkEq(List.of("CARD needs expiry", "CARD needs last4"), k.violations(Map.of("kind", "CARD")), "missing, sorted");
checkEq(List.of("CARD needs last4", "CARD must not have handle"), k.violations(Map.of("kind", "CARD", "expiry", "12/30", "handle", "x")), "foreign column");
checkEq(List.of("unknown kind CASH"), k.violations(Map.of("kind", "CASH")), "unknown");`,
    `import java.util.*;

class KindCheck {
    private final Map<String, Set<String>> required;
    KindCheck(Map<String, Set<String>> required) { this.required = required; }
    List<String> violations(Map<String, Object> row) {
        String kind = (String) row.get("kind");
        Set<String> own = required.get(kind);
        if (own == null) return List.of("unknown kind " + kind);
        List<String> out = new ArrayList<>();
        for (String c : new TreeSet<>(own)) if (row.get(c) == null) out.add(kind + " needs " + c);
        Set<String> foreign = new TreeSet<>();
        required.values().forEach(foreign::addAll);
        foreign.removeAll(own);
        for (String c : foreign) if (row.get(c) != null) out.add(kind + " must not have " + c);
        return out;
    }
}`],
],
'caching-locking': [
  ['m', 'What is the scope of the first-level cache?', ['The whole application', 'One EntityManager, usually one transaction', 'One table', 'One server cluster'], 1, 'It is the persistence context and cannot be switched off.'],
  ['m', 'What does the second-level cache store?', ['Java objects shared by all', 'SQL texts', 'The column values under class and id', 'HTTP responses'], 2, 'Every persistence context builds its own object from them.'],
  ['m', 'Does a JPQL query by name hit the second-level cache?', ['Yes, always', 'Only with LAZY', 'Only the first time', 'No, it works by id; for queries there is the query cache'], 3, 'The query is sent; only find by id is answered from the cache.'],
  ['m', 'When does a query cache entry become invalid?', ['At each change to one of the tables involved', 'Never', 'After one minute', 'Only if the rows found change'], 0, 'Hibernate remembers the time of the last change per table.'],
  ['m', 'What is suitable for the second-level cache?', ['Stock numbers', 'Countries and currencies', 'Account balances', 'Shopping carts'], 1, 'Read often, changed rarely, slightly old is acceptable.'],
  ['m', 'Two instances of an application with a local second-level cache: what is the danger?', ['A deadlock', 'Double memory', 'Instance B keeps old values after a change in A', 'None'], 2, 'Short expiry or a distributed cache is needed.'],
  ['m', 'What is a lost update?', ['An UPDATE without a commit', 'A network error', 'A deleted row', 'A change is overwritten by someone who had read the old state'], 3, 'Both UPDATEs are correct on their own; the first is lost.'],
  ['m', 'Does `READ COMMITTED` prevent lost updates?', ['No', 'Yes', 'Only for numbers', 'Only with an index'], 0, 'Between reading and writing another transaction may commit.'],
  ['m', 'What does the `UPDATE` of an entity with `@Version` look like?', ['`update … set version = 0`', '`update … set …, version = ? where id = ? and version = ?`', '`select … for update; update …`', '`update … where id = ?`'], 1, 'If the version is different, 0 rows are changed.'],
  ['m', 'What happens in Hibernate if this `UPDATE` changes 0 rows?', ['Nothing', 'It is repeated', 'An `OptimisticLockException`, and the transaction is rolled back', 'The row is inserted'], 2, 'In Spring: ObjectOptimisticLockingFailureException.'],
  ['m', 'Where does the retry after a version conflict belong?', ['In the catch block of the same transaction', 'In the entity', 'In the database', 'Outside the transaction, with a fresh read'], 3, 'The old persistence context is unusable after the exception.'],
  ['m', 'A form shows version 4. On saving, the entity is loaded (version 6) and changed. What is missing?', ['The comparison of the version from the form with the current one', 'A pessimistic lock', 'A cache', 'A second transaction'], 0, 'Otherwise version 6 is compared with itself and the other change is overwritten.'],
  ['m', 'What does `LockModeType.PESSIMISTIC_WRITE` send?', ['`lock table`', '`select … for update`', '`update … version`', 'Nothing until the commit'], 1, 'The row stays locked until the end of the transaction.'],
  ['m', 'Can others still read the row while it is locked with `for update` (PostgreSQL)?', ['No', 'Only in READ UNCOMMITTED', 'Yes, with a normal SELECT', 'Only the same user'], 2, 'MVCC: readers see the last committed version. Only for update and changes wait.'],
  ['m', 'Why should a pessimistic lock have a timeout?', ['Because of the syntax', 'For faster reading', 'It avoids the version', 'Otherwise requests wait indefinitely and occupy threads and connections'], 3, 'jakarta.persistence.lock.timeout, 0 means nowait.'],
  ['m', 'Two transactions lock rows 1 and 2 in the opposite order. What can happen?', ['A deadlock', 'A lost update', 'A dirty read', 'Nothing'], 0, 'Always lock in the same order, for example by ascending id.'],
  ['m', 'What is the simplest safe way to reduce stock by 1?', ['Load, subtract, save', '`update … set pieces = pieces - 1 where id = ? and pieces > 0`', '`synchronized`', 'The second-level cache'], 1, 'Atomic in the database; the row count says whether there was enough.'],
  ['m', 'What is `OPTIMISTIC_FORCE_INCREMENT` for?', ['Faster updates', 'Skipping the version', 'Raising the version of the root although only children change', 'Resetting the version'], 2, 'Rules over several rows are then protected by the version of the aggregate.'],
  ['m', 'What does `for update skip locked` do?', ['Waits for the lock', 'Throws an exception', 'Ignores all locks', 'Skips rows that are locked by others'], 3, 'Ideal for several workers on one job table.'],
  ['m', 'Is `@Version` raised by a JPQL bulk update?', ['Not automatically; there is `update versioned`', 'Yes', 'Only with a cache', 'Only for int'], 0, 'Bulk statements bypass the mechanisms of the persistence context.'],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Stock { @Id Long id; int pieces; @Version int version; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Stock.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            emf.runInTransaction(em -> { var s = new Stock(); s.id = 1L; s.pieces = 10; em.persist(s); });
            emf.runInTransaction(em -> em.find(Stock.class, 1L).pieces = 9);
            emf.runInTransaction(em -> em.find(Stock.class, 1L).pieces = 9);
            emf.runInTransaction(em -> em.find(Stock.class, 1L).pieces = 8);
            emf.runInTransaction(em -> System.out.println(em.find(Stock.class, 1L).version));
        }
    }
}`, ['3', '4', '2', '1'], 2, 'The second transaction changes nothing, so there is no UPDATE and no new version.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Stock { @Id Long id; int pieces; @Version int version; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Stock.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            emf.runInTransaction(em -> { var s = new Stock(); s.id = 1L; s.pieces = 10; em.persist(s); });
            try (var a = emf.createEntityManager(); var b = emf.createEntityManager()) {
                a.getTransaction().begin(); b.getTransaction().begin();
                var x = a.find(Stock.class, 1L); var y = b.find(Stock.class, 1L);
                x.pieces -= 3; a.getTransaction().commit();
                y.pieces -= 2;
                try { b.getTransaction().commit(); System.out.print("ok "); } catch (RollbackException e) { System.out.print("conflict "); }
            }
            emf.runInTransaction(em -> System.out.println(em.find(Stock.class, 1L).pieces));
        }
    }
}`, ['ok 8', 'ok 5', 'conflict 8', 'conflict 7'], 3, 'The second one is refused, and only the first change is stored.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Stock { @Id Long id; int pieces; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Stock.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            emf.runInTransaction(em -> { var s = new Stock(); s.id = 1L; s.pieces = 10; em.persist(s); });
            try (var a = emf.createEntityManager(); var b = emf.createEntityManager()) {
                a.getTransaction().begin(); b.getTransaction().begin();
                var x = a.find(Stock.class, 1L); var y = b.find(Stock.class, 1L);
                x.pieces -= 3; a.getTransaction().commit();
                y.pieces -= 2; b.getTransaction().commit();
            }
            emf.runInTransaction(em -> System.out.println(em.find(Stock.class, 1L).pieces));
        }
    }
}`, ['8', '5', '7', '10'], 0, 'Without a version the last one wins: a lost update.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Stock { @Id Long id; int pieces; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Stock.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            emf.runInTransaction(em -> { var s = new Stock(); s.id = 1L; s.pieces = 3; em.persist(s); });
            for (int n : new int[] {2, 2, 1})
                System.out.print(emf.callInTransaction(em -> em.createQuery(
                    "update Stock s set s.pieces = s.pieces - :n where s.id = 1 and s.pieces >= :n").setParameter("n", n).executeUpdate()) + " ");
            emf.runInTransaction(em -> System.out.println("| " + em.find(Stock.class, 1L).pieces));
        }
    }
}`, ['1 1 1 | -2', '1 0 1 | 0', '1 0 0 | 1', '1 1 0 | 0'], 1, 'The condition refuses the second sale: only 1 piece was left.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Stock { @Id Long id; int pieces; @Version int version; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Stock.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            emf.runInTransaction(em -> { var s = new Stock(); s.id = 1L; em.persist(s); });
            var detached = emf.callInTransaction(em -> em.find(Stock.class, 1L));
            emf.runInTransaction(em -> em.find(Stock.class, 1L).pieces = 5);
            detached.pieces = 9;
            try { emf.runInTransaction(em -> em.merge(detached)); System.out.println("merged"); }
            catch (OptimisticLockException e) { System.out.println("stale"); }
        }
    }
}`, ['merged', 'nothing', 'stale', 'A NullPointerException'], 2, 'merge compares the version of the detached object with that of the row.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class Stock { @Id Long id; int pieces; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(Stock.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            emf.runInTransaction(em -> { var s = new Stock(); s.id = 1L; em.persist(s); });
            try (var a = emf.createEntityManager(); var b = emf.createEntityManager()) {
                a.getTransaction().begin(); b.getTransaction().begin();
                a.find(Stock.class, 1L, LockModeType.PESSIMISTIC_WRITE);
                System.out.print((b.find(Stock.class, 1L) != null) + " ");           // normal read
                b.clear();
                try { b.find(Stock.class, 1L, LockModeType.PESSIMISTIC_WRITE, Map.of("jakarta.persistence.lock.timeout", 0)); System.out.println("locked"); }
                catch (PersistenceException e) { System.out.println("refused"); }
            }
        }
    }
}`, ['false refused', 'true locked', 'false locked', 'true refused'], 3, 'Reading is possible, a second lock with nowait is not.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `record Row(int value, int version) { }
class Main {
    static Row row = new Row(10, 0);
    static boolean save(int value, int expected) {
        if (row.version() != expected) return false;
        row = new Row(value, expected + 1);
        return true;
    }
    public static void main(String[] args) {
        System.out.println(save(7, 0) + " " + save(8, 0) + " " + save(5, 1) + " " + row);
    }
}`, ['true false true Row[value=5, version=2]', 'true true true Row[value=5, version=3]', 'true false false Row[value=7, version=1]', 'true true false Row[value=8, version=2]'], 0, 'Compare-and-set on the version: the stale write is refused.'],
  ['o', `int limit = 1000, total = 900;
int a = 80, b = 90;
boolean okA = total + a <= limit, okB = total + b <= limit;       // both check the same old total
if (okA) total += a;
if (okB) total += b;
System.out.println(total + " " + (total <= limit));`, ['980 true', '1070 false', '990 true', '900 true'], 1, 'Two different rows, no version conflict, but the common rule is broken.'],
  ['o', `Map<String, Long> tableChanged = new HashMap<>(Map.of("country", 5L));
Map<String, long[]> cached = Map.of("name = India", new long[] {7}, "name = Nepal", new long[] {3});     // time of the result
for (String q : new TreeSet<>(cached.keySet())) System.out.print((cached.get(q)[0] > tableChanged.get("country")) + " ");
tableChanged.put("country", 9L);
System.out.println(cached.values().stream().anyMatch(t -> t[0] > tableChanged.get("country")));`, ['true true false', 'false true true', 'true false false', 'true false true'], 2, 'The query cache compares times per table; one change makes all older results worthless.'],
  ['o', `Deque<Integer> jobs = new ArrayDeque<>(List.of(1, 2, 3, 4, 5));
Set<Integer> locked = new HashSet<>();
Function<Integer, List<Integer>> take = n -> { List<Integer> got = jobs.stream().filter(j -> !locked.contains(j)).limit(n).toList(); locked.addAll(got); return got; };
List<Integer> a = take.apply(2), b = take.apply(2), c = take.apply(2);
System.out.println(a + " " + b + " " + c);`, ['[1, 2] [1, 2] [1, 2]', '[1, 2] [] []', '[1, 2] [3, 4] []', '[1, 2] [3, 4] [5]'], 3, 'SKIP LOCKED: each worker gets the next free rows.'],
  ['o', `int attempts = 0, version = 3, seen = 1;
while (true) {
    attempts++;
    if (seen == version) break;
    seen = seen + 1;                                      // read again: somebody was faster each time
}
System.out.println(attempts);`, ['3', '2', '1', '4'], 0, 'Two conflicts, the third attempt is successful. In practice limit the attempts.'],
  ['o', `import java.util.*;
class Main {
    static final Map<String, String> l2 = new HashMap<>();
    static int sql = 0;
    static String find(Map<String, String> l1, String id) {
        return l1.computeIfAbsent(id, k -> l2.computeIfAbsent(k, x -> { sql++; return "India"; }));
    }
    public static void main(String[] args) {
        Map<String, String> em1 = new HashMap<>(), em2 = new HashMap<>();
        find(em1, "IN"); find(em1, "IN"); find(em2, "IN");
        l2.clear();
        find(em1, "IN"); find(new HashMap<>(), "IN");
        System.out.println(sql);
    }
}`, ['1', '2', '3', '5'], 1, 'After clearing the second level em1 still has its first level; only the new context asks.'],
  ['t', 'Compare first-level cache, second-level cache and query cache.', 'The first-level cache is the persistence context: per EntityManager, always active, key class and id, contents managed objects. It ensures that one row is one object and lives as long as the transaction. The second-level cache belongs to the SessionFactory and is shared by all. It must be switched on per entity and stores the column values, from which each context builds its own object. It helps with find by id and with lazy references.\nThe query cache stores the list of ids for a query text with parameters. It is only useful together with the second level, since otherwise each id is loaded individually, and it becomes invalid with every change to a table involved. So I use the first knowingly, the second for reference data, and the third practically never.'],
  ['t', 'What would you put in the second-level cache, and which risks do you see?', 'Data that are read very often, changed rarely, and may be a few minutes old: countries, currencies, categories, tariffs, permissions. Not stock, balances or anything on which a decision is based that costs money.\nThe risks lie in other writers. If a script, another service or another instance of my application changes the row, a local cache does not notice. So each region gets an expiry time and a maximum size, or I use a distributed cache, which costs a network round trip again. After native updates Hibernate clears regions as a precaution. Often I prefer Spring Cache at the service level: it is visible in the code, stores finished DTOs, and I decide on invalidation. Before introducing any cache I measure whether the query is a problem at all.'],
  ['t', 'Explain the lost update problem and three solutions.', 'Two transactions read stock 10. The first writes 7, the second writes 8, although together 5 should remain. Under READ COMMITTED this is permitted, because each statement by itself is correct. With an ORM it happens easily, since values are calculated in Java and written back.\nFirst: an atomic statement, set pieces = pieces - 2 where pieces >= 2; the database serialises the changes, and the number of rows shows success. Second: optimistic locking with @Version; the UPDATE contains the old version, changes 0 rows in the case of a conflict, and I repeat or ask the user. Third: pessimistic locking with SELECT FOR UPDATE; the second waits until the first has finished. I choose according to frequency of conflicts and whether the calculation fits into SQL.'],
  ['t', 'How does optimistic locking with `@Version` work from the form to the database?', 'When displaying, the version is sent to the client along with the data, as a field or ETag. When saving, it comes back. In the transaction I load the entity and compare: if the current version differs from the one supplied, somebody has saved in the meantime, and I answer with 409, or 412 with If-Match. If it is the same, I change the fields, and at the commit Hibernate sends update … where id = ? and version = ?, which covers the last gap between comparison and writing.\nThe most frequent mistake is to forget the comparison: then the freshly loaded version is compared with itself. In the case of a conflict I show the user the current state and their own input. For technical operations without a user a retry in a new transaction, limited to a few attempts, is enough.'],
  ['t', 'When do you choose pessimistic locking, and what must you pay attention to?', 'If conflicts are frequent and repeating would be expensive, for example with the last seats of an event, or if after reading a calculation follows that does not fit into one SQL statement. Then I read with PESSIMISTIC_WRITE, that is select for update, and everybody else who wants to change the row waits.\nI pay attention to four things. A timeout, so that requests do not pile up. A short transaction without remote calls, since the lock is held until the commit. A fixed order when several rows are locked, against deadlocks. And a lock on exactly the right row, for example the event and not each seat. The lock helps only if all writers use it. Over several requests, such as while a user is thinking, it is unsuitable; there I use a reservation with an expiry time or a version.'],
  ['t', 'Why does the retry after an `OptimisticLockException` have to start a new transaction?', 'The transaction has been rolled back or is marked for rollback, so nothing more can be committed in it. The persistence context still contains the entity with the old version and the calculated value; a second flush would send the same wrong statement. According to the JPA specification it is no longer usable after such an exception.\nSo the repetition must include everything: begin a transaction, load the current row, check the rules, calculate, write. In Spring this means that @Retryable must lie outside @Transactional, for example on a calling bean, since with the wrong order the retry runs in the same dead transaction. I limit the attempts to three or so with a small random pause, and check that the operation has no external effects such as sending e-mails, which would then happen twice.'],
  ['t', 'How do you protect a rule that affects several rows?', 'Example: the total of an order must not exceed 1,000 euros. Two transactions each add a different line. Each sees 900 and considers its line permissible; since they insert different rows, no version clashes, and afterwards the total is 1,070. This is a write skew.\nThe solution is a common point on which both collide. With an aggregate that is the root: I load the order with OPTIMISTIC_FORCE_INCREMENT, so that its version increases although only lines change, or I lock it with PESSIMISTIC_WRITE. Alternatively I store the total in the order itself; then the row is changed anyway. The database can do it with the isolation level SERIALIZABLE, in which case I must handle serialization errors with a retry. For simple cases a constraint, for example a unique index, is the best guard.'],
  ['t', 'Does `synchronized` help against lost updates in a Spring application?', 'Hardly. synchronized protects only within one JVM. As soon as a second instance runs, or a job or another service writes, both enter at the same time. Even with a single instance there is a trap: if the method is both synchronized and @Transactional, the proxy commits after the method has returned, that is after the lock has been released. A second thread can read the old value between the two.\nThe data are in the database, so the protection belongs there: an atomic UPDATE, a version or a row lock. For coordination across instances without a suitable row there are advisory locks in PostgreSQL or a distributed lock, which has problems of its own. I use synchronized for shared memory in the JVM, such as a local map, and even there usually a class from java.util.concurrent.'],
  ['t', 'How would you build a work queue with a database table?', 'A table job with id, data, status, next attempt and number of attempts. Several workers execute in a transaction: select … where status = open and next_attempt <= now() order by id limit 10 for update skip locked. Locked rows are skipped, so each worker gets others without waiting. After processing I set the status and commit. If a worker crashes, the locks vanish and the jobs are free again.\nFor errors I increase the counter and postpone the next attempt with growing intervals; after the maximum the job goes to a state for manual handling. Processing must be idempotent, since a crash can happen shortly before the commit. For long jobs I set a status “in progress” with a time limit instead of holding the transaction open. An index on open jobs keeps the query fast. For very high throughput I change to a broker.'],
  ['t', 'What happens under `REPEATABLE READ` in PostgreSQL when two transactions change the same row?', 'Each transaction works with a snapshot from its first statement. Both read 10. The first changes the row and commits. When the second wants to change the same row, PostgreSQL notices that it was changed after its snapshot and aborts with the error could not serialize access due to concurrent update, SQL state 40001. So the lost update is prevented, by an exception as with optimistic locking.\nThe application must then repeat the whole transaction. MySQL with InnoDB behaves differently: under REPEATABLE READ a normal SELECT reads from the snapshot, but an UPDATE works with the current row, so that a value calculated in Java still overwrites the other one. So I do not rely on the isolation level but use a version or an atomic statement, which work the same on every database.'],
  ['c', 'A versioned store', 'Write `record Doc(String text, int version)` and `class DocStore` with `void create(int id, String text)` (version 0), `Doc read(int id)`, `boolean save(int id, String text, int expectedVersion)` (atomic: `false` if the version does not match) and `Doc edit(int id, java.util.function.UnaryOperator<String> change, int maxAttempts)`. `edit` reads, changes and saves, repeats on a conflict with a **fresh read**, and returns the saved document; after `maxAttempts` conflicts it throws an `IllegalStateException` with the message `"conflict"`.',
    `import java.util.*;
import java.util.function.*;

record Doc(String text, int version) { }
class DocStore {
    private final Map<Integer, Doc> docs = new HashMap<>();
    void create(int id, String text) { docs.put(id, new Doc(text, 0)); }
    Doc read(int id) { return docs.get(id); }
    boolean save(int id, String text, int expectedVersion) { docs.put(id, new Doc(text, expectedVersion + 1)); return true; }
    Doc edit(int id, UnaryOperator<String> change, int maxAttempts) {
        Doc d = read(id);
        save(id, change.apply(d.text()), d.version());
        return read(id);
    }
}`,
    `DocStore s = new DocStore();
s.create(1, "a");
check(s.save(1, "b", 0), "first save"); check(!s.save(1, "c", 0), "stale save");
checkEq(new Doc("b", 1), s.read(1), "the stale one changed nothing");
int[] n = {0};
Doc d = s.edit(1, t -> { if (n[0]++ == 0) s.save(1, "X", 1); return t + "!"; }, 3);
checkEq(new Doc("X!", 3), d, "second attempt works with the fresh text");
checkEq(2, n[0], "two attempts");
String msg = "";
try { s.edit(1, t -> { Doc c = s.read(1); s.save(1, "Z", c.version()); return t; }, 2); } catch (IllegalStateException e) { msg = e.getMessage(); }
checkEq("conflict", msg, "gives up");`,
    `import java.util.*;
import java.util.function.*;

record Doc(String text, int version) { }
class DocStore {
    private final Map<Integer, Doc> docs = new HashMap<>();
    synchronized void create(int id, String text) { docs.put(id, new Doc(text, 0)); }
    synchronized Doc read(int id) { return docs.get(id); }
    synchronized boolean save(int id, String text, int expectedVersion) {
        if (docs.get(id).version() != expectedVersion) return false;
        docs.put(id, new Doc(text, expectedVersion + 1));
        return true;
    }
    Doc edit(int id, UnaryOperator<String> change, int maxAttempts) {
        for (int i = 0; i < maxAttempts; i++) {
            Doc d = read(id);
            String text = change.apply(d.text());
            if (save(id, text, d.version())) return new Doc(text, d.version() + 1);
        }
        throw new IllegalStateException("conflict");
    }
}`],
  ['c', 'A two-level cache', 'Write `class TwoLevel` with the constructor `TwoLevel(java.util.function.Function<String, String> db)`, `Context open()`, `void evict(String key)` (second level only) and in the nested class `static class Context` the method `String find(String key)`. Order: first level of the context, second level, database. Values from the database go into both levels, those from the second level into the first. A result `null` is not cached in the second level.',
    `import java.util.*;
import java.util.function.*;

class TwoLevel {
    private final Function<String, String> db;
    TwoLevel(Function<String, String> db) { this.db = db; }
    Context open() { return new Context(this); }
    void evict(String key) { }
    static class Context {
        private final TwoLevel parent;
        Context(TwoLevel parent) { this.parent = parent; }
        String find(String key) { return parent.db.apply(key); }
    }
}`,
    `Map<String, String> db = new HashMap<>(Map.of("IN", "India")); int[] n = {0};
TwoLevel t = new TwoLevel(k -> { n[0]++; return db.get(k); });
TwoLevel.Context a = t.open(), b = t.open();
checkEq("India", a.find("IN"), "from the database"); a.find("IN"); b.find("IN");
checkEq(1, n[0], "one database access");
db.put("IN", "Bharat"); t.evict("IN");
checkEq("India", a.find("IN"), "the first level keeps its value");
checkEq("Bharat", t.open().find("IN"), "a new context reads the new one");
checkEq(2, n[0], "two accesses");
t.open().find("XX"); t.open().find("XX");
checkEq(4, n[0], "null is not kept in the second level");`,
    `import java.util.*;
import java.util.function.*;

class TwoLevel {
    private final Function<String, String> db;
    private final Map<String, String> second = new HashMap<>();
    TwoLevel(Function<String, String> db) { this.db = db; }
    Context open() { return new Context(this); }
    void evict(String key) { second.remove(key); }
    static class Context {
        private final TwoLevel parent;
        private final Map<String, String> first = new HashMap<>();
        Context(TwoLevel parent) { this.parent = parent; }
        String find(String key) {
            String v = first.get(key);
            if (v == null) v = parent.second.computeIfAbsent(key, parent.db);
            if (v != null) first.put(key, v);
            return v;
        }
    }
}`],
  ['c', 'Lock in a fixed order', 'Write `class Transfers` with the constructor `Transfers(java.util.Map<Integer, Integer> balances)`, `boolean transfer(int from, int to, int cents)` and `java.util.List<Integer> lockLog()`. Every transfer “locks” both accounts: append their ids to the log in **ascending** order, whatever the direction. Return `false` without any change if the balance is not sufficient, `cents <= 0`, or `from == to`; for the last two cases nothing is locked.',
    `import java.util.*;

class Transfers {
    private final Map<Integer, Integer> balances;
    private final List<Integer> log = new ArrayList<>();
    Transfers(Map<Integer, Integer> balances) { this.balances = balances; }
    boolean transfer(int from, int to, int cents) {
        log.add(from); log.add(to);
        balances.merge(from, -cents, Integer::sum);
        balances.merge(to, cents, Integer::sum);
        return true;
    }
    List<Integer> lockLog() { return log; }
}`,
    `Map<Integer, Integer> b = new TreeMap<>(Map.of(1, 100, 2, 50));
Transfers t = new Transfers(b);
check(t.transfer(2, 1, 30), "2 to 1"); checkEq("{1=130, 2=20}", b.toString(), "balances");
check(!t.transfer(2, 1, 21), "not enough"); checkEq("{1=130, 2=20}", b.toString(), "unchanged");
check(t.transfer(1, 2, 130), "everything");
checkEq(List.of(1, 2, 1, 2, 1, 2), t.lockLog(), "always ascending");
check(!t.transfer(1, 1, 5) && !t.transfer(1, 2, 0) && !t.transfer(1, 2, -5), "invalid");
checkEq(6, t.lockLog().size(), "nothing locked for invalid calls");`,
    `import java.util.*;

class Transfers {
    private final Map<Integer, Integer> balances;
    private final List<Integer> log = new ArrayList<>();
    Transfers(Map<Integer, Integer> balances) { this.balances = balances; }
    boolean transfer(int from, int to, int cents) {
        if (from == to || cents <= 0) return false;
        log.add(Math.min(from, to));
        log.add(Math.max(from, to));
        if (balances.get(from) < cents) return false;
        balances.merge(from, -cents, Integer::sum);
        balances.merge(to, cents, Integer::sum);
        return true;
    }
    List<Integer> lockLog() { return log; }
}`],
],
'hibernate-performance': [
  ['m', 'What usually makes Hibernate applications slow?', ['Reflection', 'Too many round trips to the database', 'The generation of the SQL text', 'The annotations'], 1, 'So the first measurement is the number of statements.'],
  ['m', 'What does `hibernate.jdbc.batch_size=50` do?', ['Loads 50 rows per page', 'Opens 50 connections', 'Sends up to 50 equal statements in one packet', 'Caches 50 entities'], 2, 'One prepared statement with 50 sets of parameters, one round trip.'],
  ['m', 'What is `hibernate.order_inserts=true` for?', ['Sorted ids', 'Alphabetical tables', 'Faster indexes', 'Equal statements follow each other, so that batches can form'], 3, 'Otherwise order, line, order, line interrupts every batch.'],
  ['m', 'Which id strategy switches insert batching off?', ['`IDENTITY`', '`SEQUENCE`', '`UUID`', 'Assigned ids'], 0, 'Hibernate must send each INSERT at once in order to learn the key.'],
  ['m', 'Which log category shows the SQL?', ['`java.sql`', '`org.hibernate.SQL`', '`spring.jpa.sql`', '`jdbc.trace`'], 1, 'Parameters: org.hibernate.orm.jdbc.bind at level trace.'],
  ['m', 'What does `hibernate.log_slow_query=50` do?', ['Limits the time of queries', 'Slows the log down', 'Logs statements that take longer than 50 ms', 'Logs every 50th query'], 2, 'Suitable for production, unlike the complete SQL log.'],
  ['m', 'What is the right order in an import loop?', ['`clear()` then `flush()`', 'only `clear()`', 'only `commit()`', '`flush()` then `clear()`'], 3, 'clear first would throw away the changes that have not been sent.'],
  ['m', 'What is the fastest way to raise all prices by 3 %?', ['One bulk `update` statement', 'Load all and set', '`saveAll`', 'A stream with `persist`'], 0, 'One round trip regardless of the number of rows.'],
  ['m', 'What does a `StatelessSession` do when you change a loaded object?', ['Sends an UPDATE at the commit', 'Nothing until you call `update`', 'Throws an exception', 'Sends an UPDATE immediately'], 1, 'There are no snapshots and no dirty checking.'],
  ['m', 'What does a read-only query save?', ['The connection', 'The index', 'The snapshots and the comparison at the flush', 'The transaction'], 2, 'About half the memory per entity.'],
  ['m', 'What is needed so that PostgreSQL respects the fetch size?', ['An index', 'A special driver', 'autoCommit = true', 'A transaction, i.e. autoCommit = false'], 3, 'Otherwise the driver loads the complete result into memory.'],
  ['m', 'What does `@DynamicUpdate` change?', ['Only changed columns are in the UPDATE', 'Updates run asynchronously', 'Updates are collected', 'The version is switched off'], 0, 'Worthwhile for wide tables; it makes batching and statement caching less effective.'],
  ['m', 'What does bytecode enhancement make possible?', ['Faster SQL', 'Lazy loading of single attributes', 'Entities as records', 'Queries without a database'], 1, 'Also dirty tracking in the setters and a lazy inverse @OneToOne.'],
  ['m', 'Since which version does Hibernate use `jakarta.persistence`?', ['4', '5.0', '6', '8'], 2, 'Together with Spring Boot 3. Before that it was javax.persistence.'],
  ['m', 'What replaces `session.save(x)` in Hibernate 7?', ['`session.put(x)`', '`session.store(x)`', '`session.flush(x)`', '`session.persist(x)`'], 3, 'save, update and saveOrUpdate have been removed.'],
  ['m', 'What changed with sequences from Hibernate 5 to 6?', ['One sequence per entity, `Entity_SEQ`, with increment 50', 'Sequences were removed', 'They start at 0', 'They are only for Oracle'], 0, 'Existing databases need matching sequences or the legacy naming strategy.'],
  ['m', 'Why is `deleteAll()` in Spring Data expensive?', ['It locks the database', 'It loads all entities and deletes them one by one', 'It rebuilds the indexes', 'It empties the cache'], 1, 'deleteAllInBatch() is one statement but ignores cascades.'],
  ['m', 'Where should the binding of parameters not be logged?', ['In tests', 'On a laptop', 'In production', 'In H2'], 2, 'It is slow and writes personal data into the log.'],
  ['m', 'An export needs three columns of 500,000 rows. What do you choose?', ['All entities with `findAll()`', 'Pages with entities', 'The second-level cache', 'A projection as a stream with a fetch size'], 3, 'Constant memory and no managed objects.'],
  ['m', 'What does the property `reWriteBatchedInserts=true` belong to?', ['The JDBC URL of PostgreSQL', 'The JPA mapping', 'The JVM', 'The connection pool'], 0, 'The driver then turns a batch into multi-row INSERTs.'],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class A { @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(A.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .property("hibernate.generate_statistics", true)
                .createEntityManagerFactory()) {
            var stats = emf.unwrap(org.hibernate.SessionFactory.class).getStatistics();
            stats.clear();
            emf.runInTransaction(em -> { em.unwrap(org.hibernate.Session.class).setJdbcBatchSize(10); for (int i = 0; i < 20; i++) em.persist(new A()); });
            System.out.println(stats.getPrepareStatementCount());
        }
    }
}`, ['2', '1', '20', '22'], 2, 'IDENTITY ignores the batch size.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class A { @Id Long id; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(A.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .property("hibernate.generate_statistics", true)
                .createEntityManagerFactory()) {
            var stats = emf.unwrap(org.hibernate.SessionFactory.class).getStatistics();
            stats.clear();
            emf.runInTransaction(em -> {
                em.unwrap(org.hibernate.Session.class).setJdbcBatchSize(10);
                for (long i = 0; i < 25; i++) { var a = new A(); a.id = i; em.persist(a); }
            });
            System.out.println(stats.getPrepareStatementCount());
        }
    }
}`, ['25', '10', '3', '1'], 3, 'One prepared statement, executed as batches of 10, 10 and 5. The statistics count the preparation, not the packets.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class A { @Id Long id; int v; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(A.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .property("hibernate.generate_statistics", true)
                .createEntityManagerFactory()) {
            var stats = emf.unwrap(org.hibernate.SessionFactory.class).getStatistics();
            emf.runInTransaction(em -> { for (long i = 0; i < 30; i++) { var a = new A(); a.id = i; em.persist(a); } });
            stats.clear();
            int rows = emf.callInTransaction(em -> em.createQuery("update A set v = v + 1 where id < 20").executeUpdate());
            System.out.println(rows + " " + stats.getPrepareStatementCount());
        }
    }
}`, ['20 1', '20 20', '30 1', '20 21'], 0, 'One statement changes 20 rows.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class A { @Id Long id; int v; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(A.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            var sf = emf.unwrap(org.hibernate.SessionFactory.class);
            sf.inStatelessTransaction(s -> { var a = new A(); a.id = 1L; s.insert(a); });
            sf.inStatelessTransaction(s -> { var a = s.get(A.class, 1L); a.v = 5; });
            sf.inStatelessTransaction(s -> { var a = s.get(A.class, 1L); System.out.print(a.v + " "); a.v = 6; s.update(a); });
            sf.inStatelessTransaction(s -> System.out.println(s.get(A.class, 1L).v));
        }
    }
}`, ['5 6', '0 6', '0 0', '5 5'], 1, 'Only the explicit update is written.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class A { @Id Long id; int v; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(A.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            emf.runInTransaction(em -> { var a = new A(); a.id = 1L; em.persist(a); });
            emf.runInTransaction(em -> {
                var a = em.createQuery("select x from A x", A.class).setHint("org.hibernate.readOnly", true).getSingleResult();
                a.v = 9;
            });
            emf.runInTransaction(em -> System.out.println(em.find(A.class, 1L).v));
        }
    }
}`, ['9', 'An exception', '0', 'null'], 2, 'A read-only object has no snapshot, so the change is not written.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `import jakarta.persistence.*;
import java.util.*;
import org.hibernate.jpa.HibernatePersistenceConfiguration;

@Entity
class A { @Id Long id; }

public class Main {
    public static void main(String[] args) {
        try (var emf = new HibernatePersistenceConfiguration("t")
                .managedClasses(A.class).jdbcUrl("jdbc:h2:mem:t")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory()) {
            emf.runInTransaction(em -> {
                int max = 0;
                for (long i = 1; i <= 100; i++) {
                    var a = new A(); a.id = i; em.persist(a);
                    max = Math.max(max, em.unwrap(org.hibernate.Session.class).getStatistics().getEntityCount());
                    if (i % 20 == 0) { em.flush(); em.clear(); }
                }
                System.out.println(max + " " + em.createQuery("select count(a) from A a", Long.class).getSingleResult());
            });
        }
    }
}`, ['100 100', '1 100', '20 20', '20 100'], 3, 'The context never holds more than 20 objects, but all rows arrive.', { lib: 'Hibernate 7.4 (JPA 3.2, H2 database)' }],
  ['o', `int rows = 1000, batch = 50, allocation = 50;
int trips = (rows + allocation - 1) / allocation + (rows + batch - 1) / batch + 1;
System.out.println(trips);`, ['41', '1001', '21', '1021'], 0, '20 questions to the sequence, 20 batches, 1 commit.'],
  ['o', `List<String> sql = List.of("order", "line", "line", "order", "line", "order");
int batches = 1;
for (int i = 1; i < sql.size(); i++) if (!sql.get(i).equals(sql.get(i - 1))) batches++;
long sorted = sql.stream().distinct().count();
System.out.println(batches + " " + sorted);`, ['6 2', '5 2', '3 2', '5 6'], 1, 'Unsorted there are five groups, with order_inserts two.'],
  ['o', `long compared = 0;
for (int i = 1; i <= 1000; i++) if (i % 100 == 0) compared += i;          // flush without clear
long withClear = 10 * 100;
System.out.println(compared + " " + withClear);`, ['1000 1000', '10000 1000', '5500 1000', '5500 100'], 2, 'Without clear() each flush compares everything saved so far.'],
  ['o', `Map<String, Object> snapshot = new TreeMap<>(Map.of("a", 1, "b", 2, "c", 3)), now = new TreeMap<>(Map.of("a", 1, "b", 5, "c", 3));
Function<Collection<String>, String> sql = cols -> "set " + String.join("=?, ", cols) + "=?";
System.out.println(sql.apply(now.keySet()) + " | " + sql.apply(now.keySet().stream().filter(k -> !now.get(k).equals(snapshot.get(k))).toList()));`, ['set a=?, b=?, c=? | set a=?', 'set b=? | set b=?', 'set a=?, b=?, c=? | set a=?, b=?, c=?', 'set a=?, b=?, c=? | set b=?'], 3, 'Left the default, right @DynamicUpdate.'],
  ['o', `int rows = 10_000;
int start = rows * 3;                     // SELECT + INSERT + COMMIT per row
int oneTx = rows * 2 + rows / 1000;       // commit every 1,000 rows
int noSelect = rows + rows / 1000;        // persist instead of merge
System.out.println(start + " " + oneTx + " " + noSelect);`, ['30000 20010 10010', '30000 20000 10000', '30000 10010 1010', '10000 20010 30010'], 0, 'Each step removes the largest remaining item.'],
  ['o', `Iterator<Integer> cursor = IntStream.rangeClosed(1, 10).iterator();
int trips = 0, sum = 0;
List<Integer> buffer = new ArrayList<>();
while (true) {
    buffer.clear();
    trips++;
    while (cursor.hasNext() && buffer.size() < 4) buffer.add(cursor.next());
    for (int x : buffer) sum += x;
    if (buffer.size() < 4) break;
}
System.out.println(trips + " " + sum);`, ['10 55', '3 55', '1 55', '4 55'], 1, 'Fetch size 4: packets with 4, 4 and 2 rows.'],
  ['t', 'An import of 100,000 rows with `repository.save` takes 10 minutes. What do you do?', 'First I count the round trips per row. Without a surrounding transaction each save is its own commit. If I assign the ids, save calls merge and thus sends a SELECT before each INSERT. With IDENTITY each INSERT goes out individually. That is up to three round trips per row.\nIn this order I remove them: one transaction per about 1,000 rows; persist instead of merge with a generated id or Persistable; a sequence with allocationSize 50 together with hibernate.jdbc.batch_size=50 and order_inserts; flush and clear in the same rhythm. That reduces 300,000 round trips to about 4,000. If it is still not enough, I use a StatelessSession, JdbcTemplate.batchUpdate or COPY. After each step I measure. For restart after errors I consider Spring Batch.'],
  ['t', 'How does JDBC batching in Hibernate work, and why does it sometimes not take effect?', 'With hibernate.jdbc.batch_size Hibernate collects equal statements at the flush and sends them as one JDBC batch: one prepared text with many sets of parameters. The time for the network is thus divided by the batch size. The PostgreSQL driver can additionally combine it into multi-row inserts with reWriteBatchedInserts.\nThree reasons why it does not work. IDENTITY keys, since the insert must be sent at persist. Changing statements, if order and line alternate; order_inserts and order_updates sort them. And @DynamicUpdate, which creates different texts. Hibernate reports none of this, so I check with the statistics: the number of prepared statements must drop. With clear() without flush() beforehand the data are lost, which is a mistake of another kind.'],
  ['t', 'What is a `StatelessSession`, and when do you use it?', 'It is a session without a persistence context: no identity map, no snapshots, no dirty checking, no cascades and no automatic flush. It uses the mapping of the entities, but each method corresponds to a statement: insert, update, delete, get. If I change a loaded object, nothing happens until I call update.\nI use it for imports, exports and data migrations, where the context only costs memory, or as a clear programming model, if a team is constantly surprised by automatic updates. In Hibernate 7 it was considerably extended, with methods for many objects and access to the second-level cache, and Jakarta Data repositories are based on it. In return I must take care of the order for relationships myself, and optimistic locking takes effect only with update, not by itself.'],
  ['t', 'How do you find out why a page with Hibernate is slow?', 'I start with the number and duration of the statements for this one request: tracing in production, or org.hibernate.SQL and the statistics locally. If there are very many, it is N+1 or saving individually; then I work on the fetch plan or on batches. If there are few but slow ones, I take the SQL text, run EXPLAIN ANALYZE with real parameters, and look for missing indexes or a deep offset.\nIf the database is fast but the page is not, a profiler helps: thousands of managed entities, large object graphs, dirty checking at each flush, serialisation. Then projections and read-only transactions are the means. I also check the connection pool, since waiting for a connection looks like a slow query. At the end a test records the number of statements.'],
  ['t', 'What are the important changes from Hibernate 5 to 6 and 7?', 'With 6 javax.persistence became jakarta.persistence. The core was rewritten: results are read by position, HQL got a new parser with window functions, CTEs and set operations, the old Criteria API was removed, and join fetch no longer returns duplicates. During the migration sequences stand out: per entity Entity_SEQ with increment 50 instead of a common hibernate_sequence. Type annotations are different as well.\nVersion 7 implements JPA 3.2: records as embeddables, getSingleResultOrNull, runInTransaction, configuration in Java. In Session save, update, saveOrUpdate and load are gone; persist, merge and getReference replace them. In addition there are Jakarta Data repositories and an extended StatelessSession. Many blog posts describe version 5, so I check every tip against the version in use.'],
  ['t', 'When is `@DynamicUpdate` worthwhile?', 'By default Hibernate updates all columns with one text generated at start-up. That is good for the statement cache of driver and database, and equal statements can be collected into batches. With @DynamicUpdate only the changed columns are in the statement, and the text arises for each update.\nIt is worthwhile for tables with many or large columns, such as long texts or JSON, if usually only a status is changed, since fewer data are transferred. On databases that maintain indexes only for changed columns, it helps with many indexes. Two processes that change different columns interfere less, though a version is still the clean protection. For small tables it brings nothing. I set it deliberately on individual entities after measuring and not as a general rule.'],
  ['t', 'How do you export a million rows with constant memory?', 'I do not load entities but a projection with the required columns. The query returns a stream, with a fetch size of a few hundred, so that the driver fetches packets. The conditions depend on the database: PostgreSQL needs a transaction for this, that is autoCommit false; MySQL a cursor fetch. Everything runs in a read-only transaction, and the stream is closed with try-with-resources.\nEach row is written straight to the output, for example with StreamingResponseBody in Spring MVC, without collecting it first. If it must be entities, I detach each one after processing. Two things to consider: the transaction stays open for a long time, which delays cleanup in PostgreSQL, so I prefer a replica, or read in portions with a keyset. And if the client breaks off, the cursor must be closed.'],
  ['t', 'Which settings do you give every new project with Hibernate?', 'spring.jpa.open-in-view=false, so that missing fetches are noticed immediately. ddl-auto=validate with Flyway for the schema. hibernate.default_batch_fetch_size=50 as a safety net against N+1. hibernate.jdbc.batch_size=50 with order_inserts and order_updates, plus sequences with allocationSize 50. hibernate.query.in_clause_parameter_padding=true for the plan cache.\nIn the mapping: all to-one relationships LAZY, enums as STRING, @Version on entities that are changed. For observation log_slow_query in production, the SQL log in development, and metrics of the pool. Tests run against the real database with Testcontainers, and a statement counter protects the most important use cases. These few lines avoid most of the problems that are later attributed to the ORM.'],
  ['t', 'When would you not use Hibernate?', 'Hibernate is strong with aggregates that are loaded, changed according to rules and stored again. It is weak where no objects are needed: large evaluations, bulk processing, SQL with many features of the database. For these I use JdbcClient, jOOQ or views, often in the same project next to JPA; both share the DataSource and the transaction.\nIf an application consists almost entirely of reading and reporting, I take jOOQ or MyBatis from the start. For small services with simple tables Spring Data JDBC is an alternative without a persistence context, with less magic. The knowledge in the team also matters: whoever does not understand the persistence context will have more trouble with Hibernate than benefit. Speed alone is rarely the reason, as with the right fetch plans it hardly differs from handwritten SQL.'],
  ['t', 'What does bytecode enhancement do, and do you need it?', 'A build plugin changes the compiled entity classes. Setters then record which attributes have changed, so that the comparison with snapshots is not necessary. Individual attributes can be loaded lazily, for example a large text, which with ordinary classes is ignored. And the inverse side of a @OneToOne can really be lazy.\nUsually I do not need it. Dirty checking only stands out in the profiler with many thousands of managed objects, and then the question is why they are loaded. For large columns a projection in lists or a separate table with @MapsId is simpler and visible to every reader. The extra build step can confuse tests, IDE and debugging. In Quarkus it is always active, and there I use the advantages gladly. So: only after measuring, and then consistently for the whole module.'],
  ['c', 'Form batches', 'Write `class Batcher` with `static java.util.List<String> send(java.util.List<String> statements, int size, boolean order)`. Each statement is a table name. Consecutive equal ones are combined into batches of at most `size` and reported as `"order x3"`. With `order = true` the statements are first grouped by table, in the order of first appearance.',
    `import java.util.*;

class Batcher {
    static List<String> send(List<String> statements, int size, boolean order) {
        return statements.stream().map(s -> s + " x1").toList();
    }
}`,
    `List<String> s = List.of("order", "line", "line", "order", "line", "line", "line");
checkEq(List.of("order x1", "line x2", "order x1", "line x3"), Batcher.send(s, 10, false), "only neighbours");
checkEq(List.of("order x2", "line x5"), Batcher.send(s, 10, true), "sorted by table");
checkEq(List.of("order x2", "line x2", "line x2", "line x1"), Batcher.send(s, 2, true), "maximum size");
checkEq(List.of(), Batcher.send(List.of(), 5, true), "empty");`,
    `import java.util.*;

class Batcher {
    static List<String> send(List<String> statements, int size, boolean order) {
        List<String> all = statements;
        if (order) {
            Map<String, List<String>> groups = new LinkedHashMap<>();
            for (String s : statements) groups.computeIfAbsent(s, k -> new ArrayList<>()).add(s);
            all = groups.values().stream().flatMap(List::stream).toList();
        }
        List<String> out = new ArrayList<>();
        int n = 0;
        for (int i = 0; i < all.size(); i++) {
            n++;
            boolean last = i == all.size() - 1 || !all.get(i + 1).equals(all.get(i));
            if (last || n == size) { out.add(all.get(i) + " x" + n); n = 0; }
        }
        return out;
    }
}`],
  ['c', 'Import with flush and clear', 'Write `class Importer` with the constructor `Importer(int batch)`, `void run(java.util.Iterator<String> rows)`, `java.util.List<Integer> batches()` (sizes of the packets sent), `int maxManaged()` and `int skipped()`. Blank rows are skipped and do not count towards the batch. After each full packet the context is emptied; a rest is sent at the end. No empty packets.',
    `import java.util.*;

class Importer {
    private final List<Integer> batches = new ArrayList<>();
    private int managed, max, skipped;
    Importer(int batch) { }
    void run(Iterator<String> rows) {
        while (rows.hasNext()) { rows.next(); managed++; max = Math.max(max, managed); }
        batches.add(managed);
    }
    List<Integer> batches() { return batches; }
    int maxManaged() { return max; }
    int skipped() { return skipped; }
}`,
    `Importer a = new Importer(3);
a.run(List.of("a", " ", "b", "c", "d", "", "e", "f", "g").iterator());
checkEq(List.of(3, 3, 1), a.batches(), "packets"); checkEq(3, a.maxManaged(), "never more than one batch"); checkEq(2, a.skipped(), "blank rows");
Importer b = new Importer(2);
b.run(List.of("a", "b", "c", "d").iterator());
checkEq(List.of(2, 2), b.batches(), "no empty packet at the end");
Importer c = new Importer(5);
c.run(List.<String>of().iterator());
checkEq(List.of(), c.batches(), "nothing to send"); checkEq(0, c.maxManaged(), "empty");`,
    `import java.util.*;

class Importer {
    private final int batch;
    private final List<Integer> batches = new ArrayList<>();
    private int managed, max, skipped;
    Importer(int batch) { this.batch = batch; }
    void run(Iterator<String> rows) {
        while (rows.hasNext()) {
            if (rows.next().isBlank()) { skipped++; continue; }
            managed++;
            max = Math.max(max, managed);
            if (managed == batch) flushAndClear();
        }
        if (managed > 0) flushAndClear();
    }
    private void flushAndClear() { batches.add(managed); managed = 0; }
    List<Integer> batches() { return batches; }
    int maxManaged() { return max; }
    int skipped() { return skipped; }
}`],
  ['c', 'A statement counter for tests', 'Write `class SqlCounter` with `void onSql(String sql)`, `void reset()`, `int count(String verb)` (`"select"`, `"insert"` …, upper/lower case and leading blanks do not matter), `int total()` and `void assertAtMost(int max)`. If there are more statements, `assertAtMost` throws an `AssertionError` with the message `"5 statements, allowed 2"`.',
    `class SqlCounter {
    private int total;
    void onSql(String sql) { total++; }
    void reset() { }
    int count(String verb) { return total; }
    int total() { return total; }
    void assertAtMost(int max) { }
}`,
    `SqlCounter c = new SqlCounter();
for (String s : List.of("select a from b", "  SELECT 1", "insert into t values (1)", "update t set x = 1", "select x")) c.onSql(s);
checkEq(3, c.count("select"), "select"); checkEq(1, c.count("INSERT"), "insert"); checkEq(0, c.count("delete"), "delete"); checkEq(5, c.total(), "total");
c.assertAtMost(5);
String msg = "";
try { c.assertAtMost(2); } catch (AssertionError e) { msg = e.getMessage(); }
checkEq("5 statements, allowed 2", msg, "message");
c.reset();
checkEq(0, c.total() + c.count("select"), "after reset");`,
    `import java.util.*;

class SqlCounter {
    private final Map<String, Integer> byVerb = new HashMap<>();
    void onSql(String sql) { byVerb.merge(sql.strip().split("\\\\s+")[0].toLowerCase(), 1, Integer::sum); }
    void reset() { byVerb.clear(); }
    int count(String verb) { return byVerb.getOrDefault(verb.toLowerCase(), 0); }
    int total() { return byVerb.values().stream().mapToInt(Integer::intValue).sum(); }
    void assertAtMost(int max) {
        if (total() > max) throw new AssertionError(total() + " statements, allowed " + max);
    }
}`],
],
};
