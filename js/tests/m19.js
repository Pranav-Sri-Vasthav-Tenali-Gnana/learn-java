export default {
'java-serialization': [
  ['m', 'How many methods does `java.io.Serializable` declare?', ['None, it is a marker interface', 'One: writeObject', 'Two: writeObject and readObject', 'One: getSerialVersionUID'], 0, 'It only marks the class; the hooks are found by reflection and belong to no interface.'],
  ['m', 'A `Serializable` class has a field whose type is not `Serializable`. When do you find out?', ['At compile time', 'When the class is loaded', 'When an instance with a non-null value in that field is written', 'When the object is read'], 2, 'writeObject throws NotSerializableException at run time; a null value causes no problem.'],
  ['m', 'What does `transient` do?', ['It makes the field thread-safe', 'It excludes the field from default serialization', 'It encrypts the field', 'It makes the field garbage-collectable'], 1, 'The field is skipped on writing and gets its default value on reading.'],
  ['m', 'Are static fields serialized?', ['Yes, with the first object', 'Only if they are final', 'Only if they are public', 'No, they belong to the class and not to the object'], 3, 'After reading, you see whatever value the class has in the current JVM.'],
  ['m', 'What happens if the `serialVersionUID` in the stream differs from that of the local class?', ['InvalidClassException', 'The fields get default values', 'A warning is logged', 'ClassCastException'], 0, 'The check comes before any field is read (records are exempt).'],
  ['m', 'You do not declare a `serialVersionUID`. What is used?', ['0', '1', 'A hash computed from the class’s structure', 'A random number'], 2, 'Name, interfaces, fields, methods and constructors enter the hash, so edits change it.'],
  ['m', 'Which change is compatible when the UID stays the same?', ['Changing a field from int to long', 'Adding a field', 'Renaming the class', 'Turning the class into an enum'], 1, 'A field missing from the stream gets its default value.'],
  ['m', 'You rename the private field `qty` to `quantity` (same UID) and read old data. What happens?', ['InvalidClassException', 'The value is mapped by position', 'ClassNotFoundException', 'No error, but quantity is 0'], 3, 'Fields are matched by name: one is unknown and ignored, the other is missing.'],
  ['m', 'Which statement about a non-serializable superclass is true?', ['Its no-argument constructor runs during deserialization', 'Its fields are saved as well', 'It makes serialization impossible', 'Its constructor is skipped'], 0, 'Its fields are not saved, so the constructor sets them again; it must be accessible.'],
  ['m', 'How is an enum constant serialized?', ['By ordinal', 'With all its fields', 'By name', 'By hash code'], 2, 'Reading calls Enum.valueOf, so the existing constant is returned.'],
  ['m', 'What is `readResolve` for?', ['Opening the stream', 'Replacing the object just read by another one', 'Resolving class names', 'Choosing the charset'], 1, 'A classic use is returning the singleton instance.'],
  ['m', 'How does deserialization of a record differ from that of a class?', ['Records cannot be serialized', 'The readObject method is mandatory', 'Fields are set by reflection', 'The canonical constructor is called with the values from the stream'], 3, 'So validation in the compact constructor always runs.'],
  ['m', 'What does `Externalizable` require that `Serializable` does not?', ['A public no-argument constructor', 'A serialVersionUID', 'Only primitive fields', 'A superclass that is Serializable'], 0, 'The runtime creates the object with it and then calls readExternal.'],
  ['m', 'What is the signature of the hook that customises reading?', ['public void readObject()', 'protected Object readObject(InputStream in)', 'private void readObject(ObjectInputStream in)', 'public static Object readObject(byte[] data)'], 2, 'Any other signature is ignored without an error.'],
  ['m', 'You write the same object twice to one `ObjectOutputStream`, changing it in between. What does the reader get?', ['Two different versions', 'The first version twice', 'The second version twice', 'An exception'], 1, 'The second write stores only a handle; call reset() to write it in full again.'],
  ['m', 'How does Java serialization treat a cycle parent ↔ child?', ['StackOverflowError', 'It stores null for the second reference', 'It throws InvalidObjectException', 'It writes a handle for objects already written, so the cycle is restored'], 3, 'JSON mappers do not do this by default.'],
  ['m', 'Why is the bucket table of `HashMap` transient?', ['Hash codes may differ in another JVM, so the table is rebuilt from the entries', 'It is too large', 'It contains secrets', 'Arrays cannot be serialized'], 0, 'HashMap writes its entries and puts them again on reading.'],
  ['m', 'Is the bytecode of the class part of the stream?', ['Yes, always', 'Only for inner classes', 'No, the reader needs the class on its classpath', 'Only with RMI over TCP'], 2, 'Otherwise readObject throws ClassNotFoundException.'],
  ['m', 'What is the idea of the serialization proxy pattern?', ['A remote object stands for the local one', 'writeReplace puts a small logical object into the stream, whose readResolve calls the real constructor', 'Serialization runs in another thread', 'A dynamic proxy intercepts writeObject'], 1, 'It keeps invariants, allows final fields and hides the private layout.'],
  ['m', 'What is the best choice for storing events for ten years?', ['Java serialization with a fixed UID', 'Externalizable', 'A heap dump', 'A format with a schema, such as Avro or Protobuf'], 3, 'Java serialization ties the data to private class details and to the JVM.'],
  ['o', `import java.io.*;

class User implements Serializable {
    String name = "ana";
    transient int age = 30;
}
public class Main {
    public static void main(String[] args) throws Exception {
        var bytes = new ByteArrayOutputStream();
        new ObjectOutputStream(bytes).writeObject(new User());
        User u = (User) new ObjectInputStream(new ByteArrayInputStream(bytes.toByteArray())).readObject();
        System.out.println(u.name + " " + u.age);
    }
}`, ['ana 30', 'null 0', 'ana 0', 'ana null'], 2, 'The initialiser of the transient field does not run; an int defaults to 0.'],
  ['o', `import java.io.*;

class Counter implements Serializable {
    static int total = 0;
    Counter() { total++; }
}
public class Main {
    public static void main(String[] args) throws Exception {
        var bytes = new ByteArrayOutputStream();
        new ObjectOutputStream(bytes).writeObject(new Counter());
        new ObjectInputStream(new ByteArrayInputStream(bytes.toByteArray())).readObject();
        new ObjectInputStream(new ByteArrayInputStream(bytes.toByteArray())).readObject();
        System.out.println(Counter.total);
    }
}`, ['3', '1', '0', '2'], 1, 'Only `new` runs the constructor; the two reads skip it.'],
  ['o', `import java.io.*;

class A { A() { System.out.print("A "); } }
class B extends A implements Serializable { B() { System.out.print("B "); } }
public class Main {
    public static void main(String[] args) throws Exception {
        var bytes = new ByteArrayOutputStream();
        new ObjectOutputStream(bytes).writeObject(new B());
        System.out.print("| ");
        new ObjectInputStream(new ByteArrayInputStream(bytes.toByteArray())).readObject();
        System.out.println();
    }
}`, ['A B | A B', 'A B |', 'A B | B', 'A B | A'], 3, 'On reading, only the first non-serializable superclass, A, runs its constructor.'],
  ['o', `import java.io.*;

class Wheel { }
class Car implements Serializable { Wheel w; }
public class Main {
    public static void main(String[] args) throws Exception {
        var out = new ObjectOutputStream(new ByteArrayOutputStream());
        Car c = new Car();
        out.writeObject(c);
        System.out.println("first ok");
        c.w = new Wheel();
        try {
            out.reset();
            out.writeObject(c);
            System.out.println("second ok");
        } catch (NotSerializableException e) {
            System.out.println(e.getMessage());
        }
    }
}`, ['first ok\nWheel', 'first ok\nsecond ok', 'Wheel', 'first ok\nCar'], 0, 'A null field is harmless; a real Wheel is not serializable, and the message names that class.'],
  ['o', `import java.io.*;

enum Color { RED, GREEN }
public class Main {
    public static void main(String[] args) throws Exception {
        var bytes = new ByteArrayOutputStream();
        var out = new ObjectOutputStream(bytes);
        out.writeObject(Color.GREEN);
        out.writeObject("x".repeat(1));
        var in = new ObjectInputStream(new ByteArrayInputStream(bytes.toByteArray()));
        System.out.print((in.readObject() == Color.GREEN) + " ");
        Object s = in.readObject();
        System.out.println((s == "x") + " " + s.equals("x"));
    }
}`, ['true true true', 'false false true', 'true false true', 'true false false'], 2, 'Enums resolve to the same constant; the string is a new object that is equal but not identical.'],
  ['o', `import java.io.*;

record Age(int v) implements Serializable {
    Age { System.out.print("check " + v + "; "); }
}
public class Main {
    public static void main(String[] args) throws Exception {
        var bytes = new ByteArrayOutputStream();
        new ObjectOutputStream(bytes).writeObject(new Age(7));
        Object a = new ObjectInputStream(new ByteArrayInputStream(bytes.toByteArray())).readObject();
        System.out.println(a);
    }
}`, ['check 7; Age[v=7]', 'check 7; check 0; Age[v=7]', 'Age[v=7]', 'check 7; check 7; Age[v=7]'], 3, 'Records are rebuilt through the canonical constructor, so the check runs twice.'],
  ['o', `var bytes = new java.io.ByteArrayOutputStream();
var out = new java.io.ObjectOutputStream(bytes);
int[] a = {1};
out.writeObject(a);
a[0] = 2;
out.writeObject(a);
var in = new java.io.ObjectInputStream(new java.io.ByteArrayInputStream(bytes.toByteArray()));
System.out.println(((int[]) in.readObject())[0] + " " + ((int[]) in.readObject())[0]);`, ['1 2', '1 1', '2 2', '2 1'], 1, 'The second write stores only a handle to the first copy.'],
  ['o', `var bytes = new java.io.ByteArrayOutputStream();
var out = new java.io.ObjectOutputStream(bytes);
List<String> shared = new ArrayList<>(List.of("a"));
out.writeObject(new ArrayList<>(List.of(shared, shared)));
var in = new java.io.ObjectInputStream(new java.io.ByteArrayInputStream(bytes.toByteArray()));
List<List<String>> copy = (List<List<String>>) in.readObject();
copy.get(0).add("b");
System.out.println(copy + " " + shared);`, ['[[a, b], [a, b]] [a]', '[[a, b], [a]] [a]', '[[a, b], [a, b]] [a, b]', '[[a], [a]] [a]'], 0, 'The copy is deep and keeps the sharing; the original list is untouched.'],
  ['o', `import java.io.*;

class Registry implements Serializable {
    static final Registry ONE = new Registry();
}
class Safe implements Serializable {
    static final Safe ONE = new Safe();
    private Object readResolve() { return ONE; }
}
public class Main {
    static Object copy(Object o) throws Exception {
        var bytes = new ByteArrayOutputStream();
        new ObjectOutputStream(bytes).writeObject(o);
        return new ObjectInputStream(new ByteArrayInputStream(bytes.toByteArray())).readObject();
    }
    public static void main(String[] args) throws Exception {
        System.out.println((copy(Registry.ONE) == Registry.ONE) + " " + (copy(Safe.ONE) == Safe.ONE));
    }
}`, ['true true', 'false false', 'false true', 'true false'], 2, 'Without readResolve a second instance appears.'],
  ['o', `import java.io.*;

public class Main {
    public static class P implements Externalizable {
        int a = 1, b = 2;
        public P() { System.out.print("P() "); }
        public void writeExternal(ObjectOutput o) throws IOException { o.writeInt(a); }
        public void readExternal(ObjectInput i) throws IOException { a = i.readInt(); }
    }
    public static void main(String[] args) throws Exception {
        P p = new P();
        p.a = 10; p.b = 20;
        var bytes = new ByteArrayOutputStream();
        var out = new ObjectOutputStream(bytes);
        out.writeObject(p);
        out.flush();
        P q = (P) new ObjectInputStream(new ByteArrayInputStream(bytes.toByteArray())).readObject();
        System.out.println(q.a + " " + q.b);
    }
}`, ['P() 10 0', 'P() P() 10 20', 'P() 10 20', 'P() P() 10 2'], 3, 'The public constructor runs again, so b has its initial value 2; only a was written.'],
  ['o', `import java.io.*;

class Box implements Serializable {
    private static final long serialVersionUID = 42L;
}
record R(int x) implements Serializable { }
public class Main {
    public static void main(String[] args) {
        System.out.println(ObjectStreamClass.lookup(Box.class).getSerialVersionUID()
            + " " + ObjectStreamClass.lookup(R.class).getSerialVersionUID()
            + " " + ObjectStreamClass.lookup(Object.class));
    }
}`, ['42 0 0', '42 0 null', '42 1 null', '0 0 null'], 1, 'Records default to 0, and lookup returns null for a class that is not serializable.'],
  ['o', `import java.io.*;

class Temp implements Serializable {
    final int c;
    transient double f;
    Temp(int c) { this.c = c; f = c * 1.8 + 32; }
    private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
        in.defaultReadObject();
        f = c * 1.8 + 32;
    }
}
public class Main {
    public static void main(String[] args) throws Exception {
        var bytes = new ByteArrayOutputStream();
        new ObjectOutputStream(bytes).writeObject(new Temp(10));
        Temp t = (Temp) new ObjectInputStream(new ByteArrayInputStream(bytes.toByteArray())).readObject();
        System.out.println(t.c + " " + t.f);
    }
}`, ['10 50.0', '10 0.0', '0 32.0', '10 null'], 0, 'readObject restores the final field by default reading and then recomputes the transient one.'],
  ['t', 'What is serialVersionUID and why should you declare it?', 'It is a version number of a serializable class that is written into every stream. On reading, the runtime compares it with the number of the local class and throws InvalidClassException if they differ.\nIf you do not declare it, it is computed from the structure of the class, including methods and synthetic members. A harmless change, or even another compiler, then makes stored data unreadable. Declaring `private static final long serialVersionUID = 1L` lets you decide: keep it for compatible changes such as a new field, change it when old data must be rejected. Records ignore the mismatch.'],
  ['t', 'Which constructors run during deserialization?', 'For a normal Serializable class none of its own constructors run. The JVM allocates the object, calls the no-argument constructor of the first superclass that is not serializable, and sets the fields by reflection.\nConsequences: validation and initialisers are skipped, transient fields hold default values, and a non-serializable superclass needs an accessible no-argument constructor. Two exceptions: Externalizable classes are created with their public no-argument constructor, and records with their canonical constructor, so their validation runs.'],
  ['t', 'How do you keep a singleton single when it is serializable?', 'Deserialization creates a new instance without using the private constructor. Adding `private Object readResolve() { return INSTANCE; }` makes the runtime replace the new object by the existing one; all instance fields should then be transient, because a crafted stream could otherwise grab the temporary copy.\nThe better solution is an enum with one constant. Enum constants are serialized by name and resolved with Enum.valueOf, so a second instance is impossible, and reflection cannot create one either.'],
  ['t', 'When do you mark a field transient, and what must you not forget?', 'Mark it when it must not be stored (passwords, tokens), when it can be derived again (caches, precomputed hashes) or when it cannot be serialized (locks, threads, connections, loggers).\nAfter reading, the field contains null, 0 or false, even if the declaration has an initialiser, because initialisers are part of the constructor, which is skipped. You therefore restore it in readObject after defaultReadObject, or create it lazily on first use. Otherwise the first access after a session failover ends in a NullPointerException.'],
  ['t', 'Compare Serializable and Externalizable.', 'With Serializable the runtime writes all non-transient fields automatically, together with field names and types, and you may adjust that with private hooks. The constructor is skipped.\nWith Externalizable nothing happens automatically: you write and read each value in writeExternal and readExternal, and the object is created with its public no-argument constructor. The stream is smaller and faster, but you maintain the format yourself, final fields are impossible, and both methods are public. In modern code, neither is a good choice for data exchange; use JSON, Protobuf or Avro.'],
  ['t', 'Explain the serialization proxy pattern.', 'The class gets a private method writeReplace that returns a small proxy object containing the logical data, for example a record with start and end. Only the proxy enters the stream. On reading, the proxy’s readResolve calls the public constructor of the real class and returns the result.\nAdvantages: all invariants are checked, fields may be final, and the private layout can change without affecting stored data. The real class should also have a readObject that throws InvalidObjectException, so that nobody can forge a stream with the class itself. The JDK does the same for java.time and for the immutable collections.'],
  ['t', 'Which changes to a serializable class are compatible and which are not?', 'With the same serialVersionUID, fields are matched by name. Adding a field is compatible (default value), removing one too (ignored), and so are changes to methods or access modifiers.\nIncompatible are changing the type of a field, renaming or moving the class, and switching between Serializable, Externalizable and enum. Renaming a field is the treacherous case: there is no error, but the old value is lost. If the name must change, you can declare serialPersistentFields or read the old name with GetField in readObject.'],
  ['t', 'Why does an ObjectOutputStream that stays open for a long time need reset()?', 'The stream remembers every object it has written in a handle table so that it can represent shared references and cycles. That table holds strong references, so nothing that was ever written can be collected: a memory leak on a long-lived socket connection.\nIn addition, an object that was changed and is written again is stored only as a handle, and the receiver sees the old state. `reset()` clears the table, which solves both problems at the cost of writing class descriptors again. `writeUnshared` solves the second one for single objects.'],
  ['t', 'Why do experienced developers advise against Java serialization?', 'First, security: reading an untrusted stream can instantiate arbitrary classes from the classpath and lead to remote code execution. Second, coupling: private field names and class names become a file format, and validation in constructors is bypassed.\nThird, reach and efficiency: only JVMs can read it, and the streams are larger and slower than Protobuf or Avro. Use JSON for APIs, a schema format for events and a database for state. Where a framework requires it, stay inside a trusted boundary, use records and set an ObjectInputFilter.'],
  ['t', 'How would you make a deep copy of an object, and what do you think of doing it by serialization?', 'Writing the object to a byte array and reading it back does give a deep copy that preserves shared references and cycles. But it requires the whole graph to be Serializable, loses transient fields, skips constructors and costs a lot of reflection and memory.\nBetter options are immutable objects, which need no copy at all, records with a copying constructor, or an explicit copy method that states which parts are shared and which are duplicated. For generic tooling a mapper such as MapStruct is also faster and visible to the compiler.'],
  ['c', 'Deep copy utility', 'Write `class Copier` with `static <T extends java.io.Serializable> T deepCopy(T value)`. It serializes to memory and reads back. Wrap `IOException` and `ClassNotFoundException` in `IllegalStateException` with the original as cause.', `class Copier {
    static <T extends java.io.Serializable> T deepCopy(T value) {
        return value;
    }
}`, `ArrayList<ArrayList<Integer>> a = new ArrayList<>(List.of(new ArrayList<>(List.of(1, 2))));
var b = Copier.deepCopy(a);
checkEq(a, b, "equal content");
check(a != b && a.get(0) != b.get(0), "really deep");
b.get(0).add(3);
checkEq(2, a.get(0).size(), "original untouched");
checkEq(null, Copier.deepCopy(null), "null is fine");
Throwable cause = null;
try { Copier.deepCopy(new ArrayList<Object>(List.of(new Object()))); } catch (IllegalStateException e) { cause = e.getCause(); }
check(cause instanceof java.io.NotSerializableException, "wrapped cause");`, `import java.io.*;

class Copier {
    @SuppressWarnings("unchecked")
    static <T extends Serializable> T deepCopy(T value) {
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        try (ObjectOutputStream out = new ObjectOutputStream(bytes)) {
            out.writeObject(value);
            out.flush();
            try (ObjectInputStream in = new ObjectInputStream(new ByteArrayInputStream(bytes.toByteArray()))) {
                return (T) in.readObject();
            }
        } catch (IOException | ClassNotFoundException e) {
            throw new IllegalStateException(e);
        }
    }
}`],
  ['c', 'Restore a transient cache', 'Complete `class Catalog implements java.io.Serializable`: the constructor takes a `java.util.List<String>` of names. `int indexOf(String name)` must answer from a **transient** map `index` (name → position, -1 if absent), also after deserialization. `boolean indexReady()` tells whether the map exists and is already there (do not change it). Reject a stream whose names contain null with `java.io.InvalidObjectException`.', `class Catalog implements java.io.Serializable {
    private static final long serialVersionUID = 1L;
    private final java.util.ArrayList<String> names;
    private transient java.util.Map<String, Integer> index = new java.util.HashMap<>();

    Catalog(java.util.List<String> names) {
        this.names = new java.util.ArrayList<>(names);
        for (int i = 0; i < this.names.size(); i++) index.put(this.names.get(i), i);
    }
    int indexOf(String name) { return index.getOrDefault(name, -1); }
    boolean indexReady() { return index != null; }
}`, `var bytes = new java.io.ByteArrayOutputStream();
var out = new java.io.ObjectOutputStream(bytes);
out.writeObject(new Catalog(List.of("a", "b", "c")));
out.flush();
var c = (Catalog) new java.io.ObjectInputStream(new java.io.ByteArrayInputStream(bytes.toByteArray())).readObject();
check(c.indexReady(), "index restored while reading");
checkEq(2, c.indexOf("c"), "lookup");
checkEq(-1, c.indexOf("zz"), "absent");
bytes.reset();
out = new java.io.ObjectOutputStream(bytes);
out.writeObject(new Catalog(Arrays.asList("a", null)));
out.flush();
boolean rejected = false;
try { new java.io.ObjectInputStream(new java.io.ByteArrayInputStream(bytes.toByteArray())).readObject(); } catch (java.io.InvalidObjectException e) { rejected = true; }
check(rejected, "null name rejected");`, `import java.io.*;
import java.util.*;

class Catalog implements Serializable {
    private static final long serialVersionUID = 1L;
    private final ArrayList<String> names;
    private transient Map<String, Integer> index;

    Catalog(List<String> names) {
        this.names = new ArrayList<>(names);
        buildIndex();
    }

    private void buildIndex() {
        index = new HashMap<>();
        for (int i = 0; i < names.size(); i++) index.put(names.get(i), i);
    }

    private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
        in.defaultReadObject();
        if (names == null || names.contains(null)) throw new InvalidObjectException("null name");
        buildIndex();
    }

    int indexOf(String name) { return index.getOrDefault(name, -1); }
    boolean indexReady() { return index != null; }
}`],
  ['c', 'Serialization proxy', 'Make `final class Range implements java.io.Serializable` (constructor `Range(int lo, int hi)`, throws `IllegalArgumentException` if lo > hi; accessors `lo()`, `hi()`) use a serialization proxy: a **record** `RangeProxy(int lo, int hi)`. Reading a stream that contains a `Range` directly must fail; the tests check that the stream mentions `RangeProxy`.', `final class Range implements java.io.Serializable {
    private final int lo, hi;
    Range(int lo, int hi) {
        if (lo > hi) throw new IllegalArgumentException(lo + " > " + hi);
        this.lo = lo;
        this.hi = hi;
    }
    int lo() { return lo; }
    int hi() { return hi; }
}`, `var bytes = new java.io.ByteArrayOutputStream();
var out = new java.io.ObjectOutputStream(bytes);
out.writeObject(new Range(3, 8));
out.flush();
byte[] data = bytes.toByteArray();
check(new String(data, "ISO-8859-1").contains("RangeProxy"), "proxy is in the stream");
var r = (Range) new java.io.ObjectInputStream(new java.io.ByteArrayInputStream(data)).readObject();
checkEq(3, r.lo(), "lo");
checkEq(8, r.hi(), "hi");
var hook = Range.class.getDeclaredMethod("readObject", java.io.ObjectInputStream.class);
hook.setAccessible(true);
boolean refused = false;
try { hook.invoke(r, (Object) null); } catch (java.lang.reflect.InvocationTargetException e) { refused = e.getCause() instanceof java.io.InvalidObjectException; }
check(refused, "direct stream refused");`, `import java.io.*;

record RangeProxy(int lo, int hi) implements Serializable {
    private Object readResolve() { return new Range(lo, hi); }
}

final class Range implements Serializable {
    private static final long serialVersionUID = 1L;
    private final int lo, hi;

    Range(int lo, int hi) {
        if (lo > hi) throw new IllegalArgumentException(lo + " > " + hi);
        this.lo = lo;
        this.hi = hi;
    }

    int lo() { return lo; }
    int hi() { return hi; }

    private Object writeReplace() { return new RangeProxy(lo, hi); }

    private void readObject(ObjectInputStream in) throws InvalidObjectException {
        throw new InvalidObjectException("proxy required");
    }
}`],
],
'serialization-security': [
  ['m', 'Who decides which classes are instantiated by `readObject()`?', ['The type in the cast', 'The compiler', 'The generic parameter of the stream', 'The content of the stream'], 3, 'The stream contains class names; the cast is checked only on the finished object.'],
  ['m', 'What is a gadget in this context?', ['A serializable class whose hook does something an attacker can use', 'A hardware token', 'A faulty filter', 'A class loaded from the attacker’s server'], 0, 'Gadgets are correct classes from your own classpath, combined in an unexpected way.'],
  ['m', 'Why is “none of our classes is dangerous” no defence?', ['Records are always dangerous', 'The whole classpath is available, including transitive dependencies', 'The compiler adds hooks', 'Attackers can send bytecode'], 1, 'One library in the dependency tree is enough to complete a chain.'],
  ['m', 'When is an `ObjectInputFilter` asked about a class?', ['After the object was created', 'After the cast', 'Before an instance is created', 'Only when the stream is closed'], 2, 'That is why it can prevent the hooks from running at all.'],
  ['m', 'What does the final status `UNDECIDED` mean for a class?', ['It is rejected', 'The stream is paused', 'It depends on the security manager', 'It is accepted'], 3, 'Therefore an allow-list must explicitly reject the rest.'],
  ['m', 'What does `!*` at the end of a filter pattern do?', ['It rejects every class not matched before', 'It allows every class', 'It switches off the limits', 'It negates the first entry'], 0, 'Patterns are tested from left to right and the first match wins.'],
  ['m', 'What does the pattern `com.shop.**` match?', ['Only classes directly in com.shop', 'Classes in com.shop and all its subpackages', 'Classes whose name contains shop twice', 'Only subpackages'], 1, 'With one star it would be only the package itself.'],
  ['m', 'Which exception signals a rejection by the filter?', ['SecurityException', 'ClassNotFoundException', 'InvalidClassException', 'AccessControlException'], 2, 'Its message is “filter status: REJECTED”.'],
  ['m', 'Why are limits needed beside an allow-list?', ['They speed up reading', 'They replace the serialVersionUID', 'They are mandatory since Java 17', 'Allowed JDK collections and arrays can still exhaust CPU or memory'], 3, 'Nested HashSets or a giant array use only harmless classes.'],
  ['m', 'Which option sets a filter for all streams of a JVM?', ['-Djdk.serialFilter=…', '-Xfilter', '--illegal-access=deny', '-Djava.io.safe=true'], 0, 'The same entry exists in conf/security/java.security.'],
  ['m', 'How often may `ObjectInputFilter.Config.setSerialFilter` be called?', ['As often as you like', 'Once; a second call throws IllegalStateException', 'Once per thread', 'Never, it is internal'], 1, 'So call it at the start of main, before libraries do.'],
  ['m', 'What did JEP 415 (Java 17) add?', ['Serialization of records', 'The removal of ObjectInputStream', 'A filter factory that chooses or combines filters per stream', 'Encryption of streams'], 2, 'It closes the gap that a stream-specific filter replaced the JVM-wide one.'],
  ['m', 'In `ObjectInputFilter.merge(a, b)`, a says ALLOWED and b says REJECTED. Result?', ['ALLOWED', 'UNDECIDED', 'The first one wins', 'REJECTED'], 3, 'A single rejection is decisive.'],
  ['m', 'Which prefix reveals Java serialization in a Base64 cookie?', ['rO0AB', 'eyJhb', 'H4sIA', 'PK'], 0, 'It is the encoding of ac ed 00 05; eyJ is JSON (a JWT) and H4sI is gzip.'],
  ['m', 'What does a record in place of a class protect?', ['The process against foreign classes', 'The invariants of your own data', 'Against stream bombs', 'Nothing at all'], 1, 'Its canonical constructor runs, but the stream may still name other classes.'],
  ['m', 'Which serializer does Spring’s `RedisTemplate` use by default?', ['JSON', 'Protobuf', 'The JDK serialization', 'Plain strings'], 2, 'StringRedisTemplate uses strings; RedisTemplate should be given a JSON serializer.'],
  ['m', 'Which Jackson configuration repeats the same mistake?', ['Failing on unknown properties', 'Using records', 'Disabling timestamps', 'Taking the class name from the JSON (Id.CLASS, default typing)'], 3, 'The data then chooses the class; use logical names and fixed subtypes.'],
  ['m', 'What does an HMAC over the serialized bytes achieve?', ['Only holders of the key can create accepted streams', 'It encrypts the content', 'It makes the filter superfluous for ever', 'It compresses the data'], 0, 'It must be verified before readObject, and a leaked key removes the protection.'],
  ['m', 'Why is a blocklist of known gadget classes insufficient?', ['Blocklists are not supported', 'New chains are found in classes not on the list', 'It slows down the JVM', 'It applies only to arrays'], 1, 'A list of allowed classes fails safely; a list of forbidden ones fails open.'],
  ['m', 'Which JDK methods run when a `HashMap` is deserialized?', ['None', 'Only its constructor', 'hashCode, and perhaps equals, of the keys', 'toString of the values'], 2, 'The entries are put into a new table, which is a common start of gadget chains.'],
  ['o', `import java.io.*;

class Trap implements Serializable {
    private void readObject(ObjectInputStream in) { System.out.print("trap "); }
}
public class Main {
    public static void main(String[] args) throws Exception {
        var bytes = new ByteArrayOutputStream();
        new ObjectOutputStream(bytes).writeObject(new Trap());
        var in = new ObjectInputStream(new ByteArrayInputStream(bytes.toByteArray()));
        try {
            String s = (String) in.readObject();
            System.out.println("ok");
        } catch (ClassCastException e) {
            System.out.println("cast failed");
        }
    }
}`, ['cast failed', 'trap ok', 'trap cast failed', 'ok'], 2, 'The hook runs inside readObject(), before the cast is evaluated.'],
  ['o', `import java.io.*;

class Trap implements Serializable {
    private void readObject(ObjectInputStream in) { System.out.print("trap "); }
}
public class Main {
    public static void main(String[] args) throws Exception {
        var bytes = new ByteArrayOutputStream();
        new ObjectOutputStream(bytes).writeObject(new Trap());
        var in = new ObjectInputStream(new ByteArrayInputStream(bytes.toByteArray()));
        in.setObjectInputFilter(ObjectInputFilter.Config.createFilter("java.util.*;!*"));
        try {
            in.readObject();
        } catch (InvalidClassException e) {
            System.out.println(e.getMessage());
        }
    }
}`, ['trap filter status: REJECTED', 'trap', 'filter status: UNDECIDED', 'filter status: REJECTED'], 3, 'The filter rejects the class before an instance exists, so the hook never runs.'],
  ['o', `import java.io.*;

class Trap implements Serializable {
    private void readObject(ObjectInputStream in) { System.out.print("trap "); }
}
public class Main {
    public static void main(String[] args) throws Exception {
        var bytes = new ByteArrayOutputStream();
        new ObjectOutputStream(bytes).writeObject(new Trap());
        var in = new ObjectInputStream(new ByteArrayInputStream(bytes.toByteArray()));
        in.setObjectInputFilter(ObjectInputFilter.Config.createFilter("java.util.*"));
        try {
            in.readObject();
            System.out.println("accepted");
        } catch (InvalidClassException e) {
            System.out.println("rejected");
        }
    }
}`, ['rejected', 'trap accepted', 'accepted', 'trap rejected'], 1, 'Without !* the class is undecided, and undecided classes are accepted.'],
  ['o', `import java.io.*;

public class Main {
    static String status(String pattern, Object o) throws Exception {
        var bytes = new ByteArrayOutputStream();
        new ObjectOutputStream(bytes).writeObject(o);
        var in = new ObjectInputStream(new ByteArrayInputStream(bytes.toByteArray()));
        in.setObjectInputFilter(ObjectInputFilter.Config.createFilter(pattern));
        try { in.readObject(); return "ok"; } catch (InvalidClassException e) { return "no"; }
    }
    public static void main(String[] args) throws Exception {
        System.out.println(status("maxarray=3", new int[3]) + " " + status("maxarray=3", new int[4]));
    }
}`, ['ok no', 'no no', 'ok ok', 'no ok'], 0, 'The limit is inclusive: length 3 passes, length 4 is rejected.'],
  ['o', `import java.io.*;
import java.util.*;

public class Main {
    static String status(String pattern, Object o) throws Exception {
        var bytes = new ByteArrayOutputStream();
        new ObjectOutputStream(bytes).writeObject(o);
        var in = new ObjectInputStream(new ByteArrayInputStream(bytes.toByteArray()));
        in.setObjectInputFilter(ObjectInputFilter.Config.createFilter(pattern));
        try { in.readObject(); return "ok"; } catch (InvalidClassException e) { return "no"; }
    }
    public static void main(String[] args) throws Exception {
        System.out.println(status("!*", "text") + " " + status("java.lang.Integer;!*", 5)
            + " " + status("java.lang.Integer;java.lang.Number;!*", 5));
    }
}`, ['no ok ok', 'ok ok ok', 'ok no ok', 'no no ok'], 2, 'Strings are never checked by class; Integer also needs its superclass Number on the list.'],
  ['o', `import java.io.ObjectInputFilter;
import java.util.*;

public class Main {
    record Info(Class<?> serialClass, long arrayLength, long depth, long references, long streamBytes)
        implements ObjectInputFilter.FilterInfo { }
    public static void main(String[] args) {
        var f = ObjectInputFilter.Config.createFilter("java.util.*;!java.util.ArrayList;!*");
        System.out.println(f.checkInput(new Info(ArrayList.class, -1, 1, 1, 10))
            + " " + f.checkInput(new Info(Thread.class, -1, 1, 1, 10)));
    }
}`, ['REJECTED REJECTED', 'ALLOWED REJECTED', 'ALLOWED UNDECIDED', 'REJECTED UNDECIDED'], 1, 'The first match wins, so java.util.* allows ArrayList before the exclusion is reached.'],
  ['o', `import java.io.ObjectInputFilter;
import java.util.*;

public class Main {
    record Info(Class<?> serialClass, long arrayLength, long depth, long references, long streamBytes)
        implements ObjectInputFilter.FilterInfo { }
    public static void main(String[] args) {
        var allow = ObjectInputFilter.allowFilter(c -> c == ArrayList.class, ObjectInputFilter.Status.UNDECIDED);
        var limit = ObjectInputFilter.Config.createFilter("maxdepth=3");
        var both = ObjectInputFilter.merge(allow, limit);
        System.out.println(both.checkInput(new Info(ArrayList.class, -1, 2, 1, 10))
            + " " + both.checkInput(new Info(ArrayList.class, -1, 4, 1, 10))
            + " " + both.checkInput(new Info(Date.class, -1, 2, 1, 10)));
    }
}`, ['ALLOWED ALLOWED UNDECIDED', 'ALLOWED REJECTED REJECTED', 'UNDECIDED REJECTED UNDECIDED', 'ALLOWED REJECTED UNDECIDED'], 3, 'Depth 4 exceeds the limit; Date is unknown to both filters, so it stays undecided.'],
  ['o', `import java.io.ObjectInputFilter;
import java.util.*;

public class Main {
    record Info(Class<?> serialClass, long arrayLength, long depth, long references, long streamBytes)
        implements ObjectInputFilter.FilterInfo { }
    public static void main(String[] args) {
        var allow = ObjectInputFilter.allowFilter(c -> c == ArrayList.class, ObjectInputFilter.Status.UNDECIDED);
        var strict = ObjectInputFilter.rejectUndecidedClass(allow);
        var date = new Info(Date.class, -1, 1, 1, 10);
        System.out.println(allow.checkInput(date) + " " + strict.checkInput(date));
    }
}`, ['UNDECIDED REJECTED', 'REJECTED REJECTED', 'UNDECIDED UNDECIDED', 'ALLOWED REJECTED'], 0, 'rejectUndecidedClass turns “no opinion” about a class into a rejection.'],
  ['o', `import java.io.*;
import java.util.*;

class Key implements Serializable {
    @Override public int hashCode() { System.out.print("hash "); return 1; }
    @Override public boolean equals(Object o) { return o instanceof Key; }
}
public class Main {
    public static void main(String[] args) throws Exception {
        var map = new HashMap<Key, String>();
        map.put(new Key(), "v");
        var bytes = new ByteArrayOutputStream();
        new ObjectOutputStream(bytes).writeObject(map);
        System.out.print("| ");
        var m = (Map<?, ?>) new ObjectInputStream(new ByteArrayInputStream(bytes.toByteArray())).readObject();
        System.out.println(m.size());
    }
}`, ['hash | 1', 'hash | hash hash 1', 'hash | hash 1', '| hash 1'], 2, 'Rebuilding the table calls hashCode of the key: that is how gadget chains start.'],
  ['o', `import java.io.*;

record Qty(int n) implements Serializable {
    Qty { if (n < 1) throw new IllegalArgumentException("n < 1"); }
}
public class Main {
    public static void main(String[] args) throws Exception {
        var bytes = new ByteArrayOutputStream();
        new ObjectOutputStream(bytes).writeObject(new Qty(1));
        byte[] data = bytes.toByteArray();
        data[data.length - 1] = 0;
        try {
            System.out.println(new ObjectInputStream(new ByteArrayInputStream(data)).readObject());
        } catch (InvalidObjectException e) {
            System.out.println("InvalidObjectException: " + e.getMessage());
        }
    }
}`, ['Qty[n=0]', 'InvalidObjectException: n < 1', 'Qty[n=1]', 'InvalidObjectException: null'], 1, 'The manipulated value reaches the canonical constructor, whose exception is wrapped.'],
  ['o', `var bytes = new java.io.ByteArrayOutputStream();
new java.io.ObjectOutputStream(bytes).writeObject("x");
String b64 = Base64.getEncoder().encodeToString(bytes.toByteArray());
System.out.println(b64.substring(0, 5) + " " + (bytes.toByteArray()[0] & 0xff));`, ['eyJ4I 123', 'H4sIA 31', 'rO0AB 237', 'rO0AB 172'], 3, 'The magic number is ac ed, and 0xac is 172.'],
  ['o', `import java.io.*;
import java.util.*;

public class Main {
    static String read(Object o, String pattern) throws Exception {
        var bytes = new ByteArrayOutputStream();
        new ObjectOutputStream(bytes).writeObject(o);
        var in = new ObjectInputStream(new ByteArrayInputStream(bytes.toByteArray()));
        in.setObjectInputFilter(ObjectInputFilter.Config.createFilter(pattern));
        try { return String.valueOf(in.readObject()); } catch (InvalidClassException e) { return "rejected"; }
    }
    public static void main(String[] args) throws Exception {
        var nested = new ArrayList<Object>(List.of(new ArrayList<>(List.of(new ArrayList<>()))));
        System.out.println(read(nested, "maxdepth=3") + " " + read(nested, "maxdepth=2"));
    }
}`, ['[[[]]] rejected', 'rejected rejected', '[[[]]] [[[]]]', '[[[]]] []'], 0, 'Three nested lists have depth 3; a limit of 2 aborts the read.'],
  ['t', 'Explain how insecure deserialization leads to remote code execution.', 'The serialized stream contains the names of the classes to create and the values of their fields. `readObject` creates those objects and runs their hooks, such as readObject, hashCode or compareTo, before your code sees the result.\nAn attacker sends an object graph made of classes that exist on your classpath, arranged so that one hook calls the next until a method like Runtime.exec is invoked by reflection. This is a gadget chain; Commons Collections is the classic example. The cast to the expected type happens afterwards and cannot help. The only real protections are not to accept such streams or to filter classes before creation.'],
  ['t', 'What is ObjectInputFilter and how do you configure it correctly?', 'It is an interface from JEP 290 (Java 9, backported to 8u121) that is asked for every class, array and reference in a stream before the object is created. It returns ALLOWED, REJECTED or UNDECIDED.\nA correct configuration is an allow-list with limits, for example `com.shop.Order;java.util.ArrayList;maxdepth=5;maxrefs=100;maxarray=1000;!*`. The final !* matters because undecided classes are accepted. Set it on the stream before the first read, or for the whole JVM with -Djdk.serialFilter. In Java 17, allowFilter and merge let you write it in code with class literals.'],
  ['t', 'Why is an allow-list better than a blocklist here?', 'A blocklist names the gadgets known today. New chains are found regularly, in libraries, in the JDK and in your own dependencies after an upgrade, and each of them passes until someone updates the list. It fails open.\nAn allow-list names the few classes a stream should contain, and rejects the rest, including gadgets nobody knows yet. If you forget a class, the result is an exception in a test rather than a break-in. The price is maintenance when the data model grows, which is small for a stream with a clear purpose.'],
  ['t', 'What is a deserialization bomb and how do you defend against it?', 'It is a small stream that causes enormous work. The well-known example nests HashSets, each holding two references to the next level; computing the hash code of the root takes exponential time. Other variants declare a gigantic array or nest objects so deeply that the stack overflows.\nOnly JDK classes are involved, so an allow-list containing them does not help. You need limits in the filter: maxdepth, maxrefs, maxarray and maxbytes, sized to the real data. In addition limit the size of the request and the processing time.'],
  ['t', 'How would you find out whether an application uses Java serialization?', 'Search the source and dependencies for ObjectInputStream, readObject, SerializationUtils, XMLDecoder and the JDK serializer of Redis or session libraries. Then look at the data: binary streams start with ac ed 00 05, in Base64 with rO0AB. Check caches, message queues, cookies, hidden form fields and uploads.\nAlso check open ports for RMI and JMX. At run time you can enable the logger java.io.serialization or record the JFR event jdk.Deserialization, which lists the classes that were read and whether a filter was configured.'],
  ['t', 'What problem does the filter factory of Java 17 solve?', 'Before Java 17 a filter set on a stream simply replaced the JVM-wide filter, so a library with a lax filter removed the global protection. The factory from JEP 415 is a function that receives the current and the requested filter and returns the effective one.\nTypical uses are to merge both, so that the global limits always apply, and to choose a filter by context, such as the module or request being processed, via a ThreadLocal or ScopedValue. It is installed once at start-up with setSerialFilterFactory or through the system property jdk.serialFilterFactory.'],
  ['t', 'Are records a solution to insecure deserialization?', 'Only partly. A record is built through its canonical constructor, so its invariants are checked, its custom readObject is ignored and no one gets hold of a half-built object. That protects the integrity of your data types.\nThe stream, however, may contain any other class instead of the record or inside a component, and that object is created before the types are compared. Gadget chains and stream bombs therefore still work. You need a filter in addition, or better a format in which the reader determines the type.'],
  ['t', 'How can JSON libraries suffer from the same vulnerability?', 'Plain JSON mapping is safe in this respect because your code names the target class. It becomes dangerous when the JSON itself contains a class name and the mapper instantiates it: Jackson with default typing or @JsonTypeInfo(use = Id.CLASS), older Fastjson versions, or YAML parsers with global tags.\nThe attacker then chooses a class whose setters or constructors do harm. The remedy is to use logical type names with an explicit list of subtypes, for example Id.NAME with @JsonSubTypes or a sealed interface, and a restrictive PolymorphicTypeValidator if default typing cannot be avoided.'],
  ['t', 'A vendor product requires you to accept serialized objects on a port. What do you do?', 'First reduce who can reach it: bind it to localhost or a private network, require mutual TLS and authentication, and run the process with few privileges and without outgoing network access.\nThen reduce what it accepts: a JVM-wide filter through -Djdk.serialFilter with an allow-list obtained by logging real traffic, plus limits for depth, references, arrays and bytes. Keep libraries up to date, monitor rejected classes as a sign of attack, and ask the vendor for another protocol. Document the remaining risk, since a filter reduces it but the design stays fragile.'],
  ['t', 'Why does signing serialized data help, and what are its limits?', 'If the application adds an HMAC with a secret key to the bytes and verifies it before calling readObject, an attacker without the key cannot produce a stream that gets that far. This suits data you give out and receive back, such as cookies or view state.\nThe limits: the check must be done before deserialization and with a constant-time comparison (MessageDigest.isEqual); a leaked key, for example in a public repository, gives full code execution, as incidents with default keys in web frameworks showed; and old valid data can be replayed. So combine it with a filter, or do not send objects at all.'],
  ['c', 'Strict reader', 'Write `class SafeReader` with `static Object read(byte[] data, java.util.Set<Class<?>> allowed)`. It deserializes only classes in `allowed` (strings are always fine; the caller also lists the array types that collections use inside, such as `Object[]`) with at most depth 5 and arrays of at most 100 elements. Anything rejected: throw `SecurityException`. Other `IOException`s or `ClassNotFoundException`: `IllegalStateException`.', `class SafeReader {
    static Object read(byte[] data, java.util.Set<Class<?>> allowed) {
        try (var in = new java.io.ObjectInputStream(new java.io.ByteArrayInputStream(data))) {
            return in.readObject();
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }
}`, `java.util.function.Function<Object, byte[]> ser = o -> {
    try {
        var b = new java.io.ByteArrayOutputStream();
        var out = new java.io.ObjectOutputStream(b);
        out.writeObject(o);
        out.flush();
        return b.toByteArray();
    } catch (java.io.IOException e) { throw new java.io.UncheckedIOException(e); }
};
Set<Class<?>> allowed = Set.of(ArrayList.class, Object[].class, int[].class);
checkEq("hi", SafeReader.read(ser.apply("hi"), allowed), "string");
checkEq(List.of("a", "b"), SafeReader.read(ser.apply(new ArrayList<>(List.of("a", "b"))), allowed), "allowed list");
int refused = 0;
Object deep = new ArrayList<>();
for (int i = 0; i < 8; i++) deep = new ArrayList<>(List.of(deep));
for (Object bad : new Object[] {new Date(0), new ArrayList<>(List.of(new Date(0))), new int[101], deep}) {
    try { SafeReader.read(ser.apply(bad), allowed); } catch (SecurityException e) { refused++; }
}
checkEq(4, refused, "class, nested class, array length, depth");
check(SafeReader.read(ser.apply(new int[100]), allowed) instanceof int[], "array of 100");
boolean broken = false;
try { SafeReader.read(new byte[] {1, 2, 3, 4}, allowed); } catch (IllegalStateException e) { broken = true; }
check(broken, "garbage is an IllegalStateException");`, `import java.io.*;
import java.util.*;

class SafeReader {
    static Object read(byte[] data, Set<Class<?>> allowed) {
        try (ObjectInputStream in = new ObjectInputStream(new ByteArrayInputStream(data))) {
            ObjectInputFilter classes = ObjectInputFilter.allowFilter(allowed::contains, ObjectInputFilter.Status.REJECTED);
            in.setObjectInputFilter(ObjectInputFilter.merge(classes, ObjectInputFilter.Config.createFilter("maxdepth=5;maxarray=100")));
            return in.readObject();
        } catch (InvalidClassException e) {
            throw new SecurityException(e.getMessage(), e);
        } catch (IOException | ClassNotFoundException e) {
            throw new IllegalStateException(e);
        }
    }
}`],
  ['c', 'Detect serialized data', 'Write `class Scanner0` with `static boolean isJavaSerialized(byte[] data)` (starts with ac ed 00 05) and `static boolean looksSerialized(String text)`: true if the text is valid Base64 (standard or URL-safe alphabet) whose decoded bytes are Java serialized. Invalid Base64 gives false, never an exception.', `class Scanner0 {
    static boolean isJavaSerialized(byte[] data) { return data[0] == 0xac; }
    static boolean looksSerialized(String text) { return false; }
}`, `byte[] s = {(byte) 0xac, (byte) 0xed, 0, 5, 116, (byte) 0xff, (byte) 0xfe, (byte) 0xfb};
check(Scanner0.isJavaSerialized(s), "magic");
check(!Scanner0.isJavaSerialized(new byte[] {(byte) 0xac, (byte) 0xed}), "too short");
check(!Scanner0.isJavaSerialized(new byte[0]), "empty");
check(!Scanner0.isJavaSerialized("{\\"a\\":1}".getBytes()), "json");
check(Scanner0.looksSerialized(Base64.getEncoder().encodeToString(s)), "base64");
check(Scanner0.looksSerialized(Base64.getUrlEncoder().withoutPadding().encodeToString(s)), "url-safe");
check(!Scanner0.looksSerialized("eyJhbGciOiJIUzI1NiJ9"), "jwt header");
check(!Scanner0.looksSerialized("not base64!"), "garbage");`, `import java.util.*;

class Scanner0 {
    private static final byte[] MAGIC = {(byte) 0xac, (byte) 0xed, 0, 5};

    static boolean isJavaSerialized(byte[] data) {
        return data.length >= 4 && Arrays.equals(data, 0, 4, MAGIC, 0, 4);
    }

    static boolean looksSerialized(String text) {
        try {
            return isJavaSerialized(Base64.getDecoder().decode(text.replace('-', '+').replace('_', '/')));
        } catch (IllegalArgumentException e) {
            return false;
        }
    }
}`],
  ['c', 'Signed bytes', 'Write `class Signed` with `static byte[] sign(byte[] data, byte[] key)` returning the 32-byte HMAC-SHA256 of `data` followed by `data`, and `static byte[] verify(byte[] signed, byte[] key)` returning the data, or throwing `SecurityException` if the input is too short or the HMAC is wrong. Compare with `java.security.MessageDigest.isEqual`.', `class Signed {
    static byte[] sign(byte[] data, byte[] key) { return data; }
    static byte[] verify(byte[] signed, byte[] key) { return signed; }
}`, `byte[] key = "k1".getBytes(), data = "hello".getBytes();
byte[] s = Signed.sign(data, key);
checkEq(37, s.length, "length");
checkEq("hello", new String(Signed.verify(s, key)), "round trip");
int refused = 0;
byte[] t = s.clone(); t[36] ^= 1;
byte[] m = s.clone(); m[0] ^= 1;
for (byte[] bad : new byte[][] {t, m, new byte[10], new byte[0]}) {
    try { Signed.verify(bad, key); } catch (SecurityException e) { refused++; }
}
checkEq(4, refused, "manipulated or short");
boolean other = false;
try { Signed.verify(s, "k2".getBytes()); } catch (SecurityException e) { other = true; }
check(other, "wrong key");
checkEq(0, Signed.verify(Signed.sign(new byte[0], key), key).length, "empty data");`, `import java.security.*;
import java.util.Arrays;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

class Signed {
    private static byte[] mac(byte[] data, byte[] key) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(key, "HmacSHA256"));
            return mac.doFinal(data);
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException(e);
        }
    }

    static byte[] sign(byte[] data, byte[] key) {
        byte[] mac = mac(data, key), out = Arrays.copyOf(mac, mac.length + data.length);
        System.arraycopy(data, 0, out, mac.length, data.length);
        return out;
    }

    static byte[] verify(byte[] signed, byte[] key) {
        if (signed.length < 32) throw new SecurityException("too short");
        byte[] data = Arrays.copyOfRange(signed, 32, signed.length);
        if (!MessageDigest.isEqual(Arrays.copyOf(signed, 32), mac(data, key))) throw new SecurityException("bad signature");
        return data;
    }
}`],
],
'json-jackson': [
  ['m', 'Which of these types does JSON itself know?', ['Number', 'Date', 'Enum', 'Binary data'], 0, 'JSON has object, array, string, number, boolean and null; everything else is a convention.'],
  ['m', 'Which Jackson level needs constant memory for a huge document?', ['Data binding to a List', 'Streaming with JsonParser', 'The tree model', 'convertValue'], 1, 'The parser delivers one token at a time; the others hold the whole document.'],
  ['m', 'How does `new TypeReference<List<Order>>() {}` preserve the element type?', ['It asks the compiler at run time', 'It switches off erasure', 'The anonymous subclass stores its generic superclass in the class file', 'It inspects the first JSON element'], 2, 'getGenericSuperclass reads that signature by reflection.'],
  ['m', 'You see `ClassCastException: LinkedHashMap cannot be cast to Order`. The likely cause?', ['Invalid JSON', 'A missing getter', 'Two versions of Jackson', 'A generic type was read with a raw class'], 3, 'Without an element type the mapper creates LinkedHashMaps.'],
  ['m', 'Which property does the getter `isPaid()` (boolean) produce by default?', ['paid', 'isPaid', 'getPaid', 'None'], 0, 'The bean prefixes is and get are removed.'],
  ['m', 'What is the default for unknown properties in Jackson 2 (without Spring Boot)?', ['They are ignored', 'An UnrecognizedPropertyException is thrown', 'They are collected in a map', 'They are logged'], 1, 'Spring Boot switches the feature off, and Jackson 3 has it off by default.'],
  ['m', 'A request DTO has a mandatory number. Which component type lets you detect its absence?', ['int', 'long', 'Integer', 'double'], 2, 'A primitive silently becomes 0; a wrapper is null and can be validated.'],
  ['m', 'Which annotation accepts a password in requests but never writes it?', ['@JsonIgnore', '@JsonInclude(NON_NULL)', '@JsonAlias("password")', '@JsonProperty(access = WRITE_ONLY)'], 3, '@JsonIgnore would also ignore it on reading.'],
  ['m', 'What does `@JsonAlias("qty")` do?', ['It accepts qty as an additional name when reading', 'It writes the property under both names', 'It renames the property everywhere', 'It hides the property'], 0, 'Useful for renaming a field without breaking old senders.'],
  ['m', 'Why should 64-bit IDs be sent as JSON strings?', ['JSON does not allow large numbers', 'JavaScript numbers are doubles and lose digits above 2^53 - 1', 'Strings are shorter', 'Jackson cannot write long'], 1, 'The browser would silently change the last digits.'],
  ['m', 'What does `root.path("a").path("b")` return if `a` is missing?', ['null', 'An exception', 'A MissingNode', 'An empty string'], 2, 'path never returns null, so you can chain calls; get does return null.'],
  ['m', 'Which setting lets the sender choose the Java class?', ['@JsonTypeInfo(use = Id.NAME)', '@JsonSubTypes', 'A sealed interface', '@JsonTypeInfo(use = Id.CLASS)'], 3, 'The class name then comes from the JSON, which opened many CVEs.'],
  ['m', 'How should an `ObjectMapper` be used?', ['Once, shared by all threads', 'One per request', 'One per thread', 'One per class'], 0, 'It is thread-safe after configuration and caches its serializers.'],
  ['m', 'Which package contains the databind classes of Jackson 3?', ['com.fasterxml.jackson.databind', 'tools.jackson.databind', 'jakarta.json.bind', 'org.codehaus.jackson'], 1, 'Only the annotations stay under com.fasterxml.jackson.annotation.'],
  ['m', 'What changed for exceptions in Jackson 3?', ['They extend IOException', 'They were removed', 'They are unchecked (JacksonException extends RuntimeException)', 'They are errors'], 2, 'Lambdas and streams become simpler, as no throws clause is needed.'],
  ['m', 'How does Jackson 3 write an `Instant` by default?', ['As seconds since 1970', 'As an array of numbers', 'It throws an exception', 'As ISO-8601 text'], 3, 'In Jackson 2 you need the jsr310 module and must disable timestamps.'],
  ['m', 'What is the best cure for an endless customer ↔ orders nesting?', ['Map the entities to response records', 'A larger stack', 'A higher nesting limit', 'A new mapper'], 0, 'Annotations break the cycle too, but the entity remains your API.'],
  ['m', 'Which call reads a 5 GB JSON array element by element?', ['readTree(in)', 'readerFor(Order.class).readValues(in)', 'readValue(in, Order[].class)', 'convertValue(in, List.class)'], 1, 'It returns a MappingIterator that binds one element at a time.'],
  ['m', 'What does `@JsonValue` on an enum method `code()` achieve?', ['The enum is written as an object', 'The enum is ignored', 'The enum is written as the value of code()', 'The ordinal is written'], 2, 'On reading, the same method is used to find the constant.'],
  ['m', 'What does successful parsing of a request prove?', ['The data is valid', 'The sender is authorised', 'All fields are present', 'Only that the syntax and types fit'], 3, 'Rules such as “quantity is positive” need validation afterwards.'],
  ['o', `long id = 9007199254740993L;
double js = id;
System.out.println((long) js);`, ['9007199254740993', '9007199254740994', '9007199254740992', '9.007199254740992E15'], 2, '2^53 + 1 has no exact double, so it is rounded to the even neighbour.'],
  ['o', `List raw = List.of(Map.of("id", "A1"));
List<Integer> ids = raw;
try {
    int first = ids.get(0);
    System.out.println(first);
} catch (ClassCastException e) {
    System.out.println("CCE at the first use");
}`, ['{id=A1}', 'CCE at the first use', 'A1', '0'], 1, 'This is heap pollution, the same effect as readValue(json, List.class).'],
  ['o', `import java.lang.reflect.*;
import java.util.*;

public class Main {
    static abstract class TypeRef<T> {
        Type type() { return ((ParameterizedType) getClass().getGenericSuperclass()).getActualTypeArguments()[0]; }
    }
    public static void main(String[] args) {
        System.out.println(new TypeRef<Map<String, Integer>>() { }.type());
    }
}`, ['java.util.Map', 'T', 'class java.util.Map', 'java.util.Map<java.lang.String, java.lang.Integer>'], 3, 'The anonymous subclass records the full type argument.'],
  ['o', `import java.lang.reflect.*;

record Order(String id, int qty) { }
public class Main {
    public static void main(String[] args) throws Exception {
        for (RecordComponent c : Order.class.getRecordComponents())
            System.out.print(c.getName() + ":" + c.getType().getSimpleName() + " ");
        System.out.println();
    }
}`, ['id:String qty:int', 'qty:int id:String', 'id:Object qty:Object', 'String:id int:qty'], 0, 'Components come in declaration order; mappers rely on this.'],
  ['o', `System.out.println(new java.math.BigDecimal("12.10") + " " + Double.parseDouble("12.10") + " " + (0.1 + 0.2));`, ['12.10 12.10 0.3', '12.1 12.1 0.3', '12.10 12.1 0.30000000000000004', '12.10 12.1 0.3'], 2, 'BigDecimal keeps the scale; a double forgets it and adds binary rounding.'],
  ['o', `System.out.println(Instant.ofEpochSecond(0) + " " + LocalDateTime.of(2026, 12, 19, 10, 0) + " "
    + OffsetDateTime.of(2026, 12, 19, 10, 0, 0, 0, ZoneOffset.ofHours(1)));`, ['1970-01-01T00:00:00Z 2026-12-19T10:00 2026-12-19T10:00+01:00', '0 2026-12-19T10:00 2026-12-19T10:00+01:00', '1970-01-01T00:00:00Z 2026-12-19T10:00Z 2026-12-19T09:00Z', '1970-01-01 2026-12-19 2026-12-19'], 0, 'LocalDateTime has no offset in its text, so a receiver cannot know the zone.'],
  ['o', `String s = "a\\"b\\\\c\\n";
String json = "\\"" + s.replace("\\\\", "\\\\\\\\").replace("\\"", "\\\\\\"").replace("\\n", "\\\\n") + "\\"";
System.out.println(json);
System.out.println(s.length());`, ['"a"b\\c"\n6', '"a\\"b\\\\c\\n"\n9', '"a\\"b\\c"\n6', '"a\\"b\\\\c\\n"\n6'], 3, 'Quote, backslash and newline are escaped in JSON; the string itself has six characters.'],
  ['o', `Map<String, Object> order = new LinkedHashMap<>();
order.put("id", "A1");
order.put("note", null);
System.out.println(order.containsKey("note") + " " + order.containsKey("qty") + " " + (order.get("note") == order.get("qty")));`, ['true false false', 'true false true', 'false false true', 'true true true'], 1, 'Null and absent look alike with get, yet differ, which matters for PATCH.'],
  ['o', `import java.util.*;

public class Main {
    enum Status { IN_PROGRESS, DONE;
        @Override public String toString() { return name().toLowerCase().replace('_', '-'); } }
    public static void main(String[] args) {
        System.out.println(Status.IN_PROGRESS.name() + " " + Status.IN_PROGRESS);
        try {
            System.out.println(Status.valueOf("in-progress"));
        } catch (IllegalArgumentException e) {
            System.out.println("no constant");
        }
    }
}`, ['IN_PROGRESS in-progress\nin-progress', 'in-progress in-progress\nno constant', 'IN_PROGRESS in-progress\nno constant', 'IN_PROGRESS IN_PROGRESS\nno constant'], 2, 'Jackson 2 writes name(), Jackson 3 toString(): a change clients will notice.'],
  ['o', `import java.util.*;
import java.util.stream.*;

public class Main {
    sealed interface Pay permits Card, Transfer { }
    record Card(String last4) implements Pay { }
    record Transfer(String iban) implements Pay { }
    public static void main(String[] args) {
        System.out.println(Arrays.stream(Pay.class.getPermittedSubclasses())
            .map(c -> c.getSimpleName().toLowerCase()).collect(Collectors.joining(",")));
    }
}`, ['card,transfer', 'pay', 'pay,card,transfer', 'transfer,card'], 0, 'The permitted classes are known at run time, so Jackson 3 can find the subtypes of a sealed type.'],
  ['o', `import java.util.*;

public class Main {
    static class User {
        private String first = "Ana", last = "Lee";
        private boolean active = true;
        public String getFirst() { return first; }
        public String getFullName() { return first + " " + last; }
        public boolean isActive() { return active; }
    }
    public static void main(String[] args) {
        var names = new TreeSet<String>();
        for (var m : User.class.getDeclaredMethods()) {
            String n = m.getName();
            int cut = n.startsWith("get") ? 3 : n.startsWith("is") ? 2 : 0;
            names.add(Character.toLowerCase(n.charAt(cut)) + n.substring(cut + 1));
        }
        System.out.println(names);
    }
}`, ['[active, first, last]', '[first, fullName, isActive]', '[active, first]', '[active, first, fullName]'], 3, 'A computed getter becomes a property; the private field last without a getter does not.'],
  ['o', `Object n1 = 5, n2 = 5_000_000_000L, n3 = 5.0;
Map<String, Object> m = Map.of("a", n1, "b", n2, "c", n3);
System.out.println(m.get("a").getClass().getSimpleName() + " " + m.get("b").getClass().getSimpleName()
    + " " + m.get("c").getClass().getSimpleName() + " " + m.get("a").equals(5L));`, ['Long Long Double true', 'Integer Long Double false', 'Integer Long Double true', 'Integer Integer Double false'], 1, 'An untyped mapper likewise picks Integer or Long by size, so equals with a Long fails.'],
  ['t', 'How does Jackson know which JSON properties a class has?', 'It inspects the class by reflection once and caches the result. For writing it uses public getters (get and is prefixes removed), record components and public fields, modified by annotations such as @JsonProperty and @JsonIgnore.\nFor reading it needs a creator: a no-argument constructor with setters or fields, a constructor marked @JsonCreator, or the canonical constructor of a record. Parameter names come from the class file if it was compiled with -parameters, or from @JsonProperty. A surprising getter such as getFullName therefore becomes a property, while private fields without a getter are invisible.'],
  ['t', 'What is TypeReference for and how does it work?', 'Because of type erasure, List<Order>.class does not exist, and passing List.class tells the mapper nothing about the elements, so it creates LinkedHashMaps. The error appears only later as a ClassCastException.\n`new TypeReference<List<Order>>() {}` creates an anonymous subclass. Erasure does not remove the generic superclass from the class file’s signature, so the constructor of TypeReference can read it with getGenericSuperclass and obtain the full type List<Order>. Spring’s ParameterizedTypeReference and Guice’s TypeLiteral use the same idiom.'],
  ['t', 'Why should an ObjectMapper be a singleton?', 'On the first use of a class, the mapper analyses it by reflection and builds serializers and deserializers, which is expensive, and it caches them in the mapper. A new mapper for every request repeats all of that and may cost more time than the mapping itself.\nIt is thread-safe as long as it is configured before use. In Jackson 2 changing the configuration later is unsafe, so create differently configured copies with copy() or use ObjectReader and ObjectWriter. In Jackson 3 the mapper is immutable and created by a builder. In Spring Boot inject the configured bean.'],
  ['t', 'How do you handle polymorphic types in JSON without opening a security hole?', 'Annotate the base type with @JsonTypeInfo(use = Id.NAME, property = "type") and register the allowed subtypes with @JsonSubTypes, or use a sealed interface, whose permitted classes Jackson 3 detects itself. The JSON then contains a logical name such as "card", mapped to a fixed set of classes.\nNever use Id.CLASS or default typing with outside data, because the sender would decide which class is instantiated, which can lead to remote code execution through gadget classes. If it is unavoidable, configure a BasicPolymorphicTypeValidator that allows only your own base type.'],
  ['t', 'Tolerant or strict reading: how should an API treat unknown properties?', 'For responses from other services, be tolerant: the provider may add fields at any time, and an additional field should not break your client. Ignore unknown properties and read only what you need.\nFor incoming commands, strictness can be useful, since a misspelt optional field would otherwise be ignored silently and the caller would believe it was accepted. Jackson 2 fails by default, while Spring Boot and Jackson 3 ignore. You can set it per class with @JsonIgnoreProperties(ignoreUnknown = …) or per ObjectReader. Whatever you choose, document it as part of the contract.'],
  ['t', 'What are the most important changes when moving from Jackson 2 to 3?', 'Java 17 is the minimum. Group IDs and packages change from com.fasterxml.jackson to tools.jackson, except for the annotations artifact. The databind annotations such as @JsonSerialize move as well, and the old ones are silently ignored.\nMappers are immutable and built with JsonMapper.builder(); exceptions are unchecked. java.time support is built in. Several defaults changed: dates are written as text, unknown properties are ignored, null for primitives and trailing tokens cause errors, enums use toString, and POJO properties are sorted. builderWithJackson2Defaults eases the migration, and both versions can coexist.'],
  ['t', 'How would you represent dates, money and large IDs in JSON?', 'Dates and times as ISO-8601 text with an offset, such as 2026-12-19T10:15:30Z, mapped to Instant or OffsetDateTime. Epoch numbers leave the unit open (seconds or milliseconds), and LocalDateTime leaves the zone open.\nMoney as a decimal number or string mapped to BigDecimal, with the currency in a separate field, or as an integer of minor units. Never double. 64-bit IDs as strings, because JavaScript and some other readers use doubles and lose precision beyond 2^53 - 1. What matters most is that the choice is documented and the same everywhere.'],
  ['t', 'When do you prefer the tree model to data binding?', 'When the structure is unknown or varies: webhooks whose type must be looked at first, PATCH requests where an absent field and an explicit null differ, documents that are only passed on or slightly changed, and small extractions from a big third-party response.\nJsonNode lets you navigate with path, which is null-safe, and at("/items/0/sku"), and convert a part with treeToValue. The disadvantages are memory, since the whole document is held as nodes, and missing compile-time checks. For stable structures, records and data binding are clearer.'],
  ['t', 'What goes wrong when a REST controller returns JPA entities directly?', 'Bidirectional associations produce endless nesting, ending in an error about the nesting depth. Lazy associations either throw LazyInitializationException when the session is closed or trigger many additional queries while the JSON is being written. Internal columns and secrets may leak, and every change to the table changes the public API.\n@JsonIgnore and @JsonBackReference treat symptoms. The clean solution is a response record per use case, filled by a projection query or a mapper. Then the contents, the number of queries and the contract are all explicit.'],
  ['t', 'How do you protect a service against malicious JSON?', 'Limit the size of the request body in the server, since parsers do not limit the total length by default. Keep Jackson’s constraints on nesting depth, number length and string length, which have existed since 2.15. Use an up-to-date version.\nBind to specific classes, never with type names from the data. Then validate: mandatory fields, ranges, lengths, formats, for instance with Bean Validation on a record. Do not echo parser messages with internal class names to the client; answer with status 400 and a neutral problem description. Finally, escape data when it is inserted into HTML, because valid JSON can contain scripts.'],
  ['c', 'Escape a JSON string', 'Write `class JsonText` with `static String quote(String s)`: returns `null` (the text) for a null argument, otherwise the string in double quotes with `\\"`, `\\\\`, `\\n`, `\\r`, `\\t` escaped and all other characters below U+0020 as `\\u00xx` (lower-case hex).', `class JsonText {
    static String quote(String s) { return "\\"" + s + "\\""; }
}`, `checkEq("null", JsonText.quote(null), "null");
checkEq("\\"\\"", JsonText.quote(""), "empty");
checkEq("\\"a\\\\\\"b\\"", JsonText.quote("a\\"b"), "quote");
checkEq("\\"c:\\\\\\\\x\\"", JsonText.quote("c:\\\\x"), "backslash");
checkEq("\\"1\\\\n2\\\\r3\\\\t\\"", JsonText.quote("1\\n2\\r3\\t"), "whitespace");
checkEq("\\"\\\\u0001\\\\u001f\\"", JsonText.quote("" + (char) 1 + (char) 31), "control characters");
checkEq("\\"Zoë €\\"", JsonText.quote("Zoë €"), "other characters stay");`, `class JsonText {
    static String quote(String s) {
        if (s == null) return "null";
        StringBuilder sb = new StringBuilder(s.length() + 2).append('"');
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            switch (c) {
                case '"' -> sb.append("\\\\\\"");
                case '\\\\' -> sb.append("\\\\\\\\");
                case '\\n' -> sb.append("\\\\n");
                case '\\r' -> sb.append("\\\\r");
                case '\\t' -> sb.append("\\\\t");
                default -> {
                    if (c < 0x20) sb.append(String.format("\\\\u%04x", (int) c));
                    else sb.append(c);
                }
            }
        }
        return sb.append('"').toString();
    }
}`],
  ['c', 'JSON pointer', 'Write `class Pointer` with `static java.util.Optional<Object> at(Object root, String pointer)`. The tree consists of `Map<String, ?>`, `List<?>` and values. `""` is the root; `/items/0/sku` steps through keys and indexes. In keys `~1` means `/` and `~0` means `~` (decode `~1` first). Anything not found, an invalid index, or a null value gives an empty Optional. A non-empty pointer without a leading `/` throws `IllegalArgumentException`.', `class Pointer {
    static java.util.Optional<Object> at(Object root, String pointer) {
        return java.util.Optional.ofNullable(root);
    }
}`, `Map<String, Object> root = new HashMap<>(Map.of("id", "A1", "items", List.of(Map.of("sku", "pen"), Map.of("sku", "ink")), "a/b", 1, "m~n", 2));
root.put("note", null);
checkEq(Optional.of(root), Pointer.at(root, ""), "root");
checkEq(Optional.of("A1"), Pointer.at(root, "/id"), "key");
checkEq(Optional.of("ink"), Pointer.at(root, "/items/1/sku"), "nested");
checkEq(Optional.of(1), Pointer.at(root, "/a~1b"), "escaped slash");
checkEq(Optional.of(2), Pointer.at(root, "/m~0n"), "escaped tilde");
for (String p : List.of("/x", "/items/2/sku", "/items/-1", "/items/one", "/id/x", "/note", "/note/x"))
    checkEq(Optional.empty(), Pointer.at(root, p), p);
boolean threw = false;
try { Pointer.at(root, "id"); } catch (IllegalArgumentException e) { threw = true; }
check(threw, "leading slash");`, `import java.util.*;

class Pointer {
    static Optional<Object> at(Object root, String pointer) {
        if (pointer.isEmpty()) return Optional.ofNullable(root);
        if (pointer.charAt(0) != '/') throw new IllegalArgumentException("must start with /: " + pointer);
        Object node = root;
        for (String raw : pointer.substring(1).split("/", -1)) {
            String key = raw.replace("~1", "/").replace("~0", "~");
            if (node instanceof Map<?, ?> m) node = m.get(key);
            else if (node instanceof List<?> l && key.matches("\\\\d{1,9}") && Integer.parseInt(key) < l.size()) node = l.get(Integer.parseInt(key));
            else return Optional.empty();
        }
        return Optional.ofNullable(node);
    }
}`],
  ['c', 'Record to map', 'Write `class Views` with `static java.util.Map<String, Object> toMap(Record r)`: a `LinkedHashMap` of component names to values in declaration order, leaving out nulls. Nested records become maps, and lists are converted element by element; other values stay as they are. Test records may be private, so call `setAccessible(true)` on the accessor.', `class Views {
    static java.util.Map<String, Object> toMap(Record r) {
        return java.util.Map.of();
    }
}`, `record Item(String sku, int qty) { }
record Order(String id, Item main, List<Item> items, String note) { }
var m = Views.toMap(new Order("A1", new Item("pen", 2), List.of(new Item("ink", 1)), null));
checkEq(List.of("id", "main", "items"), new ArrayList<>(m.keySet()), "order, no nulls");
checkEq(Map.of("sku", "pen", "qty", 2), m.get("main"), "nested record");
checkEq(List.of(Map.of("sku", "ink", "qty", 1)), m.get("items"), "list of records");
checkEq("A1", m.get("id"), "plain value");
record Tags(List<String> tags) { }
checkEq(Map.of("tags", List.of("a", "b")), Views.toMap(new Tags(List.of("a", "b"))), "list of strings");`, `import java.lang.reflect.*;
import java.util.*;

class Views {
    static Map<String, Object> toMap(Record r) {
        Map<String, Object> out = new LinkedHashMap<>();
        for (RecordComponent c : r.getClass().getRecordComponents()) {
            try {
                Method accessor = c.getAccessor();
                accessor.setAccessible(true);
                Object v = accessor.invoke(r);
                if (v != null) out.put(c.getName(), convert(v));
            } catch (ReflectiveOperationException e) {
                throw new IllegalStateException(e);
            }
        }
        return out;
    }

    private static Object convert(Object v) {
        if (v instanceof Record r) return toMap(r);
        if (v instanceof List<?> l) {
            List<Object> out = new ArrayList<>();
            for (Object e : l) out.add(convert(e));
            return out;
        }
        return v;
    }
}`],
],
'xml-processing': [
  ['m', 'Which API keeps the whole document in memory?', ['DOM', 'SAX', 'StAX', 'XMLStreamWriter'], 0, 'DOM builds a tree of nodes, about five to ten times as large as the text.'],
  ['m', 'What distinguishes StAX from SAX?', ['StAX builds a tree', 'StAX is pull: your code asks for the next event', 'StAX cannot read attributes', 'SAX is newer'], 1, 'Both are streaming; with SAX the parser calls your handler.'],
  ['m', 'Why must text in a SAX handler be collected in a `StringBuilder`?', ['Strings are not allowed in handlers', 'For thread safety', 'characters() may deliver one text in several calls', 'To remove white space'], 2, 'Buffer borders and entities such as &amp; split the text.'],
  ['m', 'What does “well-formed” mean?', ['It satisfies an XSD', 'It is indented', 'It has a DOCTYPE', 'It follows the syntax rules of XML, such as one root and closed tags'], 3, 'Valid means that it also satisfies a schema.'],
  ['m', 'What is XXE?', ['An external entity makes the parser read a file or URL', 'An XML compression format', 'An error in XPath', 'A binary XML encoding'], 0, 'XML External Entity injection uses the DTD feature that parsers allow by default.'],
  ['m', 'Which setting prevents XXE in a `DocumentBuilderFactory` most reliably?', ['setValidating(false)', 'disallow-doctype-decl = true', 'setNamespaceAware(true)', 'setCoalescing(true)'], 1, 'Documents with a DOCTYPE are rejected at once, so no entity can be defined.'],
  ['m', 'Which property makes a StAX factory safe?', ['IS_COALESCING = true', 'IS_NAMESPACE_AWARE = false', 'SUPPORT_DTD = false', 'IS_VALIDATING = true'], 2, 'Without DTD support, entities are not declared and not resolved.'],
  ['m', 'What is the “billion laughs” attack?', ['Many small requests', 'A very long attribute', 'A recursive XPath expression', 'Nested entities that expand exponentially'], 3, 'JDK limits the number of expansions; forbidding DTDs avoids it entirely.'],
  ['m', 'Since when is JAXB no longer part of the JDK?', ['Java 11', 'Java 8', 'Java 17', 'It still is'], 0, 'JEP 320 removed the Java EE and CORBA modules; you now add a dependency.'],
  ['m', 'Your XPath `//item` finds nothing although the document has `<item>` elements. Likely cause?', ['XPath is case-insensitive', 'The document has a default namespace', 'DOM does not support XPath', 'item is a reserved word'], 1, 'Unprefixed names in XPath 1.0 mean “no namespace”.'],
  ['m', 'What is the default of `DocumentBuilderFactory.isNamespaceAware()`?', ['true', 'It depends on the document', 'false', 'true since Java 9'], 2, 'For historical reasons you have to enable it.'],
  ['m', 'Why give a parser an `InputStream` and not a `Reader`?', ['Readers are slower', 'Readers cannot be closed', 'The API requires it', 'The parser can then follow the encoding declared in the document'], 3, 'A Reader decodes with its own charset and the declaration is ignored.'],
  ['m', 'What does `element.getAttribute("x")` return if the attribute is missing?', ['An empty string', 'null', 'An exception', 'Optional.empty()'], 0, 'Use hasAttribute to distinguish missing from empty.'],
  ['m', 'Which object of JAXB should be created once and shared?', ['Marshaller', 'JAXBContext', 'Unmarshaller', 'Every object per call'], 1, 'The context is expensive and thread-safe; marshallers are cheap and not thread-safe.'],
  ['m', 'What is wrong with `"<n>" + name + "</n>"`?', ['It is slow', 'It needs a namespace', 'Special characters break the document or inject elements', 'Nothing'], 2, 'A writer escapes & and < for you.'],
  ['m', 'What does a `Transformer` without a stylesheet do?', ['It throws an exception', 'It validates', 'It converts XML to JSON', 'It copies the source to the result, e.g. DOM to text'], 3, 'This identity transformation is the usual way to write a DOM.'],
  ['m', 'Is `FEATURE_SECURE_PROCESSING` alone sufficient against XXE in DOM and SAX?', ['No, it mainly enforces limits', 'Yes', 'Only with namespaces', 'Only on Linux'], 0, 'Also forbid the DOCTYPE or disable external entities.'],
  ['m', 'You read one element with `unmarshaller.unmarshal(reader, Product.class)` in a StAX loop. What is the trap?', ['The reader is closed', 'The reader is already positioned after the element', 'The document starts from the beginning', 'The namespace is lost'], 1, 'An additional next() would skip the following element.'],
  ['m', 'Which upload formats contain XML and are therefore possible XXE targets?', ['PNG and JPEG', 'MP3', 'SVG and DOCX', 'Plain CSV'], 2, 'Office documents are ZIP archives with XML files.'],
  ['m', 'For which of these is XML a better fit than JSON?', ['A browser API', 'A mobile app', 'High-volume events', 'A document with mixed content and a strict schema between institutions'], 3, 'XSD, namespaces and mixed content are strengths of XML.'],
  ['o', `import java.io.*;
import javax.xml.parsers.*;

public class Main {
    public static void main(String[] args) throws Exception {
        String xml = "<a>\\n  <b/>\\n  <b/>\\n</a>";
        var doc = DocumentBuilderFactory.newInstance().newDocumentBuilder().parse(new ByteArrayInputStream(xml.getBytes()));
        System.out.println(doc.getDocumentElement().getChildNodes().getLength());
    }
}`, ['2', '3', '5', '4'], 2, 'White space between elements counts: text, b, text, b, text.'],
  ['o', `import java.io.*;
import javax.xml.parsers.*;

public class Main {
    public static void main(String[] args) throws Exception {
        String xml = "<a x='1'><b>hi</b><b> you</b></a>";
        var a = DocumentBuilderFactory.newInstance().newDocumentBuilder()
            .parse(new ByteArrayInputStream(xml.getBytes())).getDocumentElement();
        System.out.println(a.getTextContent() + "|" + a.getAttribute("x") + "|" + a.getAttribute("y") + "|");
    }
}`, ['hi you|1||', 'hi|1|null|', 'null|1||', 'hi you|1|null|'], 0, 'getTextContent joins all text below; a missing attribute is an empty string.'],
  ['o', `import java.io.*;
import javax.xml.stream.*;

public class Main {
    public static void main(String[] args) throws Exception {
        var out = new StringWriter();
        var w = XMLOutputFactory.newFactory().createXMLStreamWriter(out);
        w.writeStartElement("n");
        w.writeCharacters("a < b & c");
        w.writeEndElement();
        w.flush();
        System.out.println(out);
    }
}`, ['<n>a < b & c</n>', '<n><![CDATA[a < b & c]]></n>', '<n>a &lt; b & c</n>', '<n>a &lt; b &amp; c</n>'], 3, 'The writer escapes both characters.'],
  ['o', `import java.io.*;
import javax.xml.stream.*;

public class Main {
    public static void main(String[] args) throws Exception {
        var r = XMLInputFactory.newFactory().createXMLStreamReader(new StringReader("<a><b/>t</a>"));
        var sb = new StringBuilder();
        while (r.hasNext()) {
            switch (r.next()) {
                case XMLStreamConstants.START_ELEMENT -> sb.append("+").append(r.getLocalName());
                case XMLStreamConstants.END_ELEMENT -> sb.append("-").append(r.getLocalName());
                case XMLStreamConstants.CHARACTERS -> sb.append("'").append(r.getText());
                default -> sb.append(".");
            }
        }
        System.out.println(sb);
    }
}`, ["+a+b't-a.", "+a+b-b't-a.", "+a+b-b't-a", "+a-b't-a."], 1, 'An empty element yields start and end; the dot is END_DOCUMENT.'],
  ['o', `import java.io.*;
import javax.xml.parsers.*;
import javax.xml.xpath.*;

public class Main {
    public static void main(String[] args) throws Exception {
        String xml = "<o xmlns='urn:shop'><item/><item/></o>";
        var f = DocumentBuilderFactory.newInstance();
        f.setNamespaceAware(true);
        var doc = f.newDocumentBuilder().parse(new ByteArrayInputStream(xml.getBytes()));
        var x = XPathFactory.newInstance().newXPath();
        System.out.println(x.evaluateExpression("count(//item)", doc, Integer.class) + " "
            + x.evaluateExpression("count(//*[local-name()='item'])", doc, Integer.class));
    }
}`, ['2 2', '0 0', '0 2', '2 0'], 2, 'The elements are in urn:shop, so the unprefixed name does not match.'],
  ['o', `import java.io.*;
import javax.xml.parsers.*;
import javax.xml.xpath.*;

public class Main {
    public static void main(String[] args) throws Exception {
        String xml = "<o><i q='2' s='pen'/><i q='5' s='ink'/></o>";
        var doc = DocumentBuilderFactory.newInstance().newDocumentBuilder().parse(new ByteArrayInputStream(xml.getBytes()));
        var x = XPathFactory.newInstance().newXPath();
        System.out.println(x.evaluate("/o/i[2]/@s", doc) + " " + x.evaluate("/o/i[@q>9]/@s", doc) + "| " + x.evaluate("sum(//@q)", doc));
    }
}`, ['ink | 7', 'pen | 7', 'ink null| 7', 'ink | 7.0'], 0, 'XPath counts from 1; no hit gives an empty string.'],
  ['o', `import java.io.*;
import javax.xml.parsers.*;
import org.xml.sax.*;
import org.xml.sax.helpers.DefaultHandler;

public class Main {
    public static void main(String[] args) throws Exception {
        String xml = "<!DOCTYPE o [<!ENTITY x 'secret'>]><o>&x;</o>";
        for (boolean safe : new boolean[] {false, true}) {
            var f = DocumentBuilderFactory.newInstance();
            f.setFeature("http://apache.org/xml/features/disallow-doctype-decl", safe);
            var b = f.newDocumentBuilder();
            b.setErrorHandler(new DefaultHandler());
            try {
                System.out.println(b.parse(new InputSource(new StringReader(xml))).getDocumentElement().getTextContent());
            } catch (SAXException e) {
                System.out.println("refused");
            }
        }
    }
}`, ['secret\nsecret', '&x;\nrefused', 'refused\nrefused', 'secret\nrefused'], 3, 'By default the entity is replaced; with the feature any DOCTYPE is refused.'],
  ['o', `import java.io.*;
import javax.xml.parsers.*;
import org.xml.sax.*;
import org.xml.sax.helpers.DefaultHandler;

public class Main {
    public static void main(String[] args) throws Exception {
        var depth = new int[2];
        SAXParserFactory.newInstance().newSAXParser().parse(new InputSource(new StringReader("<a><b><c/></b><b/></a>")), new DefaultHandler() {
            @Override public void startElement(String u, String l, String q, Attributes a) { depth[1] = Math.max(depth[1], ++depth[0]); }
            @Override public void endElement(String u, String l, String q) { depth[0]--; }
        });
        System.out.println(depth[0] + " " + depth[1]);
    }
}`, ['3 3', '0 3', '0 4', '1 2'], 1, 'Every start has an end, so the counter returns to 0; the deepest level is 3.'],
  ['o', `import java.io.*;
import javax.xml.parsers.*;
import org.xml.sax.*;
import org.xml.sax.helpers.DefaultHandler;

public class Main {
    static String check(String xml) throws Exception {
        var b = DocumentBuilderFactory.newInstance().newDocumentBuilder();
        b.setErrorHandler(new DefaultHandler());
        try {
            b.parse(new InputSource(new StringReader(xml)));
            return "ok";
        } catch (SAXException e) {
            return "bad";
        }
    }
    public static void main(String[] args) throws Exception {
        System.out.println(check("<a/><b/>") + " " + check("<a>1 & 2</a>") + " " + check("<a b=\\"1\\"/>") + " " + check("<A></a>"));
    }
}`, ['bad bad ok ok', 'ok bad ok bad', 'bad bad ok bad', 'bad ok ok bad'], 2, 'Two roots, a bare & and tags differing in case are all not well-formed.'],
  ['o', `import java.io.*;
import javax.xml.stream.*;

public class Main {
    public static void main(String[] args) throws Exception {
        var r = XMLInputFactory.newFactory().createXMLStreamReader(new StringReader("<o><n>Tom &amp; Jerry</n><n>Ann</n></o>"));
        while (r.hasNext())
            if (r.next() == XMLStreamConstants.START_ELEMENT && r.getLocalName().equals("n")) {
                System.out.println(r.getElementText());
                break;
            }
    }
}`, ['Tom & Jerry', 'Tom &amp; Jerry', 'Tom ', 'Tom & Jerry\nAnn'], 0, 'getElementText joins all pieces, and break ends the pull loop early.'],
  ['o', `import java.io.*;
import javax.xml.parsers.*;
import javax.xml.transform.*;
import javax.xml.transform.dom.DOMSource;
import javax.xml.transform.stream.StreamResult;

public class Main {
    public static void main(String[] args) throws Exception {
        var doc = DocumentBuilderFactory.newInstance().newDocumentBuilder().newDocument();
        var root = doc.createElement("cart");
        root.setAttribute("id", "7");
        root.appendChild(doc.createElement("item"));
        doc.appendChild(root);
        var t = TransformerFactory.newInstance().newTransformer();
        t.setOutputProperty(OutputKeys.OMIT_XML_DECLARATION, "yes");
        var out = new StringWriter();
        t.transform(new DOMSource(doc), new StreamResult(out));
        System.out.println(out);
    }
}`, ['<cart id="7"/><item/>', '<cart><item/></cart>', '<cart id="7"><item></item></cart>', '<cart id="7"><item/></cart>'], 3, 'The identity transformation writes the tree; an empty element is shortened.'],
  ['o', `try {
    Class.forName("javax.xml.bind.JAXBContext");
    System.out.println("JAXB in the JDK");
} catch (ClassNotFoundException e) {
    System.out.println("no JAXB");
}
System.out.println(Class.forName("javax.xml.stream.XMLInputFactory").getModule().getName());`, ['JAXB in the JDK\njava.xml', 'no JAXB\njava.xml', 'no JAXB\njava.base', 'no JAXB\njava.xml.bind'], 1, 'JAXB left in Java 11, while the parsers remain in the module java.xml.'],
  ['t', 'Compare DOM, SAX and StAX.', 'DOM reads the complete document into a tree. You can navigate, query with XPath and modify it, but memory use is several times the file size.\nSAX is a streaming push parser: it calls your handler for start tags, text and end tags. Memory is constant, yet you must keep the context yourself, and you can stop only by throwing an exception. StAX is a streaming pull parser: your loop requests the next event, so the code is structured like ordinary control flow and can stop whenever it wants. I use DOM or binding for small documents and StAX for large ones.'],
  ['t', 'Explain XXE and how you prevent it in Java.', 'An XML document can define entities in its DTD, and an external entity takes its content from a URL such as file:///etc/passwd or an internal HTTP address. A parser that resolves it inserts the content into the document, so an attacker reads files or reaches internal services. JDK parsers do this by default.\nPrevention: for DOM and SAX set the feature disallow-doctype-decl to true; for StAX set SUPPORT_DTD to false; for Transformer and SchemaFactory set ACCESS_EXTERNAL_DTD and related attributes to an empty string. Put this into one factory class and test it with an XXE document.'],
  ['t', 'How do you process an XML file that is larger than the heap?', 'Use a streaming parser. With StAX I move from one record element to the next, read or bind only this element, process it, perhaps add it to a batch, and drop the reference. Memory depends on one record and not on the file.\nFor convenience, JAXB can unmarshal a single element from an XMLStreamReader. One has to remember that the reader then stands behind the element. Errors should be recorded with the position (getLocation) and limited in number, and the DTD must be disabled, as large supplier files are outside data as well.'],
  ['t', 'What happened to JAXB in newer Java versions, and what do you do when upgrading?', 'JAXB was part of Java SE from 6 to 8. In Java 9 the module java.xml.bind was deprecated and no longer resolved by default, and Java 11 removed it with JEP 320. Code then fails with NoClassDefFoundError for javax/xml/bind.\nThe solution is a dependency on the API and a runtime. With jakarta.xml.bind-api 2.3 the package is still javax.xml.bind; from version 3 it is jakarta.xml.bind, and API, runtime and generated classes must fit together. Spring Boot 3 uses jakarta. The same step removed JAX-WS, so SOAP clients need a dependency too.'],
  ['t', 'Why does an XPath query often find nothing in a document with a default namespace?', 'A declaration such as xmlns="urn:shop" places all unprefixed elements in that namespace. Their names are then pairs of namespace and local name. In XPath 1.0, an unprefixed name in an expression always means “in no namespace”, so //item does not match.\nThe correct way is to make the factory namespace-aware, set a NamespaceContext that binds a prefix to urn:shop, and query //s:item. The prefix is freely chosen and need not appear in the document. local-name() works without this but ignores the namespace and is therefore less precise.'],
  ['t', 'Why should XML not be created by string concatenation?', 'Text can contain characters with a special meaning. A name such as “Smith & Sons” makes the document malformed, and input containing tags changes its structure, which is XML injection: an attacker could add an element such as admin=true. Encoding declarations and characters not permitted in XML are further sources of errors.\nXMLStreamWriter, a DOM with a Transformer or JAXB escape values automatically and manage the encoding. They also make the structure visible in code. For tests, compare documents structurally, since attribute order and white space are not significant.'],
  ['t', 'What is the difference between well-formed and valid, and how do you validate in Java?', 'Well-formed means that the syntax is right: a single root, properly nested and closed tags, quoted attributes, escaped special characters. Every parser checks this. Valid means that the document also corresponds to a schema, with the required elements, types and value ranges.\nIn Java, a SchemaFactory compiles an XSD into a Schema object, which is thread-safe, and its Validator checks a source and reports errors to an ErrorHandler. The schema should be loaded from your own resources, and access to external schemas should be restricted, as otherwise the document could cause network access.'],
  ['t', 'What is the typical error in a SAX handler that works in tests but loses data in production?', 'The handler assigns the text in characters() directly to a field. In small tests the parser delivers the text in one call. With larger documents, the text may lie across the border of an internal buffer, or it contains an entity such as &amp;, and it arrives in several calls. The field then contains only the last piece.\nThe right pattern is to clear a StringBuilder in startElement, append in characters and evaluate in endElement. The specification explicitly allows splitting, so this is not a parser bug. StAX avoids the problem with getElementText.'],
  ['t', 'When would you choose XML for a new interface?', 'If a standard requires it, such as ISO 20022 for payments, SAML or electronic invoices. If the content is a document, that is text with markup in it, which JSON cannot express well. If partners insist on a formal schema with strict types, namespaces and XML signatures.\nFor usual web APIs I choose JSON, because clients in every language and browsers handle it directly, and for internal events Protobuf or Avro. One should also consider operating costs: XML needs configured parsers, larger messages and more knowledge in the team.'],
  ['t', 'How do entity expansion limits in the JDK work, and why are they not enough?', 'The JDK counts entity expansions and total entity size while parsing. The property jdk.xml.entityExpansionLimit was 64,000 for a long time and is 2,500 since JDK 24; exceeding it causes a fatal error with the code JAXP00010001. That stops the billion laughs attack.\nThe limits do not prevent XXE, because a single external entity suffices to read a file or call an internal URL. Within the limits, a large entity can also still use a lot of memory. The robust solution is therefore to forbid DTDs completely, since hardly any modern format needs them.'],
  ['c', 'Safe DOM parser', 'Write `class SafeXml` with `static org.w3c.dom.Document parse(String xml)`. Documents with a DOCTYPE, and malformed ones, throw `IllegalArgumentException`. Nothing may be printed to stderr. Namespaces must be supported.', `class SafeXml {
    static org.w3c.dom.Document parse(String xml) {
        try {
            return javax.xml.parsers.DocumentBuilderFactory.newInstance().newDocumentBuilder()
                .parse(new java.io.ByteArrayInputStream(xml.getBytes("UTF-8")));
        } catch (Exception e) {
            throw new IllegalArgumentException(e);
        }
    }
}`, `checkEq("ö", SafeXml.parse("<a>ö</a>").getDocumentElement().getTextContent(), "text");
checkEq("urn:s", SafeXml.parse("<a xmlns='urn:s'/>").getDocumentElement().getNamespaceURI(), "namespace");
var err = System.err;
var log = new java.io.ByteArrayOutputStream();
System.setErr(new java.io.PrintStream(log));
int refused = 0;
for (String bad : List.of("<!DOCTYPE a [<!ENTITY x 'y'>]><a>&x;</a>", "<!DOCTYPE a><a/>", "<a>", "", "<a>&</a>"))
    try { SafeXml.parse(bad); } catch (IllegalArgumentException e) { refused++; }
System.setErr(err);
checkEq(5, refused, "doctype and malformed");
checkEq("", log.toString(), "nothing on stderr");`, `import java.io.*;
import javax.xml.parsers.*;
import org.w3c.dom.Document;
import org.xml.sax.*;
import org.xml.sax.helpers.DefaultHandler;

class SafeXml {
    static Document parse(String xml) {
        try {
            DocumentBuilderFactory f = DocumentBuilderFactory.newInstance();
            f.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
            f.setNamespaceAware(true);
            DocumentBuilder b = f.newDocumentBuilder();
            b.setErrorHandler(new DefaultHandler());
            return b.parse(new InputSource(new StringReader(xml)));
        } catch (ParserConfigurationException | SAXException | IOException e) {
            throw new IllegalArgumentException(e);
        }
    }
}`],
  ['c', 'Sum with StAX', 'Write `class Totals` with `static java.util.Map<String, Integer> bySku(java.io.Reader xml)`. For every element `item` (at any depth) add the integer attribute `qty` (1 if missing) to the total of its attribute `sku`. Result sorted by sku. Use a streaming parser with DTDs disabled; wrap `XMLStreamException` in `IllegalArgumentException`.', `class Totals {
    static java.util.Map<String, Integer> bySku(java.io.Reader xml) {
        return new java.util.HashMap<>();
    }
}`, `var m = Totals.bySku(new java.io.StringReader("<o><item sku='pen' qty='2'/><box><item sku='ink'/><item sku='pen' qty='3'>x</item></box><other sku='no' qty='9'/></o>"));
checkEq("{ink=1, pen=5}", m.toString(), "totals, sorted");
checkEq(0, Totals.bySku(new java.io.StringReader("<o/>")).size(), "none");
boolean threw = false;
try { Totals.bySku(new java.io.StringReader("<o><item sku='a'></o>")); } catch (IllegalArgumentException e) { threw = true; }
check(threw, "malformed");
threw = false;
try { Totals.bySku(new java.io.StringReader("<!DOCTYPE o [<!ENTITY x 'y'>]><o>&x;</o>")); } catch (IllegalArgumentException e) { threw = true; }
check(threw, "entities are not resolved");`, `import java.io.Reader;
import java.util.*;
import javax.xml.stream.*;

class Totals {
    static Map<String, Integer> bySku(Reader xml) {
        Map<String, Integer> totals = new TreeMap<>();
        XMLInputFactory f = XMLInputFactory.newFactory();
        f.setProperty(XMLInputFactory.SUPPORT_DTD, false);
        try {
            XMLStreamReader r = f.createXMLStreamReader(xml);
            while (r.hasNext()) {
                if (r.next() != XMLStreamConstants.START_ELEMENT || !r.getLocalName().equals("item")) continue;
                String qty = r.getAttributeValue(null, "qty");
                totals.merge(r.getAttributeValue(null, "sku"), qty == null ? 1 : Integer.parseInt(qty), Integer::sum);
            }
            return totals;
        } catch (XMLStreamException e) {
            throw new IllegalArgumentException(e);
        }
    }
}`],
  ['c', 'Write escaped XML', 'Write `class Export` with `static String customers(java.util.Map<String, String> byId)`: `<customers><customer id="…">name</customer>…</customers>` in the order of the map, without an XML declaration and without extra white space. Use `XMLStreamWriter`. A null name produces an element without text, written as `<customer id="…"></customer>`.', `class Export {
    static String customers(java.util.Map<String, String> byId) {
        StringBuilder sb = new StringBuilder("<customers>");
        byId.forEach((id, name) -> sb.append("<customer id=\\"" + id + "\\">" + name + "</customer>"));
        return sb.append("</customers>").toString();
    }
}`, `var m = new LinkedHashMap<String, String>();
m.put("2", "Smith & Sons");
m.put("1", "</customer><admin/>");
m.put("a\\"b", null);
checkEq("<customers><customer id=\\"2\\">Smith &amp; Sons</customer><customer id=\\"1\\">&lt;/customer&gt;&lt;admin/&gt;</customer><customer id=\\"a&quot;b\\"></customer></customers>",
    Export.customers(m), "escaped");
checkEq("<customers></customers>", Export.customers(Map.of()), "empty");`, `import java.io.StringWriter;
import java.util.Map;
import javax.xml.stream.*;

class Export {
    static String customers(Map<String, String> byId) {
        StringWriter out = new StringWriter();
        try {
            XMLStreamWriter w = XMLOutputFactory.newFactory().createXMLStreamWriter(out);
            w.writeStartElement("customers");
            for (Map.Entry<String, String> e : byId.entrySet()) {
                w.writeStartElement("customer");
                w.writeAttribute("id", e.getKey());
                w.writeCharacters(e.getValue() == null ? "" : e.getValue());
                w.writeEndElement();
            }
            w.writeEndElement();
            w.close();
        } catch (XMLStreamException e) {
            throw new IllegalStateException(e);
        }
        return out.toString();
    }
}`],
],
'ids-and-protobuf': [
  ['m', 'How many bits of a UUIDv4 are random?', ['128', '64', '74', '122'], 3, 'Four bits hold the version and two the variant.'],
  ['m', 'What do the first 48 bits of a UUIDv7 contain?', ['The MAC address', 'The Unix time in milliseconds', 'A counter', 'Random data'], 1, 'That is why these IDs sort by creation time.'],
  ['m', 'Which Java version added a factory method for UUIDv7?', ['Java 17', 'Java 21', 'Java 26', 'Java 11'], 2, 'UUID.ofEpochMillis(long); earlier versions need a library or your own code.'],
  ['m', 'Why do random primary keys hurt a large B-tree index?', ['They are too long for a page', 'They cannot be indexed', 'They collide often', 'Inserts touch pages everywhere, causing cache misses and splits'], 3, 'Ordered keys are appended to the last page, which stays in memory.'],
  ['m', 'How is the 64-bit Snowflake ID divided?', ['41 time, 10 worker, 12 sequence', '32 time, 32 random', '48 time, 16 random', '10 time, 41 worker, 12 sequence'], 0, 'Plus one unused sign bit, so IDs stay positive.'],
  ['m', 'How long do 41 bits of milliseconds last?', ['About 7 years', 'About 69 years', 'About 690 years', 'About 1,000 days'], 1, '2^41 ms divided by the milliseconds of a year; counted from a custom epoch.'],
  ['m', 'What happens when a Snowflake worker uses up its 4,096 numbers in a millisecond?', ['It starts again at 0 at once', 'It uses the worker bits', 'It waits for the next millisecond', 'It switches to UUIDs'], 2, 'Starting again in the same millisecond would give duplicates.'],
  ['m', 'What is the main operational requirement of Snowflake IDs?', ['A central database call per ID', 'Synchronous replication', 'Random numbers of high quality', 'A unique worker number for each running generator'], 3, 'Two generators with the same number produce the same IDs.'],
  ['m', 'How should a UUID be stored in a database?', ['As a 16-byte type (uuid, BINARY(16))', 'As VARCHAR(36)', 'As two VARCHAR columns', 'As a DOUBLE'], 0, 'The text needs more than double the space, in all indexes too.'],
  ['m', 'What does an unguessable ID in a URL replace?', ['Authentication', 'Nothing: authorisation checks are still needed', 'The authorisation check', 'TLS'], 1, 'Links are shared and logged; the server has to check who may read.'],
  ['m', 'What does a ULID look like?', ['36 hexadecimal characters with hyphens', 'A decimal number', '26 characters in Crockford Base32', '22 characters in Base64'], 2, 'The alphabet leaves out I, L, O and U.'],
  ['m', 'What identifies a field in the Protobuf wire format?', ['Its name', 'Its position', 'A hash of its name', 'Its number, combined with a wire type'], 3, 'tag = number << 3 | wire type.'],
  ['m', 'Which change to a `.proto` message breaks old data?', ['Giving a deleted field’s number to a new field', 'Renaming a field', 'Adding a field with a new number', 'Reordering the fields in the file'], 0, 'Old bytes with this number are read as the new field.'],
  ['m', 'How many payload bits does one byte of a varint carry?', ['8', '7', '6', '4'], 1, 'The top bit indicates whether another byte follows.'],
  ['m', 'Why prefer `sint32` for values that are often negative?', ['It has a larger range', 'It allows null', 'ZigZag makes small negative numbers short', 'It is sorted'], 2, 'As int32, -1 needs ten bytes; as sint32 one.'],
  ['m', 'What does proto3 write for an `int32` field with the value 0 (not `optional`)?', ['The tag and 00', 'A null marker', 'Four zero bytes', 'Nothing'], 3, 'Default values are omitted, so 0 and absent look the same.'],
  ['m', 'What does an Avro reader need that a Protobuf reader does not?', ['The schema with which the data were written', 'The field numbers', 'A .class file', 'An internet connection'], 0, 'Avro data contain no names or tags; a registry or file header supplies the schema.'],
  ['m', 'A field is added to an Avro schema. What makes old data readable with the new schema?', ['The field is last', 'The field has a default value', 'The field is a string', 'Nothing is needed'], 1, 'The reader uses the default when the writer’s schema lacks the field.'],
  ['m', 'The clock jumps back by 2 seconds. What should a Snowflake generator do?', ['Ignore it', 'Reset the sequence to 0', 'Refuse or wait, and raise an alarm', 'Change the epoch'], 2, 'Continuing would repeat timestamps that were already used.'],
  ['m', 'Which ID is suitable for a secret password-reset link?', ['A Snowflake ID', 'A UUIDv7', 'A database sequence', 'A random token from SecureRandom that expires'], 3, 'Time-ordered IDs are partly predictable, and identifiers are not secrets.'],
  ['o', `UUID u = UUID.randomUUID();
System.out.println(u.version() + " " + u.variant() + " " + u.toString().length() + " " + u.toString().charAt(14));`, ['4 2 36 4', '4 2 32 4', '1 2 36 1', '4 4 36 -'], 0, 'The version is the first digit of the third group.'],
  ['o', `UUID a = UUID.nameUUIDFromBytes("ana".getBytes());
UUID b = UUID.nameUUIDFromBytes("ana".getBytes());
System.out.println(a.equals(b) + " " + (a == b) + " " + a.version());`, ['false false 4', 'true true 3', 'true false 3', 'true false 5'], 2, 'Version 3 is derived from an MD5 hash of the name, so it is reproducible.'],
  ['o', `UUID x = UUID.fromString("80000000-0000-4000-8000-000000000000");
UUID y = UUID.fromString("10000000-0000-4000-8000-000000000000");
System.out.println((x.compareTo(y) > 0) + " " + (x.toString().compareTo(y.toString()) > 0));`, ['true true', 'false true', 'true false', 'false false'], 1, 'compareTo treats the halves as signed longs, so 8… is negative.'],
  ['o', `long ms = 1000, worker = 3, seq = 5;
long id = ms << 22 | worker << 12 | seq;
System.out.println((id >>> 22) + " " + (id >>> 12 & 1023) + " " + (id & 4095));`, ['1000 3 5', '5 3 1000', '1000 5 3', '250 3 5'], 0, 'Shifting and masking recovers the three parts.'],
  ['o', `int seq = 4094;
for (int i = 0; i < 3; i++) {
    seq = (seq + 1) & 4095;
    System.out.print(seq + " ");
}
System.out.println();`, ['4095 4096 4097', '4095 4095 4095', '4094 4095 0', '4095 0 1'], 3, 'The mask lets the counter return to 0 after 4095.'],
  ['o', `long worker = 1024;
long id = 5L << 22 | worker << 12 | 1;
System.out.println((id >>> 22) + " " + (id >>> 12 & 1023));`, ['5 1024', '6 0', '5 0', '5 1'], 2, 'Bit 22 is already set in 5 (binary 101), so the overflow vanishes by OR and the worker reads as 0.'],
  ['o', `int v = 300;
StringBuilder sb = new StringBuilder();
while ((v & ~0x7F) != 0) {
    sb.append(String.format("%02x ", v & 0x7F | 0x80));
    v >>>= 7;
}
System.out.println(sb + String.format("%02x", v));`, ['01 2c', 'ac 02', '2c 01', '82 2c'], 1, '300 = 10 0101100: low seven bits with the continuation bit give ac, then 02.'],
  ['o', `for (int n : new int[] {0, -1, 1, -2, 2})
    System.out.print(((n << 1) ^ (n >> 31)) + " ");
System.out.println();`, ['0 -1 1 -2 2', '0 2 1 4 3', '0 1 1 2 2', '0 1 2 3 4'], 3, 'ZigZag alternates between negative and positive numbers.'],
  ['o', `int field = 2, wireType = 2;
int tag = field << 3 | wireType;
System.out.println(Integer.toHexString(tag) + " " + (0x1a >>> 3) + " " + (0x1a & 7));`, ['12 3 2', '22 3 2', '12 2 3', '10 3 2'], 0, '2 << 3 | 2 = 18 = 0x12; 0x1a is field 3 with wire type 2.'],
  ['o', `long t = 0x019B35A07C00L;
UUID u = new UUID(t << 16 | 0x7000, 0x8000_0000_0000_0000L);
System.out.println(u);`, ['019b35a0-7c00-4000-8000-000000000000', '00000000-0000-7000-8000-019b35a07c00', '019b35a0-7c00-7000-8000-000000000000', '7000019b-35a0-7c00-8000-000000000000'], 2, 'Twelve hex digits of time come first, then the version digit 7.'],
  ['o', `String alphabet = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
long v = 1000;
StringBuilder sb = new StringBuilder();
for (int i = 0; i < 4; i++) {
    sb.insert(0, alphabet.charAt((int) (v & 31)));
    v >>>= 5;
}
System.out.println(alphabet.length() + " " + sb);`, ['36 00RS', '32 00Z8', '32 03E8', '32 0Z80'], 1, '1000 = 31 · 32 + 8, and index 31 is Z: this is the ULID alphabet.'],
  ['o', `byte[] data = {0x08, (byte) 0x96, 0x01, 0x12, 0x02, 0x68, 0x69};
int i = 1, shift = 0, v = 0;
byte b;
do {
    b = data[i++];
    v |= (b & 0x7F) << shift;
    shift += 7;
} while (b < 0);
System.out.println(v + " " + new String(data, 5, data[4]));`, ['150 hi', '22 hi', '278 hi', '-106 hi'], 0, 'A set top bit makes the byte negative in Java, which serves as the continuation test.'],
  ['t', 'Compare UUIDv4 and UUIDv7 as primary keys.', 'Both have 128 bits and need no coordination. Version 4 consists of 122 random bits, so new keys are scattered over the entire B-tree. With a large table, each insert touches a different page, which causes cache misses, page splits and poorly filled pages.\nVersion 7 begins with the Unix time in milliseconds, so new keys are appended near the end of the index, like a sequence. Remaining 74 bits are random, enough against collisions. The disadvantage is that the creation time is visible. For new tables I choose v7, and v4 where the time must not be recognisable.'],
  ['t', 'Design a Snowflake ID and calculate its limits.', 'A 64-bit long is divided into a sign bit that remains 0, 41 bits for milliseconds since a custom epoch, 10 bits for the worker and 12 bits for a sequence. 2^41 ms last about 69 years, there can be 1,024 workers, and each can create 4,096 IDs per millisecond, about four million per second.\nIDs sort by time across workers approximately. Requirements: unique worker numbers, for example from a StatefulSet ordinal or a lease, a lock or CAS around the state, waiting on overflow, and a strategy for a clock that moves back. For JavaScript clients, send the number as a string.'],
  ['t', 'What can go wrong with time-based ID generators?', 'First, the clock: NTP corrections or virtual machine migration may turn it back, and timestamps with the same sequence would be repeated. The generator must remember the last time and wait or refuse. After a restart that memory is gone.\nSecond, the worker number: if two processes have the same one, duplicates are certain sooner or later. Third, the overflow of the sequence within a millisecond must lead to waiting. Fourth, several generator instances in one process with the same number. Finally one should not conclude an exact order of events on different machines from the IDs, because their clocks differ.'],
  ['t', 'Why is it a bad idea to expose sequential database IDs in an API?', 'Sequential numbers can be guessed. If an endpoint lacks an authorisation check, an attacker can simply count through all records, an insecure direct object reference. They also reveal business figures, since the difference between two order numbers shows the volume.\nUnpredictable IDs such as UUIDs make guessing practically impossible, but they are only a second line of defence: the check whether the user may see the object remains necessary, because IDs appear in logs, browser histories and shared links. A common design keeps the sequence as internal key and adds a public UUID column.'],
  ['t', 'How does a Protobuf message look on the wire?', 'It is a sequence of fields. Each begins with a tag, a varint made of the field number shifted left by three plus the wire type. Wire type 0 is a varint, 1 a fixed 64-bit value, 2 length-delimited data such as strings and nested messages, 5 a fixed 32-bit value.\nFor id = 150 with number 1 the bytes are 08 96 01. Names are not contained, so the receiver needs the schema to interpret the data, but it can skip unknown fields because the wire type determines their length. Default values are not written in proto3. The result is small and fast to parse.'],
  ['t', 'What rules apply to evolving a Protobuf schema?', 'Add new fields only with new numbers; old programs skip them and new programs see default values in old messages. Never change or reuse a number, because old bytes would be read as something else. When deleting a field, reserve its number and name.\nRenaming is harmless on the wire, though not for JSON mapping or source code. Change types only between compatible ones, such as int32 and int64. Enums need a value 0 as “unspecified”, and readers must cope with unknown values. Mark a field optional if absence has a meaning. Tools such as buf check these rules in the build.'],
  ['t', 'How do Avro and Protobuf differ?', 'Protobuf writes a tag with a number before each field, so data can be skipped and interpreted with generated classes of a somewhat different version. Avro writes only the values in the order of the schema, so the data are very compact, but a reader needs exactly the writer’s schema and resolves the differences to its own by field name.\nTherefore Avro files contain the schema, and Kafka messages the ID of a schema in a registry. Avro works well without generated code and is usual in data platforms; Protobuf is usual for gRPC between services. Both allow compatible changes if their rules are observed.'],
  ['t', 'Explain varint and ZigZag encoding.', 'A varint stores an integer in groups of seven bits, the lowest group first, and the highest bit of each byte tells whether another follows. Small numbers need one byte, 150 becomes 96 01, and a large 64-bit number needs ten bytes.\nNegative numbers in two’s complement have all upper bits set, so -1 would take ten bytes as int32. ZigZag maps numbers to non-negative ones beforehand: 0, -1, 1, -2 become 0, 1, 2, 3 by means of (n << 1) ^ (n >> 31). Then values with a small magnitude are short regardless of sign. Protobuf uses it for sint32 and sint64, Avro for all integers.'],
  ['t', 'How likely are UUID collisions, and when do they occur nevertheless?', 'With 122 random bits, the birthday problem gives a collision probability of about n² / 2^123. For one in a billion you would need around 10^14 UUIDs, so chance is practically excluded.\nWhen duplicates do occur, the cause is nearly always technical: a poor or identically seeded random source, for instance in cloned virtual machines, a self-written generator with Math.random, truncation to a few characters, or code that stores the same ID twice, for example on a retry. That is why a unique constraint in the database still makes sense; on a retry it also provides idempotency.'],
  ['t', 'When is a binary format worth it compared with JSON?', 'When volume, latency or a strict contract matter: many messages between services, long storage of events, or mobile devices with limited bandwidth. Protobuf messages are often a half to a fifth of the size of JSON and are parsed several times faster. Just as important is the schema, which tools check and from which classes are generated.\nJSON remains better at public interfaces, for debugging and for small teams: it can be read without tools, and gzip reduces the size considerably. Binary formats need schema management, code generation in the build and tools for viewing. Introduce them deliberately, not just for the sake of some kilobytes.'],
  ['c', 'Snowflake generator', 'Write `class IdGen` with constructor `IdGen(long worker, long epoch, java.util.function.LongSupplier clock)` (worker 0–1023, otherwise `IllegalArgumentException`) and `synchronized long next()`: (ms − epoch) << 22 | worker << 12 | sequence. Same millisecond: next sequence number; after 4,095 wait (call the clock again) until time advances. New millisecond: sequence 0. If the clock goes back, throw `IllegalStateException`.', `class IdGen {
    private final long worker, epoch;
    private final java.util.function.LongSupplier clock;
    IdGen(long worker, long epoch, java.util.function.LongSupplier clock) {
        this.worker = worker;
        this.epoch = epoch;
        this.clock = clock;
    }
    synchronized long next() {
        return (clock.getAsLong() - epoch) << 22 | worker << 12;
    }
}`, `long[] now = {1000};
var g = new IdGen(5, 0, () -> now[0]);
checkEq(1000L << 22 | 5 << 12, g.next(), "first");
checkEq(1000L << 22 | 5 << 12 | 1, g.next(), "same ms");
now[0] = 1001;
checkEq(1001L << 22 | 5 << 12, g.next(), "new ms starts at 0");
int[] calls = {0};
var h = new IdGen(1, 0, () -> ++calls[0] <= 4097 ? 7 : calls[0] < 5000 ? 7 : 8);
Set<Long> ids = new HashSet<>();
long lastId = -1;
for (int i = 0; i < 4097; i++) { lastId = h.next(); ids.add(lastId); }
checkEq(4097, ids.size(), "unique across the overflow");
checkEq(8L, lastId >>> 22, "waited for the next ms");
now[0] = 999;
boolean threw = false;
try { g.next(); } catch (IllegalStateException e) { threw = true; }
check(threw, "clock moved back");
int refused = 0;
for (long w : new long[] {-1, 1024}) try { new IdGen(w, 0, () -> 0); } catch (IllegalArgumentException e) { refused++; }
checkEq(2, refused, "worker range");`, `import java.util.function.LongSupplier;

class IdGen {
    private final long worker, epoch;
    private final LongSupplier clock;
    private long last = Long.MIN_VALUE, sequence;

    IdGen(long worker, long epoch, LongSupplier clock) {
        if (worker < 0 || worker > 1023) throw new IllegalArgumentException("worker " + worker);
        this.worker = worker;
        this.epoch = epoch;
        this.clock = clock;
    }

    synchronized long next() {
        long now = clock.getAsLong();
        if (now < last) throw new IllegalStateException("clock moved back");
        if (now == last) {
            sequence = (sequence + 1) & 4095;
            if (sequence == 0) while ((now = clock.getAsLong()) <= last) Thread.onSpinWait();
        } else {
            sequence = 0;
        }
        last = now;
        return (now - epoch) << 22 | worker << 12 | sequence;
    }
}`],
  ['c', 'Varint codec', 'Write `class Varint` with `static byte[] encode(long v)` (unsigned varint, low group first) and `static long decode(byte[] data)`. `decode` throws `IllegalArgumentException` if the data end before the last byte (or are empty), or if there are more than 10 bytes. Extra bytes after the end of the number are ignored.', `class Varint {
    static byte[] encode(long v) { return new byte[] {(byte) v}; }
    static long decode(byte[] data) { return data[0]; }
}`, `checkEq("[0]", Arrays.toString(Varint.encode(0)), "0");
checkEq("[127]", Arrays.toString(Varint.encode(127)), "127");
checkEq("[-106, 1]", Arrays.toString(Varint.encode(150)), "150");
checkEq(10, Varint.encode(-1).length, "-1 takes 10 bytes");
for (long v : new long[] {0, 1, 127, 128, 300, 1L << 35, Long.MAX_VALUE, -1, Long.MIN_VALUE})
    checkEq(v, Varint.decode(Varint.encode(v)), "round trip " + v);
checkEq(150L, Varint.decode(new byte[] {(byte) 0x96, 1, 99}), "rest ignored");
int refused = 0;
byte[] tooLong = new byte[11];
Arrays.fill(tooLong, (byte) 0x80);
for (byte[] bad : new byte[][] {{}, {(byte) 0x96}, tooLong})
    try { Varint.decode(bad); } catch (IllegalArgumentException e) { refused++; }
checkEq(3, refused, "truncated or too long");`, `import java.io.ByteArrayOutputStream;

class Varint {
    static byte[] encode(long v) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        while ((v & ~0x7FL) != 0) {
            out.write((int) (v & 0x7F | 0x80));
            v >>>= 7;
        }
        out.write((int) v);
        return out.toByteArray();
    }

    static long decode(byte[] data) {
        long v = 0;
        for (int i = 0; i < data.length && i < 10; i++) {
            v |= (long) (data[i] & 0x7F) << 7 * i;
            if (data[i] >= 0) return v;
        }
        throw new IllegalArgumentException("truncated or too long");
    }
}`],
  ['c', 'UUID version 7', 'Write `class Uuid7` with `static java.util.UUID of(long epochMillis, java.util.Random rnd)` (version 7, variant 2, 48 bits of time, the rest random) and `static java.time.Instant createdAt(java.util.UUID id)`, which throws `IllegalArgumentException` for another version.', `class Uuid7 {
    static java.util.UUID of(long epochMillis, java.util.Random rnd) {
        return new java.util.UUID(epochMillis, rnd.nextLong());
    }
    static java.time.Instant createdAt(java.util.UUID id) {
        return java.time.Instant.ofEpochMilli(id.getMostSignificantBits());
    }
}`, `long t = 1_766_139_330_123L;
var rnd = new Random(42);
Set<UUID> seen = new HashSet<>();
for (int i = 0; i < 200; i++) {
    UUID u = Uuid7.of(t + i, rnd);
    checkEq(7, u.version(), "version");
    checkEq(2, u.variant(), "variant");
    checkEq(Instant.ofEpochMilli(t + i), Uuid7.createdAt(u), "time");
    seen.add(u);
}
checkEq(200, seen.size(), "unique");
check(Uuid7.of(t, rnd).toString().compareTo(Uuid7.of(t + 1, rnd).toString()) < 0, "text order");
Set<Long> low = new HashSet<>();
for (int i = 0; i < 50; i++) low.add(Uuid7.of(t, rnd).getMostSignificantBits() & 0xFFF);
check(low.size() > 10, "12 bits after the version are random");
boolean threw = false;
try { Uuid7.createdAt(UUID.randomUUID()); } catch (IllegalArgumentException e) { threw = true; }
check(threw, "version 4 has no time");`, `import java.time.Instant;
import java.util.*;

class Uuid7 {
    static UUID of(long epochMillis, Random rnd) {
        long high = epochMillis << 16 | 0x7000 | rnd.nextInt(0x1000);
        long low = 0x8000_0000_0000_0000L | rnd.nextLong() >>> 2;
        return new UUID(high, low);
    }

    static Instant createdAt(UUID id) {
        if (id.version() != 7) throw new IllegalArgumentException("version " + id.version());
        return Instant.ofEpochMilli(id.getMostSignificantBits() >>> 16);
    }
}`],
],
};
