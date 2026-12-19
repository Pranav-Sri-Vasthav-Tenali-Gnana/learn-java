import { lesson } from '../mk.js';
export default {
'java-serialization': lesson({
  min: 22,
  learn: ['Turn an object graph into bytes and back with `ObjectOutputStream` and `ObjectInputStream`', 'Predict which fields are saved and which constructors run', 'Control compatibility with `serialVersionUID` and know which class changes are safe', 'Use `transient`, `readObject`, `readResolve` and the serialization proxy correctly', 'Explain how `Externalizable`, enums and records differ', 'Decide when not to use Java serialization at all (almost always)'],
  met: ['Saved', 'Constructor', 'Version check'],
  boxes: [['obj', 'Object graph', 'cut', 'Account → List → String'], ['oos', 'ObjectOutputStream', 'layers', 'writeObject'], ['bytes', 'Byte stream', 'db', 'ac ed 00 05 …'], ['ois', 'ObjectInputStream', 'bolt', 'readObject']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'WHAT THE STREAM CONTAINS', c: ['ac ed 00 05            magic number and version', 'class name + serialVersionUID + field names and types', 'field values, then the referenced objects'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How do you send an object to a file or another JVM?',
      p: ['An object is a set of fields and references that make sense only inside one heap. To store it or send it, you must turn it into bytes: **serialization**. The reverse, building an object from bytes, is **deserialization**. Java has had a built-in mechanism since 1.1 (1997): implement the empty interface `Serializable`, call `writeObject`, and the JVM does the rest by reflection.',
        'It looks like magic, and the price of that magic is the topic of this lesson and the next. You will rarely choose it for new code, yet you still meet it: HTTP session replication, older caches, RMI, Spark jobs, and every exception class, since `Throwable` is `Serializable`. Interviewers ask about `transient`, `serialVersionUID` and singletons because the answers show whether you know what the runtime does.'],
      c: ['key', 'Serializable is a marker interface: it has no methods. It is permission for the runtime to read your private fields.'], on: ['obj', 'oos', 'bytes', 'ois'], f: [['obj', 'oos', 'good', ''], ['oos', 'bytes', 'good', ''], ['bytes', 'ois', 'good', '']], o: { mem: { hl: [0] } }, note: 'out.writeObject(account);   …   Account copy = (Account) in.readObject();', m: ['fields', '-', '-'], v: 'Java 1.1' },
    { tag: 'CONCEPT', n: 'writeObject', h: 'The stream holds a description of the class, then the values',
      p: ['`writeObject` starts with a class descriptor: the class name, its `serialVersionUID`, and the name and type of every serialized field. The field values follow, and then every object they refer to, recursively. The bytecode of the class is **not** in the stream. The receiver must have the class on its own classpath, otherwise `readObject` throws `ClassNotFoundException`.',
        'Every object reached must itself be `Serializable`. If one is not, you get a `NotSerializableException` naming that class, and you get it at run time, since the compiler cannot check it. Typical culprits are a `Thread`, a `Connection`, a logger or a service held in a field. Static fields belong to the class rather than to the object, so they are never written.'],
      c: ['warn', 'One non-serializable object anywhere in the graph makes the whole write fail at run time.'], on: ['obj', 'oos', 'bytes'], o: { mem: { c: ['class Main$Account, UID 1, fields: owner, roles', 'owner = "ana"', 'roles = ArrayList → "admin", "ops"', 'static created: not written'], hl: [0, 1, 2] } }, note: 'java.io.NotSerializableException: Main$Engine', m: ['instance fields', '-', '-'] },
    { tag: 'THEORY', n: 'No constructor', h: 'Deserialization creates objects without calling their constructor',
      p: ['When an ordinary `Serializable` class is read, its constructor does **not** run. The JVM allocates the object and calls the no-argument constructor of the **first superclass that is not serializable** (often `Object`), then fills the fields by reflection, including `final` ones. In the demo, “Account() runs” is printed once, although two accounts exist at the end.',
        'Two consequences follow. First, checks in your constructor are skipped, so a manipulated stream can produce an object your constructor would reject. Second, a non-serializable superclass needs an accessible no-argument constructor, otherwise reading fails with `InvalidClassException: no valid constructor`. Its fields are reset by that constructor, because they were never saved: in the demo, `origin` changes back to `Base()`.'],
      c: ['key', 'readObject is a hidden constructor that takes a byte stream. It bypasses the validation in your real ones.'], on: ['ois'], bad: ['bytes'], o: { mem: { c: ['1  allocate Account (constructor skipped)', '2  run Base() : first non-serializable superclass', '3  set owner, roles from the stream', '4  transient fields stay null / 0 / false'], hl: [0, 1] } }, note: 'origin before: "set by Account"   ·   origin after: "Base()"', m: ['fields', 'skipped', '-'] },
    { tag: 'CONCEPT', n: 'transient', h: '`transient`: leave this field out',
      p: ['A field marked `transient` is skipped when writing and gets its default value when reading: `null`, `0` or `false`. Field initialisers do not run either, since they are part of the constructor. Use it for secrets such as passwords, for values that can be computed again, and for things that cannot be serialized, such as a lock, a thread or an open connection.',
        'The trap is to forget that the field is empty afterwards. A `transient Map<String, Object> cache = new HashMap<>()` is `null` after reading, and the first `cache.get` throws a `NullPointerException`. Restore such fields in `readObject` or create them lazily. The JDK does it constantly: the bucket array of `HashMap` is transient, because hash codes may differ in another JVM, so the map writes its entries and rebuilds the table on reading.'],
      c: ['warn', 'After deserialization a transient field holds its default value, even if it has an initialiser.'], on: ['obj'], dim: ['ois'], o: { mem: { c: ['transient String password  → null', 'transient int hash         → 0', 'transient Map cache = new HashMap<>()  → null, not an empty map'], hl: [2] } }, note: 'private transient String password;   // not written, null after reading', m: ['not transient', 'skipped', '-'] },
    { tag: 'THEORY', n: 'Object graph', h: 'Shared references and cycles survive',
      p: ['Every object written gets a number, a **handle**. When the same object appears again, the stream contains only the handle. Two fields that pointed to one list therefore point to one list after reading, and cycles such as parent ↔ child work without an endless loop. JSON mappers do not do this by default: they duplicate shared objects and fail on cycles.',
        'The handle table has a nasty side effect. If you write an object, change it and write it **again** to the same `ObjectOutputStream`, the second write stores only the handle, and the reader sees the old values. Call `reset()` or use `writeUnshared`. The table also keeps every written object reachable, so a long-lived stream without `reset()` is a memory leak.'],
      c: ['tip', 'Serializing and reading back gives a deep copy that keeps shared references, but it is slow and needs every class to be Serializable.'], on: ['obj', 'oos'], o: { mem: { c: ['write list        → object #1', 'write list again  → “same as #1”', 'change list, write again → still “same as #1” ✗', 'out.reset() → forget handles'], hl: [1, 2] } }, note: 'stale: 1 element   ·   after reset(): 2 elements', m: ['graph', '-', '-'] },
    { tag: 'PROBLEM', n: 'serialVersionUID', h: 'You add a field and yesterday’s files can no longer be read',
      p: ['The stream contains the `serialVersionUID` of the class that wrote it. On reading, it is compared with that of the local class, and a difference throws `InvalidClassException: local class incompatible`. If you do not declare the number, the runtime computes it as a hash of the class name, interfaces, fields, methods and even synthetic members. Adding a method or switching the compiler can change it.',
        'So declare it: `private static final long serialVersionUID = 1L;`. From then on **you** decide when versions are incompatible. The value has no meaning by itself; 1 is as good as any other. `javac -Xlint:serial` warns when it is missing. The field must be `static final long`; with any other type or without `static`, it is silently ignored.'],
      c: ['key', 'Without an explicit serialVersionUID, a harmless refactoring breaks every stored object.'], bad: ['bytes', 'ois'], o: { mem: { c: ['stream:  Ticket, UID 2', 'local :  Ticket, UID 1', '→ InvalidClassException: local class incompatible'], hl: [2] } }, note: 'private static final long serialVersionUID = 1L;', m: ['fields', '-', 'UID equal?'] },
    { tag: 'CONCEPT', n: 'Safe changes', h: 'What you may change while the UID stays the same',
      p: ['With equal UIDs, fields are matched by **name**. A field that is in the class but not in the stream gets its default value; one that is in the stream but not in the class is ignored. So adding and removing fields, adding methods and changing access modifiers are compatible. A new field arriving as `null` or `0` is still something your code must handle.',
        'Incompatible are changing the type of a field (`int` to `long`), changing `Serializable` to `Externalizable`, turning the class into an enum, and renaming or moving the class, because the name is in the stream. Renaming a field compiles and reads without error, yet **loses the data**, since the runtime sees one unknown and one missing field. For long-term storage this coupling to private field names is the strongest argument against the mechanism.'],
      c: ['warn', 'Renaming a private field silently drops its stored value: the private layout is part of your file format.'], on: ['ois'], o: { mem: { c: ['add field        ✓ default value', 'remove field     ✓ ignored', 'rename field     ⚠ old value lost, no error', 'change type      ✗ InvalidClassException', 'rename class     ✗ ClassNotFoundException'], hl: [2, 3, 4] } }, note: 'fields are matched by name, never by position', m: ['by name', 'skipped', 'yes'] },
    { tag: 'SOLUTION', n: 'readObject', h: 'Custom `writeObject` and `readObject`: restore and validate',
      p: ['Declare `private void writeObject(ObjectOutputStream out)` and `private void readObject(ObjectInputStream in)` with exactly these signatures, and the runtime finds them by reflection. Call `defaultWriteObject()` or `defaultReadObject()` first, then handle the extra data in the same order on both sides. This is the place to rebuild transient fields and to check what the constructor would have checked.',
        'Treat the stream as hostile input. Copy mutable parts defensively **before** validating them, as an attacker may keep a second reference to an internal `Date` or list. Throw `InvalidObjectException` if a rule is broken. Because `final` fields cannot be assigned in `readObject`, classes with `final` mutable parts are hard to do correctly this way, which leads to the proxy two steps below.'],
      c: ['tip', 'Every check in the constructor needs a twin in readObject, or the stream is a way around it.'], on: ['ois', 'oos'], o: { mem: { c: ['private void readObject(ObjectInputStream in)', '        throws IOException, ClassNotFoundException {', '    in.defaultReadObject();', '    if (owner == null) throw new InvalidObjectException("owner");', '    cache = new HashMap<>();', '}'], hl: [2, 3, 4] } }, note: 'must be private void readObject(ObjectInputStream) : any other signature is ignored', m: ['+ your data', 'skipped', 'yes'] },
    { tag: 'CASE', n: 'Singletons', h: 'A singleton that becomes two, and `readResolve`',
      p: ['Deserializing a singleton creates a second instance, because the private constructor is not involved. `readResolve` repairs this: if the class has a method `private Object readResolve()`, its result replaces the object just read. Returning `INSTANCE` drops the copy. All instance fields of such a class should be `transient`, as the copy exists for a moment and can be captured.',
        '**Enums** need none of this. An enum constant is written as its name, and reading calls `Enum.valueOf`, so `==` works across JVMs. That is why *Effective Java* recommends a one-constant enum as the safest singleton. The same mechanism explains a production error: renaming an enum constant makes old data unreadable, with an `InvalidObjectException`.'],
      c: ['key', 'Enum constants are serialized by name and resolved to the existing instance, so an enum singleton stays single.'], on: ['ois'], bad: ['obj'], o: { mem: { c: ['class Registry: copy == INSTANCE → false', '+ readResolve() { return INSTANCE; } → true', 'enum Level: copy == Level.HIGH → true, always'], hl: [1, 2] } }, note: 'private Object readResolve() { return INSTANCE; }', m: ['name only', 'never', '-'], hub: [['sys', 'oop-principles']] },
    { tag: 'VERSION', n: 'Records', h: 'Records go through their constructor',
      p: ['A record that implements `Serializable` is read differently: the runtime reads the component values and then calls the **canonical constructor** with them. All your checks run, and no half-built object can ever be observed. The custom hooks `readObject` and `writeObject` are ignored for records; only `readResolve` and `writeReplace` still work. A missing component gets its default value.',
        'The UID rule is relaxed too: a record has the UID `0` unless you declare one, and the values do not have to match on reading. In the demo “Point() runs” is printed twice: once for `new`, once for the read. A compact constructor that rejects a negative coordinate therefore also rejects a manipulated stream. If you must use Java serialization in modern code, use records for the data.'],
      c: ['key', 'For records deserialization is a normal constructor call, so invariants hold.'], on: ['ois', 'obj'], o: { mem: { c: ['1  read x, y from the stream', '2  new Point(x, y)  → compact constructor validates', '3  violation → InvalidObjectException'], hl: [1] } }, note: 'record Point(int x, int y) implements Serializable { Point { if (x < 0) throw … } }', m: ['components', 'runs!', 'not checked'], v: 'Java 16' },
    { tag: 'CONCEPT', n: 'Proxy & Externalizable', h: 'Serialization proxy and `Externalizable`',
      p: ['The **serialization proxy** pattern keeps the private layout out of the stream. `writeReplace()` returns a small object, ideally a record, that holds the logical data; its `readResolve()` builds the real object through the public constructor. The JDK uses it for `List.of`, `EnumSet` and the `java.time` classes: what you find in the stream is `java.util.CollSer` or `java.time.Ser`.',
        '`Externalizable` hands you full control. You implement `writeExternal` and `readExternal`, and nothing is written automatically. Unlike with `Serializable`, the **public no-argument constructor is called** first, so the class must be public-constructible and cannot have `final` fields. It is compact and fast, but both methods are public, which lets anyone call `readExternal` on a live object. Today you would pick a real format instead.'],
      c: ['tip', 'writeReplace plus a record proxy gives you validation, final fields and a stable format together.'], on: ['oos', 'ois'], o: { mem: { c: ['Period ── writeReplace() ──► record PeriodProxy(start, end)', 'stream contains only the proxy', 'PeriodProxy ── readResolve() ──► new Period(start, end)'], hl: [0, 2] } }, note: 'Externalizable: public no-arg constructor runs, then readExternal(in)', m: ['your choice', 'runs', 'yes'] },
    { tag: 'TRADE-OFF', n: 'Should you?', h: 'Why new code should avoid it',
      p: ['Java serialization works only between JVMs, ties the stored data to private field names, is larger and slower than Protobuf, and opens a severe **security hole** when the bytes come from outside. The JDK architects have called it a mistake and plan to replace it. *Effective Java* states it plainly: prefer alternatives to Java serialization.',
        'Use JSON for APIs and configuration, Protobuf or Avro for compact events with a schema, and a database for state. If a framework demands it, as with HTTP session replication or some caches, configure a JSON serializer where that is possible, as Spring Session and Spring Data Redis allow. Where it must stay, keep it inside one trusted system, use records or proxies, and install a filter.'],
      c: ['key', 'Never deserialize Java objects from a source you do not fully control.'], bad: ['bytes', 'ois'], o: { mem: { c: ['JSON            APIs, config, readable', 'Protobuf / Avro  events, compact, schema', 'Java serialization  only legacy, only trusted'], hl: [0, 1] } }, note: 'RedisTemplate default = JdkSerializationRedisSerializer → set a JSON serializer', m: ['private layout', 'skipped', 'fragile'], hub: [['kafka', 'serialization'], ['sys', 'encoding-formats']] },
    { tag: 'RECAP', n: 'Rule table', h: 'Java serialization in one table',
      p: ['`writeObject` stores the class description and the whole object graph, with handles for shared references. `readObject` builds objects without their constructors, checks `serialVersionUID`, matches fields by name and leaves transient ones empty. Enums come back as the same constant, and records go through their canonical constructor.',
        'For interviews, remember the four favourites: what `transient` does, what happens without a `serialVersionUID`, how a singleton survives, and which constructors run. The next lesson shows why reading an untrusted stream can execute an attacker’s code before your cast is even reached, and how filters stop it.'],
      c: ['key', 'No constructor, default values for transient, UID must match, every object in the graph must be Serializable.'], on: ['obj', 'oos', 'bytes', 'ois'], note: 'implements Serializable · transient · serialVersionUID · readResolve', m: ['fields', 'skipped', 'UID'],
      table: [['Kind', 'What is written', 'Constructor on reading', 'Hooks'], ['Serializable class', 'non-transient instance fields', 'only that of the first non-serializable superclass', 'writeObject, readObject, writeReplace, readResolve'], ['Externalizable', 'what you write', 'public no-argument constructor', 'writeExternal, readExternal'], ['record', 'components', 'canonical constructor', 'writeReplace, readResolve'], ['enum', 'constant name', 'none: Enum.valueOf', 'none'], ['static / transient field', 'nothing', '-', 'restore in readObject'], ['UID differs', '-', 'InvalidClassException', 'declare serialVersionUID']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', noviz: true, src: `import java.io.*;
import java.util.*;

public class Main {
    static class Base {                                  // not Serializable
        String origin;
        Base() { origin = "Base()"; }
    }

    static class Account extends Base implements Serializable {
        private static final long serialVersionUID = 1L;
        final String owner;
        final List<String> roles;
        transient String password;
        transient Map<String, String> cache = new HashMap<>();

        Account(String owner, String password, List<String> roles) {
            System.out.println("Account() runs");
            this.owner = owner;
            this.password = password;
            this.roles = new ArrayList<>(roles);
            this.origin = "set by Account";
        }
    }

    record Point(int x, int y) implements Serializable {
        Point { System.out.println("Point() runs"); }
    }

    enum Level { LOW, HIGH }

    static class Registry implements Serializable {
        static final Registry INSTANCE = new Registry();
        private Object readResolve() { return INSTANCE; }
    }

    static class Engine { }
    static class Car implements Serializable { Engine engine = new Engine(); }

    static byte[] write(Object... objects) throws IOException {
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        try (ObjectOutputStream out = new ObjectOutputStream(bytes)) {
            for (Object o : objects) out.writeObject(o);
        }
        return bytes.toByteArray();
    }

    @SuppressWarnings("unchecked")
    static <T> T copy(T o) throws Exception {
        try (ObjectInputStream in = new ObjectInputStream(new ByteArrayInputStream(write(o)))) {
            return (T) in.readObject();
        }
    }

    public static void main(String[] args) throws Exception {
        byte[] head = write("hi");
        System.out.printf("%02x %02x %02x %02x ... %d bytes for \\"hi\\"%n", head[0], head[1], head[2], head[3], head.length);

        Account a = new Account("ana", "s3cret", List.of("admin", "ops"));
        Account b = copy(a);
        System.out.println(b.owner + " " + b.roles + " password=" + b.password + " cache=" + b.cache + " origin=" + b.origin);

        System.out.println(copy(new Point(1, 2)));
        System.out.println("same enum constant: " + (copy(Level.HIGH) == Level.HIGH));
        System.out.println("same singleton: " + (copy(Registry.INSTANCE) == Registry.INSTANCE));

        List<String> shared = new ArrayList<>(List.of("x"));
        List<List<String>> pair = copy(new ArrayList<>(List.of(shared, shared)));
        System.out.println("shared list stays shared: " + (pair.get(0) == pair.get(1)));

        try {
            write(new Car());
        } catch (NotSerializableException e) {
            System.out.println("NotSerializableException: " + e.getMessage());
        }
    }
}`, out: `ac ed 00 05 ... 9 bytes for "hi"
Account() runs
ana [admin, ops] password=null cache=null origin=Base()
Point() runs
Point() runs
Point[x=1, y=2]
same enum constant: true
same singleton: true
shared list stays shared: true
NotSerializableException: Main$Engine` },
  codes: [
    { title: 'JAVA', name: 'Versions.java', noviz: true, src: `import java.io.*;
import java.util.*;

class Ticket implements Serializable {
    private static final long serialVersionUID = 1L;
    String id = "T-1";
}

// The logical form of a Period; the only thing that enters the stream.
record PeriodProxy(int from, int to) implements Serializable {
    private Object readResolve() { return new Period(from, to); }
}

final class Period implements Serializable {
    private final int from, to;
    Period(int from, int to) {
        if (from > to) throw new IllegalArgumentException(from + " > " + to);
        this.from = from;
        this.to = to;
    }
    private Object writeReplace() { return new PeriodProxy(from, to); }
    private void readObject(ObjectInputStream in) throws InvalidObjectException {
        throw new InvalidObjectException("proxy required");
    }
    @Override public String toString() { return from + ".." + to; }
}

public class Main {
    static byte[] write(Object o) throws IOException {
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        try (ObjectOutputStream out = new ObjectOutputStream(bytes)) { out.writeObject(o); }
        return bytes.toByteArray();
    }
    static Object read(byte[] data) throws Exception {
        try (ObjectInputStream in = new ObjectInputStream(new ByteArrayInputStream(data))) { return in.readObject(); }
    }
    static int indexOf(byte[] data, byte[] part) {
        for (int i = 0; i + part.length <= data.length; i++)
            if (Arrays.equals(data, i, i + part.length, part, 0, part.length)) return i;
        return -1;
    }

    public static void main(String[] args) throws Exception {
        // simulate a file written by another version of Ticket: change the UID inside the stream from 1 to 2
        byte[] data = write(new Ticket());
        int uidEnd = indexOf(data, "Ticket".getBytes()) + 6 + 7;      // the UID is the 8 bytes after the class name
        data[uidEnd] = 2;
        try {
            read(data);
        } catch (InvalidClassException e) {
            System.out.println(e.getMessage());
        }

        // proxy: the constructor of Period checks the values
        byte[] period = write(new Period(3, 7));
        System.out.println(read(period));
        System.out.println("stream mentions Period's own fields? " + new String(period, "ISO-8859-1").contains("LPeriod;"));
        period[period.length - 5] = 9;                                 // attacker changes from = 3 to 9
        try {
            read(period);
        } catch (Exception e) {
            System.out.println(e.getClass().getSimpleName() + ": " + e.getMessage());
        }

        // the handle table: writing a changed object again stores only a reference to the first version
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        List<Integer> list = new ArrayList<>(List.of(1));
        try (ObjectOutputStream out = new ObjectOutputStream(bytes)) {
            out.writeObject(list);
            list.add(2);
            out.writeObject(list);
            out.reset();
            out.writeObject(list);
        }
        try (ObjectInputStream in = new ObjectInputStream(new ByteArrayInputStream(bytes.toByteArray()))) {
            System.out.println(in.readObject() + " " + in.readObject() + " " + in.readObject());
        }
    }
}`, out: `Ticket; local class incompatible: stream classdesc serialVersionUID = 2, local class serialVersionUID = 1
3..7
stream mentions Period's own fields? false
IllegalArgumentException: 9 > 7
[1] [1] [1, 2]` },
  ],
  quiz: [
    ['Which constructor runs when a `Serializable` class is deserialized?', ['Its own no-argument constructor', 'The no-argument constructor of its first non-serializable superclass', 'The constructor that was used originally'], 1, 'The class itself is allocated without a constructor call; records are the exception.'],
    ['What is the value of `transient List<String> l = new ArrayList<>()` after reading?', ['An empty list', 'The saved list', 'null'], 2, 'Initialisers belong to the constructor, which is skipped.'],
    ['What does a declared `serialVersionUID` give you?', ['Control over when versions are incompatible', 'Smaller streams', 'Encryption'], 0, 'Without it, a computed hash changes with almost any edit to the class.'],
  ],
  cheat: ['Serializable = marker; every object in the graph must have it, else NotSerializableException.', 'Not written: static and transient fields. transient comes back as null/0/false.', 'Constructors are skipped (only the first non-serializable superclass runs); records call the canonical one.', 'Declare private static final long serialVersionUID; add/remove fields is safe, renaming loses data.', 'readObject = hidden constructor: defaultReadObject, copy, validate, rebuild transients.', 'Singleton: readResolve() or, better, an enum.', 'writeReplace + record proxy = safest form. Best: do not use Java serialization for new code.'],
}),
'serialization-security': lesson({
  min: 20,
  learn: ['Explain why `readObject` on untrusted bytes can run an attacker’s code', 'Describe a gadget chain and why your own classes need no bug for it', 'Write an allow-list with `ObjectInputFilter` (Java 9) and its pattern syntax', 'Set a JVM-wide filter and a filter factory (Java 17)', 'Stop denial-of-service streams with depth, reference, array and byte limits', 'Find hidden deserialization and choose a safe alternative'],
  met: ['Classes allowed', 'Code runs', 'Verdict'],
  boxes: [['net', 'Untrusted bytes', 'server', 'cookie · queue · RMI · upload'], ['filter', 'ObjectInputFilter', 'filter', 'asked for every class'], ['ois', 'ObjectInputStream', 'bolt', 'creates the objects'], ['app', 'Your cast', 'check', '(Order) in.readObject()']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'ORDER OF EVENTS', c: ['1  read class name from the stream', '2  load the class, create the object, run its readObject', '3  return to your code, which casts the result'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why is one harmless-looking line a remote code execution hole?',
      p: ['`Order o = (Order) in.readObject();` looks as if it could only ever produce an `Order`. It cannot promise that. The **stream** names the classes to create, not your code, and the cast is checked after everything has been created. Whoever controls the bytes chooses which of the thousands of classes on your classpath are instantiated, and with which field values.',
        'In 2015 researchers showed ready-made exploits for WebLogic, WebSphere, JBoss and Jenkins that needed nothing but Apache Commons Collections on the classpath. OWASP has listed the problem among its Top 10 since 2017, today under “Software and Data Integrity Failures”. This lesson shows the mechanism with a harmless class, and then the defences the JDK offers.'],
      c: ['key', 'The sender decides which classes are created. Your cast comes too late.'], on: ['net', 'ois'], bad: ['app'], f: [['net', 'ois', 'bad', 'class names'], ['ois', 'app', 'bad', 'too late']], o: { mem: { hl: [1] } }, note: 'Order o = (Order) in.readObject();   // the cast protects nothing', m: ['all on classpath', 'before the cast', '-'] },
    { tag: 'THEORY', n: 'Code while reading', h: 'Reading an object runs methods',
      p: ['Deserialization is not passive. The runtime calls `readObject`, `readResolve`, `readExternal` and `validateObject` of the classes in the stream. Collections go further: `HashMap.readObject` calls `hashCode` and `equals` on its keys, `TreeMap` and `PriorityQueue` call `compareTo` or a `Comparator`, and `BadAttributeValueExpException` in older JDKs called `toString`.',
        'The demo contains a class `Evil` whose `readObject` prints a line. The program casts the result to `String`, which fails with `ClassCastException`; the line has been printed nevertheless. In a real attack, that line starts a process. Catching the `ClassCastException` is useless, and so is checking `instanceof` afterwards, because the damage is done inside `readObject()`.'],
      c: ['warn', 'Validation after readObject() validates the leftovers of an attack that has already run.'], bad: ['ois', 'app'], o: { mem: { c: ['Evil.readObject runs            ← attacker’s moment', 'return to main', '(String) cast → ClassCastException'], hl: [0] } }, note: 'Evil.readObject runs, then ClassCastException', m: ['all', 'yes', 'too late'] },
    { tag: 'CONCEPT', n: 'Gadget chains', h: 'Gadgets: ordinary library classes joined into a weapon',
      p: ['An attacker cannot send you new classes, only use those you already have. A **gadget** is a serializable class whose hook does something useful with its fields. A **chain** connects several: `HashMap.readObject` calls `hashCode` on a key, which is a library object that calls a method on another field, which finally invokes `Runtime.exec` by reflection. Each class alone is correct and harmless.',
        'Commons Collections 3.2.1, with `InvokerTransformer`, is the famous example; chains have been found in Spring, Groovy, Hibernate and the JDK itself. The tool *ysoserial* generates such payloads for authorised tests. The lesson: “my classes are safe” is no argument, since one of your hundred transitive dependencies may complete a chain. Removing a known gadget library helps, but never proves safety.'],
      c: ['key', 'A gadget chain uses only classes you already ship. The bug is accepting the stream, not the library.'], bad: ['ois'], on: ['net'], o: { mem: { c: ['HashMap.readObject → key.hashCode()', '→ library wrapper → transformer.transform(x)', '→ Method.invoke → Runtime.exec("…")'], hl: [0, 1, 2] } }, note: 'every link is a class from your classpath, with field values chosen by the attacker', m: ['3–10 in a chain', 'yes', 'exploit'] },
    { tag: 'PROBLEM', n: 'Denial of service', h: 'A few kilobytes that never finish: the stream bomb',
      p: ['Code execution is not the only risk. Nest `HashSet`s a hundred levels deep, each containing two references to the next, and the hash code of the outermost needs about 2¹⁰⁰ steps. The stream is only a few kilobytes and uses nothing but JDK classes, yet reading it occupies a CPU core for good. This is the “billion laughs” idea transferred to Java objects.',
        'Other variants: an array header that claims two billion elements and makes the JVM allocate gigabytes, or a linked structure so deep that the recursion in `readObject` overflows the stack. An allow-list of classes does not help against these if it contains `HashSet` or arrays. You also need **limits** on depth, references, array length and bytes.'],
      c: ['warn', 'Even pure JDK collections can hang a thread. An allow-list without limits is half a defence.'], bad: ['ois'], on: ['net'], o: { mem: { c: ['set₁₀₀ = { set₉₉a, set₉₉b } …  → 2¹⁰⁰ hashCode calls', 'int[2_000_000_000] header → OutOfMemoryError', '10,000 nested nodes → StackOverflowError'], hl: [0] } }, note: 'maxdepth=10;maxrefs=1000;maxarray=10000;maxbytes=100000', m: ['JDK only', 'hashCode', 'hangs'] },
    { tag: 'SOLUTION', n: 'ObjectInputFilter', h: 'A filter is asked before any class is created',
      p: ['Java 9 (JEP 290, backported to 8u121) added `ObjectInputFilter`. Its `checkInput(FilterInfo)` is called for every class in the stream **before** an instance exists, for every array with its length, and for every back reference. The info object gives `serialClass()`, `arrayLength()`, `depth()`, `references()` and `streamBytes()`.',
        'The result is `ALLOWED`, `REJECTED` or `UNDECIDED`. `REJECTED` aborts with `InvalidClassException: filter status: REJECTED`. `UNDECIDED` means “no opinion”, and if nobody else objects, the class is **accepted**. This is the most frequent mistake in hand-written filters. Set the filter with `in.setObjectInputFilter(f)` directly after creating the stream and before the first read.'],
      c: ['warn', 'UNDECIDED counts as accepted. A filter must end by rejecting everything it does not know.'], on: ['filter', 'ois'], f: [['net', 'filter', 'good', 'class name'], ['filter', 'ois', 'good', 'ALLOWED']], o: { mem: { c: ['ALLOWED    → continue', 'REJECTED   → InvalidClassException: filter status: REJECTED', 'UNDECIDED  → accepted in the end!'], hl: [2] } }, note: 'in.setObjectInputFilter(info -> …);', m: ['you decide', 'before creation', 'per class'], v: 'Java 9' },
    { tag: 'CONCEPT', n: 'Pattern syntax', h: 'The pattern string: an allow-list in one line',
      p: ['`ObjectInputFilter.Config.createFilter("com.shop.Order;java.util.ArrayList;maxdepth=5;!*")` builds a filter from text. Entries are separated by `;` and tested from left to right; the first match wins. `!` rejects, `com.shop.*` matches one package, `com.shop.**` also its subpackages, and the final `!*` rejects everything else. Without `!*`, unknown classes are undecided, so they pass.',
        'Limits (`maxdepth`, `maxrefs`, `maxarray`, `maxbytes`) are checked independently of position. Remember the hidden members of your graph: superclasses count, such as `java.lang.Number` for an `Integer`, and so do the arrays inside collections, checked by component type. An `ArrayList` therefore needs `java.lang.Object` as well, and a `HashMap` needs `java.util.Map$Entry`. Strings need no entry.'],
      c: ['key', 'End every pattern with `!*`. A list of forbidden classes always misses the next gadget.'], on: ['filter'], o: { mem: { c: ['com.shop.Order      this class', 'com.shop.*          package     com.shop.**  + subpackages', 'maxdepth=5;maxrefs=100;maxarray=1000', '!*                  everything else is rejected'], hl: [3] } }, note: 'createFilter("Order;java.util.ArrayList;java.lang.Object;maxdepth=5;!*")', m: ['allow-list', 'no', 'rest rejected'] },
    { tag: 'CODE', n: 'Filter as code', h: '`allowFilter`, `rejectFilter`, `merge`: filters from lambdas',
      p: ['Java 17 added factory methods. `ObjectInputFilter.allowFilter(predicate, REJECTED)` allows the classes the predicate accepts and returns the second argument for all others. `rejectFilter` is the reverse. `merge(a, b)` asks both: one rejection is enough to reject, and one `ALLOWED` suffices otherwise. `rejectUndecidedClass(f)` turns the dangerous “no opinion” about classes into a rejection.',
        'With an allow-list in a `Set<Class<?>>` the compiler checks the names, and renaming a class in the IDE updates the filter as well. Combine it with a pattern that contains only limits. Log what the filter rejects (logger `java.io.serialization`): during introduction it shows forgotten classes, and in production it shows attacks. Test each filter with one allowed and one forbidden class.'],
      c: ['tip', 'allowFilter(Set.of(Order.class, ArrayList.class, Object[].class)::contains, REJECTED) is short, typed and complete.'], on: ['filter'], o: { mem: { c: ['var classes = allowFilter(ALLOWED_CLASSES::contains, REJECTED);', 'var limits  = createFilter("maxdepth=5;maxrefs=100");', 'in.setObjectInputFilter(merge(classes, limits));'], hl: [0, 2] } }, note: 'merge: REJECTED beats ALLOWED beats UNDECIDED', m: ['Set<Class>', 'no', 'typed'], v: 'Java 17' },
    { tag: 'CONCEPT', n: 'JVM-wide filter', h: 'One filter for streams you did not write yourself',
      p: ['Most streams are created in libraries, where you cannot call `setObjectInputFilter`. For them there is the system property `-Djdk.serialFilter=…` with the same pattern syntax, or the entry in `conf/security/java.security`. In code, `ObjectInputFilter.Config.setSerialFilter` does it, but only **once** and early in `main`; a second call throws `IllegalStateException`.',
        'The JVM-wide filter applies to every `ObjectInputStream` without a filter of its own. An allow-list for the whole JVM is difficult, as caches, sessions and monitoring all need different classes. In practice one often starts with limits plus a list of known gadget packages, and gives the critical streams their own strict allow-list. RMI and the JMX agent have built-in filters.'],
      c: ['tip', '-Djdk.serialFilter protects third-party code without changing it. Begin with limits; they seldom break anything.'], on: ['filter', 'ois'], o: { mem: { c: ['java -Djdk.serialFilter="maxdepth=20;maxarray=100000;!org.apache.commons.collections.functors.*"', 'Config.setSerialFilter(f)   once, at the start of main', 'second call → IllegalStateException'], hl: [0] } }, note: 'java -Djdk.serialFilter=maxdepth=20;maxbytes=1000000 -jar app.jar', m: ['whole JVM', 'no', 'default'], v: 'Java 9' },
    { tag: 'VERSION', n: 'Filter factory', h: 'Context-specific filters',
      p: ['Java 9 left a gap: a stream with its own filter ignored the JVM-wide one, so a library could loosen the rules by accident. JEP 415 (Java 17) added the **filter factory**, a `BinaryOperator<ObjectInputFilter>`. It is called whenever a stream is created, and again when a filter is set on it, with the current and the requested filter, and returns the one that applies.',
        'That lets you merge instead of replace: “stream filter **and** JVM-wide limits”. It can also depend on context: a thread-local or `ScopedValue` may say which request is being processed, and the factory selects the matching allow-list. Install it with `Config.setSerialFilterFactory` at start-up or through `jdk.serialFilterFactory`. Most applications need only the merge variant.'],
      c: ['key', 'The factory has the last word: it can guarantee that the JVM-wide rules always remain in force.'], on: ['filter'], o: { mem: { c: ['(current, next) -> next == null ? current', '              : current == null ? next', '              : merge(next, current)'], hl: [2] } }, note: 'ObjectInputFilter.Config.setSerialFilterFactory((cur, next) -> …);', m: ['per context', 'no', 'merged'], v: 'Java 17' },
    { tag: 'THEORY', n: 'Records are safer', h: 'Why records remove one half of the problem',
      p: ['A record is always built with its canonical constructor, so your checks hold and no one can keep a reference to an unfinished object. Custom `readObject` methods in records are ignored. A record of yours can therefore not carry code that runs unexpectedly while reading, apart from the constructor itself.',
        'It does not solve the other half. The stream may still name **any** class in place of your record, and the type of a component is checked only after the component has been created. `record Order(Object payload)` accepts a complete gadget chain. Records protect the **integrity of your data**; only a filter, or no Java serialization at all, protects the **process**.'],
      c: ['warn', 'A record in the code does not mean a record in the stream. You still need the filter.'], on: ['ois', 'app'], dim: ['net'], o: { mem: { c: ['invariants of my type            record ✓   class ✗', 'foreign classes in the stream     record ✗   filter ✓', 'stream bombs                      record ✗   limits ✓'], hl: [1, 2] } }, note: 'record Order(String id, int qty) { Order { if (qty < 1) throw … } }', m: ['any', 'constructor', 'data safe'], v: 'Java 16' },
    { tag: 'CASE', n: 'Hidden streams', h: 'Case: “We don’t use Java serialization”',
      p: ['A team was certain, until a scan found the bytes `ac ed 00 05` in Redis. The Spring `RedisTemplate` uses `JdkSerializationRedisSerializer` by default, and the HTTP sessions were stored the same way. Anyone with write access to Redis could have executed code in every application server. Other typical hiding places: “remember me” cookies (they start with `rO0AB` in Base64), RMI and JMX ports, JMS `ObjectMessage`, and view state.',
        'The remedy took one afternoon: a JSON serializer for the template and the sessions, a new key prefix so that old entries were not read, JMX restricted to localhost, and `-Djdk.serialFilter` with limits as a safety net. A static check now fails the build on new uses of `ObjectInputStream`. Search your own systems for both signatures; it costs minutes.'],
      c: ['tip', 'Search for ac ed 00 05 in binary data and rO0AB in Base64: both mean Java serialization.'], bad: ['net'], on: ['filter'], o: { mem: { c: ['hex     ac ed 00 05 …', 'Base64  rO0ABXQ…', 'look in: Redis, cookies, JMS, RMI/JMX ports, uploads'], hl: [0, 1] } }, note: 'template.setValueSerializer(RedisSerializer.json());', m: ['sessions', 'possible', 'found'] },
    { tag: 'TRADE-OFF', n: 'Alternatives', h: 'Data formats instead of object formats',
      p: ['JSON, Protobuf and Avro transport **data**: the reader decides which class is filled. That closes the basic hole. It reopens when a mapper takes the class name from the data. Jackson’s `activateDefaultTyping` and `@JsonTypeInfo(use = Id.CLASS)` did precisely that and led to dozens of CVEs; use logical names (`Id.NAME`) and fixed subtypes instead. XMLDecoder, SnakeYAML’s old constructor and Kryo without registration have the same flaw.',
        'If you must exchange Java objects, sign the bytes. An **HMAC** checked before `readObject` ensures that only holders of the key can produce streams, which suits cookies. It is no substitute for a filter once the key leaks. The priority is: another format, then HMAC plus filter, then filter alone; a blocklist is never enough.'],
      c: ['key', 'The rule for every format: the reader chooses the type, never the data.'], on: ['app', 'filter'], o: { mem: { c: ['1  JSON / Protobuf / Avro with fixed types', '2  HMAC check, then filter, then readObject', '3  allow-list filter + limits', '✗  blocklist, or a check after reading'], hl: [0] } }, note: '@JsonTypeInfo(use = Id.CLASS)  ✗     use = Id.NAME + @JsonSubTypes  ✓', m: ['fixed by reader', 'no', 'safe'], hub: [['kafka', 'serialization'], ['sys', 'encoding-formats']] },
    { tag: 'RECAP', n: 'Rule table', h: 'Deserialization security in one table',
      p: ['The stream chooses the classes and their hooks run before your cast. Gadget chains are built from libraries you already have, and stream bombs need only JDK classes. The defence is an allow-list with limits that is asked before each object is created, ideally combined with a JVM-wide filter.',
        'For interviews: explain in two sentences why a cast does not help, name JEP 290 and JEP 415, say that undecided means accepted, and recommend a data format first. The next lesson covers the most common one, JSON with Jackson, including the polymorphic typing trap mentioned here.'],
      c: ['key', 'Avoid it. If you cannot: allow-list, limits, `!*` at the end, filter set before the first read.'], on: ['net', 'filter', 'ois', 'app'], note: 'createFilter("com.shop.Order;maxdepth=5;maxrefs=100;!*")', m: ['allow-list', 'no', 'safe'],
      table: [['Threat', 'Example', 'Defence'], ['Foreign classes', 'gadget chain → Runtime.exec', 'allow-list, final !*'], ['Stream bomb', 'nested HashSets', 'maxdepth, maxrefs, maxbytes'], ['Huge array', 'int[2_000_000_000]', 'maxarray'], ['Streams inside libraries', 'Redis, sessions, JMX', '-Djdk.serialFilter'], ['Filter replaced by another', 'library sets its own', 'filter factory + merge (17)'], ['Broken invariants', 'negative quantity', 'records, readObject checks'], ['Type taken from JSON', 'Id.CLASS', 'Id.NAME + fixed subtypes']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', noviz: true, src: `import java.io.*;
import java.util.*;

public class Main {
    record Order(String id, int qty) implements Serializable { }

    // stands for a library class whose hook does something dangerous
    static class Evil implements Serializable {
        private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
            in.defaultReadObject();
            System.out.println("  Evil.readObject runs (a real gadget would start a process)");
        }
    }

    static byte[] write(Object o) throws IOException {
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        try (ObjectOutputStream out = new ObjectOutputStream(bytes)) { out.writeObject(o); }
        return bytes.toByteArray();
    }

    static void read(String label, byte[] data, ObjectInputFilter filter) throws Exception {
        System.out.println(label);
        try (ObjectInputStream in = new ObjectInputStream(new ByteArrayInputStream(data))) {
            if (filter != null) in.setObjectInputFilter(filter);
            Object o = in.readObject();
            System.out.println("  accepted: " + o.getClass().getSimpleName());
        } catch (InvalidClassException e) {
            System.out.println("  " + e.getMessage());
        }
    }

    public static void main(String[] args) throws Exception {
        byte[] order = write(new Order("A1", 2)), evil = write(new Evil());

        System.out.println("cast only");
        try (ObjectInputStream in = new ObjectInputStream(new ByteArrayInputStream(evil))) {
            Order o = (Order) in.readObject();
        } catch (ClassCastException e) {
            System.out.println("  ClassCastException, too late");
        }

        ObjectInputFilter open = ObjectInputFilter.Config.createFilter("Main$Order");
        ObjectInputFilter strict = ObjectInputFilter.Config.createFilter("Main$Order;java.util.ArrayList;java.lang.Object;!*");
        read("pattern without !*", evil, open);
        read("pattern with !*, evil", evil, strict);
        read("pattern with !*, order", order, strict);
        read("list of orders", write(new ArrayList<>(List.of(new Order("A1", 2)))), strict);

        // typed allow-list plus limits (Java 17)
        ObjectInputFilter classes = ObjectInputFilter.allowFilter(
            Set.<Class<?>>of(Order.class, HashSet.class, HashMap.class, Map.Entry[].class)::contains, ObjectInputFilter.Status.REJECTED);
        ObjectInputFilter limits = ObjectInputFilter.Config.createFilter("maxdepth=10;maxrefs=200;maxarray=1000");
        ObjectInputFilter both = ObjectInputFilter.merge(classes, limits);

        // a small stream bomb: 12 levels are harmless, 60 would need about 2^60 hashCode calls
        Set<Object> root = new HashSet<>(), a = root, b = new HashSet<>();
        for (int i = 0; i < 12; i++) {
            Set<Object> a2 = new HashSet<>(), b2 = new HashSet<>();
            a2.add("x");
            a.add(a2); a.add(b2);
            b.add(a2); b.add(b2);
            a = a2; b = b2;
        }
        byte[] bomb = write(root);
        read("bomb, classes only", bomb, classes);
        read("bomb, classes + limits", bomb, both);
        System.out.println("Base64 prefix of every stream: " + Base64.getEncoder().encodeToString(order).substring(0, 5));
    }
}`, out: `cast only
  Evil.readObject runs (a real gadget would start a process)
  ClassCastException, too late
pattern without !*
  Evil.readObject runs (a real gadget would start a process)
  accepted: Evil
pattern with !*, evil
  filter status: REJECTED
pattern with !*, order
  accepted: Order
list of orders
  accepted: ArrayList
bomb, classes only
  accepted: HashSet
bomb, classes + limits
  filter status: REJECTED
Base64 prefix of every stream: rO0AB` },
  codes: [{ title: 'SHELL', name: 'jvm-wide filter', src: `# limits for every ObjectInputStream in this JVM, plus one known gadget package
java -Djdk.serialFilter='maxdepth=20;maxrefs=10000;maxarray=100000;!org.apache.commons.collections.functors.*' -jar app.jar

# find forgotten uses in your own code
grep -rnE 'ObjectInputStream|readObject\\(|JdkSerializationRedisSerializer|XMLDecoder' src/

# log what the filter decides: java.io.serialization.level = FINE   (logging.properties)` }],
  quiz: [
    ['Why does `(Order) in.readObject()` not protect you?', ['Casts are unchecked at run time', 'The object, and its hooks, were already created and run', 'Order might be a record'], 1, 'The ClassCastException comes after the attacker’s code.'],
    ['A filter returns `UNDECIDED` for a class and no other filter objects. Result?', ['Rejected', 'The user is asked', 'Accepted'], 2, 'So every allow-list must end with !* or REJECTED.'],
    ['What stops a stream of nested `HashSet`s?', ['Limits such as maxdepth and maxrefs', 'Using a record', 'Declaring serialVersionUID'], 0, 'HashSet is often on the allow-list, so limits are needed.'],
  ],
  cheat: ['The stream names the classes; hooks run before your cast.', 'Gadget chain: harmless library classes linked to reach Runtime.exec.', 'ObjectInputFilter (9, JEP 290): ALLOWED / REJECTED / UNDECIDED; undecided = accepted.', 'Pattern: "com.shop.Order;maxdepth=5;maxrefs=100;maxarray=1000;!*".', 'Java 17 (JEP 415): allowFilter, merge, filter factory per context.', 'JVM-wide: -Djdk.serialFilter. Signatures: ac ed 00 05, Base64 rO0AB.', 'Best defence: JSON/Protobuf/Avro where the reader picks the type.'],
}),
'json-jackson': lesson({
  min: 24,
  learn: ['Map objects to JSON and back with `ObjectMapper` / `JsonMapper`, and explain how it finds properties', 'Keep generic types with `TypeReference` in spite of erasure', 'Shape JSON with the annotations you meet daily', 'Use the tree model and the streaming API where data binding does not fit', 'Map polymorphic types safely with names, not class names', 'Migrate from Jackson 2 to Jackson 3 and know the changed defaults'],
  met: ['API level', 'Memory', 'Type chosen by'],
  boxes: [['obj', 'Java object', 'cut', 'record, POJO, List, Map'], ['map', 'JsonMapper', 'gear', 'databind: finds properties'], ['tok', 'Parser / generator', 'filter', 'core: token stream'], ['json', 'JSON text', 'doc', '{"id":"A1","qty":2}']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'JSON KNOWS SIX TYPES', c: ['object { }', 'array [ ]', 'string "…"', 'number 12.5', 'true / false', 'null'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'JSON is text; who turns it into your records?',
      p: ['JSON has six kinds of values: object, array, string, number, boolean and null. It knows no dates, no `BigDecimal`, no enums and no classes. The JDK contains no JSON parser (an incubator proposal has been discussed for years), so Java uses libraries. **Jackson** is the standard: Spring Boot, Quarkus, Kafka tools and most SDKs use it. Gson and JSON-B (Jakarta) are the alternatives.',
        'This lesson explains what the mapper does, not just which method to call: how it finds properties, what happens to unknown or missing ones, why `List<Order>` needs a trick, and where security holes open. The runnable demo builds a tiny mapper with reflection so you can see the principle; the Jackson code beside it is for your project, because it needs the library.'],
      c: ['key', 'Everything beyond the six JSON types is a convention between writer and reader: dates, money, enums, types.'], on: ['obj', 'json'], f: [['obj', 'map', 'good', ''], ['map', 'tok', 'good', ''], ['tok', 'json', 'good', '']], note: 'String json = mapper.writeValueAsString(order);   Order o = mapper.readValue(json, Order.class);', m: ['-', '-', '-'], hub: [['rest', 'representations'], ['rest', 'json-conventions']] },
    { tag: 'CONCEPT', n: 'Three levels', h: 'Streaming, tree, data binding',
      p: ['Jackson has three layers. **Streaming** (`jackson-core`) reads tokens one after another: `START_OBJECT`, property name, value. It needs constant memory and is the fastest. The **tree model** builds a `JsonNode` for every value, which you navigate freely. **Data binding** (`jackson-databind`) converts between JSON and your classes, and is what you use 95% of the time.',
        'Each level is built on the one below. The tree costs several times the size of the text in memory. The third artifact, `jackson-annotations`, contains `@JsonProperty` and its relatives, with no dependencies, so that your domain classes need only this small jar. Other formats plug in at the bottom: the same mapper classes exist for XML, YAML, CSV, CBOR and Avro.'],
      c: ['tip', 'Default to data binding. Use the tree for unknown structure, and streaming for gigabytes.'], on: ['map', 'tok'], o: { mem: { c: ['streaming     JsonParser / JsonGenerator    constant memory', 'tree          JsonNode                      whole document', 'data binding  readValue / writeValue        your objects'], hl: [2] } }, note: 'jackson-core  ←  jackson-databind  →  jackson-annotations', m: ['3 levels', 'O(1) … O(n)', '-'] },
    { tag: 'THEORY', n: 'Finding properties', h: 'How the mapper discovers names and values',
      p: ['On first use of a class, the mapper inspects it by reflection and builds a serializer, which it **caches**. For writing it takes public getters (`getName()` → `name`, `isActive()` → `active`), record components and public fields. For reading it needs a way to create the object: a no-argument constructor plus setters, a constructor with `@JsonCreator`, or the canonical constructor of a record.',
        'This explains typical surprises. A method called `getFullName()` adds a property nobody planned. A class with only private fields and no getters fails with “No serializer found”. A missing default constructor fails on reading with “no Creators, like default constructor, exist”. Constructor parameters need their names in the class file (`-parameters`, set by Spring Boot’s build plugins) or `@JsonProperty`. Records have neither problem, and are the best DTOs.'],
      c: ['key', 'Use records as DTOs: names, constructor and immutability come for free (since Jackson 2.12).'], on: ['obj', 'map'], o: { mem: { c: ['getTotal()        → "total"', 'isPaid()          → "paid"', 'record Order(String id, int qty) → "id", "qty"', 'private field, no getter → invisible'], hl: [2] } }, note: 'record Order(String id, int qty) {}   →   {"id":"A1","qty":2}', m: ['databind', 'cached per class', 'your code'] },
    { tag: 'PROBLEM', n: 'Generic types', h: '`readValue(json, List.class)` gives you maps',
      p: ['`List<Order> l = mapper.readValue(json, List.class)` compiles with an unchecked warning and seems to work, until `l.get(0).id()` throws a `ClassCastException: LinkedHashMap cannot be cast to Order`. Because of **erasure**, the mapper received only `List`. Knowing nothing about the elements, it chose its defaults: objects become `LinkedHashMap`, arrays `ArrayList`, numbers `Integer`, `Long` or `Double`.',
        'The way out is `new TypeReference<List<Order>>() {}`. The braces create an **anonymous subclass**, and the type argument of a superclass is stored in the class file, where reflection finds it (`getGenericSuperclass`). The demo rebuilds this in three lines. Alternatives are `Order[].class`, or `mapper.readerForListOf(Order.class)`. Spring’s `ParameterizedTypeReference` uses the same trick.'],
      c: ['warn', 'A ClassCastException with LinkedHashMap nearly always means: a generic type was read without TypeReference.'], bad: ['obj'], on: ['map'], o: { mem: { c: ['List.class                           → List<LinkedHashMap>', 'new TypeReference<List<Order>>() {}  → List<Order>', 'Order[].class                        → Order[]'], hl: [1] } }, note: 'List<Order> orders = mapper.readValue(json, new TypeReference<List<Order>>() {});', m: ['databind', '-', 'TypeReference'] },
    { tag: 'CODE', n: 'Annotations', h: 'The annotations you meet every week',
      p: ['`@JsonProperty("order_id")` sets a name, `@JsonIgnore` hides a property, and `@JsonInclude(NON_NULL)` leaves out nulls. `@JsonFormat(pattern = "dd.MM.yyyy")` formats a date. `@JsonAlias({"qty", "amount"})` accepts older names on reading only, which helps when renaming. `@JsonValue` on a method makes a wrapper such as `Money` or an enum appear as a single value, and `@JsonCreator` reads it back.',
        'Passwords deserve care: `@JsonProperty(access = WRITE_ONLY)` accepts the value in requests but never returns it. Still better is a separate response DTO without that field, since a forgotten annotation leaks data silently. For snake_case names throughout, do not annotate every field; set a `PropertyNamingStrategies.SNAKE_CASE` on the mapper once.'],
      c: ['tip', 'Do not return entities. A response record shows at a glance what leaves your system.'], on: ['obj', 'map'], o: { mem: { c: ['@JsonProperty("order_id") String id', '@JsonInclude(JsonInclude.Include.NON_NULL)', '@JsonAlias("qty") int quantity', '@JsonProperty(access = WRITE_ONLY) String password'], hl: [0, 3] } }, note: '{"order_id":"A1","quantity":2}   // no password, no nulls', m: ['databind', '-', 'annotations'] },
    { tag: 'PROBLEM', n: 'Unknown and missing', h: 'Extra fields, missing fields and null',
      p: ['A partner adds a field to the response, and your client fails: in Jackson 2 `FAIL_ON_UNKNOWN_PROPERTIES` is **on** by default. A tolerant reader switches it off; Spring Boot does so for you, and Jackson 3 made “off” the default. The price: a misspelt `quantiy` in a request is ignored silently. For incoming commands you may want strictness, for responses tolerance.',
        'Missing fields are more treacherous. In a record `int qty` absent from the JSON becomes **0**, which no validation can distinguish from a real 0. Use `Integer` and check for `null` with Bean Validation. Jackson 3 enables `FAIL_ON_NULL_FOR_PRIMITIVES`, which turns a missing primitive component into an error. For PATCH requests, “absent” and “null” have different meanings, so read a `JsonNode` or use `JsonNullable`.'],
      c: ['warn', 'A primitive cannot say “missing”. Use wrapper types in request DTOs and validate them.'], bad: ['json', 'obj'], o: { mem: { c: ['{"id":"A1","color":"red"}  unknown → error (2.x) / ignored (3.x, Spring Boot)', '{"id":"A1"}  int qty → 0 (2.x) / error (3.x)', '{"qty":null} ≠ {}   for PATCH'], hl: [1] } }, note: 'UnrecognizedPropertyException: Unrecognized field "color"', m: ['databind', '-', 'feature flags'] },
    { tag: 'CONCEPT', n: 'Dates and numbers', h: 'Instant, BigDecimal and IDs that change their value',
      p: ['Dates: write ISO-8601 text such as `"2026-12-19T10:15:30Z"`. Jackson 2 needs the `jackson-datatype-jsr310` module and `WRITE_DATES_AS_TIMESTAMPS` switched off, otherwise you get numbers or arrays like `[2026,12,19]`. Jackson 3 supports `java.time` directly and writes text by default. Use `Instant` or `OffsetDateTime`; a `LocalDateTime` has no zone, so the receiver must guess.',
        'Numbers: JSON does not limit precision, but readers do. In a tree or `Map`, `12.10` becomes a `Double`; bind money to `BigDecimal`, or enable `USE_BIG_DECIMAL_FOR_FLOATS`. JavaScript stores every number as a double, so integers above 2⁵³ − 1 lose digits: the ID `9007199254740993` arrives in the browser as `…992`. Send 64-bit IDs as strings.'],
      c: ['key', 'Dates as ISO text with an offset, money as BigDecimal, 64-bit IDs as strings.'], on: ['json', 'obj'], o: { mem: { c: ['Instant     → "2026-12-19T10:15:30Z"', 'BigDecimal  → 12.10', 'long id     → "9007199254740993"  (as a string)'], hl: [0, 1, 2] } }, note: '(long) (double) 9007199254740993L  =  9007199254740992', m: ['databind', '-', 'your types'] },
    { tag: 'CONCEPT', n: 'Tree model', h: '`JsonNode`: when the structure is not known beforehand',
      p: ['`JsonNode root = mapper.readTree(json)` gives a navigable tree. `root.path("customer").path("city")` never returns `null`: a missing step yields a `MissingNode`, on which you can go on. `get("x")`, in contrast, returns `null`. JSON Pointer is shorter for deep structures: `root.at("/items/0/sku")`. To read values, use `asInt(default)` or the typed variants.',
        'Good uses are webhooks whose type is in a field, PATCH requests, logging, and transforming documents you only pass on. `ObjectNode` and `ArrayNode` are mutable: `((ObjectNode) root).remove("password")`. Convert part of the tree with `mapper.treeToValue(node, Order.class)`. Do not build your whole application on `JsonNode`, since every access is a string and the compiler no longer helps.'],
      c: ['tip', 'path() for optional steps, get() only where you check for null, at("/a/0/b") for depth.'], on: ['map', 'json'], o: { mem: { c: ['root.get("x").get("y")      → NullPointerException if x is absent', 'root.path("x").path("y")    → MissingNode', 'root.at("/items/0/sku")     → "A1"'], hl: [1, 2] } }, note: 'String type = mapper.readTree(body).path("type").asText("unknown");   // 3.x: asString', m: ['tree', 'whole document', 'you, by hand'] },
    { tag: 'SOLUTION', n: 'Polymorphism', h: 'A `List<Payment>` with cards and transfers',
      p: ['Reading an interface needs a hint about the concrete class. `@JsonTypeInfo(use = Id.NAME, property = "type")` writes a discriminator such as `"type":"card"`, and `@JsonSubTypes` maps names to classes. In Jackson 3 a **sealed** interface needs no list of subtypes, because the mapper reads the permitted classes; you still give each a `@JsonTypeName`, so that renaming a class does not change the API.',
        'Never use `Id.CLASS` with outside data. The JSON would then say `"@class":"com.evil.Gadget"`, and the sender would pick the class, exactly the hole of the previous lesson. The same goes for `activateDefaultTyping` without a strict `PolymorphicTypeValidator`. Unknown names cause an `InvalidTypeIdException`, unless you define a `defaultImpl`, which is worth it for events from newer producers.'],
      c: ['warn', 'Id.NAME with fixed subtypes is safe. Id.CLASS and default typing let the sender choose the class.'], on: ['map', 'obj'], o: { mem: { c: ['{"type":"card","last4":"4242"}      → Card', '{"type":"transfer","iban":"DE…"}    → Transfer', '{"@class":"com.evil.Gadget"}        → never allow'], hl: [0, 1] } }, note: '@JsonTypeInfo(use = Id.NAME, property = "type") sealed interface Payment permits Card, Transfer', m: ['databind', '-', 'name → class'] },
    { tag: 'CASE', n: 'Cycles and lazy loading', h: 'Case: StackOverflow on a customer with orders',
      p: ['A controller returns a JPA entity. `Customer` has a list of orders, every `Order` has its customer, and Jackson follows both until the nesting limit: “Document nesting depth exceeds the maximum allowed”, in older versions a `StackOverflowError`. A colleague adds `@JsonIgnore`, and the next error follows: `LazyInitializationException`, or hundreds of SQL queries because the getters load lazy collections.',
        '`@JsonManagedReference` / `@JsonBackReference` or `@JsonIdentityInfo` break the cycle, but they treat the symptom. The cause is that the database model has become the API. The team introduced `record CustomerView(String id, String name, List<OrderView> orders)`, filled by a query that loads what is needed. The cycle cannot occur any more, and later changes to the tables no longer change the JSON.'],
      c: ['key', 'Entities in JSON cause cycles, lazy-loading errors and data leaks. Map them to records first.'], bad: ['obj', 'map'], o: { mem: { c: ['customer → orders → customer → orders → …', 'patch: @JsonIgnore, @JsonBackReference', 'cure: record CustomerView(id, name, List<OrderView>)'], hl: [2] } }, note: 'Document nesting depth (1001) exceeds the maximum allowed (1000)', m: ['databind', 'explodes', '-'] },
    { tag: 'CODE', n: 'Large data', h: 'Streaming gigabytes, and one mapper for everything',
      p: ['A 5 GB array does not fit into a `List`. `mapper.readerFor(Order.class).readValues(inputStream)` returns a `MappingIterator`, which binds one element at a time with constant memory. For NDJSON, one document per line, the same call works. For writing, `writer.writeValues(out)` creates a sequence writer. With `JsonParser` you can also skip whole subtrees (`skipChildren`).',
        'Create the mapper **once** and share it. It is thread-safe after configuration, and its expensive part is the cache of serializers; a new mapper per request throws that away and is a classic performance error. In Jackson 2 reconfiguring a mapper in use is undefined behaviour. Jackson 3 closes this trap: mappers are immutable and come from a builder, with `rebuild()` for variants.'],
      c: ['tip', 'One shared mapper per configuration. In Spring Boot inject it; do not write new ObjectMapper().'], on: ['tok', 'map'], o: { mem: { c: ['try (MappingIterator<Order> it =', '        mapper.readerFor(Order.class).readValues(in)) {', '    while (it.hasNext()) handle(it.next());', '}'], hl: [1, 2] } }, note: 'static final JsonMapper MAPPER = JsonMapper.builder()….build();', m: ['streaming + binding', 'one element', 'readerFor'] },
    { tag: 'VERSION', n: 'Jackson 3', h: 'Jackson 3: new packages, safer defaults',
      p: ['Jackson 3.0 appeared in October 2025 and is the default in Spring Boot 4. It needs Java 17. Packages and Maven groups changed from `com.fasterxml.jackson` to **`tools.jackson`**, so 2 and 3 can coexist in one application. The exception: `jackson-annotations` keeps its old name, so `@JsonProperty` still works for both. But `@JsonSerialize` and `@JsonDeserialize` have moved, and the old ones are **silently ignored**.',
        'Exceptions are now unchecked (`JacksonException`), so no more `throws JsonProcessingException`. Defaults changed: dates as text, unknown properties ignored, null for primitives rejected, trailing text after the document rejected, enums through `toString`, POJO properties sorted alphabetically. `JsonSerializer` is now `ValueSerializer`. `JsonMapper.builderWithJackson2Defaults()` restores much of the old behaviour during migration.'],
      c: ['warn', 'Migration trap: @JsonSerialize from the old package still compiles if Jackson 2 is on the classpath, but does nothing.'], on: ['map'], o: { mem: { c: ['com.fasterxml.jackson.databind.ObjectMapper → tools.jackson.databind.json.JsonMapper', 'com.fasterxml.jackson.annotation.*           unchanged', 'JsonProcessingException (checked) → JacksonException (unchecked)'], hl: [0, 2] } }, note: 'JsonMapper mapper = JsonMapper.builder().enable(SerializationFeature.INDENT_OUTPUT).build();', m: ['databind', '-', 'new defaults'], v: 'Java 17+' },
    { tag: 'TRADE-OFF', n: 'Limits and choices', h: 'Untrusted JSON and alternatives to reflection',
      p: ['Since 2.15 Jackson limits its input: nesting depth 1,000 (500 in version 3), numbers up to 1,000 characters, and a maximum string length. They stop documents that would otherwise exhaust stack or CPU. The total size is not limited, so cap the request body in the server. And JSON from outside is only well-formed after parsing, not valid: check it with Bean Validation or a JSON Schema.',
        'Reflection costs start-up time and needs configuration for GraalVM native images. Alternatives generate code at compile time: Micronaut Serialization, Quarkus’ Jackson extension, or Moshi and kotlinx.serialization for Kotlin. Gson is small but in maintenance mode. Where both ends are yours and volume is high, Protobuf beats any JSON library, at the cost of readability.'],
      c: ['tip', 'Parsing proves syntax. Validation of meaning is a separate step.'], on: ['tok', 'json'], o: { mem: { c: ['depth ≤ 1000 (2.x) / 500 (3.x)', 'number ≤ 1000 characters', 'total size: your job (server limit)'], hl: [2] } }, note: 'record NewOrder(@NotBlank String sku, @NotNull @Positive Integer qty) {}', m: ['all', 'limited', '-'], hub: [['sys', 'encoding-formats']] },
    { tag: 'RECAP', n: 'Rule table', h: 'JSON with Jackson in one table',
      p: ['The mapper finds properties through getters or record components, creates objects through constructors, and caches what it learned. Erasure makes `TypeReference` necessary. Dates, money and large IDs need a deliberate representation, and polymorphic data needs names rather than classes.',
        'For interviews, prepare these: how `TypeReference` works, why the mapper is shared, what happens to unknown and missing properties, how you break cycles, and what changed in Jackson 3. Next come XML, its three parsers, and an attack that reads files from your server through a document type declaration.'],
      c: ['key', 'Records as DTOs, one shared mapper, TypeReference for generics, Id.NAME for polymorphism.'], on: ['obj', 'map', 'tok', 'json'], note: 'mapper.readValue(json, new TypeReference<List<Order>>() {})', m: ['databind', 'shared mapper', 'reader'],
      table: [['Task', 'Solution', 'Trap'], ['Read a List<Order>', 'new TypeReference<List<Order>>() {}', 'List.class gives LinkedHashMaps'], ['Optional number in a request', 'Integer + @NotNull', 'int becomes 0'], ['Date', 'Instant → ISO text', 'timestamps or arrays in 2.x'], ['Money / long IDs', 'BigDecimal / string', 'double precision'], ['Interface', 'Id.NAME + subtypes or sealed (3.x)', 'Id.CLASS is a security hole'], ['Huge file', 'readerFor(…).readValues(in)', 'readValue loads everything'], ['Parent ↔ child', 'view records', 'endless nesting'], ['Jackson 3', 'tools.jackson, builder, unchecked', 'old @JsonSerialize ignored']] },
  ],
  code: { title: 'JAVA', name: 'TinyMapper.java', noviz: true, src: `import java.lang.reflect.*;
import java.math.BigDecimal;
import java.util.*;

// What a JSON mapper does, reduced to 60 lines: find properties by reflection, keep generics with a type token.
public class Main {
    record Item(String sku, int qty, BigDecimal price) { }
    record Order(String id, List<Item> items, String note) { }

    static String toJson(Object o) {
        if (o == null || o instanceof Number || o instanceof Boolean) return String.valueOf(o);
        if (o instanceof List<?> l) {
            StringJoiner j = new StringJoiner(",", "[", "]");
            for (Object e : l) j.add(toJson(e));
            return j.toString();
        }
        if (o instanceof Record r) {
            StringJoiner j = new StringJoiner(",", "{", "}");
            for (RecordComponent c : r.getClass().getRecordComponents()) {
                try {
                    c.getAccessor().setAccessible(true);
                    Object v = c.getAccessor().invoke(r);
                    if (v != null) j.add(quote(c.getName()) + ":" + toJson(v));       // like @JsonInclude(NON_NULL)
                } catch (ReflectiveOperationException e) {
                    throw new IllegalStateException(e);
                }
            }
            return j.toString();
        }
        return quote(o.toString());
    }

    static String quote(String s) {
        StringBuilder sb = new StringBuilder("\\"");
        for (char c : s.toCharArray()) {
            if (c == '"' || c == '\\\\') sb.append('\\\\').append(c);
            else if (c == '\\n') sb.append("\\\\n");
            else if (c < 0x20) sb.append(String.format("\\\\u%04x", (int) c));
            else sb.append(c);
        }
        return sb.append('"').toString();
    }

    // tree (Map/List/String/Number) → object of the wanted type
    static Object bind(Object node, Type type) throws ReflectiveOperationException {
        if (node == null) return type == int.class ? (Object) 0 : null;               // a missing int becomes 0!
        if (type instanceof ParameterizedType p && p.getRawType() == List.class) {
            List<Object> out = new ArrayList<>();
            for (Object e : (List<?>) node) out.add(bind(e, p.getActualTypeArguments()[0]));
            return out;
        }
        if (type instanceof Class<?> c && c.isRecord()) {
            RecordComponent[] parts = c.getRecordComponents();
            Object[] args = new Object[parts.length];
            Class<?>[] types = new Class<?>[parts.length];
            for (int i = 0; i < parts.length; i++) {
                types[i] = parts[i].getType();
                args[i] = bind(((Map<?, ?>) node).get(parts[i].getName()), parts[i].getGenericType());
            }
            Constructor<?> canonical = c.getDeclaredConstructor(types);
            canonical.setAccessible(true);
            return canonical.newInstance(args);
        }
        return node;
    }

    // the TypeReference trick: an anonymous subclass remembers its type argument
    static abstract class TypeRef<T> {
        final Type type = ((ParameterizedType) getClass().getGenericSuperclass()).getActualTypeArguments()[0];
    }

    public static void main(String[] args) throws Exception {
        Order order = new Order("A1", List.of(new Item("pen", 2, new BigDecimal("1.50"))), null);
        System.out.println(toJson(order));
        System.out.println(toJson(new Order("B2", List.of(), "say \\"hi\\"\\n")));

        List<Map<String, Object>> tree = List.of(Map.of("sku", "ink", "qty", 3, "price", new BigDecimal("7.10")), Map.of("sku", "cap"));
        System.out.println(new TypeRef<List<Item>>() { }.type);
        System.out.println(bind(tree, new TypeRef<List<Item>>() { }.type));
        System.out.println("bound to List.class: " + bind(tree.subList(1, 2), List.class) + " ← still maps");

        long id = 9007199254740993L;
        System.out.println("id in JavaScript: " + (long) (double) id);
    }
}`, out: `{"id":"A1","items":[{"sku":"pen","qty":2,"price":1.50}]}
{"id":"B2","items":[],"note":"say \\"hi\\"\\n"}
java.util.List<Main$Item>
[Item[sku=ink, qty=3, price=7.10], Item[sku=cap, qty=0, price=null]]
bound to List.class: [{sku=cap}] ← still maps
id in JavaScript: 9007199254740992` },
  codes: [
    { title: 'JAVA', name: 'JacksonDemo.java (needs tools.jackson.core:jackson-databind)', norun: true, src: `import com.fasterxml.jackson.annotation.*;          // annotations keep the old package
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.*;
import tools.jackson.databind.json.JsonMapper;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
sealed interface Payment permits Card, Transfer { }
@JsonTypeName("card")     record Card(String last4) implements Payment { }
@JsonTypeName("transfer") record Transfer(String iban) implements Payment { }

@JsonInclude(JsonInclude.Include.NON_NULL)
record Order(@JsonProperty("order_id") String id, Instant created, BigDecimal total, Payment payment, String note) { }

class JacksonDemo {
    static final JsonMapper MAPPER = JsonMapper.builder()            // immutable, thread-safe, create once
        .enable(SerializationFeature.INDENT_OUTPUT)
        .build();

    static void demo(InputStream hugeArray) {
        String json = MAPPER.writeValueAsString(                      // no checked exception in Jackson 3
            new Order("A1", Instant.parse("2026-12-19T10:15:30Z"), new BigDecimal("12.10"), new Card("4242"), null));
        Order one = MAPPER.readValue(json, Order.class);
        List<Order> many = MAPPER.readValue("[" + json + "]", new TypeReference<List<Order>>() { });

        JsonNode root = MAPPER.readTree(json);
        String last4 = root.at("/payment/last4").asString("none");    // Jackson 2: asText

        try (MappingIterator<Order> it = MAPPER.readerFor(Order.class).readValues(hugeArray)) {
            while (it.hasNext()) handle(it.next());                   // one element in memory
        }
    }
}` },
    { title: 'XML', name: 'pom.xml', src: `<!-- Jackson 3 (Java 17+): new group id; annotations come transitively -->
<dependency>
  <groupId>tools.jackson.core</groupId>
  <artifactId>jackson-databind</artifactId>
  <version>3.0.0</version>
</dependency>

<!-- Jackson 2: old group id, java.time needs its own module -->
<dependency>
  <groupId>com.fasterxml.jackson.core</groupId>
  <artifactId>jackson-databind</artifactId>
  <version>2.20.0</version>
</dependency>
<dependency>
  <groupId>com.fasterxml.jackson.datatype</groupId>
  <artifactId>jackson-datatype-jsr310</artifactId>
  <version>2.20.0</version>
</dependency>` },
  ],
  quiz: [
    ['What are the elements of `mapper.readValue(json, List.class)` for an array of objects?', ['Orders', 'LinkedHashMaps', 'JsonNodes'], 1, 'Erasure hides the element type, so Jackson uses its default for objects.'],
    ['A record has `int qty`; the JSON does not contain it. What happens in Jackson 2?', ['qty is 0', 'An exception', 'qty is null'], 0, 'Use Integer plus validation to detect absence; Jackson 3 rejects it by default.'],
    ['Which type info is safe for outside data?', ['Id.CLASS', 'Default typing', 'Id.NAME with known subtypes'], 2, 'With class names in the data, the sender chooses what is instantiated.'],
  ],
  cheat: ['Levels: streaming (tokens), tree (JsonNode), data binding (readValue/writeValue).', 'Records = best DTOs. Generics: new TypeReference<List<Order>>() {}.', 'One shared, thread-safe mapper; new ObjectMapper() per request is slow.', 'Missing int → 0 (2.x); use Integer + @NotNull. Unknown field: error in 2.x, ignored in 3.x and Spring Boot.', 'ISO dates, BigDecimal money, 64-bit IDs as strings.', 'Polymorphism: Id.NAME + subtypes; never Id.CLASS or open default typing.', 'Jackson 3: tools.jackson, Java 17, immutable builder, unchecked exceptions, java.time built in.'],
}),
'xml-processing': lesson({
  min: 21,
  learn: ['Choose between DOM, SAX and StAX by memory use and control flow', 'Read and write XML with the parsers built into the JDK', 'Query documents with XPath and handle namespaces', 'Map XML to classes with JAXB, which left the JDK in Java 11', 'Explain XXE and entity bombs and switch them off in every parser', 'Know where XML still matters and what to choose for new systems'],
  met: ['Style', 'Memory', 'DTD'],
  boxes: [['xml', 'XML text', 'doc', '<order id="A1">…'], ['parser', 'Parser', 'gear', 'DOM · SAX · StAX'], ['ext', 'External entity', 'bug', 'file:///etc/passwd'], ['app', 'Your code', 'code', 'tree, callbacks or loop']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'THREE WAYS TO READ', c: ['DOM   whole tree in memory, navigate freely', 'SAX   parser calls you (push)', 'StAX  you call the parser (pull)'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'XML is old. Why do you still need it?',
      p: ['You meet XML every day: `pom.xml`, Spring and Logback configuration, SVG, Office files (zipped XML), Android layouts, SAML logins, bank payments in ISO 20022 (`pain.001`), invoices, health records and countless SOAP services. A Java developer in a bank, an insurance company or a public authority reads and writes it regularly, and its parsers are part of the JDK (module `java.xml`).',
        'The topic has two parts. The first is craft: three parsing styles with very different memory needs. The second is security: XML has a feature from 1998, the **document type declaration**, through which a document can make your server read local files or call internal addresses. The JDK parsers allow it by default even today, so you must know the switch.'],
      c: ['key', 'Two questions for every XML task: does the document fit into memory, and does it come from outside?'], on: ['xml', 'parser', 'app'], f: [['xml', 'parser', 'good', ''], ['parser', 'app', 'good', 'data']], note: '<order id="A1"><item sku="pen" qty="2"/></order>', m: ['-', '-', 'on by default!'] },
    { tag: 'CONCEPT', n: 'Vocabulary', h: 'Elements, attributes, well-formed, valid',
      p: ['An XML document has exactly one root **element**. Elements contain other elements, text and **attributes**. `<`, `&` and, in attributes, quotes must be escaped as `&lt;`, `&amp;`, `&quot;`. A document is **well-formed** if it follows these rules; otherwise the parser stops with a fatal error, for there is no lenient mode as in HTML. It is **valid** if it also satisfies a schema (XSD).',
        'White space counts: between indented elements the parser finds text nodes with line breaks, which surprise beginners when they use `getFirstChild()`. The encoding is in the declaration `<?xml version="1.0" encoding="UTF-8"?>`. For that reason give the parser an `InputStream`, not a `Reader`: it can then determine the encoding itself, while a wrongly configured `Reader` damages the text before parsing.'],
      c: ['tip', 'Hand the parser bytes (InputStream), and it will honour the encoding declared in the document.'], on: ['xml'], o: { mem: { c: ['well-formed   one root, tags closed, & and < escaped', 'valid         also satisfies the XSD', 'white space   between elements is text, too'], hl: [0, 1] } }, note: 'Tom & Jerry → <name>Tom &amp; Jerry</name>', m: ['text', '-', '-'] },
    { tag: 'CONCEPT', n: 'DOM', h: 'DOM: the whole document as a tree',
      p: ['`DocumentBuilder.parse(in)` builds a `Document`. You can walk through it in any direction, query it with XPath, change it and write it out again. `getElementsByTagName("item")` finds descendants at any depth, `getAttribute` returns `""` if the attribute is missing, and `getTextContent()` collects all the text below a node.',
        'The price is memory: each element, attribute and text is an object, so the tree needs roughly five to ten times the file size. A 10 MB document is fine, 1 GB is not. `NodeList.item(i)` can also be slow in long loops. The API was designed for several languages in 1998 and feels clumsy in Java, which is why many projects use JDOM, dom4j or direct mapping.'],
      c: ['key', 'DOM: random access and modification, at the cost of the whole document on the heap.'], on: ['parser', 'app'], o: { mem: { c: ['order id="A1"', '  ├ item sku="pen" qty="2"', '  └ item sku="ink" qty="1"'], hl: [0, 1, 2] } }, note: 'Document doc = factory.newDocumentBuilder().parse(in);', m: ['tree', '5–10 × file', '-'] },
    { tag: 'THEORY', n: 'SAX', h: 'SAX: the parser calls you',
      p: ['SAX reads from front to back and reports events to a handler: `startElement`, `characters`, `endElement`. Nothing is stored, so memory remains constant whatever the size. You must remember the context yourself, for example in fields or a stack: “I am in an `item`, and now text is coming”. It is a **push** model, which makes complex logic scattered.',
        'The classic bug lies in `characters()`. A parser may deliver one text in **several pieces**, at buffer borders or around an entity such as `&amp;`. If you assign the value directly, you sometimes get only its last part, and only for some documents. Collect pieces in a `StringBuilder` and evaluate it in `endElement`. To stop early, throw an exception: SAX has no “enough”.'],
      c: ['warn', 'characters() may be called several times for one text. Append, never assign.'], on: ['parser', 'app'], f: [['parser', 'app', 'good', 'events']], o: { mem: { c: ['startElement(item)', 'characters("Tom ") characters("&") characters(" Jerry")', 'endElement(item) → evaluate the StringBuilder'], hl: [1] } }, note: 'public void characters(char[] ch, int start, int len) { text.append(ch, start, len); }', m: ['push', 'constant', '-'] },
    { tag: 'CONCEPT', n: 'StAX', h: 'StAX: you call the parser',
      p: ['StAX (Java 6) is also streaming, but **pull**: a loop calls `reader.next()` and asks what came. The context is in your control flow, as you can write a method `readItem(reader)` that consumes one element completely. You can stop at any time by leaving the loop, and read two documents in parallel. For big files it is the most pleasant choice.',
        '`XMLStreamReader` is the cursor API: fast, no objects per event. `XMLEventReader` returns event objects and is more comfortable for filtering. `getElementText()` reads all the text to the closing tag, so the fragment problem of SAX does not arise. `XMLStreamWriter` is the counterpart for writing: it escapes text properly, but does not stop you from creating a document with a missing end tag.'],
      c: ['tip', 'For large documents: StAX. Combine it with JAXB to map one element at a time.'], on: ['parser', 'app'], f: [['app', 'parser', 'good', 'next()']], o: { mem: { c: ['while (r.hasNext())', '    if (r.next() == START_ELEMENT && r.getLocalName().equals("item"))', '        total += Integer.parseInt(r.getAttributeValue(null, "qty"));'], hl: [1] } }, note: 'XMLStreamReader r = XMLInputFactory.newFactory().createXMLStreamReader(in);', m: ['pull', 'constant', '-'], v: 'Java 6' },
    { tag: 'CODE', n: 'Writing XML', h: 'Never build XML by concatenating strings',
      p: ['`"<name>" + name + "</name>"` breaks at the first customer called “Smith & Sons”, and a user who enters `</name><admin>true</admin><name>` inserts new elements: **XML injection**. A writer escapes both. `XMLStreamWriter.writeCharacters` and `writeAttribute` do so automatically, as does a DOM that you output through a `Transformer`.',
        'The `Transformer` is an XSLT engine; without a stylesheet it copies its input, so it serves as a general “DOM to text” converter. `OutputKeys.INDENT` enables indentation. Since Java 9 indentation adds extra blank lines if the DOM already contains white-space nodes from an indented source. Do not compare XML texts in tests: attribute order and spacing may differ. Compare structures with XMLUnit.'],
      c: ['warn', 'String concatenation produces broken or injected XML. Use a writer that escapes.'], bad: ['xml'], on: ['app'], o: { mem: { c: ['"<n>" + "Smith & Sons" + "</n>"     ✗ not well-formed', 'w.writeCharacters("Smith & Sons")   → Smith &amp; Sons ✓'], hl: [1] } }, note: 'w.writeStartElement("name"); w.writeCharacters(name); w.writeEndElement();', m: ['writer', 'constant', '-'] },
    { tag: 'CONCEPT', n: 'XPath & namespaces', h: 'XPath queries, and why yours finds nothing',
      p: ['XPath selects nodes: `/order/item[@qty>1]/@sku`, `//item`, `sum(//item/@qty)`. In Java: `XPathFactory.newInstance().newXPath().evaluateExpression(expr, doc, Integer.class)` (typed since Java 9). Do not insert user input into the expression, as that allows XPath injection; use a variable resolver.',
        'A frequent problem: the query is right but the result empty. The document has `xmlns="urn:shop"`, so the elements are in a **namespace**, and `item` without a prefix means “no namespace”. Register a prefix through a `NamespaceContext`, and call `factory.setNamespaceAware(true)`, since for historical reasons DOM and SAX factories ignore namespaces by default. Quick but imprecise: `//*[local-name()="item"]`.'],
      c: ['key', 'A default xmlns puts elements into a namespace. Unprefixed names in XPath 1.0 never match them.'], on: ['parser', 'app'], o: { mem: { c: ['<order xmlns="urn:shop"><item/></order>', '//item                       → 0 hits', '//s:item  (s → urn:shop)     → 1 hit', '//*[local-name()="item"]     → 1 hit'], hl: [1, 2] } }, note: 'factory.setNamespaceAware(true);   // default is false', m: ['query', 'tree', '-'] },
    { tag: 'VERSION', n: 'JAXB', h: 'JAXB: XML to classes, no longer in the JDK',
      p: ['JAXB maps classes with annotations: `@XmlRootElement`, `@XmlElement`, `@XmlAttribute`, `@XmlType`. A `JAXBContext` is expensive to create but thread-safe, so keep it; `Marshaller` and `Unmarshaller` are cheap but **not** thread-safe. From an XSD, `xjc` generates the classes, which is the usual way with bank and government formats.',
        'Java 9 deprecated the Java EE modules, and **Java 11 removed** them (JEP 320). Since then you add `jakarta.xml.bind-api` plus a runtime such as `org.glassfish.jaxb:jaxb-runtime`. Version 3 renamed the package from `javax.xml.bind` to `jakarta.xml.bind`, so annotations and runtime must match. JAXB wants mutable classes with a no-argument constructor; records are not supported directly. Jackson’s `XmlMapper` is an alternative for simple formats.'],
      c: ['warn', '`NoClassDefFoundError: javax/xml/bind/JAXBException` after an upgrade means: JAXB left the JDK in Java 11.'], on: ['app', 'parser'], o: { mem: { c: ['Java 6–8    in the JDK', 'Java 9–10   deprecated, --add-modules java.xml.bind', 'Java 11+    dependency: jakarta.xml.bind-api + runtime'], hl: [2] } }, note: 'Order o = (Order) context.createUnmarshaller().unmarshal(source);', m: ['binding', 'objects', '-'], v: 'removed in Java 11' },
    { tag: 'PROBLEM', n: 'XXE', h: 'XXE: a document that reads your files',
      p: ['A DTD can define entities, that is, abbreviations, and an **external entity** gets its content from a URL: `<!ENTITY x SYSTEM "file:///etc/passwd">`. Where `&x;` appears, the parser inserts the file. If your service returns or logs the parsed value, the sender has read a file from your server. This is **XXE**, XML External Entity injection. The demo reads a temporary “secret” in this manner with default settings.',
        'Files are only the beginning. With `http://169.254.169.254/…` the parser asks the cloud metadata service for credentials (server-side request forgery), and an attacker’s URL can receive data even if you never output anything. Upload functions for SVG, DOCX or SAML responses are affected as well, because they contain XML. No code of yours looks suspicious: it is an ordinary `parse(in)`.'],
      c: ['warn', 'JDK parsers resolve external entities by default. Every parser for outside data needs to be configured.'], bad: ['xml', 'ext', 'parser'], f: [['ext', 'parser', 'bad', 'file content'], ['parser', 'app', 'bad', 'secret']], o: { mem: { c: ['<!DOCTYPE order [ <!ENTITY x SYSTEM "file:///etc/passwd"> ]>', '<order>&x;</order>', '→ getTextContent() returns the file'], hl: [0, 2] } }, note: 'default parser: <order>db-password=hunter2</order>', m: ['attack', '-', 'allowed'] },
    { tag: 'PROBLEM', n: 'Entity bomb', h: 'Billion laughs: 1 KB becomes gigabytes',
      p: ['Entities may use other entities. Ten levels, each referring ten times to the one below, turn a document of less than a kilobyte into 10⁹ copies of “lol”. The parser runs out of memory or keeps a core busy. The JDK limits the number of expansions: 64,000 for a long time, and **2,500** since JDK 24. Beyond that, the parser throws an exception with the code `JAXP00010001`.',
        'The limit stops the bomb but is no reason to keep DTDs switched on: up to that limit, long texts can still use a lot of memory, and XXE needs only one entity. The same file, `conf/jaxp.properties`, has contained all limits visibly since JDK 23, along with `jaxp-strict.properties.template`, which prohibits DTDs. JDK developers have announced stricter defaults for the future.'],
      c: ['key', 'If DTDs are forbidden, both XXE and entity bombs are solved by one switch.'], bad: ['xml', 'parser'], o: { mem: { c: ['a = "lol"', 'b = &a; × 10,  c = &b; × 10,  …  → 10⁹ copies', 'jdk.xml.entityExpansionLimit = 2500 (JDK 24+)'], hl: [2] } }, note: 'JAXP00010001: The parser has encountered more than "2500" entity expansions', m: ['attack', 'explodes', 'limited'], v: 'JDK 24: 2,500' },
    { tag: 'SOLUTION', n: 'Safe parsers', h: 'The settings to copy into every project',
      p: ['For DOM and SAX: `factory.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true)`. Any document with a `DOCTYPE` is then rejected before an entity is read. For StAX: `factory.setProperty(XMLInputFactory.SUPPORT_DTD, false)`. For `Transformer`, `SchemaFactory` and `Validator`: set the attributes `ACCESS_EXTERNAL_DTD` and `ACCESS_EXTERNAL_STYLESHEET` (or `…_SCHEMA`) to `""`.',
        'If you must accept DTDs, disable external general and parameter entities and `load-external-dtd` individually. `FEATURE_SECURE_PROCESSING` alone is **not** sufficient for DOM and SAX, as it mainly enforces limits. Put the creation in one helper class, e.g. `SafeXml.newBuilder()`, and write a test with an XXE document, because someone will surely call the default factory again. Static analysis finds such calls (Sonar rule S2755).'],
      c: ['key', 'disallow-doctype-decl = true for DOM and SAX, SUPPORT_DTD = false for StAX. One helper class, one test.'], on: ['parser', 'app'], dim: ['ext'], o: { mem: { c: ['DOM / SAX   disallow-doctype-decl = true', 'StAX        SUPPORT_DTD = false', 'Transformer / Schema   ACCESS_EXTERNAL_* = ""'], hl: [0, 1, 2] } }, note: 'DOCTYPE is disallowed when the feature "…/disallow-doctype-decl" set to true.', m: ['safe', '-', 'off'] },
    { tag: 'CASE', n: 'Big import', h: 'Case: a 3 GB product catalogue',
      p: ['A nightly job parses a supplier’s catalogue with JAXB in one go. As the file grows from 200 MB to 3 GB, the job dies with `OutOfMemoryError`. More heap helps for a month. The structure is simple: a root element with two million `<product>` elements, and each is processed independently of the others.',
        'The solution combines two techniques. StAX moves to the next `<product>`, and `unmarshaller.unmarshal(reader, Product.class)` maps only this element. The object is written to a batch and forgotten, so memory stays at a few megabytes, and the job takes 12 minutes instead of 40, since the garbage collector has little to do. Note a detail: `unmarshal` leaves the reader **behind** the element, so do not call `next()` again before checking, or you will skip every second product.'],
      c: ['tip', 'StAX for the outer loop, binding for one element: streaming memory with comfortable objects.'], on: ['parser', 'app'], o: { mem: { c: ['before: unmarshal(file)            3 GB → heap full', 'after:  StAX → unmarshal(one product) → batch → forget', 'trap:   unmarshal already moved past </product>'], hl: [1] } }, note: 'JAXBElement<Product> p = unmarshaller.unmarshal(reader, Product.class);', m: ['pull + binding', 'one element', 'off'] },
    { tag: 'TRADE-OFF', n: 'XML or JSON?', h: 'When XML is still the better choice',
      p: ['XML has mature schemas (XSD) with types, value ranges and references, namespaces that allow vocabularies to be mixed, comments, mixed content (text with markup) and standardised signatures. For documents, contracts between institutions and regulated formats these are real advantages. JSON is smaller, matches the structures of programming languages directly, and is what browsers expect.',
        'For new APIs choose JSON, for compact events Protobuf or Avro, and for configuration YAML, properties or records in code. Choose XML where a standard demands it, or where the text itself has structure. Do not convert between XML and JSON automatically: attributes, repeated elements and namespaces have no unique equivalent, and an element that occurs once suddenly becomes an object instead of a list.'],
      c: ['key', 'JSON for data between programs, XML for documents and standardised contracts.'], on: ['xml', 'app'], o: { mem: { c: ['XSD, namespaces, mixed content, signatures → XML', 'APIs, browsers, small payloads → JSON', 'events, high volume → Protobuf / Avro'], hl: [0, 1, 2] } }, note: 'SchemaFactory…newSchema(xsd).newValidator().validate(source);', m: ['-', '-', '-'], hub: [['sys', 'encoding-formats']] },
    { tag: 'RECAP', n: 'Rule table', h: 'XML in Java in one table',
      p: ['DOM holds the tree, SAX pushes events, StAX lets you pull them. Write with a writer, never with string concatenation. JAXB maps classes but has been a separate dependency since Java 11. Be aware of namespaces in queries.',
        'For interviews: compare the three parsers, explain XXE with the one-line entity and name the feature that forbids the DOCTYPE, and describe how to process a file larger than memory. The last lesson of this module deals with identifiers, UUID versions and Snowflake, and with compact binary formats.'],
      c: ['key', 'Small: DOM or binding. Large: StAX. From outside: DOCTYPE forbidden.'], on: ['xml', 'parser', 'app'], dim: ['ext'], note: 'factory.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);', m: ['tree / push / pull', 'full / const', 'off'],
      table: [['Need', 'Use', 'Watch out'], ['Navigate or change', 'DOM', '5–10 × the file size in memory'], ['Large file', 'StAX', 'reader position after sub-calls'], ['Existing handler code', 'SAX', 'characters() comes in pieces'], ['Query', 'XPath', 'namespaces; injection'], ['Map to classes', 'JAXB, dependency since 11', 'javax → jakarta'], ['Write', 'XMLStreamWriter, Transformer', 'no string concatenation'], ['Outside data', 'disallow-doctype-decl / SUPPORT_DTD=false', 'XXE, SSRF, entity bomb']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', noviz: true, src: `import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import javax.xml.parsers.*;
import javax.xml.stream.*;
import javax.xml.xpath.*;
import org.w3c.dom.*;
import org.xml.sax.*;
import org.xml.sax.helpers.DefaultHandler;

public class Main {
    static final String XML = """
        <order id="A1">
          <item sku="pen" qty="2">Tom &amp; Jerry pen</item>
          <item sku="ink" qty="1">Blue ink</item>
        </order>""";

    static InputStream in(String s) { return new ByteArrayInputStream(s.getBytes(StandardCharsets.UTF_8)); }

    public static void main(String[] args) throws Exception {
        // DOM: the whole tree, any direction
        Document doc = DocumentBuilderFactory.newInstance().newDocumentBuilder().parse(in(XML));
        Element root = doc.getDocumentElement();
        System.out.println("DOM  " + root.getTagName() + " " + root.getAttribute("id")
            + ", child nodes " + root.getChildNodes().getLength()
            + ", items " + root.getElementsByTagName("item").getLength());

        // XPath on the tree
        XPath xpath = XPathFactory.newInstance().newXPath();
        System.out.println("XPath sum " + xpath.evaluateExpression("sum(//item/@qty)", doc, Integer.class)
            + ", qty>1: " + xpath.evaluate("//item[@qty>1]/@sku", doc));

        // SAX: the parser calls us; text can arrive in pieces
        List<String> texts = new ArrayList<>();
        int[] calls = {0};
        SAXParserFactory.newInstance().newSAXParser().parse(in(XML), new DefaultHandler() {
            final StringBuilder text = new StringBuilder();
            @Override public void startElement(String uri, String local, String name, Attributes a) { text.setLength(0); }
            @Override public void characters(char[] ch, int start, int len) { calls[0]++; text.append(ch, start, len); }
            @Override public void endElement(String uri, String local, String name) {
                if (name.equals("item")) texts.add(text.toString());
            }
        });
        System.out.println("SAX  " + texts + ", more characters() calls than texts: " + (calls[0] > 2));

        // StAX: we call the parser
        XMLInputFactory pull = XMLInputFactory.newFactory();
        pull.setProperty(XMLInputFactory.SUPPORT_DTD, false);
        XMLStreamReader r = pull.createXMLStreamReader(in(XML));
        int total = 0;
        while (r.hasNext())
            if (r.next() == XMLStreamConstants.START_ELEMENT && r.getLocalName().equals("item"))
                total += Integer.parseInt(r.getAttributeValue(null, "qty"));
        System.out.println("StAX total " + total);

        // writing: the writer escapes
        StringWriter out = new StringWriter();
        XMLStreamWriter w = XMLOutputFactory.newFactory().createXMLStreamWriter(out);
        w.writeStartElement("customer");
        w.writeAttribute("note", "5\\" pipe");
        w.writeCharacters("Smith & Sons <Ltd>");
        w.writeEndElement();
        w.close();
        System.out.println(out);
    }
}`, out: `DOM  order A1, child nodes 5, items 2
XPath sum 3, qty>1: pen
SAX  [Tom & Jerry pen, Blue ink], more characters() calls than texts: true
StAX total 3
<customer note="5&quot; pipe">Smith &amp; Sons &lt;Ltd&gt;</customer>` },
  codes: [{ title: 'JAVA', name: 'Xxe.java', noviz: true, local: 'it reads a temporary file through an external entity', src: `import java.io.*;
import java.nio.file.*;
import javax.xml.parsers.*;
import javax.xml.stream.*;
import org.xml.sax.*;
import org.xml.sax.helpers.DefaultHandler;

public class Main {
    static String parse(String xml, boolean safe) throws Exception {
        DocumentBuilderFactory f = DocumentBuilderFactory.newInstance();
        if (safe) f.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
        DocumentBuilder b = f.newDocumentBuilder();
        b.setErrorHandler(new DefaultHandler());                        // throw instead of printing to stderr
        try {
            return b.parse(new InputSource(new StringReader(xml))).getDocumentElement().getTextContent();
        } catch (SAXException e) {
            String m = e.getMessage();
            return "refused: " + m.substring(0, Math.min(21, m.length()));
        }
    }

    public static void main(String[] args) throws Exception {
        Path secret = Files.createTempFile("secret", ".txt");
        Files.writeString(secret, "db-password=hunter2");
        String xxe = "<!DOCTYPE o [<!ENTITY x SYSTEM '" + secret.toUri() + "'>]><o>&x;</o>";
        System.out.println("default parser: " + parse(xxe, false));
        System.out.println("safe parser:    " + parse(xxe, true));
        Files.delete(secret);

        StringBuilder bomb = new StringBuilder("<!DOCTYPE o [<!ENTITY e0 'lol'>");
        for (int i = 1; i <= 8; i++) bomb.append("<!ENTITY e" + i + " '" + ("&e" + (i - 1) + ";").repeat(10) + "'>");
        bomb.append("]><o>&e8;</o>");
        System.out.println("bomb of " + (bomb.length() < 1024 ? "less than 1 KB" : "more than 1 KB") + ": " + parse(bomb.toString(), false));

        XMLInputFactory stax = XMLInputFactory.newFactory();
        stax.setProperty(XMLInputFactory.SUPPORT_DTD, false);
        XMLStreamReader r = stax.createXMLStreamReader(new StringReader(xxe));
        try {
            while (r.hasNext()) if (r.next() == XMLStreamConstants.CHARACTERS) System.out.println(r.getText());
            System.out.println("StAX: entity not resolved");
        } catch (XMLStreamException e) {
            System.out.println("StAX: undeclared entity, refused");
        }
    }
}`, out: `default parser: db-password=hunter2
safe parser:    refused: DOCTYPE is disallowed
bomb of less than 1 KB: refused: JAXP00010001: The par
StAX: undeclared entity, refused` }],
  quiz: [
    ['Which parser fits a 3 GB file best?', ['DOM', 'StAX', 'Neither, XML must fit in memory'], 1, 'Streaming keeps memory constant, and pull parsing keeps the code readable.'],
    ['What does XXE allow?', ['Faster parsing', 'Running SQL', 'Reading server files through an entity'], 2, 'The parser inserts the content of the referenced URL.'],
    ['Which setting stops XXE in DOM and SAX?', ['disallow-doctype-decl = true', 'setNamespaceAware(true)', 'setValidating(true)'], 0, 'Without a DOCTYPE no entities can be defined.'],
  ],
  cheat: ['DOM = tree, everything in memory; SAX = push; StAX = pull. Large files: StAX.', 'SAX characters() may deliver text in pieces: append to a StringBuilder.', 'Write with XMLStreamWriter or Transformer; never concatenate.', 'Default xmlns: XPath needs a prefix + setNamespaceAware(true).', 'JAXB removed from the JDK in 11: jakarta.xml.bind-api + jaxb-runtime.', 'XXE: external entity reads files or calls URLs; allowed by default.', 'Safe: disallow-doctype-decl=true (DOM/SAX), SUPPORT_DTD=false (StAX), ACCESS_EXTERNAL_*="" (Transformer).'],
}),
'ids-and-protobuf': lesson({
  min: 22,
  learn: ['Compare database sequences, UUIDv4, UUIDv7, ULID and Snowflake IDs', 'Read the bit layout of each and compute collision and overflow limits', 'Explain why random keys slow down a B-tree index and time-ordered ones do not', 'Write a thread-safe Snowflake generator that survives a clock moving backwards', 'Decode a Protobuf message by hand: tags, wire types, varints', 'Evolve Protobuf and Avro schemas without breaking old readers'],
  met: ['Bits', 'Sortable', 'Coordination'],
  boxes: [['app', 'Service', 'server', 'needs an ID now'], ['id', 'ID generator', 'key', 'UUID · ULID · Snowflake'], ['db', 'Index', 'db', 'B-tree: order matters'], ['wire', 'Wire format', 'layers', 'Protobuf · Avro']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'BIT LAYOUTS', c: ['UUIDv4     122 random bits', 'UUIDv7     48 ms | 74 random', 'ULID       48 ms | 80 random', 'Snowflake  41 ms | 10 worker | 12 sequence'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Who gives the order its number?',
      p: ['With one database, an `IDENTITY` column or sequence is enough: 1, 2, 3. With several services, shards or offline clients, the number must exist **before** the row is written, and without asking a central place. Then you need an ID that each machine can create alone and that practically never collides with another.',
        'The second topic of this lesson is related: once objects have IDs and travel between services, they need a **compact format with a schema**. Protobuf and Avro save 50 to 80 percent compared with JSON, and have clear rules for change. Both subjects are popular in interviews because you can calculate with them: bits, lifetimes, collision probabilities.'],
      c: ['key', 'A good distributed ID is unique without coordination, sorts roughly by time, and reveals no more than intended.'], on: ['app', 'id'], f: [['app', 'id', 'good', 'next()'], ['id', 'db', 'good', 'key']], o: { mem: { hl: [0, 1, 2, 3] } }, note: 'sequence: 1, 2, 3   ·   UUIDv7: 019b35a0-…   ·   Snowflake: 1234567890123456789', m: ['64 or 128', '-', '-'], hub: [['sys', 'unique-ids']] },
    { tag: 'CONCEPT', n: 'Sequence', h: 'Database sequence: simple, small, and it tells secrets',
      p: ['A `BIGINT` sequence takes 8 bytes, sorts perfectly and reads easily. It stays the best choice for internal tables of one database. Hibernate fetches blocks with `allocationSize = 50`, so not every insert needs a round trip. Gaps are normal: a rollback does not return its number, so never use a sequence as a gapless invoice number.',
        'Its weaknesses show outside. `/orders/1042` invites people to try `/orders/1043`; without an authorisation check this is a data leak (IDOR). Anyone who orders twice can estimate your sales from the difference. And with several databases the ranges collide on merging. A common solution is two IDs: a sequence as the internal key, a random public ID in URLs.'],
      c: ['warn', 'Unpredictable IDs do not replace authorisation. They only make guessing harder.'], on: ['db'], o: { mem: { c: ['8 bytes, ordered, readable', 'visible outside: guessable, reveals volume', 'internal key + public random ID = common compromise'], hl: [2] } }, note: 'GET /orders/1043   ← somebody else’s order?', m: ['64', 'yes', 'the database'] },
    { tag: 'THEORY', n: 'UUIDv4', h: 'UUIDv4: 122 random bits',
      p: ['`UUID.randomUUID()` produces version 4: 128 bits, of which 4 carry the version and 2 the variant, and **122 are random** from a `SecureRandom`. Collisions follow the birthday paradox: for a probability of one in a billion you need about 10¹⁴ IDs (100 trillion). In practice, a collision nearly always means a bug, such as a cloned virtual machine or a poor random source.',
        'In Java a `UUID` holds two `long`s. As text it has 36 characters; in the database use the type `uuid` (PostgreSQL) or `BINARY(16)`, not `VARCHAR(36)`, which needs over twice the space in the table and in every index. Beware: `UUID.compareTo` compares the halves as **signed** longs, so its order differs from that of the text and of databases. It has been kept for compatibility.'],
      c: ['key', 'Store UUIDs as 16 bytes. 36 characters in the primary key are repeated in every secondary index.'], on: ['id'], o: { mem: { c: ['xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx', '4 = version, y = 8 9 a b (variant)', '2¹²² ≈ 5.3 × 10³⁶ values'], hl: [0] } }, note: 'UUID.randomUUID().version()  →  4', m: ['128', 'no', 'none'] },
    { tag: 'PROBLEM', n: 'Random keys', h: 'Why random primary keys make inserts slow',
      p: ['A B-tree keeps its keys sorted. New keys that are larger than all existing ones go to the right-hand page, which is in memory. Random keys land **anywhere**: with a large table the target page is usually not cached and has to be read from disk, then it splits and remains only partly filled. Insert rate drops noticeably as soon as the index no longer fits into memory.',
        'MySQL’s InnoDB suffers most, as the table itself is stored in the order of the primary key and each secondary index contains that key. PostgreSQL stores rows separately, but its index and the write-ahead log grow as well. The answer is IDs that begin with the time, so that new keys are close together. That is the reason for version 7.'],
      c: ['key', 'Time-ordered keys append at one end of the index; random keys touch all of it.'], bad: ['db'], on: ['id'], f: [['id', 'db', 'bad', 'random page']], o: { mem: { c: ['ordered keys:  [ … ][ … ][ … ][■■■ ]   last page, cached', 'random keys:   [ ■ ][■  ][  ■][ ■  ]   any page, splits'], hl: [1] } }, note: 'PRIMARY KEY (id)   -- uuid v4 → random I/O, v7 → append', m: ['128', 'no', 'none'] },
    { tag: 'VERSION', n: 'UUIDv7', h: 'UUIDv7: milliseconds first, then randomness',
      p: ['RFC 9562 (May 2024) standardised version 7. The first **48 bits** are the Unix time in milliseconds, enough until the year 10889; then come the version, 12 bits, the variant and 62 more bits, i.e. 74 random ones. IDs of different milliseconds sort by creation time, even as text. It still fits into every `uuid` column, so you can switch without a migration.',
        '**Java 26** brought `UUID.ofEpochMillis(long)`, which creates a version 7 value for a given time. Before that, libraries such as `uuid-creator` or `java-uuid-generator` did it, PostgreSQL 18 has `uuidv7()`, or you write the ten lines in the demo. Two details: within one millisecond the order is random unless the generator counts, and the ID reveals when the row was created.'],
      c: ['tip', 'UUIDv7 is today’s default for new tables that need distributed IDs.'], on: ['id', 'db'], f: [['id', 'db', 'good', 'append']], o: { mem: { c: ['019b35a0-7c00-7xxx-yxxx-xxxxxxxxxxxx', '└ 48 bits of ms ┘ └ 74 random bits ┘', 'Java 26: UUID.ofEpochMillis(System.currentTimeMillis())'], hl: [0, 2] } }, note: 'UUID.ofEpochMillis(ms).version()  →  7', m: ['128', 'by ms', 'none'], v: 'Java 26' },
    { tag: 'CONCEPT', n: 'ULID', h: 'ULID: the same idea in 26 characters',
      p: ['A ULID also has 128 bits: 48 bits of milliseconds and 80 random ones. It is written in **Crockford Base32**: 26 characters, without I, L, O and U, so that nothing is confused when read aloud, and without hyphens, so a double click selects it. The text sorts exactly like the number. Many generators have a monotonic mode, which adds 1 to the random part within the same millisecond.',
        'ULIDs appeared in 2016, when there was no standard yet. Today UUIDv7 offers the same benefit with support from databases and tools. ULID remains attractive for its short text form in URLs and logs. Both are 16 bytes, so you can store a ULID in a `uuid` column. NanoID and similar short random texts do not sort and suit public links rather than keys.'],
      c: ['tip', 'For URLs, the 26 characters of a ULID are handier than the 36 of a UUID. The key properties are equal.'], on: ['id'], o: { mem: { c: ['01KCTT0Z00 8M2Q6X4Y7R9TBVCD', '10 characters of time, 16 of randomness', 'alphabet: 0–9 A–Z without I L O U'], hl: [0] } }, note: '128 bits / 5 bits per character → 26 characters', m: ['128', 'by ms', 'none'] },
    { tag: 'CONCEPT', n: 'Snowflake', h: 'Snowflake: 64 bits are enough if each node has a number',
      p: ['Twitter published Snowflake in 2010. A `long` is divided into 1 unused sign bit, **41 bits of milliseconds** since a custom epoch, **10 bits of worker ID** and **12 bits of sequence**. Calculate: 2⁴¹ ms are about 69 years, 2¹⁰ are 1,024 workers, and 2¹² = 4,096 IDs per millisecond and worker, i.e. around 4 million per second. Discord and Instagram use variants.',
        'It is half as large as a UUID, sorts by time and is fast, because it needs no random numbers. The price is the **worker ID**: two processes with the same number generate duplicates. In Kubernetes it must come from a StatefulSet ordinal or a lease in a database or Redis, not from a random value. And beware of JavaScript: these numbers exceed 2⁵³, so send them as strings.'],
      c: ['key', '41 + 10 + 12 bits: 69 years, 1,024 workers, 4,096 IDs per millisecond each.'], on: ['id', 'app'], o: { mem: { c: ['0 | 41 bits ms since epoch | 10 bits worker | 12 bits sequence', 'id = (ms - EPOCH) << 22 | worker << 12 | seq', 'ms = (id >>> 22) + EPOCH'], hl: [0, 1] } }, note: 'long id = (now - EPOCH) << 22 | worker << 12 | sequence;', m: ['64', 'by ms', 'worker number'], hub: [['sys', 'design-unique-id']] },
    { tag: 'CODE', n: 'Generator', h: 'The generator: `synchronized` and the overflow',
      p: ['The state is two numbers, `lastMs` and `sequence`. In the same millisecond the sequence increases; `& 4095` makes it return to 0 after 4,096 IDs, and then you must **wait** for the next millisecond, or an ID is issued twice. In a new millisecond it begins at 0. Reading, checking and writing belong together, so `next()` is `synchronized`, or packs both into one `AtomicLong` with compare-and-set.',
        'Pass the clock in as a `LongSupplier`, as in the demo. Then tests can stop time, provoke the overflow and turn the clock back, without `sleep` and without chance. One generator per process is enough; creating one for every request with the same worker number produces duplicates immediately, a mistake that has occurred in real systems.'],
      c: ['warn', 'One generator instance per worker ID. Two instances with one number give duplicate IDs.'], on: ['id'], o: { mem: { c: ['now == last → seq = (seq + 1) & 4095; if 0 → wait for the next ms', 'now >  last → seq = 0', 'now <  last → clock went back!'], hl: [0, 2] } }, note: 'synchronized long next() { … }', m: ['64', 'yes', 'lock in the process'] },
    { tag: 'PROBLEM', n: 'Clock goes back', h: 'What if the clock moves backwards?',
      p: ['NTP corrects clocks, virtual machines are paused and moved. If `currentTimeMillis()` returns 500 ms less than before, a naive generator repeats timestamps **and** sequence numbers: duplicates. `System.nanoTime()` never goes backwards but has no relation to the date and starts differently in every process, so it helps only for measuring intervals within a run.',
        'Three reactions are usual. For small steps (a few milliseconds) wait until time has caught up. For large ones throw an exception and raise an alarm, because waiting would block the service. Or continue with `lastMs` as a logical clock. After a restart `lastMs` is lost, so a careful generator waits briefly at the start. For the same reason, never use time-based IDs to prove the order of events on **different** machines.'],
      c: ['warn', 'Time-ordered does not mean causally ordered: clocks of two machines differ by milliseconds or more.'], bad: ['id'], o: { mem: { c: ['last = 1000, now = 500', 'small step: wait   ·   large step: throw', 'across machines: order is approximate'], hl: [1] } }, note: 'if (now < last) throw new IllegalStateException("clock moved back " + (last - now) + " ms");', m: ['64', 'roughly', '-'], hub: [['sys', 'clocks-ordering']] },
    { tag: 'CONCEPT', n: 'Protobuf', h: 'Protobuf: numbers in place of names',
      p: ['You describe messages in a `.proto` file, and `protoc` generates Java classes with builders. On the wire there are no field names, only the **field number** and a wire type, combined in a tag: `tag = number << 3 | type`. Type 0 is a varint (integers, booleans, enums), 2 is length-delimited (strings, bytes, nested messages), 1 and 5 are fixed 8 and 4 bytes.',
        'Take `{id: 150, name: "hi"}` with the numbers 1 and 2. Protobuf produces the 7 bytes `08 96 01 12 02 68 69`; the JSON has 22. In proto3, fields with default values (0, "", false) are **not written at all**. A reader can therefore not tell 0 from absent, unless the field is marked `optional`. gRPC uses Protobuf for its messages.'],
      c: ['key', 'The wire contains field numbers, not names. Renaming is free; renumbering destroys old data.'], on: ['wire'], o: { mem: { c: ['08 = field 1, varint    96 01 = 150', '12 = field 2, length    02 = 2 bytes    68 69 = "hi"', '{"id":150,"name":"hi"} = 22 bytes'], hl: [0, 1] } }, note: 'message User { int32 id = 1; string name = 2; }', m: ['-', '-', 'schema'], hub: [['kafka', 'serialization']] },
    { tag: 'THEORY', n: 'Varint', h: 'Varints: small numbers, few bytes',
      p: ['A varint stores 7 bits of the number in each byte, the lowest first. The top bit says “more to come”. 150 is binary `1 0010110`: the low seven bits with the continuation bit set give `0x96`, and the rest is `0x01`. Values up to 127 need one byte, which is why the field numbers 1 to 15 should go to frequent fields, since their tag fits in one byte.',
        'Negative numbers are the trap. `int32` extends -1 to 64 bits, all of them ones, so it takes **10 bytes**. `sint32` uses **ZigZag** encoding first: 0, -1, 1, -2 become 0, 1, 2, 3, through `(n << 1) ^ (n >> 31)`. Then small negative numbers are short as well. Avro uses ZigZag varints for all integers.'],
      c: ['tip', 'Use sint32/sint64 for values that are often negative. Numbers 1–15 for the most frequent fields.'], on: ['wire'], o: { mem: { c: ['150 → 1001 0110  0000 0001  → 96 01', '-1 as int32  → ff ff ff ff ff ff ff ff ff 01  (10 bytes)', '-1 as sint32 → ZigZag 1 → 01  (1 byte)'], hl: [0, 2] } }, note: 'while ((v & ~0x7F) != 0) { out.write(v & 0x7F | 0x80); v >>>= 7; }  out.write(v);', m: ['7 per byte', '-', '-'] },
    { tag: 'SOLUTION', n: 'Evolution', h: 'Changing a schema without a big bang',
      p: ['Producers and consumers are never updated at the same moment. In Protobuf you may add fields with **new numbers**; old readers skip unknown ones, since the wire type tells them the length, and new readers see the default value for missing ones. Never reuse a number: mark deleted ones with `reserved 3;`, so that the compiler prevents it. Avoid changing types.',
        '**Avro** works differently. The data contain neither names nor numbers, just values in the order of the schema, which makes them very small. The reader therefore needs the **writer’s schema**: files carry it in the header, while Kafka messages contain the ID of a schema in a registry. Fields are matched by name, and added ones need a **default**. A schema registry checks compatibility before a producer may use a new version.'],
      c: ['key', 'Protobuf: never reuse a number. Avro: give every new field a default.'], on: ['wire', 'app'], o: { mem: { c: ['add field 4        ✓ old readers skip it', 'remove field 3     ✓ + reserved 3;', 'reuse number 3     ✗ old data are misread', 'Avro: new field without default ✗'], hl: [2, 3] } }, note: 'reserved 3; reserved "email";', m: ['-', '-', 'registry'], hub: [['kafka', 'schema-registry'], ['kafka', 'compatibility'], ['sys', 'schema-evolution']] },
    { tag: 'TRADE-OFF', n: 'Which one?', h: 'Choosing an ID and a format',
      p: ['One database, internal: sequence. Several writers or IDs created by clients: **UUIDv7**. 64 bits required, high volume, and someone manages worker numbers: Snowflake. Public and not guessable, with a secret creation time: UUIDv4. Never use an ID, not even v4, as a password or session token: for these use at least 128 bits from `SecureRandom`, and let them expire.',
        'For formats: JSON at the edge, where people and browsers read; Protobuf between services, with gRPC; Avro for events in Kafka and files in a data lake, where the schema travels along. A team without binary formats should not introduce one merely for the size: gzip on JSON already saves a lot. The stronger argument is the **checked schema**.'],
      c: ['tip', 'Default today: UUIDv7 for keys, JSON outside, a schema format for internal events.'], on: ['id', 'db', 'wire'], o: { mem: { c: ['sequence   one DB', 'UUIDv7     distributed keys', 'Snowflake  64 bits, managed workers', 'UUIDv4     public, no timestamp'], hl: [1] } }, note: 'id uuid PRIMARY KEY DEFAULT uuidv7()   -- PostgreSQL 18', m: ['64 / 128', 'v7, Snowflake', '-'] },
    { tag: 'RECAP', n: 'Rule table', h: 'IDs and binary formats in one table',
      p: ['Random IDs need no coordination but scatter in the index. Time-ordered IDs combine uniqueness with fast inserts, and reveal the time. Snowflake halves the size in exchange for managed worker numbers and care with the clock. Protobuf writes numbers and varints; Avro relies on the writer’s schema.',
        'For interviews, be able to draw the 41/10/12 layout, calculate its limits, explain the B-tree argument for UUIDv7, and say what happens when the clock goes back. This completes the module on data formats. The next one sends these bytes over the network, beginning with plain sockets.'],
      c: ['key', 'UUIDv7 unless you have a reason. Field numbers are forever.'], on: ['app', 'id', 'db', 'wire'], note: 'UUID.ofEpochMillis(System.currentTimeMillis())   // Java 26', m: ['64–128', '-', '-'],
      table: [['ID', 'Bits', 'Sorts by time', 'Needs', 'Reveals'], ['Sequence', '64', 'yes', 'the database', 'volume'], ['UUIDv4', '128 (122 random)', 'no', 'nothing', 'nothing'], ['UUIDv7', '128 (48 ms + 74)', 'by ms', 'a clock', 'creation time'], ['ULID', '128 (48 ms + 80)', 'by ms', 'a clock', 'creation time'], ['Snowflake', '64 (41+10+12)', 'by ms', 'clock + worker number', 'time, worker']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', noviz: true, src: `import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.function.LongSupplier;

public class Main {
    // 41 bits time | 10 bits worker | 12 bits sequence
    static class Snowflake {
        static final long EPOCH = 1_767_225_600_000L;                 // 2026-01-01T00:00:00Z
        private final long worker;
        private final LongSupplier clock;
        private long last = -1, sequence;

        Snowflake(long worker, LongSupplier clock) {
            if (worker < 0 || worker > 1023) throw new IllegalArgumentException("worker " + worker);
            this.worker = worker;
            this.clock = clock;
        }

        synchronized long next() {
            long now = clock.getAsLong();
            if (now < last) throw new IllegalStateException("clock moved back " + (last - now) + " ms");
            if (now == last) {
                sequence = (sequence + 1) & 4095;
                if (sequence == 0) while ((now = clock.getAsLong()) <= last) Thread.onSpinWait();   // used up: next ms
            } else {
                sequence = 0;
            }
            last = now;
            return (now - EPOCH) << 22 | worker << 12 | sequence;
        }
        static String decode(long id) {
            return "ms+" + (id >>> 22) + " worker " + (id >>> 12 & 1023) + " seq " + (id & 4095);
        }
    }

    // UUID version 7 by hand (Java 26 has UUID.ofEpochMillis)
    static UUID v7(long ms, Random rnd) {
        long high = ms << 16 | 0x7000 | rnd.nextInt(0x1000);
        long low = 0x8000_0000_0000_0000L | rnd.nextLong() >>> 2;
        return new UUID(high, low);
    }

    static void varint(ByteArrayOutputStream out, long v) {
        while ((v & ~0x7FL) != 0) { out.write((int) (v & 0x7F | 0x80)); v >>>= 7; }
        out.write((int) v);
    }
    static int size(long v) { var o = new ByteArrayOutputStream(); varint(o, v); return o.size(); }

    public static void main(String[] args) {
        long[] now = {Snowflake.EPOCH + 1000};
        Snowflake gen = new Snowflake(7, () -> now[0]);
        long a = gen.next(), b = gen.next();
        now[0]++;
        long c = gen.next();
        System.out.println(a + " < " + b + " < " + c);
        System.out.println(Snowflake.decode(b) + "   |   " + Snowflake.decode(c));
        now[0] -= 5;
        try { gen.next(); } catch (IllegalStateException e) { System.out.println(e.getMessage()); }
        System.out.println("years until 41 bits are used up: " + (1L << 41) / (365L * 86_400_000));

        long t = 1_766_139_330_000L;                                  // 2025-12-19T10:15:30Z
        UUID u1 = v7(t, new Random(1)), u2 = v7(t + 1, new Random(2));
        System.out.println(u1 + " version " + u1.version() + " variant " + u1.variant());
        System.out.println("text order follows time: " + (u1.toString().compareTo(u2.toString()) < 0)
            + ", ms inside: " + (u1.getMostSignificantBits() >>> 16 == t));
        System.out.println("UUID.compareTo is signed: " + UUID.fromString("80000000-0000-4000-8000-000000000000")
            .compareTo(UUID.fromString("00000000-0000-4000-8000-000000000000")));

        // Protobuf by hand: message User { int32 id = 1; string name = 2; }
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        varint(out, 1 << 3 | 0); varint(out, 150);
        byte[] name = "hi".getBytes(StandardCharsets.UTF_8);
        varint(out, 2 << 3 | 2); varint(out, name.length); out.writeBytes(name);
        System.out.println(HexFormat.ofDelimiter(" ").formatHex(out.toByteArray()) + " = " + out.size() + " bytes, JSON "
            + "{\\"id\\":150,\\"name\\":\\"hi\\"}".length());
        int n = -1;
        System.out.println("-1 as int32: " + size(n) + " bytes, as sint32 (ZigZag): " + size((n << 1) ^ (n >> 31)) + " byte");
    }
}`, out: `4194332672 < 4194332673 < 4198526976
ms+1000 worker 7 seq 1   |   ms+1001 worker 7 seq 0
clock moved back 5 ms
years until 41 bits are used up: 69
019b361b-7dd0-7bb1-866e-27361a3ec39b version 7 variant 2
text order follows time: true, ms inside: true
UUID.compareTo is signed: -1
08 96 01 12 02 68 69 = 7 bytes, JSON 22
-1 as int32: 10 bytes, as sint32 (ZigZag): 1 byte` },
  codes: [
    { title: 'JAVA', name: 'Uuid7.java', jdk: 26, src: `long t = Instant.parse("2026-12-19T10:15:30Z").toEpochMilli();
UUID a = UUID.ofEpochMillis(t), b = UUID.ofEpochMillis(t + 1);
System.out.println(a.toString().substring(0, 15) + "…  version " + a.version());
System.out.println("time inside: " + Instant.ofEpochMilli(a.getMostSignificantBits() >>> 16));
System.out.println("sorted as text: " + (a.toString().compareTo(b.toString()) < 0));
System.out.println("different each time: " + !UUID.ofEpochMillis(t).equals(a));`, out: `01a28dcc-a9d0-7…  version 7
time inside: 2026-12-19T10:15:30Z
sorted as text: true
different each time: true` },
    { title: 'PROTO', name: 'user.proto', src: `syntax = "proto3";
package shop.v1;
option java_multiple_files = true;

message User {
  int32  id   = 1;              // numbers 1–15: one-byte tag, for frequent fields
  string name = 2;
  reserved 3;                   // was: email. Never reuse a number
  reserved "email";
  optional int32 score = 4;     // optional: “absent” differs from 0
  repeated string roles = 5;
}

// Java: User u = User.newBuilder().setId(150).setName("hi").build();
//       byte[] data = u.toByteArray();   User.parseFrom(data);` },
  ],
  quiz: [
    ['Why does UUIDv7 insert faster than UUIDv4 into a large B-tree index?', ['It is shorter', 'New keys are close together at the end of the index', 'It needs no random numbers'], 1, 'The time prefix makes new keys larger than the old ones.'],
    ['How many IDs per millisecond can one Snowflake worker create?', ['4,096', '1,024', '69'], 0, 'The sequence has 12 bits.'],
    ['What must you never do in a `.proto` file?', ['Rename a field', 'Add a field', 'Reuse a deleted field number'], 2, 'Old data with that number would be misinterpreted; mark it as reserved.'],
  ],
  cheat: ['UUIDv4: 122 random bits, unordered. UUIDv7: 48-bit ms + 74 random bits, sortable (RFC 9562).', 'Java 26: UUID.ofEpochMillis(ms) → v7. Store as 16 bytes.', 'Snowflake: 41 ms | 10 worker | 12 seq = 69 years, 1024 workers, 4096 per ms.', 'Clock back → wait or fail, never repeat. One generator per worker number.', 'Send 64-bit IDs to JavaScript as strings. IDs are not authorisation.', 'Protobuf tag = number << 3 | wire type; varint = 7 bits per byte, low first; sint for negatives.', 'Evolution: new numbers only, reserve old ones; Avro needs writer schema + defaults.'],
}),
};
