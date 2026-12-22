export default {
'dp-singleton': [
  ['m', 'What are the two promises of the Singleton pattern?', ['One instance and a global access point', 'Immutability and thread safety', 'Lazy creation and low memory use', 'One method and one field'], 0, 'Intent of the pattern: a class has only one instance, and there is one global way to reach it.'],
  ['m', 'Why must the constructor be declared explicitly as `private`?', ['Without a declared constructor javac adds an accessible default one', 'Private constructors run faster', 'The JVM requires it for static fields', 'Otherwise the class cannot be final'], 0, 'The implicit default constructor has the access of the class, so anyone could call new.'],
  ['m', 'Why is `private static final Config INSTANCE = new Config();` thread-safe?', ['Class initialisation runs exactly once, under a JVM lock', 'final fields are always synchronized', 'The constructor is private', 'Static fields live on the stack'], 0, 'JLS 12.4.2 describes the per-class initialisation lock.'],
  ['m', 'When is an eager static instance actually created?', ['When the JVM starts', 'When the jar is opened', 'When the garbage collector first runs', 'When the class is initialised by its first active use'], 3, 'Class initialisation is itself lazy: first static call, static field access or new.'],
  ['m', 'What does the static-block form add over the eager field?', ['The ability to handle checked exceptions', 'Laziness', 'Protection against reflection', 'Better performance'], 0, 'A field initialiser is one expression and cannot contain try/catch.'],
  ['m', 'A singleton’s static initialiser threw on the first call. What does the second call get?', ['A new attempt to create the instance', 'null', 'ExceptionInInitializerError again', 'NoClassDefFoundError: Could not initialize class …'], 3, 'The class is marked erroneous; the original cause is only in the first error.'],
  ['m', 'What kind of bug is the unsynchronized `if (instance == null) instance = new X();`?', ['A deadlock', 'A memory leak', 'A stack overflow', 'A check-then-act race'], 3, 'Two threads can both pass the check before either assigns.'],
  ['m', 'What is the drawback of `static synchronized getInstance()`?', ['It takes the lock on every call, although only the first needs it', 'It can create two instances', 'It locks every instance of the class', 'It is not lazy'], 0, 'It is correct and lazy, but contended callers queue for ever.'],
  ['m', 'Which object does a `static synchronized` method of `Config` lock?', ['`this`', 'The instance field', '`Config.class`', 'A hidden lock per thread'], 2, 'Static synchronized methods use the Class object as monitor.'],
  ['m', 'Why does double-checked locking check again inside the lock?', ['To warm up the JIT', 'Because volatile reads can fail', 'To release the lock early', 'Another thread may have created the instance while this one waited'], 3, 'Without the inner check the waiting thread would create a second instance.'],
  ['m', 'What can go wrong in double-checked locking without `volatile`?', ['A caller may get a reference to an incompletely constructed object', 'A deadlock between the two checks', 'The code does not compile', 'The lock is never released'], 0, 'Publication of the reference may be reordered before the constructor’s writes.'],
  ['m', 'What triggers creation in the Bill Pugh holder idiom?', ['Loading the outer class', 'The JVM start', 'A call to any static method of the outer class', 'The first access to `Holder.INSTANCE`'], 3, 'The nested class is initialised separately from the outer one.'],
  ['m', 'What happens when reflection calls the constructor of an enum?', ['A second constant is created', 'InstantiationError at class loading', 'IllegalArgumentException: Cannot reflectively create enum objects', 'null is returned'], 2, 'Constructor.newInstance checks for enums explicitly.'],
  ['m', 'How does Java serialise an enum constant?', ['All fields are written', 'Only the name, resolved with valueOf when reading', 'The ordinal only', 'Enums cannot be serialised'], 1, 'That is why identity survives a round trip and fields are not written.'],
  ['m', 'Which method keeps a `Serializable` singleton single?', ['`writeObject`', '`readResolve`', '`finalize`', '`hashCode`'], 1, 'Its return value replaces the freshly deserialised object.'],
  ['m', 'Does default deserialisation run the private constructor of a `Serializable` class?', ['Yes, always', 'Yes, but only if it has no parameters', 'No, the object is allocated without calling it', 'Only when the constructor is public'], 2, 'Only the first non-serializable superclass’s no-arg constructor runs, so a guard in your constructor does not help.'],
  ['m', 'How many instances exist if two web applications in one Tomcat each bundle the singleton’s jar?', ['One per JVM', 'Two, one per class loader', 'None until a request arrives', 'One per thread'], 1, 'A class is identified by its name plus its defining loader.'],
  ['m', 'What does Spring’s default `singleton` scope mean?', ['One instance per JVM', 'One instance per class loader', 'One instance per bean definition per container', 'One instance per request'], 2, 'Two @Bean methods of the same type produce two objects.'],
  ['m', 'Why does the singleton pattern make unit testing harder?', ['Private constructors cannot be compiled in tests', 'Callers fetch it themselves, so a fake cannot be passed in, and state leaks between tests', 'JUnit forbids static fields', 'Singletons are always slow'], 1, 'The dependency is hidden and global. Injection makes it visible.'],
  ['m', 'You need a lazily created **instance** field shared by threads. Which idiom fits?', ['Holder idiom', 'Double-checked locking with volatile', 'Enum singleton', 'Static block'], 1, 'The holder idiom relies on static state and cannot serve one value per object.'],
  ['o', `class Conf {
    private static final Conf INSTANCE = new Conf();
    private Conf() { System.out.print("new "); }
    static Conf get() { return INSTANCE; }
}
public class Main {
    public static void main(String[] args) {
        System.out.print("start ");
        System.out.print(Conf.get() == Conf.get());
    }
}`, ['new start true', 'start new true', 'start new new true', 'start new false'], 1, 'The class is initialised at the first call of get(), after “start”, and only once.'],
  ['o', `class Conf {
    private Conf() { System.out.print("new "); }
    private static class Holder { static final Conf INSTANCE = new Conf(); }
    static String name() { return "conf "; }
    static Conf get() { return Holder.INSTANCE; }
}
public class Main {
    public static void main(String[] args) {
        System.out.print(Conf.name());
        System.out.print("| ");
        Conf.get();
        Conf.get();
        System.out.print("end");
    }
}`, ['new conf | end', 'conf | new new end', 'conf | new end', 'conf | end'], 2, 'name() initialises Conf but not Holder. The holder is initialised by the first get().'],
  ['o', `class Eager {
    static final Eager INSTANCE = new Eager();
    static int count = 5;
    Eager() { count++; }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(Eager.INSTANCE.count);
    }
}`, ['6', '1', '0', '5'], 3, 'Static initialisers run in text order: the constructor makes count 1, then count = 5 overwrites it.'],
  ['o', `class Eager {
    static int count = 5;
    static final Eager INSTANCE = new Eager();
    Eager() { count++; }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(Eager.count);
    }
}`, ['6', '5', '1', '0'], 0, 'Now count is 5 before the constructor runs and increments it.'],
  ['o', `enum Counter {
    INSTANCE;
    private int n;
    int next() { return ++n; }
}
public class Main {
    public static void main(String[] args) {
        Counter a = Counter.INSTANCE, b = Counter.valueOf("INSTANCE");
        a.next();
        b.next();
        System.out.println(a.next() + " " + (a == b));
    }
}`, ['1 true', '2 false', '3 true', '3 false'], 2, 'valueOf returns the same constant, so all three calls hit one counter.'],
  ['o', `class Lazy {
    private static Lazy instance;
    static int made;
    private Lazy() { made++; }
    static Lazy get() {
        if (instance == null) new Lazy();
        return instance;
    }
}
public class Main {
    public static void main(String[] args) {
        Lazy.get(); Lazy.get(); Lazy.get();
        System.out.println(Lazy.made + " " + Lazy.get());
    }
}`, ['1 null', '3 null', '4 null', '0 null'], 1, 'The assignment is missing, so every call creates and drops an object. The string is built left to right: made is read as 3 before the fourth get().'],
  ['o', `class Conf {
    static final Conf INSTANCE = new Conf();
    private Conf() { if (true) throw new IllegalStateException("bad file"); }
}
public class Main {
    static void use() {
        try {
            System.out.println(Conf.INSTANCE);
        } catch (Throwable t) {
            System.out.println(t.getClass().getSimpleName());
        }
    }
    public static void main(String[] args) { use(); use(); }
}`, ['IllegalStateException\nIllegalStateException', 'ExceptionInInitializerError\nExceptionInInitializerError', 'ExceptionInInitializerError\nNoClassDefFoundError', 'NoClassDefFoundError\nNoClassDefFoundError'], 2, 'The first failure wraps the cause; afterwards the class is in the erroneous state.'],
  ['o', `import java.lang.reflect.*;

class Conf {
    static final Conf INSTANCE = new Conf();
    private Conf() {}
}
public class Main {
    public static void main(String[] args) throws Exception {
        Constructor<Conf> c = Conf.class.getDeclaredConstructor();
        c.setAccessible(true);
        Conf other = c.newInstance();
        System.out.println(other == Conf.INSTANCE);
    }
}`, ['true', 'false', 'null', 'IllegalAccessException'], 1, 'setAccessible(true) opens the private constructor and creates a second object.'],
  ['o', `import java.io.*;

class Conf implements Serializable {
    static final Conf INSTANCE = new Conf();
    private Conf() { System.out.print("ctor "); }
}
public class Main {
    public static void main(String[] args) throws Exception {
        var b = new ByteArrayOutputStream();
        new ObjectOutputStream(b).writeObject(Conf.INSTANCE);
        Object o = new ObjectInputStream(new ByteArrayInputStream(b.toByteArray())).readObject();
        System.out.println(o == Conf.INSTANCE);
    }
}`, ['ctor ctor false', 'ctor true', 'ctor ctor true', 'ctor false'], 3, 'Deserialisation makes a second object without calling the constructor again.'],
  ['o', `import java.io.*;

class Conf implements Serializable {
    static final Conf INSTANCE = new Conf();
    private Conf() {}
    private Object readResolve() { System.out.print("resolve "); return INSTANCE; }
}
public class Main {
    public static void main(String[] args) throws Exception {
        var b = new ByteArrayOutputStream();
        new ObjectOutputStream(b).writeObject(Conf.INSTANCE);
        Object o = new ObjectInputStream(new ByteArrayInputStream(b.toByteArray())).readObject();
        System.out.println(o == Conf.INSTANCE);
    }
}`, ['resolve true', 'true', 'resolve false', 'false'], 0, 'readResolve replaces the deserialised copy with the one instance.'],
  ['o', `Runtime a = Runtime.getRuntime();
Runtime b = Runtime.getRuntime();
List<String> x = Collections.emptyList();
List<Integer> y = Collections.emptyList();
System.out.println((a == b) + " " + ((Object) x == (Object) y));`, ['true false', 'false true', 'true true', 'false false'], 2, 'Both are shared instances in the JDK; the empty list is one immutable object for all types.'],
  ['o', `import java.util.*;

class Registry {
    private static final Map<String, Object> ONE = new HashMap<>();
    static Object get(String name, java.util.function.Supplier<Object> s) {
        return ONE.computeIfAbsent(name, k -> s.get());
    }
}
public class Main {
    public static void main(String[] args) {
        Object a = Registry.get("a", Object::new);
        Object a2 = Registry.get("a", Object::new);
        Object b = Registry.get("b", Object::new);
        System.out.println((a == a2) + " " + (a == b));
    }
}`, ['true true', 'false false', 'false true', 'true false'], 3, 'One instance per name: this is how a container’s singleton scope works.'],
  ['t', 'Write a thread-safe, lazy singleton and explain why it is thread-safe.', 'I would use the initialization-on-demand holder: a private constructor, a private static nested class Holder with static final X INSTANCE = new X(), and getInstance() returning Holder.INSTANCE. Loading X does not initialise Holder, so nothing is created until the first call.\nThread safety comes from the JVM. Class initialisation takes a per-class lock and runs the static initialiser exactly once; other threads that need the class wait and then see the completed result. After that there is no lock at all, and the JIT can treat the static final reference as a constant. No volatile, no synchronized, nothing to get wrong.'],
  ['t', 'Explain double-checked locking line by line, including the role of `volatile`.', 'The method reads the volatile field into a local variable. If it is not null it returns it with no lock: that is the fast path for every call after the first. If it is null, it enters synchronized on the class and reads the field again, because another thread may have created the instance while this one waited. Only if it is still null does it construct and assign.\nvolatile is needed because construction and publication are separate steps. Without it, the reference may become visible before the constructor’s field writes, and a thread on the unlocked fast path would use a half-built object. The volatile write happens-before every later volatile read that sees it, so all constructor writes are visible too. This works since Java 5.'],
  ['t', 'How can a singleton be broken, and how do you defend against each attack?', 'Reflection: setAccessible(true) on the private constructor creates another instance. A guard in the constructor that throws when the instance already exists works for eager singletons, but for lazy ones only after the first creation. Serialization: reading the object back allocates a new one without calling the constructor; add readResolve() that returns the instance and make the fields transient. Cloning: only relevant if the class inherits Cloneable; override clone() to throw.\nTwo class loaders also give two instances; load the class in a common parent. A single-element enum covers reflection and serialization with no extra code, because the JVM refuses to create enum objects reflectively and serialises them by name.'],
  ['t', 'Why does Effective Java recommend an enum for singletons, and what are its limits?', 'The enum constant is created during class initialisation, so it is thread-safe. The JVM guarantees that no further instance can appear: Constructor.newInstance throws IllegalArgumentException for enums, serialization writes only the name, and clone() is final and throws. All of that comes from writing enum X { INSTANCE }.\nThe limits: an enum cannot extend another class (it can implement interfaces), creation cannot be delayed beyond class initialisation, and no run-time arguments can be passed. State held in the constant is not serialised. Many teams also find a service modelled as an enum unusual, so in applications a container-managed bean is more common.'],
  ['t', 'Is the eager singleton really “not lazy”? When does the difference matter?', 'A class is initialised at its first active use: creating an instance, calling a static method, or reading a non-constant static field. If getInstance() is the only static member, the eager instance is therefore created at the first getInstance() call, exactly when the lazy one would be. Merely mentioning the type or loading the class does not create it.\nThe difference appears when the class has other static members. Calling Config.defaultPath() would then also build the instance. If that is expensive, or can fail, move the instance to a holder class. Eager creation also has an advantage: a broken configuration shows up at first use of the class and not in the middle of a request.'],
  ['t', 'Compare the GoF singleton with Spring’s singleton scope.', 'The GoF singleton is enforced by the class: a private constructor and a static field give one instance per class loader, reachable from everywhere by a static call. The Spring singleton is enforced by the container: one instance per bean definition per ApplicationContext, stored in a registry. Two @Bean methods of the same type give two objects, and you can still write new in a test.\nThe practical difference is coupling. With a static accessor the dependency is invisible and cannot be replaced; with injection it is a constructor parameter. In both cases the object is shared by all threads, so mutable instance fields need protection. Neither gives you thread safety of the state for free.'],
  ['t', 'Why is Singleton often called an anti-pattern? What would you do instead?', 'It mixes two decisions: that there should be one instance, and that everybody may reach it globally. The global access causes the damage. Dependencies are hidden inside method bodies, tests cannot substitute a fake, state survives from one test to the next, and the class polices its own creation in addition to its real work.\nInstead I create one instance at the composition root, in main or through a DI container, and pass it to constructors. The class stays ordinary. A true singleton is still fine for stateless or immutable objects, such as Comparator.naturalOrder() or Collections.emptyList(), because there is no state to leak and nothing to fake.'],
  ['t', 'What happens if the constructor of an eager singleton throws an exception?', 'The exception escapes from the static initialiser, so the JVM wraps it in ExceptionInInitializerError and gives that to the thread that triggered initialisation. The class is then marked as erroneous. Every later use, from any thread, fails with NoClassDefFoundError: Could not initialize class X. Newer JDKs attach the original error as a cause, older ones did not.\nThe instance cannot be created again without a new class loader, in practice a restart. So a singleton that depends on a database or a file should not do that work in a static initialiser. Do the risky work in an explicit init method, or use a lazy form with synchronized or DCL, which tries again at the next call.'],
  ['t', 'How would you make a singleton’s state safe for many threads?', 'Creating the instance safely says nothing about using it safely. Once all threads share one object, each mutable field needs its own protection. The best solution is to have none: make the object immutable or stateless, with final fields set in the constructor. If there must be state, use concurrent building blocks such as ConcurrentHashMap, LongAdder or AtomicReference, and keep compound operations atomic with computeIfAbsent or merge.\nIf several fields must change together, guard them with one private lock, or keep them in one immutable record swapped through an AtomicReference. For data that belongs to one request, do not store it in the singleton at all: pass it as a parameter.'],
  ['t', 'A colleague proposes a singleton to hold the database connection. What do you say?', 'One connection for the whole application is a design error, not only a style question. A JDBC connection carries one transaction at a time and is not meant for concurrent use by several threads, so requests would mix their transactions or wait for each other, and one network failure would break everybody.\nWhat should exist once is the pool: a DataSource, for example HikariDataSource, which is thread-safe and hands each request its own connection. Create it once at start-up, inject it into the repositories, and close connections with try-with-resources. In Spring Boot the DataSource is a singleton bean already, so no hand-written singleton is needed.'],
  ['c', 'Lazy ID generator', 'Write `final class IdGen` as a **lazy** singleton with the holder idiom: private constructor, `static IdGen getInstance()`, `synchronized int next()` counting from 1. `static int created()` returns how many instances were constructed so far, and calling it must **not** create the instance.', `final class IdGen {
    IdGen() {}
    static IdGen getInstance() { return new IdGen(); }
    static int created() { return 0; }
    synchronized int next() { return 1; }
}`, `checkEq(0, IdGen.created(), "nothing created before first use");
IdGen a = IdGen.getInstance();
IdGen b = IdGen.getInstance();
check(a == b, "same instance");
checkEq(1, IdGen.created(), "created once");
checkEq(1, a.next(), "first id");
checkEq(2, b.next(), "shared counter");
check(java.lang.reflect.Modifier.isPrivate(IdGen.class.getDeclaredConstructors()[0].getModifiers()), "constructor is private");`, `final class IdGen {
    private static int created;
    private int last;

    private IdGen() { created++; }

    private static class Holder { static final IdGen INSTANCE = new IdGen(); }

    static IdGen getInstance() { return Holder.INSTANCE; }
    static int created() { return created; }
    synchronized int next() { return ++last; }
}`],
  ['c', 'Serialization-proof settings', 'Fix `Settings`: it must stay a single instance after a serialization round trip and must refuse a second instance through reflection by throwing `IllegalStateException` from the constructor. Keep `static final Settings INSTANCE`.', `import java.io.Serializable;

final class Settings implements Serializable {
    static final Settings INSTANCE = new Settings();
    private Settings() {}
}`, `var bytes = new java.io.ByteArrayOutputStream();
new java.io.ObjectOutputStream(bytes).writeObject(Settings.INSTANCE);
Object back = new java.io.ObjectInputStream(new java.io.ByteArrayInputStream(bytes.toByteArray())).readObject();
check(back == Settings.INSTANCE, "same object after deserialisation");
var c = Settings.class.getDeclaredConstructor();
c.setAccessible(true);
boolean refused = false;
try { c.newInstance(); } catch (java.lang.reflect.InvocationTargetException e) { refused = e.getCause() instanceof IllegalStateException; }
check(refused, "constructor refuses a second instance");`, `import java.io.Serializable;

final class Settings implements Serializable {
    static final Settings INSTANCE = new Settings();

    private Settings() {
        if (INSTANCE != null) throw new IllegalStateException("use Settings.INSTANCE");
    }

    private Object readResolve() { return INSTANCE; }
}`],
  ['c', 'Singleton registry', 'Write `class Registry` that works like a container’s singleton scope: `void register(String name, java.util.function.Supplier<?> factory)`, `Object get(String name)` creates the object at the first call and returns the same one afterwards, and throws `java.util.NoSuchElementException` for an unknown name. Registering a name twice throws `IllegalStateException`.', `class Registry {
    private final java.util.Map<String, java.util.function.Supplier<?>> factories = new java.util.HashMap<>();
    void register(String name, java.util.function.Supplier<?> factory) { factories.put(name, factory); }
    Object get(String name) { return factories.get(name).get(); }
}`, `int[] made = {0};
Registry r = new Registry();
r.register("a", () -> { made[0]++; return new Object(); });
r.register("b", Object::new);
checkEq(0, made[0], "lazy");
Object a = r.get("a");
check(a == r.get("a"), "same object");
checkEq(1, made[0], "factory ran once");
check(a != r.get("b"), "one per name");
boolean unknown = false, twice = false;
try { r.get("zzz"); } catch (NoSuchElementException e) { unknown = true; }
try { r.register("a", Object::new); } catch (IllegalStateException e) { twice = true; }
check(unknown, "unknown name");
check(twice, "duplicate name");`, `class Registry {
    private final java.util.Map<String, java.util.function.Supplier<?>> factories = new java.util.HashMap<>();
    private final java.util.Map<String, Object> instances = new java.util.HashMap<>();

    synchronized void register(String name, java.util.function.Supplier<?> factory) {
        if (factories.putIfAbsent(name, factory) != null) throw new IllegalStateException("duplicate: " + name);
    }

    synchronized Object get(String name) {
        Object o = instances.get(name);
        if (o == null) {
            var f = factories.get(name);
            if (f == null) throw new java.util.NoSuchElementException(name);
            o = f.get();
            instances.put(name, o);
        }
        return o;
    }
}`],
],
'dp-factory-method': [
  ['m', 'What is the intent of Factory Method?', ['Let subclasses decide which class to instantiate', 'Guarantee one instance', 'Copy an existing object', 'Build an object step by step'], 0, 'The base class defines the call; the subclass supplies the concrete product.'],
  ['m', 'Which role contains the workflow that uses the product?', ['Concrete product', 'Client', 'Product interface', 'Creator'], 3, 'The creator has real work to do and calls the factory method as one step.'],
  ['m', 'Factory Method can be seen as a special case of which other pattern?', ['Observer', 'Proxy', 'Template Method', 'Flyweight'], 2, 'A fixed algorithm calls an overridable hook; here the hook returns a new object.'],
  ['m', 'Why can a `static` method not be a GoF factory method?', ['Static methods cannot return objects', 'Static methods are slower', 'Static methods cannot be public', 'Static methods are hidden, not overridden, so subclasses cannot change the choice'], 3, 'The pattern depends on dynamic dispatch through `this`.'],
  ['m', 'Which of these is a genuine GoF factory method in the JDK?', ['`List.of`', '`Integer.valueOf`', '`Collection.iterator()`', '`Optional.empty`'], 2, 'AbstractCollection is written against iterator(), which each collection overrides.'],
  ['m', 'What is an advantage of static factory methods over constructors?', ['They can have descriptive names and return cached objects', 'They can be overridden', 'They always create a new object', 'They need no class'], 0, 'Effective Java item 1: names, caching, subtype returns.'],
  ['m', 'Why is `EnumSet.noneOf(Day.class)` better than a public constructor here?', ['It is shorter', 'It is synchronized', 'It accepts null', 'It can choose between two private implementations by enum size'], 3, 'Up to 64 constants one long suffices, above that an array version is returned.'],
  ['m', 'What does a “simple factory” look like?', ['An abstract class with a hook', 'An interface with several create methods', 'A class with a private constructor only', 'One method with a switch over the type'], 3, 'Useful, but not one of the 23 GoF patterns.'],
  ['m', 'Adding a new product to a simple factory requires…', ['no change at all', 'a new creator subclass', 'editing the factory’s switch', 'changing all clients'], 2, 'The clients stay closed, the factory itself is edited.'],
  ['m', 'Why should a registry hold `Supplier<Export>` and not `Export` objects?', ['Otherwise all callers share the same object', 'Suppliers are smaller', 'Maps cannot hold interfaces', 'To avoid generics'], 0, 'A supplier creates a fresh product per call.'],
  ['m', 'What type is `PdfExport::new` when the class has a no-arg constructor?', ['It has no type of its own; it can target `Supplier<Export>`', 'Always `Constructor<PdfExport>`', '`Class<PdfExport>`', '`Runnable` only'], 0, 'A constructor reference is a poly expression whose type comes from the target.'],
  ['m', 'The creator’s constructor calls the overridable `create()`. What is the risk?', ['Compilation fails', 'The base version always runs', 'The override runs before the subclass’s fields are initialised', 'The object is created twice'], 2, 'Superclass constructors run first, but dispatch already goes to the subclass.'],
  ['m', 'Why is the factory method usually `protected`?', ['Protected methods are faster', 'Interfaces require it', 'So that it can be static', 'It is a hook for subclasses and not part of the public API'], 3, 'Clients call the workflow, not the hook.'],
  ['m', 'An override of `protected Export create()` declares `protected CsvExport create()`. Is that legal?', ['No, the return types must match exactly', 'Only with a cast', 'Yes, covariant return types are allowed', 'Only for interfaces'], 2, 'Since Java 5 an override may return a subtype.'],
  ['m', 'A creator subclass overrides only the factory method. What is a simpler design?', ['Pass a `Supplier` to the creator', 'Make the creator a singleton', 'Add a second factory method', 'Use reflection'], 0, 'Composition replaces an inheritance hierarchy that carries one decision.'],
  ['m', 'What distinguishes Abstract Factory from Factory Method?', ['It is always static', 'It creates a family of related products through an object you can swap', 'It creates only one product', 'It uses no interfaces'], 1, 'Family and composition, against one product and inheritance.'],
  ['m', 'Which Spring feature injects a ready-made registry of implementations?', ['A constructor parameter `Map<String, Export>`', '`@Value`', '`@Primary`', '`@PostConstruct`'], 0, 'Spring fills the map with all beans of that type keyed by bean name.'],
  ['m', 'What does Spring’s `FactoryBean<T>` do?', ['It marks a class as singleton', 'Its `getObject()` produces the bean that is exposed', 'It replaces `ApplicationContext`', 'It validates beans'], 1, 'The container exposes the product, not the FactoryBean itself.'],
  ['m', 'The type parameter of a factory is a `String`. What does an enum parameter improve?', ['Speed only', 'The compiler can check that a switch expression covers all types', 'It allows null', 'It allows reflection'], 1, 'An exhaustive switch expression without default stops compiling when a constant is added.'],
  ['m', 'When is plain `new` the right choice?', ['Never in production code', 'When there is one implementation and no reason to vary it', 'Only inside tests', 'Only for records'], 1, 'A factory without a second product is needless indirection.'],
  ['o', `abstract class Dialog {
    String render() { return "[" + button() + "]"; }
    protected String button() { return "plain"; }
}
class Web extends Dialog {
    @Override protected String button() { return "html"; }
}
public class Main {
    public static void main(String[] args) {
        Dialog d = new Web();
        System.out.println(d.render() + new Dialog() {}.render());
    }
}`, ['[plain][plain]', '[html][plain]', '[html][html]', '[plain][html]'], 1, 'render() dispatches on the actual object; the anonymous subclass keeps the default.'],
  ['o', `class A {
    static String make() { return "A"; }
    String run() { return make(); }
}
class B extends A {
    static String make() { return "B"; }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(new B().run() + B.make());
    }
}`, ['AB', 'BB', 'AA', 'BA'], 0, 'run() was compiled against A.make(). Static methods are hidden, not overridden.'],
  ['o', `abstract class Report {
    final String made;
    Report() { made = create(); }
    abstract String create();
}
class Csv extends Report {
    private String sep;
    Csv() { sep = ";"; }
    String create() { return "sep=" + sep; }
}
public class Main {
    public static void main(String[] args) {
        Csv c = new Csv();
        System.out.println(c.made + " " + c.create());
    }
}`, ['sep=; sep=;', 'sep= sep=;', 'NullPointerException', 'sep=null sep=;'], 3, 'The superclass constructor calls the override before sep is assigned.'],
  ['o', `Map<String, Supplier<List<String>>> makers = new HashMap<>();
makers.put("list", ArrayList::new);
List<String> a = makers.get("list").get();
a.add("x");
List<String> b = makers.get("list").get();
System.out.println(a.size() + " " + b.size());`, ['1 1', '1 0', '0 0', '2 2'], 1, 'Each get() runs the constructor again, so b is a new empty list.'],
  ['o', `List<String> shared = new ArrayList<>();
Map<String, Supplier<List<String>>> makers = new HashMap<>();
makers.put("list", () -> shared);
makers.get("list").get().add("x");
makers.get("list").get().add("y");
System.out.println(makers.get("list").get());`, ['[]', '[y]', '[x, y]', '[x]'], 2, 'The supplier returns the same captured list every time: a factory in name only.'],
  ['o', `Map<String, Supplier<String>> makers = Map.of("a", () -> "A");
try {
    System.out.println(makers.get("b").get());
} catch (NullPointerException e) {
    System.out.println("NPE");
}
System.out.println(makers.getOrDefault("b", () -> "default").get());`, ['null\ndefault', 'NPE\nNPE', 'default\ndefault', 'NPE\ndefault'], 3, 'get returns null for an unknown key and calling get() on it fails; getOrDefault supplies a fallback.'],
  ['o', `Integer a = Integer.valueOf(127), b = Integer.valueOf(127);
Integer c = Integer.valueOf(1000), d = Integer.valueOf(1000);
System.out.println((a == b) + " " + c.equals(d));`, ['true true', 'false true', 'true false', 'false false'], 0, 'The static factory returns cached objects from -128 to 127; equals compares values.'],
  ['o', `import java.util.*;

class Range extends AbstractCollection<Integer> {
    final int n;
    Range(int n) { this.n = n; }
    public int size() { return n; }
    public Iterator<Integer> iterator() {
        return new Iterator<>() {
            int i = 0;
            public boolean hasNext() { return i < n; }
            public Integer next() { return i++; }
        };
    }
}
public class Main {
    public static void main(String[] args) {
        Range r = new Range(4);
        System.out.println(r + " " + r.contains(3) + " " + r.contains(4));
    }
}`, ['Range@1b2c3d true false', '[0, 1, 2, 3] true false', '[0, 1, 2, 3] false false', '[1, 2, 3, 4] true true'], 1, 'toString and contains are inherited and written against the factory method iterator().'],
  ['o', `enum Format {
    CSV { String join(String a, String b) { return a + "," + b; } },
    TSV { String join(String a, String b) { return a + "|" + b; } };
    abstract String join(String a, String b);
}
public class Main {
    public static void main(String[] args) {
        System.out.println(Format.valueOf("TSV").join("x", "y"));
    }
}`, ['x,y', 'IllegalArgumentException', 'x|y', 'TSV'], 2, 'valueOf selects the constant and its body supplies the behaviour: a factory without a switch.'],
  ['o', `interface Shape { String name(); }
record Sq() implements Shape { public String name() { return "sq"; } }
record Ci() implements Shape { public String name() { return "ci"; } }
public class Main {
    static Shape create(String t) {
        return switch (t) {
            case "square" -> new Sq();
            case "circle" -> new Ci();
            default -> throw new IllegalArgumentException("unknown: " + t);
        };
    }
    public static void main(String[] args) {
        System.out.print(create("circle").name() + " ");
        try { create("Square"); } catch (IllegalArgumentException e) { System.out.print(e.getMessage()); }
    }
}`, ['ci sq', 'ci unknown: Square', 'ci', 'ci unknown: square'], 1, 'String cases are case-sensitive, so “Square” falls into default.'],
  ['o', `class Base {
    protected Object create() { return "base"; }
    String run() { return create().getClass().getSimpleName(); }
}
class Sub extends Base {
    @Override protected Integer create() { return 7; }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(new Base().run() + " " + new Sub().run());
    }
}`, ['String Object', 'Object Integer', 'String Integer', 'Object Object'], 2, 'The covariant override returns an Integer, and getClass reports the real class.'],
  ['o', `Function<String, StringBuilder> f = StringBuilder::new;
IntFunction<StringBuilder> g = StringBuilder::new;
System.out.println(f.apply("5").length() + " " + g.apply(5).length());`, ['1 5', '5 5', '1 1', '1 0'], 3, 'The target type selects the constructor: text “5” has length 1, capacity 5 has length 0.'],
  ['t', 'Explain the Factory Method pattern with its roles and an example.', 'Factory Method lets a base class define a workflow while subclasses decide which class it instantiates. The creator, say Report, has a final method run() that loads data, calls createExport(), writes and audits. createExport() is protected and abstract. The concrete creators CsvReport and PdfReport override it and return a CsvExport or a PdfExport. Both products implement the Export interface, the only type the workflow knows.\nThe selection happens through dynamic dispatch, not a condition. Adding a format means a new product and a new creator; existing code stays untouched. The JDK example is Collection.iterator(): AbstractCollection implements contains and toString against it, and every collection returns its own iterator class.'],
  ['t', 'What is the difference between a static factory method, a simple factory and the GoF Factory Method?', 'A static factory method is a named static method that returns an instance of its class, like Optional.of or Duration.ofSeconds. Its benefits are names, caching and the freedom to return a hidden subclass. A simple factory is a separate method or class with a switch that picks a class from a parameter. It is not a GoF pattern, but it gathers the decision in one place.\nThe GoF Factory Method is an overridable instance method inside a class that also has other work. The subclass picks the product, so no parameter and no condition is needed. Static methods cannot do this because they are hidden, not overridden.'],
  ['t', 'How do lambdas change the way you write factories in Java?', 'A constructor reference such as PdfExport::new is a value of type Supplier<Export>. Two things follow. First, the switch in a simple factory becomes a Map<String, Supplier<Export>>: adding a type is one register call, and modules can add their own. Second, the creator hierarchy disappears in many cases. If a subclass overrides nothing but the factory method, the creator can take the Supplier as a constructor argument.\nIt is composition instead of inheritance, easier to configure and to test. I still use the subclass form when several steps vary together or a framework asks me to extend a class. In the registry I throw a clear IllegalArgumentException for unknown keys.'],
  ['t', 'Why should a constructor not call an overridable factory method?', 'Object construction runs from the top of the hierarchy down. When the superclass constructor runs, the subclass’s field initialisers and constructor body have not run yet. Java nevertheless dispatches virtual calls to the subclass, so its override executes on a half-initialised object and sees null, 0 or false in its own fields. The result is a NullPointerException or, worse, a product built with wrong settings.\nThe fixes: call the factory method lazily in the workflow, use a separate init step driven by a static factory, or pass the product or a Supplier into the constructor. Effective Java states the general rule: constructors must not invoke overridable methods.'],
  ['t', 'Does a factory satisfy the open/closed principle?', 'It depends on which code you look at. The workflow that uses the product is closed in every variant: it depends on the interface and does not change when a product is added. The factory itself differs. In a simple factory you add a branch to a switch, so it is modified. In a registry you add an entry from outside, and in the GoF form you add a subclass, so both are extended without modification.\nSomewhere, though, a line must name the new class: a register call, a bean definition, a service file. The principle does not remove that line; it moves it to the edge of the system. For a small fixed set, one switch over an enum or a sealed type is perfectly reasonable.'],
  ['t', 'How would you design a factory for payment providers in a Spring application?', 'I define an interface PaymentProvider with a method id() and charge(...). Each implementation is a component. A PaymentProviders class takes List<PaymentProvider> in its constructor and builds a Map from id to provider, failing at start-up when two have the same id. Its get(id) returns the provider or throws a domain exception that maps to a 400 response.\nAdding a provider is then one new class and no edits. The providers are singletons, so they must be stateless. If I need a new object per payment, I hold ObjectProvider or a Function in the map. Using bean names as keys, via Map<String, PaymentProvider>, works too, but it ties business data to class names.'],
  ['t', 'What are the disadvantages of factories?', 'They add indirection. The reader of the calling code no longer sees which class is created, and navigation in the IDE leads to an interface or a map instead of the implementation. The GoF variant also doubles the class count, since every product needs a creator, and it uses up the single inheritance slot. With string keys, errors move from compile time to run time.\nSo a factory needs a reason: a second implementation that exists today, creation logic that repeats, or a framework that must not know the classes. A factory for one class “in case we need another” is speculative. Extracting it later from a constructor call is a simple refactoring.'],
  ['t', 'Name factory methods in the JDK and say which variant each one is.', 'Overridable, so the real pattern: Collection.iterator() and AbstractList.listIterator(), ThreadFactory.newThread(Runnable), which an executor calls to get its threads, and Connection.createStatement(), where the driver returns its own Statement class. In all of them the calling code works with an interface, and the implementing class picks the product.\nStatic factory methods: List.of, Optional.of, Integer.valueOf, LocalDate.of, EnumSet.noneOf, Executors.newFixedThreadPool, Calendar.getInstance and NumberFormat.getInstance. The last two choose a subclass from the locale, so they behave like a simple factory. Lists on the web often call them Factory Method; strictly speaking that is not right.'],
  ['t', 'Why do static factory methods sometimes beat public constructors?', 'Constructors all have the class’s name, so two that take the same parameter types cannot coexist and callers cannot see the meaning. Duration.ofSeconds(5) and Duration.ofMillis(5) solve both. A static factory need not create anything: Integer.valueOf and Boolean.valueOf return cached objects. It may return any subtype, so the implementation class can stay private, as with List.of.\nThere are two costs. If all constructors are private, nobody can extend the class, which is often welcome. And factories do not stand out in the Javadoc, so keep to the usual names: of, from, valueOf, getInstance, newInstance, copyOf.'],
  ['t', 'How do you test code that uses a factory, and code that uses `new`?', 'If the class under test calls new PdfExport() itself, a unit test cannot replace it; I would have to intercept the constructor with a tool such as Mockito’s mockConstruction, which signals a design problem. With a GoF factory method the test creates a small subclass that overrides createExport() to return a fake. This works, but it tests a subclass of the real thing.\nThe cleanest is a Supplier or factory object passed to the constructor: the test passes () -> fake and checks what the fake received. Value objects and collections need no factory at all. Creating them with new inside the method is fine, because there is nothing to replace.'],
  ['c', 'Parser registry', 'Write `class Parsers` with `Parsers register(String ext, java.util.function.Supplier<java.util.function.Function<String, Integer>> maker)` (returns `this`, extension stored case-insensitively) and `java.util.function.Function<String, Integer> forFile(String file)`, which picks by the text after the **last** dot and returns a **new** product per call. No dot or an unknown extension: `IllegalArgumentException` whose message contains the file name.', `import java.util.function.*;

class Parsers {
    Parsers register(String ext, Supplier<Function<String, Integer>> maker) { return this; }
    Function<String, Integer> forFile(String file) { return s -> 0; }
}`, `int[] made = {0};
Parsers p = new Parsers().register("LEN", () -> { made[0]++; return String::length; }).register("num", () -> Integer::parseInt);
checkEq(3, p.forFile("a.len").apply("abc"), "len parser");
checkEq(12, p.forFile("dir.v1/b.NUM").apply("12"), "last dot, any case");
p.forFile("x.len");
checkEq(2, made[0], "one product per call");
String msg = "";
try { p.forFile("notes.txt"); } catch (IllegalArgumentException e) { msg = e.getMessage(); }
check(msg.contains("notes.txt"), "unknown extension names the file");
boolean noDot = false;
try { p.forFile("README"); } catch (IllegalArgumentException e) { noDot = true; }
check(noDot, "no dot");`, `import java.util.*;
import java.util.function.*;

class Parsers {
    private final Map<String, Supplier<Function<String, Integer>>> makers = new HashMap<>();

    Parsers register(String ext, Supplier<Function<String, Integer>> maker) {
        makers.put(ext.toLowerCase(Locale.ROOT), maker);
        return this;
    }

    Function<String, Integer> forFile(String file) {
        int dot = file.lastIndexOf('.');
        var maker = dot < 0 ? null : makers.get(file.substring(dot + 1).toLowerCase(Locale.ROOT));
        if (maker == null) throw new IllegalArgumentException("no parser for " + file);
        return maker.get();
    }
}`],
  ['c', 'Notification creator', 'Write the GoF form. `interface Channel { String send(String text); }`, `abstract class Notifier` with `final String notifyUser(String user, String text)` that returns `channel().send(user + ": " + text)` and a `protected abstract Channel channel()`. `EmailNotifier` produces `MAIL <text>`, `SmsNotifier` produces `SMS <text>` with the text cut to 10 characters.', `interface Channel { String send(String text); }

abstract class Notifier {
    final String notifyUser(String user, String text) { return ""; }
    protected abstract Channel channel();
}
class EmailNotifier extends Notifier { protected Channel channel() { return t -> t; } }
class SmsNotifier extends Notifier { protected Channel channel() { return t -> t; } }`, `checkEq("MAIL ann: hello world", new EmailNotifier().notifyUser("ann", "hello world"), "email");
checkEq("SMS ann: hello", new SmsNotifier().notifyUser("ann", "hello world"), "sms is cut to 10");
checkEq("SMS a: b", new SmsNotifier().notifyUser("a", "b"), "short text");
Notifier push = new Notifier() { protected Channel channel() { return t -> "PUSH " + t; } };
checkEq("PUSH bob: hi", push.notifyUser("bob", "hi"), "new creator without edits");
check(java.lang.reflect.Modifier.isFinal(Notifier.class.getDeclaredMethod("notifyUser", String.class, String.class).getModifiers()), "workflow is final");`, `interface Channel { String send(String text); }

abstract class Notifier {
    final String notifyUser(String user, String text) {
        return channel().send(user + ": " + text);
    }
    protected abstract Channel channel();
}

class EmailNotifier extends Notifier {
    protected Channel channel() { return t -> "MAIL " + t; }
}

class SmsNotifier extends Notifier {
    protected Channel channel() { return t -> "SMS " + t.substring(0, Math.min(10, t.length())); }
}`],
  ['c', 'Fix the constructor trap', '`Report` calls the overridable `header()` in its constructor, so `Invoice` prints `null`. Change `Report` so that `text()` returns the header (made at the first call, **once**) + `"|body"`. Do not change `Invoice`.', `abstract class Report {
    private final String head;
    Report() { head = header(); }
    protected abstract String header();
    String text() { return head + "|body"; }
}
class Invoice extends Report {
    static int calls;
    private final String no;
    Invoice(String no) { this.no = no; }
    protected String header() { calls++; return "Invoice " + no; }
}`, `Invoice.calls = 0;
Invoice i = new Invoice("R-7");
checkEq(0, Invoice.calls, "constructor does not call the hook");
checkEq("Invoice R-7|body", i.text(), "header is complete");
i.text();
checkEq(1, Invoice.calls, "created once");
checkEq("Invoice R-8|body", new Invoice("R-8").text(), "second invoice");`, `abstract class Report {
    private String head;
    protected abstract String header();
    String text() {
        if (head == null) head = header();
        return head + "|body";
    }
}
class Invoice extends Report {
    static int calls;
    private final String no;
    Invoice(String no) { this.no = no; }
    protected String header() { calls++; return "Invoice " + no; }
}`],
],
'dp-abstract-factory': [
  ['m', 'What is the intent of Abstract Factory?', ['Create families of related objects without naming concrete classes', 'Create one object step by step', 'Restrict a class to one instance', 'Convert one interface into another'], 0, 'The word to remember is “families”.'],
  ['m', 'In the families × kinds grid, what does one concrete factory represent?', ['One cell', 'One column', 'One row', 'The whole grid'], 2, 'A factory creates every kind of product for one family.'],
  ['m', 'Which change needs no edits to existing factories?', ['Adding a product kind', 'Renaming a create method', 'Changing a create method’s parameter', 'Adding a family'], 3, 'A family is a new factory plus its products.'],
  ['m', 'What must change when a new product kind is added?', ['Only the client', 'Nothing', 'Only one concrete factory', 'The factory interface and every concrete factory'], 3, 'This is the known weakness of the pattern.'],
  ['m', 'How can a Java interface soften the cost of a new create method?', ['With a `default` method', 'With a `private` method', 'With `static final` fields', 'With `transient`'], 0, 'Old factories keep compiling and use the default until they override it.'],
  ['m', 'How does a client get its concrete factory?', ['It calls `new` on it', 'It tests the family with instanceof', 'It receives it, typically as a constructor argument', 'It subclasses it'], 2, 'The decision is made once in the composition root.'],
  ['m', 'What does `if (factory instanceof DarkWidgets)` in a client indicate?', ['Good defensive code', 'A thread-safety problem', 'Correct use of the pattern', 'A missing method on the products or the factory'], 3, 'Family knowledge has leaked back into the client.'],
  ['m', 'Which is the best JDK example of the pattern?', ['`java.sql.Connection`', '`java.lang.Integer`', '`java.util.Scanner`', '`java.util.Collections`'], 0, 'One driver’s connection creates that driver’s statements, blobs and metadata.'],
  ['m', '`DocumentBuilderFactory.newInstance()` combines which two ideas?', ['Singleton and Proxy', 'Builder and Prototype', 'Adapter and Bridge', 'A static factory that returns an abstract factory'], 3, 'The static call finds an implementation; the returned object creates the products.'],
  ['m', 'How does Abstract Factory vary the created classes?', ['By subclassing the client', 'By reflection only', 'By overloading', 'By swapping the factory object'], 3, 'Composition: the client holds a reference to the factory.'],
  ['m', 'When is an enum a good abstract factory?', ['When the set of families is fixed at compile time', 'When other modules add families at run time', 'When products need generics', 'Never'], 0, 'Each constant implements the interface; values() allows testing all families.'],
  ['m', 'Families should be added by plug-in jars. What fits?', ['An enum', 'A sealed interface', 'An interface plus `ServiceLoader`', 'A record with fixed constants'], 2, 'Enums and sealed types are closed.'],
  ['m', 'Where does state shared by a family, such as a DataSource, belong?', ['In a static field of the client', 'In every product interface', 'In the abstract factory interface', 'In a field of the concrete factory'], 3, 'The factory is an object and can pass its configuration to every product.'],
  ['m', 'Why declare `Db<S extends Session>` with a type parameter?', ['For speed', 'So that using a product with another family’s partner does not compile', 'To allow primitives', 'To avoid interfaces'], 1, 'The family’s own session type appears in the signatures.'],
  ['m', 'What happens without that type parameter when families are mixed?', ['The compiler reports it', 'A cast inside a product fails with ClassCastException', 'The JVM converts the object', 'Nothing can go wrong'], 1, 'Interfaces hide the mismatch until the product casts.'],
  ['m', 'Three product kinds and two families: how many concrete products?', ['5', '6', '8', '3'], 1, '2 × 3 = 6, plus two factories and the interfaces.'],
  ['m', 'What is the usual Spring equivalent when the family is fixed at start-up?', ['`@Transactional`', 'Configuration classes with `@Profile`', '`@Async`', '`@RequestScope`'], 1, 'The active profile picks one configuration class, one row of the grid.'],
  ['m', 'When do you still write an explicit factory in Spring?', ['When the family is chosen per tenant or request', 'For every service', 'When there is one family', 'When beans are singletons'], 0, 'Profiles are decided once at start-up.'],
  ['m', 'What is the drawback of a record of functions as factory?', ['It cannot be created', 'It cannot hold constructor references', 'Nothing stops you from combining functions of two families', 'It is mutable'], 2, 'The guarantee rests on the constants you define.'],
  ['m', 'Which requirement points to Abstract Factory?', ['“The report has 14 optional settings”', '“All parts of the selected skin must match”', '“There may be only one registry”', '“Undo the last action”'], 1, 'Matching parts are a family. The others are Builder, Singleton and Command or Memento.'],
  ['o', `interface Kit { String cup(); String plate(); }
enum Set implements Kit {
    RED { public String cup() { return "rc"; } public String plate() { return "rp"; } },
    BLUE { public String cup() { return "bc"; } public String plate() { return "bp"; } }
}
public class Main {
    static String table(Kit k) { return k.cup() + "+" + k.plate(); }
    public static void main(String[] args) {
        System.out.println(table(Set.BLUE) + " " + table(Set.valueOf("RED")));
    }
}`, ['bc+rp rc+bp', 'rc+rp bc+bp', 'bc+bp rc+rp', 'BLUE RED'], 2, 'Each constant supplies a complete family.'],
  ['o', `interface Kit {
    String cup();
    default String spoon() { return "plain"; }
}
class Old implements Kit { public String cup() { return "old"; } }
class New implements Kit {
    public String cup() { return "new"; }
    public String spoon() { return "gold"; }
}
public class Main {
    public static void main(String[] args) {
        for (Kit k : new Kit[] {new Old(), new New()}) System.out.print(k.cup() + "/" + k.spoon() + " ");
    }
}`, ['old/plain new/gold', 'old/gold new/gold', 'old/null new/gold', 'AbstractMethodError'], 0, 'The old factory inherits the default method.'],
  ['o', `import java.util.function.*;

record Kit(Supplier<String> cup, Supplier<String> plate) {}
public class Main {
    static final Kit RED = new Kit(() -> "rc", () -> "rp");
    public static void main(String[] args) {
        Kit mixed = new Kit(RED.cup(), () -> "bp");
        System.out.println(mixed.cup().get() + mixed.plate().get());
    }
}`, ['rcrp', 'bcbp', 'compile error', 'rcbp'], 3, 'A record of functions can be mixed, which a class per family would prevent.'],
  ['o', `interface Conn {}
class PgConn implements Conn { String pg() { return "pg"; } }
class MemConn implements Conn {}
class PgQuery {
    String runOn(Conn c) { return ((PgConn) c).pg(); }
}
public class Main {
    public static void main(String[] args) {
        try {
            System.out.print(new PgQuery().runOn(new PgConn()) + " ");
            System.out.print(new PgQuery().runOn(new MemConn()));
        } catch (ClassCastException e) {
            System.out.print("CCE");
        }
    }
}`, ['pg pg', 'pg CCE', 'CCE', 'pg null'], 1, 'The second connection belongs to the other family and the cast fails.'],
  ['o', `import java.util.*;

interface Kit { List<String> parts(); }
class Shop {
    private final Kit kit;
    Shop(Kit kit) { this.kit = kit; }
    int count() { return kit.parts().size(); }
}
public class Main {
    public static void main(String[] args) {
        Kit a = () -> List.of("x", "y"), b = () -> List.of("z");
        System.out.println(new Shop(a).count() * 10 + new Shop(b).count());
    }
}`, ['12', '3', '21', '30'], 2, 'The client is the same; only the factory object differs. 2 * 10 + 1 = 21.'],
  ['o', `class Palette {
    final String color;
    Palette(String c) { color = c; }
    String button() { return "b:" + color; }
    String link() { return "l:" + color; }
}
public class Main {
    public static void main(String[] args) {
        Palette p = new Palette("red");
        String b = p.button();
        p = new Palette("blue");
        System.out.println(b + " " + p.link());
    }
}`, ['b:red l:blue', 'b:blue l:blue', 'b:red l:red', 'b:blue l:red'], 0, 'Products already created keep their family; replacing the factory affects only later ones.'],
  ['o', `Map<String, Supplier<String>> light = new TreeMap<>(Map.of("btn", () -> "lb", "box", () -> "lx"));
Map<String, Supplier<String>> dark = new TreeMap<>(light);
dark.put("btn", () -> "db");
StringBuilder sb = new StringBuilder();
dark.forEach((k, v) -> sb.append(k).append('=').append(v.get()).append(' '));
System.out.println(sb.toString().trim());`, ['btn=db box=lx', 'box=lx btn=db', 'box=lx btn=lb', 'box=dx btn=db'], 1, 'The copied family keeps the light box: a forgotten product shows up as a mixed family. TreeMap sorts box before btn.'],
  ['o', `import java.util.*;

enum Theme {
    LIGHT, DARK;
    String bg() { return switch (this) { case LIGHT -> "#fff"; case DARK -> "#000"; }; }
}
public class Main {
    public static void main(String[] args) {
        StringJoiner j = new StringJoiner(",");
        for (Theme t : Theme.values()) j.add(t.name().charAt(0) + t.bg());
        System.out.println(j);
    }
}`, ['LIGHT#fff,DARK#000', 'D#000,L#fff', 'L#fff,D#000', '76#fff,68#000'], 2, 'char + String concatenates text; values() follows declaration order.'],
  ['o', `interface A { default String make() { return "a"; } }
interface B { default String make() { return "b"; } }
class Both implements A, B {
    public String make() { return A.super.make() + B.super.make(); }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(new Both().make());
    }
}`, ['a', 'ab', 'b', 'compile error'], 1, 'Two inherited defaults conflict, so the class must override; X.super.make() reaches each one.'],
  ['o', `import java.util.*;
import java.util.function.*;

class Tenants {
    private final Map<String, Supplier<String>> byTenant = new HashMap<>();
    int made;
    Tenants add(String t, String kind) { byTenant.put(t, () -> { made++; return kind; }); return this; }
    String storage(String t) { return byTenant.getOrDefault(t, () -> "shared").get(); }
}
public class Main {
    public static void main(String[] args) {
        Tenants t = new Tenants().add("acme", "pg").add("tiny", "mem");
        System.out.println(t.storage("acme") + t.storage("nobody") + t.made);
    }
}`, ['pgshared1', 'pgshared2', 'pgnull1', 'pgmem2'], 0, 'The default supplier does not count, so one product was made by a registered factory.'],
  ['o', `import java.nio.file.*;

public class Main {
    public static void main(String[] args) {
        FileSystem fs = FileSystems.getDefault();
        Path p = fs.getPath("a", "b.txt");
        PathMatcher m = fs.getPathMatcher("glob:*.txt");
        System.out.println(m.matches(p) + " " + m.matches(p.getFileName()));
    }
}`, ['true true', 'false false', 'true false', 'false true'], 3, 'FileSystem creates paths and matchers that fit each other. A single * does not cross a directory boundary.'],
  ['o', `import java.util.*;

interface Kit { Object cup(); }
class Cached implements Kit {
    private final Object one = new Object();
    public Object cup() { return one; }
}
class Fresh implements Kit {
    public Object cup() { return new Object(); }
}
public class Main {
    public static void main(String[] args) {
        Kit c = new Cached(), f = new Fresh();
        System.out.println((c.cup() == c.cup()) + " " + (f.cup() == f.cup()));
    }
}`, ['true true', 'false false', 'true false', 'false true'], 2, 'The interface does not say whether products are shared; document it.'],
  ['t', 'Explain Abstract Factory with an example, including all roles.', 'Abstract Factory provides an interface for creating families of related objects without naming their classes. Take a storage layer: the interface Storage has orders(), customers() and unitOfWork(). PostgresStorage and MemoryStorage are the concrete factories. The return types are interfaces, the abstract products, and PgOrders or MemOrders are concrete products. A service receives a Storage in its constructor and never names a concrete class.\nThe benefit is consistency. One decision, usually in main or a configuration class, selects the whole family, so a Postgres repository can never be combined with an in-memory unit of work. It also makes testing simple, since one argument replaces all collaborators.'],
  ['t', 'What is the difference between Factory Method and Abstract Factory?', 'Factory Method concerns one product. A base class with its own workflow calls an overridable method, and the subclass decides which class to create. The variation comes from inheritance. Abstract Factory concerns several products that must fit together. The client holds an object with one create method per kind of product, and you change the family by passing a different object, so the variation comes from composition.\nThey often appear together because the methods of a concrete factory look like factory methods. My test is to count the products and to ask whether they must match. One product and a hook: Factory Method. “All of these must come from the same set”: Abstract Factory.'],
  ['t', 'What happens to an abstract factory when you add a product kind, and what can you do about it?', 'The factory interface gets a new method, so every concrete factory has to implement it, including those in other modules or other companies. That is the pattern’s main weakness: it is open for new families and closed against new kinds. JDBC lived through it when JDBC 4 added createBlob and others to Connection and old drivers stopped compiling.\nMitigations: a default method with a neutral implementation, or one that throws UnsupportedOperationException if there is no sensible default; a second small interface for the new kind, which only some factories implement; or a more generic method such as create(Class<T> type), at the price of losing type checks per product. If kinds change often, I would not choose the pattern.'],
  ['t', 'Show how JDBC uses Abstract Factory.', 'java.sql.Connection is the abstract factory. It has createStatement, prepareStatement, prepareCall, createBlob, createArrayOf and getMetaData. Each returns an interface. The PostgreSQL driver supplies a connection class whose methods return PostgreSQL’s own statement and blob classes; the MySQL driver does the same with its classes. These objects depend on each other, since a statement speaks the wire protocol of its connection, so they must come from the same family.\nApplication code imports java.sql only. The family is selected in one place, the JDBC URL or DataSource. Nobody can pass a MySQL statement to a PostgreSQL connection, because statements only come from the connection itself.'],
  ['t', 'How would you implement an abstract factory in modern Java with less boilerplate?', 'If the families are fixed, I use an enum that implements the factory interface; each constant overrides the create methods. That gives lookup by name, a single instance per family and values() for a test that runs over all families. If the products are small functional interfaces, the create methods return lambdas and no product classes are needed.\nFor two or three kinds, a record of functions also works: record Widgets(Function<String, Button> button, Function<String, Checkbox> checkbox), with constants such as DARK = new Widgets(DarkButton::new, DarkCheckbox::new). It is short and easy to vary in tests, but nothing prevents mixing functions of two families. For plug-ins I keep the plain interface and use ServiceLoader.'],
  ['t', 'Can the compiler prevent mixing products of two families?', 'With plain interfaces it cannot. Query.runOn(Connection) accepts any connection, and a Postgres query has to cast it, so a wrong partner fails with ClassCastException at run time. As long as each client holds one factory this does not happen, which is why most code does not worry about it.\nIf two families are alive at the same time, for example in a migration tool, I add a type parameter for the family: interface Db<S extends Session> { S open(); Query<S> insert(...); }. PgDb implements Db<PgSession>. Now a Query<PgSession> only accepts a PgSession, and mixing does not compile. Client methods become generic, <S extends Session> void copy(Db<S> db), which is the price.'],
  ['t', 'Does a dependency injection container make Abstract Factory obsolete?', 'For a family chosen at start-up, mostly yes. A configuration class with @Bean methods is a concrete factory, and @Profile chooses which one is active. Services receive the products directly and do not need a factory parameter at all.\nTwo cases remain. First, when the family is chosen while the program runs, for instance one storage per tenant or one provider per country, profiles are too static; I inject a Map<String, Storage> and pick the factory per request. Second, when consistency matters, an explicit interface documents that these objects belong together, while a container happily injects a stray bean from the other family. So the container replaces the wiring, not always the concept.'],
  ['t', 'What is a composition root and what does it have to do with this pattern?', 'The composition root is the one place in a program where concrete classes are chosen and connected, usually main or the configuration classes of a container. Everything else works with interfaces that are passed in. With Abstract Factory it is the only code that names a concrete factory, for example Widgets w = dark ? new DarkWidgets() : new LightWidgets().\nThis keeps the decision out of the clients. If they created the factory themselves, the same condition would be repeated and could be answered differently in two places, which would bring back mixed families. It also shows where to look when the wrong family is active.'],
  ['t', 'How do you test code that depends on an abstract factory?', 'I pass a test factory. Its products are simple fakes that record calls or hold data in memory, and because the factory is the only collaborator, one constructor argument replaces the whole environment. The in-memory family is often useful beyond tests, for demos and local development.\nThe concrete factories need their own tests: a contract test, written once against the interface and run for every family. With an enum I use a parameterised test over values(). It checks, for instance, that a stored order can be read back through the same factory. This catches families that forgot to override a default method, the typical mistake after a new product kind has been added.'],
  ['t', 'When is Abstract Factory over-engineering?', 'When there is one family and no concrete plan for a second. Two families with four kinds already mean around fifteen types; with one family you still pay for the factory interface and four product interfaces, and every reader has to go through them to find the code that does the work. The same applies when the products are independent: if a dark button beside a light checkbox is no problem, separate factories or plain injection are simpler.\nIt is also wrong if the kinds change often, because each change touches all factories. I start with constructors, and I extract the factory when the second family arrives. The in-memory version for tests often is that second family.'],
  ['c', 'Regional formats', 'Write `interface Region { String money(long cents); String date(int y, int m, int d); }` and `enum Regions implements Region { DE, US }`. DE: `12,50 €` and `31.12.2026`; US: `$12.50` and `12/31/2026` (two-digit day and month). Write `class Receipt { Receipt(Region r) … String line(long cents, int y, int m, int d) }` returning `date + " " + money`. Amounts are not negative.', `interface Region { String money(long cents); String date(int y, int m, int d); }
enum Regions implements Region {
    DE, US;
    public String money(long cents) { return "" + cents; }
    public String date(int y, int m, int d) { return ""; }
}
class Receipt {
    Receipt(Region r) {}
    String line(long cents, int y, int m, int d) { return ""; }
}`, `checkEq("31.12.2026 12,50 €", new Receipt(Regions.DE).line(1250, 2026, 12, 31), "DE");
checkEq("12/31/2026 $12.50", new Receipt(Regions.US).line(1250, 2026, 12, 31), "US");
checkEq("$0.05", Regions.US.money(5), "cents are padded");
checkEq("03.01.2027", Regions.DE.date(2027, 1, 3), "day and month are padded");
Region iso = new Region() {
    public String money(long c) { return "EUR " + c; }
    public String date(int y, int m, int d) { return y + "-" + m + "-" + d; }
};
checkEq("2027-1-3 EUR 9", new Receipt(iso).line(9, 2027, 1, 3), "a new family needs no edits");`, `interface Region { String money(long cents); String date(int y, int m, int d); }

enum Regions implements Region {
    DE {
        public String money(long c) { return c / 100 + "," + two(c % 100) + " €"; }
        public String date(int y, int m, int d) { return two(d) + "." + two(m) + "." + y; }
    },
    US {
        public String money(long c) { return "$" + c / 100 + "." + two(c % 100); }
        public String date(int y, int m, int d) { return two(m) + "/" + two(d) + "/" + y; }
    };

    static String two(long n) { return n < 10 ? "0" + n : "" + n; }
}

class Receipt {
    private final Region region;
    Receipt(Region r) { region = r; }
    String line(long cents, int y, int m, int d) { return region.date(y, m, d) + " " + region.money(cents); }
}`],
  ['c', 'Matching storage family', 'Given `Orders` and `UnitOfWork`, write `class MemoryStorage implements Storage`. Its products must share state: `orders().add(x)` is pending until `unitOfWork().commit()`; `orders().all()` returns committed items only; `rollback()` drops pending ones. Every call of `orders()` or `unitOfWork()` on one storage works on the same data; two storages are independent.', `import java.util.*;

interface Orders { void add(String o); List<String> all(); }
interface UnitOfWork { void commit(); void rollback(); }
interface Storage { Orders orders(); UnitOfWork unitOfWork(); }

class MemoryStorage implements Storage {
    public Orders orders() {
        List<String> data = new ArrayList<>();
        return new Orders() {
            public void add(String o) { data.add(o); }
            public List<String> all() { return data; }
        };
    }
    public UnitOfWork unitOfWork() {
        return new UnitOfWork() { public void commit() {} public void rollback() {} };
    }
}`, `Storage s = new MemoryStorage();
s.orders().add("tea");
checkEq(List.of(), s.orders().all(), "pending is not visible");
s.unitOfWork().commit();
checkEq(List.of("tea"), s.orders().all(), "visible after commit");
s.orders().add("milk");
s.unitOfWork().rollback();
s.unitOfWork().commit();
checkEq(List.of("tea"), s.orders().all(), "rolled back");
checkEq(List.of(), new MemoryStorage().orders().all(), "storages are independent");`, `import java.util.*;

interface Orders { void add(String o); List<String> all(); }
interface UnitOfWork { void commit(); void rollback(); }
interface Storage { Orders orders(); UnitOfWork unitOfWork(); }

class MemoryStorage implements Storage {
    private final List<String> committed = new ArrayList<>(), pending = new ArrayList<>();

    public Orders orders() {
        return new Orders() {
            public void add(String o) { pending.add(o); }
            public List<String> all() { return List.copyOf(committed); }
        };
    }

    public UnitOfWork unitOfWork() {
        return new UnitOfWork() {
            public void commit() { committed.addAll(pending); pending.clear(); }
            public void rollback() { pending.clear(); }
        };
    }
}`],
  ['c', 'Pick the family once', 'Write `class Themes` with `static Widgets of(String name)`: `"light"` and `"dark"` in any case, surrounding spaces ignored, `null` or blank gives light, anything else throws `IllegalArgumentException`. Light: `button("ok")` → `[ok]`, `link("x")` → `x`. Dark: `*ok*` and `_x_`. `Widgets` is the given interface.', `interface Widgets { String button(String s); String link(String s); }

class Themes {
    static Widgets of(String name) { return null; }
}`, `checkEq("[ok] x", Themes.of("light").button("ok") + " " + Themes.of("light").link("x"), "light");
checkEq("*ok* _x_", Themes.of(" DARK ").button("ok") + " " + Themes.of("Dark").link("x"), "dark, any case, spaces");
checkEq("[a]", Themes.of(null).button("a"), "null gives light");
checkEq("[a]", Themes.of("  ").button("a"), "blank gives light");
boolean bad = false;
try { Themes.of("neon"); } catch (IllegalArgumentException e) { bad = true; }
check(bad, "unknown theme");`, `interface Widgets { String button(String s); String link(String s); }

class Themes {
    private record Skin(String open, String close, String line) implements Widgets {
        public String button(String s) { return open + s + close; }
        public String link(String s) { return line + s + line; }
    }
    private static final Widgets LIGHT = new Skin("[", "]", ""), DARK = new Skin("*", "*", "_");

    static Widgets of(String name) {
        if (name == null || name.isBlank()) return LIGHT;
        return switch (name.strip().toLowerCase(java.util.Locale.ROOT)) {
            case "light" -> LIGHT;
            case "dark" -> DARK;
            default -> throw new IllegalArgumentException("unknown theme: " + name);
        };
    }
}`],
],
'dp-builder': [
  ['m', 'Which problem does the fluent Builder solve?', ['Constructors with many, partly optional parameters', 'Sharing one instance globally', 'Converting interfaces', 'Notifying observers'], 0, 'It gives values names and defaults and creates the object in one step.'],
  ['m', 'What is a telescoping constructor?', ['A constructor that calls itself', 'A constructor with varargs', 'A private constructor', 'A chain of overloads, each adding one more parameter'], 3, 'Readable for two parameters, hopeless for ten.'],
  ['m', 'What is the main defect of the JavaBean style (empty constructor plus setters)?', ['It needs reflection', 'Setters are slow', 'It cannot have defaults', 'The object can be seen in an incomplete state and cannot be immutable'], 3, 'Nothing marks the moment when the object is complete.'],
  ['m', 'What do the builder’s optional methods return?', ['void', 'The product', '`this`, the builder', 'A copy of the product'], 2, 'Returning this allows chaining.'],
  ['m', 'Why is the nested Builder class declared `static`?', ['So there is only one builder', 'So its methods can be static', 'So it can be created without an existing product', 'Because records demand it'], 2, 'A non-static inner class needs an enclosing instance.'],
  ['m', 'Where do required values belong in the classic Java builder?', ['In build(int)', 'In a static field', 'In Javadoc', 'In the builder’s constructor'], 3, 'Then they cannot be forgotten.'],
  ['m', 'Why validate in the product’s constructor and not only in the builder?', ['Constructors are faster', 'Builders cannot throw exceptions', 'No way of creating the product can then skip the checks', 'The compiler requires it'], 2, 'It also checks the copied values, not the still mutable builder.'],
  ['m', 'A product stores `this.cc = b.cc;`. What is the risk?', ['A compile error', 'The list is copied twice', 'The list becomes unmodifiable', 'Later calls on the builder change the finished product'], 3, 'Both objects refer to the same ArrayList.'],
  ['m', 'What does `List.copyOf(list)` return?', ['A view of the list', 'A mutable copy', 'An unmodifiable snapshot that rejects null elements', 'A synchronized list'], 2, 'If the argument is already such a list, it may be returned as is.'],
  ['m', 'What is the Director in the GoF Builder?', ['The object that runs the construction steps on a builder', 'The product', 'The abstract builder', 'The client’s factory'], 0, 'It knows the order of steps but not the output format.'],
  ['m', 'What does the original GoF Builder aim at?', ['Named parameters', 'Immutable objects', 'Object pooling', 'The same construction process producing different representations'], 3, 'For example HTML and Markdown from the same steps.'],
  ['m', 'What does `toBuilder()` offer?', ['A builder pre-filled with the object’s values, for a changed copy', 'Conversion to JSON', 'Access to private fields', 'A deep clone'], 0, 'The original stays unchanged and validation runs again.'],
  ['m', 'How does a staged builder enforce required values?', ['With annotations', 'With assertions', 'Each call returns an interface that offers only the next step', 'With reflection'], 2, 'build() exists only on the last interface.'],
  ['m', 'What does `Builder<T extends Builder<T>>` solve?', ['Null safety', 'Thread safety', 'Serialization', 'Inherited methods returning the subclass’s builder type'], 3, 'Without a self type the chain falls back to the parent type.'],
  ['m', 'Which JDK class is a full builder with an immutable product?', ['`HttpRequest.Builder`', '`ArrayList`', '`Scanner`', '`Iterator`'], 0, 'HttpRequest.newBuilder()…build().'],
  ['m', 'In a Lombok `@Builder` class the field is `private int retries = 3;`. What does the builder use if retries is not set?', ['3', '0', 'null', 'It throws'], 1, 'The initialiser is ignored unless @Builder.Default is present.'],
  ['m', 'What does Lombok’s `@Singular` add?', ['A unique constraint', 'A method to add one element to a collection', 'A singleton', 'A null check'], 1, 'Together with a bulk method, and the result is unmodifiable.'],
  ['m', 'Why does a record with eight components still benefit from a builder?', ['Records are mutable', 'Java has no named or default arguments', 'Records have no constructor', 'Records cannot be validated'], 1, 'The constructor call stays unreadable.'],
  ['m', 'Is a typical fluent builder thread-safe?', ['Yes, always', 'No, it is a mutable object meant for one thread', 'Only if static', 'Only with records'], 1, 'The product is shareable, the builder is not.'],
  ['m', 'A class takes `host`, `port`, `user`, `password` and three flags. What should you look at before writing a builder?', ['Whether some parameters form a value object or an EnumSet', 'Whether the class can be final', 'Whether to use int instead of Integer', 'Whether to make it a singleton'], 0, 'After extracting types the parameter list is often short enough.'],
  ['o', `class Tea {
    final String kind; final int sugar;
    private Tea(Builder b) { kind = b.kind; sugar = b.sugar; }
    static class Builder {
        String kind = "black"; int sugar = 1;
        Builder kind(String k) { kind = k; return this; }
        Builder sugar(int n) { sugar = n; return this; }
        Tea build() { return new Tea(this); }
    }
}
public class Main {
    public static void main(String[] args) {
        Tea t = new Tea.Builder().sugar(0).sugar(2).build();
        System.out.println(t.kind + t.sugar);
    }
}`, ['black2', 'black0', 'null2', 'black1'], 0, 'The default kind remains, and the last call of sugar wins.'],
  ['o', `import java.util.*;

class Box {
    final List<String> items;
    Box(List<String> i) { items = i; }
}
class BoxBuilder {
    private final List<String> items = new ArrayList<>();
    BoxBuilder add(String s) { items.add(s); return this; }
    Box build() { return new Box(items); }
}
public class Main {
    public static void main(String[] args) {
        BoxBuilder b = new BoxBuilder().add("a");
        Box one = b.build();
        Box two = b.add("b").build();
        System.out.println(one.items + " " + two.items);
    }
}`, ['[a] [a, b]', '[a, b] [a, b]', '[a] [b]', '[a, b] [b]'], 1, 'No copy: both boxes and the builder share one list.'],
  ['o', `import java.util.*;

class Box {
    final List<String> items;
    Box(List<String> i) { items = List.copyOf(i); }
}
public class Main {
    public static void main(String[] args) {
        List<String> src = new ArrayList<>(List.of("a"));
        Box one = new Box(src);
        src.add("b");
        String r;
        try { one.items.add("c"); r = "added"; } catch (UnsupportedOperationException e) { r = "refused"; }
        System.out.println(one.items + " " + r);
    }
}`, ['[a, b] refused', '[a, b, c] added', '[a] refused', '[a, c] added'], 2, 'copyOf takes a snapshot that cannot be modified.'],
  ['o', `StringBuilder a = new StringBuilder("x");
StringBuilder b = a.append("y");
b.append("z");
System.out.println(a + " " + (a == b));`, ['xy false', 'xy true', 'xyz false', 'xyz true'], 3, 'append returns this, so both variables name one builder.'],
  ['o', `record P(int x, int y) {
    P withX(int nx) { return new P(nx, y); }
}
public class Main {
    public static void main(String[] args) {
        P p = new P(1, 2);
        p.withX(9);
        P q = p.withX(5);
        System.out.println(p.x() + " " + q.x() + q.y());
    }
}`, ['9 52', '1 52', '5 52', '1 92'], 1, 'withX returns a new object; the ignored result changes nothing.'],
  ['o', `class Req {
    final String url;
    private Req(String u) { url = u; }
    static class Builder {
        private String url;
        Builder url(String u) { url = u; return this; }
        Req build() {
            if (url == null) throw new IllegalStateException("url missing");
            return new Req(url);
        }
    }
}
public class Main {
    public static void main(String[] args) {
        Req.Builder b = new Req.Builder();
        try { b.build(); } catch (IllegalStateException e) { System.out.print(e.getMessage() + ", "); }
        System.out.println(b.url("/x").build().url);
    }
}`, ['url missing, /x', 'url missing, null', '/x', 'null, /x'], 0, 'A failed build leaves the builder usable, so the second attempt succeeds.'],
  ['o', `class Node {
    String name = "";
    Node name(String n) { this.name = n; return this; }
    Node copy() { return new Node().name(name); }
}
public class Main {
    public static void main(String[] args) {
        Node a = new Node().name("a");
        Node b = a.copy().name("b");
        Node c = a.name("c");
        System.out.println(a.name + b.name + c.name);
    }
}`, ['abc', 'aba', 'cbc', 'ccc'], 2, 'copy() makes a new object, name() changes and returns the same one, so a and c are one object.'],
  ['o', `import java.util.*;

abstract class B<T extends B<T>> {
    final List<String> log = new ArrayList<>();
    T add(String s) { log.add(s); return self(); }
    abstract T self();
}
class Sub extends B<Sub> {
    Sub self() { return this; }
    Sub twice(String s) { return add(s).add(s); }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(new Sub().add("a").twice("b").add("c").log);
    }
}`, ['[a, b, c]', '[b, b, c]', 'compile error', '[a, b, b, c]'], 3, 'add returns Sub through the self type, so twice is available in the chain.'],
  ['o', `Locale l = new Locale.Builder().setLanguage("de").setRegion("AT").build();
System.out.println(l + " " + l.toLanguageTag());`, ['de-AT de_AT', 'de_AT de-AT', 'de AT', 'de_AT de_AT'], 1, 'toString uses an underscore, the BCP 47 tag a hyphen.'],
  ['o', `Stream.Builder<String> b = Stream.builder();
b.add("x").add("y");
System.out.print(b.build().count() + " ");
try {
    b.add("z");
    System.out.println("ok");
} catch (IllegalStateException e) {
    System.out.println("closed");
}`, ['2 ok', '3 ok', '2 closed', '0 closed'], 2, 'After build() a Stream.Builder refuses further elements; not every builder can be reused.'],
  ['o', `record Range(int lo, int hi) {
    Range { if (lo > hi) throw new IllegalArgumentException("lo > hi"); }
    static class Builder {
        int lo = 0, hi = 10;
        Builder lo(int v) { lo = v; return this; }
        Builder hi(int v) { hi = v; return this; }
        Range build() { return new Range(lo, hi); }
    }
}
public class Main {
    public static void main(String[] args) {
        System.out.print(new Range.Builder().lo(20).hi(30).build().lo() + " ");
        try { new Range.Builder().lo(20).build(); } catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }
    }
}`, ['20 lo > hi', 'lo > hi', '20 20', '0 lo > hi'], 0, 'The intermediate state lo=20, hi=10 is allowed in the builder; only build() checks.'],
  ['o', `var j = new StringJoiner(", ", "{", "}").setEmptyValue("nothing");
System.out.print(j + " ");
j.add("a").add("b");
System.out.println(j + " " + j.length());`, ['{} {a, b} 6', 'nothing {a, b} 6', 'nothing a, b 4', '{} {a, b} 4'], 1, 'The empty value is used until the first add; length counts prefix, suffix and separators.'],
  ['t', 'Which problems of constructors and setters does Builder solve?', 'With many parameters a constructor call becomes unreadable: positions carry the meaning, two parameters of the same type can be swapped without a compile error, and optional values force either null arguments or a chain of overloads, the telescoping constructor. Setters give names back but create the object first and fill it later, so it can be used while incomplete, and its fields cannot be final.\nA builder collects named values in a separate mutable object and creates the product in one step with build(). The product has only final fields, is validated at that moment, and can be shared between threads. The cost is an extra class of about one method per field.'],
  ['t', 'Write down the structure of a fluent builder and explain each design decision.', 'The product has private final fields and a private constructor that takes the builder. A public static nested class Builder holds the same fields with defaults. It is nested so that it can call the private constructor, and static so that no product instance is needed. Required values are parameters of the builder’s constructor; each optional value has a method that stores it and returns this. build() calls the product’s constructor.\nThe product’s constructor copies collections with List.copyOf and validates its own fields, so no path avoids the rules and later changes to the builder do not reach the product. In a record the compact constructor takes over this part.'],
  ['t', 'How does the GoF Builder differ from the fluent builder of Effective Java?', 'The GoF version separates a construction process from the representation. A director knows the steps, for example title, section, table, end. An abstract builder declares them, and concrete builders turn them into HTML, PDF or plain text. The same director therefore creates different results, and the products need not share a type.\nThe fluent builder has one product and no director; the client plays that role. Its purpose is readable and safe creation with many parameters. SAX-style document writers are close to the first, HttpRequest.newBuilder is the second. In everyday Java conversation, “builder” means the fluent one.'],
  ['t', 'How do you make sure that required values are not forgotten?', 'The simplest way is to take them in the builder’s constructor or in a static entry method, such as Mail.to("b@x"). With one or two required values this is enough and the compiler enforces it. The second way is a check in build(), which throws IllegalStateException and names the missing fields; it is flexible, but an error appears only at run time.\nThe third way is a staged builder. builder() returns an interface with only host(); that returns an interface with only port(); that one offers the optional methods and build(). One private class implements all of them. Forgetting a value does not compile. I use it for APIs with many callers, because it costs one interface per required value.'],
  ['t', 'What can go wrong when a builder is reused after `build()`?', 'If the product took over the builder’s collections without copying, both share them. A further add on the builder then changes the product that was already delivered, although it is supposed to be immutable. The bug is hard to see because each class looks correct on its own. List.copyOf in the product’s constructor solves it.\nReuse as such is then fine and useful, for example to create variants in a test. The second point is state left over from the first use, such as a cc list that keeps growing. Some builders refuse reuse for this reason: Stream.Builder throws IllegalStateException when elements are added after build(). Either behaviour is acceptable if it is documented.'],
  ['t', 'How do records and builders work together?', 'A record gives me the immutable product: fields, accessors, equals, hashCode, toString, and a compact constructor for validation and defensive copies. What it does not give me is named or optional arguments. For more than about four components I nest a static Builder in the record whose build() calls the canonical constructor. The checks remain in one place.\nThe canonical constructor of a record is as accessible as the record itself, so callers can bypass the builder. That is acceptable, since the constructor validates. For a changed copy I add withX methods for one or two fields, or toBuilder() for many. Java does not have a with expression for records in a final release yet.'],
  ['t', 'How does Lombok’s `@Builder` work and what do you watch out for?', 'It is an annotation processor feature that generates a static nested builder class, a static builder() method and build() at compile time. @Singular adds methods for single elements and gives an unmodifiable collection; toBuilder = true adds the copy method. The source stays short, but every developer’s IDE and the build need Lombok.\nPitfalls: field initialisers are ignored without @Builder.Default, so a retry count of 3 becomes 0. No field is required, so null can slip in unless @NonNull or constructor checks are present. @Builder on a class makes an all-args constructor and removes the default one, which breaks JPA and some JSON mappers until I add @NoArgsConstructor and @AllArgsConstructor.'],
  ['t', 'Why do fluent builders and inheritance clash, and how is it solved?', 'A method of the parent builder returns the parent builder type. After calling it in a chain on a child builder, the static type is the parent, and the child’s methods are no longer available: new Child.Builder().parentOption().childOption() does not compile. Overriding every method with a covariant return type works but repeats all of them in every subclass.\nThe usual solution is a recursive type parameter: abstract static class Builder<T extends Builder<T>> with methods that return T via an abstract self(). The subclass passes itself as T and returns this. It is correct but hard to read, so I first ask whether the product hierarchy is really needed; often composition makes both hierarchies unnecessary.'],
  ['t', 'What is the difference between Builder and Factory?', 'A factory hides which class is created. One call with few arguments returns a ready object, and the caller works with an interface. Factory Method and Abstract Factory differ in how the class is chosen. A builder hides how one complex object is put together. The caller usually knows the class and supplies many values over several calls, ending with build().\nThey combine well: HttpClient.newBuilder() is a static factory that returns some builder implementation, and that builder creates the client. My rule: if the variation is the type, a factory; if the variation is the set of parameters, a builder; if neither varies, a constructor.'],
  ['t', 'When would you advise against a builder?', 'For small classes. Point, Money or a pair of ids have two or three clear parameters, and new Point(1, 2) or Money.of(5, "EUR") says everything. A builder there adds a class, more lines at each call, and moves the detection of a missing value from the compiler to run time.\nI also look at why the parameter list is long. Often several parameters belong together, such as street, city and zip, and want to be a record of their own; many booleans become an EnumSet of options. Sometimes the class simply does too much. After such refactorings the constructor is short again. In internal code with all callers under control, that is better than a builder that hides the smell.'],
  ['c', 'Query builder', 'Write `class Query` with `static Query from(String table)`, chainable `select(String... cols)`, `where(String cond)` (several are joined with ` AND `), `orderBy(String col)`, `limit(int n)` and `String build()`. Default columns: `*`. Clause order is fixed, whatever the call order. `limit` below 1 throws `IllegalArgumentException`.', `class Query {
    static Query from(String table) { return new Query(); }
    Query select(String... cols) { return this; }
    Query where(String cond) { return this; }
    Query orderBy(String col) { return this; }
    Query limit(int n) { return this; }
    String build() { return ""; }
}`, `checkEq("SELECT * FROM users", Query.from("users").build(), "defaults");
checkEq("SELECT id, name FROM users WHERE age > 18 AND active = true ORDER BY name LIMIT 5",
    Query.from("users").limit(5).orderBy("name").where("age > 18").where("active = true").select("id", "name").build(), "any call order");
Query q = Query.from("t").where("a = 1");
q.build();
checkEq("SELECT * FROM t WHERE a = 1", q.build(), "build twice");
boolean bad = false;
try { Query.from("t").limit(0); } catch (IllegalArgumentException e) { bad = true; }
check(bad, "limit must be positive");`, `import java.util.*;

class Query {
    private final String table;
    private final List<String> conds = new ArrayList<>();
    private String cols = "*", order;
    private int limit;

    private Query(String table) { this.table = table; }

    static Query from(String table) { return new Query(table); }
    Query select(String... c) { cols = String.join(", ", c); return this; }
    Query where(String cond) { conds.add(cond); return this; }
    Query orderBy(String col) { order = col; return this; }
    Query limit(int n) {
        if (n < 1) throw new IllegalArgumentException("limit: " + n);
        limit = n;
        return this;
    }

    String build() {
        StringBuilder sb = new StringBuilder("SELECT ").append(cols).append(" FROM ").append(table);
        if (!conds.isEmpty()) sb.append(" WHERE ").append(String.join(" AND ", conds));
        if (order != null) sb.append(" ORDER BY ").append(order);
        if (limit > 0) sb.append(" LIMIT ").append(limit);
        return sb.toString();
    }
}`],
  ['c', 'Immutable order with toBuilder', 'Write `final class Order` with accessors `id()`, `items()`, `express()`, a nested `static class Builder` (`Builder(String id)`, `item(String)`, `express(boolean)`, `build()`) and `Builder toBuilder()`. `build()` throws `IllegalStateException` without items. Built orders never change when the builder is used further, and `items()` is unmodifiable.', `import java.util.*;

final class Order {
    private String id; private List<String> items; private boolean express;
    String id() { return id; }
    List<String> items() { return items; }
    boolean express() { return express; }
    Builder toBuilder() { return new Builder(id); }
    static class Builder {
        private final Order o = new Order();
        Builder(String id) { o.id = id; o.items = new ArrayList<>(); }
        Builder item(String i) { o.items.add(i); return this; }
        Builder express(boolean e) { o.express = e; return this; }
        Order build() { return o; }
    }
}`, `Order.Builder b = new Order.Builder("A1").item("tea");
Order one = b.build();
Order two = b.item("milk").express(true).build();
checkEq(List.of("tea"), one.items(), "first order unchanged");
check(!one.express() && two.express(), "flag not shared");
Order three = one.toBuilder().item("cake").build();
checkEq("A1", three.id(), "id copied");
checkEq(List.of("tea", "cake"), three.items(), "toBuilder keeps items");
checkEq(List.of("tea"), one.items(), "original intact");
boolean ro = false, empty = false;
try { one.items().add("x"); } catch (UnsupportedOperationException e) { ro = true; }
try { new Order.Builder("B").build(); } catch (IllegalStateException e) { empty = true; }
check(ro, "items() is unmodifiable");
check(empty, "needs an item");`, `import java.util.*;

final class Order {
    private final String id;
    private final List<String> items;
    private final boolean express;

    private Order(Builder b) {
        id = b.id;
        items = List.copyOf(b.items);
        express = b.express;
        if (items.isEmpty()) throw new IllegalStateException("order " + id + " has no items");
    }

    String id() { return id; }
    List<String> items() { return items; }
    boolean express() { return express; }

    Builder toBuilder() {
        Builder b = new Builder(id).express(express);
        items.forEach(b::item);
        return b;
    }

    static class Builder {
        private final String id;
        private final List<String> items = new ArrayList<>();
        private boolean express;

        Builder(String id) { this.id = id; }
        Builder item(String i) { items.add(i); return this; }
        Builder express(boolean e) { express = e; return this; }
        Order build() { return new Order(this); }
    }
}`],
  ['c', 'Staged endpoint builder', 'Complete the staged builder: `Endpoint.builder().host("h").port(80)` must give an `Options` with `path(String)` (default `/`, a missing leading slash is added) and `build()`. `Endpoint.toString()` gives `host:port/path`. A port outside 1–65535 throws `IllegalArgumentException` in `port`.', `class Endpoint {
    interface NeedsHost { NeedsPort host(String h); }
    interface NeedsPort { Options port(int p); }
    interface Options { Options path(String p); Endpoint build(); }

    static NeedsHost builder() { return h -> p -> null; }
}`, `checkEq("api:80/", Endpoint.builder().host("api").port(80).build().toString(), "default path");
checkEq("api:8080/v1", Endpoint.builder().host("api").port(8080).path("v1").build().toString(), "slash added");
checkEq("api:65535/x", Endpoint.builder().host("api").port(65535).path("/x").build().toString(), "slash kept");
int bad = 0;
for (int p : new int[] {0, -1, 65536}) try { Endpoint.builder().host("h").port(p); } catch (IllegalArgumentException e) { bad++; }
checkEq(3, bad, "port range");`, `class Endpoint {
    interface NeedsHost { NeedsPort host(String h); }
    interface NeedsPort { Options port(int p); }
    interface Options { Options path(String p); Endpoint build(); }

    private final String text;
    private Endpoint(String text) { this.text = text; }
    @Override public String toString() { return text; }

    static NeedsHost builder() { return new Steps(); }

    private static class Steps implements NeedsHost, NeedsPort, Options {
        private String host, path = "/";
        private int port;
        public NeedsPort host(String h) { host = h; return this; }
        public Options port(int p) {
            if (p < 1 || p > 65535) throw new IllegalArgumentException("port: " + p);
            port = p;
            return this;
        }
        public Options path(String p) { path = p.startsWith("/") ? p : "/" + p; return this; }
        public Endpoint build() { return new Endpoint(host + ":" + port + path); }
    }
}`],
],
'dp-prototype': [
  ['m', 'What is the intent of Prototype?', ['Create new objects by copying a configured instance', 'Create families of objects', 'Limit the number of instances', 'Separate steps from representation'], 0, 'The instance itself is the template.'],
  ['m', 'Which situation calls for Prototype?', ['A class with two parameters', 'You need exactly one object', 'You need to observe changes', 'You hold a base-type reference and need another object like it'], 3, 'The client does not know the concrete class, but the object does.'],
  ['m', 'What does `Object.clone()` do?', ['Calls the no-arg constructor and copies fields', 'Makes a deep copy', 'Serialises and reads back', 'Allocates an object of the run-time class and copies the fields without a constructor'], 3, 'It is a native field-by-field copy.'],
  ['m', 'What happens if a class calls `super.clone()` but does not implement `Cloneable`?', ['Compile error', 'It returns null', 'CloneNotSupportedException', 'It returns this'], 2, 'Cloneable is a marker that changes the behaviour of Object.clone().'],
  ['m', 'How many methods does the interface `Cloneable` declare?', ['One: clone()', 'Two', 'None', 'It is a class'], 2, 'So you cannot call clone() through a Cloneable reference.'],
  ['m', 'What does a shallow copy do with a `List` field?', ['Copies the list', 'Sets it to null', 'Makes it unmodifiable', 'Copies the reference, so both objects share the list'], 3, 'Changes through one object are visible in the other.'],
  ['m', 'Which field needs no copying in a deep copy?', ['`ArrayList<String>`', '`int[]`', '`LocalDate`', '`StringBuilder`'], 2, 'Immutable objects can be shared safely.'],
  ['m', 'Why do `clone()` and `final` fields conflict?', ['A mutable part cannot be reassigned after super.clone()', 'final fields are not copied', 'clone() removes final', 'The JVM forbids it'], 0, 'The repair c.items = new ArrayList<>(items) does not compile for a final field.'],
  ['m', 'Which way of copying does Effective Java recommend?', ['Implementing Cloneable', 'Serialization', 'Copy constructor or copy factory', 'BeanUtils.copyProperties'], 2, 'Effective Java, item 13: ordinary constructors keep invariants and final fields.'],
  ['m', 'What can `new TreeSet<>(hashSet)` do that `clone()` cannot?', ['Copy into a different implementation', 'Copy the elements deeply', 'Avoid allocation', 'Keep the run-time class'], 0, 'Conversion constructors accept any collection.'],
  ['m', 'What does a copy constructor alone lack?', ['Support for final fields', 'Validation', 'Access to private fields', 'Dynamic dispatch on the run-time class'], 3, 'new Orc(x) names the class; an abstract copy() method adds the dispatch.'],
  ['m', 'A subclass forgets to override `copy()`. What happens?', ['The copy has the parent’s class and loses the subclass state', 'CloneNotSupportedException', 'It does not compile in any case', 'A deep copy is made'], 0, 'Unless the parent method is abstract, the inherited version is used.'],
  ['m', 'How should a prototype registry treat objects?', ['Store and return the same object', 'Copy only on registration', 'Copy on registration and on every request', 'Keep weak references'], 2, 'Otherwise callers could change the prototype.'],
  ['m', 'Why use an `IdentityHashMap` when deep-copying a graph?', ['It is sorted', 'It is thread-safe', 'It allows null', 'Different nodes may be equal, but each needs its own copy'], 3, 'The key is the object itself, not its value.'],
  ['m', 'When must the new node be put into the “seen” map?', ['After all children have been copied', 'Before following its references', 'Only if it has children', 'At the end of the copy'], 1, 'Otherwise a cycle recurses until the stack overflows.'],
  ['m', 'What does `int[][] b = a.clone();` give you?', ['A complete deep copy', 'A new outer array with the same row objects', 'The same array', 'A compile error'], 1, 'The rows are references and are shared.'],
  ['m', 'Where does Effective Java accept `clone()`?', ['For entities', 'For arrays', 'For records', 'For collections'], 1, 'Array clone is public, typed and throws no checked exception.'],
  ['m', 'What is lost when copying through Java serialization?', ['Private fields', 'transient fields', 'Lists', 'Strings'], 1, 'They come back with default values; constructors do not run either.'],
  ['m', 'What does `@Scope("prototype")` mean in Spring?', ['The bean is cloned', 'A new instance is created for every lookup', 'One instance per session', 'The bean is lazy'], 1, 'It is only a namesake of the pattern.'],
  ['m', 'A prototype-scoped bean is injected into a singleton’s constructor. How many instances does the singleton use?', ['One for its entire life', 'A new one per method call', 'One per thread', 'None'], 0, 'Injection happens once; use ObjectProvider for fresh ones.'],
  ['o', `int[] a = {1, 2, 3};
int[] b = a, c = a.clone();
a[0] = 9;
System.out.println(b[0] + " " + c[0]);`, ['9 1', '1 1', '9 9', '1 9'], 0, 'b is the same array, c is an independent copy.'],
  ['o', `int[][] a = {{1}, {2}};
int[][] b = a.clone();
b[0][0] = 7;
b[1] = new int[] {8};
System.out.println(a[0][0] + " " + a[1][0]);`, ['1 2', '7 2', '7 8', '1 8'], 1, 'The row is shared, but replacing a row in the outer copy does not touch the original.'],
  ['o', `import java.util.*;

class Bag implements Cloneable {
    int size = 1;
    List<String> items = new ArrayList<>();
    public Bag clone() {
        try { return (Bag) super.clone(); } catch (CloneNotSupportedException e) { throw new AssertionError(e); }
    }
}
public class Main {
    public static void main(String[] args) {
        Bag a = new Bag(), b = a.clone();
        b.size = 5;
        b.items.add("x");
        System.out.println(a.size + " " + a.items);
    }
}`, ['5 [x]', '1 []', '1 [x]', '5 []'], 2, 'The int was copied, the list is shared.'],
  ['o', `class A implements Cloneable {
    A() { System.out.print("ctor "); }
    public A clone() {
        try { return (A) super.clone(); } catch (CloneNotSupportedException e) { return null; }
    }
}
public class Main {
    public static void main(String[] args) {
        A a = new A();
        A b = a.clone();
        System.out.println(b != a);
    }
}`, ['ctor ctor true', 'ctor false', 'ctor null', 'ctor true'], 3, 'clone() makes a new object without running a constructor.'],
  ['o', `class A {
    Object copy() throws CloneNotSupportedException { return super.clone(); }
}
public class Main {
    public static void main(String[] args) {
        try {
            System.out.println(new A().copy() != null);
        } catch (CloneNotSupportedException e) {
            System.out.println("CNSE");
        }
    }
}`, ['CNSE', 'true', 'false', 'null'], 0, 'A does not implement Cloneable.'],
  ['o', `abstract class M {
    abstract M copy();
}
class Orc extends M {
    M copy() { return new Orc(); }
}
class Boss extends Orc {
}
public class Main {
    public static void main(String[] args) {
        M m = new Boss();
        System.out.println(m.copy().getClass().getSimpleName());
    }
}`, ['Boss', 'M', 'Orc', 'ClassCastException'], 2, 'Boss inherits Orc.copy(), so the copy loses its class.'],
  ['o', `List<int[]> a = List.of(new int[] {1});
List<int[]> b = new ArrayList<>(a);
b.get(0)[0] = 4;
b.add(new int[] {5});
System.out.println(a.get(0)[0] + " " + a.size());`, ['1 1', '4 1', '4 2', '1 2'], 1, 'The new list is independent, its elements are the same arrays.'],
  ['o', `import java.util.*;

record Team(String name, List<String> members) {}
public class Main {
    public static void main(String[] args) {
        List<String> m = new ArrayList<>(List.of("ann"));
        Team a = new Team("x", m);
        Team b = new Team(a.name(), a.members());
        b.members().add("bob");
        System.out.println(a.members() + " " + a.equals(b));
    }
}`, ['[ann] false', '[ann] true', '[ann, bob] false', '[ann, bob] true'], 3, 'Copying a record by its components is shallow: both teams hold one list.'],
  ['o', `class P implements Cloneable {
    final int[] data = {1, 2};
    public P clone() {
        try { return (P) super.clone(); } catch (CloneNotSupportedException e) { throw new AssertionError(e); }
    }
}
public class Main {
    public static void main(String[] args) {
        P a = new P(), b = a.clone();
        System.out.println((a.data == b.data) + " " + (a == b));
    }
}`, ['true false', 'false false', 'true true', 'false true'], 0, 'Two objects share the array, and final would prevent a repair.'],
  ['o', `ArrayList<StringBuilder> a = new ArrayList<>();
a.add(new StringBuilder("x"));
@SuppressWarnings("unchecked")
ArrayList<StringBuilder> b = (ArrayList<StringBuilder>) a.clone();
b.get(0).append("y");
b.remove(0);
System.out.println(a);`, ['[x]', '[xy]', '[]', '[x, y]'], 1, 'ArrayList.clone() copies the list, not the elements.'],
  ['o', `import java.util.*;

class Node {
    Node other;
    Node copy(Map<Node, Node> seen) {
        Node c = seen.get(this);
        if (c != null) return c;
        c = new Node();
        seen.put(this, c);
        if (other != null) c.other = other.copy(seen);
        return c;
    }
}
public class Main {
    public static void main(String[] args) {
        Node a = new Node(), b = new Node();
        a.other = b;
        b.other = a;
        Map<Node, Node> seen = new IdentityHashMap<>();
        Node c = a.copy(seen);
        System.out.println(seen.size() + " " + (c.other.other == c) + " " + (c.other == b));
    }
}`, ['2 true true', '1 true false', '2 true false', '2 false false'], 2, 'Two nodes are copied, the cycle is closed among the copies, and the original b is not used.'],
  ['o', `import java.io.*;

class S implements Serializable {
    int a = 1;
    transient int b = 2;
}
public class Main {
    public static void main(String[] args) throws Exception {
        S s = new S();
        s.a = 10;
        s.b = 20;
        var out = new ByteArrayOutputStream();
        new ObjectOutputStream(out).writeObject(s);
        S c = (S) new ObjectInputStream(new ByteArrayInputStream(out.toByteArray())).readObject();
        System.out.println(c.a + " " + c.b);
    }
}`, ['10 20', '10 2', '1 2', '10 0'], 3, 'transient fields get the default 0, not the initialiser’s value, because no constructor of S runs.'],
  ['t', 'Explain the Prototype pattern and give two situations where it fits.', 'Prototype creates new objects by copying an existing, configured one. The prototype type declares copy(), each concrete class implements it, and the client copies without knowing the class. In Java I write an abstract copy() whose implementations call a copy constructor.\nIt fits, first, when only a base-type reference is available: a drawing editor that duplicates the selected shape cannot call new Circle because it does not know that it is a circle. Second, when setup is expensive or variants differ only in data: a game keeps twenty configured monsters in a registry and spawns copies, with no subclass for each kind. If objects are immutable, sharing them is even simpler.'],
  ['t', 'What is the difference between a shallow and a deep copy? How do you decide?', 'A shallow copy duplicates the object’s fields. Primitives are independent, but reference fields point to the same objects as before, so both copies share lists, arrays and children. A deep copy also duplicates the mutable objects behind the references, and theirs in turn.\nI decide field by field. Immutable values such as String or LocalDate can be shared. Mutable parts that the object owns, such as an item list, must be copied, including mutable elements. References to things it does not own, such as a parent or a shared cache, normally stay shared. A shallow copy is therefore correct if all parts are immutable, and that is a good reason to make them so.'],
  ['t', 'Why is `Cloneable` considered broken?', 'The interface declares no method, so a Cloneable reference does not let you call clone(); instead it changes how Object.clone() behaves, which is a very unusual use of an interface. clone() is protected in Object, throws a checked exception, and returns Object unless overridden with a covariant type.\nIt creates objects without a constructor, so invariants are not checked. The copy is shallow, and repairing mutable parts afterwards is impossible for final fields. Everything also depends on every class in the hierarchy calling super.clone(): if one uses new, subclasses get the wrong class. Effective Java therefore recommends copy constructors or factories and accepts clone() only for arrays.'],
  ['t', 'How do you write a correct `copy()` for a class hierarchy?', 'The base class gets a protected copy constructor that copies its own fields, deep where they are mutable, and an abstract copy(). Each concrete class has a private copy constructor that calls super(other) and copies its additional fields, and it implements copy() as return new Orc(this), with Orc as the return type.\nDynamic dispatch selects the right class, constructors keep the invariants, and final fields work. The typical mistake is a new subclass of a concrete class that inherits copy() and is reduced to its parent. I avoid it by making leaf classes final, and a parameterised test asserts for all types that x.copy().getClass() == x.getClass() and that the copy equals but is not the original.'],
  ['t', 'How do you deep-copy an object graph that contains cycles?', 'A simple recursion would never end, because the child copies its parent again. The recursion needs a memory: a map from original to copy. For each node I first look it up; if it is present I return the known copy. Otherwise I create an empty copy, put it in the map immediately, and only then copy the neighbours recursively. A cycle then finds the entry and stops.\nThe map must be an IdentityHashMap, since two different nodes may be equal. It also keeps the shape: an object reachable by two paths is copied once. For very deep graphs I replace the recursion by a queue to avoid a StackOverflowError. Java serialization uses the same idea with handles.'],
  ['t', 'What does a prototype registry offer compared with a factory with a switch?', 'In the factory each kind is code: a branch that calls a constructor with certain values. In the registry each kind is an object: a configured instance stored under a name, and creation means copying it. New kinds can be added while the program runs, for example from a file or an editor, without a new class or a new release.\nThe costs are a correct copy method and care with mutability. The registry must copy an object when it is registered, otherwise the one who registered it can still change it, and copy again when handing it out. For kinds that differ in behaviour and not only in data, a factory or strategy objects are more suitable.'],
  ['t', 'Is copying by serialization a good idea?', 'It is convenient, because it copies the whole graph, including cycles, with a few lines, and Commons Lang has a ready method. But every class in the graph must be Serializable, transient fields are lost, constructors and their checks do not run, and it costs a multiple of the time and memory of a normal copy. Reading serialised data from outside is also a known security risk, though not for bytes you have just written.\nA JSON round trip avoids Serializable but loses subtype information and fails on cycles. I accept both in tests. In production I write copy constructors or let MapStruct generate the mapping, which is type-checked and fast.'],
  ['t', 'How does Spring’s prototype scope relate to the pattern?', 'Only by name. For a prototype-scoped bean the container creates a new object at every lookup: it runs the constructor and injects the dependencies as described in the bean definition. No existing instance is copied and no state carries over. The pattern copies a configured object, including its current state.\nIn practice the scope has two traps. If a prototype bean is injected into a singleton, injection happens once, so the singleton keeps one instance; I use ObjectProvider or a @Lookup method for a new one each time. And the container does not track prototype beans after creation, so @PreDestroy is not called and I must close resources myself.'],
  ['t', 'What do immutable objects change about this pattern?', 'They remove most of it. A copy is needed because two owners might change the same object. If nobody can change it, sharing the reference is safe, costs nothing and is thread-safe, so the prototype can be handed out directly. Variants are created with withX methods or toBuilder(), which build a new object and share the unchanged parts.\nIn Java, a record with immutable components is the easy way; collections go through List.copyOf in the compact constructor. Prototype with real copies remains useful for objects that must be mutable, such as editor elements, game objects or simulation states, and for legacy classes that I cannot change.'],
  ['t', 'How do you copy arrays and collections correctly in Java?', 'For a one-dimensional array of primitives, a.clone() or Arrays.copyOf gives a complete copy. An array of objects, and this includes int[][], is copied only at the first level: the rows are the same objects. For a real copy I clone each row, for example Arrays.stream(grid).map(int[]::clone).toArray(int[][]::new).\nFor collections I use the copy constructors, new ArrayList<>(list), or List.copyOf for an unmodifiable snapshot. Both copy the references, not the elements. If the elements are mutable, I map over them: list.stream().map(Item::copy).toList(). List.copyOf and Map.copyOf reject nulls, and Map.copyOf and Set.copyOf do not keep the order.'],
  ['c', 'Shapes that copy themselves', 'Complete the hierarchy: `abstract class Shape { int x, y; abstract Shape copy(); }`, `Circle(int x, int y, int r)`, `Poly(int x, int y, List<int[]> points)`. `copy()` must keep the class and all state and be **deep** for `points` (list and arrays), including the list given to the constructor. Write `static List<Shape> Shapes.copyAll(List<Shape>)`.', `import java.util.*;

abstract class Shape {
    int x, y;
    Shape(int x, int y) { this.x = x; this.y = y; }
    abstract Shape copy();
}
class Circle extends Shape {
    int r;
    Circle(int x, int y, int r) { super(x, y); this.r = r; }
    Shape copy() { return this; }
}
class Poly extends Shape {
    final List<int[]> points;
    Poly(int x, int y, List<int[]> points) { super(x, y); this.points = points; }
    Shape copy() { return new Poly(x, y, points); }
}
class Shapes {
    static List<Shape> copyAll(List<Shape> in) { return new ArrayList<>(in); }
}`, `List<int[]> pts = new ArrayList<>(List.of(new int[] {1, 1}, new int[] {2, 2}));
Poly p = new Poly(0, 0, pts);
pts.get(0)[0] = 50;
pts.clear();
checkEq(2, p.points.size(), "constructor copies the list");
checkEq(1, p.points.get(0)[0], "constructor copies the points");
Circle c = new Circle(3, 4, 5);
List<Shape> all = Shapes.copyAll(List.of(p, c));
check(all.get(0) instanceof Poly && all.get(1) instanceof Circle, "classes kept");
Circle c2 = (Circle) all.get(1);
check(c2 != c && c2.x == 3 && c2.y == 4 && c2.r == 5, "circle state");
((Poly) all.get(0)).points.get(1)[1] = 99;
checkEq(2, p.points.get(1)[1], "deep copy of points");
all.get(0).x = 7;
checkEq(0, p.x, "position independent");`, `import java.util.*;

abstract class Shape {
    int x, y;
    Shape(int x, int y) { this.x = x; this.y = y; }
    abstract Shape copy();
}

class Circle extends Shape {
    int r;
    Circle(int x, int y, int r) { super(x, y); this.r = r; }
    @Override Circle copy() { return new Circle(x, y, r); }
}

class Poly extends Shape {
    final List<int[]> points = new ArrayList<>();
    Poly(int x, int y, List<int[]> pts) {
        super(x, y);
        for (int[] p : pts) points.add(p.clone());
    }
    @Override Poly copy() { return new Poly(x, y, points); }
}

class Shapes {
    static List<Shape> copyAll(List<Shape> in) {
        List<Shape> out = new ArrayList<>();
        for (Shape s : in) out.add(s.copy());
        return out;
    }
}`],
  ['c', 'Copy a graph with cycles', 'Write `static Person People.deepCopy(Person p)` for `class Person { String name; List<Person> friends }`. The copy must have the same shape: cycles stay cycles, a person reachable by two paths is copied once, and no original object appears in it.', `import java.util.*;

class Person {
    String name;
    List<Person> friends = new ArrayList<>();
    Person(String name) { this.name = name; }
}
class People {
    static Person deepCopy(Person p) {
        Person c = new Person(p.name);
        c.friends = p.friends;
        return c;
    }
}`, `Person ann = new Person("ann"), bob = new Person("bob"), cy = new Person("cy");
ann.friends.addAll(List.of(bob, cy));
bob.friends.add(ann);
bob.friends.add(cy);
Person a = People.deepCopy(ann);
Person b = a.friends.get(0), c = a.friends.get(1);
check(a != ann && b != bob && c != cy, "new objects");
checkEq("ann bob cy", a.name + " " + b.name + " " + c.name, "names");
check(b.friends.get(0) == a, "cycle closes on the copy");
check(b.friends.get(1) == c, "shared friend copied once");
c.friends.add(a);
checkEq(0, cy.friends.size(), "original untouched");
check(People.deepCopy(null) == null, "null");`, `import java.util.*;

class Person {
    String name;
    List<Person> friends = new ArrayList<>();
    Person(String name) { this.name = name; }
}

class People {
    static Person deepCopy(Person p) { return copy(p, new IdentityHashMap<>()); }

    private static Person copy(Person p, Map<Person, Person> seen) {
        if (p == null) return null;
        Person c = seen.get(p);
        if (c != null) return c;
        c = new Person(p.name);
        seen.put(p, c);
        for (Person f : p.friends) c.friends.add(copy(f, seen));
        return c;
    }
}`],
  ['c', 'Template registry', 'Write `class Templates` for `class Doc { String title; List<String> lines; }`: `void save(String name, Doc d)` and `Doc create(String name, String title)`, which returns a copy with the new title. Changing a saved or created document must never affect the template. An unknown name throws `java.util.NoSuchElementException`.', `import java.util.*;

class Doc {
    String title;
    List<String> lines = new ArrayList<>();
}
class Templates {
    private final Map<String, Doc> map = new HashMap<>();
    void save(String name, Doc d) { map.put(name, d); }
    Doc create(String name, String title) {
        Doc d = map.get(name);
        d.title = title;
        return d;
    }
}`, `Templates t = new Templates();
Doc d = new Doc();
d.title = "raw";
d.lines.add("Dear …");
t.save("letter", d);
d.lines.add("changed later");
Doc a = t.create("letter", "A");
a.lines.add("only in A");
Doc b = t.create("letter", "B");
checkEq(List.of("Dear …"), b.lines, "template unchanged");
checkEq("A B raw", a.title + " " + b.title + " " + d.title, "titles");
boolean none = false;
try { t.create("memo", "x"); } catch (NoSuchElementException e) { none = true; }
check(none, "unknown template");`, `import java.util.*;

class Doc {
    String title;
    List<String> lines = new ArrayList<>();
    Doc() {}
    Doc(Doc o) { title = o.title; lines = new ArrayList<>(o.lines); }
}

class Templates {
    private final Map<String, Doc> map = new HashMap<>();

    void save(String name, Doc d) { map.put(name, new Doc(d)); }

    Doc create(String name, String title) {
        Doc p = map.get(name);
        if (p == null) throw new NoSuchElementException(name);
        Doc c = new Doc(p);
        c.title = title;
        return c;
    }
}`],
],
};
