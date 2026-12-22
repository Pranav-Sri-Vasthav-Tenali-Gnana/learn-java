export default {
'dp-adapter': [
  ['m', 'What is the intent of Adapter?', ['Convert the interface of a class into one that clients expect', 'Add behaviour without changing the interface', 'Create objects without naming classes', 'Simplify a subsystem'], 0, 'The adaptee stays the same, its interface is translated.'],
  ['m', 'What is the “adaptee”?', ['The interface the client uses', 'The client', 'The wrapper class', 'The existing class with the unsuitable interface'], 3, 'The adapter forwards to it.'],
  ['m', 'What does an object adapter use to reach the adaptee?', ['Inheritance', 'Reflection', 'Static imports', 'Composition: a field'], 3, 'The adaptee is normally passed into the constructor.'],
  ['m', 'What is a drawback of the class adapter (`extends Adaptee`)?', ['It needs more memory', 'It cannot implement an interface', 'It exposes the adaptee’s public methods and uses the only superclass', 'It is not thread-safe'], 2, 'Clients can bypass the translation.'],
  ['m', 'The vendor class is `final`. Which form is possible?', ['Class adapter', 'Neither', 'Both', 'Object adapter'], 3, 'A final class cannot be extended, but it can be held.'],
  ['m', 'From whose point of view should the target interface be designed?', ['The vendor’s', 'The database’s', 'The client’s, in domain terms', 'The test framework’s'], 2, 'Otherwise the next vendor will not fit.'],
  ['m', 'The SDK returns a code the adapter does not know. What should it do?', ['Return success', 'Return null', 'Fail with a clear exception', 'Ignore it'], 2, 'Unknown results must not pass as success.'],
  ['m', 'Why wrap the vendor’s exceptions?', ['To hide the stack trace', 'Because unchecked exceptions are faster', 'The compiler requires it', 'So that clients need no vendor types, while the cause is kept'], 3, 'Pass the original as cause.'],
  ['m', 'Which JDK class is an adapter?', ['`InputStreamReader`', '`BufferedInputStream`', '`ArrayList`', '`Optional`'], 0, 'Bytes to characters. BufferedInputStream keeps the interface, so it is a decorator.'],
  ['m', 'What does `Arrays.asList(array)` return?', ['A fixed-size List view on the array', 'An independent ArrayList', 'An immutable list', 'A stream'], 0, 'set writes through, add and remove throw.'],
  ['m', 'What is the shortest adapter from an existing method to `Runnable`?', ['An anonymous class', 'A proxy', 'A method reference such as `service::reload`', 'An enum'], 2, 'The compiler creates the object implementing the interface.'],
  ['m', 'Why does a `Predicate<String>` not work where `Function<String, Boolean>` is expected?', ['Predicate is not functional', 'Boolean is final', 'It does work', 'They are unrelated types although the shape is similar'], 3, 'Write predicate::test to adapt.'],
  ['m', 'How do Adapter and Decorator differ?', ['Adapter changes the interface, Decorator keeps it and adds behaviour', 'Decorator changes the interface', 'They are the same', 'Adapter wraps several objects'], 0, 'The interface question separates them.'],
  ['m', 'How do Adapter and Facade differ?', ['Facade fits one object to an existing interface', 'Facade uses inheritance', 'Adapter fits to an expected interface, Facade offers a new simpler one over many classes', 'Adapter is only for legacy code'], 2, 'Make it fit, against make it easy.'],
  ['m', 'What does Spring MVC’s `HandlerAdapter` do?', ['It converts JSON', 'It opens connections', 'It caches responses', 'It lets DispatcherServlet call handlers of different shapes uniformly'], 3, 'New handler types need a new adapter, not a change to the servlet.'],
  ['m', 'You own both classes, and nobody else uses them. What is usually best?', ['Write an adapter', 'Change one interface so that they fit', 'Write two adapters', 'Use reflection'], 1, 'A layer between two classes you control is unnecessary.'],
  ['m', 'Many adapters throw `UnsupportedOperationException` for the same method. What does that suggest?', ['The target interface is too wide', 'The adaptees are broken', 'The adapters should be singletons', 'Java lacks generics'], 0, 'Split the interface, so that only capable classes promise the method.'],
  ['m', 'What does the phrase “do not mock what you do not own” recommend here?', ['Mock the vendor’s class in client tests', 'Mock or fake your own target interface', 'Never write tests', 'Copy the vendor’s class'], 1, 'Mocks of foreign classes only confirm your own assumptions.'],
  ['m', 'What are “ports and adapters” in hexagonal architecture?', ['Network ports', 'Your interfaces and the classes that connect technology to them', 'Two kinds of database', 'Servlet filters'], 1, 'A port is the target, the adapter implements it for JPA, Kafka and so on.'],
  ['m', 'Which conversion is dangerous when changing euros to cents?', ['`movePointRight(2).longValueExact()`', '`(long) (amount.doubleValue() * 100)`', '`movePointRight(2).toBigIntegerExact()`', '`setScale(2, RoundingMode.UNNECESSARY)`'], 1, 'Binary fractions and truncation can lose a cent silently; the exact methods throw instead.'],
  ['o', `String[] a = {"b", "a"};
List<String> l = Arrays.asList(a);
Collections.sort(l);
System.out.println(a[0] + l.size());`, ['b2', 'a2', 'UnsupportedOperationException', 'a0'], 1, 'Sorting the view sorts the array behind it.'],
  ['o', `Integer[] a = {1, 2};
List<Integer> l = Arrays.asList(a);
List<Integer> c = new ArrayList<>(l);
a[0] = 9;
System.out.println(l.get(0) + " " + c.get(0));`, ['9 1', '9 9', '1 1', '1 9'], 0, 'asList is a view on the array, new ArrayList copies.'],
  ['o', `List<String> l = Arrays.asList("a", "b");
try {
    l.set(0, "z");
    l.remove(0);
    System.out.println(l);
} catch (UnsupportedOperationException e) {
    System.out.println("UOE " + l);
}`, ['[b]', 'UOE [a, b]', '[z, b]', 'UOE [z, b]'], 3, 'set is possible, changing the size is not.'],
  ['o', `int[] a = {1, 2, 3};
System.out.println(Arrays.asList(a).size() + " " + Arrays.asList(1, 2, 3).size());`, ['3 3', '1 1', '1 3', '3 1'], 2, 'An int[] is a single object for the generic varargs parameter, so you get a List<int[]> with one element.'],
  ['o', `class Fahrenheit { double read() { return 212; } }
interface Celsius { double celsius(); }
class Adapter implements Celsius {
    private final Fahrenheit f;
    Adapter(Fahrenheit f) { this.f = f; }
    public double celsius() { return (f.read() - 32) * 5 / 9; }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(new Adapter(new Fahrenheit()).celsius());
    }
}`, ['212.0', '100.0', '100', '180.0'], 1, 'The adapter converts the unit; the result is a double.'],
  ['o', `class Fahrenheit { double read() { return 212; } }
interface Celsius { double celsius(); }
public class Main {
    public static void main(String[] args) {
        Fahrenheit f = new Fahrenheit();
        Celsius c = () -> 5 / 9 * (f.read() - 32);
        System.out.println(c.celsius());
    }
}`, ['100.0', '0', '0.0', '180.0'], 2, '5 / 9 is integer division and gives 0 before the multiplication.'],
  ['o', `class Old {
    public void print(String s) { System.out.print("<" + s + ">"); }
}
interface Printer { void print(String s); }
class Bridge extends Old implements Printer {}
public class Main {
    public static void main(String[] args) {
        Printer p = new Bridge();
        p.print("x");
        System.out.println(p instanceof Old);
    }
}`, ['<x>true', '<x>false', 'compile error', 'xtrue'], 0, 'The inherited public method satisfies the interface: a class adapter without a body.'],
  ['o', `Predicate<String> p = String::isEmpty;
Function<String, Boolean> f = p.negate()::test;
System.out.println(f.apply("") + " " + f.andThen(b -> !b).apply(""));`, ['true false', 'false false', 'true true', 'false true'], 3, 'negate gives “not empty”; for the empty string false, which andThen inverts.'],
  ['o', `Vector<Integer> v = new Vector<>(List.of(3, 1, 2));
Enumeration<Integer> e = v.elements();
e.nextElement();
System.out.println(Collections.list(e));`, ['[3, 1, 2]', '[1, 2]', '[3, 1]', '[]'], 1, 'Collections.list adapts what is left of the enumeration to an ArrayList.'],
  ['o', `import java.io.*;
import java.nio.charset.StandardCharsets;

public class Main {
    public static void main(String[] args) throws IOException {
        byte[] b = "é".getBytes(StandardCharsets.UTF_8);
        Reader ok = new InputStreamReader(new ByteArrayInputStream(b), StandardCharsets.UTF_8);
        Reader bad = new InputStreamReader(new ByteArrayInputStream(b), StandardCharsets.ISO_8859_1);
        System.out.println(count(ok) + " " + count(bad));
    }
    static int count(Reader r) throws IOException {
        int n = 0;
        while (r.read() != -1) n++;
        return n;
    }
}`, ['1 1', '2 2', '1 2', '2 1'], 2, 'Two UTF-8 bytes are one character; read as Latin-1 they become two.'],
  ['o', `class PayException extends RuntimeException {
    PayException(String m, Throwable c) { super(m, c); }
}
public class Main {
    static void charge() {
        try {
            throw new java.io.IOException("timeout");
        } catch (java.io.IOException e) {
            throw new PayException("charge failed", e);
        }
    }
    public static void main(String[] args) {
        try { charge(); }
        catch (PayException e) { System.out.println(e.getMessage() + "/" + e.getCause().getMessage()); }
    }
}`, ['timeout/charge failed', 'charge failed/timeout', 'charge failed/null', 'timeout/timeout'], 1, 'The new exception has its own message and keeps the original as cause.'],
  ['o', `Runnable r = () -> System.out.print("run ");
var c = java.util.concurrent.Executors.callable(r, 42);
System.out.println(c.call());`, ['run 42', '42 run', 'run null', '42'], 0, 'The JDK adapts a Runnable to a Callable: run first, then return the given value.'],
  ['t', 'Explain Adapter with its roles and a realistic example.', 'Adapter converts the interface of an existing class into the interface that a client expects. The client works with the target, for example PaymentGateway with charge(Money). The adaptee is the vendor’s SDK with makePayment(long cents, String iso) and an int result. The adapter implements PaymentGateway, holds the SDK in a field and translates: BigDecimal to cents, code 0 to Ok, 51 to Declined, vendor exceptions to PaymentException.\nThe client has no vendor import. If the vendor changes, or a second one is added, I write another adapter and change one line of configuration. In the JDK, InputStreamReader is an adapter from byte stream to Reader.'],
  ['t', 'Compare object adapter and class adapter in Java.', 'The object adapter implements the target and holds the adaptee as a field. It can adapt final classes, existing instances and all subclasses of the adaptee, and it keeps the adaptee private. In tests I can pass a fake. The class adapter extends the adaptee and implements the target. It saves one field and can override protected methods of the adaptee.\nIn Java the class adapter uses the only superclass, is bound to one concrete adaptee, and inherits its complete public API, so clients can go around the translation. Methods with the same signature in both types also collide. That is why I use composition by default and inheritance only if I must override something in the adaptee.'],
  ['t', 'What besides method names must a good adapter translate?', 'Units and types: euros to cents, milliseconds to Duration, java.util.Date to Instant. Error signals: return codes and checked vendor exceptions become result types or my own exceptions, with the original as cause. Null conventions: null becomes Optional.empty() or an empty list. Sometimes also order, indexing or paging, for example a vendor that starts at page 1.\nI list these conversions first and test each one. Rounding must be explicit, for example with longValueExact, which throws on fractions. Unknown codes must raise an exception. An adapter that only renames is easy to write, but the bugs sit in these details.'],
  ['t', 'How do Adapter, Decorator, Proxy and Facade differ, although their code looks alike?', 'All of them hold another object and forward calls. The question is what happens to the interface and why. An adapter offers a different interface, one that already exists and that the client needs. A decorator has the same interface and adds behaviour, such as buffering, and several can be stacked. A proxy has the same interface too, but controls access: lazy loading, permissions, remote calls, transactions.\nA facade offers a new, simpler interface to a group of classes. So: same interface means decorator or proxy; different interface means adapter, for one object that must fit, or facade, for a subsystem that should be easier to use.'],
  ['t', 'Where do you find adapters in the JDK and in Spring?', 'In the JDK, InputStreamReader and OutputStreamWriter adapt byte streams to character streams with a charset. Arrays.asList puts the List interface on an array; it is a fixed-size view, so set writes through and add throws UnsupportedOperationException. Collections.enumeration and Collections.list connect Enumeration and collections, Executors.callable turns a Runnable into a Callable.\nIn Spring MVC, DispatcherServlet calls handlers through HandlerAdapter, with one adapter for annotated methods and others for older or functional styles. MessageListenerAdapter lets an ordinary method receive messages. SQLExceptionTranslator adapts vendor error codes to Spring’s exception hierarchy.'],
  ['t', 'How have lambdas changed the use of Adapter?', 'If the target is a functional interface, a class is no longer needed. A method reference like service::reload adapts a method to Runnable, Callable or any interface with a matching shape, and Comparator.comparing(User::name) builds a comparator from a getter. Small mismatches between functional types are solved the same way: predicate::test turns a Predicate into a Function.\nFor checked exceptions I keep a helper that turns a Callable into a Supplier and wraps the exception. I still write a named class when the target has several methods, when the adapter has state such as a configured SDK, or when the translation has enough rules to deserve its own tests.'],
  ['t', 'What is the connection between Adapter and hexagonal architecture?', 'In hexagonal architecture, or ports and adapters, the domain defines interfaces for everything it needs from outside: storing orders, charging cards, sending mail. These are the ports, in pattern terms the targets. For every technology there is an adapter that implements the port: a JPA repository class, a Kafka publisher, a vendor client. The dependency points from the adapter to the domain.\nOn the incoming side, a REST controller or message listener is an adapter that translates a request into a call on the application service. The benefit is the same as for the single pattern, applied to all borders: the domain is testable without infrastructure, and technology can be exchanged at one place.'],
  ['t', 'How do you test code around an adapter?', 'On three levels. The client gets a fake implementation of the target, a small class with a list or a lambda; these tests are fast and can produce every outcome, including declined payments and timeouts. The adapter gets its own tests for the translation: which values reach the SDK and what each code or exception becomes. If the SDK speaks HTTP, I simulate the server with a tool such as WireMock.\nFinally, a few contract tests run against the vendor’s sandbox, perhaps nightly, because only they show that my understanding of the vendor is right. I avoid mocking the vendor’s class in client tests, since that spreads knowledge of its API again.'],
  ['t', 'When is an adapter the wrong solution?', 'When I own both sides. Then I change one of the interfaces and remove the mismatch; an adapter would only preserve it. Also when the target needs things the adaptee cannot deliver: if half of the methods throw UnsupportedOperationException, the adapter lies about its type, and the interface should be split or another component chosen.\nA third case is an adapter with business logic. If it calculates discounts or decides about retries for a specific process, that knowledge ends up in the infrastructure and is duplicated in the next adapter. An adapter translates. Decisions belong in the domain, technical additions such as retry in a decorator around the target.'],
  ['t', 'What does `Arrays.asList` teach about adapters?', 'It returns a List whose storage is the array itself. Both directions are live: list.set changes the array, and an assignment to the array is visible in the list. So the adapter copies nothing and costs almost nothing. The limits of the adaptee show through: an array has a fixed length, so add and remove throw UnsupportedOperationException.\nThe lesson is to document whether an adapter is a view or a copy, and to fail clearly for operations the adaptee cannot support. If I need independence, I copy: new ArrayList<>(Arrays.asList(a)), or List.of(a) for an unmodifiable copy. A known trap is an int[]: it becomes a list with one element, the array.'],
  ['c', 'Temperature sensor', 'The adaptee `LegacySensor` returns tenths of a degree Fahrenheit as `int`, or `-9999` for “no reading”. Write `class SensorAdapter implements Thermometer`, where `OptionalDouble celsius()` returns the value in Celsius rounded to one decimal, or empty for “no reading”.', `import java.util.*;

interface Thermometer { OptionalDouble celsius(); }
class LegacySensor {
    private final int raw;
    LegacySensor(int raw) { this.raw = raw; }
    int readTenthsF() { return raw; }
}
class SensorAdapter implements Thermometer {
    SensorAdapter(LegacySensor s) {}
    public OptionalDouble celsius() { return OptionalDouble.of(0); }
}`, `checkEq(OptionalDouble.of(100.0), new SensorAdapter(new LegacySensor(2120)).celsius(), "boiling");
checkEq(OptionalDouble.of(0.0), new SensorAdapter(new LegacySensor(320)).celsius(), "freezing");
checkEq(OptionalDouble.of(37.0), new SensorAdapter(new LegacySensor(986)).celsius(), "body");
checkEq(OptionalDouble.of(21.3), new SensorAdapter(new LegacySensor(703)).celsius(), "rounded");
checkEq(OptionalDouble.empty(), new SensorAdapter(new LegacySensor(-9999)).celsius(), "no reading");`, `import java.util.*;

interface Thermometer { OptionalDouble celsius(); }
class LegacySensor {
    private final int raw;
    LegacySensor(int raw) { this.raw = raw; }
    int readTenthsF() { return raw; }
}

class SensorAdapter implements Thermometer {
    private static final int NONE = -9999;
    private final LegacySensor sensor;
    SensorAdapter(LegacySensor s) { sensor = s; }

    public OptionalDouble celsius() {
        int raw = sensor.readTenthsF();
        if (raw == NONE) return OptionalDouble.empty();
        double c = (raw / 10.0 - 32) * 5 / 9;
        return OptionalDouble.of(Math.round(c * 10) / 10.0);
    }
}`],
  ['c', 'A String as a List', 'Write `class CharList extends java.util.AbstractList<Character>` that adapts a `StringBuilder` to a **live** list: `get`, `set` (returns the old character), `size`, `add(int, Character)` and `remove(int)` all work on the builder. A bad index throws `IndexOutOfBoundsException`.', `class CharList extends java.util.AbstractList<Character> {
    CharList(StringBuilder sb) {}
    @Override public Character get(int i) { return 'x'; }
    @Override public int size() { return 0; }
}`, `StringBuilder sb = new StringBuilder("cab");
List<Character> l = new CharList(sb);
checkEq(3, l.size(), "size");
Collections.sort(l);
checkEq("abc", sb.toString(), "sort writes through");
checkEq('a', l.set(0, 'z'), "set returns the old value");
l.add('!');
checkEq('b', l.remove(1), "remove by index");
checkEq("zc!", sb.toString(), "live");
sb.append("?");
checkEq(4, l.size(), "builder changes are visible");
boolean ioobe = false;
try { l.get(9); } catch (IndexOutOfBoundsException e) { ioobe = true; }
check(ioobe, "bad index");`, `class CharList extends java.util.AbstractList<Character> {
    private final StringBuilder sb;
    CharList(StringBuilder sb) { this.sb = sb; }

    @Override public Character get(int i) { return sb.charAt(i); }
    @Override public int size() { return sb.length(); }
    @Override public Character set(int i, Character c) {
        char old = sb.charAt(i);
        sb.setCharAt(i, c);
        return old;
    }
    @Override public void add(int i, Character c) { sb.insert(i, c.charValue()); }
    @Override public Character remove(int i) {
        char old = sb.charAt(i);
        sb.deleteCharAt(i);
        return old;
    }
}`],
  ['c', 'Storage adapter', 'Your code uses `Store` (`Optional<String> find(String key)`, `void save(String key, String value)`). The adaptee `RawKv` returns `null` for a missing key and throws the checked `KvException`. Write `RawKvAdapter implements Store`: keys get the prefix given to the constructor, `null` becomes empty, and `KvException` becomes `StoreException` (unchecked, given) with the original as cause.', `import java.util.*;

interface Store { Optional<String> find(String key); void save(String key, String value); }
class StoreException extends RuntimeException { StoreException(String m, Throwable c) { super(m, c); } }
class KvException extends Exception { KvException(String m) { super(m); } }
class RawKv {
    final Map<String, String> data = new TreeMap<>();
    String get(String k) throws KvException { if (k.endsWith("!")) throw new KvException("bad key"); return data.get(k); }
    void put(String k, String v) throws KvException { if (k.endsWith("!")) throw new KvException("bad key"); data.put(k, v); }
}
class RawKvAdapter implements Store {
    RawKvAdapter(RawKv kv, String prefix) {}
    public Optional<String> find(String key) { return null; }
    public void save(String key, String value) {}
}`, `RawKv kv = new RawKv();
Store s = new RawKvAdapter(kv, "shop:");
s.save("a", "1");
checkEq("{shop:a=1}", kv.data.toString(), "prefix on save");
checkEq(Optional.of("1"), s.find("a"), "found");
checkEq(Optional.empty(), s.find("b"), "missing");
Throwable cause = null;
try { s.find("x!"); } catch (StoreException e) { cause = e.getCause(); }
check(cause instanceof KvException, "find wraps with cause");
cause = null;
try { s.save("x!", "1"); } catch (StoreException e) { cause = e.getCause(); }
check(cause instanceof KvException, "save wraps with cause");`, `import java.util.*;

interface Store { Optional<String> find(String key); void save(String key, String value); }
class StoreException extends RuntimeException { StoreException(String m, Throwable c) { super(m, c); } }
class KvException extends Exception { KvException(String m) { super(m); } }
class RawKv {
    final Map<String, String> data = new TreeMap<>();
    String get(String k) throws KvException { if (k.endsWith("!")) throw new KvException("bad key"); return data.get(k); }
    void put(String k, String v) throws KvException { if (k.endsWith("!")) throw new KvException("bad key"); data.put(k, v); }
}

class RawKvAdapter implements Store {
    private final RawKv kv;
    private final String prefix;
    RawKvAdapter(RawKv kv, String prefix) { this.kv = kv; this.prefix = prefix; }

    public Optional<String> find(String key) {
        try {
            return Optional.ofNullable(kv.get(prefix + key));
        } catch (KvException e) {
            throw new StoreException("find " + key, e);
        }
    }

    public void save(String key, String value) {
        try {
            kv.put(prefix + key, value);
        } catch (KvException e) {
            throw new StoreException("save " + key, e);
        }
    }
}`],
],
'dp-bridge': [
  ['m', 'What is the intent of Bridge?', ['Decouple an abstraction from its implementation so both can vary independently', 'Make two incompatible interfaces work together', 'Add responsibilities at run time', 'Share many small objects'], 0, 'Two hierarchies are connected by a reference.'],
  ['m', 'Which symptom points to Bridge?', ['A class with too many fields', 'A constructor with many parameters', 'A slow method', 'Subclasses for every combination of two properties'], 3, 'Names such as AlertSms and AlertEmail combine two dimensions.'],
  ['m', 'Five shapes and four renderers: how many classes with one hierarchy, how many with Bridge?', ['20 and 9', '9 and 20', '20 and 5', '9 and 4'], 0, '5 × 4 against 5 + 4, not counting the interfaces.'],
  ['m', 'What does the abstraction hold?', ['A list of clients', 'A copy of each concrete implementor', 'A reference to the implementor', 'A class loader'], 2, 'This reference is the bridge.'],
  ['m', 'What kind of operations should the implementor offer?', ['The same as the abstraction', 'Business rules', 'Only getters', 'Primitive operations of the platform'], 3, 'The abstraction builds higher operations from them.'],
  ['m', 'The abstraction only forwards each method one to one. What does that mean?', ['A perfect bridge', 'It is a flyweight', 'The extra layer adds nothing', 'It must be abstract'], 2, 'Both sides should be on different levels.'],
  ['m', 'What is wrong with `if (channel instanceof SmsChannel)` in the abstraction?', ['instanceof is slow', 'It does not compile', 'Nothing', 'The abstraction depends on concrete implementors again'], 3, 'Add a primitive such as maxLength() instead.'],
  ['m', 'How does Bridge differ from Adapter?', ['Bridge is planned before, Adapter connects existing interfaces afterwards', 'Bridge wraps several objects', 'Adapter needs two hierarchies', 'There is no difference'], 0, 'The timing and the intent differ, the code can look the same.'],
  ['m', 'How does Bridge differ from Strategy?', ['Strategy cannot use lambdas', 'Bridge needs reflection', 'Strategy exchanges one algorithm in one context; Bridge separates two hierarchies', 'Strategy is structural'], 2, 'The structure is similar, the purpose is not.'],
  ['m', 'Which design principle does Bridge demonstrate?', ['Composition over inheritance', 'Convention over configuration', 'Do not repeat yourself in tests', 'Fail fast'], 0, 'One inheritance axis is replaced by a field.'],
  ['m', 'What can composition do here that inheritance cannot?', ['Call private methods', 'Override final methods', 'Avoid interfaces', 'Exchange the implementation while the object lives'], 3, 'An object’s class is fixed, a reference can change.'],
  ['m', 'Why is JDBC named as an example?', ['It uses XML', 'DriverManager is abstract', 'Applications and drivers vary independently on both sides of the java.sql interfaces', 'Statements are immutable'], 2, 'JdbcTemplate or Hibernate on one side, vendor drivers on the other.'],
  ['m', 'What are SLF4J’s “bridge” modules such as `jul-to-slf4j` in pattern terms?', ['Bridges', 'Proxies', 'Factories', 'Adapters'], 3, 'They make an existing API deliver into another one.'],
  ['m', 'What does `Collections.newSetFromMap(new IdentityHashMap<>())` give?', ['A set comparing elements by `==`', 'A sorted set', 'An immutable set', 'A set of maps'], 0, 'The set’s behaviour comes from the map behind it.'],
  ['m', 'Many abstractions share one implementor object. What must it be?', ['Serializable', 'An enum', 'Stateless or thread-safe', 'Cloneable'], 2, 'Otherwise users of the same channel disturb each other.'],
  ['m', 'Only e-mail can carry attachments. How do you make the compiler reject a receipt by SMS?', ['Throw UnsupportedOperationException', 'Write a comment', 'Catch the error in the client', 'Let the constructor accept only `AttachmentChannel`'], 3, 'A narrower parameter type excludes invalid pairs.'],
  ['m', 'Most combinations of the two dimensions are invalid. What follows?', ['Bridge fits especially well', 'The dimensions are not independent, Bridge does not fit', 'More subclasses are needed', 'Use a singleton'], 1, 'Independence is the condition for the pattern.'],
  ['m', 'How does the number of unit test classes grow with Bridge?', ['M × N', 'M + N', '2 to the power of N', 'It does not grow'], 1, 'Each side is tested alone, with one loop over all pairs as a smoke test.'],
  ['m', 'When should you not build a bridge yet?', ['When both dimensions have several variants', 'When one dimension has a single variant and no second is planned', 'When two teams deliver the sides', 'When classes multiply'], 1, 'Extracting an interface later is easy.'],
  ['m', 'What is Fowler’s name for the refactoring that leads to Bridge?', ['Extract Method', 'Tease Apart Inheritance', 'Inline Class', 'Replace Temp with Query'], 1, 'One hierarchy doing two jobs becomes two hierarchies.'],
  ['o', `interface Pen { String line(int n); }
abstract class Shape {
    final Pen pen;
    Shape(Pen p) { pen = p; }
    abstract String draw();
}
class Square extends Shape {
    Square(Pen p) { super(p); }
    String draw() { return pen.line(4) + "|" + pen.line(4); }
}
public class Main {
    public static void main(String[] args) {
        Pen dots = n -> ".".repeat(n), dash = n -> "-".repeat(n / 2);
        System.out.println(new Square(dots).draw() + " " + new Square(dash).draw());
    }
}`, ['....|.... ----|----', '....|.... --|--', '--|-- ....|....', '4|4 2|2'], 1, 'The same shape uses two pens; the dash pen halves the length.'],
  ['o', `interface Out { String put(String s); default int max() { return 100; } }
class Tiny implements Out {
    public String put(String s) { return "<" + s + ">"; }
    public int max() { return 2; }
}
class Msg {
    final Out out;
    Msg(Out o) { out = o; }
    String send(String s) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < s.length(); i += out.max())
            sb.append(out.put(s.substring(i, Math.min(s.length(), i + out.max()))));
        return sb.toString();
    }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(new Msg(new Tiny()).send("abcde") + new Msg(s -> "[" + s + "]").send("abcde"));
    }
}`, ['<ab><cd><e>[abcde]', '<abcde>[abcde]', '<ab><cd>[abcde]', '<ab><cd><e>[ab][cd][e]'], 0, 'The abstraction splits by a property of the implementor; the lambda uses the default 100.'],
  ['o', `Set<String> s = Collections.newSetFromMap(new IdentityHashMap<>());
String a = new String("x"), b = new String("x");
System.out.println(s.add(a) + " " + s.add(b) + " " + s.add(a) + " " + s.size());`, ['true false false 1', 'true true true 3', 'true true false 2', 'false true false 2'], 2, 'a and b are equal but not identical, so both are added.'],
  ['o', `Set<String> s = Collections.newSetFromMap(new TreeMap<String, Boolean>(Comparator.reverseOrder()));
s.addAll(List.of("a", "c", "b"));
System.out.println(s);`, ['[a, c, b]', '[a, b, c]', '[b, c, a]', '[c, b, a]'], 3, 'The order comes from the map on the other side.'],
  ['o', `import java.util.*;

interface Channel { void deliver(String t); }
class Note {
    private Channel channel;
    Note(Channel c) { channel = c; }
    void via(Channel c) { channel = c; }
    void send(String t) { channel.deliver(t); }
}
public class Main {
    public static void main(String[] args) {
        List<String> mail = new ArrayList<>(), sms = new ArrayList<>();
        Note n = new Note(mail::add);
        n.send("1");
        n.via(sms::add);
        n.send("2");
        n.send("3");
        System.out.println(mail + " " + sms);
    }
}`, ['[1, 2, 3] []', '[1] [2, 3]', '[] [1, 2, 3]', '[1] [1, 2, 3]'], 1, 'The implementor is exchanged after the first message.'],
  ['o', `abstract class Remote {
    protected final int[] volume;
    Remote(int[] device) { volume = device; }
    void up() { volume[0] += step(); }
    int step() { return 1; }
}
class Fast extends Remote {
    Fast(int[] d) { super(d); }
    @Override int step() { return 10; }
}
public class Main {
    public static void main(String[] args) {
        int[] tv = {0};
        Remote a = new Remote(tv) {}, b = new Fast(tv);
        a.up(); b.up(); a.up();
        System.out.println(tv[0]);
    }
}`, ['2', '10', '12', '3'], 2, 'Two abstractions share one device: 1 + 10 + 1.'],
  ['o', `enum Color {
    RED("r"), BLUE("b");
    final String c;
    Color(String c) { this.c = c; }
}
enum Shape { CIRCLE, SQUARE }
public class Main {
    record Tile(Shape s, Color c) {
        public String toString() { return c.c + s.name().charAt(0); }
    }
    public static void main(String[] args) {
        StringBuilder sb = new StringBuilder();
        for (Shape s : Shape.values()) for (Color c : Color.values()) sb.append(new Tile(s, c)).append(' ');
        System.out.println(sb.toString().trim());
    }
}`, ['rC bC rS bS', 'rC rS bC bS', 'CIRCLEr CIRCLEb SQUAREr SQUAREb', 'rC bS'], 0, 'Two fields express all four pairs. The outer loop runs over the shapes.'],
  ['o', `import java.util.function.*;

record Job(Supplier<String> what, UnaryOperator<String> how) {
    String run() { return how.apply(what.get()); }
}
public class Main {
    public static void main(String[] args) {
        UnaryOperator<String> up = String::toUpperCase, twice = s -> s + s;
        System.out.println(new Job(() -> "ab", up).run() + new Job(() -> "ab", twice).run());
    }
}`, ['ABABab', 'abAB', 'ABab', 'ABabab'], 3, 'Two independent functions, combined at construction.'],
  ['o', `class Base {
    String render() { return "base"; }
}
class Html extends Base {
    String render() { return "html:" + super.render(); }
}
class Bold extends Html {
    String render() { return "bold:" + super.render(); }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(new Bold().render());
    }
}`, ['bold:base', 'bold:html:base', 'html:bold:base', 'bold:html'], 1, 'One axis of inheritance fixes bold to HTML; bold plain text would need another class.'],
  ['o', `List<String> log = new ArrayList<>();
BiConsumer<String, String> channel = (to, text) -> log.add(to + ":" + text);
Consumer<String> alert = u -> { channel.accept(u, "!"); channel.accept(u, "!!"); };
Consumer<String> note = u -> channel.accept(u, "i");
alert.andThen(note).accept("a");
System.out.println(log.size() + " " + log.get(2));`, ['2 a:!!', '3 a:!!', '3 a:i', '1 a:i'], 2, 'Alert uses the primitive twice, note once.'],
  ['o', `import java.util.*;

interface Store { int size(); }
abstract class View {
    private final Store store;
    View(Store s) { store = s; }
    boolean empty() { return store.size() == 0; }
}
public class Main {
    public static void main(String[] args) {
        List<Integer> data = new ArrayList<>();
        View v = new View(data::size) {};
        boolean before = v.empty();
        data.add(1);
        System.out.println(before + " " + v.empty());
    }
}`, ['true true', 'true false', 'false false', 'false true'], 1, 'The method reference is bound to the list object, so later changes are visible.'],
  ['o', `Map<Integer, Boolean> m = new LinkedHashMap<>() {
    @Override protected boolean removeEldestEntry(Map.Entry<Integer, Boolean> e) { return size() > 2; }
};
Set<Integer> s = Collections.newSetFromMap(m);
s.add(1); s.add(2); s.add(1); s.add(3);
System.out.println(s);`, ['[2, 3]', '[1, 3]', '[1, 2, 3]', '[3]'], 0, 'Adding 1 again does not change insertion order, so 1 is the eldest and is evicted.'],
  ['t', 'Explain Bridge and the problem it solves.', 'A class hierarchy sometimes varies in two independent dimensions, for example message types and delivery channels. With one inheritance tree I need a class for each pair, M × N, and each new channel means one class per message type. Bridge splits the tree. The abstraction, Notification, has its own subclasses and holds a reference to an implementor, the interface Channel, with one class per channel. The number of classes falls to M + N, and every pair can be formed at construction: new Alert(new SmsChannel()).\nThe definition says that abstraction and implementation can vary independently; “implementation” means the other dimension, the platform with primitive operations.'],
  ['t', 'What is the difference between Bridge and Strategy?', 'The code is nearly the same: a class holds an interface and delegates to it. The difference is the purpose and the scale. Strategy exchanges one algorithm inside one context, such as a sort order or a price rule, and the client often picks it on purpose. Bridge organises a whole structure: the abstraction has subclasses with higher operations, and the implementor is a set of primitives for a platform.\nIf there is only one context class, I call it Strategy. If both sides have their own hierarchy and are developed separately, it is Bridge. In an interview I would say this openly, because the boundary is not sharp and the reason for the design matters more than its name.'],
  ['t', 'What is the difference between Bridge and Adapter?', 'Adapter solves a problem that already exists: I have a class and an interface that do not fit, and I cannot change at least one of them. The adapter translates between them afterwards. Bridge is a decision at design time: I see that something will vary in two ways and separate the two sides from the start, with an interface between them that I define.\nBoth can meet in one system. The implementor interface Channel is part of my bridge, and the concrete SmsChannel may be an adapter around a vendor’s SMS library. So the bridge gives the place where adapters plug in.'],
  ['t', 'How do you refactor an M × N hierarchy into a bridge?', 'I first name the two dimensions, using the class names: AlertSms is type and channel. Then I look at which code belongs to which dimension and choose the one with the smaller, more primitive interface as implementor. I create the interface, move the code of one variant into a class, and give the base class a final field for it, set in the constructor.\nNext, one after another, the combined subclasses are replaced: AlertSms becomes new Alert(new SmsChannel()). Tests run after each step. In the end the duplicated classes are deleted. Where a pair needed special code, I look for a missing primitive, for example maxLength(), before I accept a special case.'],
  ['t', 'Is JDBC a good example of Bridge?', 'In spirit, yes. On one side there is code with higher operations, such as JdbcTemplate or Hibernate. On the other side there are the drivers with primitives: open a connection, run a statement, move through a result. Between them are the interfaces in java.sql. New databases need no changes to applications, and new frameworks need no new drivers, so both sides vary independently.\nThe class diagram from the book does not match exactly, because the JDK has no abstract class with refined subclasses that holds a driver. From the perspective of Connection, which creates statements of one vendor, it is an abstract factory. I would name both views; one library can show several patterns.'],
  ['t', 'What do you do if not every combination of the two sides is valid?', 'First I ask how many are invalid. If it is most of them, the dimensions depend on each other and Bridge is not the right model. If it is a few, I make the difference visible. The strictest way is the type system: a Receipt constructor takes an AttachmentChannel, a subinterface that only e-mail implements, so receipt by SMS does not compile.\nThe more flexible way is a capability on the implementor: supports(ATTACHMENTS) or an Optional of an extra interface. The abstraction then chooses an alternative, such as a download link. What I avoid is a method that throws UnsupportedOperationException, because the invalid pair then compiles and fails in production.'],
  ['t', 'How do lambdas simplify Bridge?', 'If the implementor has one abstract method, each concrete implementor can be a lambda or a method reference, for example new Alert((to, text) -> log.add(text)) in a test. Extra properties such as maxLength become default methods, so the interface remains functional. Often only channels with real state, such as a connection pool, need a class.\nIf the refined abstractions differ in one function too, the class hierarchy on that side can also disappear: a record with a Function for the text and a Channel for the delivery. What remains is the central idea, two independent choices kept in two fields. For larger interfaces with several related operations I still prefer named classes.'],
  ['t', 'How do you test a design with Bridge?', 'Each side on its own. For the abstraction I use a recording implementor, usually a lambda that adds to a list, and check which primitives were called and with what: an alert is sent twice, a long report is split at maxLength. For each concrete implementor I test the primitives, for example against a fake SMTP or HTTP server. That is M + N test classes instead of M × N.\nBecause independence is an assumption, I add one cheap test that runs through all pairs and checks that nothing throws. When someone adds a channel or a message type, it takes part automatically if the variants come from an enum or a list of beans.'],
  ['t', 'When does Bridge do more harm than good?', 'When the second dimension exists only in imagination. An interface with a single implementation, introduced because we might change the database one day, makes the reader jump between two places and gives nothing back. Since the IDE can extract an interface in seconds, waiting for the second variant costs little.\nIt also harms when the sides are not independent. Then the abstraction starts to ask for the concrete implementor, or the implementor receives methods for a single message type, and each change touches both. I look for the sign that calls for it: a new feature in one dimension that needs several nearly equal classes in the other.'],
  ['t', 'Why can a reference do more than inheritance here?', 'Inheritance fixes the relation at compile time and for the entire life of the object. An AlertSms can never become an AlertEmail, and a class has only one superclass, so only one dimension can be expressed. A reference is chosen when the object is created, can come from configuration, can be shared by many objects and, if needed, replaced while the object lives.\nIt also separates what each side can see. A subclass knows the protected members of its parent and depends on its internal calls. The abstraction only sees the implementor’s interface. This is the general argument for composition over inheritance, and Bridge shows it best because the saving in classes can be counted.'],
  ['c', 'Shapes and renderers', 'Write `interface Renderer { String circle(int r); String rect(int w, int h); }` implementors `Svg` (`<circle r="5"/>`, `<rect width="2" height="3"/>`) and `Text` (`circle 5`, `rect 2x3`). Abstraction `abstract class Shape` with constructor `Shape(Renderer r)`, `abstract String draw()` and `abstract Shape scale(int f)`; subclasses `Circle(Renderer, int)` and `Rect(Renderer, int, int)`. `scale` returns a new shape with the same renderer.', `interface Renderer { String circle(int r); String rect(int w, int h); }
class Svg implements Renderer {
    public String circle(int r) { return ""; }
    public String rect(int w, int h) { return ""; }
}
class Text implements Renderer {
    public String circle(int r) { return ""; }
    public String rect(int w, int h) { return ""; }
}
abstract class Shape {
    Shape(Renderer r) {}
    abstract String draw();
    abstract Shape scale(int f);
}
class Circle extends Shape {
    Circle(Renderer r, int radius) { super(r); }
    String draw() { return ""; }
    Shape scale(int f) { return this; }
}
class Rect extends Shape {
    Rect(Renderer r, int w, int h) { super(r); }
    String draw() { return ""; }
    Shape scale(int f) { return this; }
}`, `checkEq("<circle r=\\"5\\"/>", new Circle(new Svg(), 5).draw(), "svg circle");
checkEq("<rect width=\\"2\\" height=\\"3\\"/>", new Rect(new Svg(), 2, 3).draw(), "svg rect");
checkEq("circle 5", new Circle(new Text(), 5).draw(), "text circle");
Shape s = new Rect(new Text(), 2, 3);
checkEq("rect 4x6", s.scale(2).draw(), "scaled");
checkEq("rect 2x3", s.draw(), "original unchanged");
Renderer loud = new Renderer() {
    public String circle(int r) { return "O" + r; }
    public String rect(int w, int h) { return "R" + w * h; }
};
checkEq("O9", new Circle(loud, 3).scale(3).draw(), "new renderer without edits");`, `interface Renderer { String circle(int r); String rect(int w, int h); }

class Svg implements Renderer {
    public String circle(int r) { return "<circle r=\\"" + r + "\\"/>"; }
    public String rect(int w, int h) { return "<rect width=\\"" + w + "\\" height=\\"" + h + "\\"/>"; }
}
class Text implements Renderer {
    public String circle(int r) { return "circle " + r; }
    public String rect(int w, int h) { return "rect " + w + "x" + h; }
}

abstract class Shape {
    protected final Renderer renderer;
    Shape(Renderer r) { renderer = r; }
    abstract String draw();
    abstract Shape scale(int f);
}
class Circle extends Shape {
    private final int radius;
    Circle(Renderer r, int radius) { super(r); this.radius = radius; }
    String draw() { return renderer.circle(radius); }
    Shape scale(int f) { return new Circle(renderer, radius * f); }
}
class Rect extends Shape {
    private final int w, h;
    Rect(Renderer r, int w, int h) { super(r); this.w = w; this.h = h; }
    String draw() { return renderer.rect(w, h); }
    Shape scale(int f) { return new Rect(renderer, w * f, h * f); }
}`],
  ['c', 'Remote controls and devices', 'Implementor: `interface Device { int volume(); void volume(int v); boolean on(); void on(boolean b); }`. Write `class Remote` (`togglePower()`, `louder()` +10, `quieter()` -10, always within 0–100, no effect on volume while the device is off) and `class AdvancedRemote extends Remote` with `mute()`, which sets 0 and, called again, restores the previous volume.', `interface Device { int volume(); void volume(int v); boolean on(); void on(boolean b); }
class Remote {
    protected final Device device;
    Remote(Device d) { device = d; }
    void togglePower() {}
    void louder() {}
    void quieter() {}
}
class AdvancedRemote extends Remote {
    AdvancedRemote(Device d) { super(d); }
    void mute() {}
}`, `class Tv implements Device {
    int v = 95; boolean on;
    public int volume() { return v; }
    public void volume(int x) { v = x; }
    public boolean on() { return on; }
    public void on(boolean b) { on = b; }
}
Tv tv = new Tv();
AdvancedRemote r = new AdvancedRemote(tv);
r.louder();
checkEq(95, tv.v, "off: no effect");
r.togglePower();
check(tv.on, "switched on");
r.louder();
checkEq(100, tv.v, "capped at 100");
r.quieter();
checkEq(90, tv.v, "quieter");
r.mute();
checkEq(0, tv.v, "muted");
r.mute();
checkEq(90, tv.v, "restored");
tv.v = 5;
new Remote(tv).quieter();
checkEq(0, tv.v, "not below 0");`, `interface Device { int volume(); void volume(int v); boolean on(); void on(boolean b); }

class Remote {
    protected final Device device;
    Remote(Device d) { device = d; }
    void togglePower() { device.on(!device.on()); }
    void louder() { change(10); }
    void quieter() { change(-10); }
    private void change(int by) {
        if (device.on()) device.volume(Math.max(0, Math.min(100, device.volume() + by)));
    }
}

class AdvancedRemote extends Remote {
    private int before = -1;
    AdvancedRemote(Device d) { super(d); }
    void mute() {
        if (!device.on()) return;
        if (before < 0) {
            before = device.volume();
            device.volume(0);
        } else {
            device.volume(before);
            before = -1;
        }
    }
}`],
  ['c', 'Split the hierarchy', 'The four classes `CsvFileExport`, `CsvMemoryExport`, … have been replaced by a bridge. Write `class Export` with constructor `Export(Format f, Sink s)` and `int write(java.util.List<java.util.List<String>> rows)`: each row is formatted with `f.row(cells)` and passed to `s.line(text)`; it returns the number of rows. Write `Formats.CSV` (cells with a comma are put in double quotes) and `Formats.TSV` (tab) as constants of type `Format`.', `import java.util.*;

interface Format { String row(List<String> cells); }
interface Sink { void line(String s); }
class Formats {
    static final Format CSV = cells -> "";
    static final Format TSV = cells -> "";
}
class Export {
    Export(Format f, Sink s) {}
    int write(List<List<String>> rows) { return 0; }
}`, `List<String> mem = new ArrayList<>();
var rows = List.of(List.of("a", "b,c"), List.of("1", "2"));
checkEq(2, new Export(Formats.CSV, mem::add).write(rows), "row count");
checkEq(List.of("a,\\"b,c\\"", "1,2"), mem, "csv");
StringBuilder sb = new StringBuilder();
new Export(Formats.TSV, s -> sb.append(s).append(';')).write(rows);
checkEq("a\\tb,c;1\\t2;", sb.toString(), "tsv to another sink");
checkEq(0, new Export(c -> "x", mem::add).write(List.of()), "no rows");
checkEq(2, mem.size(), "nothing written");`, `import java.util.*;
import java.util.stream.Collectors;

interface Format { String row(List<String> cells); }
interface Sink { void line(String s); }

class Formats {
    static final Format CSV = cells -> cells.stream()
        .map(c -> c.contains(",") ? "\\"" + c + "\\"" : c)
        .collect(Collectors.joining(","));
    static final Format TSV = cells -> String.join("\\t", cells);
}

class Export {
    private final Format format;
    private final Sink sink;
    Export(Format f, Sink s) { format = f; sink = s; }

    int write(List<List<String>> rows) {
        for (List<String> r : rows) sink.line(format.row(r));
        return rows.size();
    }
}`],
],
'dp-composite': [
  ['m', 'What is the intent of Composite?', ['Treat individual objects and compositions of them uniformly', 'Attach behaviour at run time', 'Translate interfaces', 'Create families of objects'], 0, 'Part-whole hierarchies as trees.'],
  ['m', 'Which declaration is the heart of the pattern?', ['`class Folder { List<File> files; }`', '`class Folder extends ArrayList<File>`', '`class File { Folder parent; }`', '`class Folder implements Entry { List<Entry> entries; }`'], 3, 'The composite is a component and contains components.'],
  ['m', 'What does the leaf supply for the recursion?', ['The base case', 'The loop', 'The cache', 'The parent link'], 0, 'A leaf answers directly and does not call further nodes.'],
  ['m', 'In the “safe” variant, where is `add` declared?', ['In the component', 'In the client', 'In each leaf', 'In the composite only'], 3, 'Calls on a leaf then fail at compile time.'],
  ['m', 'What is the disadvantage of the “transparent” variant?', ['Clients need casts', 'Composites cannot be nested', 'It needs generics', 'Leaves must reject `add` at run time'], 3, 'Usually with UnsupportedOperationException.'],
  ['m', 'What should `size()` of an empty folder return?', ['-1', 'null', '0', 'It should throw'], 2, 'The neutral element of the sum.'],
  ['m', 'What does `allMatch` return on an empty stream?', ['false', 'It throws', 'Optional.empty()', 'true'], 3, 'No element contradicts the condition, so an empty “all” rule holds.'],
  ['m', 'Why can you not average the children’s averages?', ['Division is slow', 'Streams do not support it', 'The groups may have different sizes', 'Averages are ints'], 2, 'Pass sum and count upwards and divide at the top.'],
  ['m', '`a.add(b); b.add(a); a.size();` What happens without a check?', ['0', 'An infinite loop without memory use', 'StackOverflowError', 'ConcurrentModificationException'], 2, 'size() calls itself through the cycle.'],
  ['m', 'How is a cycle avoided by construction?', ['Immutable nodes that receive their children in the constructor', 'With synchronized', 'With parent links', 'With a HashSet of names'], 0, 'A child must exist before its parent, so no cycle can be closed.'],
  ['m', 'Which traversal order is right for deleting a directory tree?', ['Pre-order', 'Breadth-first', 'Alphabetical', 'Post-order'], 3, 'Children must go before their directory.'],
  ['m', '`Files.walk(dir)` returns which order?', ['Post-order', 'Breadth-first', 'Depth-first, parent before children', 'Random'], 2, 'For deletion you sort in reverse order.'],
  ['m', 'You expect many new operations and a fixed set of node types. What suits best?', ['Methods in every node', 'Reflection', 'An enum', 'A sealed interface with pattern-matching switches'], 3, 'Each operation is one method, and the compiler checks completeness.'],
  ['m', 'What happens to those switches when a new permitted record is added?', ['They return null for it', 'They no longer compile until the case is handled', 'Nothing', 'They throw at class loading'], 1, 'An exhaustive switch without default is checked by javac.'],
  ['m', 'How do Composite and Decorator differ structurally?', ['Decorator holds exactly one component, Composite many', 'Composite holds one, Decorator many', 'Only Composite implements the interface', 'They do not differ'], 0, 'And the decorator adds behaviour while the composite combines results.'],
  ['m', 'Which JDK class is the classic composite?', ['`java.awt.Container`', '`java.lang.Thread`', '`java.util.Scanner`', '`java.lang.Integer`'], 0, 'A Container is a Component and contains Components.'],
  ['m', 'Why is `predicate.and(other)` related to Composite?', ['It returns a list', 'The combination of predicates is again a Predicate', 'It changes the predicate', 'It uses inheritance'], 1, 'So it can be combined further to any depth.'],
  ['m', 'What does the recursion depth of `size()` depend on?', ['The number of nodes', 'The depth of the tree', 'The size of the files', 'The heap size'], 1, 'Each level adds stack frames.'],
  ['m', 'A cached size is stored in each folder. What must a change do?', ['Clear only the changed folder’s cache', 'Clear the caches of all ancestors up to the root', 'Nothing', 'Rebuild the tree'], 1, 'Every ancestor’s sum includes the changed value.'],
  ['m', 'An order has lines, and lines have no nested lines. Is Composite needed?', ['Yes, always for lists', 'No, the number of levels is fixed', 'Only with JPA', 'Only for more than ten lines'], 1, 'Composite is for nesting of unknown depth.'],
  ['o', `import java.util.*;

interface Part { int cost(); }
record Bolt(int cost) implements Part {}
record Kit(List<Part> parts, int box) implements Part {
    public int cost() { return box + parts.stream().mapToInt(Part::cost).sum(); }
}
public class Main {
    public static void main(String[] args) {
        Part inner = new Kit(List.of(new Bolt(2), new Bolt(3)), 1);
        System.out.println(new Kit(List.of(inner, new Bolt(4)), 10).cost());
    }
}`, ['19', '20', '14', '9'], 1, 'Inner kit 1 + 2 + 3 = 6, outer 10 + 6 + 4 = 20.'],
  ['o', `Predicate<Integer> even = n -> n % 2 == 0, big = n -> n > 10;
Predicate<Integer> p = even.and(big).negate().or(n -> n == 12);
System.out.println(p.test(12) + " " + p.test(14) + " " + p.test(3));`, ['true false true', 'false false true', 'true true true', 'true false false'], 0, 'not(even and big) or n == 12: 12 by the last part, 14 fails, 3 passes the negation.'],
  ['o', `System.out.println(Stream.<Integer>empty().allMatch(n -> n > 0) + " "
    + Stream.<Integer>empty().anyMatch(n -> n > 0) + " "
    + IntStream.empty().sum() + " " + IntStream.empty().max().isPresent());`, ['false false 0 false', 'true true 0 false', 'true false 0 false', 'true false 0 true'], 2, 'Neutral elements: all → true, any → false, sum → 0, max → empty.'],
  ['o', `import java.util.*;
import java.util.stream.*;

record Node(String n, List<Node> kids) {
    Node(String n, Node... kids) { this(n, List.of(kids)); }
    Stream<Node> pre() { return Stream.concat(Stream.of(this), kids.stream().flatMap(Node::pre)); }
    Stream<Node> post() { return Stream.concat(kids.stream().flatMap(Node::post), Stream.of(this)); }
}
public class Main {
    static String s(Stream<Node> x) { return x.map(Node::n).collect(Collectors.joining()); }
    public static void main(String[] args) {
        Node t = new Node("a", new Node("b", new Node("c")), new Node("d"));
        System.out.println(s(t.pre()) + " " + s(t.post()));
    }
}`, ['abdc cbda', 'abcd dcba', 'abcd abcd', 'abcd cbda'], 3, 'Pre-order visits the parent first, post-order last.'],
  ['o', `import java.util.*;

class Node {
    final String n;
    final List<Node> kids = new ArrayList<>();
    Node(String n) { this.n = n; }
    int count() { int c = 1; for (Node k : kids) c += k.count(); return c; }
}
public class Main {
    public static void main(String[] args) {
        Node root = new Node("r"), a = new Node("a"), shared = new Node("s");
        root.kids.add(a);
        root.kids.add(shared);
        a.kids.add(shared);
        System.out.println(root.count());
    }
}`, ['3', '4', '2', '5'], 1, 'The shared node has two parents and is counted twice.'],
  ['o', `sealed interface E permits Num, Add, Neg {}
record Num(int v) implements E {}
record Add(E l, E r) implements E {}
record Neg(E e) implements E {}
public class Main {
    static int eval(E e) {
        return switch (e) {
            case Num(int v) -> v;
            case Add(E l, E r) -> eval(l) + eval(r);
            case Neg(E x) -> -eval(x);
        };
    }
    public static void main(String[] args) {
        System.out.println(eval(new Neg(new Add(new Num(2), new Neg(new Num(5))))));
    }
}`, ['-7', '-3', '3', '7'], 2, 'Evaluated from the inside: -(2 + -5) = 3.'],
  ['o', `import java.util.*;

record Emp(String name, int pay, List<Emp> reports) {
    int cost() { return pay + reports.stream().mapToInt(Emp::cost).sum(); }
    int depth() { return 1 + reports.stream().mapToInt(Emp::depth).max().orElse(0); }
}
public class Main {
    public static void main(String[] args) {
        Emp dev = new Emp("dev", 3, List.of());
        Emp lead = new Emp("lead", 5, List.of(dev, dev));
        Emp boss = new Emp("boss", 9, List.of(lead));
        System.out.println(boss.cost() + " " + boss.depth());
    }
}`, ['20 3', '17 3', '20 4', '11 2'], 0, '9 + 5 + 3 + 3 = 20 with three levels; managers have their own pay.'],
  ['o', `abstract class C {
    void add(C c) { throw new UnsupportedOperationException(); }
    abstract int n();
}
class Leaf extends C { int n() { return 1; } }
class Group extends C {
    final java.util.List<C> l = new java.util.ArrayList<>();
    @Override void add(C c) { l.add(c); }
    int n() { return l.stream().mapToInt(C::n).sum(); }
}
public class Main {
    public static void main(String[] args) {
        C g = new Group(), leaf = new Leaf();
        g.add(leaf);
        g.add(new Group());
        try { leaf.add(g); } catch (UnsupportedOperationException e) { System.out.print("no "); }
        System.out.println(g.n());
    }
}`, ['no 2', '1', 'no 1', 'no 0'], 2, 'The transparent leaf refuses add at run time; the empty group counts 0.'],
  ['o', `import java.util.*;

class Dir {
    final List<Dir> kids = new ArrayList<>();
    boolean contains(Dir d) {
        return this == d || kids.stream().anyMatch(k -> k.contains(d));
    }
    boolean add(Dir d) {
        if (d.contains(this)) return false;
        return kids.add(d);
    }
}
public class Main {
    public static void main(String[] args) {
        Dir a = new Dir(), b = new Dir(), c = new Dir();
        System.out.println(a.add(b) + " " + b.add(c) + " " + c.add(a) + " " + a.add(a));
    }
}`, ['true true true true', 'true true true false', 'true false false false', 'true true false false'], 3, 'c is below a, so adding a to c would close a cycle; a cannot contain itself.'],
  ['o', `Object tree = List.of(1, List.of(2, List.of(3, 4)), 5);
Deque<Object> stack = new ArrayDeque<>();
stack.push(tree);
int sum = 0;
while (!stack.isEmpty()) {
    Object o = stack.pop();
    if (o instanceof List<?> l) l.forEach(stack::push);
    else sum += (Integer) o;
}
System.out.println(sum);`, ['8', '15', '6', 'ClassCastException'], 1, 'An explicit stack visits all levels without recursion: 1 + 2 + 3 + 4 + 5.'],
  ['o', `import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        InputStream a = new ByteArrayInputStream("ab".getBytes());
        InputStream b = new ByteArrayInputStream("cd".getBytes());
        InputStream both = new SequenceInputStream(a, new SequenceInputStream(b, InputStream.nullInputStream()));
        System.out.println(new String(both.readAllBytes()));
    }
}`, ['ab', 'cdab', 'abcd', 'ab cd'], 2, 'A stream made of streams, one of them composite and one empty.'],
  ['o', `import java.util.*;

record Box(List<Object> in) {
    Box { in = List.copyOf(in); }
}
public class Main {
    public static void main(String[] args) {
        List<Object> src = new ArrayList<>(List.of("x"));
        Box b = new Box(src);
        src.add(b);
        System.out.println(b.in().size() + " " + src.size());
    }
}`, ['1 2', '2 2', '1 1', 'StackOverflowError'], 0, 'The immutable copy cannot be changed later, so no cycle arises.'],
  ['t', 'Explain Composite with its roles and an example.', 'Composite builds trees in which single objects and groups share one interface. The component Entry declares the operations, for example name() and size(). The leaf FileEntry answers directly. The composite Folder implements Entry too and holds a List<Entry>. Its size() calls size() on each child and adds up the results, whatever the child is.\nThe client calls entry.size() and needs no instanceof. New kinds of entry, such as a zip archive, are one more class. The essential point is the type of the list: because it contains components and not files, folders can be nested to any depth.'],
  ['t', 'Transparent or safe interface: where do you put `add` and `remove`?', 'In the transparent variant they are part of the component. All nodes look the same to the client, but a leaf cannot fulfil them and has to throw UnsupportedOperationException. An error that the compiler could have found appears at run time. In the safe variant only the composite has them. leaf.add(x) does not compile, and code that builds the tree works with the composite type.\nI prefer the safe variant, because building code knows its folders anyway and reading code does not need add. Better still are immutable trees that receive their children in the constructor: they can be shared between threads and cannot contain cycles.'],
  ['t', 'How do you use sealed types for a composite, and when is it better than classic polymorphism?', 'I declare a sealed interface with one record per kind of node, for example Expr with Num, Add and Mul. Operations are static methods with a switch over record patterns, such as case Add(Expr l, Expr r) -> eval(l) + eval(r). The compiler checks that all permitted types are covered, so no default is needed.\nIt is better when the kinds are fixed and operations grow: evaluate, print, simplify, derive. Each is one method in one place. With methods in the nodes it is the other way round: a new kind is one class, but a new operation touches every class. For plug-in systems or widgets, where others add kinds, I stay with ordinary interfaces.'],
  ['t', 'What problems do cycles and shared nodes cause, and how do you prevent them?', 'A recursive operation on a cycle never reaches a leaf and ends in StackOverflowError. A node with two parents does not crash but is processed twice, so sums and counts are wrong, and a parent field can describe only one of the parents. Java’s types cannot forbid either, since a component reference may point anywhere.\nFor mutable trees I check in add whether the new child is or contains the current node, and refuse a child that already has a parent. With immutable nodes a cycle is impossible, because children must exist before the parent. If sharing is intended, the structure is a graph; then I traverse it with an identity set of visited nodes.'],
  ['t', 'How do you traverse a composite, and why does the order matter?', 'I give the component a walk() method that returns a stream: a leaf returns itself, a composite concatenates itself with the flat-mapped walks of its children. Callers then filter, count or collect, and the interface remains small. For early termination or very deep trees I use an explicit stack or queue.\nPre-order handles the parent first and is right for printing, copying and creating directories. Post-order handles children first and is right for deleting and for totals. Breadth-first goes level by level with a queue and finds the closest match first. Files.walk gives pre-order, so for deleting I sort in reverse order.'],
  ['t', 'How do Composite and Decorator differ?', 'Both implement the component interface and contain a component, so the code looks related. A decorator contains exactly one and adds something of its own before or after the call, such as buffering, logging or a price supplement. A composite contains any number and combines their results; its own contribution is mainly the structure.\nThe question behind them differs as well: “this object, but with more behaviour” against “these objects as one”. They work together. In a user interface a scroll pane decorates a panel, which is a composite of widgets, and because all are components, they can be nested freely.'],
  ['t', 'How would you design an organisation chart that reports the total salary of a department?', 'An Employee has a name, a salary and a list of direct reports; an employee without reports is the leaf. One record is enough: record Employee(String name, long salary, List<Employee> reports). The total is salary plus the sum of total() over the reports. It is important that inner nodes carry a value of their own, unlike folders in a file system.\nFurther operations are head count, depth and search, best based on walk(). For a real system I would keep parent ids in the database and build the tree in memory, check for cycles while loading, since bad data can make somebody their own manager, and use long or BigDecimal for money.'],
  ['t', 'How can you make repeated queries on a large tree fast?', 'First I avoid asking repeatedly: one post-order pass can compute the size of every folder and store it in a map. If the tree is immutable, each node can compute its total once in the constructor from the finished totals of its children, so size() is O(1) afterwards. A change creates new nodes only along the path to the root and shares the rest.\nFor a mutable tree I cache the total in each composite and clear the cache of all ancestors on each change, for which the nodes need a parent link. That costs O(depth) per change. I would do it only after measuring, because a plain traversal of some thousand nodes takes less than a millisecond.'],
  ['t', 'Where do you meet Composite in the JDK and in Spring?', 'In AWT and Swing, Container is a Component and contains components; painting and layout run recursively through the tree. SequenceInputStream is one stream made of several, CompletableFuture.allOf one future made of several, and Predicate.and, or and negate build condition trees that are again predicates.\nIn Spring the name appears directly: CompositeCacheManager asks several managers, CompositeHealthContributor groups health indicators, and WebMvcConfigurerComposite forwards calls to all configurers. The point is the same everywhere: the caller depends on one interface and does not know whether one object or many are behind it.'],
  ['t', 'When would you advise against Composite?', 'When the depth is fixed. An invoice with lines has two levels with different meanings and different fields; a common interface would only hide that. Also when leaves and groups have little in common. If the interface fills up with methods that throw UnsupportedOperationException, or clients constantly test with instanceof, uniform treatment is not what they need.\nAnother limit is structural rules. If a document may contain only chapters, and chapters only paragraphs, a generic component allows any mixture and I have to check at run time. Separate types per level let the compiler do it. Composite fits when nesting is arbitrary and the same question makes sense at each level.'],
  ['c', 'Menu tree', 'Write `interface Item { int price(); int count(); String text(int indent); }`, `class Dish(String name, int price)` and `class Menu(String name)` with `Menu add(Item i)`. `Menu.price()` is the sum, `count()` the number of dishes below, `text(indent)` one line per node, ended by `\\n`: two spaces per level, `name price` for a dish, `name:` for a menu.', `import java.util.*;

interface Item { int price(); int count(); String text(int indent); }
class Dish implements Item {
    Dish(String name, int price) {}
    public int price() { return 0; }
    public int count() { return 0; }
    public String text(int indent) { return ""; }
}
class Menu implements Item {
    Menu(String name) {}
    Menu add(Item i) { return this; }
    public int price() { return 0; }
    public int count() { return 0; }
    public String text(int indent) { return ""; }
}`, `Menu tea = new Menu("tea").add(new Dish("green", 3)).add(new Dish("black", 2));
Menu all = new Menu("all").add(new Dish("cake", 5)).add(tea).add(new Menu("empty"));
checkEq(10, all.price(), "sum");
checkEq(3, all.count(), "dishes only");
checkEq("all:\\n  cake 5\\n  tea:\\n    green 3\\n    black 2\\n  empty:\\n", all.text(0), "text");
checkEq("  cake 5\\n", new Dish("cake", 5).text(1), "leaf with indent");
checkEq(0, new Menu("x").price(), "empty menu");`, `import java.util.*;

interface Item { int price(); int count(); String text(int indent); }

class Dish implements Item {
    private final String name;
    private final int price;
    Dish(String name, int price) { this.name = name; this.price = price; }
    public int price() { return price; }
    public int count() { return 1; }
    public String text(int indent) { return "  ".repeat(indent) + name + " " + price + "\\n"; }
}

class Menu implements Item {
    private final String name;
    private final List<Item> items = new ArrayList<>();
    Menu(String name) { this.name = name; }
    Menu add(Item i) { items.add(i); return this; }
    public int price() { return items.stream().mapToInt(Item::price).sum(); }
    public int count() { return items.stream().mapToInt(Item::count).sum(); }
    public String text(int indent) {
        StringBuilder sb = new StringBuilder("  ".repeat(indent)).append(name).append(":\\n");
        for (Item i : items) sb.append(i.text(indent + 1));
        return sb.toString();
    }
}`],
  ['c', 'Expression tree with sealed types', 'Given `sealed interface Expr permits Num, Var, Add, Mul`, write in `class Exprs`: `static int eval(Expr e, Map<String, Integer> env)` (an unknown variable throws `IllegalArgumentException`) and `static Expr simplify(Expr e)`, which simplifies bottom-up: `x + 0` and `0 + x` → `x`, `x * 1` and `1 * x` → `x`, `x * 0` and `0 * x` → `0`, two numbers are calculated.', `import java.util.*;

sealed interface Expr permits Num, Var, Add, Mul {}
record Num(int v) implements Expr {}
record Var(String n) implements Expr {}
record Add(Expr l, Expr r) implements Expr {}
record Mul(Expr l, Expr r) implements Expr {}

class Exprs {
    static int eval(Expr e, Map<String, Integer> env) { return 0; }
    static Expr simplify(Expr e) { return e; }
}`, `Expr x = new Var("x");
Expr e = new Add(new Mul(new Num(2), x), new Num(3));
checkEq(11, Exprs.eval(e, Map.of("x", 4)), "2x + 3");
boolean unknown = false;
try { Exprs.eval(x, Map.of()); } catch (IllegalArgumentException ex) { unknown = true; }
check(unknown, "unknown variable");
checkEq(x, Exprs.simplify(new Add(new Mul(x, new Num(1)), new Num(0))), "x*1 + 0");
checkEq(new Num(0), Exprs.simplify(new Mul(new Num(0), new Add(x, x))), "0 * …");
checkEq(new Num(14), Exprs.simplify(new Mul(new Num(2), new Add(new Num(3), new Num(4)))), "constants");
checkEq(x, Exprs.simplify(new Add(new Mul(new Num(0), x), x)), "bottom-up");
checkEq(new Add(x, new Num(2)), Exprs.simplify(new Add(x, new Num(2))), "nothing to do");`, `import java.util.*;

sealed interface Expr permits Num, Var, Add, Mul {}
record Num(int v) implements Expr {}
record Var(String n) implements Expr {}
record Add(Expr l, Expr r) implements Expr {}
record Mul(Expr l, Expr r) implements Expr {}

class Exprs {
    static int eval(Expr e, Map<String, Integer> env) {
        return switch (e) {
            case Num(int v) -> v;
            case Var(String n) -> {
                Integer v = env.get(n);
                if (v == null) throw new IllegalArgumentException("unknown variable " + n);
                yield v;
            }
            case Add(Expr l, Expr r) -> eval(l, env) + eval(r, env);
            case Mul(Expr l, Expr r) -> eval(l, env) * eval(r, env);
        };
    }

    static Expr simplify(Expr e) {
        if (e instanceof Add(Expr a, Expr b)) {
            Expr l = simplify(a), r = simplify(b);
            if (l instanceof Num(int x) && r instanceof Num(int y)) return new Num(x + y);
            if (isNum(l, 0)) return r;
            return isNum(r, 0) ? l : new Add(l, r);
        }
        if (e instanceof Mul(Expr a, Expr b)) {
            Expr l = simplify(a), r = simplify(b);
            if (l instanceof Num(int x) && r instanceof Num(int y)) return new Num(x * y);
            if (isNum(l, 0) || isNum(r, 0)) return new Num(0);
            if (isNum(l, 1)) return r;
            return isNum(r, 1) ? l : new Mul(l, r);
        }
        return e;
    }

    private static boolean isNum(Expr e, int v) { return e instanceof Num(int x) && x == v; }
}`],
  ['c', 'Department without cycles', 'Write `class Dept` with `Dept(String name, long ownCost)`, `void add(Dept d)`, `long cost()` (own + all below) and `Optional<String> path(String name)`, which returns e.g. `Optional[root/it/dev]` for the first match in pre-order. `add` throws `IllegalArgumentException` if a cycle would arise or if `d` already belongs to another department.', `import java.util.*;

class Dept {
    Dept(String name, long ownCost) {}
    void add(Dept d) {}
    long cost() { return 0; }
    Optional<String> path(String name) { return Optional.empty(); }
}`, `Dept root = new Dept("root", 1), it = new Dept("it", 10), dev = new Dept("dev", 100), hr = new Dept("hr", 1000);
root.add(it);
it.add(dev);
root.add(hr);
checkEq(1111L, root.cost(), "total");
checkEq(110L, it.cost(), "subtree");
checkEq(Optional.of("root/it/dev"), root.path("dev"), "path");
checkEq(Optional.of("root"), root.path("root"), "itself");
checkEq(Optional.empty(), root.path("none"), "not found");
int refused = 0;
try { dev.add(root); } catch (IllegalArgumentException e) { refused++; }
try { hr.add(hr); } catch (IllegalArgumentException e) { refused++; }
try { hr.add(dev); } catch (IllegalArgumentException e) { refused++; }
checkEq(3, refused, "cycle, itself, second parent");
checkEq(1111L, root.cost(), "unchanged");`, `import java.util.*;

class Dept {
    private final String name;
    private final long ownCost;
    private final List<Dept> parts = new ArrayList<>();
    private Dept parent;

    Dept(String name, long ownCost) { this.name = name; this.ownCost = ownCost; }

    void add(Dept d) {
        for (Dept p = this; p != null; p = p.parent)
            if (p == d) throw new IllegalArgumentException("cycle at " + d.name);
        if (d.parent != null) throw new IllegalArgumentException(d.name + " already belongs to " + d.parent.name);
        d.parent = this;
        parts.add(d);
    }

    long cost() { return ownCost + parts.stream().mapToLong(Dept::cost).sum(); }

    Optional<String> path(String wanted) {
        if (name.equals(wanted)) return Optional.of(name);
        for (Dept d : parts) {
            Optional<String> p = d.path(wanted);
            if (p.isPresent()) return p.map(s -> name + "/" + s);
        }
        return Optional.empty();
    }
}`],
],
'dp-decorator': [
  ['m', 'What is the intent of Decorator?', ['Attach additional responsibilities to an object dynamically', 'Convert an interface', 'Control access to an object', 'Build trees'], 0, 'A flexible alternative to subclassing for optional features.'],
  ['m', 'What type should the wrapped field have?', ['The concrete component', 'Object', 'The component interface', 'The decorator’s own class'], 2, 'Only then can decorators wrap each other in any order.'],
  ['m', 'Four optional features: how many subclasses cover all combinations, how many decorators?', ['4 and 16', '8 and 4', '24 and 4', '16 and 4'], 3, '2⁴ combinations including the plain one, against one class per feature.'],
  ['m', 'Which class is the decorator base class for byte input in `java.io`?', ['`InputStream`', '`FileInputStream`', '`FilterInputStream`', '`InputStreamReader`'], 2, 'It holds an InputStream and forwards all calls.'],
  ['m', 'Why is `InputStreamReader` not a decorator?', ['It is final', 'It has no buffer', 'It cannot be closed', 'It changes the interface from InputStream to Reader'], 3, 'A different interface makes it an adapter.'],
  ['m', '`Timing(Retry(client))` or `Retry(Timing(client))`: what does the first measure?', ['The total time including all attempts', 'Each attempt separately', 'Only the last attempt', 'Only failures'], 0, 'The outer layer sees one call.'],
  ['m', 'Why is `Caching(Security(service))` dangerous?', ['It is slower', 'It does not compile', 'Cached results reach callers without a permission check', 'The cache is never used'], 2, 'The check must be outside the cache.'],
  ['m', 'Why does `CountingSet extends HashSet` count `addAll` twice?', ['HashSet has a bug', 'addAll runs in two threads', 'Sets store elements twice', '`HashSet.addAll` calls the overridden `add` for each element'], 3, 'Inheritance depends on the parent’s internal calls.'],
  ['m', 'What does `Collections.unmodifiableList(src)` return?', ['A read-only view that shows changes of `src`', 'A copy that never changes', 'A sorted list', 'A synchronized list'], 0, 'Use List.copyOf for a snapshot.'],
  ['m', 'Why must iteration over `Collections.synchronizedList(l)` be locked by hand?', ['The iterator is static', 'The list is immutable', 'Iteration consists of many calls, and the decorator locks only each one', 'It must not'], 2, 'The wrapper cannot make compound actions atomic.'],
  ['m', 'Inside the component, `total()` calls `this.price()`. Does the cache decorator see this call?', ['Yes', 'Only the first time', 'Only for interfaces', 'No, self-calls bypass the wrapper'], 3, 'The same effect as in Spring’s proxy-based AOP.'],
  ['m', 'A decorator does not override a new `default` method of the interface. What happens when it is called?', ['The default implementation runs on the decorator, bypassing the inner object’s own version', 'The inner object’s version is called', 'Compile error', 'AbstractMethodError'], 0, 'Forwarding classes have to forward default methods too.'],
  ['m', 'What is the main difference between Decorator and Proxy?', ['The class diagram', 'Proxy needs reflection', 'The intent: adding features against controlling access', 'Decorator is slower'], 2, 'Structurally they are the same.'],
  ['m', 'Which functional type describes a decorator for `Prices`?', ['`Supplier<Prices>`', '`Consumer<Prices>`', '`Predicate<Prices>`', '`UnaryOperator<Prices>`'], 3, 'It takes a service and returns a service.'],
  ['m', 'What does closing the outermost stream of a chain do?', ['Only flushes', 'Closes the inner streams as well', 'Leaves the file open', 'Throws if inner streams are open'], 1, 'FilterInputStream.close() forwards.'],
  ['m', 'How do you make all Spring beans use the decorated service?', ['Declare the decorator `@Primary` and give it the real bean by qualifier', 'Make the service static', 'Use `@Scope("prototype")`', 'Name both beans the same'], 0, 'Other classes ask for the interface and receive the primary bean.'],
  ['m', 'The same concern applies to fifty interfaces. What is preferable to hand-written decorators?', ['Copy and paste', 'AOP, which generates proxies', 'Fifty subclasses', 'A global variable'], 1, '@Transactional and @Cacheable work this way.'],
  ['m', 'What is a sign that a decorator does too much?', ['It has a constructor', 'Its name needs an “And”', 'It forwards calls', 'It is a record'], 1, 'One concern per decorator keeps them combinable.'],
  ['m', 'What is `decorated == original`?', ['true', 'false', 'It does not compile', 'Depends on equals'], 1, 'The wrapper is an object of its own, which matters when removing listeners.'],
  ['m', 'How does Decorator differ from Composite?', ['It wraps exactly one object and adds behaviour', 'It has no interface', 'It wraps many', 'It is creational'], 0, 'Composite combines the results of many children.'],
  ['o', `interface Drink { double cost(); String name(); }
record Coffee() implements Drink {
    public double cost() { return 2; }
    public String name() { return "coffee"; }
}
record Milk(Drink d) implements Drink {
    public double cost() { return d.cost() + 0.5; }
    public String name() { return d.name() + "+milk"; }
}
public class Main {
    public static void main(String[] args) {
        Drink d = new Milk(new Milk(new Coffee()));
        System.out.println(d.name() + " " + d.cost());
    }
}`, ['coffee+milk 2.5', 'coffee+milk+milk 3.0', 'milk+milk+coffee 3.0', 'coffee+milk+milk 2.5'], 1, 'The same decorator may be applied twice.'],
  ['o', `Function<Integer, Integer> minus2 = x -> x - 2, times3 = x -> x * 3;
System.out.println(minus2.andThen(times3).apply(10) + " " + minus2.compose(times3).apply(10));`, ['28 24', '24 24', '24 28', '28 28'], 2, 'andThen: (10 - 2) * 3; compose: 10 * 3 - 2.'],
  ['o', `import java.util.*;

class Counting<E> extends ArrayList<E> {
    int n;
    @Override public boolean add(E e) { n++; return super.add(e); }
    @Override public boolean addAll(Collection<? extends E> c) { n += c.size(); return super.addAll(c); }
}
class CountingSet<E> extends HashSet<E> {
    int n;
    @Override public boolean add(E e) { n++; return super.add(e); }
    @Override public boolean addAll(Collection<? extends E> c) { n += c.size(); return super.addAll(c); }
}
public class Main {
    public static void main(String[] args) {
        var l = new Counting<Integer>();
        var s = new CountingSet<Integer>();
        l.addAll(List.of(1, 2));
        s.addAll(List.of(1, 2));
        System.out.println(l.n + " " + s.n);
    }
}`, ['2 2', '4 4', '4 2', '2 4'], 3, 'ArrayList.addAll copies the array directly, HashSet.addAll calls add: a subclass depends on such details.'],
  ['o', `List<String> src = new ArrayList<>(List.of("a"));
List<String> ro = Collections.unmodifiableList(src);
src.add("b");
try {
    ro.add("c");
} catch (UnsupportedOperationException e) {
    System.out.println(ro);
}`, ['[a, b]', '[a]', '[a, b, c]', '[]'], 0, 'The view shows the change of the source and refuses its own.'],
  ['o', `import java.util.*;

interface Svc { String run(); }
public class Main {
    static Svc wrap(String n, Svc s) { return () -> n + "(" + s.run() + ")"; }
    public static void main(String[] args) {
        Svc s = () -> "x";
        for (String n : List.of("a", "b", "c")) s = wrap(n, s);
        System.out.println(s.run());
    }
}`, ['a(b(c(x)))', 'c(b(a(x)))', 'x(a(b(c)))', 'abc(x)'], 1, 'Each pass wraps the previous result, so the last name is outermost.'],
  ['o', `interface P { int price(); default int twice() { return 2 * price(); } }
class Real implements P {
    public int price() { return 5; }
    public int twice() { return 9; }
}
class Plus implements P {
    final P in;
    Plus(P in) { this.in = in; }
    public int price() { return in.price() + 1; }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(new Real().twice() + " " + new Plus(new Real()).twice());
    }
}`, ['9 9', '10 12', '9 12', '9 10'], 2, 'Plus does not forward twice(), so the default runs with its own price 6. The special price of Real is lost.'],
  ['o', `class Svc {
    int calls;
    int one() { calls++; return 1; }
    int three() { return one() + one() + one(); }
}
class Logged extends Svc {
    final Svc in;
    int logged;
    Logged(Svc in) { this.in = in; }
    int one() { logged++; return in.one(); }
    int three() { return in.three(); }
}
public class Main {
    public static void main(String[] args) {
        Logged l = new Logged(new Svc());
        l.one();
        l.three();
        System.out.println(l.logged + " " + l.in.calls);
    }
}`, ['4 4', '1 1', '4 1', '1 4'], 3, 'The three inner self-calls go to the real object and bypass the wrapper.'],
  ['o', `import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        var out = new ByteArrayOutputStream();
        var buf = new BufferedOutputStream(out);
        buf.write("hi".getBytes());
        int before = out.size();
        buf.flush();
        System.out.println(before + " " + out.size());
    }
}`, ['0 2', '2 2', '0 0', '2 4'], 0, 'The decorator holds the bytes back until it is flushed.'],
  ['o', `import java.io.*;

class Loud extends FilterInputStream {
    Loud(InputStream in) { super(in); }
    @Override public void close() throws IOException { System.out.print("close "); super.close(); }
}
public class Main {
    public static void main(String[] args) throws IOException {
        try (var r = new BufferedReader(new InputStreamReader(new Loud(new ByteArrayInputStream("a".getBytes()))))) {
            System.out.print(r.readLine() + " ");
        }
        System.out.println("end");
    }
}`, ['a end', 'a close end', 'close a end', 'a end close'], 1, 'Closing the outer reader is forwarded through all layers.'],
  ['o', `Map<Integer, Integer> cache = new HashMap<>();
int[] calls = {0};
IntUnaryOperator slow = x -> { calls[0]++; return x * x; };
IntUnaryOperator fast = x -> cache.computeIfAbsent(x, slow::applyAsInt);
int s = fast.applyAsInt(3) + fast.applyAsInt(3) + slow.applyAsInt(3);
System.out.println(s + " " + calls[0]);`, ['27 1', '27 3', '27 2', '18 2'], 2, 'One miss through the cache and one direct call of the undecorated function.'],
  ['o', `import java.util.*;

record Tag(String t, Object in) {
    public String toString() { return "<" + t + ">" + in + "</" + t + ">"; }
}
public class Main {
    public static void main(String[] args) {
        Object o = new Tag("b", new Tag("i", "x"));
        System.out.println(o + " " + o.equals(new Tag("b", new Tag("i", "x"))));
    }
}`, ['<i><b>x</b></i> true', '<b><i>x</b></i> false', '<b><i>x</i></b> false', '<b><i>x</i></b> true'], 3, 'Each layer surrounds the text of its inner object; records compare their components in depth.'],
  ['o', `List<Object> raw = new ArrayList<>();
@SuppressWarnings({"unchecked", "rawtypes"})
List<Object> checked = Collections.checkedList((List) raw, String.class);
checked.add("ok");
try {
    checked.add(42);
} catch (ClassCastException e) {
    System.out.print("CCE ");
}
System.out.println(raw);`, ['[ok, 42]', 'CCE [ok]', 'CCE []', 'CCE [ok, 42]'], 1, 'The decorator checks the type at insertion, before the inner list is touched.'],
  ['t', 'Explain Decorator and why it is better than inheritance for optional features.', 'A decorator implements the same interface as the object it wraps and holds a reference to it. It does something before, after or instead of the call and forwards the rest. Because the field has the interface type, decorators can wrap each other: new Logging(new Retry(client)).\nWith inheritance, n optional features need up to 2ⁿ subclasses, the combination is fixed at compile time, and each subclass depends on the internal behaviour of its parent. With decorators there is one class per feature, the client chooses the combination and order at run time, and each class can be tested alone with a lambda or fake as inner object.'],
  ['t', 'How does `java.io` use the pattern? Which parts are not decorators?', 'InputStream is the component. FileInputStream and ByteArrayInputStream are concrete components. FilterInputStream is the decorator base class; it holds an InputStream and forwards. BufferedInputStream, GZIPInputStream, DataInputStream and CipherInputStream add buffering, decompression, reading of primitives and decryption. On the character side BufferedReader decorates a Reader.\nInputStreamReader is not a decorator, because it implements Reader and holds an InputStream: it changes the interface and is therefore an adapter. In practice you build a chain, for example BufferedReader over InputStreamReader over GZIPInputStream over FileInputStream, and closing the outermost object closes all.'],
  ['t', 'Give an example where the order of decorators matters.', 'Take a permission check and a cache. With Security outside, each call is checked before the cache may answer. With Caching outside, the first authorised user’s result is stored, and the next caller gets it without a check. The compiler accepts both, but one of them is a security hole.\nLess dramatic: Timing around Retry measures the whole operation, Retry around Timing each attempt. Logging outside the cache records each request, inside only the misses. So I put the assembly in one factory method or bean definition, write down the reason for the order, and test it with a fake core that counts its calls.'],
  ['t', 'What is the story of the `InstrumentedHashSet` in Effective Java?', 'The class extends HashSet and wants to count how many elements were added. It overrides add, which adds one, and addAll, which adds the size of the collection, and both call super. After addAll with three elements the counter shows six, because HashSet inherits addAll from AbstractCollection, and that calls add for each element, which is the overridden one.\nOne could remove the counting in addAll, but this relies on an implementation detail that may change; ArrayList, for instance, does not call add. The solution is a wrapper: a class that implements Set, holds a Set and forwards. The inner set’s self-calls do not go through the wrapper, so each element is counted once, and it works for every kind of set.'],
  ['t', 'How do you write decorators in a functional style?', 'If the component is a functional interface, a decorator is a method that takes a function and returns a function. static <T, R> Function<T, R> cached(Function<T, R> f) creates a HashMap and returns x -> map.computeIfAbsent(x, f). Calls nest just like constructors: logged(cached(service::lookup)). The state sits in the closure.\nFor plain steps before or after, compose and andThen are sufficient. A list of UnaryOperator<Prices> can be folded into a chain, where I check which element ends up outermost. I change to classes when the interface has several methods, when the decorator needs configuration or a readable toString, or when stack traces with lambda names become a nuisance.'],
  ['t', 'What are the disadvantages of decorators?', 'They create many small objects and classes, and the declared type does not tell which layers are active. In debugging you step through forwarding methods, and mistakes in the order are not found by the compiler. A toString that contains the inner object helps here. The wrapper has another identity than the wrapped object, so == comparisons and removing listeners fail.\nSelf-calls of the inner object bypass the layer. Methods that only the concrete class has are hidden. With wide interfaces there is much forwarding code, and a forgotten default method silently uses the default. So I use them for optional, combinable concerns at narrow interfaces, and AOP if one concern affects many types.'],
  ['t', 'How do Decorator and Proxy differ if their structure is identical?', 'Both implement the interface of an object, hold a reference to it and forward calls. A decorator adds a feature that the client wants. The client, or the assembly code, passes the inner object in and often stacks several layers. A proxy represents the object and controls access: it creates it lazily, reaches it over the network, checks permissions or manages transactions. Usually it knows or creates its subject itself, and the client believes it is talking to the real object.\nIn borderline cases, such as a caching wrapper, both names are defensible. In an interview I state the intent first and mention that the class diagram does not decide.'],
  ['t', 'How would you add retries, metrics and caching to an existing repository without changing it?', 'If the repository has an interface, I write one decorator for each concern and assemble them in the configuration: metrics outside, then cache, then retry, then the real repository. Metrics then count all requests, cache hits avoid the retry logic, and only real accesses are repeated. In Spring the assembled object is the @Primary bean, and the other beans notice nothing.\nI pay attention to which errors are repeated, only temporary ones and only idempotent operations, and to how cache entries expire. If the same concerns are needed for many repositories, I use ready-made annotations such as @Cacheable and @Retryable or a library like Resilience4j, which decorates functions in the same manner.'],
  ['t', 'Explain the difference between `Collections.unmodifiableList`, `List.copyOf` and `List.of`.', 'Collections.unmodifiableList is a decorator: it wraps the given list, throws UnsupportedOperationException for changing methods and forwards reading ones. It is a view, so changes to the original list remain visible. It is useful for returning an internal list without copying, if the caller may see later changes.\nList.copyOf creates an unmodifiable copy, independent of the source, and returns the argument itself if that is already such a list. List.of creates one from elements. Both reject null, the wrapper does not. For a class that is meant to be immutable, only the copy is right, since with the view whoever holds the original list can still change my state.'],
  ['t', 'What must you watch when you decorate an interface with many methods?', 'Writing all forwarding methods in each decorator is tedious and prone to mistakes, so I create an abstract forwarding class that holds the inner object and passes on every method. Concrete decorators extend it and override what they change. Guava has such classes for collections, java.io has FilterInputStream, Spring has DelegatingDataSource.\nThe forwarding class must also cover default methods; otherwise the default runs and an optimised or different implementation of the inner object is ignored, and the compiler gives no hint. Then I check which methods depend on each other: if I count in add, I have to handle addAll too, because the inner object’s internal calls do not come back to me.'],
  ['c', 'Coffee bar', 'Write `interface Drink { int cents(); String name(); }`, `record Espresso()` (200, `espresso`), and decorators `record Milk(Drink inner)` (+50, `… with milk`) and `record Double(Drink inner)` (twice the price of the **whole** inner drink, `double …`). In `class Bar` write `static Drink order(String spec)`: words separated by spaces are applied from left to right to an espresso; unknown words throw `IllegalArgumentException`; an empty string gives a plain espresso.', `interface Drink { int cents(); String name(); }
record Espresso() implements Drink { public int cents() { return 0; } public String name() { return ""; } }
record Milk(Drink inner) implements Drink { public int cents() { return 0; } public String name() { return ""; } }
record Double(Drink inner) implements Drink { public int cents() { return 0; } public String name() { return ""; } }
class Bar {
    static Drink order(String spec) { return new Espresso(); }
}`, `checkEq(200, Bar.order("").cents(), "plain");
checkEq("espresso with milk", Bar.order("milk").name(), "name");
checkEq(500, Bar.order("milk double").cents(), "(200 + 50) * 2");
checkEq(450, Bar.order("double milk").cents(), "200 * 2 + 50");
checkEq("double espresso with milk", Bar.order("double milk").name(), "order in the name");
checkEq(300, Bar.order("milk milk").cents(), "twice");
boolean bad = false;
try { Bar.order("milk tea"); } catch (IllegalArgumentException e) { bad = true; }
check(bad, "unknown extra");`, `interface Drink { int cents(); String name(); }

record Espresso() implements Drink {
    public int cents() { return 200; }
    public String name() { return "espresso"; }
}
record Milk(Drink inner) implements Drink {
    public int cents() { return inner.cents() + 50; }
    public String name() { return inner.name() + " with milk"; }
}
record Double(Drink inner) implements Drink {
    public int cents() { return inner.cents() * 2; }
    public String name() { return "double " + inner.name(); }
}

class Bar {
    static Drink order(String spec) {
        Drink d = new Espresso();
        if (spec.isBlank()) return d;
        for (String w : spec.strip().split("\\\\s+")) {
            d = switch (w) {
                case "milk" -> new Milk(d);
                case "double" -> new Double(d);
                default -> throw new IllegalArgumentException("unknown extra: " + w);
            };
        }
        return d;
    }
}`],
  ['c', 'Functional decorators', 'In `class Deco` write three static generic methods: `<T,R> Function<T,R> cached(Function<T,R> f)` (each argument computed once, `null` results are cached as well), `<T,R> Function<T,R> retry(int times, Function<T,R> f)` (up to `times` attempts on `RuntimeException`, then the last exception), and `<T> UnaryOperator<T> chain(List<UnaryOperator<T>> ds)`, which applies the decorators so that the **first** in the list is the outermost.', `import java.util.*;
import java.util.function.*;

class Deco {
    static <T, R> Function<T, R> cached(Function<T, R> f) { return f; }
    static <T, R> Function<T, R> retry(int times, Function<T, R> f) { return f; }
    static <T> UnaryOperator<T> chain(List<UnaryOperator<T>> ds) { return x -> x; }
}`, `int[] n = {0};
Function<String, Integer> c = Deco.cached(s -> { n[0]++; return s.isEmpty() ? null : s.length(); });
checkEq(3, c.apply("abc"), "value");
c.apply("abc");
checkEq(1, n[0], "computed once");
c.apply("");
checkEq(null, c.apply(""), "null result");
checkEq(2, n[0], "null is cached");
int[] tries = {0};
Function<Integer, String> r = Deco.retry(3, x -> { if (++tries[0] < x) throw new IllegalStateException("t" + tries[0]); return "ok" + tries[0]; });
checkEq("ok3", r.apply(3), "third attempt");
tries[0] = 0;
String msg = "";
try { r.apply(9); } catch (IllegalStateException e) { msg = e.getMessage(); }
checkEq("t3", msg, "last exception after 3 attempts");
UnaryOperator<Supplier<String>> a = s -> () -> "a(" + s.get() + ")", b = s -> () -> "b(" + s.get() + ")";
Supplier<String> core = () -> "x";
checkEq("a(b(x))", Deco.chain(List.of(a, b)).apply(core).get(), "first is outermost");
checkEq("x", Deco.chain(List.<UnaryOperator<Supplier<String>>>of()).apply(core).get(), "empty chain");`, `import java.util.*;
import java.util.function.*;

class Deco {
    static <T, R> Function<T, R> cached(Function<T, R> f) {
        Map<T, R> cache = new HashMap<>();
        return x -> {
            if (!cache.containsKey(x)) cache.put(x, f.apply(x));
            return cache.get(x);
        };
    }

    static <T, R> Function<T, R> retry(int times, Function<T, R> f) {
        return x -> {
            for (int i = 1; ; i++) {
                try {
                    return f.apply(x);
                } catch (RuntimeException e) {
                    if (i >= times) throw e;
                }
            }
        };
    }

    static <T> UnaryOperator<T> chain(List<UnaryOperator<T>> ds) {
        return core -> {
            T t = core;
            for (int i = ds.size() - 1; i >= 0; i--) t = ds.get(i).apply(t);
            return t;
        };
    }
}`],
  ['c', 'Counting list', 'Write `class CountingList<E> extends java.util.AbstractList<E>`, which decorates any `List<E>` and counts in `int reads()` the calls of `get` and in `int writes()` the elements inserted, replaced or removed (`add`, `set`, `remove(int)`). `addAll` with three elements counts three writes. All operations go to the inner list.', `import java.util.*;

class CountingList<E> extends AbstractList<E> {
    CountingList(List<E> inner) {}
    int reads() { return 0; }
    int writes() { return 0; }
    @Override public E get(int i) { return null; }
    @Override public int size() { return 0; }
}`, `List<String> inner = new LinkedList<>();
CountingList<String> l = new CountingList<>(inner);
l.add("a");
l.addAll(List.of("b", "c", "d"));
checkEq(4, l.writes(), "addAll counts each element once");
checkEq("b", l.get(1), "get");
checkEq(1, l.reads(), "reads");
checkEq("a", l.set(0, "z"), "set returns the old value");
checkEq("d", l.remove(3), "remove");
checkEq(6, l.writes(), "writes");
checkEq(List.of("z", "b", "c"), inner, "forwarded to the inner list");
l.add(0, "first");
checkEq("first", inner.get(0), "insert at index");`, `import java.util.*;

class CountingList<E> extends AbstractList<E> {
    private final List<E> inner;
    private int reads, writes;
    CountingList(List<E> inner) { this.inner = inner; }

    int reads() { return reads; }
    int writes() { return writes; }

    @Override public E get(int i) { reads++; return inner.get(i); }
    @Override public int size() { return inner.size(); }
    @Override public void add(int i, E e) { writes++; inner.add(i, e); }
    @Override public E set(int i, E e) { writes++; return inner.set(i, e); }
    @Override public E remove(int i) { writes++; return inner.remove(i); }
}`],
],
'dp-facade': [
  ['m', 'What is the intent of Facade?', ['Provide a simple, unified interface to a subsystem', 'Make one class fit another interface', 'Add behaviour to an object', 'Share objects'], 0, 'A higher-level interface that makes the subsystem easier to use.'],
  ['m', 'Three clients use four classes directly. How many dependencies are there, and how many with a facade?', ['7 and 12', '12 and 4', '12 and 1', '12 and 7'], 3, '3 × 4 against 3 + 4.'],
  ['m', 'Do subsystem classes know the facade?', ['Yes', 'Only through an interface', 'No', 'Only in tests'], 2, 'The dependency goes from the facade to the subsystem only.'],
  ['m', 'According to the original definition, may clients still use the subsystem directly?', ['Never', 'Only with reflection', 'Only from the same thread', 'Yes, the facade does not forbid it'], 3, 'Whether it should be allowed is your design decision.'],
  ['m', 'After what should the facade’s methods be named?', ['Subsystem classes', 'Design patterns', 'Use cases', 'Tables'], 2, 'place, cancel, reorder.'],
  ['m', 'Payment fails after stock was reserved. Where should the release happen?', ['In every client', 'In the payment service', 'In a nightly job only', 'In the facade'], 3, 'The facade knows the order of steps and therefore the way back.'],
  ['m', 'In which order are compensating actions executed?', ['The same order as the steps', 'Random order', 'Reverse order', 'Alphabetical'], 2, 'Like a stack: the last completed step is undone first.'],
  ['m', 'How do you hide subsystem classes from other packages at no cost?', ['Make them package-private', 'Make them static', 'Make them abstract', 'Use long names'], 0, 'Only the facade and its result types are public.'],
  ['m', 'Why is package-private not enough for a subsystem with subpackages?', ['It is ignored there', 'It is slow', 'Subpackages must be public', 'Java treats subpackages as unrelated packages'], 3, 'Use modules, Spring Modulith or ArchUnit.'],
  ['m', 'What does `exports shop.order.api;` in module-info.java do?', ['Only this package can be used by other modules', 'It exports a jar', 'It makes all classes public', 'It opens the package for reflection'], 0, 'All other packages of the module remain hidden.'],
  ['m', 'Which JDK class is a facade?', ['`java.nio.file.Files`', '`java.util.ArrayList`', '`java.lang.String`', '`java.util.Iterator`'], 0, 'Simple static methods in front of channels, charsets and providers.'],
  ['m', 'What does the F in SLF4J stand for?', ['Factory', 'Filter', 'Facade', 'Framework'], 2, 'Simple Logging Facade for Java.'],
  ['m', 'Which Spring class is a facade over JDBC?', ['`DataSource`', '`ResultSet`', '`BeanFactory`', '`JdbcTemplate`'], 3, 'It handles connections, statements, exceptions and closing.'],
  ['m', 'What indicates a “god facade”?', ['Groups of methods that use disjoint sets of fields', 'It has a constructor', 'It returns records', 'It is final'], 0, 'These are several facades in one class.'],
  ['m', 'Where do discount rules belong?', ['In the facade', 'In the controller', 'In the domain objects or a domain service', 'In the mail service'], 2, 'The facade coordinates; it does not decide business questions.'],
  ['m', 'A facade returns JPA entities with lazy collections. What is the problem?', ['Entities are slow', 'Records are not allowed', 'None', 'Internal types leak, and clients depend on them'], 3, 'Return your own result types.'],
  ['m', 'How do Facade and Adapter differ?', ['The adapter fits an existing interface, the facade defines a new simpler one', 'The facade wraps one object', 'The adapter hides many classes', 'They do not differ'], 0, 'Make it fit, against make it easy.'],
  ['m', 'How do Facade and Mediator differ?', ['The mediator is static', 'Colleagues know their mediator and communicate through it', 'The facade is bidirectional', 'The mediator wraps one object'], 1, 'Subsystem classes do not know their facade.'],
  ['m', 'What is the first step of the strangler approach?', ['Delete the old code', 'Put a facade in front with unchanged behaviour', 'Rewrite everything', 'Change all clients twice'], 1, 'Then the implementation behind it is replaced piece by piece.'],
  ['m', 'A controller has six repositories injected. What is missing?', ['A cache', 'A facade (application service)', 'A singleton', 'A filter'], 1, 'The use case should be behind one method.'],
  ['o', `class Amp { String on() { return "amp "; } }
class Tv { String on() { return "tv "; } String input(String s) { return s + " "; } }
class Home {
    private final Amp amp = new Amp();
    private final Tv tv = new Tv();
    String movie() { return tv.on() + amp.on() + tv.input("hdmi"); }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(new Home().movie().trim());
    }
}`, ['amp tv hdmi', 'tv amp hdmi', 'tv hdmi amp', 'hdmi tv amp'], 1, 'The facade fixes the order of the steps.'],
  ['o', `Deque<Runnable> undo = new ArrayDeque<>();
StringBuilder sb = new StringBuilder();
for (String s : List.of("a", "b", "c")) {
    if (s.equals("c")) { undo.forEach(Runnable::run); break; }
    sb.append(s);
    undo.push(() -> sb.append("-").append(s));
}
System.out.println(sb);`, ['ab-a-b', 'abc-b-a', 'ab-b-a', 'ab'], 2, 'push adds at the front, so iteration starts with the last action.'],
  ['o', `Deque<String> q = new ArrayDeque<>();
q.add("x"); q.add("y");
q.push("z");
System.out.println(q + " " + q.pop() + " " + q.peekLast());`, ['[z, x, y] z y', '[x, y, z] z y', '[z, x, y] y z', '[x, y, z] x z'], 0, 'add appends at the end, push and pop work at the front.'],
  ['o', `class Stock {
    int n = 3;
    void take() { if (n == 0) throw new IllegalStateException(); n--; }
    void back() { n++; }
}
class Pay { void charge(int c) { if (c > 10) throw new IllegalArgumentException("declined"); } }
class Shop {
    final Stock stock = new Stock();
    final Pay pay = new Pay();
    boolean buy(int cents) {
        stock.take();
        try { pay.charge(cents); return true; }
        catch (IllegalArgumentException e) { stock.back(); return false; }
    }
}
public class Main {
    public static void main(String[] args) {
        Shop s = new Shop();
        System.out.println(s.buy(5) + " " + s.buy(50) + " " + s.stock.n);
    }
}`, ['true false 1', 'true false 3', 'true true 1', 'true false 2'], 3, 'The failed purchase gives its unit back.'],
  ['o', `import java.nio.file.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws Exception {
        Path p = Files.createTempFile("f", ".txt");
        try {
            Files.writeString(p, "a\\nb\\n");
            Files.writeString(p, "c", StandardOpenOption.APPEND);
            System.out.println(Files.readAllLines(p) + " " + Files.size(p));
        } finally {
            Files.delete(p);
        }
    }
}`, ['[a, b] 4', '[a, b, c] 5', '[a, b, , c] 5', '[c] 1'], 1, 'The facade opens, writes and closes at each call; the text has 5 bytes.'],
  ['o', `class Sub { String work() { throw new UnsupportedOperationException("vendor-17"); } }
class Facade {
    private final Sub sub = new Sub();
    String run() {
        try { return sub.work(); }
        catch (UnsupportedOperationException e) { throw new IllegalStateException("run failed", e); }
    }
}
public class Main {
    public static void main(String[] args) {
        try { new Facade().run(); }
        catch (RuntimeException e) { System.out.println(e.getMessage() + " | " + e.getCause().getMessage()); }
    }
}`, ['vendor-17 | null', 'run failed | run failed', 'run failed | vendor-17', 'vendor-17 | run failed'], 2, 'The facade translates the exception and keeps the original as cause.'],
  ['o', `import java.util.*;

class Log {
    static final List<String> L = new ArrayList<>();
}
class Mail { void send(String to) { Log.L.add("mail:" + to); } }
class Users {
    private final Map<String, Integer> m = new HashMap<>();
    boolean create(String n) { return m.putIfAbsent(n, 0) == null; }
}
class SignUp {
    final Users users = new Users();
    final Mail mail = new Mail();
    void register(String n) { if (users.create(n)) mail.send(n); }
}
public class Main {
    public static void main(String[] args) {
        SignUp s = new SignUp();
        s.register("ann"); s.register("bob"); s.register("ann");
        System.out.println(Log.L);
    }
}`, ['[mail:ann, mail:bob, mail:ann]', '[mail:ann, mail:bob]', '[mail:ann]', '[]'], 1, 'The rule “mail only for new users” is in one place.'],
  ['o', `try {
    try {
        throw new IllegalStateException("ship");
    } finally {
        System.out.print("refund ");
    }
} catch (IllegalStateException e) {
    System.out.print(e.getMessage() + " ");
}
System.out.println("done");`, ['ship refund done', 'refund done', 'refund ship done', 'ship done'], 2, 'finally runs before the outer catch block.'],
  ['o', `import java.util.*;

record Receipt(String id, List<String> items) {
    Receipt { items = List.copyOf(items); }
}
public class Main {
    public static void main(String[] args) {
        List<String> internal = new ArrayList<>(List.of("tea"));
        Receipt r = new Receipt("1", internal);
        internal.clear();
        System.out.println(r.items().size() + " " + internal.size());
    }
}`, ['0 0', '1 0', '1 1', '0 1'], 1, 'The result type of the facade does not expose internal state.'],
  ['o', `interface Quote { int price(String id); }
class Old { int calc(String id, int mode) { return id.length() * mode; } }
class Facade implements Quote {
    boolean fresh;
    private final Old old = new Old();
    private final Quote neu = id -> id.length() * 3 + 1;
    public int price(String id) { return fresh ? neu.price(id) : old.calc(id, 3); }
}
public class Main {
    public static void main(String[] args) {
        Facade f = new Facade();
        int a = f.price("tea");
        f.fresh = true;
        System.out.println(a + " " + f.price("tea"));
    }
}`, ['9 9', '10 9', '10 10', '9 10'], 3, 'The clients call the same method while the implementation behind it is exchanged.'],
  ['o', `Deque<Runnable> undo = new ArrayDeque<>();
int[] n = {0};
undo.push(() -> n[0] += 1);
undo.push(() -> { throw new IllegalStateException("undo failed"); });
undo.push(() -> n[0] += 10);
try {
    undo.forEach(Runnable::run);
} catch (IllegalStateException e) {
    System.out.println(n[0] + " " + e.getMessage());
}`, ['11 undo failed', '10 undo failed', '1 undo failed', '0 undo failed'], 1, 'A failing compensation stops the remaining ones unless each is caught separately.'],
  ['o', `var pool = java.util.concurrent.Executors.newFixedThreadPool(2);
try {
    var t = (java.util.concurrent.ThreadPoolExecutor) pool;
    System.out.println(t.getCorePoolSize() + " " + t.getMaximumPoolSize() + " " + t.getQueue().getClass().getSimpleName());
} finally {
    pool.shutdown();
}`, ['2 2 LinkedBlockingQueue', '0 2 SynchronousQueue', '2 2 ArrayBlockingQueue', '1 2 LinkedBlockingQueue'], 0, 'The simple method hides a constructor with many parameters, including an unbounded queue.'],
  ['t', 'Explain Facade using an order process.', 'Placing an order involves stock, payment, shipping and mail. Without a facade each client, the web controller, the mobile API and the import, calls the four classes in the right order and handles failures itself. An OrderFacade offers place(cart, card). It reserves the stock, charges the card, creates the shipment, sends the mail and returns a Receipt. If the payment fails, it releases the stock.\nThe clients know one class instead of four, the order and the error handling exist once, and the subsystem can change without touching the clients. The subsystem’s classes do not know the facade and remain usable on their own.'],
  ['t', 'How do you handle a failure in the middle of a facade’s use case?', 'It depends on the resources. If all steps write to one database, I put a transaction around the method, in Spring @Transactional, and an exception rolls everything back. If steps call remote systems, there is no common transaction, and I compensate: after each successful step I push its opposite on a stack, and in case of an exception I run the stack from the top, so refund before release.\nA compensation can fail as well, so each is caught and logged separately, and important ones are stored and repeated. When the process must survive a crash of the application, I persist the state of the steps, which leads to a saga with an outbox. The client only sees a clear exception of my own type.'],
  ['t', 'How do you enforce that nobody bypasses the facade?', 'First with access levels. The facade and its result types are public, the subsystem’s classes package-private in the same package. Other packages cannot name them, and the compiler checks it. If the subsystem has subpackages, package-private is not sufficient. Then I use a Java module whose module-info exports only the api package, or, in a Spring application, Spring Modulith with a test that verifies module boundaries. ArchUnit allows rules of my own.\nBefore that I decide whether bypassing is a problem at all. The facade may be a mere convenience, like Files over channels. In the case of payments it is a gate, and the rule should be enforced by tools instead of reviews.'],
  ['t', 'What is a god facade, and how do you repair it?', 'It is a facade that has grown until it covers the whole application: dozens of methods, many dependencies, changes from all teams. It is hard to test, since each test must construct all collaborators, and it couples areas that have nothing to do with each other. The complexity has been moved, not reduced.\nI look at which methods use which fields. Groups without common fields become separate facades, usually along business areas such as orders, returns and reports. The old class can delegate for a while, so that the clients move over one at a time. Business rules found in it go to the domain model. As a guideline, more than about five to seven collaborators makes me suspicious.'],
  ['t', 'How do Facade, Adapter and Mediator differ?', 'A facade defines a new, simpler interface in front of several classes, with the aim of ease of use. An adapter implements an interface that already exists, because a client needs it, and translates to a class that does not fit; usually one object is behind it. The aim is compatibility.\nA mediator also stands between several objects, but they communicate through it: a dialog’s fields report changes to the mediator, which updates the others. The colleagues therefore know the mediator. The subsystem behind a facade does not know it, and calls go in one direction. So I ask: new or existing interface, and does knowledge go one way or both?'],
  ['t', 'Name facades from the JDK and from Spring and say what they hide.', 'java.nio.file.Files: readString opens a channel, reads the bytes, decodes them and closes everything. Executors.newFixedThreadPool hides the ThreadPoolExecutor constructor with pool sizes, keep-alive, queue and thread factory; the default it hides is an unbounded queue, which shows that a facade should document its decisions. HttpClient hides connection pool, TLS and HTTP/2.\nIn Spring, JdbcTemplate handles connection, statement, binding, iteration, exception translation and closing. KafkaTemplate and RedisTemplate do similar work. SLF4J is a facade for logging systems by name. In my own code, application services with a transaction boundary play the same role.'],
  ['t', 'Should a facade contain business logic?', 'It should contain coordination: which steps, in which order, in which transaction, and what happens on failure. Decisions such as how a discount is calculated or whether an order may be cancelled belong in domain objects or domain services. If they are in the facade, they cannot be reused by another use case, and the domain model degenerates into data containers.\nA practical test: can I describe the method as a list of verbs that call others? Then it is fine. If there are nested conditions about prices and customers, I move them. The boundary is not absolute, for a small application a transaction script in the service is reasonable, but the facade is the place where logic piles up unnoticed.'],
  ['t', 'How can a facade help to replace a legacy system?', 'I put a facade in front of the old code with an interface that suits the clients, and it forwards without changing behaviour. All clients are moved to it, with characterisation tests that record the present results. Now only one place knows the old code. Then I replace the implementation behind one method after another.\nA feature flag in the facade can send a share of the calls to the new implementation, or run both and compare the results while only the old one is returned. If something goes wrong, I switch back. This is the strangler fig approach. For entire systems, a gateway or proxy with routes plays the part of the facade.'],
  ['t', 'What types should a facade accept and return?', 'Its own: small records such as PlaceOrder for input and Receipt for output, containing only what the client needs. If it returns JPA entities, clients depend on the database model, may trigger lazy loading outside the transaction, and could change state without control. If it accepts a vendor’s type, the vendor’s package spreads to all clients.\nThe same applies to exceptions. The facade catches technical exceptions and throws its own, with the original as cause, or returns a result type for expected outcomes such as a declined card. This costs a few lines of mapping, but only then can the subsystem be exchanged, and that was the reason for the facade.'],
  ['t', 'How do you test a facade?', 'The unit test checks coordination. I pass fakes or mocks of the collaborators and verify the outcome of the normal case and, above all, the failure paths: when payment fails, stock is released; when shipping fails, the refund comes first and then the release. A fake that records its calls in a list shows the order clearly. The subsystem’s classes have their own tests.\nIn addition I write a few integration tests with the real parts, because fakes do not show whether the transaction boundary is right. If a facade’s test needs a dozen mocks, I take it as a sign that the class has too many tasks and should be divided.'],
  ['c', 'Video converter', 'Write `class VideoFacade` with constructor `VideoFacade(Decoder d, Encoder e, Consumer<String> log)` and `String convert(String file, String format)`. It takes the text before the last dot as name, calls `d.decode(file)`, `e.encode(raw, format)` and returns `name.format:encoded`. It logs `start file` and then `done` or `failed: message`. A `RuntimeException` from the parts becomes `IllegalStateException("cannot convert " + file)` with the cause.', `import java.util.function.*;

interface Decoder { String decode(String file); }
interface Encoder { String encode(String raw, String format); }
class VideoFacade {
    VideoFacade(Decoder d, Encoder e, Consumer<String> log) {}
    String convert(String file, String format) { return ""; }
}`, `List<String> log = new ArrayList<>();
VideoFacade v = new VideoFacade(f -> "raw", (r, f) -> r + "/" + f, log::add);
checkEq("my.cat.mp4:raw/mp4", v.convert("my.cat.avi", "mp4"), "result");
checkEq(List.of("start my.cat.avi", "done"), log, "log");
checkEq("clip.gif:raw/gif", v.convert("clip", "gif"), "no extension");
log.clear();
VideoFacade broken = new VideoFacade(f -> { throw new RuntimeException("codec"); }, (r, f) -> r, log::add);
IllegalStateException ex = null;
try { broken.convert("a.avi", "mp4"); } catch (IllegalStateException e) { ex = e; }
check(ex != null && ex.getMessage().equals("cannot convert a.avi"), "own exception");
checkEq("codec", ex.getCause().getMessage(), "cause kept");
checkEq(List.of("start a.avi", "failed: codec"), log, "failure logged");`, `import java.util.function.*;

interface Decoder { String decode(String file); }
interface Encoder { String encode(String raw, String format); }

class VideoFacade {
    private final Decoder decoder;
    private final Encoder encoder;
    private final Consumer<String> log;
    VideoFacade(Decoder d, Encoder e, Consumer<String> log) { decoder = d; encoder = e; this.log = log; }

    String convert(String file, String format) {
        log.accept("start " + file);
        try {
            int dot = file.lastIndexOf('.');
            String name = dot < 0 ? file : file.substring(0, dot);
            String out = name + "." + format + ":" + encoder.encode(decoder.decode(file), format);
            log.accept("done");
            return out;
        } catch (RuntimeException e) {
            log.accept("failed: " + e.getMessage());
            throw new IllegalStateException("cannot convert " + file, e);
        }
    }
}`],
  ['c', 'Steps with compensation', 'Write `class Steps` with `Steps step(Runnable action, Runnable undo)` (returns `this`) and `void run()`. `run` executes the actions in order. If one throws a `RuntimeException`, the undo actions of the **completed** steps run in reverse order, even if one of them throws; undo failures are added to the original exception as suppressed; then the original is thrown.', `class Steps {
    Steps step(Runnable action, Runnable undo) { return this; }
    void run() {}
}`, `StringBuilder sb = new StringBuilder();
new Steps().step(() -> sb.append("a"), () -> sb.append("A")).step(() -> sb.append("b"), () -> sb.append("B")).run();
checkEq("ab", sb.toString(), "success: no undo");
sb.setLength(0);
RuntimeException boom = new IllegalStateException("boom"), seen = null;
try {
    new Steps().step(() -> sb.append("a"), () -> sb.append("A"))
        .step(() -> sb.append("b"), () -> { throw new IllegalArgumentException("undo b"); })
        .step(() -> { throw boom; }, () -> sb.append("X"))
        .step(() -> sb.append("d"), () -> sb.append("D")).run();
} catch (RuntimeException e) { seen = e; }
check(seen == boom, "original exception");
checkEq("abA", sb.toString(), "reverse order, failed and later steps not undone");
checkEq(1, seen.getSuppressed().length, "undo failure is suppressed");
checkEq("undo b", seen.getSuppressed()[0].getMessage(), "which one");`, `import java.util.*;

class Steps {
    private record Step(Runnable action, Runnable undo) {}
    private final List<Step> steps = new ArrayList<>();

    Steps step(Runnable action, Runnable undo) {
        steps.add(new Step(action, undo));
        return this;
    }

    void run() {
        Deque<Runnable> undo = new ArrayDeque<>();
        try {
            for (Step s : steps) {
                s.action().run();
                undo.push(s.undo());
            }
        } catch (RuntimeException e) {
            for (Runnable u : undo) {
                try {
                    u.run();
                } catch (RuntimeException failed) {
                    e.addSuppressed(failed);
                }
            }
            throw e;
        }
    }
}`],
  ['c', 'Home cinema', 'The parts `Light(int level)`, `Screen(boolean down)`, `Player(String playing)` have public fields. Write `class Cinema` with constructor `Cinema(Light, Screen, Player)`, `void watch(String film)` (dims to 10, lowers the screen, plays the film) and `void end()`, which stops the player (`null`), raises the screen and restores the light level from **before** the first `watch`. A second `watch` changes only the film; `end` without `watch` does nothing.', `class Light { int level; Light(int l) { level = l; } }
class Screen { boolean down; }
class Player { String playing; }
class Cinema {
    Cinema(Light l, Screen s, Player p) {}
    void watch(String film) {}
    void end() {}
}`, `Light l = new Light(80);
Screen s = new Screen();
Player p = new Player();
Cinema c = new Cinema(l, s, p);
c.end();
checkEq(80, l.level, "end without watch");
c.watch("Up");
check(l.level == 10 && s.down && "Up".equals(p.playing), "watching");
c.watch("Heat");
checkEq("Heat", p.playing, "film changed");
c.end();
check(!s.down && p.playing == null, "stopped");
checkEq(80, l.level, "original level restored");
l.level = 55;
c.watch("Her");
c.end();
checkEq(55, l.level, "new level remembered");`, `class Light { int level; Light(int l) { level = l; } }
class Screen { boolean down; }
class Player { String playing; }

class Cinema {
    private final Light light;
    private final Screen screen;
    private final Player player;
    private Integer before;                       // null = not watching

    Cinema(Light l, Screen s, Player p) { light = l; screen = s; player = p; }

    void watch(String film) {
        if (before == null) {
            before = light.level;
            light.level = 10;
            screen.down = true;
        }
        player.playing = film;
    }

    void end() {
        if (before == null) return;
        player.playing = null;
        screen.down = false;
        light.level = before;
        before = null;
    }
}`],
],
'dp-flyweight': [
  ['m', 'What is the intent of Flyweight?', ['Share state to support many fine-grained objects efficiently', 'Speed up method calls', 'Limit a class to one object', 'Reuse connections'], 0, 'It is about memory for large numbers of similar objects.'],
  ['m', 'What is intrinsic state?', ['State that depends on the context', 'State in local variables', 'Private state', 'State that is independent of the context and can be shared'], 3, 'It is stored in the flyweight.'],
  ['m', 'In a text editor, which value is extrinsic?', ['The character', 'The font', 'The position on the page', 'The glyph’s outline'], 2, 'It differs for each occurrence and is passed as a parameter.'],
  ['m', 'Why does the pattern need a factory instead of a public constructor?', ['`new` always creates a new object', 'Constructors cannot have parameters', 'Factories are faster', 'Records require it'], 0, 'Only a method can return an existing object.'],
  ['m', 'Why is a record a good key for the pool?', ['It is mutable', 'It is stored on the stack', 'It has no fields', 'It has component-wise `equals` and `hashCode`'], 3, 'Equal values then find the same entry.'],
  ['m', 'For which range does `Integer.valueOf` always return cached objects?', ['0 to 255', '−127 to 128', '−32768 to 32767', '−128 to 127'], 3, 'The upper limit can be raised by a JVM option.'],
  ['m', 'Which wrapper has no cache?', ['`Long`', '`Character`', '`Double`', '`Byte`'], 2, 'Float and Double create a new object for each boxing.'],
  ['m', 'What does `new String("a").intern()` return?', ['A new object', 'null if absent', 'A StringBuilder', 'The pooled string equal to “a”'], 3, 'The same object as the literal "a".'],
  ['m', 'Why must a flyweight be immutable?', ['For faster access', 'The JVM requires it', 'Because a change would affect all users at once', 'To be serialisable'], 2, 'A shared object has no single owner.'],
  ['m', 'How do you “change” the colour of one tree?', ['Call a setter on its type', 'Clone the pool', 'Synchronise on the type', 'Refer to another flyweight'], 3, 'The reference changes, not the shared object.'],
  ['m', 'When does the pool become a memory leak?', ['When keys come from an unbounded set such as user input', 'When it uses a HashMap', 'When values are immutable', 'When the class is final'], 0, 'Every entry is held for ever.'],
  ['m', 'Why does a `WeakHashMap<Key, Fly>` often not help?', ['If the value refers strongly to its key, no entry is ever removed', 'It is slow', 'It cannot hold objects', 'It is sorted'], 0, 'The map holds the value strongly, and the value holds the key.'],
  ['m', 'What is wrong with `synchronized (Integer.valueOf(1))`?', ['Nothing', 'It does not compile', 'Unrelated code may lock the same shared object', 'Integers cannot be null'], 2, 'javac warns about locking on value-based classes since 16.'],
  ['m', 'How does an object pool differ from a flyweight factory?', ['It hands out mutable objects exclusively and takes them back', 'It creates more objects', 'It is for strings only', 'It does not differ'], 0, 'Borrow and return, against sharing at the same time.'],
  ['m', 'The set of shared values is known at compile time. What is simplest?', ['A `ConcurrentHashMap`', 'A WeakHashMap', 'Reflection', 'An enum'], 3, 'One object per constant is guaranteed by the JVM.'],
  ['m', '100 orders have 98 different customers. Should customers become flyweights to save memory?', ['Yes, always share', 'No, there is almost nothing to share', 'Only with intern()', 'Only with G1'], 1, 'The saving depends on objects minus distinct values.'],
  ['m', 'What does `-XX:+UseStringDeduplication` share?', ['The String objects', 'The internal byte arrays of equal strings', 'Class names only', 'Literals only'], 1, 'The String objects keep their identity.'],
  ['m', 'Why may `DateTimeFormatter` be shared between threads, but not `SimpleDateFormat`?', ['It is newer', 'It is immutable, while SimpleDateFormat keeps parsing state in fields', 'It is synchronized', 'It is static'], 1, 'Extrinsic state in fields prevents sharing.'],
  ['m', 'How does a stateless singleton bean resemble a flyweight?', ['It is created lazily', 'Per-request data comes as parameters and not from fields', 'It is cloned', 'It is weakly referenced'], 1, 'One object serves many contexts at the same time.'],
  ['m', 'Which tool shows whether one class fills the heap?', ['`javap`', '`jcmd <pid> GC.class_histogram`', '`jar`', '`jlink`'], 1, 'Look at the numbers before you introduce the pattern.'],
  ['o', `Integer a = 100, b = 100, c = 1000, d = 1000;
System.out.println((a == b) + " " + (c == d) + " " + (c == 1000));`, ['true true true', 'true false false', 'true false true', 'false false true'], 2, 'Cached, not cached, and unboxed for the comparison with an int.'],
  ['o', `String a = "java", b = "ja" + "va", c = "ja";
String d = c + "va";
System.out.println((a == b) + " " + (a == d) + " " + (a == d.intern()));`, ['true false true', 'true true true', 'false false true', 'true false false'], 0, 'Constant expressions are folded; with a variable a new string is created at run time.'],
  ['o', `import java.util.*;

final class Color {
    private static final Map<String, Color> POOL = new HashMap<>();
    static int made;
    private Color() { made++; }
    static Color of(String n) { return POOL.computeIfAbsent(n.toLowerCase(), k -> new Color()); }
}
public class Main {
    public static void main(String[] args) {
        Color a = Color.of("Red"), b = Color.of("RED"), c = Color.of("blue");
        System.out.println((a == b) + " " + Color.made);
    }
}`, ['false 3', 'true 3', 'false 2', 'true 2'], 3, 'The key is normalised, so two spellings share one object.'],
  ['o', `class Style { String color = "black"; }
public class Main {
    public static void main(String[] args) {
        Style shared = new Style();
        Style[] words = {shared, shared, shared};
        words[0].color = "red";
        System.out.println(words[2].color);
    }
}`, ['black', 'red', 'null', 'compile error'], 1, 'A mutable shared object changes for everybody.'],
  ['o', `Character a = 'a', b = 'a', c = 'ä', d = 'ä';
System.out.println((a == b) + " " + (c == d) + " " + c.equals(d));`, ['true true true', 'false false true', 'true false true', 'true false false'], 2, 'Character caches 0 to 127; ä has the code 228.'],
  ['o', `List<Integer> l = new ArrayList<>(List.of(1000, 2000));
List<Integer> m = new ArrayList<>(List.of(1000, 2000));
int same = 0, equal = 0;
for (int i = 0; i < 2; i++) {
    if (l.get(i) == m.get(i)) same++;
    if (l.get(i).equals(m.get(i))) equal++;
}
System.out.println(same + " " + equal);`, ['0 2', '2 2', '0 0', '2 0'], 0, 'The bug that small test data hides: above 127 the boxes are different objects.'],
  ['o', `import java.util.*;

record Key(String font, int size) {}
public class Main {
    public static void main(String[] args) {
        Map<Key, Object> pool = new HashMap<>();
        for (int i = 0; i < 6; i++) pool.computeIfAbsent(new Key(i % 2 == 0 ? "A" : "B", 10 + i % 3), k -> new Object());
        System.out.println(pool.size());
    }
}`, ['2', '3', '6', '5'], 2, 'i mod 2 and i mod 3 give six different pairs for 0 to 5.'],
  ['o', `Map<String, String> pool = new HashMap<>();
String a = new String("x"), b = new String("x");
String p = pool.computeIfAbsent(a, k -> k), q = pool.computeIfAbsent(b, k -> k);
System.out.println((p == a) + " " + (q == b) + " " + (p == q));`, ['true true false', 'true false true', 'false false true', 'true true true'], 1, 'The first object enters the pool and is returned for the second, equal one.'],
  ['o', `Boolean a = Boolean.valueOf("TRUE"), b = Boolean.valueOf(true);
Long x = 127L, y = 127L;
System.out.println((a == b) + " " + (x == y) + " " + x.equals(127));`, ['true true true', 'false true false', 'true false false', 'true true false'], 3, 'Both are cached. Long.equals(Integer) is false, because the types differ.'],
  ['o', `enum Piece {
    KING('K'), QUEEN('Q');
    final char c;
    Piece(char c) { this.c = c; }
    String at(int col, int row) { return "" + c + (char) ('a' + col) + (row + 1); }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(Piece.QUEEN.at(3, 0) + " " + Piece.KING.at(4, 7));
    }
}`, ['Qd1 Ke8', 'Q30 K47', 'Qd0 Ke7', 'Qc1 Kd8'], 0, 'The square is extrinsic and passed as an argument.'],
  ['o', `Object a = List.of(), b = Collections.emptyList(), c = List.of();
System.out.println((a == c) + " " + (a == b) + " " + a.equals(b));`, ['true true true', 'false false true', 'true false true', 'true false false'], 2, 'Both APIs share an empty list, but not the same one; as lists they are equal.'],
  ['o', `String s = "a";
String t = s.concat("");
String u = s.toLowerCase();
System.out.println((s == t) + " " + (s == u) + " " + (s == s.toUpperCase()));`, ['false false false', 'true true false', 'true false false', 'false true false'], 1, 'Immutable strings can return themselves if nothing changes.'],
  ['t', 'Explain Flyweight with intrinsic and extrinsic state.', 'Flyweight reduces the memory of very many similar objects by sharing the state they have in common. Intrinsic state does not depend on where the object is used, for example the name, colour and texture of a tree species. It is stored once in an immutable flyweight. Extrinsic state differs for each use, such as the position; it stays in a small context object or is passed as a parameter, type.draw(x, y).\nA factory makes sure that there is only one flyweight for each value, usually with a map and computeIfAbsent. A million trees with five species then need a million small objects and five large ones instead of a million large ones.'],
  ['t', 'Why does `==` on `Integer` sometimes work? Explain it completely.', 'An assignment such as Integer a = 100 is translated by the compiler into Integer.valueOf(100). This method returns objects from a cache for −128 to 127, required by the language specification, and creates new ones for other values. So two variables with 100 refer to the same object and == is true, while with 1000 they refer to two objects and == is false. If one side is a primitive int, the wrapper is unboxed and the values are compared.\nIt is an application of the Flyweight pattern: immutable, frequent objects are shared. The rule for daily work is to compare wrappers with equals or to use primitives. Tests with small numbers otherwise hide the error.'],
  ['t', 'How do you decide whether Flyweight is worthwhile?', 'I calculate and measure. The saving is the number of objects minus the number of distinct values, times the size of the shared part, minus one reference for each object. It is worthwhile with hundreds of thousands of objects, few distinct values and a shared part that is clearly larger than a reference. With ten thousand orders and almost as many customers there is nothing to gain.\nFirst I look at a class histogram or heap dump to see whether these objects really dominate the heap. Then I check simpler options: an enum for a fixed set of values, an own string pool during an import, or a leaner data type. The pattern costs clarity, so it needs a number that justifies it.'],
  ['t', 'What can go wrong with a flyweight factory?', 'Unbounded growth is the most common problem. The map holds every flyweight strongly; if keys come from user input or contain time stamps, the heap fills up. I pool only bounded sets of values, limit the lifetime of the pool, for example to one import, or use a weak interner from Guava or Caffeine. A WeakHashMap is not enough if the value refers to the key.\nSecond, thread safety: with a plain HashMap two threads can create two objects for one value or damage the map; ConcurrentHashMap.computeIfAbsent creates at most one. Third, keys: if the key leaves out a field or is not normalised, too much or too little is shared. And flyweights must not have setters.'],
  ['t', 'Compare Flyweight, object pool and cache.', 'A flyweight is shared by many users at the same time, is immutable and is never returned. There is one for each distinct value, and the aim is less memory. A pool contains a limited number of equal, mutable and expensive objects, such as database connections or threads. A user borrows one exclusively and gives it back; the aim is to save creation cost and limit the number.\nA cache stores results in order to save time. It may discard entries, and an entry computed again is a different object, so it gives no guarantee of identity. The code of all three often contains a map or a queue, but the rules differ: who may use the object, for how long, and whether it may change.'],
  ['t', 'Where does the JDK use shared objects?', 'Wrapper classes: Integer, Long, Short and Byte cache −128 to 127, Character 0 to 127, Boolean both values. String literals and compile-time constants are in the string table, intern() adds others. Empty collections, List.of() and Collections.emptyList(), are single objects, as is Optional.empty(). BigInteger and BigDecimal cache small values. Enum constants exist once each.\nThe condition is always immutability. The consequence for programmers is that one must not rely on identity: the documentation of value-based classes explicitly forbids using == or synchronized with them, so that the JDK can change the sharing at any time, for example with value classes from Project Valhalla.'],
  ['t', 'Should you use `String.intern()` to save memory?', 'Rarely. intern() puts the string in the JVM’s global string table. It works, and since Java 7 the table is on the heap and unused entries can be collected. But the table is global, has a fixed number of buckets that may need tuning, and every call costs a lookup in native code.\nFor an import with many repeated values, a HashMap or ConcurrentHashMap of my own is more controllable: computeIfAbsent(s, k -> k) returns the first instance, and after the import the map is garbage. If the duplicates are spread over the application, I try -XX:+UseStringDeduplication, which shares the byte arrays without code changes. Fields with a fixed set of values should be enums anyway.'],
  ['t', 'Why are shared objects dangerous as locks?', 'A lock should be known only to the code it protects. If I synchronise on a string literal or on Integer.valueOf(1), any other class in the same JVM, even in a library, may lock the same object, because the JVM shares it. The two pieces of code then block each other without reason, and with two such locks a deadlock can arise that nobody can explain from the source.\nIn addition the behaviour depends on the value: Integer 5 is shared, Integer 500 is not, so mutual exclusion works by accident or not at all. javac warns about synchronising on value-based classes since Java 16. The right choice is a private final Object lock or a ReentrantLock.'],
  ['t', 'How do Flyweight and dependency injection singletons relate?', 'A singleton bean is one object that serves all requests at the same time. This works on the same condition as a flyweight: it contains only intrinsic state, such as its configuration and collaborators, and everything about the current request, the user, the order, the locale, comes as parameters. If someone stores the current user in a field, requests overwrite each other’s data.\nThe purpose is different. Flyweight saves memory through one object for each distinct value, of which there may be many; the singleton scope avoids creating services repeatedly. But the design question is the same: which part of the state belongs to the object, and which to the call?'],
  ['t', 'How would you store a hundred million small points in memory?', 'As objects, each point with two ints takes 24 bytes with a normal header, 16 with compact headers, plus 4 bytes for the reference in the list, together more than two gigabytes, and the garbage collector has to follow a hundred million references. Flyweight does not help, because almost all of the state is extrinsic.\nI would dissolve the objects: two int arrays, or one long array that packs both coordinates, 800 MB without headers, and with good locality for the CPU cache. If there is a category for each point, a byte array with an index into a table of flyweights is added. The API can offer a small view, for example forEach((x, y) -> …), so callers do not depend on the layout.'],
  ['c', 'Glyph factory', 'Write `final class Glyph` with `static Glyph of(char c, String font, int size)`: equal values (font compared case-insensitively) give the **same** object. `static int count()` returns the number of existing glyphs, `String draw(int x, int y)` gives `c@x,y font/size` with the font in lower case. The constructor is private.', `final class Glyph {
    static Glyph of(char c, String font, int size) { return new Glyph(); }
    static int count() { return 0; }
    String draw(int x, int y) { return ""; }
}`, `int before = Glyph.count();
Glyph a = Glyph.of('a', "Mono", 10);
check(a == Glyph.of('a', "MONO", 10), "same object");
check(a != Glyph.of('b', "mono", 10), "other character");
check(a != Glyph.of('a', "mono", 11), "other size");
checkEq(before + 3, Glyph.count(), "three glyphs");
checkEq("a@3,4 mono/10", a.draw(3, 4), "draw");
checkEq("a@0,9 mono/10", a.draw(0, 9), "extrinsic state is not stored");
check(java.lang.reflect.Modifier.isPrivate(Glyph.class.getDeclaredConstructors()[0].getModifiers()), "private constructor");`, `import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

final class Glyph {
    private record Key(char c, String font, int size) {}
    private static final Map<Key, Glyph> POOL = new ConcurrentHashMap<>();

    private final Key key;
    private Glyph(Key key) { this.key = key; }

    static Glyph of(char c, String font, int size) {
        return POOL.computeIfAbsent(new Key(c, font.toLowerCase(Locale.ROOT), size), Glyph::new);
    }
    static int count() { return POOL.size(); }

    String draw(int x, int y) { return key.c() + "@" + x + "," + y + " " + key.font() + "/" + key.size(); }
}`],
  ['c', 'Deduplicate a list', 'In `class Dedup` write `static <T> List<T> share(List<T> in)`: a new list with equal contents in which equal elements are the same object (the first occurrence). `null` elements stay `null`. Also write `static int objects(List<?> l)`, the number of different non-null **objects** (by identity) in a list.', `import java.util.*;

class Dedup {
    static <T> List<T> share(List<T> in) { return in; }
    static int objects(List<?> l) { return new HashSet<>(l).size(); }
}`, `List<String> in = new ArrayList<>();
for (int i = 0; i < 9; i++) in.add(new String(i % 3 == 0 ? "a" : "b"));
in.add(null);
checkEq(9, Dedup.objects(in), "identity count before");
List<String> out = Dedup.share(in);
checkEq(in, out, "equal content");
checkEq(2, Dedup.objects(out), "two objects left");
check(out.get(0) == in.get(0) && out.get(3) == in.get(0), "first occurrence is used");
check(out != in, "new list");
checkEq(9, Dedup.objects(in), "input unchanged");`, `import java.util.*;

class Dedup {
    static <T> List<T> share(List<T> in) {
        Map<T, T> pool = new HashMap<>();
        List<T> out = new ArrayList<>(in.size());
        for (T t : in) out.add(t == null ? null : pool.computeIfAbsent(t, k -> k));
        return out;
    }

    static int objects(List<?> l) {
        Set<Object> seen = Collections.newSetFromMap(new IdentityHashMap<>());
        for (Object o : l) if (o != null) seen.add(o);
        return seen.size();
    }
}`],
  ['c', 'Compact board', 'Write `class Board` for an 8 × 8 board that stores the pieces in one `byte[64]` and not in objects: `void put(int row, int col, Piece p)` (`null` clears), `Piece get(int row, int col)`, `int count(Piece p)`. `Piece` is the given enum. Coordinates outside 0–7 throw `IndexOutOfBoundsException`, also for `(0, 8)`, which would otherwise hit the next row.', `enum Piece { KING, QUEEN, ROOK, PAWN }

class Board {
    void put(int row, int col, Piece p) {}
    Piece get(int row, int col) { return null; }
    int count(Piece p) { return 0; }
}`, `Board b = new Board();
check(b.get(0, 0) == null, "empty at the start");
b.put(0, 0, Piece.KING);
b.put(7, 7, Piece.PAWN);
b.put(1, 0, Piece.PAWN);
check(b.get(0, 0) == Piece.KING && b.get(7, 7) == Piece.PAWN, "stored");
checkEq(2, b.count(Piece.PAWN), "count");
b.put(7, 7, null);
check(b.get(7, 7) == null && b.count(Piece.PAWN) == 1, "cleared");
int bad = 0;
int[][] outside = {{0, 8}, {8, 0}, {-1, 0}, {3, -1}};
for (int[] p : outside) try { b.get(p[0], p[1]); } catch (IndexOutOfBoundsException e) { bad++; }
checkEq(4, bad, "bounds");
for (var f : Board.class.getDeclaredFields()) check(f.getType() != Piece[].class && f.getType() != Piece[][].class, "no object array of pieces");`, `import java.util.*;

enum Piece { KING, QUEEN, ROOK, PAWN }

class Board {
    private final byte[] cells = new byte[64];            // 0 = empty, otherwise ordinal + 1

    void put(int row, int col, Piece p) { cells[index(row, col)] = (byte) (p == null ? 0 : p.ordinal() + 1); }

    Piece get(int row, int col) {
        byte b = cells[index(row, col)];
        return b == 0 ? null : Piece.values()[b - 1];
    }

    int count(Piece p) {
        int n = 0;
        for (byte b : cells) if (b == p.ordinal() + 1) n++;
        return n;
    }

    private static int index(int row, int col) {
        return Objects.checkIndex(row, 8) * 8 + Objects.checkIndex(col, 8);
    }
}`],
],
'dp-proxy': [
  ['m', 'What is the intent of Proxy?', ['Provide a stand-in that controls access to another object', 'Simplify a subsystem', 'Translate an interface', 'Compose trees'], 0, 'The client uses it like the real object.'],
  ['m', 'What does a virtual proxy do?', ['Checks permissions', 'Sends calls over the network', 'Counts references', 'Creates the expensive object only when it is needed'], 3, 'Lazy creation, as in Hibernate references.'],
  ['m', 'What is `@PreAuthorize` an example of?', ['Virtual proxy', 'Remote proxy', 'Flyweight', 'Protection proxy'], 3, 'It decides who may call the method.'],
  ['m', 'What is a Spring interface client with `@GetExchange` an example of?', ['Remote proxy', 'Protection proxy', 'Prototype', 'Composite'], 0, 'The method call becomes an HTTP request.'],
  ['m', 'What can `java.lang.reflect.Proxy` generate?', ['A subclass of any class', 'An enum', 'A class implementing given interfaces', 'A record'], 2, 'It cannot proxy classes.'],
  ['m', 'Which method receives all calls of a dynamic proxy?', ['`run`', '`apply`', '`handle`', '`invoke(Object proxy, Method method, Object[] args)`'], 3, 'From the interface InvocationHandler.'],
  ['m', 'What is `args` for a method without parameters?', ['`null`', 'An empty array', 'An array with null', 'The proxy'], 0, 'Check before calling Arrays.asList(args) or args.length.'],
  ['m', 'What happens on `System.out.println(proxy)` inside the handler?', ['It prints the class name', 'Nothing', 'toString is sent to the handler again: endless recursion', 'NullPointerException'], 2, 'toString, equals and hashCode are dispatched to the handler.'],
  ['m', 'How does an exception of the target arrive in the handler after `method.invoke`?', ['As it was thrown', 'As RuntimeException', 'It is lost', 'Wrapped in InvocationTargetException'], 3, 'Throw getCause() to the caller.'],
  ['m', 'The handler throws a checked exception which the method does not declare. What does the caller see?', ['UndeclaredThrowableException', 'The checked exception', 'Nothing', 'ClassCastException'], 0, 'The generated class wraps it in this unchecked exception.'],
  ['m', 'How does CGLIB create a proxy?', ['By changing the source', 'By implementing an interface', 'By generating a subclass at run time', 'Through JNI'], 2, 'The overridden methods call the interceptor.'],
  ['m', 'Which methods are NOT intercepted by a class-based proxy?', ['public', 'Methods with parameters', 'Methods returning void', 'final and private ones'], 3, 'They cannot be overridden.'],
  ['m', 'What does Spring Boot use for AOP by default?', ['CGLIB subclasses (`proxy-target-class=true`)', 'JDK proxies only', 'AspectJ weaving', 'No proxies'], 0, 'So beans can be injected by their class.'],
  ['m', 'A method calls `this.save()`, and `save` has `REQUIRES_NEW`. What happens?', ['A new transaction starts', 'An exception', 'No new transaction, since the proxy is bypassed', 'A deadlock'], 2, 'Move save to another bean.'],
  ['m', 'What is the cleanest solution to the self-call problem?', ['Make the method static', 'Make it private', 'Call it twice', 'Move the method to a second bean and inject it'], 3, 'The call then passes through that bean’s proxy.'],
  ['m', 'A lazy Hibernate proxy is used after the session has been closed. What happens on `getName()`?', ['It returns null', 'LazyInitializationException', 'A new session is opened', 'StackOverflowError'], 1, 'The proxy cannot load any more.'],
  ['m', 'Why is `getClass()` a problem in the `equals` of an entity?', ['It is slow', 'The proxy is a subclass, so the classes differ', 'It returns null', 'It loads the entity'], 1, 'Use instanceof and getters.'],
  ['m', 'What moves to a later time with a lazy proxy, besides cost?', ['Security', 'Errors from creation', 'Garbage collection', 'Compilation'], 1, 'The constructor’s failure now appears at the first use.'],
  ['m', 'How do Proxy and Decorator differ?', ['A proxy controls access and often finds or creates the object itself, a decorator adds behaviour to a given one', 'A decorator has another interface', 'A proxy always uses reflection', 'They have different class diagrams'], 0, 'The intent decides.'],
  ['m', 'What does a remote proxy not hide?', ['The protocol', 'Latency and partial failure', 'Serialization', 'The URL'], 1, 'A loop with a hundred calls is a hundred round trips.'],
  ['o', `interface Img { String draw(); }
class Real implements Img {
    Real() { System.out.print("load "); }
    public String draw() { return "draw "; }
}
class Lazy implements Img {
    private Img r;
    public String draw() { if (r == null) r = new Real(); return r.draw(); }
}
public class Main {
    public static void main(String[] args) {
        Img i = new Lazy();
        System.out.print("start ");
        System.out.print(i.draw());
        System.out.println(i.draw().trim());
    }
}`, ['load start draw draw', 'start load draw draw', 'start load draw load draw', 'start draw draw'], 1, 'Loading happens at the first draw and only once.'],
  ['o', `import java.lang.reflect.*;

interface Calc { int add(int a, int b); }
public class Main {
    public static void main(String[] args) {
        Calc real = (a, b) -> a + b;
        Calc p = (Calc) Proxy.newProxyInstance(Calc.class.getClassLoader(), new Class<?>[] {Calc.class},
            (proxy, m, a) -> (Integer) m.invoke(real, a) * 10);
        System.out.println(p.add(2, 3) + " " + Proxy.isProxyClass(p.getClass()) + " " + Proxy.isProxyClass(real.getClass()));
    }
}`, ['50 true false', '5 true false', '50 true true', '23 true false'], 0, 'The handler changes the result; the lambda is not a dynamic proxy.'],
  ['o', `import java.lang.reflect.*;
import java.util.*;

interface Svc { String name(); int size(); }
public class Main {
    public static void main(String[] args) {
        List<String> log = new ArrayList<>();
        Svc s = (Svc) Proxy.newProxyInstance(Svc.class.getClassLoader(), new Class<?>[] {Svc.class},
            (p, m, a) -> {
                log.add(m.getName() + ":" + (a == null));
                return m.getReturnType() == int.class ? 0 : "x";
            });
        s.name(); s.size(); s.toString();
        System.out.println(log);
    }
}`, ['[name:false, size:false, toString:false]', '[name:true, size:true]', '[name:true, size:true, toString:true]', '[name:true]'], 2, 'args is null for methods without parameters, and toString goes to the handler as well.'],
  ['o', `import java.lang.reflect.*;

interface Svc { int size(); }
public class Main {
    public static void main(String[] args) {
        Svc s = (Svc) Proxy.newProxyInstance(Svc.class.getClassLoader(), new Class<?>[] {Svc.class}, (p, m, a) -> null);
        try {
            System.out.println(s.size());
        } catch (NullPointerException e) {
            System.out.println("NPE");
        }
    }
}`, ['0', 'null', 'ClassCastException', 'NPE'], 3, 'The generated method must unbox null to int.'],
  ['o', `class Svc {
    String outer() { return "o" + inner(); }
    String inner() { return "i"; }
}
class Proxy extends Svc {
    private final Svc t = new Svc();
    String outer() { return "<" + t.outer() + ">"; }
    String inner() { return "<" + t.inner() + ">"; }
}
public class Main {
    public static void main(String[] args) {
        Svc s = new Proxy();
        System.out.println(s.outer() + " " + s.inner());
    }
}`, ['<o<i>> <i>', '<oi> <i>', '<oi> i', 'oi i'], 1, 'As in Spring: the target’s self-call to inner() does not go through the proxy.'],
  ['o', `class Svc {
    protected String name = "real";
    final String fin() { return name; }
    String open() { return name; }
}
class Sub extends Svc {
    private final Svc target = new Svc();
    Sub() { name = null; }
    @Override String open() { return target.open(); }
}
public class Main {
    public static void main(String[] args) {
        Svc s = new Sub();
        System.out.println(s.open() + " " + s.fin());
    }
}`, ['real real', 'null null', 'real null', 'null real'], 2, 'The final method cannot be overridden, runs on the proxy object and sees its empty field.'],
  ['o', `import java.lang.reflect.*;

interface Job { void run() throws java.io.IOException; }
public class Main {
    static String call(Job j) {
        try { j.run(); return "ok"; }
        catch (Exception e) { return e.getClass().getSimpleName(); }
    }
    static Job proxy(Exception ex) {
        return (Job) Proxy.newProxyInstance(Job.class.getClassLoader(), new Class<?>[] {Job.class}, (p, m, a) -> { throw ex; });
    }
    public static void main(String[] args) {
        System.out.println(call(proxy(new java.io.IOException())) + " " + call(proxy(new java.sql.SQLException())));
    }
}`, ['IOException SQLException', 'IOException UndeclaredThrowableException', 'UndeclaredThrowableException UndeclaredThrowableException', 'InvocationTargetException SQLException'], 1, 'IOException is declared by the method, SQLException is not.'],
  ['o', `import java.lang.reflect.*;

class Real implements Comparable<Real> {
    public int compareTo(Real o) { return 0; }
}
public class Main {
    public static void main(String[] args) {
        Object p = Proxy.newProxyInstance(Main.class.getClassLoader(), new Class<?>[] {Comparable.class}, (x, m, a) -> 7);
        System.out.println((p instanceof Comparable) + " " + (p instanceof Real));
    }
}`, ['true true', 'false false', 'false true', 'true false'], 3, 'The proxy implements the interface but is not the target’s class; a cast to Real would fail.'],
  ['o', `class Customer {
    Long id;
    Customer(Long id) { this.id = id; }
    Long getId() { return id; }
    boolean strict(Object o) { return o != null && o.getClass() == getClass() && ((Customer) o).getId().equals(getId()); }
    boolean lenient(Object o) { return o instanceof Customer c && c.getId().equals(getId()); }
}
class CustomerProxy extends Customer { CustomerProxy(Long id) { super(id); } }
public class Main {
    public static void main(String[] args) {
        Customer c = new Customer(7L), p = new CustomerProxy(7L);
        System.out.println(c.strict(p) + " " + c.lenient(p));
    }
}`, ['false true', 'true true', 'false false', 'true false'], 0, 'getClass() differs for the subclass, instanceof accepts it.'],
  ['o', `import java.util.*;

interface Repo { String find(int id); }
class Cached implements Repo {
    private final Repo real;
    private final Map<Integer, String> m = new HashMap<>();
    Cached(Repo r) { real = r; }
    public String find(int id) { return m.computeIfAbsent(id, real::find); }
}
public class Main {
    public static void main(String[] args) {
        int[] n = {0};
        Repo r = new Cached(id -> { n[0]++; return id > 0 ? "x" + id : null; });
        r.find(1); r.find(1); r.find(-1); r.find(-1);
        System.out.println(n[0]);
    }
}`, ['2', '4', '3', '1'], 2, 'computeIfAbsent does not store null, so the missing id is asked for again.'],
  ['o', `import java.lang.reflect.*;

interface G { String hi(String n); default String both() { return hi("a") + hi("b"); } }
public class Main {
    public static void main(String[] args) {
        G g = (G) Proxy.newProxyInstance(G.class.getClassLoader(), new Class<?>[] {G.class}, (p, m, a) ->
            m.isDefault() ? InvocationHandler.invokeDefault(p, m, a) : "<" + a[0] + ">");
        System.out.println(g.both());
    }
}`, ['ab', '<a><b>', '<both>', 'NullPointerException'], 1, 'invokeDefault runs the default method on the proxy, so its calls come back to the handler.'],
  ['o', `@Deprecated(since = "9")
class Old {}
public class Main {
    public static void main(String[] args) {
        Deprecated d = Old.class.getAnnotation(Deprecated.class);
        System.out.println(d.since() + " " + java.lang.reflect.Proxy.isProxyClass(d.getClass()));
    }
}`, ['9 false', 'null true', '9 true', 'since true'], 2, 'Annotation objects are dynamic proxies made by the JDK.'],
  ['t', 'Explain Proxy and its kinds, with one example each.', 'A proxy has the same interface as the real object and stands in its place in order to control access. The client does not notice the difference. A virtual proxy delays creation: Hibernate gives me a reference to a customer and loads the row at the first access. A protection proxy checks permissions before it forwards, such as Spring Security’s @PreAuthorize.\nA remote proxy represents an object in another process: an interface client with @GetExchange turns the method call into an HTTP request. A smart or caching proxy does additional bookkeeping around the call, such as @Cacheable or @Transactional. The structure is the same everywhere, only the reason for the control differs.'],
  ['t', 'How does `@Transactional` work technically?', 'At start-up Spring finds beans with the annotation and replaces them in the context by a proxy. In Spring Boot this is normally a subclass generated by CGLIB; without Boot, a JDK proxy is used if there is an interface. Other beans receive the proxy by injection. On a call, the proxy asks the transaction manager for a transaction according to the attributes, calls the method on the real object, and commits. If a RuntimeException or Error comes out, it rolls back; with checked exceptions it commits by default.\nThe limits follow from this: calls through this bypass the proxy, private and final methods cannot be overridden, and an object created with new has no proxy at all.'],
  ['t', 'Why do self-calls escape Spring’s annotations, and what do you do?', 'The proxy is a separate object in front of the real one. A call from outside goes to the proxy, which does its work and then calls the real object. Within that object, this refers to the real object. A call this.save() is therefore an ordinary Java call and no interceptor sees it, so a new transaction, the cache or the asynchronous execution does not happen, without any error message.\nMy first solution is to move the method to another bean, which usually makes the design clearer too. If this is not sensible, I use TransactionTemplate explicitly. Injecting the bean into itself or AopContext.currentProxy() works, but ties the code to the technique. AspectJ weaving avoids the problem, with more effort in the build.'],
  ['t', 'Compare JDK dynamic proxies with CGLIB or Byte Buddy.', 'java.lang.reflect.Proxy belongs to the JDK and generates a class that implements the given interfaces and passes each call to an InvocationHandler. It cannot represent classes, and a cast of the proxy to the target’s class fails. CGLIB and Byte Buddy generate a subclass of the target’s class and override its methods. They need no interface, but the class must not be final, and final, private and static methods are not intercepted.\nSpring supports both and Boot prefers the subclass, so that injection by class works. Hibernate and Mockito use Byte Buddy. Mockito’s inline mock maker goes further and changes the bytecode of the class itself, and so it can also mock final classes.'],
  ['t', 'Write down how a dynamic logging proxy works and which details matter.', 'I call Proxy.newProxyInstance with the interface’s class loader, an array with the interface and an InvocationHandler as a lambda (proxy, method, args). In it I log method.getName() and the arguments, call method.invoke(target, args) and return the result. A generic method static <T> T logged(Class<T> type, T target) makes it usable for every interface.\nDetails: args is null for methods without parameters. InvocationTargetException must be caught and its cause thrown, otherwise callers get UndeclaredThrowableException. toString, equals and hashCode also arrive in the handler. I must not use the proxy parameter in string concatenation, because that calls the handler again without end. For default methods without a target there is InvocationHandler.invokeDefault since Java 16.'],
  ['t', 'What is a `LazyInitializationException`, and how does it relate to the pattern?', 'For lazy associations Hibernate returns a proxy, a generated subclass which contains only the id and a link to the session. The first access to another property loads the data. If the session is closed by then, for example because the entity is converted to JSON after the end of the transaction, the proxy cannot load and throws LazyInitializationException.\nIt is a consequence of the virtual proxy: cost and errors are moved to the time of first use. The solution is to load what is needed inside the transaction, with a fetch join, an entity graph or a DTO projection. Open Session in View only hides the problem and leads to queries during rendering, often N+1 of them.'],
  ['t', 'How do you write `equals` for a JPA entity so that it works with proxies?', 'The other object may be a proxy, thus a subclass. A comparison getClass() == o.getClass() gives false although both mean the same row. So I use instanceof with a pattern variable. Then I compare through getters and not through fields, since other.id reads the field of the proxy object, which may be empty, while other.getId() is answered by the proxy.\nI compare the primary key and treat objects without one as different, unless they are the same instance; or I use a business key, if there is a real one. hashCode must not change when the id is assigned, so many use a constant value for each class. The entity class and its getters must not be final.'],
  ['t', 'Which problems does a remote proxy bring?', 'It makes a network call look like a local method call. The latency is a thousand to a million times higher, so a loop with single calls that would be harmless locally takes seconds. The call can fail in ways that do not exist locally: timeout, unreachable, or the request was executed but the answer was lost. Arguments and results are serialised, so changes to an argument on the other side are not visible here.\nI therefore design such interfaces coarsely, with one call per use case, set timeouts, make operations idempotent so that repeating is safe, and make clear in the name or package that a remote service is behind it. RMI and early distributed objects failed partly because they hid exactly these differences.'],
  ['t', 'How do you decide between a hand-written proxy, a dynamic proxy and AOP?', 'If the concern applies to one interface, I write the class. It is explicit, can be debugged, and the compiler helps when the interface changes. If the same concern applies equally to all methods of many interfaces, for example timing or retries, I write one InvocationHandler and create the proxies with a small factory method.\nIn a Spring application AOP takes over this work: an annotation and an aspect, and the container creates the proxies, also for classes without an interface. There I also get standard concerns such as transactions, caching and security ready-made. The more transparent the solution, the more important are tests showing that the proxy is really active, because an ignored annotation gives no error.'],
  ['t', 'How do you make a virtual proxy thread-safe, and what else must you consider?', 'Two threads can find the field empty at the same time and create the object twice. The simplest solution is a synchronized method that creates and returns the object. If access is very frequent, double-checked locking with a volatile field avoids the lock after creation. If creation may happen twice without harm, an AtomicReference with compareAndSet is enough.\nThen the errors: if creation fails, the field remains empty, and the next call tries again; that must be wanted. The caller now gets the exception at an unexpected point. Properties that do not need the real object, such as the file name, should be answered by the proxy. And I check whether laziness gains anything at all, if practically all objects are used anyway.'],
  ['c', 'Read-only proxy', 'Write in `class Guard` the method `static <T> T readOnly(Class<T> type, T target)`: a dynamic proxy that forwards methods whose name starts with `get`, `is`, `size`, `contains` or `find` and the methods of `Object`, and throws `UnsupportedOperationException` with the method’s name for all others. Exceptions of the target must arrive unchanged at the caller.', `class Guard {
    static <T> T readOnly(Class<T> type, T target) { return target; }
}`, `List<String> real = new ArrayList<>(List.of("a", "b"));
@SuppressWarnings("unchecked") List<String> ro = Guard.readOnly(List.class, real);
checkEq("b", ro.get(1), "get");
check(ro.size() == 2 && ro.contains("a") && !ro.isEmpty(), "reading methods");
checkEq("[a, b]", ro.toString(), "toString");
String msg = "";
try { ro.add("c"); } catch (UnsupportedOperationException e) { msg = e.getMessage(); }
checkEq("add", msg, "refused");
checkEq(2, real.size(), "nothing changed");
real.add("c");
checkEq(3, ro.size(), "a view");
boolean ioobe = false;
try { ro.get(99); } catch (IndexOutOfBoundsException e) { ioobe = true; }
check(ioobe, "original exception");`, `import java.lang.reflect.*;
import java.util.stream.Stream;

class Guard {
    static <T> T readOnly(Class<T> type, T target) {
        InvocationHandler h = (proxy, m, args) -> {
            boolean ok = m.getDeclaringClass() == Object.class
                || Stream.of("get", "is", "size", "contains", "find").anyMatch(m.getName()::startsWith)
                || m.getName().equals("toString") || m.getName().equals("equals") || m.getName().equals("hashCode");
            if (!ok) throw new UnsupportedOperationException(m.getName());
            try {
                return m.invoke(target, args);
            } catch (InvocationTargetException e) {
                throw e.getCause();
            }
        };
        return type.cast(Proxy.newProxyInstance(Guard.class.getClassLoader(), new Class<?>[] {type}, h));
    }
}`],
  ['c', 'Lazy proxy for any interface', 'Write in `class Lazies` the method `static <T> T lazy(Class<T> type, java.util.function.Supplier<T> maker)`. The returned object calls `maker` at the first method call and only once, even with several threads. If `maker` throws, the exception reaches the caller and the next call tries again. Exceptions of the real object arrive unchanged.', `import java.util.function.Supplier;

class Lazies {
    static <T> T lazy(Class<T> type, Supplier<T> maker) { return maker.get(); }
}`, `int[] made = {0};
Supplier<CharSequence> maker = () -> { made[0]++; if (made[0] == 1) throw new IllegalStateException("not ready"); return "hello"; };
CharSequence s = Lazies.lazy(CharSequence.class, maker);
checkEq(0, made[0], "nothing created yet");
boolean failed = false;
try { s.length(); } catch (IllegalStateException e) { failed = true; }
check(failed, "maker's exception reaches the caller");
checkEq(5, s.length(), "second attempt works");
checkEq('e', s.charAt(1), "forwarded");
checkEq("hello", s.toString(), "toString too");
checkEq(2, made[0], "created once after the failure");
boolean ioobe = false;
try { s.charAt(50); } catch (IndexOutOfBoundsException e) { ioobe = true; }
check(ioobe, "exception unwrapped");`, `import java.lang.reflect.*;
import java.util.function.Supplier;

class Lazies {
    static <T> T lazy(Class<T> type, Supplier<T> maker) {
        InvocationHandler h = new InvocationHandler() {
            private T real;
            private synchronized T real() {
                if (real == null) real = maker.get();
                return real;
            }
            @Override public Object invoke(Object proxy, Method m, Object[] args) throws Throwable {
                T target = real();
                try {
                    return m.invoke(target, args);
                } catch (InvocationTargetException e) {
                    throw e.getCause();
                }
            }
        };
        return type.cast(Proxy.newProxyInstance(Lazies.class.getClassLoader(), new Class<?>[] {type}, h));
    }
}`],
  ['c', 'Rate-limiting proxy', 'Write `class LimitedApi implements Api` as a protection proxy: at most `max` calls in each window of `windowMs` milliseconds (fixed windows, the first one starts with the first call); beyond that `call` throws `IllegalStateException("limit")` without touching the real API. The time comes from the `LongSupplier clock`. `int refused()` counts the refused calls.', `import java.util.function.LongSupplier;

interface Api { String call(String q); }
class LimitedApi implements Api {
    LimitedApi(Api real, int max, long windowMs, LongSupplier clock) {}
    public String call(String q) { return null; }
    int refused() { return 0; }
}`, `long[] now = {1000};
int[] real = {0};
LimitedApi api = new LimitedApi(q -> { real[0]++; return "r" + q; }, 2, 100, () -> now[0]);
checkEq("ra", api.call("a"), "forwarded");
now[0] = 1050;
api.call("b");
String msg = "";
try { api.call("c"); } catch (IllegalStateException e) { msg = e.getMessage(); }
checkEq("limit", msg, "third call refused");
checkEq(2, real[0], "real API not touched");
now[0] = 1099;
try { api.call("d"); } catch (IllegalStateException e) { }
checkEq(2, api.refused(), "counted");
now[0] = 1100;
checkEq("re", api.call("e"), "new window");
api.call("f");
boolean again = false;
try { api.call("g"); } catch (IllegalStateException e) { again = true; }
check(again, "limit applies in the new window");`, `import java.util.function.LongSupplier;

interface Api { String call(String q); }

class LimitedApi implements Api {
    private final Api real;
    private final int max;
    private final long windowMs;
    private final LongSupplier clock;
    private boolean started;
    private long windowStart;
    private int used, refused;

    LimitedApi(Api real, int max, long windowMs, LongSupplier clock) {
        this.real = real; this.max = max; this.windowMs = windowMs; this.clock = clock;
    }

    public String call(String q) {
        synchronized (this) {
            long now = clock.getAsLong();
            if (!started || now - windowStart >= windowMs) {
                started = true;
                windowStart = now;
                used = 0;
            }
            if (used == max) {
                refused++;
                throw new IllegalStateException("limit");
            }
            used++;
        }
        return real.call(q);                      // outside the lock
    }

    synchronized int refused() { return refused; }
}`],
],
};
