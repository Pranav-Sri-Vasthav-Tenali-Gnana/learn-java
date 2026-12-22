import { lesson } from '../mk.js';
export default {
'dp-singleton': lesson({
  min: 24,
  learn: ['State the intent of Singleton and the two promises it makes: one instance, one global access point', 'Write all six Java forms: eager, static block, synchronized, double-checked locking, Bill Pugh holder, enum', 'Explain why double-checked locking is broken without `volatile`', 'Break a singleton with reflection, serialization and cloning, and defend against each', 'Choose the right form in an interview and justify it in two sentences', 'Explain why a DI container’s singleton scope usually replaces the pattern'],
  met: ['Instances', 'Lazy', 'Locks per call'],
  boxes: [['caller', 'Callers', 'user', 'getInstance()'], ['cls', 'Singleton class', 'code', 'private constructor'], ['guard', 'Creation guard', 'lock', 'lock or class init'], ['inst', 'The instance', 'chip', 'one per class loader']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'MEMORY', c: ['Config.INSTANCE → null', 'private Config()  // nobody else may call new'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How do you guarantee that a class has exactly one instance?',
      p: ['Some objects should exist once: the registry of loaded plug-ins, a metrics recorder, a cache shared by the whole process. If two parts of the program each write `new MetricsRegistry()`, each gets its own counters and the totals are wrong, with no error anywhere. A comment saying “please create only one” does not survive the second developer.',
        '**Singleton** is the Gang of Four pattern for this. It is also the most asked pattern in Java interviews, because a ten-line answer touches class loading, the memory model, reflection and serialization. This lesson builds six versions in order, shows exactly what is wrong with each, and ends with the question that matters more: should this be a singleton at all?'],
      c: ['key', 'Singleton makes two promises: only one instance exists, and there is one well-known way to reach it.'], on: ['caller'], bad: ['inst'], note: 'new MetricsRegistry() in two places → two sets of counters → wrong totals', m: ['2', '—', '0'], hub: [['py', 'dp-singleton'], ['sys', 'creational-patterns']] },
    { tag: 'THEORY', n: 'Three parts', h: 'Theory: private constructor, static field, static accessor',
      p: ['Every classic version has the same three parts. A **private constructor** stops other classes from calling `new`; without any declared constructor javac would add an accessible default one. A **private static field** holds the instance. A **public static method**, by convention `getInstance()`, returns it. The versions differ only in *when* the field is filled and *what protects* that moment from two threads.',
        'A private constructor also means the class cannot usefully be subclassed from outside, since a subclass constructor must call `super(…)`. Declare the class `final` to say so openly. And note the scope of the promise: static fields belong to a class, and a class is identified by its name **plus its class loader**. Two web applications in one Tomcat that each bundle the jar get two “singletons”.'],
      c: ['warn', 'The guarantee is one instance per class loader, not one per machine and not even one per JVM.'], on: ['cls', 'inst'], f: [['caller', 'cls', 'good', 'getInstance()'], ['cls', 'inst', 'good', 'returns']], note: 'private Config() {}   ·   private static Config instance;   ·   public static Config getInstance()', m: ['1', '—', '0'] },
    { tag: 'SOLUTION', n: '1. Eager', h: 'Form 1: eager initialisation is correct and usually enough',
      p: ['`private static final Config INSTANCE = new Config();` creates the object when the class is **initialised**. The JVM runs a class’s static initialiser exactly once, under an internal lock, and every thread that uses the class afterwards sees the finished result (JLS 12.4.2). So this version is thread-safe without a single keyword from you.',
        'The usual criticism is that it is “not lazy”. That is weaker than it sounds: class initialisation itself is lazy, triggered by the first static method call, static field access or `new`. The object is created early only if someone touches the class for a different reason, such as calling another static method on it. The real drawbacks are that you cannot pass arguments and that an exception in the constructor surfaces as `ExceptionInInitializerError`.'],
      c: ['tip', 'If the constructor is cheap, eager initialisation is the simplest correct answer.'], on: ['cls', 'inst', 'guard'], o: { mem: { c: ['<clinit>: INSTANCE = new Config()   // runs once, under the class init lock', 'later: getInstance() just reads a final field'], hl: [0] } }, note: 'private static final Config INSTANCE = new Config();', m: ['1', 'by class', '0'], hub: [] },
    { tag: 'CONCEPT', n: '2. Static block', h: 'Form 2: a static block adds exception handling, nothing else',
      p: ['A field initialiser is a single expression, so it cannot catch a checked exception. If the constructor reads a file and declares `IOException`, the eager one-liner does not compile. Moving the assignment into `static { try { INSTANCE = new Config(); } catch (IOException e) { throw new IllegalStateException(e); } }` solves that. The timing and the thread safety are identical to form 1.',
        'Think about what the failure looks like. The first caller gets `ExceptionInInitializerError` with your exception as cause. The class is then marked erroneous, and every later caller gets `NoClassDefFoundError: Could not initialize class Config`, which hides the original reason. When you see that message in production, search the log **upwards** for the first error.'],
      c: ['warn', 'A singleton whose static initialiser fails once is unusable until the class is loaded again.'], on: ['cls'], bad: ['inst'], o: { mem: { c: ['1st call → ExceptionInInitializerError (cause: your exception)', '2nd call → NoClassDefFoundError: Could not initialize class Config'], hl: [1] } }, note: 'static { try { INSTANCE = new Config(); } catch (IOException e) { throw new IllegalStateException(e); } }', m: ['0 or 1', 'by class', '0'] },
    { tag: 'PROBLEM', n: 'Naive lazy', h: 'The naive lazy version creates two instances under load',
      p: ['To delay creation, beginners write `if (instance == null) instance = new Config(); return instance;`. With one thread it works. With two, both can read `null` before either has written the field. Both construct, both assign, and the two callers walk away holding **different** objects. The race window is as long as the constructor, so an expensive constructor makes the bug more likely, not less.',
        'This is a **check-then-act** race: the check and the action are separate steps and nothing makes them atomic. Tests rarely show it, because it can only happen during the very first calls. There is a second, quieter defect: without any synchronization there is no happens-before edge, so another thread may see the reference but stale values in the object’s non-final fields.'],
      c: ['warn', 'Never answer an interview with the unsynchronized lazy version without naming the race yourself.'], bad: ['guard', 'inst'], o: { mem: { c: ['T1: instance == null → true', 'T2: instance == null → true', 'T1: instance = Config#1, returns #1', 'T2: instance = Config#2, returns #2'], hl: [2, 3] } }, note: 'if (instance == null) instance = new Config();   // check-then-act, not atomic', m: ['2', 'yes', '0'] },
    { tag: 'SOLUTION', n: '3. Synchronized', h: 'Form 3: a synchronized accessor is correct but locks for ever',
      p: ['Adding one word, `public static synchronized Config getInstance()`, fixes both defects. The method locks the `Config.class` object, so only one thread at a time runs the check and the assignment, and the unlock/lock pair makes the finished object visible to the next thread. It is short, obviously correct and truly lazy.',
        'The cost is that the lock protects something that happens once, yet every later call still acquires it. Uncontended, that is some tens of nanoseconds at most. Contended, when many threads fetch the instance in a hot path, they queue one behind the other. For something called a few times per request this does not matter. The remaining forms exist to remove the lock from the common path.'],
      c: ['key', 'The synchronized accessor is right; its only sin is paying for the first call on every call.'], on: ['guard', 'inst'], f: [['caller', 'guard', 'bad', 'every call'], ['guard', 'inst', 'good', '']], note: 'public static synchronized Config getInstance() { if (instance == null) instance = new Config(); return instance; }', m: ['1', 'yes', '1'] },
    { tag: 'THEORY', n: '4. DCL', h: 'Form 4: double-checked locking, and why it needs `volatile`',
      p: ['Double-checked locking tests the field **before** taking the lock and again **inside** it. The outer check lets later callers skip the lock. The inner check is needed because a second thread may have been waiting for the lock while the first one created the object. Leave out the inner check and you are back to two instances.',
        'The field must be `volatile`. `instance = new Config()` is several actions: allocate, run the constructor, publish the reference. Without `volatile` the compiler or CPU may make the reference visible **before** the constructor’s writes. A thread at the outer, unlocked check then sees a non-null reference to a half-built object. A volatile write gives happens-before to every later volatile read of it (Java 5, JSR 133). The local variable `r` in the usual code just avoids reading the volatile field twice.'],
      c: ['warn', 'DCL without `volatile` is broken: a thread can see a non-null reference to an object whose fields are not written yet.'], on: ['guard', 'inst'], v: 'Java 5: volatile fixed (JSR 133)', o: { mem: { c: ['1. allocate Config#1', '2. publish reference   ← may move up without volatile', '3. constructor writes fields', 'T2 between 2 and 3: instance != null, fields = 0/null'], hl: [1, 3] } }, note: 'Config r = instance; if (r == null) synchronized (Config.class) { r = instance; if (r == null) instance = r = new Config(); } return r;', m: ['1', 'yes', '0 after 1st'] },
    { tag: 'SOLUTION', n: '5. Bill Pugh', h: 'Form 5: the initialization-on-demand holder is lazy with no lock in your code',
      p: ['Bill Pugh’s version puts the field in a private nested class: `private static class Holder { static final Config INSTANCE = new Config(); }`, and `getInstance()` returns `Holder.INSTANCE`. Loading `Config` does not initialise `Holder`. Only the first access to `Holder.INSTANCE` does, and the JVM’s class initialisation lock guarantees that exactly one thread runs the constructor.',
        'You get the laziness of DCL with the simplicity of eager. After initialisation the JIT removes the check completely and treats the `static final` reference as a constant, so the accessor costs about nothing. Limits: no constructor arguments, and a failing constructor poisons the holder class in the same way as form 2. For a lazy static singleton, this is the version to write by default.'],
      c: ['tip', 'Need laziness? Prefer the holder idiom over double-checked locking: fewer lines and nothing to get wrong.'], on: ['cls', 'guard', 'inst'], f: [['cls', 'guard', 'good', 'Holder.<clinit>']], o: { mem: { c: ['Config initialised → Holder NOT initialised yet', 'first getInstance() → Holder.<clinit> → INSTANCE = Config#1'], hl: [1] } }, note: 'private static class Holder { static final Config INSTANCE = new Config(); }', m: ['1', 'yes', '0'] },
    { tag: 'PROBLEM', n: 'Reflection', h: 'Reflection walks straight through a private constructor',
      p: ['`Constructor<Config> c = Config.class.getDeclaredConstructor(); c.setAccessible(true); c.newInstance();` creates a second instance of any of the five forms above. `private` is checked by the compiler and by reflection’s default access rules, and `setAccessible(true)` switches the latter off for code in the same module or an open package. Frameworks do this daily.',
        'The common defence is a guard in the constructor: `if (INSTANCE != null) throw new IllegalStateException("use getInstance()");`. It works for the eager form, because the field is set before anyone can reach the class. With lazy forms it is incomplete: if the attacker reflects **first**, the field is still null and the extra object is created. Real isolation needs a module that does not open the package, or an enum.'],
      c: ['key', 'A constructor guard protects an eager singleton fully, and a lazy one only after it has been created.'], bad: ['cls', 'inst'], f: [['caller', 'cls', 'bad', 'setAccessible(true)']], o: { mem: { c: ['getInstance() → Config#1', 'c.newInstance() → Config#2   // promise broken'], hl: [1] } }, note: 'Constructor<Config> c = Config.class.getDeclaredConstructor(); c.setAccessible(true); c.newInstance();', m: ['2', '—', '0'] },
    { tag: 'PROBLEM', n: 'Serialization', h: 'Deserialising builds a new object without calling your constructor',
      p: ['If the singleton implements `Serializable`, writing it to a stream and reading it back gives a **second** object. Java deserialisation allocates the instance itself and fills the fields; the private constructor and any guard inside it never run. The fix is a method with an exact signature: `private Object readResolve() { return INSTANCE; }`. The stream calls it after reading and hands your return value to the caller; the temporary copy becomes garbage.',
        'Mark the instance fields `transient` as well, otherwise a crafted stream can grab the temporary object before `readResolve` replaces it (Effective Java, item 89). Cloning is the easier case: a singleton only becomes cloneable if it, or a superclass, implements `Cloneable`. If you inherit that, override `clone()` to throw `CloneNotSupportedException`. The best defence for all of it is not to implement these interfaces.'],
      c: ['warn', 'A `Serializable` singleton without `readResolve` is not a singleton.'], bad: ['inst'], o: { mem: { c: ['Config#1 → bytes → readObject() → Config#2', 'with readResolve(): readObject() → Config#1'], hl: [0] } }, note: 'private Object readResolve() { return INSTANCE; }', m: ['2', '—', '0'] },
    { tag: 'SOLUTION', n: '6. Enum', h: 'Form 6: a single-element enum closes every hole',
      p: ['`public enum Config { INSTANCE; … }` is Joshua Bloch’s recommendation in Effective Java, item 3. The JVM creates the constant during class initialisation, so it is thread-safe. Reflection refuses: `Constructor.newInstance` throws `IllegalArgumentException: Cannot reflectively create enum objects`. Serialization writes only the constant’s **name** and resolves it with `valueOf` on reading, so identity survives. `Enum.clone()` is final and throws.',
        'Enums may have fields, methods and interfaces, so a full service fits: `Config.INSTANCE.get("url")`. The limits: an enum cannot extend a class, has no lazy creation beyond class initialisation, and cannot be given constructor arguments at run time. Some teams also find it reads oddly for a service. If you must have a hard guarantee, it is the shortest correct code.'],
      c: ['key', 'The enum is the only form whose guarantee holds against reflection and serialization without extra code.'], on: ['cls', 'guard', 'inst'], v: 'Java 5', o: { mem: { c: ['reflection → IllegalArgumentException: Cannot reflectively create enum objects', 'readObject() → Enum.valueOf(Config.class, "INSTANCE") → same object'], hl: [0, 1] } }, note: 'public enum Config { INSTANCE; private final Map<String, String> values = …; }', m: ['1', 'by class', '0'] },
    { tag: 'TRADE-OFF', n: 'Compare', h: 'The six forms side by side',
      p: ['Pick by two questions: does creation have to wait for the first use, and does the guarantee have to survive hostile or framework code? For most code the answers are “no” and “no”, and the eager field wins on simplicity. If creation is expensive and often unnecessary, take the holder. If the object is serialised or the guarantee is a security matter, take the enum.',
        'Double-checked locking still earns its place in one case: a lazily created **instance** field, where the holder trick does not work because it relies on static state. Interviewers ask for it because it tests the memory model, not because you should write it often. In every answer, mention `volatile` before you are asked.'],
      table: [['Form', 'Lazy', 'Thread-safe because', 'Reflection-proof'], ['eager field', 'class init', 'class initialisation lock', 'with ctor guard'], ['static block', 'class init', 'class initialisation lock', 'with ctor guard'], ['synchronized method', 'yes', 'monitor on every call', 'no'], ['DCL + volatile', 'yes', 'monitor once, volatile read after', 'no'], ['holder (Bill Pugh)', 'yes', 'class initialisation lock', 'no'], ['enum', 'class init', 'class initialisation lock', 'yes']],
      c: ['tip', 'Default to eager, use the holder for lazy, use the enum for a hard guarantee.'], on: ['guard'], note: 'cheap? eager  ·  expensive and optional? holder  ·  serialised or hostile code? enum', m: ['1', 'varies', '0 or 1'] },
    { tag: 'CASE', n: 'Why avoid it', h: 'Singleton as anti-pattern: hidden dependencies and tests that leak',
      p: ['A method that calls `PaymentGateway.getInstance().charge(…)` has a dependency its signature does not show. You cannot pass a fake in a unit test, and mutable state left by one test changes the next one, so the suite passes or fails depending on order. The class also takes on two jobs, its real work and policing its own creation, which is why reviewers bring up the single responsibility principle.',
        'The usual answer is to keep **one instance** and drop the **global access**. Create the object once at the start of the program and pass it to constructors. A container does that for you: a Spring bean has scope `singleton` by default, meaning one per bean definition per `ApplicationContext`. The class stays ordinary, with a public constructor, and tests simply call `new`. The bean is shared by all threads, so it must still be stateless or thread-safe.'],
      c: ['key', 'Having one instance is a configuration decision; it does not have to be welded into the class.'], bad: ['caller'], on: ['inst'], note: 'class Checkout { Checkout(PaymentGateway gateway) { … } }   // one instance, injected', m: ['1', '—', '0'], hub: [['sys', 'solid-principles']] },
    { tag: 'BRIDGE', n: 'In the wild', h: 'Singletons in the JDK and in Spring',
      p: ['`Runtime.getRuntime()` is an eager singleton: `private static final Runtime currentRuntime = new Runtime();`. `Collections.emptyList()` returns one shared immutable object, and `Comparator.naturalOrder()` returns the constant of a one-element enum. `Desktop.getDesktop()` is often listed too. Stateless, immutable singletons like these cause none of the test problems from the previous step.',
        'In Spring the difference in wording is an interview favourite. The GoF singleton is one per **class loader**, enforced by the class. The Spring singleton is one per **container and bean name**, enforced by the container: two `@Bean` methods of the same type give two objects. Spring stores them in a `ConcurrentHashMap` (`DefaultSingletonBeanRegistry`), which is a registry of singletons rather than classes that restrict themselves.'],
      c: ['tip', 'GoF singleton: one per class loader. Spring singleton: one per bean definition per container.'], on: ['cls', 'inst'], note: 'Runtime.getRuntime() == Runtime.getRuntime() → true', m: ['1', 'by class', '0'] },
    { tag: 'RECAP', n: 'Rules', h: 'Singleton: the rules to remember',
      p: ['In an interview, give the shape first (private constructor, static field, static accessor), then write the holder or the enum, then name the attacks. Offer double-checked locking when asked for it and explain `volatile` in terms of publication before construction. Close with dependency injection: it shows you know when not to use the pattern.',
        'In a code review, ask three questions of any singleton. Does it hold mutable state, and is that state thread-safe? Can the classes that use it be tested without it? Would one instance created at start-up and passed in do the same job? If the last answer is yes, do that instead.'],
      table: [['Situation', 'Do this'], ['cheap to create', '`private static final` field'], ['expensive, maybe unused', 'holder idiom'], ['lazy instance field', 'DCL with `volatile`'], ['serialised, or must resist reflection', 'single-element enum'], ['`Serializable` class', '`readResolve()` + `transient` fields'], ['application service', 'ordinary class, singleton scope in the container']],
      c: ['key', 'Know all six forms, write the holder or the enum, and prefer injection in application code.'], on: ['caller', 'cls', 'guard', 'inst'], note: 'eager → static block → synchronized → DCL + volatile → holder → enum', m: ['1', 'varies', '0'] },
  ],
  code: { title: 'JAVA', name: 'SixSingletons.java', note: 'All six forms, with a log that shows when each instance is created.', src: `import java.util.*;

class Log {
    static void made(String what) { System.out.println("  created " + what); }
}

final class Eager {
    private static final Eager INSTANCE = new Eager();
    private Eager() { Log.made("Eager"); }
    static Eager getInstance() { return INSTANCE; }
}

final class StaticBlock {
    private static final StaticBlock INSTANCE;
    static {
        try {
            INSTANCE = new StaticBlock();
        } catch (Exception e) {                    // a field initialiser could not catch this
            throw new IllegalStateException(e);
        }
    }
    private StaticBlock() throws Exception { Log.made("StaticBlock"); }
    static StaticBlock getInstance() { return INSTANCE; }
}

final class Synchronized {
    private static Synchronized instance;
    private Synchronized() { Log.made("Synchronized"); }
    static synchronized Synchronized getInstance() {
        if (instance == null) instance = new Synchronized();
        return instance;
    }
}

final class DoubleChecked {
    private static volatile DoubleChecked instance;    // volatile is essential
    private DoubleChecked() { Log.made("DoubleChecked"); }
    static DoubleChecked getInstance() {
        DoubleChecked r = instance;
        if (r == null) {
            synchronized (DoubleChecked.class) {
                r = instance;
                if (r == null) instance = r = new DoubleChecked();
            }
        }
        return r;
    }
}

final class BillPugh {
    private BillPugh() { Log.made("BillPugh"); }
    private static class Holder { static final BillPugh INSTANCE = new BillPugh(); }
    static String version() { return "1.0"; }          // does not touch Holder
    static BillPugh getInstance() { return Holder.INSTANCE; }
}

enum EnumOne {
    INSTANCE;
    private final Map<String, String> values = new HashMap<>();
    EnumOne() { Log.made("EnumOne"); }
    void put(String k, String v) { values.put(k, v); }
    String get(String k) { return values.get(k); }
}

public class SixSingletons {
    public static void main(String[] args) {
        System.out.println("start: nothing created yet");
        System.out.println("eager same: " + (Eager.getInstance() == Eager.getInstance()));
        System.out.println("block same: " + (StaticBlock.getInstance() == StaticBlock.getInstance()));
        System.out.println("sync  same: " + (Synchronized.getInstance() == Synchronized.getInstance()));
        System.out.println("dcl   same: " + (DoubleChecked.getInstance() == DoubleChecked.getInstance()));
        System.out.println("version " + BillPugh.version() + ": holder still untouched");
        System.out.println("pugh  same: " + (BillPugh.getInstance() == BillPugh.getInstance()));
        EnumOne.INSTANCE.put("url", "db:5432");
        System.out.println("enum: " + EnumOne.INSTANCE.get("url"));
    }
}`, out: `start: nothing created yet
  created Eager
eager same: true
  created StaticBlock
block same: true
  created Synchronized
sync  same: true
  created DoubleChecked
dcl   same: true
version 1.0: holder still untouched
  created BillPugh
pugh  same: true
  created EnumOne
enum: db:5432` },
  codes: [{ title: 'JAVA', name: 'BreakIt.java', local: 'reflection exception messages differ in the browser JVM', noviz: true, note: 'Reflection and serialization against a plain, a guarded and an enum singleton.', src: `import java.io.*;
import java.lang.reflect.*;

final class Plain implements Serializable {
    static final Plain INSTANCE = new Plain();
    private Plain() {}
}

final class Guarded implements Serializable {
    static final Guarded INSTANCE = new Guarded();
    private Guarded() {
        if (INSTANCE != null) throw new IllegalStateException("use INSTANCE");
    }
    private Object readResolve() { return INSTANCE; }
}

enum Solid { INSTANCE; }

public class BreakIt {
    static <T> T copy(T o) throws Exception {
        var bytes = new ByteArrayOutputStream();
        try (var out = new ObjectOutputStream(bytes)) { out.writeObject(o); }
        try (var in = new ObjectInputStream(new ByteArrayInputStream(bytes.toByteArray()))) {
            @SuppressWarnings("unchecked") T t = (T) in.readObject();
            return t;
        }
    }

    static String reflect(Class<?> type, Object original) {
        try {
            Constructor<?> c = type.getDeclaredConstructors()[0];
            c.setAccessible(true);
            Object other = c.getParameterCount() == 0 ? c.newInstance() : c.newInstance("INSTANCE2", 1);
            return "second instance: " + (other != original);
        } catch (InvocationTargetException e) {
            return "constructor refused: " + e.getCause().getMessage();
        } catch (ReflectiveOperationException | IllegalArgumentException e) {
            return "JVM refused: " + e.getMessage();
        }
    }

    public static void main(String[] args) throws Exception {
        System.out.println("Plain    reflection  → " + reflect(Plain.class, Plain.INSTANCE));
        System.out.println("Plain    serialized  → same: " + (copy(Plain.INSTANCE) == Plain.INSTANCE));
        System.out.println("Guarded  reflection  → " + reflect(Guarded.class, Guarded.INSTANCE));
        System.out.println("Guarded  serialized  → same: " + (copy(Guarded.INSTANCE) == Guarded.INSTANCE));
        System.out.println("Solid    reflection  → " + reflect(Solid.class, Solid.INSTANCE));
        System.out.println("Solid    serialized  → same: " + (copy(Solid.INSTANCE) == Solid.INSTANCE));
    }
}`, out: `Plain    reflection  → second instance: true
Plain    serialized  → same: false
Guarded  reflection  → constructor refused: use INSTANCE
Guarded  serialized  → same: true
Solid    reflection  → JVM refused: Cannot reflectively create enum objects
Solid    serialized  → same: true` }],
  quiz: [['Why does double-checked locking need `volatile`?', ['To make the constructor faster', 'So no thread sees the reference before the object’s fields are written', 'Because synchronized does not work on static fields'], 1, 'The unlocked outer check needs a happens-before edge with the publishing write.'],
    ['What makes the holder idiom thread-safe?', ['A synchronized getInstance()', 'The JVM’s class initialisation lock', 'The final keyword on the outer class'], 1, 'A class is initialised exactly once, under a lock taken by the JVM.'],
    ['Which form survives reflection and serialization with no extra code?', ['Eager field', 'Holder idiom', 'Single-element enum'], 2, 'Reflection refuses to create enum objects and enums serialise by name.']],
  cheat: ['Parts: private constructor, static field, static accessor. Scope: one per class loader.', 'Eager: `private static final X INSTANCE = new X();` thread-safe through class initialisation.', 'Lazy without a lock: `private static class Holder { static final X INSTANCE = new X(); }`.', 'DCL: volatile field, check, lock, check again. No volatile = half-built object visible.', 'Enum: safe against reflection (IllegalArgumentException) and serialization (by name).', 'Serializable class: `private Object readResolve() { return INSTANCE; }` + transient fields.', 'Failed static init: first ExceptionInInitializerError, then NoClassDefFoundError.', 'In applications: ordinary class + container singleton scope + constructor injection.'],
}),
'dp-factory-method': lesson({
  min: 22,
  learn: ['State the intent of Factory Method and name its four roles', 'Tell apart static factory method, simple factory and the GoF Factory Method', 'Replace a `switch` over types with overriding, or with a registry of `Supplier`s', 'Explain which part of the open/closed principle each variant satisfies', 'Name real factory methods in the JDK and Spring', 'Avoid the trap of calling a factory method from a constructor'],
  met: ['Classes', 'Edits per new type', 'Coupling'],
  boxes: [['client', 'Client code', 'user', 'uses the product'], ['creator', 'Creator', 'layers', 'owns the workflow'], ['conc', 'Concrete creator', 'gear', 'overrides create()'], ['prod', 'Product', 'doc', 'interface + classes']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'WHO DECIDES THE CLASS', c: ['new PdfExport()   // decided at the call site', 'create()          // decided by a subclass'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'What is wrong with `new PdfExport()` in the middle of a workflow?',
      p: ['A report service loads rows, checks permissions, builds a `PdfExport`, writes the file and records an audit entry. Then someone wants CSV. The class name `PdfExport` sits in the middle of five steps that have nothing to do with PDF, so the choices are to copy the method or to add an `if`. With the third format the `if` becomes a `switch`, and it turns up again in the preview and in the e-mail job.',
        'The keyword `new` is the problem, because it names a **concrete class**. Everything else in the method could work with an `Export` interface. The Factory Method pattern moves that one decision, which class to instantiate, out of the workflow and into a method that a subclass can override. The workflow stays in one place and stops knowing about formats.'],
      c: ['key', '`new` binds code to one concrete class; a factory method turns that choice into something you can override.'], bad: ['client'], dim: ['conc'], note: 'load(); check(); Export e = new PdfExport(); e.write(rows); audit();', m: ['1', 'every call site', 'high'], hub: [['py', 'dp-factory-method'], ['sys', 'creational-patterns']] },
    { tag: 'THEORY', n: 'Four roles', h: 'Theory: creator, concrete creator, product, concrete product',
      p: ['The Gang of Four definition: *define an interface for creating an object, but let subclasses decide which class to instantiate*. **Product** is the type the workflow uses, `Export`. **Concrete products** are `PdfExport` and `CsvExport`. **Creator** is the class that owns the workflow and declares the factory method `protected abstract Export createExport()`. **Concrete creators** override it, one per product.',
        'The point that people miss is that the creator is not only a factory. It has real work to do, and creation is one step of that work. That makes the pattern a special case of Template Method: the fixed algorithm calls a hook, and the hook returns a new object. If your “creator” has no other method than `create()`, you have a plain factory object instead.'],
      c: ['key', 'Factory Method = Template Method whose variable step is “make the object”.'], on: ['creator', 'conc', 'prod'], f: [['creator', 'conc', 'good', 'calls hook'], ['conc', 'prod', 'good', 'new']], note: 'abstract class Report { final void run() { … Export e = createExport(); … }  protected abstract Export createExport(); }', m: ['4', '1 new pair', 'low'] },
    { tag: 'CONCEPT', n: 'In Java', h: 'The class diagram as twenty lines of Java',
      p: ['Declare the workflow `final`, so subclasses cannot change its order, and the factory method `protected`, so only subclasses see it: `final String run(List<String> rows) { Export e = createExport(); return e.write(rows); }`. Then `class CsvReport extends Report { protected Export createExport() { return new CsvExport(); } }`. The base class compiles without knowing that CSV exists.',
        'Java allows **covariant return types** (since 5), so an override may declare the more specific `protected CsvExport createExport()`. That is useful in tests and in further subclasses. The factory method may also have a sensible default instead of being abstract. Then the creator works on its own, and subclasses override it only when they want something different.'],
      c: ['tip', 'Make the workflow `final` and the factory method `protected`: it documents which part may vary.'], on: ['creator', 'conc'], o: { mem: { c: ['Report.run()  final: load → createExport() → write → audit', 'CsvReport.createExport() → new CsvExport()', 'PdfReport.createExport() → new PdfExport()'], hl: [1, 2] } }, note: 'class CsvReport extends Report { @Override protected CsvExport createExport() { return new CsvExport(); } }', m: ['4', '1 new pair', 'low'] },
    { tag: 'THEORY', n: 'Dispatch', h: 'Theory: what actually picks the class at run time',
      p: ['There is no magic in the pattern. `createExport()` is an ordinary virtual method, so the call inside `Report.run()` compiles to `invokevirtual` and the JVM looks up the method in the class of the **actual** object. If `this` is a `CsvReport`, the CSV version runs, even though the calling code sits in `Report`. Inheritance, not a condition, selects the branch.',
        'That is why a **static** method can never be a GoF factory method. Static methods are resolved at compile time by the declared type, and a method of the same name in a subclass only hides it. If an interviewer asks whether `List.of()` is the Factory Method pattern, the precise answer is: it is a static factory method, a different and much more common idea.'],
      c: ['warn', 'Static methods are hidden, not overridden, so they cannot implement Factory Method.'], on: ['conc'], f: [['creator', 'conc', 'good', 'invokevirtual']], note: 'new CsvReport().run(rows)  →  Report.run  →  this.createExport()  →  CsvReport.createExport', m: ['4', '0 conditions', 'low'] },
    { tag: 'CONCEPT', n: 'Static factory', h: 'Name clash 1: the static factory method',
      p: ['Effective Java’s first item recommends **static factory methods** over public constructors. `Optional.of(x)`, `List.of(1, 2)`, `Integer.valueOf(127)`, `LocalDate.of(2027, 1, 1)`. They have names, so `ofSeconds` and `ofMillis` can both take a `long`, which two constructors cannot. They may return a cached object, a subclass, or a private implementation class.',
        'None of this involves subclasses overriding anything. The benefit is API design: the class keeps control over what comes back. `EnumSet.noneOf` returns a one-`long` implementation up to 64 constants and an array-backed one above. The caller sees only `EnumSet`. Conventional names are `of`, `valueOf`, `from`, `getInstance`, `newInstance` and `copyOf`. The drawback is that a class with only private constructors cannot be subclassed.'],
      c: ['key', 'Static factory method: a named alternative to a constructor. Factory Method: an overridable step in a workflow.'], on: ['prod'], dim: ['conc'], note: 'Duration.ofSeconds(5)   ·   Integer.valueOf(127) == Integer.valueOf(127) → true (cached)', m: ['1', '1 method', 'low'] },
    { tag: 'CONCEPT', n: 'Simple factory', h: 'Name clash 2: the simple factory with a switch',
      p: ['The version most people write first is one class with one method: `static Export create(String type) { return switch (type) { case "pdf" -> new PdfExport(); case "csv" -> new CsvExport(); default -> throw new IllegalArgumentException(type); }; }`. It is not one of the 23 patterns, but it is honest, useful code. The `switch` exists once instead of five times.',
        'Its weakness is that every new type means editing this method, so the factory itself is not closed for modification. In a small application that is a fair price: the edit is one line in an obvious place. When the set of types is fixed and known, prefer an enum or a sealed interface as the parameter over a `String`. The compiler then tells you which `switch` lacks a branch.'],
      c: ['tip', 'One switch in one factory is fine. The same switch in several places is the smell.'], on: ['creator'], bad: ['conc'], note: 'static Export create(Format f) { return switch (f) { case PDF -> new PdfExport(); case CSV -> new CsvExport(); }; }', m: ['1', '1 line', 'medium'] },
    { tag: 'SOLUTION', n: 'Registry', h: 'A registry of `Supplier`s: the factory without the switch',
      p: ['Since Java 8 a constructor is a value: `PdfExport::new` is a `Supplier<Export>`. So the factory can be a map: `Map<String, Supplier<Export>> makers`, filled with `register("pdf", PdfExport::new)`. `create(type)` looks up the supplier and calls `get()`. Adding a format is a new class plus one `register` call from anywhere, with no edit to the factory.',
        'Store suppliers, not instances: a map of ready objects would hand the **same** object to every caller. Handle the unknown key explicitly, because `makers.get("xml").get()` ends in a `NullPointerException` that says nothing about formats. If constructors need an argument, use `Function<Config, Export>` and `PdfExport::new` still fits. This registry is what many plug-in systems and Spring’s map injection amount to.'],
      c: ['key', '`Map<Key, Supplier<Product>>` replaces a switch and lets new types register themselves.'], on: ['creator', 'prod'], v: 'Java 8', o: { mem: { c: ['"pdf" → PdfExport::new', '"csv" → CsvExport::new', '"xml" → not registered → IllegalArgumentException("unknown format: xml")'], hl: [2] } }, note: 'Supplier<Export> s = makers.get(type); if (s == null) throw new IllegalArgumentException("unknown format: " + type); return s.get();', m: ['1', '1 register()', 'low'] },
    { tag: 'CONCEPT', n: 'As lambda', h: 'Often a `Supplier` parameter replaces the whole creator hierarchy',
      p: ['Classic Factory Method needs a creator subclass for each product. If the subclass does nothing except override `createExport()`, the inheritance is ceremony. Pass the decision in instead: `new Report(CsvExport::new)`. The field is a `Supplier<Export>`, the workflow calls `factory.get()`, and one class serves every format.',
        'This swaps inheritance for composition: the choice can come from configuration, can change per object, and a test passes `() -> fakeExport`. Keep the subclass version when the creator varies in several related steps at once, or when a framework expects you to extend a class. Java has only single inheritance, so spending the `extends` slot on a constructor call is rarely a good trade.'],
      c: ['tip', 'If a subclass overrides only the factory method, take a `Supplier` in the constructor instead.'], on: ['client', 'creator'], dim: ['conc'], v: 'Java 8', note: 'record Report(Supplier<Export> factory) { String run(List<String> rows) { return factory.get().write(rows); } }', m: ['2', '0', 'low'] },
    { tag: 'PROBLEM', n: 'Ctor trap', h: 'Never call the factory method from the creator’s constructor',
      p: ['It is tempting to write `Report() { this.export = createExport(); }`. Superclass constructors run **before** the subclass’s field initialisers. So if `CsvReport` has `private String separator = ";"` and its `createExport()` uses it, the method runs while `separator` is still `null`. The result is a wrong object or a `NullPointerException` deep inside a constructor.',
        'The JVM dispatches to the override even during construction, unlike C++. Effective Java’s rule is that constructors must not call overridable methods. Create the product **lazily** at first use, or in the workflow method where it is needed. Java 25 allows statements before `super(…)` (JEP 513), so a subclass can now set its own fields first, but that relies on every subclass author remembering to do it.'],
      c: ['warn', 'An overridable method called from a constructor sees the subclass’s fields as `0`, `false` or `null`.'], bad: ['creator', 'conc'], o: { mem: { c: ['1. Report()  → createExport()  → CsvReport version', '2.   reads separator = null   ← too early', '3. CsvReport field init: separator = ";"'], hl: [1] } }, note: 'Report() { export = createExport(); }   // subclass fields not initialised yet', m: ['2', '—', 'high'] },
    { tag: 'CASE', n: 'JDK', h: 'Factory methods you already use in the JDK',
      p: ['The textbook case is `Collection.iterator()`. The creator is `AbstractCollection`, whose `contains`, `toString` and `remove` are written against `iterator()`. Each concrete collection overrides it to return its own private iterator class. Extend `AbstractCollection`, supply `iterator()` and `size()`, and a dozen methods work without further code.',
        'Others: `ThreadFactory.newThread(Runnable)` lets you decide how an executor creates threads. `AbstractList.listIterator()` and `Collection.stream()` follow the same idea. `Connection.createStatement()` returns the driver’s own `Statement` class. Names are not proof: `NumberFormat.getInstance()` and `Calendar.getInstance()` are static, so they are static factories, though many lists on the web file them under Factory Method.'],
      c: ['key', '`iterator()` is the pattern in its pure form: a fixed algorithm in the base class, the product chosen by the subclass.'], on: ['creator', 'conc', 'prod'], f: [['creator', 'conc', 'good', 'iterator()']], note: 'AbstractCollection.contains(o) → for (Iterator<E> it = iterator(); it.hasNext(); ) …', m: ['many', '2 methods', 'low'] },
    { tag: 'BRIDGE', n: 'Spring', h: 'Spring: `@Bean` methods and `FactoryBean`',
      p: ['A `@Bean` method in a `@Configuration` class is a factory method in the everyday sense: Spring’s own documentation calls it that. The container calls it, stores the result and injects it wherever the return type is needed. In XML the attribute was literally `factory-method`. `FactoryBean<T>` goes further: it is an object whose `getObject()` makes the real bean, used for proxies and repositories.',
        'For choosing between implementations at run time, inject them all: a constructor parameter `Map<String, Export> exports` receives every `Export` bean keyed by bean name. That is the registry from before, filled by component scanning. Mind the difference: these are singletons, so you get the same object each time. For a fresh one per call, inject an `ObjectProvider<Export>` over a prototype-scoped bean.'],
      c: ['tip', 'In Spring, `Map<String, Export>` as a constructor parameter is a ready-made registry of implementations.'], on: ['creator', 'prod'], note: '@Bean Export pdfExport() { return new PdfExport(); }   ·   Exports(Map<String, Export> byName) { … }', m: ['1', '1 bean', 'low'] },
    { tag: 'TRADE-OFF', n: 'Which one', h: 'Choosing between the factory variants',
      p: ['Start with `new`. A constructor call is clear, and a class with one implementation needs no factory. Move to a static factory method when a name, caching or a hidden implementation helps. Use a simple factory when the type depends on data. Use the registry when types arrive from other modules. Use the GoF form when you write a base class or framework that others extend.',
        'The cost of every factory is indirection: the reader can no longer see which class is created, and “find usages” of the constructor leads to a map. The open/closed principle is satisfied for the workflow in all variants, but the simple factory still has one place to edit. Say this in an interview; it shows that you see the price as well as the pattern.'],
      table: [['Variant', 'Who decides', 'New type costs', 'Use when'], ['`new`', 'call site', 'edit each call', 'one implementation'], ['static factory method', 'the class itself', 'edit the class', 'names, caching, hidden classes'], ['simple factory', 'a switch', 'one branch', 'type comes from data'], ['registry', 'a map entry', 'one `register`', 'plug-ins, many types'], ['Factory Method', 'a subclass', 'one subclass', 'framework base class'], ['`Supplier` parameter', 'the caller', 'nothing', 'one varying step']],
      c: ['key', 'Use the simplest variant that puts the decision in one place.'], on: ['creator'], note: 'new → static factory → switch → registry → subclass hook', m: ['1–4', '0–1', 'varies'] },
    { tag: 'INTERVIEW', n: 'Vs Abstract', h: 'Factory Method against Abstract Factory',
      p: ['Factory Method makes **one** product and varies through **inheritance**: a subclass overrides one method of a class that also does other work. Abstract Factory makes a **family** of products that belong together and varies through **composition**: the client holds a factory object with several create methods, and you swap the object. The methods of an abstract factory are usually implemented as factory methods, hence the confusion.',
        'A quick test: count the products and look at where the decision sits. One `createButton()` hook inside `Dialog` is Factory Method. An object with `createButton()`, `createCheckbox()` and `createMenu()` that must all come from the same look is Abstract Factory. The next lesson builds that one.'],
      c: ['key', 'Factory Method: one product, by inheritance. Abstract Factory: a family, by composition.'], on: ['conc', 'prod'], note: 'Dialog.createButton()  vs  WidgetFactory { createButton(); createCheckbox(); createMenu(); }', m: ['4', '1', 'low'] },
    { tag: 'RECAP', n: 'Rules', h: 'Factory Method: the rules to remember',
      p: ['The idea fits in one sentence: the base class knows *when* an object is needed, the subclass knows *which*. In modern Java the subclass is frequently a constructor reference. When asked to “write a factory” in an interview, write the interface, two products and a registry of suppliers with a clear error for unknown keys, then mention the GoF form and when you would use it.',
        'Watch for three mistakes in review: a factory with a single product and no second one in sight, a factory that returns shared objects where callers expect fresh ones, and a constructor that calls an overridable method. The first is needless indirection, the other two are bugs.'],
      table: [['Question', 'Answer'], ['Intent', 'let subclasses decide which class to instantiate'], ['Roles', 'creator, concrete creator, product, concrete product'], ['Static factory?', 'a different idea: a named constructor'], ['Without a switch', '`Map<K, Supplier<T>>`'], ['Without subclasses', '`Supplier<T>` in the constructor'], ['JDK example', '`Collection.iterator()`, `ThreadFactory`'], ['Trap', 'calling the hook from the constructor']],
      c: ['key', 'The workflow says when; the factory method says which.'], on: ['client', 'creator', 'conc', 'prod'], note: 'protected abstract Export createExport();', m: ['4', '1 new class', 'low'] },
  ],
  code: { title: 'JAVA', name: 'Reports.java', note: 'The GoF form: a final workflow in the creator, the product chosen by the subclass.', src: `import java.util.*;

interface Export {
    String write(List<String> cells);
}

class CsvExport implements Export {
    private final String separator;
    CsvExport(String separator) { this.separator = separator; }
    public String write(List<String> cells) { return String.join(separator, cells); }
}

class HtmlExport implements Export {
    public String write(List<String> cells) {
        StringBuilder sb = new StringBuilder("<tr>");
        for (String c : cells) sb.append("<td>").append(c).append("</td>");
        return sb.append("</tr>").toString();
    }
}

abstract class Report {                                   // creator
    final String run(List<String> cells) {                // the workflow: fixed
        Export export = createExport();                   // the varying step
        String body = export.write(cells);
        return getClass().getSimpleName() + " using " + export.getClass().getSimpleName() + ": " + body;
    }
    protected abstract Export createExport();             // factory method
}

class CsvReport extends Report {
    private final String separator = String.valueOf(';');
    @Override protected CsvExport createExport() {        // covariant return type
        return new CsvExport(separator);
    }
}

class WebReport extends Report {
    @Override protected Export createExport() { return new HtmlExport(); }
}

public class Reports {
    public static void main(String[] args) {
        List<String> cells = List.of("ann", "42");
        for (Report r : List.of(new CsvReport(), new WebReport())) {
            System.out.println(r.run(cells));
        }
        Report custom = new Report() {                    // a one-off creator
            @Override protected Export createExport() { return c -> "cells=" + c.size(); }
        };
        System.out.println(custom.run(cells).endsWith("cells=2"));
    }
}`, out: `CsvReport using CsvExport: ann;42
WebReport using HtmlExport: <tr><td>ann</td><td>42</td></tr>
true` },
  codes: [{ title: 'JAVA', name: 'Registry.java', note: 'The modern form: suppliers in a map, no switch, no creator subclasses.', src: `import java.util.*;
import java.util.function.*;

interface Shape { double area(); }
record Circle(double r) implements Shape { public double area() { return Math.PI * r * r; } }
record Square(double a) implements Shape { public double area() { return a * a; } }
record Triangle(double a) implements Shape { public double area() { return Math.sqrt(3) / 4 * a * a; } }

class ShapeFactory {
    private final Map<String, DoubleFunction<Shape>> makers = new TreeMap<>();

    ShapeFactory register(String name, DoubleFunction<Shape> maker) {
        if (makers.putIfAbsent(name, maker) != null) throw new IllegalStateException("duplicate: " + name);
        return this;
    }

    Shape create(String name, double size) {
        DoubleFunction<Shape> maker = makers.get(name);
        if (maker == null) throw new IllegalArgumentException("unknown shape: " + name + ", known: " + makers.keySet());
        return maker.apply(size);                        // a new object each time
    }
}

public class Registry {
    public static void main(String[] args) {
        ShapeFactory f = new ShapeFactory()
            .register("circle", Circle::new)
            .register("square", Square::new);

        System.out.println(f.create("square", 3) + " area " + f.create("square", 3).area());
        System.out.println("fresh object: " + (f.create("circle", 1) != f.create("circle", 1)));
        try {
            f.create("triangle", 2);
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
        f.register("triangle", Triangle::new);           // extended without editing ShapeFactory
        System.out.printf(Locale.ROOT, "triangle area %.3f%n", f.create("triangle", 2).area());
    }
}`, out: `Square[a=3.0] area 9.0
fresh object: true
unknown shape: triangle, known: [circle, square]
triangle area 1.732` }],
  quiz: [['Who chooses the concrete product in the GoF Factory Method?', ['The client, with a parameter', 'A subclass of the creator, by overriding a method', 'A static method on the product'], 1, 'The creator calls an overridable method; dynamic dispatch picks the version.'],
    ['`Optional.of(x)` is an example of…', ['a static factory method', 'the GoF Factory Method', 'an abstract factory'], 0, 'No subclass overrides anything; it is a named alternative to a constructor.'],
    ['How do you remove the switch from a simple factory?', ['With more overloads', 'With a map from key to `Supplier`', 'With reflection only'], 1, 'Constructor references make each branch a map entry.']],
  cheat: ['Intent: a base class defines the workflow, subclasses decide which object it creates.', 'Creator: `final` workflow + `protected abstract Product create()`.', 'Static factory method (`of`, `valueOf`) = named constructor, not the GoF pattern.', 'Simple factory = one switch in one place; closed workflow, open factory.', 'Registry: `Map<String, Supplier<T>>`, fail loudly on unknown keys.', 'Only the hook varies? Take a `Supplier<T>` instead of subclassing.', 'Never call the factory method from the constructor: subclass fields are still null.', 'JDK: `Collection.iterator()`, `ThreadFactory.newThread`; Spring: `@Bean`, `FactoryBean`.'],
}),
'dp-abstract-factory': lesson({
  min: 21,
  learn: ['State the intent of Abstract Factory: families of related objects without naming their classes', 'Build the pattern with interfaces, records and lambdas in modern Java', 'Explain why mixing products of two families becomes impossible, and how generics can enforce it', 'Predict the cost of a new family against the cost of a new product kind', 'Recognise the pattern in JDBC, XML parsers and Swing', 'Choose between Abstract Factory, Factory Method, Builder and a DI container'],
  met: ['Families', 'Product kinds', 'Classes'],
  boxes: [['client', 'Client', 'user', 'knows interfaces only'], ['fac', 'Abstract factory', 'gear', 'createX(), createY()'], ['famA', 'Family A', 'db', 'Postgres…'], ['famB', 'Family B', 'db', 'Memory…']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'PRODUCTS THAT BELONG TOGETHER', c: ['Postgres: connection + query + dialect', 'Memory: connection + query + dialect'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How do you make sure that objects which belong together are always created together?',
      p: ['A storage layer needs three collaborating objects: a repository for orders, a repository for customers and a unit of work that commits both. In production they talk to PostgreSQL, in tests to memory. If one line creates a Postgres order repository and another a memory unit of work, everything compiles, the test passes and nothing is ever committed.',
        'Three separate factories do not help, because each can be configured differently. What you want to choose is the **family**, once, and then get only members of that family. The **Abstract Factory** pattern does this: one object with one create method per kind of product, and one implementation per family. Swap the object and all products change together.'],
      c: ['key', 'Abstract Factory chooses a whole family once, so its members cannot be mixed by accident.'], bad: ['client'], on: ['famA', 'famB'], f: [['client', 'famA', 'bad', 'orders'], ['client', 'famB', 'bad', 'unit of work']], note: 'new PgOrders(ds)  +  new MemoryUnitOfWork()   // compiles, never commits', m: ['2', '3', '6'], hub: [['py', 'dp-abstract-factory'], ['sys', 'creational-patterns']] },
    { tag: 'THEORY', n: 'The roles', h: 'Theory: abstract factory, concrete factories, abstract and concrete products',
      p: ['The definition: *provide an interface for creating families of related or dependent objects without specifying their concrete classes*. The **abstract factory** is an interface such as `Storage` with `orders()`, `customers()` and `unitOfWork()`. Each **concrete factory** implements it for one family. Each return type is an **abstract product**, an interface. The classes behind them are **concrete products**.',
        'Picture a grid: product kinds are the columns, families are the rows. Every cell is a class, and every row is one factory. The **client** receives a `Storage` and never writes `new` for any of the products. It therefore compiles without a single class from any row, and the choice of the row happens in one place, usually `main` or a configuration class.'],
      table: [['', '`Orders`', '`Customers`', '`UnitOfWork`'], ['`PostgresStorage`', '`PgOrders`', '`PgCustomers`', '`PgUnitOfWork`'], ['`MemoryStorage`', '`MemOrders`', '`MemCustomers`', '`MemUnitOfWork`']],
      c: ['key', 'Rows are families, columns are product kinds: one factory object is one row of the grid.'], on: ['fac', 'famA', 'famB'], f: [['client', 'fac', 'good', 'uses'], ['fac', 'famA', 'good', '']], note: 'interface Storage { Orders orders(); Customers customers(); UnitOfWork unitOfWork(); }', m: ['2', '3', '6 + 2'] },
    { tag: 'CONCEPT', n: 'In Java', h: 'Written out: interfaces for products, one class per family',
      p: ['The classic example is a user interface: `interface Widgets { Button button(String label); Checkbox checkbox(String label); }`, with `class LightWidgets implements Widgets` and `class DarkWidgets implements Widgets`. A `LoginForm(Widgets w)` asks for what it needs. Passing a different factory restyles the entire form, and no form can ever show a dark checkbox beside a light button.',
        'Give the create methods parameters where products need data. Return interfaces, never the concrete class, or clients start to depend on the row. If a family needs shared state, such as a `DataSource` or a colour palette, keep it in a `final` field of the concrete factory. That is a real advantage over static methods: the factory is an object that remembers its configuration.'],
      c: ['tip', 'Shared family state (a data source, a palette) lives in the concrete factory and reaches every product.'], on: ['fac', 'famA'], o: { mem: { c: ['DarkWidgets { palette = #111 }', '  button("OK")     → DarkButton(palette, "OK")', '  checkbox("Save") → DarkCheckbox(palette, "Save")'], hl: [0] } }, note: 'final class DarkWidgets implements Widgets { public Button button(String l) { return new DarkButton(palette, l); } … }', m: ['2', '2', '4 + 2'] },
    { tag: 'CONCEPT', n: 'Client', h: 'The client receives the factory and asks no questions',
      p: ['The client takes the factory as a constructor parameter. It does not test which one it has: a line like `if (widgets instanceof DarkWidgets)` throws away the whole benefit, since the knowledge about families is back in the client. If a family needs special treatment, that treatment belongs in a method on a product, where each family implements it in its own way.',
        'The decision is made once, at the edge: `Widgets w = "dark".equals(theme) ? new DarkWidgets() : new LightWidgets();`. This place is called the **composition root**. In tests you pass a third factory whose products record what was asked of them. One parameter replaces all collaborators at once, which is a strong practical reason for the pattern.'],
      c: ['warn', '`instanceof` on the factory in client code means that the abstraction is missing a method.'], on: ['client', 'fac'], f: [['client', 'fac', 'good', 'constructor arg']], note: 'new LoginForm(dark ? new DarkWidgets() : new LightWidgets())', m: ['2', '2', '1 decision'] },
    { tag: 'THEORY', n: 'Two axes', h: 'Theory: adding a row is easy, adding a column is expensive',
      p: ['A new **family** means a new factory class and one class per product kind. No existing file changes, and the compiler lists what is missing because the new factory must implement every method. This is the open/closed principle working well. Adding a “high contrast” theme or a MySQL storage is pure addition.',
        'A new **product kind** means a new method on the interface, so *every* concrete factory must change, including those that other teams wrote. A `default` method softens this: `default Slider slider() { throw new UnsupportedOperationException("slider"); }`, or better a neutral implementation. Before choosing the pattern, ask which axis will grow. If the kinds change every month and the families never, it is the wrong pattern.'],
      c: ['key', 'New family: add classes, change nothing. New product kind: change every factory.'], on: ['famA', 'famB'], bad: ['fac'], table: [['Change', 'Files added', 'Files edited'], ['new family', '1 factory + N products', 'only the composition root'], ['new product kind', '1 interface + 1 class per family', 'the factory interface and every factory']], note: 'interface Widgets { … default Slider slider() { return new PlainSlider(); } }', m: ['3', '3', '9 + 3'] },
    { tag: 'SOLUTION', n: 'With lambdas', h: 'A compact form: the factory as a record of functions',
      p: ['A factory with two or three create methods is a bundle of functions, and Java can say that directly: `record Widgets(Function<String, Button> button, Function<String, Checkbox> checkbox) {}`. A family becomes one value: `new Widgets(DarkButton::new, DarkCheckbox::new)`. No factory classes are needed, only products.',
        'You gain brevity and easy mixing in tests, where you copy a family and replace one function. You lose a little safety for the same reason: `new Widgets(DarkButton::new, LightCheckbox::new)` compiles, so the promise “never mixed” rests on the few constants you define. Keep the record’s creation private to one class. Method names at the call site also read less well: `w.button().apply("OK")`.'],
      c: ['tip', 'A record of `Function`s is a fine abstract factory for small families; keep the family constants in one place.'], on: ['fac'], v: 'Java 16: records', o: { mem: { c: ['DARK  = Widgets(DarkButton::new, DarkCheckbox::new)', 'LIGHT = Widgets(LightButton::new, LightCheckbox::new)'], hl: [0] } }, note: 'static final Widgets DARK = new Widgets(DarkButton::new, DarkCheckbox::new);', m: ['2', '2', '4 + 1'] },
    { tag: 'CONCEPT', n: 'Enum families', h: 'A fixed set of families fits an enum',
      p: ['When the families are known at compile time, let an enum implement the factory interface: `enum Theme implements Widgets { LIGHT { … }, DARK { … } }`. Each constant overrides the create methods. You get lookup by name (`Theme.valueOf("DARK")`), iteration over all families for tests (`for (Theme t : Theme.values())`) and one instance per family without extra code.',
        'Iterating over `values()` is worth more than it looks: one test can render the same form with every theme and catch the family somebody forgot. The limit is that an enum is closed. Another module cannot add a constant, so for plug-ins keep the interface and discover the implementations, for example with `ServiceLoader.load(Widgets.class)`.'],
      c: ['key', 'Closed set of families: enum. Open set: interface plus `ServiceLoader` or a container.'], on: ['fac', 'famA', 'famB'], note: 'Widgets w = Theme.valueOf(config.get("theme"));', m: ['2', '2', '4 + 1'] },
    { tag: 'PROBLEM', n: 'Mixed products', h: 'What if a product has to accept a partner from its own family?',
      p: ['Suppose `Query.runOn(Connection c)` is declared with interfaces, but the Postgres query needs a `PgConnection` and casts: `(PgConnection) c`. When a program holds two factories, for instance to copy data from one database to another, a memory connection can be handed to a Postgres query. The compiler agrees and the cast fails at run time with a `ClassCastException`.',
        'Generics can move this error to compile time. Give the factory a type parameter for the family’s own type: `interface Db<C extends Connection> { C connect(); Query<C> query(String sql); }`. Then `pg.query(…).runOn(mem.connect())` is a compile error. The price is a type parameter that spreads through client signatures. It pays only when two families really are alive at the same time.'],
      c: ['warn', 'The pattern prevents mixing only while each client sees a single factory.'], bad: ['famA', 'famB'], f: [['famB', 'famA', 'bad', 'wrong partner']], o: { mem: { c: ['pg.query("…").runOn(mem.connect())', '  plain interfaces → ClassCastException at run time', '  Db<C>            → compile error'], hl: [1] } }, note: 'interface Db<C extends Connection> { C connect(); Query<C> query(String sql); }', m: ['2', '2', '4 + 2'] },
    { tag: 'CASE', n: 'JDBC', h: 'JDBC is an abstract factory you use every day',
      p: ['`java.sql.Connection` is an interface with `createStatement()`, `prepareStatement(sql)`, `createBlob()` and `getMetaData()`. Every one returns an interface, implemented by classes of the **same driver**. A PostgreSQL connection creates PostgreSQL statements, which create PostgreSQL result sets. Your code imports only `java.sql.*` and works with any vendor.',
        'It also shows the generation problem in practice. JDBC 4 added `createBlob` and others to `Connection`, and that broke every hand-written implementation until it was updated. Later additions therefore came as `default` methods, which throw `SQLFeatureNotSupportedException` or do nothing. This is the new-column cost from the earlier step, on an interface with hundreds of implementers.'],
      c: ['key', '`Connection` creates statements, blobs and metadata from one vendor: a family behind one object.'], on: ['client', 'fac', 'famA'], f: [['fac', 'famA', 'good', 'driver']], note: 'Connection c = ds.getConnection(); PreparedStatement ps = c.prepareStatement(sql); ResultSet rs = ps.executeQuery();', m: ['n', '10+', 'driver'], hub: [['sql', 'jdbc']] },
    { tag: 'CASE', n: 'JDK examples', h: 'More in the JDK: XML, look-and-feel, collections',
      p: ['`DocumentBuilderFactory.newInstance()` returns some implementation, found through a system property, `ServiceLoader` or the built-in default. It creates `DocumentBuilder`s, which create `Document`s: products of one parser. The call to `newInstance()` is a static factory; the object it returns is the abstract factory. Two patterns meet in one line, which is why the class is quoted for both.',
        'Swing’s `LookAndFeel` supplies matching UI delegates for every component, so `UIManager.setLookAndFeel(…)` changes the family. `java.nio.file.FileSystem` is a neat one: `FileSystems.getDefault()` and a zip file system both offer `getPath`, `getPathMatcher` and `newWatchService`, and the paths they return only work with their own provider.'],
      c: ['tip', 'A `FileSystem` creates paths, matchers and watch services that fit each other: an abstract factory.'], on: ['fac', 'famA', 'famB'], note: 'FileSystem zip = FileSystems.newFileSystem(jarPath); Path p = zip.getPath("/META-INF/MANIFEST.MF");', m: ['n', '3+', 'varies'] },
    { tag: 'BRIDGE', n: 'Spring', h: 'A DI container is an abstract factory you configure',
      p: ['In a Spring application you rarely write the pattern by hand, because a **profile** selects the row: a `@Configuration @Profile("test")` class defines the memory beans, another one the Postgres beans. Every service receives its products directly by injection. The configuration class is the concrete factory, and its `@Bean` methods are the create methods.',
        'What the container does not give you is the **grouping**. Nothing checks that all beans come from the same profile, so a stray `@Component` of the other family gets in unnoticed. If consistency matters, or if you choose the family per request (one storage per tenant, for example), an explicit factory interface with a map from tenant to factory is still the clearer solution.'],
      c: ['key', 'Family fixed at start-up: use profiles. Family chosen per request or tenant: write the factory.'], on: ['fac'], note: '@Configuration @Profile("test") class MemoryStorageConfig { @Bean Orders orders() { … } @Bean UnitOfWork unitOfWork() { … } }', m: ['2', '3', '2 configs'] },
    { tag: 'TRADE-OFF', n: 'Vs others', h: 'Abstract Factory, Factory Method, Builder: which problem do you have?',
      p: ['All three create objects, but they answer different questions. **Factory Method**: which class for this *one* step of my workflow? **Abstract Factory**: which *set* of classes for the whole program part? **Builder**: how do I assemble *one* complex object from many optional parts? If your question mentions neither families nor compatibility, Abstract Factory is too much.',
        'The pattern’s cost is the number of types. Two families of four products mean 4 interfaces, 8 products, 1 factory interface and 2 factories, 15 in total. That is justified when the second family exists, including an in-memory one for tests. With one family it is a layer that every reader must click through for nothing.'],
      table: [['Pattern', 'Creates', 'Varies by', 'Sign you need it'], ['Factory Method', 'one product', 'subclass', 'a hook in a base class'], ['Abstract Factory', 'a family', 'swapping an object', '“these must match”'], ['Builder', 'one complex object', 'calls on the builder', 'many optional parameters'], ['DI container', 'the whole graph', 'configuration', 'family fixed at start-up']],
      c: ['tip', 'The phrase “these must match” in a requirement is the signal for Abstract Factory.'], on: ['fac'], dim: ['famB'], note: '2 families × 4 kinds = 4 + 8 + 1 + 2 = 15 types', m: ['2', '4', '15'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'How to present it in five minutes',
      p: ['Begin with the constraint: “we support several X, and the parts of one X must be used together”. Draw the grid of families and kinds. Then write the factory interface with two methods, one concrete factory, and a client that takes the interface in its constructor. Show the single line that picks the family. This order proves the need before the structure.',
        'Typical follow-ups: *What if we add a new product?* Every factory changes; use a default method. *How does it differ from Factory Method?* Family and composition against one product and inheritance. *Where is it in the JDK?* `java.sql.Connection`. *Would you write it in Spring?* Usually profiles, unless the choice is made per request.'],
      c: ['key', 'Lead with the compatibility constraint; without it the pattern looks like ceremony.'], on: ['client', 'fac'], note: 'grid → interface → one factory → client(ctor) → one decision line', m: ['2', '2', '7'] },
    { tag: 'RECAP', n: 'Rules', h: 'Abstract Factory: the rules to remember',
      p: ['An abstract factory is an object with several create methods whose results are guaranteed to fit together. You choose the object once and pass it around. Families are cheap to add, product kinds are not. Clients see interfaces only and never ask which family they have.',
        'In small Java code the factory can be a record of functions or an enum, and in Spring it is mostly a profile. Recognise it in `Connection`, `DocumentBuilderFactory` and `FileSystem`. Reach for it when the requirement contains the word “matching”, “compatible” or “consistent”.'],
      table: [['Question', 'Answer'], ['Intent', 'create families of related objects by interface'], ['Variation', 'swap the factory object'], ['New family', 'add classes only'], ['New product kind', 'edit every factory (or a `default` method)'], ['Compile-time safety across families', 'generic family type `Db<C>`'], ['JDK', '`Connection`, `DocumentBuilderFactory`, `FileSystem`'], ['Smell', '`instanceof` on the factory']],
      c: ['key', 'One factory object = one family; swap the object and everything changes together.'], on: ['client', 'fac', 'famA', 'famB'], note: 'interface Storage { Orders orders(); Customers customers(); UnitOfWork unitOfWork(); }', m: ['n', 'k', 'n × k'] },
  ],
  code: { title: 'JAVA', name: 'Themes.java', note: 'An enum as abstract factory: two families, three product kinds, one client.', src: `import java.util.*;

interface Button { String draw(); }
interface Checkbox { String draw(boolean on); }
interface Heading { String draw(); }

interface Widgets {                              // abstract factory
    Button button(String label);
    Checkbox checkbox(String label);
    default Heading heading(String text) {       // added later: default keeps old factories compiling
        return () -> text;
    }
}

enum Theme implements Widgets {                  // concrete factories
    PLAIN {
        public Button button(String l) { return () -> "[ " + l + " ]"; }
        public Checkbox checkbox(String l) { return on -> (on ? "[x] " : "[ ] ") + l; }
    },
    FANCY {
        public Button button(String l) { return () -> "(( " + l.toUpperCase() + " ))"; }
        public Checkbox checkbox(String l) { return on -> (on ? "<*> " : "< > ") + l; }
        @Override public Heading heading(String t) { return () -> "~~ " + t + " ~~"; }
    }
}

class LoginForm {                                // client: interfaces only
    private final Widgets w;
    LoginForm(Widgets w) { this.w = w; }
    String render() {
        return String.join("\\n", w.heading("Login").draw(), w.checkbox("remember me").draw(true), w.button("Sign in").draw());
    }
}

public class Themes {
    public static void main(String[] args) {
        for (Theme t : Theme.values()) {         // one loop checks every family
            System.out.println("--- " + t);
            System.out.println(new LoginForm(t).render());
        }
        Theme chosen = Theme.valueOf("fancy".toUpperCase(Locale.ROOT));
        System.out.println(chosen.button("ok").draw());
    }
}`, out: `--- PLAIN
Login
[x] remember me
[ Sign in ]
--- FANCY
~~ Login ~~
<*> remember me
(( SIGN IN ))
(( OK ))` },
  codes: [{ title: 'JAVA', name: 'Storage.java', note: 'Matching products share family state; a type parameter stops mixing at compile time.', src: `import java.util.*;

interface Session { void log(String s); List<String> entries(); }
interface Query<S extends Session> { String runOn(S session); }

interface Db<S extends Session> {                        // S ties the family together
    S open();
    Query<S> insert(String table, String value);
}

class PgSession implements Session {
    private final List<String> sent = new ArrayList<>();
    public void log(String s) { sent.add(s); }
    public List<String> entries() { return sent; }
    int nextId() { return sent.size() + 1; }             // only Postgres sessions have this
}

class MemSession implements Session {
    final Map<String, List<String>> tables = new TreeMap<>();
    public void log(String s) { }
    public List<String> entries() { return List.of(tables.toString()); }
}

class PgDb implements Db<PgSession> {
    private final String schema;                         // family state
    PgDb(String schema) { this.schema = schema; }
    public PgSession open() { return new PgSession(); }
    public Query<PgSession> insert(String table, String v) {
        return s -> {
            int id = s.nextId();                         // no cast needed
            s.log("INSERT INTO " + schema + "." + table + " VALUES (" + id + ", '" + v + "')");
            return "pg id " + id;
        };
    }
}

class MemDb implements Db<MemSession> {
    public MemSession open() { return new MemSession(); }
    public Query<MemSession> insert(String table, String v) {
        return s -> {
            List<String> rows = s.tables.computeIfAbsent(table, k -> new ArrayList<>());
            rows.add(v);
            return "mem id " + rows.size();
        };
    }
}

public class Storage {
    static <S extends Session> void demo(Db<S> db) {     // client: any single family
        S session = db.open();
        System.out.println(db.insert("orders", "tea").runOn(session));
        System.out.println(db.insert("orders", "milk").runOn(session));
        session.entries().forEach(e -> System.out.println("  " + e));
    }
    public static void main(String[] args) {
        demo(new PgDb("shop"));
        demo(new MemDb());
        // new PgDb("shop").insert("orders", "x").runOn(new MemDb().open());   // does not compile
    }
}`, out: `pg id 1
pg id 2
  INSERT INTO shop.orders VALUES (1, 'tea')
  INSERT INTO shop.orders VALUES (2, 'milk')
mem id 1
mem id 2
  {orders=[tea, milk]}` }],
  quiz: [['What does Abstract Factory guarantee?', ['Only one product exists', 'Products from one factory belong to one family', 'Products are immutable'], 1, 'Choosing the factory chooses the whole family.'],
    ['Which change is expensive with this pattern?', ['A new family', 'A new kind of product', 'A new client'], 1, 'Every concrete factory needs the new method.'],
    ['Which JDK type is an abstract factory?', ['`java.sql.Connection`', '`java.util.Optional`', '`java.lang.StringBuilder`'], 0, 'It creates statements, blobs and metadata that all come from one driver.']],
  cheat: ['Intent: create families of related objects through one interface.', 'Grid: rows = families (factories), columns = product kinds (methods).', 'Client takes the factory in its constructor; one composition root decides.', 'New family = add classes. New kind = edit all factories; soften with `default`.', 'Closed set: `enum Theme implements Widgets`. Small: record of `Function`s.', 'Two families alive at once: `Db<S>` turns mixing into a compile error.', 'JDK: `Connection`, `DocumentBuilderFactory`, `FileSystem`, Swing look-and-feel.', 'Spring: `@Profile` configurations; own factory if chosen per tenant or request.'],
}),
'dp-builder': lesson({
  min: 22,
  learn: ['Explain the telescoping constructor and JavaBean problems that Builder solves', 'Write a fluent static nested builder with required and optional values', 'Validate in one place and copy collections in `build()`', 'Use builders with records, and offer `toBuilder()` for modified copies', 'Force the order of required steps with a staged builder', 'Say what Lombok’s `@Builder` generates and where its defaults surprise'],
  met: ['Parameters', 'Half-built objects', 'Extra code'],
  boxes: [['caller', 'Caller', 'user', 'chained calls'], ['bld', 'Builder', 'gear', 'mutable, short-lived'], ['val', 'build()', 'check', 'validate + copy'], ['obj', 'Product', 'doc', 'immutable']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'BUILDER STATE', c: ['to = null', 'subject = ""', 'retries = 3'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'What does `new Mail("a@x", "b@x", null, null, true, false, 3)` mean?',
      p: ['Nobody can read that call without opening the constructor. Is `true` “urgent” or “HTML”? Which of the two addresses is the sender? The compiler cannot help, because swapping two `String`s or two `boolean`s still type-checks. The class started with three parameters. Each new option added one more, and the callers filled the gaps with `null` and `false`.',
        'The **Builder** pattern separates collecting the values from creating the object: `Mail.to("b@x").from("a@x").urgent().retries(3).build()`. Every value has a name at the call site, optional values can be left out, and the finished object appears in one step, complete and immutable. This lesson builds the Java version of the pattern, then its variants and its traps.'],
      c: ['key', 'Builder gives constructor arguments names, defaults and one place for validation.'], bad: ['caller'], dim: ['bld', 'val'], note: 'new Mail("a@x", "b@x", null, null, true, false, 3)   // which boolean is which?', m: ['7', '0', '—'], hub: [['py', 'creational-patterns'], ['sys', 'creational-patterns']] },
    { tag: 'PROBLEM', n: 'Two bad ways', h: 'Telescoping constructors and JavaBeans both fall short',
      p: ['**Telescoping constructors** offer `Mail(to)`, `Mail(to, subject)`, `Mail(to, subject, cc)` and so on, each calling the next. With *n* optional parameters you would need up to 2ⁿ combinations, and two options of the same type cannot even have separate overloads. Callers end up passing values they do not care about just to reach the one they want.',
        '**JavaBeans** use an empty constructor and setters. This reads well, but the object exists before it is complete: between `new Mail()` and the last setter it is in an invalid state, and nothing tells you that `setTo` was forgotten. The setters also rule out `final` fields, so the object cannot be immutable or safely shared between threads. Builder keeps the readable calls and moves the incomplete state into a separate object.'],
      c: ['warn', 'With setters, “forgot a required field” is found by the first user of the object, not by its creator.'], bad: ['obj'], o: { mem: { c: ['Mail m = new Mail();   // to = null, already usable', 'm.setSubject("hi");', 'send(m);               // NullPointerException far away'], hl: [0, 2] } }, note: 'Mail(to) → Mail(to, subject) → Mail(to, subject, cc) → …', m: ['2ⁿ combinations', '1', '0'] },
    { tag: 'SOLUTION', n: 'The shape', h: 'The Java builder: a static nested class with fluent methods',
      p: ['The product has only `private final` fields and a private constructor that takes the builder: `private Mail(Builder b) { this.to = b.to; … }`. The nested `public static class Builder` has the same fields, but mutable and with defaults. Each setter-like method stores a value and returns `this`, so the calls chain. `build()` ends the chain with `return new Mail(this);`.',
        'Nested means that the builder may call the private constructor and that callers write `new Mail.Builder("b@x")`. **Static** matters: an inner, non-static class would need an existing `Mail` before you could create the builder. Put **required** values in the builder’s constructor, so that they cannot be forgotten, and make everything else a method. This is item 2 of Effective Java.'],
      c: ['key', 'Required values go to the builder’s constructor; optional ones are methods returning `this`.'], on: ['caller', 'bld', 'val', 'obj'], f: [['caller', 'bld', 'good', 'subject(…)'], ['bld', 'val', 'good', ''], ['val', 'obj', 'good', 'new Mail(this)']], note: 'public Builder subject(String s) { this.subject = s; return this; }', m: ['2 + 5', '0', '~25 lines'] },
    { tag: 'THEORY', n: 'GoF original', h: 'Theory: the Gang of Four meant something slightly different',
      p: ['The original intent: *separate the construction of a complex object from its representation so that the same construction process can create different representations*. It has a **Director**, which knows the steps, and a **Builder** interface with several implementations, which know the format. One director that walks a document can drive an HTML builder, a Markdown builder or a word counter.',
        'The fluent builder from Effective Java has no director and only one representation. Its goal is readable, safe construction with many parameters. In interviews “Builder” nearly always means the fluent version. Mention the director in one sentence, with an example such as a report generator with `title()`, `row()` and `end()` and two output formats, and you cover both.'],
      c: ['tip', 'GoF Builder: same steps, different outputs, driven by a director. Fluent Builder: many parameters, one output.'], on: ['bld'], note: 'director.export(doc, new HtmlBuilder())   ·   director.export(doc, new MarkdownBuilder())', m: ['steps', '0', '1 per format'] },
    { tag: 'CONCEPT', n: 'Validation', h: '`build()` is the single gate: validate there, after everything is known',
      p: ['Some rules concern one value (`retries >= 0`), others several (“an HTML mail needs a plain-text part”). A setter cannot check the second kind, because the other value may come later. So `build()`, or better the product’s constructor, does it. If the check lives in the constructor, no code path can skip it, even one that you add later beside the builder.',
        'Check the values **after** they have been copied into the product’s fields, not in the builder. The builder is mutable, and another thread could change it between check and copy. Throw `IllegalStateException` for “you forgot something” and `IllegalArgumentException` for “this value is wrong”, with a message that lists **all** problems, so that the caller fixes them in one round.'],
      c: ['key', 'Invariants belong in the product’s constructor; the builder only collects.'], on: ['val', 'obj'], f: [['bld', 'val', 'good', 'values'], ['val', 'obj', 'good', 'valid']], o: { mem: { c: ['html = "<b>hi</b>", text = null', 'build() → IllegalStateException: html mail needs a text part'], hl: [1] } }, note: 'private Mail(Builder b) { to = b.to; html = b.html; text = b.text; if (html != null && text == null) throw …; }', m: ['7', '0', '+5 lines'] },
    { tag: 'PROBLEM', n: 'Leaky lists', h: 'Copy collections in `build()`, or two products share one list',
      p: ['A builder with `cc(String address)` appends to a private `ArrayList`. If the product’s constructor writes `this.cc = b.cc`, both hold the **same** list. Call `build()`, then `cc("eve@x")` on the builder again, and the first, supposedly immutable mail has a new recipient. Reusing a builder for a second product is legal, so this is a real bug and not a theoretical one.',
        'Write `this.cc = List.copyOf(b.cc)`. The copy is unmodifiable, so it also protects against `mail.cc().add(…)` from the caller. `List.copyOf` rejects `null` elements, which is usually welcome. For maps and sets use `Map.copyOf` and `Set.copyOf`; if the order matters, wrap a `new LinkedHashMap<>(…)` with `Collections.unmodifiableMap`, as `Map.copyOf` does not keep it.'],
      c: ['warn', 'An immutable product with a list borrowed from its builder is not immutable.'], bad: ['obj', 'bld'], o: { mem: { c: ['builder.cc ──┐', '            ├──► ArrayList [bob@x, eve@x]   // same list', 'mail1.cc  ──┘'], hl: [1] } }, note: 'this.cc = List.copyOf(b.cc);   // snapshot, unmodifiable', m: ['7', '0', '0'] },
    { tag: 'CONCEPT', n: 'With records', h: 'Records remove the product’s boilerplate, not the need for names',
      p: ['A record gives you the fields, accessors, `equals` and a validating compact constructor for free, so the product shrinks to `record Mail(String to, String subject, List<String> cc, int retries) { … }`. Java has no named or default arguments, though, so `new Mail("b@x", "", List.of(), 3)` still suffers from the readability problem once there are more than three or four components.',
        'Nest the builder in the record: `static Builder to(String to) { return new Builder(to); }`, and let `build()` call the canonical constructor. All validation stays in the compact constructor. The canonical constructor of a public record is public too, so callers *can* bypass the builder. That is harmless as long as the rules live in the constructor.'],
      c: ['tip', 'Record for the data and the checks, nested builder for the names and the defaults.'], on: ['bld', 'obj'], v: 'Java 16: records', note: 'record Mail(String to, String subject, List<String> cc) { Mail { cc = List.copyOf(cc); } static Builder to(String t) { … } }', m: ['4', '0', '~12 lines'] },
    { tag: 'CONCEPT', n: 'toBuilder', h: '`toBuilder()`: change one value of an immutable object',
      p: ['Immutable objects need a way to say “the same, but with a different subject”. With two or three fields, a `withSubject(…)` method is enough. With ten, give the product a `toBuilder()` that returns a builder filled with its current values: `mail.toBuilder().subject("Re: hi").build()`. The original is untouched, and validation runs again on the new combination.',
        'The JDK offers the same idea in `HttpRequest.newBuilder(request, filter)` (Java 16), which starts from an existing request. One detail to watch: the new builder must get its **own** list, `new ArrayList<>(this.cc)`. If you pass the product’s unmodifiable list along, the first `cc(…)` call fails with `UnsupportedOperationException`.'],
      c: ['key', '`toBuilder()` is copy-with-changes for objects with many fields.'], on: ['obj', 'bld', 'val'], f: [['obj', 'bld', 'good', 'toBuilder()'], ['bld', 'val', 'good', '']], note: 'Mail reply = mail.toBuilder().subject("Re: " + mail.subject()).build();', m: ['7', '0', '+6 lines'] },
    { tag: 'CONCEPT', n: 'Staged', h: 'A staged builder makes the compiler demand the required values',
      p: ['With several required values, a builder constructor with four strings has the old problem again. A **staged** (or step) builder returns a different interface after each call: `interface NeedsHost { NeedsPort host(String h); }`, `interface NeedsPort { Optional port(int p); }`, and only the last one has `build()`. Leaving out `port` is now a compile error, and code completion shows exactly one next step.',
        'A single private class can implement all the interfaces, so the run-time cost is nil. The design cost is real: one interface per required value and a fixed order. Use it for public APIs with many callers, or for test-data builders where wrong use is common. `java.net.http` deliberately stays with a plain builder and throws `IllegalStateException` from `build()` when the URI is missing.'],
      c: ['tip', 'Stages move “forgot a required value” from run time to compile time, for one interface per value.'], on: ['caller', 'bld'], o: { mem: { c: ['Conn.builder()  → NeedsHost', '.host("db")     → NeedsPort', '.port(5432)     → Options { user(…), build() }'], hl: [2] } }, note: 'Conn c = Conn.builder().host("db").port(5432).build();   // .host("db").build() does not compile', m: ['2 + n', '0', '+1 interface each'] },
    { tag: 'THEORY', n: 'Inheritance', h: 'Theory: fluent builders and subclasses need a self type',
      p: ['Suppose `Pizza.Builder` has `topping(…)` and returns `Builder`, and `NyPizza.Builder extends Pizza.Builder` adds `size(…)`. Then `new NyPizza.Builder().topping(HAM).size(LARGE)` does not compile, because `topping` returned the **parent** type, which has no `size`. Chaining and inheritance fight each other.',
        'The solution is a recursive generic: `abstract static class Builder<T extends Builder<T>> { T topping(Topping t) { …; return self(); } protected abstract T self(); }`. The subclass declares `extends Pizza.Builder<Builder>` and returns `this` from `self()`. The same trick appears as `Comparable<E>` in `Enum<E extends Enum<E>>`. If that looks heavy for your case, prefer composition and drop the builder hierarchy.'],
      c: ['key', '`Builder<T extends Builder<T>>` with an abstract `self()` keeps the subclass type through the chain.'], on: ['bld'], v: 'Java 5: generics', note: 'abstract static class Builder<T extends Builder<T>> { T topping(Topping t) { toppings.add(t); return self(); } }', m: ['n', '0', '+1 type parameter'] },
    { tag: 'CASE', n: 'JDK', h: 'Builders in the JDK, and look-alikes',
      p: ['`HttpRequest.newBuilder().uri(uri).header("Accept", "text/plain").timeout(…).GET().build()` is the full pattern: a fluent interface, a separate `build()`, an immutable result. `HttpClient.newBuilder()`, `Locale.Builder`, `Calendar.Builder`, `DateTimeFormatterBuilder` and `Stream.builder()` belong to the same group. `ProcessBuilder` collects settings and `start()` is its “build”.',
        '`StringBuilder` is the famous half-match. It collects parts and `toString()` produces the immutable product, but there are no named parameters and nothing to validate. It is fine to mention with that remark. Streams are fluent too, yet each call returns a **new** pipeline stage; fluent style alone does not make a builder.'],
      c: ['tip', 'Best JDK answer: `HttpRequest.newBuilder()`. `StringBuilder` is a builder of text, not the parameter-taming kind.'], on: ['bld', 'obj'], note: 'HttpRequest.newBuilder(URI.create("https://example.com")).timeout(Duration.ofSeconds(5)).build()', m: ['many', '0', 'JDK'] },
    { tag: 'BRIDGE', n: 'Lombok', h: 'What Lombok’s `@Builder` writes for you',
      p: ['`@Builder` on a class or record generates the static nested builder, a `builder()` method and `build()`. `@Singular` on a collection adds a one-element method plus a bulk one and makes the result unmodifiable. `toBuilder = true` adds `toBuilder()`. That is the entire hand-written class from this lesson in one line, at the price of an annotation processor in the build.',
        'Two surprises. A field initialiser is **ignored**: `private int retries = 3;` becomes 0 when built, unless you add `@Builder.Default`; the compiler prints only a warning. And nothing is required: `Mail.builder().build()` compiles and leaves `to` as `null`, unless the field is `@NonNull` or the constructor validates. For JPA entities you must also restore the no-arg constructor that `@Builder` removes.'],
      c: ['warn', 'Lombok’s `@Builder` ignores field initialisers without `@Builder.Default`: your “default 3” silently becomes 0.'], bad: ['bld'], note: '@Builder(toBuilder = true) class Mail { @NonNull String to; @Builder.Default int retries = 3; @Singular("cc") List<String> cc; }', m: ['n', '0', '1 line'] },
    { tag: 'TRADE-OFF', n: 'When', h: 'When a builder pays off, and when it does not',
      p: ['Reach for a builder at about four or more parameters, when several are optional or share a type, or when the object must be immutable and valid from the start. Below that, a constructor or two static factories are clearer: `Money.of(5, "EUR")` needs no builder. A builder also costs one short-lived allocation, which the JIT often removes and which rarely matters.',
        'Consider the alternatives first. Many booleans may really be an `EnumSet<Option>`. A group of parameters that always travel together (`host`, `port`, `user`) may be a missing record. After extracting such types the constructor often has three parameters left, and the need for a builder is gone.'],
      table: [['Situation', 'Use'], ['1–3 clear parameters', 'constructor or static factory'], ['many optional values', 'builder'], ['same but one value differs', '`withX` or `toBuilder()`'], ['required order or values', 'staged builder'], ['many booleans', '`EnumSet` of options'], ['same steps, several formats', 'GoF builder with a director']],
      c: ['tip', 'Before writing a builder, check whether a missing value object is what makes the list long.'], on: ['caller', 'obj'], note: 'Money.of(5, "EUR")  ✓   ·   Money.builder().amount(5).currency("EUR").build()  ✗', m: ['4+', '0', '~25 lines'] },
    { tag: 'RECAP', n: 'Rules', h: 'Builder: the rules to remember',
      p: ['Product: private constructor, final fields, copies of collections, validation. Builder: static nested class, required values in its constructor or in stages, optional methods that return `this`, `build()` at the end. The builder is mutable and belongs to one thread; the product is immutable and can be shared.',
        'In an interview, write the class for a small example, then name the copy bug before anyone asks, and say how a record shortens the product. For “difference from Factory”: a factory decides **which** class to create in one call, a builder assembles **one** class over many calls.'],
      table: [['Part', 'Rule'], ['Builder class', '`public static class Builder`'], ['Required values', 'builder constructor or stages'], ['Optional values', 'method, default, `return this`'], ['Validation', 'in the product’s constructor'], ['Collections', '`List.copyOf(b.items)`'], ['Changed copy', '`toBuilder()`'], ['Forgotten `build()`', 'does not compile if the type is declared, silent in a bare chain']],
      c: ['key', 'Mutable while collecting, immutable once built, validated at the border.'], on: ['caller', 'bld', 'val', 'obj'], note: 'Mail.to("b@x").subject("hi").cc("c@x").build()', m: ['any', '0', '~25 lines'] },
  ],
  code: { title: 'JAVA', name: 'MailDemo.java', note: 'Record + nested builder: required value, defaults, validation, defensive copy, toBuilder.', src: `import java.util.*;

record Mail(String to, String subject, String text, String html, List<String> cc, int retries) {
    Mail {                                                     // every path goes through these checks
        List<String> errors = new ArrayList<>();
        if (to == null || !to.contains("@")) errors.add("to must be an address");
        if (html != null && text == null) errors.add("html mail needs a text part");
        if (retries < 0) errors.add("retries must be >= 0");
        if (!errors.isEmpty()) throw new IllegalArgumentException(String.join("; ", errors));
        cc = List.copyOf(cc);                                  // snapshot
    }

    static Builder to(String address) { return new Builder(address); }

    Builder toBuilder() {
        Builder b = new Builder(to).subject(subject).text(text).html(html).retries(retries);
        cc.forEach(b::cc);
        return b;
    }

    static class Builder {
        private final String to;                               // required
        private String subject = "(no subject)", text, html;   // optional, with defaults
        private final List<String> cc = new ArrayList<>();
        private int retries = 3;

        private Builder(String to) { this.to = to; }
        Builder subject(String s) { subject = s; return this; }
        Builder text(String s) { text = s; return this; }
        Builder html(String s) { html = s; return this; }
        Builder cc(String address) { cc.add(address); return this; }
        Builder retries(int n) { retries = n; return this; }
        Mail build() { return new Mail(to, subject, text, html, cc, retries); }
    }
}

public class MailDemo {
    public static void main(String[] args) {
        Mail.Builder b = Mail.to("bob@x").text("hi").cc("ann@x");
        Mail first = b.build();
        Mail second = b.cc("eve@x").subject("second").build();   // reuse: first must not change
        System.out.println(first);
        System.out.println(second.cc() + " " + first.cc());

        Mail reply = first.toBuilder().subject("Re: " + first.subject()).retries(0).build();
        System.out.println(reply.subject() + " cc=" + reply.cc() + " retries=" + reply.retries());

        try {
            Mail.to("nobody").html("<b>x</b>").retries(-1).build();
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
    }
}`, out: `Mail[to=bob@x, subject=(no subject), text=hi, html=null, cc=[ann@x], retries=3]
[ann@x, eve@x] [ann@x]
Re: (no subject) cc=[ann@x] retries=0
to must be an address; html mail needs a text part; retries must be >= 0` },
  codes: [{ title: 'JAVA', name: 'Variants.java', note: 'A staged builder, a self-typed builder hierarchy, and a GoF director with two formats.', src: `import java.util.*;

record Conn(String host, int port, String user) {
    interface NeedsHost { NeedsPort host(String h); }
    interface NeedsPort { Options port(int p); }
    interface Options { Options user(String u); Conn build(); }

    static NeedsHost builder() { return new Steps(); }

    private static class Steps implements NeedsHost, NeedsPort, Options {
        String host, user = "app"; int port;
        public NeedsPort host(String h) { host = h; return this; }
        public Options port(int p) { port = p; return this; }
        public Options user(String u) { user = u; return this; }
        public Conn build() { return new Conn(host, port, user); }
    }
}

abstract class Pizza {
    final List<String> toppings;
    abstract static class Builder<T extends Builder<T>> {
        private final List<String> toppings = new ArrayList<>();
        T topping(String t) { toppings.add(t); return self(); }   // returns the subclass type
        protected abstract T self();
    }
    Pizza(Builder<?> b) { toppings = List.copyOf(b.toppings); }
}

class Calzone extends Pizza {
    final boolean sauceInside;
    static class Builder extends Pizza.Builder<Builder> {
        private boolean sauce;
        Builder sauceInside() { sauce = true; return this; }
        protected Builder self() { return this; }
        Calzone build() { return new Calzone(this); }
    }
    private Calzone(Builder b) { super(b); sauceInside = b.sauce; }
}

interface DocBuilder { void title(String t); void item(String i); String result(); }   // GoF style

class Markdown implements DocBuilder {
    private final StringBuilder sb = new StringBuilder();
    public void title(String t) { sb.append("# ").append(t); }
    public void item(String i) { sb.append(" | - ").append(i); }
    public String result() { return sb.toString(); }
}

class Html implements DocBuilder {
    private final StringBuilder sb = new StringBuilder();
    public void title(String t) { sb.append("<h1>").append(t).append("</h1>"); }
    public void item(String i) { sb.append("<li>").append(i).append("</li>"); }
    public String result() { return sb.toString(); }
}

public class Variants {
    static String direct(DocBuilder b) {                           // director: knows the steps only
        b.title("Menu");
        for (String s : List.of("tea", "cake")) b.item(s);
        return b.result();
    }
    public static void main(String[] args) {
        System.out.println(Conn.builder().host("db").port(5432).build());
        System.out.println(Conn.builder().host("db").port(5432).user("ann").build());
        Calzone c = new Calzone.Builder().topping("ham").topping("basil").sauceInside().build();
        System.out.println(c.toppings + " " + c.sauceInside);
        System.out.println(direct(new Markdown()));
        System.out.println(direct(new Html()));
    }
}`, out: `Conn[host=db, port=5432, user=app]
Conn[host=db, port=5432, user=ann]
[ham, basil] true
# Menu | - tea | - cake
<h1>Menu</h1><li>tea</li><li>cake</li>` }],
  quiz: [['Why must the nested builder class be `static`?', ['For speed', 'Otherwise you would need a product instance to create the builder', 'So that its fields are shared'], 1, 'An inner class needs an enclosing instance, which does not exist yet.'],
    ['Where should validation of several values together happen?', ['In each builder method', 'In the product’s constructor, reached through build()', 'In the caller'], 1, 'Only then are all values known, and no path can skip it.'],
    ['What does `List.copyOf(b.cc)` prevent?', ['Null pointers in the builder', 'A later builder call changing an already built product', 'Duplicate addresses'], 1, 'Without the copy both objects share one mutable list.']],
  cheat: ['Use at ~4+ parameters, optional values, or same-typed neighbours.', '`public static class Builder`: required values in the constructor, optional methods `return this`.', 'Product: private constructor, final fields, validation inside, `List.copyOf`.', 'Record + nested builder: checks in the compact constructor, names in the builder.', '`toBuilder()` = changed copy; give the new builder its own lists.', 'Staged builder: one interface per required value, forgetting one does not compile.', 'Hierarchy: `Builder<T extends Builder<T>>` + `self()`.', 'Lombok: `@Builder.Default` or initialisers are ignored; nothing is required.'],
}),
'dp-prototype': lesson({
  min: 21,
  learn: ['State the intent of Prototype and when copying beats constructing', 'Explain what `Object.clone()` really does and why its contract is considered broken', 'Tell shallow from deep copies and find the shared parts in a diagram', 'Write copy constructors and polymorphic `copy()` methods', 'Copy object graphs with cycles using an identity map', 'Build a prototype registry and know where Java uses the idea'],
  met: ['Objects copied', 'Shared parts', 'Constructor runs'],
  boxes: [['client', 'Client', 'user', 'asks for a copy'], ['proto', 'Prototype', 'doc', 'configured example'], ['copy', 'The copy', 'doc', 'independent object'], ['part', 'Mutable part', 'chip', 'list, array, child']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'HEAP', c: ['orc → Monster#1 { hp=80, items=List#1 }', 'List#1 [axe, shield]'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How do you create an object that is “like that one”?',
      p: ['A level editor lets the user configure an orc: 80 health points, an axe, a shield, a patrol route. Then the user presses “duplicate” forty times. The editor holds a `Monster` reference and may not even know the concrete class. Calling a constructor means knowing the class and repeating every setting, including those that only this one object has.',
        'The **Prototype** pattern turns this around: the object creates its own copy. The client calls `monster.copy()` and gets a new object of the same class with the same state. The idea is easy, but two words hide all the difficulty: *new* and *same*. How deep does “new” go? That question about shared inner objects is what interviews test with this pattern.'],
      c: ['key', 'Prototype: create new objects by copying a configured example, without knowing its class.'], on: ['client', 'proto'], f: [['client', 'proto', 'good', 'copy()'], ['proto', 'copy', 'good', '']], note: 'Monster m = selected.copy();   // Orc? Troll? the editor does not care', m: ['1', '?', '0'], hub: [['py', 'copying-equality'], ['sys', 'creational-patterns']] },
    { tag: 'THEORY', n: 'Intent', h: 'Theory: when copying is better than constructing',
      p: ['The definition: *specify the kinds of objects to create using a prototypical instance, and create new objects by copying this prototype*. The participants are few. A `Prototype` interface has one method, `copy()`. The concrete classes implement it. The client keeps references to prototypes and copies them.',
        'It pays off in three situations. The **class is unknown** at compile time and only an instance is at hand, as in an editor. The **setup is expensive**: parsing a template, loading a model, compiling rules; you do it once and copy the result. Or the **differences are data**, not behaviour: twenty monster kinds are twenty configured objects, and no subclasses are needed. If none of these holds, use a constructor.'],
      c: ['tip', 'Unknown class, expensive setup, or variants that differ only in data: these are the signs for Prototype.'], on: ['proto', 'copy'], note: 'interface Prototype<T> { T copy(); }', m: ['1', '?', '0'] },
    { tag: 'CONCEPT', n: 'clone()', h: 'What `Object.clone()` really does',
      p: ['`Object.clone()` is a `protected native` method. It allocates a new object of the **run-time class** of `this` and copies every field bit by bit. No constructor runs. It works only if the class implements the marker interface `Cloneable`; otherwise it throws the checked `CloneNotSupportedException`. `Cloneable` itself declares no method at all.',
        'To use it, override it with a wider access and a covariant type: `@Override public Orc clone() { try { return (Orc) super.clone(); } catch (CloneNotSupportedException e) { throw new AssertionError(e); } }`. The call must go through `super.clone()` all the way up. If one class in the chain writes `return new Orc(this)` instead, a subclass’s `clone()` gets an object of the wrong class and the cast fails.'],
      c: ['key', '`super.clone()` keeps the run-time class and copies fields; constructors are skipped.'], on: ['proto', 'copy'], o: { mem: { c: ['orc → Monster#1 { hp=80, items=List#1 }', 'c   → Monster#2 { hp=80, items=List#1 }   // field copied, list shared', 'List#1 [axe, shield]'], hl: [1] } }, note: 'class Orc implements Cloneable { @Override public Orc clone() { … super.clone() … } }', m: ['1', '1', '0'] },
    { tag: 'PROBLEM', n: 'Shallow copy', h: 'The shallow copy: two monsters, one backpack',
      p: ['Copying a field that holds a reference copies the **reference**. After a plain `clone()`, both monsters point to the same `ArrayList`. Give the copy a sword and the original has it too. Primitive fields and references to immutable objects such as `String`, `Integer` or `LocalDate` are harmless, since nobody can change what is shared.',
        'So a shallow copy is right when all parts are immutable, and wrong as soon as one is mutable. The bug is nasty because it does not show at the copy but at a later write, often in another class. In a review, go through the fields one by one and ask of each: if I change this through the copy, does the original change?'],
      c: ['warn', 'Copying a reference shares the object behind it. Every mutable field needs its own decision.'], bad: ['part'], f: [['proto', 'part', 'bad', 'items'], ['copy', 'part', 'bad', 'items']], o: { mem: { c: ['copy.items.add("sword")', 'List#1 [axe, shield, sword]', 'original.items → [axe, shield, sword]   ← surprise'], hl: [2] } }, note: 'copy.items.add("sword");  original.items.size() → 3', m: ['1', '1', '0'] },
    { tag: 'SOLUTION', n: 'Deep copy', h: 'The deep copy: duplicate every mutable part',
      p: ['A deep copy duplicates the mutable parts too, and their mutable parts, until only immutable or deliberately shared objects are left. In `clone()` that means repairing fields after `super.clone()`: `c.items = new ArrayList<>(items);`. This assignment is impossible if `items` is `final`, so `clone()` and `final` fields do not get along. It is one of the main complaints about it.',
        '`new ArrayList<>(items)` copies the list but not its elements. If the elements are mutable, copy each: `items.stream().map(Item::copy).collect(toCollection(ArrayList::new))`. “Deep” is therefore not a yes/no property. Decide for each field where to stop, and write it in the Javadoc. A reference to a parent or a shared texture usually must **not** be duplicated.'],
      c: ['key', 'Deep means: copy until everything still shared is immutable or shared on purpose.'], on: ['copy', 'part'], o: { mem: { c: ['orc.items  → List#1 [Item#1 axe]', 'copy.items → List#2 [Item#2 axe]', 'both.texture → Texture#1 (immutable, shared on purpose)'], hl: [1, 2] } }, note: 'this.items = other.items.stream().map(Item::copy).collect(Collectors.toCollection(ArrayList::new));', m: ['1 + parts', '0', 'per part'] },
    { tag: 'CONCEPT', n: 'Copy ctor', h: 'The copy constructor: what Effective Java recommends',
      p: ['Item 13 advises: do not implement `Cloneable`; write a **copy constructor** `Orc(Orc other)` or a copy factory `static Orc copyOf(Orc other)`. It is ordinary code. Constructors run, so invariants are checked. `final` fields work. No checked exception, no cast, no marker interface with a hidden meaning. The JDK does it throughout: `new ArrayList<>(list)`, `new HashMap<>(map)`, `List.copyOf(…)`.',
        'The collection versions accept an **interface**, such as `Collection<? extends E>`, so they also convert: `new TreeSet<>(hashSet)` copies and sorts. `clone()` can only return the same class. What a copy constructor cannot do is dispatch: `new Orc(x)` names the class, so with only a `Monster` reference in hand you need one more step.'],
      c: ['tip', 'Default choice in Java: copy constructor or copy factory, never `Cloneable`.'], on: ['proto', 'copy'], note: 'Orc(Orc o) { this.hp = o.hp; this.items = new ArrayList<>(o.items); }', m: ['1 + parts', '0', '1'] },
    { tag: 'SOLUTION', n: 'copy() method', h: 'Polymorphic `copy()`: the pattern in modern Java',
      p: ['Combine the two: an abstract `copy()` in the base type, and copy constructors in the classes. `abstract class Monster { protected Monster(Monster o) { … } abstract Monster copy(); }` and `class Orc extends Monster { private Orc(Orc o) { super(o); rage = o.rage; } @Override Orc copy() { return new Orc(this); } }`. Dynamic dispatch picks the class, and the constructor does the work.',
        'Each class copies only its own fields and leaves the rest to `super(o)`. The covariant return type saves callers a cast. The one danger is a subclass that forgets to override `copy()`: `new BossOrc().copy()` then returns a plain `Orc`. Declare the method abstract, make leaf classes `final`, or test that `x.copy().getClass() == x.getClass()` for all of them.'],
      c: ['key', '`copy()` dispatches, the copy constructor copies: no `Cloneable` needed.'], on: ['client', 'proto', 'copy', 'part'], f: [['client', 'proto', 'good', 'copy()'], ['proto', 'copy', 'good', 'new Orc(this)']], note: '@Override Orc copy() { return new Orc(this); }', m: ['1 + parts', '0', '1'] },
    { tag: 'CONCEPT', n: 'Registry', h: 'A prototype registry replaces a class hierarchy with data',
      p: ['Keep configured examples in a map: `registry.put("elite-orc", orcWith(120, "halberd"))`. `spawn("elite-orc")` looks up the prototype and returns a **copy**. New kinds come from a file or an editor while the program runs, and no new class is written. The registry is a factory whose products are described by objects and not by code.',
        'Two rules make it safe. The registry must copy **on the way in** as well, or whoever registered the object can still change the prototype. And it must never hand out the prototype itself. If your objects are immutable, all this falls away: hand out the same object to everyone and use `withX` for variants. Immutability is often the better answer to the same need.'],
      c: ['warn', 'Copy on `register` and on `spawn`; otherwise one caller can change the prototype for all.'], on: ['proto', 'copy'], o: { mem: { c: ['"orc"       → Orc { hp=80,  items=[axe] }', '"elite-orc" → Orc { hp=120, items=[halberd] }', 'spawn("orc") → new Orc, equal state, own list'], hl: [2] } }, note: 'Monster spawn(String kind) { return prototypes.get(kind).copy(); }', m: ['1 per spawn', '0', '1'] },
    { tag: 'THEORY', n: 'Cycles', h: 'Theory: graphs with cycles need a memory of what was copied',
      p: ['If a parent knows its children and each child knows its parent, a naive deep copy recurses for ever: parent copies child, child copies parent, until `StackOverflowError`. Even without a cycle, an object reachable by two paths would be copied **twice**, and the copy would have a different shape from the original.',
        'The solution is a map from original to copy, passed through the recursion: `Node copy(Map<Node, Node> seen)`. Look the node up first. If it is there, return the known copy. If not, create the empty copy, **register it before** following its references, then fill it. Use an `IdentityHashMap`, because two different nodes may be `equals`. Java serialization works the same way internally, with handles.'],
      c: ['key', 'Register the new copy in an `IdentityHashMap` before visiting its neighbours.'], on: ['copy', 'part'], f: [['proto', 'part', 'good', 'child'], ['part', 'proto', 'bad', 'parent']], o: { mem: { c: ['seen: A → A\'   (registered before children)', 'copy B: parent A already seen → A\'', 'copy C: next B already seen → B\''], hl: [0] } }, note: 'Node c = seen.get(this); if (c != null) return c; c = new Node(name); seen.put(this, c); for (Node n : next) c.next.add(n.copy(seen));', m: ['n', '0', 'n'] },
    { tag: 'CASE', n: 'Arrays', h: 'Arrays: the one place where `clone()` is recommended',
      p: ['Arrays implement `Cloneable` with a public, type-safe `clone()`: `int[] b = a.clone();` needs no cast and no exception handling. Effective Java calls it the only compelling use of the facility. `Arrays.copyOf(a, a.length)` is equivalent and `Arrays.copyOfRange` takes a slice.',
        'The copy is shallow. For `int[]` that is complete, but an `int[][]` is an array of references: `grid.clone()` gives a new outer array with the **same rows**. Changing `copy[0][0]` changes the original. This is a favourite output question. The correct version clones each row: `Arrays.stream(grid).map(int[]::clone).toArray(int[][]::new)`.'],
      c: ['warn', '`grid.clone()` on a two-dimensional array shares all rows.'], bad: ['part'], on: ['proto'], o: { mem: { c: ['grid → [row#1, row#2]', 'grid.clone() → [row#1, row#2]   // new outer, same rows', 'deep → [row#3, row#4]'], hl: [1] } }, note: 'int[][] deep = Arrays.stream(grid).map(int[]::clone).toArray(int[][]::new);', m: ['1', 'rows', '0'] },
    { tag: 'CASE', n: 'By serialization', h: 'Deep copy through serialization, and why to avoid it',
      p: ['A popular trick writes the object to a byte array and reads it back. It copies the entire graph, handles cycles and needs three lines, `SerializationUtils.clone(x)` in Commons Lang. The price: every class must be `Serializable`, `transient` fields are lost, constructors are skipped, singletons without `readResolve` get duplicated, and it is slower than a copy constructor by orders of magnitude.',
        'A JSON round trip (`mapper.readValue(mapper.writeValueAsBytes(x), X.class)`) has similar costs and different losses: subclass types disappear without type information, and cycles fail. Both are tolerable in test code. In production, write the copy constructor, or generate it with MapStruct, which can also map a type to itself.'],
      c: ['tip', 'Copying through serialization is a tool for tests, not for a request path.'], bad: ['copy'], note: 'T copy = (T) new ObjectInputStream(new ByteArrayInputStream(bytes)).readObject();', m: ['whole graph', '0', '0'] },
    { tag: 'BRIDGE', n: 'Spring', h: 'Spring’s `prototype` scope is a different thing with the same name',
      p: ['A bean with `@Scope("prototype")` gives a **new instance for each request** to the container. It is not copied from an example: the container runs the constructor and the injection again, from the bean definition. The definition is the “prototype” in a loose sense, so the name is understandable, but there is no `clone()` and no copied state.',
        'The classic trap: a prototype bean injected into a singleton is created **once**, when the singleton is built, and reused from then on. To get a new one per call, inject `ObjectProvider<T>` and call `getObject()`, or use a `@Lookup` method. Also, Spring does not call `@PreDestroy` on prototype beans, so releasing resources is your job.'],
      c: ['warn', 'Prototype scope means “new for every lookup”, not “copy of an example”.'], on: ['client'], dim: ['proto'], note: 'record Orders(ObjectProvider<Cart> carts) { Cart open() { return carts.getObject(); } }', m: ['0', '0', '1 per lookup'] },
    { tag: 'TRADE-OFF', n: 'Compare', h: 'Five ways to copy, compared',
      p: ['For most classes the answer is a copy constructor, plus a `copy()` method if callers hold only the base type. For immutable data you need no copy at all: share the reference and create variants with `withX` or `toBuilder()`. Records push you there, as a record with immutable components is safe to share everywhere.',
        'Ask first whether the copy is necessary. Defensive copies at the boundary of a class are cheap insurance. Deep copies of large graphs, on the other hand, are often a sign that mutable state travels too far. Persistent or immutable structures then solve the cause, while Prototype treats the symptom.'],
      table: [['Way', 'Final fields', 'Keeps subclass', 'Depth', 'Verdict'], ['`clone()`', 'no', 'yes', 'shallow + repairs', 'arrays only'], ['copy constructor', 'yes', 'no', 'you decide', 'default'], ['`copy()` + copy ctor', 'yes', 'yes', 'you decide', 'the pattern'], ['serialization', 'yes', 'yes', 'whole graph', 'tests'], ['immutable + `withX`', 'yes', '—', 'nothing to copy', 'best if possible']],
      c: ['key', 'The cheapest copy is the one you do not need because the object is immutable.'], on: ['copy'], note: 'record Orc(int hp, List<String> items) { Orc withHp(int h) { return new Orc(h, items); } }', m: ['0–n', '0', '0–1'] },
    { tag: 'RECAP', n: 'Rules', h: 'Prototype: the rules to remember',
      p: ['Prototype creates by copying. In Java write it as an abstract `copy()` implemented with copy constructors, decide the depth for each field, and check that every subclass overrides it. Know `clone()` well enough to explain why you do not use it: marker interface without a method, checked exception, no constructor, conflict with `final`, shallow by default.',
        'When asked for “shallow versus deep”, draw two objects and one list, then change the list through the copy. Finish with the exceptions: `clone()` is fine for arrays, two-dimensional arrays need a copy per row, and cycles need an identity map.'],
      table: [['Question', 'Answer'], ['Intent', 'new objects by copying a configured one'], ['Shallow', 'references copied, parts shared'], ['Deep', 'mutable parts copied as well'], ['Recommended', '`copy()` + copy constructor'], ['`Cloneable`', 'marker; without it `clone()` throws'], ['Cycles', '`IdentityHashMap<original, copy>`'], ['Spring “prototype”', 'new instance per lookup, not a copy']],
      c: ['key', 'For each field: immutable → share, mutable → copy, parent → decide.'], on: ['client', 'proto', 'copy', 'part'], note: 'Monster copy() { return new Orc(this); }', m: ['1 + parts', '0', '1'] },
  ],
  code: { title: 'JAVA', name: 'Monsters.java', note: 'Polymorphic copy() with copy constructors, and a registry that copies in and out.', src: `import java.util.*;

final class Item {                                   // mutable part
    String name; int wear;
    Item(String name, int wear) { this.name = name; this.wear = wear; }
    Item(Item o) { this(o.name, o.wear); }
    public String toString() { return name + ":" + wear; }
}

abstract class Monster {
    int hp;
    final List<Item> items;                          // final works with copy constructors
    Monster(int hp, List<Item> items) { this.hp = hp; this.items = new ArrayList<>(items); }
    protected Monster(Monster o) {                   // deep: list and elements
        hp = o.hp;
        items = new ArrayList<>();
        for (Item i : o.items) items.add(new Item(i));
    }
    abstract Monster copy();
    public String toString() { return getClass().getSimpleName() + "(" + hp + ", " + items + ")"; }
}

final class Orc extends Monster {
    private final int rage;
    Orc(int hp, int rage, Item... items) { super(hp, List.of(items)); this.rage = rage; }
    private Orc(Orc o) { super(o); rage = o.rage; }
    @Override Orc copy() { return new Orc(this); }
    int rage() { return rage; }
}

final class Slime extends Monster {
    Slime(int hp) { super(hp, List.of()); }
    private Slime(Slime o) { super(o); }
    @Override Slime copy() { return new Slime(this); }
}

class Registry {
    private final Map<String, Monster> prototypes = new TreeMap<>();
    void register(String kind, Monster m) { prototypes.put(kind, m.copy()); }     // copy in
    Monster spawn(String kind) {
        Monster p = prototypes.get(kind);
        if (p == null) throw new IllegalArgumentException("no prototype: " + kind);
        return p.copy();                                                          // copy out
    }
}

public class Monsters {
    public static void main(String[] args) {
        Orc orc = new Orc(80, 7, new Item("axe", 0));
        Registry reg = new Registry();
        reg.register("orc", orc);
        reg.register("slime", new Slime(10));
        orc.hp = 1;                                  // too late to influence the prototype

        Monster a = reg.spawn("orc"), b = reg.spawn("orc");
        a.items.get(0).wear = 99;                    // deep copy: b is not affected
        a.items.add(new Item("sword", 0));
        System.out.println(a);
        System.out.println(b);
        System.out.println(reg.spawn("slime"));
        System.out.println("rage kept: " + ((Orc) b).rage() + ", same class: " + (a.getClass() == orc.getClass()));
    }
}`, out: `Orc(80, [axe:99, sword:0])
Orc(80, [axe:0])
Slime(10, [])
rage kept: 7, same class: true` },
  codes: [{ title: 'JAVA', name: 'CloneTraps.java', note: 'clone() shallow and repaired, 2-D arrays, and a graph with a cycle.', src: `import java.util.*;

class Shallow implements Cloneable {
    int n = 1;
    List<String> tags = new ArrayList<>(List.of("a"));
    @Override public Shallow clone() {
        try { return (Shallow) super.clone(); } catch (CloneNotSupportedException e) { throw new AssertionError(e); }
    }
}

class Repaired extends Shallow {
    @Override public Repaired clone() {
        Repaired c = (Repaired) super.clone();       // run-time class is kept
        c.tags = new ArrayList<>(tags);              // impossible if tags were final
        return c;
    }
}

class NotCloneable {
    Object tryClone() throws CloneNotSupportedException { return super.clone(); }
}

class Node {
    final String name;
    final List<Node> next = new ArrayList<>();
    Node(String name) { this.name = name; }
    Node copy() { return copy(new IdentityHashMap<>()); }
    private Node copy(Map<Node, Node> seen) {
        Node c = seen.get(this);
        if (c != null) return c;
        c = new Node(name);
        seen.put(this, c);                           // before following references
        for (Node n : next) c.next.add(n.copy(seen));
        return c;
    }
}

public class CloneTraps {
    public static void main(String[] args) {
        Shallow s = new Shallow(), s2 = s.clone();
        s2.n = 5;
        s2.tags.add("b");
        System.out.println("shallow:  n=" + s.n + " tags=" + s.tags);

        Repaired r = new Repaired();
        r.clone().tags.add("b");
        System.out.println("repaired: tags=" + r.tags);

        try {
            new NotCloneable().tryClone();
        } catch (CloneNotSupportedException e) {
            System.out.println("without Cloneable: " + e.getClass().getSimpleName());
        }

        int[][] grid = {{1, 2}, {3, 4}};
        int[][] flat = grid.clone();
        int[][] deep = Arrays.stream(grid).map(int[]::clone).toArray(int[][]::new);
        grid[0][0] = 9;
        System.out.println("flat " + flat[0][0] + ", deep " + deep[0][0]);

        Node a = new Node("a"), b = new Node("b");
        a.next.add(b);
        b.next.add(a);                               // cycle
        Node a2 = a.copy();
        System.out.println("cycle kept: " + (a2.next.get(0).next.get(0) == a2) + ", new object: " + (a2 != a));
    }
}`, out: `shallow:  n=1 tags=[a, b]
repaired: tags=[a]
without Cloneable: CloneNotSupportedException
flat 9, deep 1
cycle kept: true, new object: true` }],
  quiz: [['What does a shallow copy share with the original?', ['Nothing', 'The objects behind its reference fields', 'The primitive fields'], 1, 'References are copied, the objects they point to are not.'],
    ['What does Effective Java recommend instead of `Cloneable`?', ['Serialization', 'A copy constructor or copy factory', 'Reflection'], 1, 'Ordinary code that works with final fields and checks invariants.'],
    ['What does `@Scope("prototype")` do in Spring?', ['Clones an example bean', 'Creates a new instance for each lookup', 'Creates one per request'], 1, 'The constructor and injection run again; nothing is copied.']],
  cheat: ['Intent: create by copying a configured instance; client does not know the class.', 'Write: `abstract Monster copy();` + `Orc copy() { return new Orc(this); }`.', '`Object.clone()`: native, field copy, no constructor, needs `Cloneable`, checked exception.', 'Shallow: parts shared. Deep: copy mutable parts, share immutable ones.', '`final` fields cannot be repaired after `super.clone()`: use a copy constructor.', 'Arrays: `a.clone()` is fine; `int[][]` needs a clone per row.', 'Cycles: `IdentityHashMap`, register the copy before following references.', 'Registry: copy in, copy out. Spring prototype scope ≠ Prototype pattern.'],
}),
};
