export default {
'interview-core-java': [
  ['m', 'Which part of the Java platform is **platform dependent**?', ['The bytecode', 'The JVM', 'The source code', 'The class files'], 1, 'Each operating system has its own JVM; the bytecode is the same everywhere.'],
  ['m', 'Which tool is in the JDK but not needed to run a finished program?', ['The class loader', 'The garbage collector', '`javac`', 'The core library'], 2, 'Compiling is development, running needs only JVM and libraries.'],
  ['m', 'What does Java pass when a method is called with an object?', ['A copy of the reference', 'A copy of the object', 'The variable itself', 'Nothing until it is used'], 0, 'Java is always pass-by-value; the value is the reference.'],
  ['m', 'A class was there at compile time and is missing at run time. What is thrown?', ['`ClassNotFoundException`', '`IOException`', '`ClassCastException`', '`NoClassDefFoundError`'], 3, 'ClassNotFoundException comes from loading by name, such as Class.forName.'],
  ['m', 'What decides which **overloaded** method is called?', ['The actual object', 'The static types of the arguments', 'The return type', 'The order in the class'], 1, 'The compiler decides. For overriding, the object decides at run time.'],
  ['m', 'What may an overriding method **not** do?', ['Return a subtype', 'Widen the access', 'Throw a new, broader checked exception', 'Be final'], 2, 'Callers only handle what the parent method declares.'],
  ['m', 'What are the implicit modifiers of an interface field?', ['`public static final`', '`private final`', '`protected static`', 'None'], 0, 'Interface variables are always constants.'],
  ['m', 'A class implements two interfaces with the same default method. What happens?', ['The first one is used', 'A runtime exception', 'Both are called', 'A compile error until the class overrides it'], 3, 'With A.super.m() you can choose one of them.'],
  ['m', 'When is an abstract class the better choice than an interface?', ['For a role that unrelated classes share', 'When subclasses share state and constructor logic', 'When several parents are needed', 'For constants'], 1, 'Interfaces have no instance fields.'],
  ['m', 'What is missing: final class, private final fields, no setters, …?', ['`synchronized` methods', 'A static factory', 'Defensive copies of mutable parts', '`Serializable`'], 2, 'Otherwise somebody changes the list that was passed in.'],
  ['m', 'Only `equals` is overridden, not `hashCode`. What is the consequence?', ['Equal objects may not be found in a `HashSet`', 'It does not compile', '`equals` is ignored', 'The hash code is 0'], 0, 'The two objects usually land in different buckets.'],
  ['m', 'Which statement about hash codes is correct?', ['Unequal objects must have different ones', 'Equal hash codes imply equal objects', 'They must be unique', 'Equal objects must have the same one'], 3, 'Collisions are allowed; the contract holds only in one direction.'],
  ['m', 'Why does `StringBuffer` rarely make sense today?', ['It is immutable', 'Its synchronisation is hardly ever needed', 'It was removed', 'It cannot be reversed'], 1, 'A builder is normally a local variable, so StringBuilder is enough.'],
  ['m', 'How many objects does `new String("abc")` create if the literal was never used before?', ['None', 'One', 'Two: the pool entry and the new object', 'Three'], 2, 'The literal goes to the pool, and new creates another one on the heap.'],
  ['m', 'What does a `return` in a `finally` block do?', ['It swallows a pending exception', 'It is ignored', 'It is a compile error', 'It calls the block twice'], 0, 'The method returns normally and the exception is lost.'],
  ['m', 'What belongs in the catch block when an exception is translated?', ['`e.printStackTrace()` only', 'Nothing', '`System.exit(1)`', 'The original exception as the cause'], 3, 'new OrderException("…", e) keeps the origin in the stack trace.'],
  ['m', 'Two objects reference each other but nothing else references them. What happens?', ['A memory leak', 'They can be collected', 'An `OutOfMemoryError`', 'They are moved to the pool'], 1, 'Reachability from the roots counts, not the number of references.'],
  ['m', 'What is the difference between `orElse(x())` and `orElseGet(() -> x())`?', ['None', '`orElseGet` throws if empty', '`orElse` always evaluates `x()`', '`orElse` is newer'], 2, 'The supplier is called only if the Optional is empty.'],
  ['m', 'What is a functional interface?', ['An interface with exactly one abstract method', 'An interface with only default methods', 'An interface in `java.util.function`', 'An interface with the annotation'], 0, 'The annotation @FunctionalInterface only lets the compiler check it.'],
  ['m', 'What does `transient` cause?', ['The field is volatile', 'The field cannot be changed', 'The field is stored encrypted', 'The field is left out of serialisation'], 3, 'After reading it has its default value.'],
  ['o', `Integer a = 127, b = 127, c = 200, d = 200;
System.out.println((a == b) + " " + (c == d) + " " + (c.intValue() == d));`, ['true true true', 'true false true', 'false false true', 'true false false'], 1, 'The cache covers −128 to 127; with an int on one side the other one is unboxed.'],
  ['o', `public class Main {
    static class P { String name() { return "P"; } String show() { return name(); } }
    static class C extends P { String name() { return "C"; } }
    public static void main(String[] args) {
        P p = new C();
        System.out.println(p.show() + ((P) new C()).name());
    }
}`, ['CC', 'PC', 'PP', 'CP'], 0, 'The object decides, even for a call inside the parent class; a cast does not change the object.'],
  ['o', `static void f(Object o) { System.out.print("object "); }
static void f(String s) { System.out.print("string "); }
Object x = "text";
f(x);
f("text");
f(null);`, ['string string object ', 'string string string ', 'object string string ', 'object string object '], 2, 'Overloading uses the static type; for null the most specific one is chosen.'],
  ['o', `public class Main {
    static class P { P() { System.out.print("P "); init(); } void init() { System.out.print("p "); } }
    static class C extends P { int v = 5; C() { System.out.print("C "); } void init() { System.out.print(v + " "); } }
    public static void main(String[] args) { new C(); }
}`, ['P p C ', 'P 5 C ', 'C P 0 ', 'P 0 C '], 3, 'The overridden method runs before the field of the child is initialised.'],
  ['o', `static int f() {
    int x = 1;
    try { return x; } finally { x = 2; }
}
System.out.println(f());`, ['2', '1', '0', 'It does not compile'], 1, 'The return value is already stored when finally changes the variable.'],
  ['o', `String s = "a";
String t = s;
s += "b";
System.out.println(s + " " + t + " " + (s == "ab"));`, ['ab a true', 'ab ab false', 'ab a false', 'a a false'], 2, 'A new object is created at run time; t still refers to the old one.'],
  ['o', `public class Main {
    static int count;
    { count++; }
    Main() { count += 10; }
    static { count = 100; }
    public static void main(String[] args) {
        new Main();
        new Main();
        System.out.println(count);
    }
}`, ['122', '22', '120', '102'], 0, 'The static block runs once, the instance block and the constructor per object: 100 + 11 + 11.'],
  ['o', `List<String> list = new ArrayList<>(List.of("a", "b", "c"));
try {
    for (String s : list) if (s.equals("a")) list.remove(s);
    System.out.println(list);
} catch (java.util.ConcurrentModificationException e) {
    System.out.println("CME " + list);
}`, ['[b, c]', 'CME [a, b, c]', '[a, b, c]', 'CME [b, c]'], 3, 'The removal succeeds, and the next step of the iterator notices it.'],
  ['o', `interface A { default String hi() { return "A"; } }
class Base { public String hi() { return "Base"; } }
class C extends Base implements A { }
public class Main {
    public static void main(String[] args) { System.out.println(new C().hi()); }
}`, ['A', 'Base', 'It does not compile', 'ABase'], 1, 'A method from a class wins against a default method.'],
  ['o', `short s = 10;
s += 5.7;
System.out.println(s);
System.out.println((byte) 200);`, ['15.7\n-56', '16\n200', '15\n-56', '15\n72'], 2, 'The compound assignment casts to short; 200 − 256 = −56.'],
  ['o', `import java.util.*;
class K { int id; K(int id) { this.id = id; } public boolean equals(Object o) { return o instanceof K k && k.id == id; } public int hashCode() { return id; } }
public class Main {
    public static void main(String[] args) {
        K k = new K(1);
        Set<K> set = new HashSet<>(Set.of(k));
        k.id = 2;
        System.out.println(set.contains(k) + " " + set.contains(new K(1)) + " " + set.size());
    }
}`, ['false false 1', 'true false 1', 'false true 1', 'true true 1'], 0, 'The object is still in the old bucket: with the new hash it is not found there, with the old hash equals fails.'],
  ['o', `Optional<String> o = Optional.of("java");
System.out.println(o.map(String::length).filter(n -> n > 5).isPresent()
    + " " + o.map(s -> (String) null).isEmpty()
    + " " + Optional.ofNullable(null).or(() -> Optional.of("x")).get());`, ['true true x', 'false false x', 'false true null', 'false true x'], 3, 'A mapping to null gives an empty Optional; or supplies a replacement Optional.'],
  ['t', 'Explain JDK, JRE and JVM and why Java is called platform independent.', 'The JVM is the virtual machine that loads, verifies and executes bytecode, including the garbage collector and the JIT compiler. The JRE was the JVM together with the class library, everything needed for running. The JDK contains all this plus the tools: javac, jar, javadoc, jcmd, jlink. Since Java 11 Oracle offers no separate JRE; you build a small runtime with jlink or use a vendor’s image.\nJava source is compiled into bytecode that is the same on every system. What is platform dependent is the JVM, which translates it into machine code for the processor. So “write once, run anywhere” applies to the class files, as long as the code uses no native libraries.'],
  ['t', 'What is the difference between an abstract class and an interface after Java 8?', 'Since Java 8 interfaces can have default and static methods, since 9 private ones, so “an interface has no implementation” is no longer correct. The real differences: an abstract class has instance fields and constructors and can have non-public members; a class can extend only one. An interface has no instance state, its fields are public static final, and a class can implement any number.\nThat gives the choice: an abstract class for closely related classes that share state and a skeleton, for example a template method. An interface for a role such as Comparable or PaymentGateway that unrelated classes take on. In doubt an interface, as it also makes testing with a fake simple.'],
  ['t', 'Explain the diamond problem and how Java solves it.', 'If a class could inherit from two classes with the same grandparent, it would be unclear which implementation and which copy of the state applies. Java therefore allows only one superclass. With default methods the question returns for behaviour: two interfaces can supply the same method.\nThe rules: first, a method from a class (including the superclass) wins against any default method. Second, the more specific interface wins if one extends the other. Third, if neither applies, the class does not compile until it overrides the method itself. In it you can pick one of them with A.super.hi(). A diamond of state cannot arise, as interfaces have no instance fields.'],
  ['t', 'How do you make a class immutable, and what is it good for?', 'Declare the class final, so that no subclass adds mutable behaviour. All fields private and final, set in the constructor, no setters. Copy mutable parts such as lists, arrays or dates on the way in and hand out only a copy or an unmodifiable view. Methods that “change” something return a new object.\nThe benefits: thread-safe without locks, safe as a key in a HashMap, freely shareable and cacheable, no invalid intermediate states. The price is more objects, which is rarely noticeable. A record provides most of it, but only shallowly: a list passed in should be copied in the compact constructor with List.copyOf. Examples in the JDK are String, Integer, BigDecimal and LocalDate.'],
  ['t', 'Why are strings immutable in Java?', 'First, sharing: equal literals share one object in the string pool, which only works if nobody can change it. Second, thread safety: strings can be passed between threads without synchronisation. Third, the hash code is calculated once and cached, which makes strings fast keys in a HashMap; a key that changed would no longer be found.\nFourth, security: file names, URLs, user names and class names are checked and then used. If they could be changed between checking and use, that would be a gap. The disadvantage is that concatenation creates new objects; for building in loops there is StringBuilder. Since Java 9 strings are stored internally as a byte array, compact for Latin-1.'],
  ['t', 'What is the difference between checked and unchecked exceptions, and which do you use for your own?', 'Checked exceptions are subclasses of Exception except RuntimeException. The compiler requires callers to catch or declare them: IOException, SQLException. They represent expected problems from outside. Unchecked ones, RuntimeException and its subclasses, usually signal programming errors or states that the immediate caller cannot repair. Errors such as OutOfMemoryError are not caught.\nFor business errors in an application I use unchecked exceptions with a meaningful name, such as OrderNotFoundException, and handle them centrally, in Spring with @ExceptionHandler. Checked exceptions clutter all signatures and do not work in lambdas. When translating I always pass the cause. By default Spring rolls back transactions only for unchecked ones.'],
  ['t', 'Explain how `HashMap.put` works, from the key to the resize.', 'The hash code of the key is mixed (h ^ h >>> 16) and combined with the table length minus one: the bucket index. If the bucket is empty, a new node is stored there. Otherwise the existing nodes are compared, first the hash, then equals. If the key is found its value is replaced and the old one returned; otherwise a node is appended.\nIf a bucket reaches 8 nodes and the table has at least 64 buckets, it becomes a red-black tree, so that many collisions cost O(log n) instead of O(n). If the number of entries exceeds capacity × 0.75, the table doubles and the entries are redistributed: each stays or moves by the old capacity. On average, put and get are O(1).'],
  ['t', 'Which Java 8 features do you use daily? Give an example for each.', 'Lambdas and streams: orders.stream().filter(Order::open).mapToDouble(Order::total).sum() instead of a loop with a counter. Optional as a return type of repository methods, with map and orElseThrow instead of null checks. java.time: LocalDate and Instant instead of Date and Calendar, immutable and unambiguous.\nMethod references such as Order::id in comparators: Comparator.comparing(Order::date).thenComparing(Order::id). Default methods are used mostly indirectly, for example List.sort, Map.computeIfAbsent or Map.merge. CompletableFuture combines several calls to other services. If asked for more: static methods in interfaces, repeatable annotations, metaspace instead of PermGen.'],
  ['t', 'Is Java pass-by-value or pass-by-reference? Prove your answer.', 'Always pass-by-value. A method receives copies of the arguments. For a primitive that is the number, for an object the reference. With the copied reference the method can change the object, and the caller sees that. But if the method assigns a new object to its parameter, the caller’s variable stays as it was.\nProof: a method swap(a, b) that exchanges its parameters has no effect on the caller. With pass-by-reference it would work. Second proof: change(StringBuilder sb) { sb.append("!"); sb = new StringBuilder("new"); } leaves “old!” for the caller. The confusion arises because people say “the object is passed”, but objects are never passed, only references to them.'],
  ['t', 'You are asked about something you have never used. How do you react?', 'I do not guess and do not talk around it. I say openly that I have not used it yet, then name what I know nearby, and state how I would find out. For example: “I have not worked with Phaser. I know CountDownLatch and CyclicBarrier; from the name I suspect several phases with a changing number of participants. I would check that in the documentation.”\nThis shows honesty, classification and method, and often the interviewer gives a hint with which you can go on. A wrong statement made with confidence costs more trust than a gap. Afterwards I note the question and look it up the same evening, as it often returns in the next round.'],
  ['c', 'An immutable class', 'Write `final class Team` with a constructor `Team(String name, java.util.List<String> members)`, `String name()`, `java.util.List<String> members()` and `Team with(String member)`, which returns a new team. No change from outside may affect an existing team. Give it value-based `equals` and `hashCode`.', `final class Team {
    String name;
    java.util.List<String> members;
    Team(String name, java.util.List<String> members) { this.name = name; this.members = members; }
    String name() { return name; }
    java.util.List<String> members() { return members; }
    Team with(String member) { members.add(member); return this; }
}`, `List<String> src = new ArrayList<>(List.of("Asha"));
Team t = new Team("A", src);
src.add("Eve");
checkEq(List.of("Asha"), t.members(), "copy on the way in");
try { t.members().add("Eve"); } catch (UnsupportedOperationException e) { }
checkEq(List.of("Asha"), t.members(), "nothing leaks out");
Team u = t.with("Ravi");
checkEq(List.of("Asha", "Ravi"), u.members(), "with");
checkEq(1, t.members().size(), "the original is unchanged");
checkEq(new Team("A", List.of("Asha")), t, "equals");
checkEq(new Team("A", List.of("Asha")).hashCode(), t.hashCode(), "hashCode");
check(!t.equals(u) && !t.equals(null), "not equal");
for (var f : Team.class.getDeclaredFields()) check(java.lang.reflect.Modifier.isFinal(f.getModifiers()), f.getName() + " must be final");`, `final class Team {
    private final String name;
    private final java.util.List<String> members;
    Team(String name, java.util.List<String> members) { this.name = name; this.members = java.util.List.copyOf(members); }
    String name() { return name; }
    java.util.List<String> members() { return members; }
    Team with(String member) {
        java.util.List<String> more = new java.util.ArrayList<>(members);
        more.add(member);
        return new Team(name, more);
    }
    @Override public boolean equals(Object o) { return o instanceof Team t && t.name.equals(name) && t.members.equals(members); }
    @Override public int hashCode() { return java.util.Objects.hash(name, members); }
}`],
  ['c', 'A tiny HashMap', 'Write `class MiniMap<K, V>` without `java.util` maps: `V put(K k, V v)` returns the old value or null, `V get(Object k)`, `int size()`. Use an array of buckets with linked nodes, allow a `null` key, and double the table at 75 % load.', `class MiniMap<K, V> {
    V put(K k, V v) { return null; }
    V get(Object k) { return null; }
    int size() { return 0; }
}`, `MiniMap<String, Integer> m = new MiniMap<>();
checkEq(null, m.put("a", 1), "new key");
checkEq(1, m.put("a", 2), "old value");
checkEq(2, m.get("a"), "get");
checkEq(null, m.get("x"), "missing");
checkEq(1, m.size(), "size");
m.put(null, 7);
checkEq(7, m.get(null), "null key");
m.put("Aa", 10);
m.put("BB", 20);
checkEq(10, m.get("Aa"), "collision Aa");
checkEq(20, m.get("BB"), "collision BB");
MiniMap<Integer, Integer> big = new MiniMap<>();
for (int i = -5000; i < 5000; i++) big.put(i, i * 2);
checkEq(10000, big.size(), "10000 entries");
for (int i = -5000; i < 5000; i++) if (big.get(i) != i * 2) check(false, "value of " + i);`, `class MiniMap<K, V> {
    private static class Node<K, V> {
        final int hash; final K key; V val; Node<K, V> next;
        Node(int hash, K key, V val, Node<K, V> next) { this.hash = hash; this.key = key; this.val = val; this.next = next; }
    }
    private Node<K, V>[] table = make(16);
    private int size;

    @SuppressWarnings("unchecked")
    private static <K, V> Node<K, V>[] make(int n) { return (Node<K, V>[]) new Node[n]; }
    private static int hash(Object k) { int h; return k == null ? 0 : (h = k.hashCode()) ^ (h >>> 16); }

    private Node<K, V> find(Object k) {
        int h = hash(k);
        for (Node<K, V> n = table[h & (table.length - 1)]; n != null; n = n.next)
            if (n.hash == h && java.util.Objects.equals(n.key, k)) return n;
        return null;
    }
    V get(Object k) { Node<K, V> n = find(k); return n == null ? null : n.val; }
    V put(K k, V v) {
        Node<K, V> n = find(k);
        if (n != null) { V old = n.val; n.val = v; return old; }
        int h = hash(k), i = h & (table.length - 1);
        table[i] = new Node<>(h, k, v, table[i]);
        if (++size > table.length * 3 / 4) resize();
        return null;
    }
    private void resize() {
        Node<K, V>[] old = table;
        table = make(old.length * 2);
        for (Node<K, V> n : old)
            while (n != null) {
                Node<K, V> next = n.next;
                int i = n.hash & (table.length - 1);
                n.next = table[i];
                table[i] = n;
                n = next;
            }
    }
    int size() { return size; }
}`],
  ['c', 'Comparable and Comparator', 'Write `class Emp implements Comparable<Emp>` with a constructor `Emp(String name, String dept, int salary)` and accessors of the same names. Natural order: by name. Add `static java.util.Comparator<Emp> bySalaryDesc()`: highest salary first, on ties by name; it must be correct for every `int`.', `class Emp implements Comparable<Emp> {
    final String name, dept; final int salary;
    Emp(String name, String dept, int salary) { this.name = name; this.dept = dept; this.salary = salary; }
    String name() { return name; }
    String dept() { return dept; }
    int salary() { return salary; }
    public int compareTo(Emp o) { return 0; }
    static java.util.Comparator<Emp> bySalaryDesc() { return (a, b) -> b.salary - a.salary; }
}`, `var l = new ArrayList<>(List.of(new Emp("Ravi", "IT", 50), new Emp("Asha", "HR", 70), new Emp("Dev", "IT", 50)));
Collections.sort(l);
checkEq("[Asha, Dev, Ravi]", l.stream().map(Emp::name).toList().toString(), "natural order");
Collections.reverse(l);
l.sort(Emp.bySalaryDesc());
checkEq("[Asha, Dev, Ravi]", l.stream().map(Emp::name).toList().toString(), "salary, then name");
var x = new Emp("x", "d", Integer.MAX_VALUE);
var y = new Emp("y", "d", -10);
check(Emp.bySalaryDesc().compare(x, y) < 0, "no overflow");
check(Emp.bySalaryDesc().compare(y, x) > 0, "no overflow, turned round");`, `class Emp implements Comparable<Emp> {
    final String name, dept; final int salary;
    Emp(String name, String dept, int salary) { this.name = name; this.dept = dept; this.salary = salary; }
    String name() { return name; }
    String dept() { return dept; }
    int salary() { return salary; }
    @Override public int compareTo(Emp o) { return name.compareTo(o.name); }
    static java.util.Comparator<Emp> bySalaryDesc() {
        return java.util.Comparator.comparingInt(Emp::salary).reversed().thenComparing(Emp::name);
    }
}`],
],
'interview-collections-concurrency': [
  ['m', 'Why is `ArrayList` usually faster than `LinkedList` even for inserting in the middle?', ['It sorts itself', 'The place must be found first, and arrays are friendly to the processor cache', 'It never copies', 'It uses several threads'], 1, 'Finding a node costs O(n) jumps through memory; shifting an array is a fast block copy.'],
  ['m', 'Why is the capacity of a `HashMap` a power of two?', ['To save memory', 'Because hash codes are even', 'So that `(n - 1) & hash` can replace the modulo', 'It is not'], 2, 'On resizing, an entry also either stays or moves by exactly the old capacity.'],
  ['m', 'When is a bucket turned into a red-black tree?', ['From 8 nodes, if there are at least 64 buckets', 'From 2 nodes', 'At 75 % load', 'When the keys are strings'], 0, 'With fewer than 64 buckets the table is enlarged instead.'],
  ['m', 'What does `new HashMap<>(1000)` do when 1000 entries are inserted?', ['Never resize', 'Throw an exception', 'Resize ten times', 'Resize once, after 768 entries'], 3, '1024 × 0.75 = 768. HashMap.newHashMap(1000) chooses the right size.'],
  ['m', 'When do two elements count as the same in a `TreeSet`?', ['When `equals` returns true', 'When the comparator returns 0', 'When their hash codes match', 'When they are the same object'], 1, 'Therefore the comparator should be consistent with equals.'],
  ['m', 'What is the simplest LRU cache in the JDK?', ['`TreeMap`', '`WeakHashMap`', '`LinkedHashMap` with access order and `removeEldestEntry`', '`PriorityQueue`'], 2, 'The third constructor argument true switches to access order.'],
  ['m', 'What does the iterator of a `ConcurrentHashMap` guarantee?', ['No exception; it may or may not show changes made meanwhile', 'An exact snapshot', 'A `ConcurrentModificationException` on changes', 'Sorted order'], 0, 'That is called weakly consistent.'],
  ['m', 'Can a `ConcurrentModificationException` occur with a single thread?', ['No', 'Only with `Vector`', 'Only in the debugger', 'Yes, by changing the list in a for-each loop'], 3, 'The name refers to changing during the iteration, not to threads.'],
  ['m', 'What happens on `thread.run()` instead of `thread.start()`?', ['An exception', 'The code runs in the current thread', 'A daemon thread starts', 'Nothing'], 1, 'Only start() creates a new thread.'],
  ['m', 'Which object does a `static synchronized` method of class `X` lock?', ['`this`', 'Nothing', '`X.class`', 'All instances'], 2, 'The Class object has its own monitor, independent of the instances.'],
  ['m', 'Two threads call two different `synchronized` instance methods of the **same** object. What happens?', ['They run one after the other', 'They run in parallel', 'A deadlock', 'A compile error'], 0, 'Both need the monitor of the same object.'],
  ['m', 'What is the key difference between `sleep` and `wait`?', ['`sleep` is in `Object`', '`wait` needs no `synchronized`', '`sleep` cannot be interrupted', '`wait` releases the monitor, `sleep` keeps all locks'], 3, 'So other threads can change the condition while one is waiting.'],
  ['m', 'Why is `wait` called in a `while` loop?', ['For performance', 'Because the condition may not hold after waking up', 'Because `notify` works only once', 'The compiler requires it'], 1, 'Spurious wake-ups, or another thread was faster.'],
  ['m', 'What does `volatile` **not** guarantee?', ['Visibility', 'Order of the accesses', 'Atomicity of `count++`', 'That a reader sees the last write'], 2, 'Reading, adding and writing are three steps.'],
  ['m', 'All core threads are busy. What does a `ThreadPoolExecutor` do with a new task?', ['It puts it into the queue', 'It starts a thread up to the maximum', 'It rejects it', 'It runs it in the caller'], 0, 'Only when the queue is full are threads beyond the core started.'],
  ['m', 'What is the danger of `Executors.newFixedThreadPool(10)`?', ['Too many threads', 'It is never closed', 'Tasks run twice', 'The unbounded queue can fill the memory'], 3, 'Use a ThreadPoolExecutor with a bounded queue and a rejection policy.'],
  ['m', 'A task submitted with `submit` throws, and nobody calls `get`. What do you see?', ['The stack trace on the console', 'Nothing: the exception is stored in the `Future`', 'The pool shuts down', 'The JVM ends'], 1, 'With execute it would reach the uncaught exception handler.'],
  ['m', 'Which of these is a race in spite of `ConcurrentHashMap`?', ['`map.merge(k, 1, Integer::sum)`', '`map.putIfAbsent(k, v)`', '`map.put(k, map.get(k) + 1)`', '`map.computeIfAbsent(k, f)`'], 2, 'Between get and put another thread can write.'],
  ['m', 'How is a deadlock in transfers between two accounts best avoided?', ['Lock the accounts in a fixed order, e.g. by id', 'Use more threads', 'Use `sleep`', 'Declare the accounts `volatile`'], 0, 'Then no circle of waiting threads can form.'],
  ['m', 'How should virtual threads be used?', ['In a fixed pool of 200', 'Only for calculations', 'As daemon threads with priority', 'One per task, without a pool'], 3, 'They are cheap; a limit for resources is set with a Semaphore.'],
  ['o', `List<Integer> l = new ArrayList<>(List.of(3, 2, 1, 0));
l.remove(2);
l.remove(Integer.valueOf(3));
System.out.println(l);`, ['[1, 0]', '[2, 0]', '[2, 1]', '[3, 0]'], 1, 'First index 2 (the value 1) goes, then the value 3.'],
  ['o', `PriorityQueue<Integer> q = new PriorityQueue<>(List.of(5, 1, 4));
q.add(0);
System.out.println(q.poll() + " " + q.poll() + " " + q.size());`, ['5 4 2', '5 1 2', '0 1 2', '0 5 2'], 2, 'poll always returns the smallest element.'],
  ['o', `Map<String, Integer> m = new LinkedHashMap<>(16, 0.75f, true);
m.put("a", 1);
m.put("b", 2);
m.put("c", 3);
m.get("a");
System.out.println(m.keySet());`, ['[b, c, a]', '[a, b, c]', '[a, c, b]', '[c, b, a]'], 0, 'In access order the most recently used key moves to the end.'],
  ['o', `Set<String> s = new TreeSet<>(String.CASE_INSENSITIVE_ORDER);
s.add("Java");
s.add("JAVA");
s.add("Go");
System.out.println(s + " " + s.contains("java"));`, ['[Go, JAVA, Java] false', '[Go, Java] false', '[Java, JAVA, Go] true', '[Go, Java] true'], 3, 'The comparator returns 0 for Java and JAVA, so the second one is not added.'],
  ['o', `List<Integer> l = new ArrayList<>(List.of(1, 2, 3));
for (Integer x : l) if (x == 2) l.remove(x);
System.out.println(l);`, ['A ConcurrentModificationException', '[1, 3]', '[1, 2, 3]', '[1]'], 1, 'By chance: after removing the last but one, hasNext() is false and the loop ends without a check.'],
  ['o', `Map<String, List<String>> m = new TreeMap<>();
m.computeIfAbsent("a", k -> new ArrayList<>()).add("x");
m.computeIfAbsent("a", k -> new ArrayList<>()).add("y");
m.merge("b", List.of("z"), (p, q) -> p);
System.out.println(m + " " + m.getOrDefault("c", List.of()));`, ['{a=[y], b=[z]} []', '{a=[x, y], b=[z]} null', '{a=[x, y], b=[z]} []', '{a=[x], b=[z]} []'], 2, 'computeIfAbsent creates the list only once and returns the existing one afterwards.'],
  ['o', `Thread t = new Thread(() -> System.out.print(Thread.currentThread().getName() + " "), "worker");
t.run();
t.start();
t.join();
System.out.println(t.getState());`, ['main worker TERMINATED', 'worker worker TERMINATED', 'main main TERMINATED', 'worker main RUNNABLE'], 0, 'run() is an ordinary call in main, start() a new thread.'],
  ['o', `Thread t = new Thread(() -> { });
System.out.print(t.getState() + " ");
t.start();
t.join();
try {
    t.start();
} catch (IllegalThreadStateException e) {
    System.out.println("only once");
}`, ['RUNNABLE only once', 'NEW ', 'TERMINATED only once', 'NEW only once'], 3, 'A finished thread cannot be started again.'],
  ['o', `Object lock = new Object();
try {
    lock.notify();
    System.out.println("ok");
} catch (IllegalMonitorStateException e) {
    System.out.println("not the owner");
}`, ['ok', 'not the owner', 'It does not compile', 'It waits forever'], 1, 'wait and notify need the monitor of the object: synchronized (lock).'],
  ['o', `java.util.concurrent.ExecutorService ex = java.util.concurrent.Executors.newSingleThreadExecutor();
java.util.concurrent.Future<Integer> f = ex.submit(() -> 10 / Integer.parseInt("0"));
ex.shutdown();
try {
    f.get();
} catch (java.util.concurrent.ExecutionException e) {
    System.out.println(e.getCause().getClass().getSimpleName() + " " + f.isDone());
}`, ['ExecutionException true', 'ArithmeticException false', 'ArithmeticException true', 'NumberFormatException true'], 2, 'get wraps the original in an ExecutionException. A failed task counts as done.'],
  ['o', `java.util.concurrent.ConcurrentHashMap<String, Integer> m = new java.util.concurrent.ConcurrentHashMap<>();
System.out.print(m.putIfAbsent("a", 1) + " " + m.putIfAbsent("a", 2) + " " + m.merge("a", 5, Integer::sum) + " ");
try {
    m.put("b", null);
} catch (NullPointerException e) {
    System.out.println("NPE");
}`, ['null 1 6 NPE', '1 2 7 NPE', 'null 1 5 NPE', '1 1 6 NPE'], 0, 'putIfAbsent returns the previous value, merge the new one; null is forbidden.'],
  ['o', `java.util.concurrent.CompletableFuture<String> f = java.util.concurrent.CompletableFuture
    .supplyAsync(() -> { if (true) throw new IllegalStateException("x"); return "a"; })
    .thenApply(s -> s + "b")
    .exceptionally(e -> e.getClass().getSimpleName())
    .thenApply(s -> s + "!");
System.out.println(f.join());`, ['ab!', 'IllegalStateException!', 'x!', 'CompletionException!'], 3, 'After a further stage the exception arrives wrapped; exceptionally turns it into a normal value.'],
  ['t', 'Explain `HashMap` internally, including the changes in Java 8.', 'A HashMap is an array of buckets, 16 by default. For a key the hashCode is mixed with its upper half, and the index is (n − 1) & hash. In the bucket the nodes are compared first by hash, then with equals. Without collisions put and get are O(1). At 75 % load the table is doubled, and each entry stays or moves by the old capacity.\nBefore Java 8 collisions formed only a linked list, inserted at the head; many equal hash codes made access O(n), and concurrent resizing could create an endless loop. Since Java 8 nodes are appended at the end, and from 8 nodes with at least 64 buckets the bucket becomes a red-black tree: O(log n).'],
  ['t', 'How does `ConcurrentHashMap` achieve safety without locking everything?', 'Reading needs no lock: values and next pointers are volatile. Writing into an empty bucket uses compare-and-set. If there is already a node, only this first node is locked with synchronized, so threads in different buckets do not disturb each other. Several threads help together when resizing. The size is kept in several counter cells, similar to LongAdder.\nUp to Java 7 there were 16 segments with a lock each. Null is forbidden, since get could not distinguish “missing” from “stored as null”. Important for the caller: compound operations need merge, compute, computeIfAbsent or putIfAbsent, because get followed by put is a race in spite of the thread-safe map.'],
  ['t', 'What is the difference between an object-level and a class-level lock?', 'synchronized always takes the monitor of a particular object. For a synchronized instance method or synchronized(this) it is the current instance: two threads block each other only if they use the same object. For a static synchronized method or synchronized(X.class) it is the Class object, of which there is one per class loader: it blocks across all instances.\nThe two are independent monitors. So a thread in a static synchronized method does not prevent another from running a synchronized instance method. If both access the same static field, that is a race. The rule: protect a piece of state always with the same lock, best a private final object (static for static state).'],
  ['t', 'Compare `sleep`, `wait`, `yield` and `join`.', 'Thread.sleep pauses the current thread for a time and keeps all locks. Object.wait may only be called within synchronized on this object; it releases the monitor and waits for notify, notifyAll or the timeout, and must then get the monitor back before it continues. Thread.join waits for the end of another thread. Thread.yield is only a hint to the scheduler without a guarantee.\nsleep, wait and join throw an InterruptedException when interrupted. wait always belongs in a while loop over the condition because of spurious wake-ups. In new code I hardly ever use wait and notify directly but rather a BlockingQueue, CountDownLatch or Condition, since these already contain the correct protocol.'],
  ['t', 'How do you choose the parameters of a thread pool?', 'First the kind of work. For pure calculation about as many threads as cores, since more only cost context switches. For work with waiting time the rule of thumb is cores × (1 + waiting time / computing time), limited by what the other side can take, for example the size of the connection pool. For very many blocking tasks virtual threads replace the pool.\nThen the queue: bounded, so that overload becomes visible instead of filling the memory. Then the rejection policy: CallerRunsPolicy slows the producer down, AbortPolicy fails quickly. I give the threads names, shut down properly, and watch the queue length and the active threads as metrics. The final values come from a load test, not from a formula.'],
  ['t', 'What is a deadlock, how do you find it and how do you prevent it?', 'Two or more threads wait in a circle for locks that the others hold. Four conditions must hold at once: mutual exclusion, holding while waiting, no taking away, and circular waiting. Example: transfer(a, b) and transfer(b, a) at the same time, each locking its first account first.\nFinding: the application hangs without CPU load; a thread dump with jcmd Thread.print or jstack reports “Found one Java-level deadlock” with the threads and locks. Preventing: always take locks in the same global order, for example by id; tryLock with a timeout; hold only one lock at a time; call no foreign code while holding a lock. In databases the engine detects it and aborts one transaction, which must then be repeated.'],
  ['t', 'Is `volatile` enough for a counter? Explain with the memory model.', 'No. volatile guarantees that a write is visible to every thread that reads the variable afterwards, and that the accesses are not reordered: a volatile write happens-before each later read of it. But count++ consists of reading, adding and writing. Two threads can both read 5 and both write 6, and one increment is lost, although each access on its own was perfectly visible.\nThe solutions: AtomicInteger.incrementAndGet, which uses compare-and-set in a loop; LongAdder under heavy contention; or synchronized if several variables must change together. volatile fits when one thread writes and others only read, for example a stop flag or a reference to a finished immutable configuration object.'],
  ['t', '`Runnable`, `Callable`, `Future`, `CompletableFuture`: how are they related?', 'Runnable is a task without a result and without checked exceptions. Callable returns a value and may throw. An ExecutorService accepts both; submit returns a Future, a handle with get, cancel and isDone. get blocks, and an exception in the task arrives as an ExecutionException with the original as its cause.\nCompletableFuture extends the idea: it can be completed by hand, chained with thenApply and thenCompose, combined with thenCombine or allOf, and treats errors with exceptionally or handle, all without blocking. Without an executor of your own the tasks run in the common pool, which is unsuitable for blocking calls. For simple parallel calls in Java 21 and later, virtual threads with ordinary blocking code are often easier to read.'],
  ['t', 'Which collection do you use for a cache that is shared by many threads? Explain the steps to the final answer.', 'A HashMap is ruled out, as it is not thread-safe. ConcurrentHashMap with computeIfAbsent is a good start: the value is loaded once per key, and other threads wait only for this key. But it never forgets anything, so memory grows without limit. A LinkedHashMap in access order has a limit, but it is not thread-safe, and even get changes its order, so every read would need the lock.\nThat is why I use Caffeine in practice: maximum size, expiry time, one loading per key, statistics. If several instances of the application are to share the cache, Redis is added, with a TTL and thought given to invalidation. I would mention the stampede as well: many threads load the same expired key at once.'],
  ['t', 'What are fail-fast iterators, and what do concurrent collections do instead?', 'ArrayList and HashMap count structural changes in modCount. The iterator remembers the value at the start and compares it in next; if it differs, it throws a ConcurrentModificationException. This also happens with one thread when the list is changed inside a for-each loop. It is a help in finding errors and not a guarantee: removing the last but one element, for instance, goes unnoticed.\nCopyOnWriteArrayList iterates over a snapshot of the array, so it shows no later changes. ConcurrentHashMap is weakly consistent: no exception, every element that existed at the start and was not removed appears exactly once, later changes may or may not appear. “Fail-safe” is a common word in interviews, but not in the documentation. Remove correctly with removeIf or Iterator.remove.'],
  ['c', 'LRU cache by hand', 'Write `class Lru<K, V>` with `Lru(int max)`, `V get(K k)` (null if missing) and `void put(K k, V v)`: when full, the least recently used entry goes; `get` and `put` both count as use. O(1) each, with a `HashMap` and a doubly linked list of your own, without `LinkedHashMap`. Also `java.util.List<K> keys()`: from oldest to newest.', `class Lru<K, V> {
    private final java.util.Map<K, V> map = new java.util.HashMap<>();
    Lru(int max) { }
    V get(K k) { return map.get(k); }
    void put(K k, V v) { map.put(k, v); }
    java.util.List<K> keys() { return new java.util.ArrayList<>(map.keySet()); }
}`, `Lru<String, Integer> c = new Lru<>(2);
c.put("a", 1);
c.put("b", 2);
checkEq(1, c.get("a"), "get a");
c.put("c", 3);
checkEq(null, c.get("b"), "b was the oldest");
checkEq(List.of("a", "c"), c.keys(), "order");
c.put("a", 9);
checkEq(List.of("c", "a"), c.keys(), "put counts as use");
c.put("d", 4);
checkEq(null, c.get("c"), "c is out");
checkEq(9, c.get("a"), "new value");
Lru<Integer, Integer> one = new Lru<>(1);
for (int i = 0; i < 1000; i++) one.put(i, i);
checkEq(List.of(999), one.keys(), "size 1");
checkEq(null, one.get(5), "missing");
checkEq(List.of(999), one.keys(), "a miss changes nothing");`, `class Lru<K, V> {
    private class Node { K key; V val; Node prev, next; }
    private final java.util.Map<K, Node> map = new java.util.HashMap<>();
    private final Node head = new Node(), tail = new Node();     // sentinels: oldest after head, newest before tail
    private final int max;
    Lru(int max) { this.max = max; head.next = tail; tail.prev = head; }

    private void unlink(Node n) { n.prev.next = n.next; n.next.prev = n.prev; }
    private void append(Node n) { n.prev = tail.prev; n.next = tail; tail.prev.next = n; tail.prev = n; }

    V get(K k) {
        Node n = map.get(k);
        if (n == null) return null;
        unlink(n);
        append(n);
        return n.val;
    }
    void put(K k, V v) {
        Node n = map.get(k);
        if (n != null) unlink(n);
        else {
            if (map.size() == max) { Node old = head.next; unlink(old); map.remove(old.key); }
            n = new Node();
            n.key = k;
            map.put(k, n);
        }
        n.val = v;
        append(n);
    }
    java.util.List<K> keys() {
        java.util.List<K> l = new java.util.ArrayList<>();
        for (Node n = head.next; n != tail; n = n.next) l.add(n.key);
        return l;
    }
}`],
  ['c', 'Bounded blocking queue', 'Write `class Buffer<T>` with `Buffer(int capacity)`, `void put(T t) throws InterruptedException` (waits when full) and `T take() throws InterruptedException` (waits when empty), using `synchronized`, `wait` and `notifyAll`, without `java.util.concurrent`.', `class Buffer<T> {
    private final java.util.ArrayDeque<T> q = new java.util.ArrayDeque<>();
    Buffer(int capacity) { }
    void put(T t) throws InterruptedException { q.add(t); }
    T take() throws InterruptedException { return q.poll(); }
}`, `Buffer<Integer> b = new Buffer<>(2);
b.put(1);
b.put(2);
Thread p = new Thread(() -> { try { b.put(3); } catch (InterruptedException e) { } });
p.start();
long end = System.nanoTime() + 5_000_000_000L;
while (p.getState() != Thread.State.WAITING && p.getState() != Thread.State.TERMINATED && System.nanoTime() < end) Thread.sleep(1);
checkEq(Thread.State.WAITING, p.getState(), "put waits when full");
checkEq(1, b.take(), "first in, first out");
p.join(5000);
checkEq(Thread.State.TERMINATED, p.getState(), "put continues");
checkEq(2, b.take(), "2");
checkEq(3, b.take(), "3");
java.util.concurrent.atomic.AtomicLong sum = new java.util.concurrent.atomic.AtomicLong();
List<Thread> ts = new ArrayList<>();
for (int i = 0; i < 3; i++) {
    ts.add(new Thread(() -> { try { for (int k = 1; k <= 1000; k++) b.put(k); } catch (InterruptedException e) { } }));
    ts.add(new Thread(() -> { try { for (int k = 1; k <= 1000; k++) sum.addAndGet(b.take()); } catch (InterruptedException e) { } }));
}
for (Thread t : ts) { t.setDaemon(true); t.start(); }
for (Thread t : ts) t.join(10_000);
checkEq(1_501_500L, sum.get(), "3 producers, 3 consumers");`, `class Buffer<T> {
    private final java.util.ArrayDeque<T> q = new java.util.ArrayDeque<>();
    private final int capacity;
    Buffer(int capacity) { this.capacity = capacity; }
    synchronized void put(T t) throws InterruptedException {
        while (q.size() == capacity) wait();
        q.add(t);
        notifyAll();
    }
    synchronized T take() throws InterruptedException {
        while (q.isEmpty()) wait();
        T t = q.poll();
        notifyAll();
        return t;
    }
}`, { local: 'real threads and monitors' }],
  ['c', 'Transfer without deadlock', 'Write `class Account` with `Account(int id, long balance)`, `long balance()` and `static boolean transfer(Account from, Account to, long amount)`: returns false if the balance is not sufficient. Transfers in both directions at the same time must neither lose money nor deadlock. A transfer to the same account changes nothing and returns true.', `class Account {
    final int id; long balance;
    Account(int id, long balance) { this.id = id; this.balance = balance; }
    long balance() { return balance; }
    static boolean transfer(Account from, Account to, long amount) {
        from.balance -= amount;
        to.balance += amount;
        return true;
    }
}`, `Account a = new Account(1, 100), b = new Account(2, 50);
check(Account.transfer(a, b, 30), "covered");
checkEq(70L, a.balance(), "a");
checkEq(80L, b.balance(), "b");
check(!Account.transfer(a, b, 71), "not covered");
checkEq(150L, a.balance() + b.balance(), "nothing changed");
check(Account.transfer(a, a, 10) && a.balance() == 70, "same account");
Account x = new Account(1, 1_000_000), y = new Account(2, 1_000_000);
List<Thread> ts = new ArrayList<>();
for (int i = 0; i < 4; i++) {
    boolean dir = i % 2 == 0;
    ts.add(new Thread(() -> { for (int k = 0; k < 50_000; k++) Account.transfer(dir ? x : y, dir ? y : x, 1); }));
}
for (Thread t : ts) { t.setDaemon(true); t.start(); }
for (Thread t : ts) t.join(10_000);
check(ts.stream().noneMatch(Thread::isAlive), "no deadlock");
checkEq(1_000_000L, x.balance(), "x");
checkEq(1_000_000L, y.balance(), "y");`, `class Account {
    final int id;
    private long balance;
    Account(int id, long balance) { this.id = id; this.balance = balance; }
    synchronized long balance() { return balance; }
    static boolean transfer(Account from, Account to, long amount) {
        if (from == to) return true;
        Account first = from.id < to.id ? from : to, second = first == from ? to : from;   // always the same order
        synchronized (first) {
            synchronized (second) {
                if (from.balance < amount) return false;
                from.balance -= amount;
                to.balance += amount;
                return true;
            }
        }
    }
}`, { local: 'real threads and locks' }],
],
'interview-jvm': [
  ['m', 'Which memory area exists once **per thread**?', ['The heap', 'The stack', 'The metaspace', 'The code cache'], 1, 'The others are shared by all threads.'],
  ['m', 'What replaced PermGen in Java 8?', ['The old generation', 'The code cache', 'Metaspace in native memory', 'Eden'], 2, 'It holds class metadata and has no upper limit by default.'],
  ['m', 'Where are the values of static fields stored in current JVMs?', ['In the `Class` object on the heap', 'On the stack', 'In metaspace', 'In the code cache'], 0, 'Metaspace contains only the description of the class.'],
  ['m', 'When may an object be collected?', ['When its variable is set to null', 'When no other object references it', 'When `finalize` has run', 'When it is not reachable from any GC root'], 3, 'An object may be referenced by other garbage and still be garbage.'],
  ['m', 'Which of these is a GC root?', ['Every object in the old generation', 'A local variable of a running method', 'Every string', 'An object with `finalize`'], 1, 'Static fields, JNI references and held monitors are roots as well.'],
  ['m', 'What does the cost of a copying young collection mainly depend on?', ['The size of Eden', 'The number of dead objects', 'The number of surviving objects', 'The number of classes'], 2, 'Dead objects are not touched at all.'],
  ['m', 'Which collector is the default since Java 9?', ['G1', 'ZGC', 'Parallel', 'CMS'], 0, 'CMS was removed in Java 14.'],
  ['m', 'Which collector suits a nightly batch job that only cares about total time?', ['ZGC', 'Shenandoah', 'Epsilon', 'Parallel'], 3, 'It has the highest throughput; long pauses do not matter there.'],
  ['m', 'What is the main price of ZGC?', ['Long pauses', 'More CPU and memory', 'Only small heaps', 'No finalisation'], 1, 'It works concurrently with the application, and that costs resources.'],
  ['m', 'What does `-XX:MaxGCPauseMillis=50` mean for G1?', ['No pause is longer than 50 ms', 'A collection every 50 ms', 'A goal that G1 tries to meet', 'The timeout for `System.gc()`'], 2, 'A goal that is too ambitious costs throughput.'],
  ['m', 'Which pattern typically causes a leak in application servers with thread pools?', ['`ThreadLocal` without `remove()`', 'Local variables', '`final` fields', 'Short methods'], 0, 'The thread lives on and with it the value.'],
  ['m', 'How do you recognise a heap leak in a graph?', ['The heap rises and falls', 'The CPU is at 100 %', 'There are many young collections', 'The level **after** collections rises steadily'], 3, 'A sawtooth by itself is normal.'],
  ['m', 'Which phase of class loading executes static blocks?', ['Loading', 'Initialisation', 'Verification', 'Preparation'], 1, 'Preparation only sets default values.'],
  ['m', 'A `NoSuchMethodError` appears in production. What is the most likely cause?', ['A typing mistake', 'Too little heap', 'Another library version at run time than at compile time', 'A missing import'], 2, 'The compiler would have found a typing mistake.'],
  ['m', 'What makes two classes with the same name different?', ['Different class loaders', 'Different packages only', 'The compile date', 'Nothing'], 0, 'The identity of a class is its name plus its defining loader.'],
  ['m', 'Why is inlining the most important JIT optimisation?', ['It saves memory', 'It avoids class loading', 'It removes comments', 'It enables further optimisations across method boundaries'], 3, 'Only then does the compiler see the whole picture, for example for escape analysis.'],
  ['m', 'What is deoptimisation?', ['The JIT is switched off', 'Compiled code is discarded because an assumption no longer holds', 'The heap shrinks', 'An error in C2'], 1, 'For example a second implementation of an interface has been loaded.'],
  ['m', 'The container was ended with exit code 137. What do you check first?', ['The stack trace', 'The deadlock report', 'The memory limit compared with heap plus the rest', 'The JAR'], 2, 'The kernel kills without a Java exception.'],
  ['m', 'Which maximum heap does the JVM take without any setting?', ['A quarter of the available memory', 'All of it', 'Half', '512 MB'], 0, 'In a container MaxRAMPercentage is worth setting.'],
  ['m', 'Why take three thread dumps ten seconds apart?', ['Because one can be damaged', 'For three threads', 'The first contains no names', 'To see what stays the same, not a random moment'], 3, 'A thread at the same place in all three is really stuck or busy there.'],
  ['o', `public class Main {
    static class A { static { System.out.print("A "); } static final int C = 1; static int v = 2; }
    public static void main(String[] args) {
        System.out.print(A.C + " ");
        A[] arr = new A[2];
        System.out.print("array ");
        System.out.println(A.v);
    }
}`, ['A 1 array 2', '1 array A 2', '1 A array 2', '1 array 2'], 1, 'The constant is copied by the compiler, and an array does not initialise the element class.'],
  ['o', `public class Main {
    static class P { static { System.out.print("P "); } static int x = 1; }
    static class C extends P { static { System.out.print("C "); } }
    public static void main(String[] args) {
        System.out.print(C.x + " ");
        new C();
        new C();
    }
}`, ['P C 1 ', 'P 1 C C ', 'P 1 C ', '1 P C '], 2, 'x belongs to P, so only P is initialised at first; C follows once at the first new.'],
  ['o', `public class Main {
    static class B { static int v = 1 / Integer.parseInt("0"); }
    public static void main(String[] args) {
        for (int i = 0; i < 2; i++)
            try { System.out.print(B.v); }
            catch (Throwable t) { System.out.print(t.getClass().getSimpleName() + " "); }
    }
}`, ['ExceptionInInitializerError NoClassDefFoundError ', 'ArithmeticException ArithmeticException ', 'ExceptionInInitializerError ExceptionInInitializerError ', 'NoClassDefFoundError NoClassDefFoundError '], 0, 'After the first failure the class is marked as unusable.'],
  ['o', `System.out.println(String.class.getClassLoader());
System.out.println(new int[0].getClass().getName() + " " + String[].class.getName());`, ['bootstrap\nint[] String[]', 'null\nint[] java.lang.String[]', 'app\n[I [Ljava.lang.String;', 'null\n[I [Ljava.lang.String;'], 3, 'The bootstrap loader is represented as null; arrays have internal names.'],
  ['o', `public class Main {
    static int x = init("x");
    int y = init("y");
    static { init("static"); }
    { init("block"); }
    Main() { init("constructor"); }
    static int init(String s) { System.out.print(s + " "); return 1; }
    public static void main(String[] args) { init("main"); new Main(); }
}`, ['main x static y block constructor ', 'x static main y block constructor ', 'x static main constructor y block ', 'x y static block main constructor '], 1, 'Static in text order before main, then fields and blocks in text order, then the constructor.'],
  ['o', `java.lang.ref.WeakReference<String> w = new java.lang.ref.WeakReference<>("literal");
System.gc();
System.out.println(w.get());`, ['null', 'An exception', 'literal', 'It varies'], 2, 'The literal is held strongly by the class that uses it.'],
  ['o', `public class Main {
    static class Single {
        static final Single INSTANCE = new Single();
        static int count = 5;
        int seen;
        Single() { count++; seen = count; }
    }
    public static void main(String[] args) {
        System.out.println(Single.INSTANCE.seen + " " + Single.count);
    }
}`, ['1 5', '6 6', '5 5', '1 6'], 0, 'The constructor runs before count is set to 5; afterwards the assignment overwrites the 1.'],
  ['o', `Object a = new Object[]{1};
Object b = new int[]{1};
System.out.println((a instanceof Object[]) + " " + (b instanceof Object[]) + " " + (b instanceof int[]));`, ['true true true', 'true true false', 'false false true', 'true false true'], 3, 'An int[] is an object, but not an Object[].'],
  ['o', `public class Main {
    static int depth;
    static void f() { depth++; f(); }
    public static void main(String[] args) {
        try { f(); }
        catch (Exception e) { System.out.println("exception"); }
        catch (Error e) { System.out.println(e.getClass().getSimpleName() + " " + (depth > 500)); }
    }
}`, ['exception', 'StackOverflowError true', 'OutOfMemoryError true', 'StackOverflowError false'], 1, 'It is an Error, so catch (Exception) does not match.'],
  ['o', `Class<?> c1 = new ArrayList<String>().getClass();
Class<?> c2 = new ArrayList<Integer>().getClass();
System.out.println((c1 == c2) + " " + (int.class == Integer.class));`, ['false false', 'true true', 'true false', 'false true'], 2, 'Generic types are erased; the primitive type has its own Class object.'],
  ['o', `public class Main {
    static class Node { Node next; }
    public static void main(String[] args) {
        Node a = new Node(), b = new Node(), c = new Node();
        a.next = b; b.next = c; c.next = a;
        java.util.Set<Node> seen = java.util.Collections.newSetFromMap(new java.util.IdentityHashMap<>());
        a = null; c = null;
        for (Node n = b; seen.add(n); n = n.next) { }
        System.out.println(seen.size() + " objects still reachable");
    }
}`, ['3 objects still reachable', '1 objects still reachable', '0 objects still reachable', '2 objects still reachable'], 0, 'One root is enough to keep the whole cycle alive.'],
  ['o', `Runtime rt = Runtime.getRuntime();
System.out.println((rt.totalMemory() <= rt.maxMemory()) + " " + (rt.freeMemory() <= rt.totalMemory()) + " " + (rt.availableProcessors() >= 1));`, ['false true true', 'true false true', 'false false true', 'true true true'], 3, 'total is the heap reserved now, max the limit, free the unused part of total.'],
  ['t', 'Describe the memory areas of the JVM. What is shared and what belongs to a thread?', 'Shared are the heap with all objects and arrays, divided by most collectors into young and old; metaspace with class metadata in native memory; and the code cache with compiled machine code. Each thread has its own stack with one frame per method call, containing local variables and the operand stack, plus a program counter and a native stack.\nThe consequence for operation: the memory of the process is heap + metaspace + code cache + number of threads × stack + direct buffers + structures of the collector. So a container needs clearly more than -Xmx. Errors can be assigned as well: StackOverflowError belongs to one stack, OutOfMemoryError with “Java heap space” or “Metaspace” to the area named.'],
  ['t', 'Explain generational garbage collection to a junior colleague.', 'The collector starts from roots, such as local variables and static fields, and follows all references. What it reaches lives, everything else is garbage. If it had to go through the whole heap each time that would be expensive. Observation shows, however, that most objects die very young, for example temporary strings of a request.\nThat is why new objects are created in Eden. When it is full, only the young part is collected: the few survivors are copied and Eden is empty again, no matter how much garbage was in it. Whoever survives several rounds moves to the old generation, which is collected less often and with more effort. For the developer it follows: short-lived objects are cheap, medium-lived ones are expensive.'],
  ['t', 'How do you choose between Parallel, G1 and ZGC?', 'By the goal. If total time counts, as in batch jobs, Parallel: highest throughput, pauses may last a second. For normal services G1, the default: it divides the heap into regions, collects those with the most garbage first, and tries to meet a pause goal of 200 ms by default. For strict latency targets or very large heaps ZGC: pauses below a millisecond, because it moves objects concurrently, paid for with more CPU and memory reserve.\nI start with the default, measure with a GC log under realistic load, and change only with evidence. Often a larger heap or fewer allocations in a hot spot helps more than another collector. In small containers with one CPU, Serial may even be the best choice.'],
  ['t', 'Your service becomes slower over days and then crashes with an `OutOfMemoryError`. How do you proceed?', 'First I secure the data: heap dump on OutOfMemoryError switched on, GC log. Then I look at the heap after collections over time. If this lower edge rises steadily, it is a leak. Two class histograms an hour apart show which class is growing. Often these are byte[], String and HashMap$Node, so the histogram alone is not enough.\nIn the dump I open the dominator tree in Eclipse MAT: which object holds the most memory? “Path to GC roots” shows why it lives: a static map without a limit, a listener that is never removed, a ThreadLocal in a pool. I fix the cause, prove it with a load test, and set an alarm. Raising -Xmx only buys time.'],
  ['t', 'A Java process uses 100 % CPU. What are your steps?', 'I check first whether it is application or GC threads: top -H shows the threads, and the number in hexadecimal matches the nid in the thread dump. If they are GC threads, the heap is nearly full, and I continue as with a memory problem.\nIf they are application threads, I take three dumps ten seconds apart. If the same method is on top, that is where the time goes: endless loop, regex with catastrophic backtracking, quadratic algorithm on data that has grown. A JFR recording of one minute shows the same more precisely as a flame graph, with little overhead. Then I look at what changed: deployment, amount of data, a particular request. Fix, test with the same data, and a limit such as a timeout as protection.'],
  ['t', 'Explain the class-loader hierarchy and parent delegation. Who deviates from it?', 'There is the bootstrap loader for java.base, the platform loader for further JDK modules, and the application loader for the class path. If a class is to be loaded, the loader first asks its parent, and only if that finds nothing does it search itself. So core classes cannot be replaced, and each class is loaded only once along the chain.\nServlet containers deviate: every web application has its own loader that searches its own libraries first, so that two applications can use different versions. Plugin systems work the same way. The consequence: the same class from two loaders is two different classes, which leads to the puzzling message “X cannot be cast to X”. And a forgotten thread holds the loader after redeployment: a class-loader leak.'],
  ['t', 'How does the JIT compiler work, and what does this mean for measuring performance?', 'At first the JVM interprets bytecode and counts calls and loop passes. Hot methods are compiled quickly by C1, with additional counters, and after a few thousand calls by C2 with strong optimisation: inlining, escape analysis, loop optimisation. It bases these on observed behaviour, for example that only one implementation of an interface occurs. If an assumption breaks, the code is discarded and compiled again.\nSo a simple measurement with currentTimeMillis around a loop is misleading: it mixes interpreter, warm-up and compiled code, and the JIT may even remove a calculation without a used result. JMH solves this with warm-up, several JVM forks and Blackhole. For whole services I measure with a load test after a warm-up phase.'],
  ['t', 'Which JVM settings do you use for a Spring Boot service in Kubernetes, and why?', 'Memory: a fixed container limit and -XX:MaxRAMPercentage of about 70, so that heap and container size stay in step; by default only a quarter would be used. The remainder is for metaspace, threads, code cache and direct buffers. Diagnosis: HeapDumpOnOutOfMemoryError with a path on a volume, ExitOnOutOfMemoryError so that Kubernetes restarts the pod cleanly, and a GC log.\nCPU: not too tight a limit, since the JIT and the GC need it, especially at the start; availableProcessors follows the limit. The collector stays at G1 until measurements say otherwise. In addition a readiness probe that waits for the start, and possibly an AOT cache for a faster one. I would not adopt long lists of flags from blogs; many are obsolete.'],
  ['t', 'What is the difference between `ClassNotFoundException`, `NoClassDefFoundError` and `NoSuchMethodError`?', 'ClassNotFoundException is a checked exception: somebody loads a class by name, for example Class.forName or a framework with a class name from the configuration, and it is not on the class path. NoClassDefFoundError is an error: the class was there at compile time but is missing at run time, or its static initialisation failed earlier; then the first error was an ExceptionInInitializerError, and that is the one to look for in the log.\nNoSuchMethodError means that the class is there, but in another version, without the expected method. It almost always indicates a dependency conflict. I look at mvn dependency:tree to see which version won, and fix it in dependencyManagement. To see where a class comes from there is -Xlog:class+load.'],
  ['t', 'Is it true that object creation is expensive in Java? Discuss.', 'Not in general. Each thread has a private area in Eden, the TLAB. Allocating means moving a pointer and writing the header, about ten machine instructions. If the object dies before the next collection, it costs nothing to clean up. With escape analysis the JIT can even avoid the allocation if the object does not leave the method.\nIt becomes expensive when very many objects are created per second, as collections come more often, when they live for a medium time and get copied, or when creation itself is costly: connections, threads, large arrays, Pattern.compile. So object pools make sense for connections but not for small data objects, where they even do harm because they lengthen lifetimes. I would measure first with JFR, which shows the allocation hot spots.'],
  ['c', 'Mark and sweep', 'Write `class Gc` with `static java.util.Set<String> garbage(java.util.Map<String, java.util.List<String>> refs, java.util.List<String> roots)`: all objects (every key and every referenced name) that cannot be reached from the roots. Long chains (100 000 objects) must work, so do not use recursion.', `class Gc {
    static java.util.Set<String> garbage(java.util.Map<String, java.util.List<String>> refs, java.util.List<String> roots) {
        java.util.Set<String> dead = new java.util.HashSet<>(refs.keySet());
        for (java.util.List<String> l : refs.values()) dead.removeAll(l);
        dead.removeAll(roots);
        return dead;
    }
}`, `Map<String, List<String>> r = new HashMap<>();
r.put("a", List.of("b"));
r.put("b", List.of("a", "c"));
r.put("x", List.of("y"));
r.put("y", List.of("x", "z"));
checkEq(Set.of("x", "y", "z"), Gc.garbage(r, List.of("a")), "a cycle without a root");
checkEq(Set.of(), Gc.garbage(r, List.of("a", "x")), "two roots");
checkEq(Set.of("a", "b", "c", "x", "y", "z"), Gc.garbage(r, List.of()), "no root");
checkEq(Set.of(), Gc.garbage(Map.of(), List.of("lonely")), "empty heap");
Map<String, List<String>> chain = new HashMap<>();
for (int i = 0; i < 100_000; i++) chain.put("n" + i, List.of("n" + (i + 1)));
checkEq(Set.of("n0"), Gc.garbage(chain, List.of("n1")), "long chain");`, `class Gc {
    static java.util.Set<String> garbage(java.util.Map<String, java.util.List<String>> refs, java.util.List<String> roots) {
        java.util.Set<String> alive = new java.util.HashSet<>();
        java.util.Deque<String> todo = new java.util.ArrayDeque<>(roots);
        while (!todo.isEmpty()) {
            String o = todo.pop();
            if (alive.add(o)) todo.addAll(refs.getOrDefault(o, java.util.List.of()));
        }
        java.util.Set<String> dead = new java.util.HashSet<>(refs.keySet());
        refs.values().forEach(dead::addAll);
        dead.removeAll(alive);
        return dead;
    }
}`],
  ['c', 'Read a GC log', 'Write `class GcLog` with `static double longest(java.util.List<String> lines)` (longest pause in ms, 0 without pauses) and `static boolean leak(java.util.List<String> lines)`: true if there are at least three `Pause Full` lines and the heap **after** each is larger than after the previous one. Line format: `[12.345s][info][gc] GC(87) Pause Full (G1 Compaction Pause) 3980M->3702M(4096M) 1843.221ms`; other lines are ignored.', `class GcLog {
    static double longest(java.util.List<String> lines) { return lines.size(); }
    static boolean leak(java.util.List<String> lines) { return false; }
}`, `String y = "[1.000s][info][gc] GC(1) Pause Young (Normal) (G1 Evacuation Pause) 200M->50M(4096M) 12.500ms";
String c = "[1.500s][info][gc] GC(2) Concurrent Mark Cycle 90.000ms";
java.util.function.IntFunction<String> full = after -> "[9.000s][info][gc] GC(9) Pause Full (G1 Compaction Pause) 3980M->" + after + "M(4096M) 1843.221ms";
checkEq(12.5, GcLog.longest(List.of(y, c)), "young only, concurrent work is no pause");
checkEq(1843.221, GcLog.longest(List.of(y, full.apply(100), c)), "with full");
checkEq(0.0, GcLog.longest(List.of(c, "hello")), "none");
check(GcLog.leak(List.of(full.apply(100), y, full.apply(200), full.apply(900))), "rising (as numbers, not text)");
check(!GcLog.leak(List.of(full.apply(100), full.apply(200), full.apply(150))), "falls again");
check(!GcLog.leak(List.of(full.apply(100), full.apply(200))), "too few");
check(GcLog.leak(List.of(full.apply(90), full.apply(200), full.apply(1000))), "90 < 200 < 1000");`, `import java.util.*;
import java.util.regex.*;

class GcLog {
    private static final Pattern P = Pattern.compile("Pause (\\\\w+).* (\\\\d+)M->(\\\\d+)M\\\\(\\\\d+M\\\\) ([\\\\d.]+)ms");

    static double longest(List<String> lines) {
        double max = 0;
        for (String l : lines) {
            Matcher m = P.matcher(l);
            if (m.find()) max = Math.max(max, Double.parseDouble(m.group(4)));
        }
        return max;
    }
    static boolean leak(List<String> lines) {
        int count = 0, last = -1;
        for (String l : lines) {
            Matcher m = P.matcher(l);
            if (!m.find() || !m.group(1).equals("Full")) continue;
            int after = Integer.parseInt(m.group(3));
            if (after <= last) return false;
            last = after;
            count++;
        }
        return count >= 3;
    }
}`],
  ['c', 'Who is busy?', 'Three thread dumps are given as maps from the thread name to its top frame. Write `class Dumps` with `static java.util.List<String> stuck(java.util.List<java.util.Map<String, String>> dumps)`: the names (sorted) of the threads that occur in **all** dumps with the same frame, except those whose frame contains `park` or `wait` (idle ones). Fewer than two dumps: empty list.', `class Dumps {
    static java.util.List<String> stuck(java.util.List<java.util.Map<String, String>> dumps) {
        return new java.util.ArrayList<>(dumps.get(0).keySet());
    }
}`, `Map<String, String> d1 = Map.of("http-1", "Regex.match", "http-2", "Order.load", "pool-1", "Unsafe.park", "http-3", "Json.write"),
    d2 = Map.of("http-1", "Regex.match", "http-2", "Order.save", "pool-1", "Unsafe.park", "http-3", "Json.write"),
    d3 = Map.of("http-1", "Regex.match", "http-2", "Order.load", "pool-1", "Unsafe.park");
checkEq(List.of("http-1"), Dumps.stuck(List.of(d1, d2, d3)), "three dumps");
checkEq(List.of("http-1", "http-3"), Dumps.stuck(List.of(d1, d2)), "two dumps, sorted");
checkEq(List.of(), Dumps.stuck(List.of(d1)), "one dump proves nothing");
checkEq(List.of(), Dumps.stuck(List.of()), "none");
checkEq(List.of(), Dumps.stuck(List.of(Map.of("a", "Object.wait0"), Map.of("a", "Object.wait0"))), "waiting");`, `class Dumps {
    static java.util.List<String> stuck(java.util.List<java.util.Map<String, String>> dumps) {
        if (dumps.size() < 2) return java.util.List.of();
        return dumps.get(0).entrySet().stream()
            .filter(e -> !e.getValue().contains("park") && !e.getValue().contains("wait"))
            .filter(e -> dumps.stream().allMatch(d -> e.getValue().equals(d.get(e.getKey()))))
            .map(java.util.Map.Entry::getKey).sorted().toList();
    }
}`],
],
'interview-spring': [
  ['m', 'Which injection style is recommended, and why?', ['Field, because it is the shortest', 'Constructor: final fields, complete objects, testable without Spring', 'Setter, because it is optional', 'Lookup from the context'], 1, 'With field injection, tests need reflection and missing dependencies go unnoticed.'],
  ['m', 'What does `@Repository` add to `@Component`?', ['A transaction', 'Caching', 'Translation of persistence exceptions', 'Nothing at all'], 2, 'SQL and JPA exceptions become DataAccessExceptions.'],
  ['m', 'Two beans implement the same interface and one is to be injected. What helps?', ['`@Qualifier` or `@Primary`', '`@Lazy`', '`@Scope("prototype")`', '`@Order`'], 0, '@Order only sorts lists of beans.'],
  ['m', 'What does “singleton” mean in Spring?', ['One object per JVM', 'One object per thread', 'One object per request', 'One object per container and bean name'], 3, 'Two contexts in one JVM have two instances.'],
  ['m', 'A prototype bean is injected into a singleton. How many instances does the singleton use?', ['A new one per call', 'One, always the same', 'One per thread', 'None'], 1, 'Injection happens once. ObjectProvider.getObject() supplies new ones.'],
  ['m', 'Which three annotations are contained in `@SpringBootApplication`?', ['`@Bean`, `@Service`, `@Configuration`', '`@EnableWebMvc`, `@ComponentScan`, `@Profile`', '`@SpringBootConfiguration`, `@EnableAutoConfiguration`, `@ComponentScan`', '`@Component`, `@Autowired`, `@Value`'], 2, 'Scanning starts in the package of this class.'],
  ['m', 'How does Boot decide whether to create a `DataSource`?', ['By conditions such as class present and no bean of your own', 'It always does', 'By a line in `pom.xml`', 'By the profile'], 0, '@ConditionalOnClass and @ConditionalOnMissingBean.'],
  ['m', 'Which source has the highest priority?', ['`application.properties` in the JAR', '`application-prod.yml`', 'An environment variable', 'A command-line argument'], 3, 'The more specific to this start, the stronger.'],
  ['m', 'Which status code fits when the email address is already taken?', ['404', '409', '401', '503'], 1, 'Conflict with the current state of the resource.'],
  ['m', 'A logged-in user wants to open a page only for admins. Which status?', ['401', '404 always', '403', '400'], 2, '401 means that the user is not (correctly) authenticated.'],
  ['m', 'What is the default fetch type of `@ManyToOne`?', ['EAGER', 'LAZY', 'It depends on the database', 'None'], 0, 'ToOne is eager by default, ToMany lazy. Set ToOne to LAZY explicitly.'],
  ['m', 'What is the N+1 problem?', ['One row too many', 'An index error', 'N+1 connections', 'One query for the list and one more for each element'], 3, 'JOIN FETCH, entity graph or batch fetching solve it.'],
  ['m', 'What triggers a `LazyInitializationException`?', ['A missing `@Id`', 'Access to a lazy association after the session was closed', 'Two threads', 'A wrong query'], 1, 'Load what is needed within the transaction and return a DTO.'],
  ['m', 'A `@Transactional` method throws a checked exception. What happens by default?', ['Rollback', 'The method is repeated', 'Commit', 'A compile error'], 2, 'Only RuntimeException and Error lead to a rollback; otherwise use rollbackFor.'],
  ['m', 'What does `REQUIRES_NEW` do?', ['It suspends the current transaction and opens an independent one', 'It joins the current one', 'It creates a savepoint', 'It forbids transactions'], 0, 'It needs a second connection while the first is still held.'],
  ['m', 'Why does an exception from a security filter not reach `@RestControllerAdvice`?', ['It is swallowed', 'It is an `Error`', 'The advice is disabled', 'The filters run before the `DispatcherServlet`'], 3, 'Use AuthenticationEntryPoint and AccessDeniedHandler there.'],
  ['m', 'What can anybody do who gets hold of a JWT?', ['Nothing without the key', 'Read the claims and use the token until it expires', 'Change the claims', 'Create new tokens'], 1, 'It is signed, not encrypted; so use short lifetimes and no secrets in it.'],
  ['m', 'Which test starts only the web layer?', ['`@SpringBootTest`', '`@DataJpaTest`', '`@WebMvcTest`', '`@Testcontainers`'], 2, 'Services are replaced by @MockitoBean.'],
  ['m', 'What does **not** belong in the liveness probe?', ['A check of the database', 'The state of the process', 'A simple 200', 'The state “broken”'], 0, 'If the database fails, all pods would be restarted for no benefit.'],
  ['m', 'What reliably prevents an order from being saved twice when the service runs in several instances?', ['`synchronized`', '`existsBy…` before `save`', 'A disabled button', 'A unique constraint on the idempotency key'], 3, 'The database is the only place that all instances share.'],
  ['o', `import java.lang.reflect.*;
interface Svc { void a(); void b(); }
class Impl implements Svc { public void a() { System.out.print("a "); b(); } public void b() { System.out.print("b "); } }
public class Main {
    public static void main(String[] args) {
        Impl target = new Impl();
        Svc p = (Svc) Proxy.newProxyInstance(Main.class.getClassLoader(), new Class<?>[]{Svc.class}, (x, m, a) -> { System.out.print("[" + m.getName() + "] "); return m.invoke(target, a); });
        p.a();
        p.b();
    }
}`, ['[a] a [b] b [b] b ', '[a] a b [b] b ', 'a b b ', '[a] a b b '], 1, 'The call of b() inside a() goes to this, not to the proxy: the self-invocation trap.'],
  ['o', `import org.springframework.context.annotation.*;
class A { A() { System.out.print("A "); } }
class B { B(A a) { System.out.print("B "); } }
public class Main {
    public static void main(String[] args) {
        try (var c = new AnnotationConfigApplicationContext(B.class, A.class)) {
            System.out.print("ready ");
            System.out.println(c.getBean(A.class) == c.getBean(A.class));
        }
    }
}`, ['B A ready true', 'ready A B true', 'A B ready true', 'A B ready false'], 2, 'Singletons are created at start; B needs A, so A comes first although B was registered first.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
@Scope("prototype")
class P { static int n; P() { n++; } }
public class Main {
    public static void main(String[] args) {
        try (var c = new AnnotationConfigApplicationContext(P.class)) {
            System.out.print(P.n + " ");
            c.getBean(P.class);
            c.getBean(P.class);
            System.out.println(P.n);
        }
    }
}`, ['0 2', '1 1', '1 3', '0 1'], 0, 'Prototypes are not created at start but on every request.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
import org.springframework.beans.factory.*;
interface Pay { }
class Card implements Pay { }
class Upi implements Pay { }
class Shop { Shop(Pay p) { } }
public class Main {
    public static void main(String[] args) {
        try (var c = new AnnotationConfigApplicationContext(Card.class, Upi.class, Shop.class)) {
            System.out.println("started");
        } catch (UnsatisfiedDependencyException e) {
            System.out.println(e.getCause().getClass().getSimpleName());
        }
    }
}`, ['started', 'NoSuchBeanDefinitionException', 'BeanCurrentlyInCreationException', 'NoUniqueBeanDefinitionException'], 3, 'Two candidates and neither @Primary nor @Qualifier; the parameter name p matches no bean name either.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
interface Pay { }
class Card implements Pay { }
class Upi implements Pay { }
class Shop { final Pay p; Shop(Pay upi) { p = upi; } }
public class Main {
    public static void main(String[] args) {
        try (var c = new AnnotationConfigApplicationContext(Card.class, Upi.class, Shop.class)) {
            System.out.println(c.getBean(Shop.class).p.getClass().getSimpleName());
        }
    }
}`, ['Card', 'Upi', 'An exception', 'Pay'], 1, 'As a last resort Spring compares the parameter name with the bean names.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.context.annotation.*;
class Clock1 { final String s; Clock1(String s) { this.s = s; } }
@Configuration
class Cfg {
    static int calls;
    @Bean Clock1 clock() { calls++; return new Clock1("x"); }
    @Bean String a() { return clock().s; }
    @Bean Integer b() { return clock().s.length(); }
}
public class Main {
    public static void main(String[] args) {
        try (var c = new AnnotationConfigApplicationContext(Cfg.class)) { System.out.println(Cfg.calls); }
    }
}`, ['3', '2', '1', '0'], 2, 'The configuration class is a CGLIB subclass that intercepts calls of @Bean methods.', { lib: 'Spring Framework 7.1' }],
  ['o', `import java.util.*;
public class Main {
    static List<String> log = new ArrayList<>();
    static void tx(Runnable r) {
        log.add("begin");
        try { r.run(); log.add("commit"); }
        catch (RuntimeException e) { log.add("rollback"); throw e; }
    }
    public static void main(String[] args) {
        tx(() -> { try { throw new IllegalStateException(); } catch (IllegalStateException e) { log.add("caught"); } });
        System.out.println(log);
    }
}`, ['[begin, caught, commit]', '[begin, rollback]', '[begin, caught, rollback]', '[begin, commit]'], 0, 'If the method swallows the exception, the wrapper sees nothing and commits.'],
  ['o', `Map<String, String> defaults = Map.of("port", "8080", "db", "h2");
Map<String, String> file = Map.of("port", "9000", "db", "postgres");
Map<String, String> env = Map.of("db", "prod-db");
Map<String, String> r = new TreeMap<>(defaults);
r.putAll(file);
r.putAll(env);
System.out.println(r);`, ['{db=h2, port=8080}', '{db=postgres, port=9000}', '{db=prod-db, port=8080}', '{db=prod-db, port=9000}'], 3, 'Like Boot’s property sources: the stronger one overrides only the keys it contains.'],
  ['o', `int queries = 1;
List<List<String>> orders = List.of(List.of("a"), List.of("b", "c"), List.of());
for (List<String> items : orders) queries++;
System.out.println(queries + " instead of 1");`, ['3 instead of 1', '4 instead of 1', '6 instead of 1', '1 instead of 1'], 1, 'N+1: one query for three orders plus one per order for its items, even for the empty one.'],
  ['o', `String payload = new String(java.util.Base64.getUrlDecoder().decode("eyJzdWIiOiJhc2hhIiwicm9sZSI6IkFETUlOIn0"));
System.out.println(payload);`, ['An exception: the key is missing', 'eyJzdWIi', '{"sub":"asha","role":"ADMIN"}', 'null'], 2, 'The middle part of a JWT is only Base64URL: readable by everyone.'],
  ['o', `java.util.concurrent.atomic.AtomicInteger stock = new java.util.concurrent.atomic.AtomicInteger(1);
int sold = 0;
for (int i = 0; i < 3; i++) {
    int before = stock.getAndUpdate(s -> s > 0 ? s - 1 : s);
    if (before > 0) sold++;
}
System.out.println(sold + " " + stock.get());`, ['1 0', '3 -2', '1 1', '3 0'], 0, 'Checking and changing in one atomic step, like UPDATE … WHERE stock > 0.'],
  ['o', `import org.springframework.context.annotation.*;
import jakarta.annotation.*;
class S {
    S() { System.out.print("new "); }
    @PostConstruct void i() { System.out.print("init "); }
    @PreDestroy void d() { System.out.print("destroy "); }
}
public class Main {
    public static void main(String[] args) {
        try (var c = new AnnotationConfigApplicationContext(S.class)) { System.out.print("use "); }
        System.out.println("end");
    }
}`, ['use new init destroy end', 'new init use end destroy', 'init new use destroy end', 'new init use destroy end'], 3, 'Closing the context calls @PreDestroy.', { lib: 'Spring Framework 7.1' }],
  ['t', 'Explain dependency injection and why constructor injection is preferred.', 'A class says what it needs, and the container supplies it, instead of the class creating it itself. This makes implementations exchangeable: a fake in a test, another payment provider in production. Inversion of control is the principle, dependency injection the way in which Spring implements it.\nWith constructor injection the fields can be final, the object is never half-finished, a missing bean prevents the start, and a unit test simply calls new OrderService(repoMock). Many parameters show that a class does too much, and a cycle becomes visible at once. Field injection hides all this and needs reflection in tests. With one constructor @Autowired is not needed. Setter injection remains for truly optional dependencies.'],
  ['t', 'How does Spring Boot’s auto-configuration work? What do you do if something unexpected is configured?', '@EnableAutoConfiguration reads the file META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports from all JARs. It lists configuration classes. Each has conditions: @ConditionalOnClass checks the class path, @ConditionalOnProperty the configuration, @ConditionalOnMissingBean whether I have already defined such a bean. They are evaluated after my own beans, so mine win.\nIf something unexpected happens, I start with --debug and read the conditions report: which configurations matched, which did not, and why. In a running service Actuator offers /conditions and /configprops. Then I set the property, define my own bean, or exclude the class with exclude. I do not search blindly in dependencies.'],
  ['t', 'Describe the path of an HTTP request through a Spring Boot application.', 'The embedded server, Tomcat by default, accepts the connection and assigns a thread. The request passes the servlet filters, among them the Spring Security chain. Then the DispatcherServlet takes over: a HandlerMapping finds the controller method for path and HTTP method, interceptors run preHandle, and the arguments are resolved: path variables, parameters, the JSON body via an HttpMessageConverter, with validation if @Valid is present.\nThe controller calls the service, whose proxy opens a transaction, and the repository uses a connection from the pool. The return value is converted into JSON by the converter, and the status is set. If an exception occurs, a HandlerExceptionResolver looks for a matching @ExceptionHandler. Finally the interceptors and filters run backwards.'],
  ['t', 'Why does `@Transactional` sometimes have no effect? Name all the cases you know.', 'The annotation works through a proxy placed in front of the bean. So it has no effect if the call bypasses the proxy: a method calls another one of the same class with this. If the object was created with new it is not a bean at all. Private and final methods cannot be intercepted, and with a final method the call even runs on the proxy with empty fields.\nThere are also cases where it takes effect but does not roll back as expected: the exception is caught in the method, or it is a checked exception without rollbackFor. Work in another thread, such as with @Async, does not belong to the transaction. And two data sources need two transaction managers. I check it with the log of the transaction manager or TransactionSynchronizationManager.isActualTransactionActive().'],
  ['t', 'What is the N+1 problem? How do you find and solve it?', 'One query loads N orders, and then the access to each order’s items triggers another query: N + 1 in total. With 10 rows in development nobody notices, with 1000 in production the endpoint takes seconds. It happens with lazy associations in loops and also with eager ones in JPQL queries, so EAGER is no solution.\nI find it with the SQL log, Hibernate statistics or a trace, and secure it with a test that counts the queries. Solutions: JOIN FETCH in the query or @EntityGraph on the repository method for this one use case; a batch size that loads the children in groups with IN; or a DTO projection if only a few columns are needed. Watch out for paging with a collection fetch: Hibernate then pages in memory.'],
  ['t', 'Are Spring beans thread-safe? What do you pay attention to?', 'The container creates singletons safely, but it does not protect their state. One instance is used by all request threads at the same time. If a service has a mutable field, such as a counter or “current user”, the threads overwrite each other’s values: a race that appears only under load.\nSo my services are stateless: only final fields with other beans or configuration. Request data travels as parameters, or in a request-scoped bean if necessary. Shared counters are atomic or, better, metrics; caches are thread-safe ones such as Caffeine. Helpers that are not thread-safe, such as SimpleDateFormat, are replaced by immutable ones such as DateTimeFormatter. State shared by several instances belongs in the database or in Redis, not in the bean.'],
  ['t', 'Session or JWT: how do you decide?', 'With a session the server stores the state and the browser has only an id in a cookie. Logging out or blocking works immediately, and nothing readable leaves the server. In return a shared store such as Redis is needed for several instances, and CSRF protection because the browser sends the cookie automatically. A JWT carries the claims with it, signed. Each service can check it on its own without a query, which suits APIs and several services.\nThe price: until it expires it can hardly be revoked, so short lifetimes of about 5 to 15 minutes plus a refresh token on the server side. It is not encrypted, so no secrets go into it, and in localStorage it is exposed to XSS. For a classic web application I choose the session, for a public API or microservices JWT or opaque tokens, issued by an authorisation server.'],
  ['t', 'How do you structure tests of a Spring Boot service?', 'At the bottom many unit tests without Spring: the service is created with new, dependencies as mocks or small fakes. They run in milliseconds and check the business logic including edge cases. Above that slices: @WebMvcTest checks paths, validation, status codes and JSON; @DataJpaTest my own queries, with Testcontainers against the same database as in production, since H2 differs in dialect and locking.\nAt the top a few tests with @SpringBootTest that go through the most important paths, with external services replaced by WireMock. I keep the context configuration uniform, because every different combination of @MockitoBean starts another context and the build becomes slow. For security I test explicitly that a call without rights gets 403. Each bug that is found gets a test first.'],
  ['t', 'How do you handle errors in a REST API with Spring?', 'Centrally, with a class annotated with @RestControllerAdvice. Business exceptions such as OrderNotFoundException are unchecked and know nothing about HTTP; the advice maps them to status codes: 404, 409 for conflicts, 400 for validation with the list of fields. The format is ProblemDetail, RFC 9457, with type, title, status, detail and my own fields such as a trace id.\nA last handler for Exception answers 500 with a neutral message and logs the stack trace once, so that no internal details get outside. I do not catch exceptions in each controller. I bear in mind that errors from the security filter chain do not arrive here; for these there are the AuthenticationEntryPoint and the AccessDeniedHandler. Tests with @WebMvcTest record the format, as clients rely on it.'],
  ['t', 'Two users buy the last item at the same time. How do you prevent selling it twice?', 'Reading the stock, checking and writing back is a race: both read 1. synchronized helps only within one instance. Three solutions in the database: first, a conditional update, UPDATE item SET stock = stock − 1 WHERE id = ? AND stock > 0, and check whether one row was changed. Short, fast, and my first choice for a simple counter.\nSecond, optimistic locking with @Version: the second one to commit gets an OptimisticLockingFailureException, and I retry or report 409. Good when conflicts are rare. Third, pessimistic locking with SELECT … FOR UPDATE: the second one waits; good for frequent conflicts and longer checks, with a timeout and a fixed order against deadlocks. In addition a CHECK (stock >= 0) in the table as the last safeguard.'],
  ['c', 'A tiny container', 'Write `class Container` with `void register(Class<?> type)` and `<T> T get(Class<T> type)`: singletons, created only when needed, with injection through the **only** constructor; `type` may be an interface of a registered class. Throw `IllegalStateException` if nothing or more than one matches, or if there is a cycle.', `class Container {
    void register(Class<?> type) { }
    <T> T get(Class<T> type) {
        try { return type.getDeclaredConstructor().newInstance(); }
        catch (ReflectiveOperationException e) { throw new IllegalStateException(e); }
    }
}`, `interface Repo { }
class MemRepo implements Repo { }
class Service { final Repo repo; Service(Repo r) { repo = r; } }
class Web { final Service s; final Repo r; Web(Service s, Repo r) { this.s = s; this.r = r; } }
Container c = new Container();
c.register(Web.class);
c.register(Service.class);
c.register(MemRepo.class);
Web w = c.get(Web.class);
check(w.s.repo == w.r, "the same repo everywhere");
check(c.get(Web.class) == w, "singleton");
check(c.get(Repo.class) instanceof MemRepo, "by interface");
java.util.function.Consumer<Runnable> fails = r -> {
    boolean threw = false;
    try { r.run(); } catch (IllegalStateException e) { threw = true; }
    check(threw, "must throw IllegalStateException");
};
fails.accept(() -> c.get(String.class));
class OtherRepo implements Repo { }
Container two = new Container();
two.register(MemRepo.class);
two.register(OtherRepo.class);
fails.accept(() -> two.get(Repo.class));
check(two.get(OtherRepo.class) != null, "the exact type is unique");
class Loop { Loop(Loop l) { } }
Container cyc = new Container();
cyc.register(Loop.class);
fails.accept(() -> cyc.get(Loop.class));`, `import java.util.*;

class Container {
    private final List<Class<?>> types = new ArrayList<>();
    private final Map<Class<?>, Object> beans = new HashMap<>();
    private final Set<Class<?>> inCreation = new HashSet<>();

    void register(Class<?> type) { types.add(type); }

    <T> T get(Class<T> type) {
        List<Class<?>> found = types.stream().filter(type::isAssignableFrom).toList();
        if (found.size() != 1) throw new IllegalStateException(found.size() + " beans of type " + type.getName());
        return type.cast(bean(found.get(0)));
    }
    private Object bean(Class<?> c) {
        Object done = beans.get(c);
        if (done != null) return done;
        if (!inCreation.add(c)) throw new IllegalStateException("cycle at " + c.getName());
        try {
            var k = c.getDeclaredConstructors()[0];
            k.setAccessible(true);
            Object[] args = new Object[k.getParameterCount()];
            for (int i = 0; i < args.length; i++) args[i] = get(k.getParameterTypes()[i]);
            Object b = k.newInstance(args);
            beans.put(c, b);
            return b;
        } catch (ReflectiveOperationException e) {
            throw new IllegalStateException("cannot create " + c.getName(), e);
        } finally {
            inCreation.remove(c);
        }
    }
}`],
  ['c', 'Transaction proxy', 'Write `class Tx` with `static <T> T wrap(T target, Class<T> type, java.util.List<String> log)`: a JDK proxy that writes `begin` before each call and `commit` after it, or `rollback` for a `RuntimeException`; for a **checked** exception `commit`, like Spring. The caller must see the original exception (no wrapper).', `class Tx {
    static <T> T wrap(T target, Class<T> type, java.util.List<String> log) { return target; }
}`, `interface Shop { String buy(String s) throws java.io.IOException; }
Shop real = s -> {
    if (s.isEmpty()) throw new IllegalArgumentException("empty");
    if (s.equals("io")) throw new java.io.IOException("disk");
    return "bought " + s;
};
List<String> log = new ArrayList<>();
Shop p = Tx.wrap(real, Shop.class, log);
checkEq("bought tea", p.buy("tea"), "result");
checkEq(List.of("begin", "commit"), log, "success");
log.clear();
try { p.buy(""); check(false, "should throw"); } catch (IllegalArgumentException e) { checkEq("empty", e.getMessage(), "original exception"); }
checkEq(List.of("begin", "rollback"), log, "runtime exception");
log.clear();
try { p.buy("io"); check(false, "should throw"); } catch (java.io.IOException e) { checkEq("disk", e.getMessage(), "original checked exception"); }
checkEq(List.of("begin", "commit"), log, "checked exception");`, `import java.lang.reflect.*;

class Tx {
    static <T> T wrap(T target, Class<T> type, java.util.List<String> log) {
        return type.cast(Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[]{type}, (p, m, a) -> {
            log.add("begin");
            try {
                m.setAccessible(true);
                Object r = m.invoke(target, a);
                log.add("commit");
                return r;
            } catch (InvocationTargetException e) {
                Throwable cause = e.getCause();
                log.add(cause instanceof RuntimeException || cause instanceof Error ? "rollback" : "commit");
                throw cause;
            }
        }));
    }
}`],
  ['c', 'Idempotent orders', 'Write `class Orders` with `String place(String key, java.util.function.Supplier<String> create)`: for each key `create` runs at most **once**, also when many threads call at the same time; everyone receives the same result. If `create` throws, nothing is stored, and a later call may try again.', `class Orders {
    private final java.util.Map<String, String> done = new java.util.HashMap<>();
    String place(String key, java.util.function.Supplier<String> create) {
        if (!done.containsKey(key)) { String r = create.get(); done.put(key, r); return r; }
        return done.get(key) + "?";
    }
}`, `Orders o = new Orders();
int[] n = {0};
checkEq("order-1", o.place("k1", () -> "order-" + ++n[0]), "first");
checkEq("order-1", o.place("k1", () -> "order-" + ++n[0]), "repeated");
checkEq("order-2", o.place("k2", () -> "order-" + ++n[0]), "another key");
boolean threw = false;
try { o.place("k3", () -> { throw new IllegalStateException("payment"); }); } catch (IllegalStateException e) { threw = true; }
check(threw, "the exception reaches the caller");
checkEq("order-3", o.place("k3", () -> "order-" + ++n[0]), "a new attempt after an error");
java.util.concurrent.atomic.AtomicInteger runs = new java.util.concurrent.atomic.AtomicInteger();
Set<String> results = java.util.concurrent.ConcurrentHashMap.newKeySet();
java.util.concurrent.CountDownLatch go = new java.util.concurrent.CountDownLatch(1);
List<Thread> ts = new ArrayList<>();
for (int i = 0; i < 16; i++) ts.add(new Thread(() -> {
    try { go.await(); } catch (InterruptedException e) { return; }
    results.add(o.place("same", () -> { try { Thread.sleep(30); } catch (InterruptedException e) { } return "r" + runs.incrementAndGet(); }));
}));
ts.forEach(Thread::start);
go.countDown();
for (Thread t : ts) t.join(10_000);
checkEq(1, runs.get(), "created once");
checkEq(Set.of("r1"), results, "the same result for all");`, `class Orders {
    private final java.util.concurrent.ConcurrentHashMap<String, String> done = new java.util.concurrent.ConcurrentHashMap<>();
    String place(String key, java.util.function.Supplier<String> create) {
        return done.computeIfAbsent(key, k -> create.get());     // atomic per key; an exception stores nothing
    }
}`, { local: 'real threads' }],
],
'interview-tricky-output': [
  ['m', 'What is the type of `\'a\' + \'b\'`?', ['`char`', '`int`', '`String`', '`short`'], 1, 'Both are promoted to int: the result is 195.'],
  ['m', 'Why is `long d = 24 * 60 * 60 * 1000 * 1000;` wrong?', ['long is too small', 'The compiler rejects it', 'The product is calculated in `int` and overflows', 'The order is wrong'], 2, 'Only the finished result is widened. One factor with L is enough.'],
  ['m', 'What does `x += 1.5` mean for an `int x`?', ['`x = (int) (x + 1.5)`', '`x = x + 1.5`, a compile error', '`x = x + (int) 1.5` always', 'Rounding to 2'], 0, 'Compound assignment contains a cast to the type of the variable.'],
  ['m', 'When is `s1 == s2` guaranteed for two strings with the same content?', ['Always', 'If both have fewer than 128 characters', 'If `equals` returns true', 'If both are compile-time constants (or interned)'], 3, 'Constants and interned strings are in the pool.'],
  ['m', 'What is `Integer.valueOf(1000) == Integer.valueOf(1000)` in practice?', ['Always true', 'Not to be relied on, normally false', 'A compile error', 'An exception'], 1, 'Only −128 to 127 are guaranteed to be cached.'],
  ['m', 'In which order does the compiler look for an overloaded method?', ['Varargs, boxing, widening', 'Boxing, widening, varargs', 'Widening, boxing, varargs', 'In source order'], 2, 'This is why g(long) wins against g(Integer) for an int.'],
  ['m', 'What is chosen according to the type of the object?', ['An overridden instance method', 'A field', 'A static method', 'An overload'], 0, 'Fields, static methods and overloads follow the static type.'],
  ['m', 'What does a method see that is called by the superclass constructor and overridden in the subclass?', ['The initialised fields', 'An exception', 'The fields of the superclass', 'Default values such as 0 and `null`'], 3, 'The initialisers of the subclass run only after super().'],
  ['m', 'What does **not** trigger initialisation of a class?', ['`new`', 'Reading a compile-time constant', 'Calling a static method', 'Writing a static field'], 1, 'The constant was copied into the calling class.'],
  ['m', 'What does `null instanceof String` give?', ['true', 'NullPointerException', 'false', 'A compile error'], 2, 'instanceof is always false for null.'],
  ['m', 'What happens with `list.remove(2)` for a `List<Integer>`?', ['The element at index 2 is removed', 'The value 2 is removed', 'Both', 'It does not compile'], 0, 'Without boxing, remove(int) fits exactly.'],
  ['m', 'Which `split` call splits `"a.b.c"` into three parts?', ['`split(".")`', '`split("..")`', '`split("[^.]")`', '`split("\\\\.")`'], 3, 'The dot is a regex metacharacter and must be escaped.'],
  ['m', 'What does a `TreeSet` use to recognise duplicates?', ['`equals`', 'The comparator or `compareTo`', '`hashCode`', '`==`'], 1, 'Result 0 means the same element.'],
  ['m', 'When does the pipeline `list.stream().filter(p).map(f)` start to work?', ['At `filter`', 'At `stream()`', 'Never, without a terminal operation', 'In the background'], 2, 'Intermediate operations are only noted down.'],
  ['m', 'What is the difference between `orElse(f())` and `orElseGet(() -> f())`?', ['`orElse` always calls `f`', '`orElseGet` always calls `f`', 'None', '`orElse` throws'], 0, 'Arguments are evaluated before the call.'],
  ['m', 'What happens to an exception in `try` if `finally` contains `return`?', ['It is thrown after the return', 'It becomes suppressed', 'It is logged', 'It disappears'], 3, 'That is why return in finally is forbidden in every style guide.'],
  ['m', 'What does `Math.round(-1.5)` give?', ['-2', '-1', '-1.5', '0'], 1, 'round goes towards positive infinity for halves: floor(-1.5 + 0.5).'],
  ['m', 'Which statement does **not** compile (with `byte b = 1`)?', ['`b++;`', '`b += 1;`', '`b = b + 1;`', '`b = 1 + 1;`'], 2, 'b + 1 is an int; the constant 1 + 1, in contrast, fits in a byte.'],
  ['m', 'Two threads without coordination each print one letter. What is the right answer to “which output”?', ['Not determined', '“AB”', '“BA”', 'A deadlock'], 0, 'Without a happens-before relationship both orders are possible.'],
  ['m', 'What does `t.run()` instead of `t.start()` do?', ['It starts two threads', 'It throws', 'Nothing', 'It executes the code in the calling thread'], 3, 'An ordinary method call: no new thread.'],
  ['o', `int x = 5;
x += x++ * 2 + x;
System.out.println(x);`, ['16', '21', '22', '17'], 1, '+= remembers 5; the right side is 5*2 + 6 = 16; 5 + 16 = 21.'],
  ['o', `char c = 'x';
int i = 0;
System.out.print(false ? i : c);
System.out.print(" ");
System.out.println(false ? 0 : c);`, ['x x', '120 120', '120 x', 'x 120'], 2, 'A variable int makes the type int; a constant that fits in char leaves it as char.'],
  ['o', `StringBuilder a = new StringBuilder("a");
StringBuilder b = a;
b.append("b");
b = new StringBuilder("c");
System.out.println(a + " " + b);`, ['ab c', 'a c', 'c c', 'ab abc'], 0, 'append changes the shared object; the assignment only redirects b.'],
  ['o', `class A { A() { System.out.print("A "); init(); } void init() { System.out.print("a "); } }
class B extends A {
    String s = "x";
    B() { System.out.print("B "); }
    @Override void init() { System.out.print(s + " "); }
}
public class Main { public static void main(String[] args) { new B(); System.out.println(); } }`, ['A a B', 'A x B', 'B A null', 'A null B'], 3, 'A’s constructor calls B.init before s is initialised.'],
  ['o', `public class Main {
    static void f(Object o) { System.out.print("O "); }
    static void f(int[] a) { System.out.print("A "); }
    public static void main(String[] args) {
        f(null);
        f((Object) null);
        Object x = new int[0];
        f(x);
        System.out.println();
    }
}`, ['O O A', 'A O O', 'A O A', 'O O O'], 1, 'int[] is more specific than Object; after that the static type Object counts.'],
  ['o', `List<Integer> l = new ArrayList<>(List.of(10, 20, 30, 40));
for (int i = 0; i < l.size(); i++) l.remove(i);
System.out.println(l);`, ['[]', '[10, 30]', '[20, 40]', '[30, 40]'], 2, 'Index 0 removes 10, then index 1 removes 30 from [20, 30, 40]; the size is then 2 and the loop ends.'],
  ['o', `List<String> log = new ArrayList<>();
Stream.of("bb", "a", "ccc")
    .peek(s -> log.add("1" + s))
    .sorted()
    .peek(s -> log.add("2" + s))
    .limit(1)
    .forEach(s -> log.add("3" + s));
System.out.println(log);`, ['[1bb, 1a, 1ccc, 2a, 3a]', '[1bb, 2bb, 3bb]', '[1a, 2a, 3a]', '[1bb, 1a, 1ccc, 2a, 2bb, 2ccc, 3a]'], 0, 'sorted is stateful and needs all elements first; after that it is vertical again.'],
  ['o', `public class Main {
    static int f() {
        int r = 1;
        try { throw new RuntimeException(); }
        catch (RuntimeException e) { r = 2; return r; }
        finally { r = 3; System.out.print("f "); }
    }
    public static void main(String[] args) { System.out.println(f()); }
}`, ['f 3', '2 f', '3', 'f 2'], 3, 'The 2 was put aside before finally ran.'],
  ['o', `double d = 0;
for (int i = 0; i < 10; i++) d += 0.1;
System.out.println((d == 1.0) + " " + (Math.abs(d - 1.0) < 1e-9));`, ['true true', 'false true', 'false false', 'true false'], 1, 'The sum is 0.9999999999999999; compare with a tolerance or use BigDecimal.'],
  ['o', `Map<Character, Integer> m = new TreeMap<>();
for (char c : "level".toCharArray()) m.merge(c, 1, Integer::sum);
m.computeIfPresent('v', (k, v) -> null);
m.putIfAbsent('l', 9);
System.out.println(m);`, ['{e=2, l=9}', '{e=2, l=2, v=null}', '{e=2, l=2}', '{l=2, e=2}'], 2, 'null removes v; putIfAbsent leaves the existing l alone.'],
  ['o', `public class Main {
    static class R implements AutoCloseable {
        public void close() { throw new IllegalStateException("close"); }
    }
    public static void main(String[] args) {
        try (R r = new R()) { throw new IllegalArgumentException("body"); }
        catch (RuntimeException e) { System.out.println(e.getMessage() + " " + e.getSuppressed()[0].getMessage()); }
    }
}`, ['body close', 'close body', 'close', 'body'], 0, 'try-with-resources keeps the first exception and attaches the second one.'],
  ['o', `int[][] g = new int[2][];
g[0] = new int[]{1, 2};
int[][] copy = g.clone();
copy[0][0] = 9;
copy[1] = new int[]{5};
System.out.println(g[0][0] + " " + (g[1] == null));`, ['1 true', '9 false', '1 false', '9 true'], 3, 'clone is shallow: the rows are shared, the outer array is not.'],
  ['t', 'Explain the difference between overloading and overriding using the terms static and dynamic type.', 'Overloading means several methods with the same name and different parameters. The compiler decides which signature is meant, by the declared, static types of the arguments. With Object o = "x", f(o) calls f(Object), even though a String is behind it. The search goes in three rounds: identical or widening, then boxing, then varargs.\nOverriding means the same signature in a subclass. Here the JVM decides at run time by the class of the object: A a = new B(); a.get() executes B.get. Fields, static, private methods and constructors do not take part. Both steps come one after the other: first the compiler fixes the signature, then the JVM the implementation. The most frequent bug is equals(Point) instead of equals(Object): an overload, which collections never call. @Override reveals it.'],
  ['t', 'In what order is a class hierarchy initialised? What trap does this contain?', 'At first use, the static part runs once: first the superclass, then the subclass, static fields and static blocks in source order. For each new: memory is set to default values, then the superclass constructor runs with its field initialisers before it, then the field initialisers and blocks of the subclass in source order, and finally the body of its constructor.\nThe trap: if the superclass constructor calls a method overridden in the subclass, it runs before the subclass fields are set and sees 0 or null. So constructors call only private, static or final methods. Also worth mentioning: reading a compile-time constant (static final int X = 7) does not initialise the class at all, as the value was copied in.'],
  ['t', 'What does `finally` do with a `return` value? Go through the three cases.', 'With return x the value of the expression is calculated and put aside. Then finally runs, and only after that does the method return. Case one: finally changes the local variable x, an int. No effect, because the copy put aside is returned. Case two: x is a reference to a mutable object and finally changes the object. The caller sees the change, as only the reference was put aside.\nCase three: finally itself contains return. It replaces the value put aside, and also any exception that was on its way; the error vanishes without a trace. The same happens if finally throws: the original exception is lost. So only cleaning up belongs in finally, and for resources try-with-resources, which attaches the second exception as suppressed.'],
  ['t', 'Why does comparing `Integer` objects with `==` seem to work sometimes?', '== compares references on objects. Autoboxing uses Integer.valueOf, and this method keeps one object ready for each value from −128 to 127. Two boxed 127s are therefore the same object and == gives true; with 128 there are normally two objects and the result is false.\nIt is dangerous because tests usually use small ids and pass, and in production the ids exceed 127. If one side is a primitive int, unboxing takes place and the comparison is by value, with the risk of a NullPointerException for null. The right way is equals, Objects.equals if null is possible, or a primitive type from the start. Static analysis such as Error Prone or SonarQube reports it. The same goes for Long, Short and Character up to 127, and Boolean.'],
  ['t', 'What is lazy evaluation in streams? Which outputs does it explain?', 'Intermediate operations such as filter, map and peek only build up a description; only a terminal operation such as toList, forEach or findFirst pulls the elements through. Without one nothing is printed, and the code looks as if it does not work.\nThe elements pass through the chain one after the other: filter 1, filter 2, map 2, not first all filters and then all maps. So findFirst or limit can stop early, and even infinite streams work. Stateful operations such as sorted are the exception: they need to collect everything first. If the result can be calculated from the source, the chain may be skipped, for example count after map or peek since Java 9. So peek is only for debugging, and side effects do not belong in the pipeline.'],
  ['t', 'What can happen if you remove an element from an `ArrayList` in a for-each loop?', 'The loop uses an iterator that remembers modCount. If the list is changed directly, next() notices the difference and throws a ConcurrentModificationException. But the check is in next(), not in hasNext(). If the second-to-last element is removed, the cursor equals the new size, hasNext() returns false, and the loop ends without an exception and without having looked at the last element. This silent error is worse.\nWith an index loop going forwards, the element after each removed one is skipped. The solutions: removeIf(predicate), which is short and also O(n); Iterator.remove; an index loop backwards; or a new list with filter. fail-fast is only an aid for finding errors, not a guarantee, and has nothing to do with several threads necessarily.'],
  ['t', 'How does the ternary operator determine its type? Name a bug caused by it.', 'Both branches must have a common type, and it is determined at compile time, regardless of which one is chosen. If both are numeric, binary promotion applies: true ? 1 : 2.0 gives 1.0. A constant int that fits into char adapts to it: true ? \'a\' : 0 stays a char; with an int variable it becomes int, and 97 is printed.\nThe expensive bug comes with wrappers: Integer price = found ? map.get(key) : 0. One branch is Integer, the other int, so the type is int, and map.get is unboxed. If it returns null, there is a NullPointerException, although the target variable could hold null. Solutions: make both branches Integer (Integer.valueOf(0)), use getOrDefault, or an if. In interviews I say this about every mixed ternary immediately.'],
  ['t', 'What is an “undetermined output”? Give examples and explain how you answer such questions.', 'The specification does not fix the result; it may differ from run to run, version to version or machine to machine. Examples: two threads printing without coordination; the iteration order of HashMap and Set.of, the latter even deliberately random per JVM start; parallelStream().forEach; the default hashCode and therefore Object.toString; the time at which the garbage collector runs.\nI answer: “Not determined, because there is no happens-before relationship. Possible are AB and BA.” Then I say what is certain, for example that both lines appear completely, and how the order could be enforced: join, forEachOrdered, LinkedHashMap or TreeMap. Whoever names one order because it came out that way on their computer confuses observation with a guarantee. Tests that rely on it become flaky.'],
  ['t', 'Why is `s1 == s2` sometimes true for strings, and what role does `final` play?', 'Literals and compile-time constant expressions go into the string pool, one object per content. "ab" == "a" + "b" is true, since the compiler joins the parts. If a variable is involved, the string is built at run time and is a new object: a + "b" == "ab" is false.\nIf the variable is final and initialised with a constant, it counts as a constant itself, the compiler inserts its value, and the comparison is true again. If it is final but its value comes from a method, it does not. new String("ab") always creates a new object, and intern() returns the one from the pool. In practice you never rely on it: content is compared with equals or equalsIgnoreCase, and with Objects.equals if null is possible.'],
  ['t', 'An interviewer shows you ten lines and asks for the output. How do you proceed?', 'First I check whether it compiles: missing casts, uninitialised local variables, unreachable code, variables in lambdas that are not effectively final, checked exceptions. Second, whether it throws: null, unboxing, index, immutable list. Only then do I evaluate.\nI keep a small table of variables and go through line by line, from left to right, and say the rule aloud: “int division, so 2”, “+ after a String appends”, “the static type decides here”. For objects I draw boxes and arrows, so that I see which variables share one. For threads and hash orders I say what is guaranteed and what is not. At the end I give the output exactly, including spaces and .0, and mention how I would write the code in reality. If I am unsure, I say which rule I doubt; that is better than guessing.'],
  ['c', 'Safe arithmetic', 'Write `class Safe` with `static int bucket(Object key, int n)` (always 0 to n−1, also for `Integer.MIN_VALUE` as the hash and for `null` → 0), `static long millis(int days)` (correct without overflow) and `static boolean same(Integer a, Integer b)` (by value, `null`-safe).', `class Safe {
    static int bucket(Object key, int n) { return Math.abs(key.hashCode()) % n; }
    static long millis(int days) { return days * 24 * 60 * 60 * 1000; }
    static boolean same(Integer a, Integer b) { return a == b; }
}`, `checkEq(4, Safe.bucket(Integer.MIN_VALUE + 0, 12), "hash MIN_VALUE: floorMod");
for (int h : new int[]{-1, -13, 0, 5, Integer.MAX_VALUE, Integer.MIN_VALUE}) {
    int b = Safe.bucket(h, 7);
    check(b >= 0 && b < 7, "in range for " + h + ": " + b);
}
checkEq(11, Safe.bucket(-1, 12), "negative hash");
checkEq(5, Safe.bucket(5, 12), "ordinary hash");
checkEq(0, Safe.bucket(null, 12), "null");
checkEq(86_400_000L, Safe.millis(1), "one day");
checkEq(2_592_000_000L, Safe.millis(30), "30 days do not fit in an int");
check(Safe.same(1000, 1000), "beyond the cache");
check(!Safe.same(1000, 1001), "different");
check(Safe.same(null, null) && !Safe.same(null, 1) && !Safe.same(1, null), "null");`, `class Safe {
    static int bucket(Object key, int n) { return Math.floorMod(java.util.Objects.hashCode(key), n); }
    static long millis(int days) { return days * 24L * 60 * 60 * 1000; }
    static boolean same(Integer a, Integer b) { return java.util.Objects.equals(a, b); }
}`],
  ['c', 'Remove correctly', 'Write `class Lists` with `static int removeShort(java.util.List<String> l, int min)`: removes all strings shorter than `min` from the list **itself** and returns the number removed. The starting code skips elements. The order remains; `null` elements are also removed.', `class Lists {
    static int removeShort(java.util.List<String> l, int min) {
        int n = 0;
        for (int i = 0; i < l.size(); i++) if (l.get(i).length() < min) { l.remove(i); n++; }
        return n;
    }
}`, `List<String> l = new ArrayList<>(List.of("a", "b", "long", "c", "d", "longer"));
checkEq(4, Lists.removeShort(l, 3), "number");
checkEq(List.of("long", "longer"), l, "neighbours are not skipped");
l = new LinkedList<>(Arrays.asList(null, "ok", null, "x"));
checkEq(3, Lists.removeShort(l, 2), "null counts as too short");
checkEq(List.of("ok"), l, "linked list");
l = new ArrayList<>(List.of("abc", "de"));
checkEq(0, Lists.removeShort(l, 1), "nothing to do");
checkEq(List.of("abc", "de"), l, "unchanged");
checkEq(0, Lists.removeShort(new ArrayList<>(), 5), "empty");
l = new ArrayList<>(List.of("aa", "b", "cc"));
checkEq(1, Lists.removeShort(l, 2), "second to last");
checkEq(List.of("aa", "cc"), l, "second to last removed");`, `class Lists {
    static int removeShort(java.util.List<String> l, int min) {
        int before = l.size();
        l.removeIf(s -> s == null || s.length() < min);
        return before - l.size();
    }
}`],
  ['c', 'Your own evaluator', 'Write `class Eval` with `static String plus(Object... parts)`: evaluates `a + b + c …` like Java from **left to right**: as long as both sides are numbers (`Integer`) or characters (`Character`, count as `int`), they are added; as soon as one side is a `String`, text is appended (a `Character` as a letter, `null` as `null`). The result is returned as text. At least two parts.', `class Eval {
    static String plus(Object... parts) {
        StringBuilder sb = new StringBuilder();
        for (Object p : parts) sb.append(p);
        return sb.toString();
    }
}`, `checkEq("3345", Eval.plus(1, 2, "3", 4, 5), "1 + 2 + \\"3\\" + 4 + 5");
checkEq("98", Eval.plus('a', 1), "'a' + 1");
checkEq("a1", Eval.plus("", 'a', 1), "\\"\\" + 'a' + 1");
checkEq("195", Eval.plus('a', 'b'), "'a' + 'b'");
checkEq("195c", Eval.plus('a', 'b', "c"), "'a' + 'b' + \\"c\\"");
checkEq("98xb", Eval.plus('a', 1, "x", 'b'), "mixed");
checkEq("nullx", Eval.plus(null, "x"), "null + \\"x\\"");
checkEq("xnull1", Eval.plus("x", null, 1), "\\"x\\" + null + 1");
checkEq(String.valueOf(Integer.MIN_VALUE), Eval.plus(Integer.MAX_VALUE, 1), "overflow as in Java");
checkEq("12", Eval.plus("1", 2), "\\"1\\" + 2");`, `class Eval {
    static String plus(Object... parts) {
        Object acc = parts[0];
        for (int i = 1; i < parts.length; i++) {
            Object b = parts[i];
            if (acc instanceof String || b instanceof String) acc = String.valueOf(acc) + b;
            else acc = num(acc) + num(b);
        }
        return String.valueOf(acc);
    }
    static int num(Object o) { return o instanceof Character c ? c : (Integer) o; }
}`],
],
'interview-microservices-system': [
  ['m', 'What do you do first in a system design interview?', ['Draw the architecture', 'Clarify functions and numbers', 'Choose the database', 'Name Kubernetes'], 1, 'Without requirements no decision can be justified.'],
  ['m', '50 million requests a day: about how many per second on average?', ['60', '6,000', '600', '60,000'], 2, '50,000,000 / 86,400 ≈ 580.'],
  ['m', 'When are microservices a bad choice?', ['For a small team with unclear domain boundaries', 'For many independent teams', 'For parts that scale very differently', 'With good automation'], 0, 'Then a modular monolith has the advantages without the network.'],
  ['m', 'What characterises a distributed monolith?', ['One JAR on many servers', 'A database with replicas', 'Services without an API', 'Services that must be changed and deployed together'], 3, 'It has the costs of distribution without independence.'],
  ['m', 'What does the CAP theorem say?', ['You choose any two of three', 'In a network partition you must choose between consistency and availability', 'NoSQL is always available', 'Consistency is impossible'], 1, 'Without a partition both are possible.'],
  ['m', 'What is the advantage of consistent hashing over `hash % n`?', ['It is faster', 'It sorts the keys', 'When a node is added, only about 1/n of the keys move', 'It needs no hash function'], 2, 'With modulo nearly all keys move, and the cache is empty.'],
  ['m', 'How do you change a column name without downtime?', ['Expand, write both, backfill, switch, contract', '`ALTER TABLE … RENAME` during the deployment', 'Stop all the services', 'Create a new database'], 0, 'During a rolling update old and new code run at the same time.'],
  ['m', 'What is a dual write?', ['Two replicas', 'A write with two threads', 'Writing twice for safety', 'Writing to two systems without a common transaction'], 3, 'A crash in between leaves them inconsistent.'],
  ['m', 'Within what is the order of messages guaranteed in Kafka?', ['A topic', 'A partition', 'A consumer group', 'The cluster'], 1, 'The same key goes to the same partition.'],
  ['m', 'What must a consumer be able to handle with at-least-once delivery?', ['Lost messages', 'Encrypted messages', 'Duplicates', 'Nothing special'], 2, 'So it is idempotent, for example with a table of processed ids.'],
  ['m', 'What is a compensation in a saga?', ['A business step that undoes the effect of an earlier one', 'A database rollback', 'A retry', 'A discount'], 0, 'The local transactions are already committed: a refund rather than a rollback.'],
  ['m', 'Three levels call one another, each with three attempts. How many requests at most reach the lowest one?', ['3', '9', '12', '27'], 3, '3 × 3 × 3. Therefore repeat at one level only.'],
  ['m', 'What does an open circuit breaker do?', ['It lets everything through', 'It rejects calls at once without calling the service', 'It doubles the timeout', 'It restarts the service'], 1, 'This protects the caller’s threads and lets the service recover.'],
  ['m', 'Why is jitter used with retries?', ['For security', 'For precision', 'So that not all clients repeat at the same moment', 'To shorten the wait'], 2, 'Otherwise waves form that hit the service again and again.'],
  ['m', 'What suits live progress that only the server sends?', ['Server-sent events', 'WebRTC', 'SMTP', 'P2P'], 0, 'Simple HTTP, one direction, reconnects automatically.'],
  ['m', 'What does an L7 load balancer have over an L4 one?', ['It is always faster', 'It works without IP', 'It needs no configuration', 'It can distribute by path and headers'], 3, 'It reads the HTTP request; L4 sees only the connection.'],
  ['m', 'Why 302 instead of 301 in a URL shortener with statistics?', ['302 is faster', '301 is cached by the browser, and later clicks are not seen', '301 is deprecated', '302 saves storage'], 1, 'Every click then passes through your service.'],
  ['m', 'What is a good shard key for orders that are always queried per customer?', ['The date', 'The status', 'The customer id', 'The country'], 2, 'High cardinality, even, and contained in the queries; the date creates a hot shard.'],
  ['m', 'A cache entry in great demand expires and 5,000 requests hit the database. What is the name of this?', ['Cache stampede', 'Cache penetration', 'Write-behind', 'Split brain'], 0, 'One loader per key, jitter in the TTL, or refreshing early.'],
  ['m', 'What does the fan-out on write in a news feed mean for celebrities?', ['Nothing', 'Reading becomes slow', 'Posts are lost', 'Millions of writes for one post'], 3, 'So their posts are mixed in when reading.'],
  ['o', `long perDay = 20_000_000L;
long perSecond = Math.round(perDay / 86_400.0);
System.out.println(perSecond + " " + perSecond * 5);`, ['23 115', '231 1155', '2315 11575', '231 231'], 1, 'Average about 231 per second, with a peak factor of 5 about 1,155.'],
  ['o', `System.out.println(String.format(Locale.ROOT, "%.1f", 100 * 0.99 * 0.99 * 0.99) + " " + String.format(Locale.ROOT, "%.2f", 100 * (1 - 0.01 * 0.01)));`, ['99.0 99.00', '97.0 98.01', '99.9 99.99', '97.0 99.99'], 3, 'In series availabilities multiply; in parallel the failures do.'],
  ['o', `int[] keys = {14, 15, 16, 17, 18, 19};
int moved = 0;
for (int k : keys) if (k % 3 != k % 4) moved++;
System.out.println(moved + " of " + keys.length);`, ['1 of 6', '2 of 6', '5 of 6', '6 of 6'], 2, 'Only 14 stays (2 and 2). With modulo, most keys change their node.'],
  ['o', `Set<String> seen = new HashSet<>();
int balance = 100;
for (String msg : List.of("p1:30", "p2:20", "p1:30")) {
    String[] a = msg.split(":");
    if (seen.add(a[0])) balance -= Integer.parseInt(a[1]);
}
System.out.println(balance);`, ['50', '20', '70', '100'], 0, 'The idempotent consumer ignores the second p1.'],
  ['o', `String state = "CLOSED";
int failures = 0;
StringBuilder log = new StringBuilder();
for (boolean ok : new boolean[]{false, true, false, false, true}) {
    if (state.equals("OPEN")) { log.append("- "); continue; }
    if (ok) { failures = 0; log.append("ok "); }
    else { log.append("err "); if (++failures == 2) state = "OPEN"; }
}
System.out.println(log + state);`, ['err ok err err ok OPEN', 'err ok err err - OPEN', 'err ok - - - OPEN', 'err ok err err ok CLOSED'], 1, 'The success resets the counter; two failures in a row open it, and the last call is rejected.'],
  ['o', `long delay = 100;
StringBuilder sb = new StringBuilder();
for (int i = 0; i < 6; i++) { sb.append(delay).append(' '); delay = Math.min(delay * 2, 1000); }
System.out.println(sb.toString().trim());`, ['100 200 300 400 500 600', '100 200 400 800 1600 3200', '100 200 400 800 800 800', '100 200 400 800 1000 1000'], 3, 'Exponential backoff with a cap of one second.'],
  ['o', `Deque<String> undo = new ArrayDeque<>();
List<String> log = new ArrayList<>();
for (String step : List.of("reserve", "pay", "ship")) {
    if (step.equals("ship")) { while (!undo.isEmpty()) log.add("undo " + undo.pop()); break; }
    log.add(step);
    undo.push(step);
}
System.out.println(log);`, ['[reserve, pay, undo reserve, undo pay]', '[reserve, pay, ship]', '[reserve, pay, undo pay, undo reserve]', '[undo pay, undo reserve]'], 2, 'A saga compensates in reverse order.'],
  ['o', `Map<String, String> cache = new HashMap<>();
Map<String, String> db = new HashMap<>(Map.of("u1", "old"));
int[] reads = {0};
java.util.function.Function<String, String> get = k -> cache.computeIfAbsent(k, x -> { reads[0]++; return db.get(x); });
get.apply("u1");
get.apply("u1");
db.put("u1", "new");
String stale = get.apply("u1");
cache.remove("u1");
System.out.println(stale + " " + get.apply("u1") + " " + reads[0]);`, ['old new 2', 'new new 2', 'old old 1', 'old new 4'], 0, 'Without invalidation the cache returns the old value; after removing, it is loaded again.'],
  ['o', `long n = 125;
String abc = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
String s = "";
while (n > 0) { s = abc.charAt((int) (n % 62)) + s; n /= 62; }
System.out.println(s);`, ['12', '21', '125', '1z'], 1, '125 = 2 · 62 + 1, that is, digits 2 and 1.'],
  ['o', `List<Integer> ms = new ArrayList<>(Collections.nCopies(98, 10));
ms.addAll(List.of(2000, 3000));
Collections.sort(ms);
double avg = ms.stream().mapToInt(x -> x).average().orElse(0);
System.out.println(avg + " " + ms.get(49) + " " + ms.get(98));`, ['10.0 10 10', '59.8 59 3000', '2500.0 10 2000', '59.8 10 2000'], 3, 'The mean describes nobody: half have 10 ms, but the slowest percent wait for seconds.'],
  ['o', `int tokens = 3;
String r = "";
for (int second = 0; second < 3; second++) {
    for (int i = 0; i < 2; i++) { if (tokens > 0) { tokens--; r += "+"; } else r += "-"; }
    tokens = Math.min(3, tokens + 1);
}
System.out.println(r);`, ['++++++', '+++---', '+++++-', '++++--'], 2, 'Token bucket: 3 at the start, then one more per second; the sixth request finds it empty.'],
  ['o', `Map<Integer, List<String>> partitions = new TreeMap<>();
for (String e : List.of("a:created", "b:created", "a:paid", "a:shipped", "b:paid")) {
    int p = e.charAt(0) % 2;
    partitions.computeIfAbsent(p, k -> new ArrayList<>()).add(e.substring(2));
}
System.out.println(partitions.get('a' % 2));`, ['[created, paid, shipped]', '[created, created, paid, shipped, paid]', '[paid, created, shipped]', '[created, paid]'], 0, 'The same key goes to the same partition, and there the order is kept.'],
  ['t', 'Monolith or microservices: what do you recommend to a team of six with a new product?', 'A modular monolith: one deployment, one database, but clear modules by business capability, whose boundaries are checked with ArchUnit or Spring Modulith. At the beginning nobody knows the right boundaries; moving code between packages costs minutes, between services weeks. Calls are methods, a transaction is one transaction, and the operation is simple.\nMicroservices pay off when several teams block one another when deploying, parts must scale very differently, or need separate availability. They cost network errors, distributed data, tracing, contracts and a platform. If a module later needs to be separated, the clean boundary is already there; the strangler pattern moves it step by step. The worst result is a distributed monolith, whose services can only be deployed together.'],
  ['t', 'You save an order and want to publish an event. How do you make sure that both or neither happens?', 'The database and the broker have no common transaction. Save, then send: a crash in between loses the event. Send, then save: the event reports an order that does not exist. Sending within @Transactional does not help either, since the commit may still fail.\nThe solution is the transactional outbox: in the same local transaction I write the order and a row in the outbox table. A relay, by polling with SKIP LOCKED or through change data capture with Debezium, sends the rows and marks them as done. If it crashes between the two, it sends again: at least once. So each event has an id, and consumers are idempotent, for example with a table of processed ids in the same transaction as their effect. The key is the order id, so that the order is kept per order.'],
  ['t', 'What is a saga? Explain using an order with payment and shipping.', 'A business process across several services, each with its own database, so that no common transaction exists. The saga divides it into local transactions: create the order, reserve stock, charge the payment, commission shipping. If a step fails, the preceding ones are compensated in reverse: refund, release stock, cancel the order.\nCompensation is not a rollback: others may have seen the intermediate state. So orders have visible states such as PENDING, and steps are idempotent, because messages may come twice. Steps that cannot be compensated, such as sending a parcel, come last. With choreography services react to each other’s events, good for two or three steps; with orchestration one component controls the flow and knows its state, clearer for more. Two-phase commit is avoided, as it blocks and all must be available.'],
  ['t', 'A service on which you depend becomes slow. What happens, and how do you protect yourself?', 'Slow is more dangerous than broken. My threads wait, the pool fills up, requests that do not need this service wait as well, and finally my service appears dead to its callers: a cascading failure. First, a timeout on every call, for connecting and reading, a little above the p99 of the callee and within the total time the user is given.\nThen retries, only for temporary errors and idempotent calls, two or three with exponential backoff and jitter, at only one level. A circuit breaker rejects at once after many errors and tests later with a few calls. A bulkhead limits how many threads this dependency may occupy. And a business answer to failure: an older value from the cache, the page without recommendations. All of it with metrics and alarms, and tested by deliberately causing latency.'],
  ['t', 'Design a URL shortener. Give the most important decisions.', 'Requirements: shorten, forward, optional expiry and click statistics; reading to writing 100 to 1. With 100 million new links a year, that is 3 per second in writing and a few hundred in reading: small. API: POST /urls returns 201 with the code, GET /{code} returns 302 with Location.\nCodes: seven Base62 characters, 3.5 trillion possibilities. I generate them from a counter whose ranges are allotted to instances in blocks of 1,000: no collision, no central bottleneck. If codes must not be guessable, I shuffle the number bijectively. Storage: code as the primary key, PostgreSQL is enough at first, a key-value store for very large amounts. A Redis cache answers most reads. Clicks go through Kafka to the statistics, so forwarding does not wait. Also: rate limit, check for malicious targets, 404 and 410 for expired links.'],
  ['t', 'SQL or NoSQL: how do you decide?', 'By the access patterns, not by fashion. I ask: which queries, which relationships, how much and how fast does it grow, what consistency is needed? A relational database is my starting point: joins, transactions, constraints, flexible queries, also JSON columns, and a single PostgreSQL carries many thousands of requests per second.\nNoSQL when a clear requirement speaks for it: a key-value store such as Redis or DynamoDB for access by key with the lowest latency; a document store when whole documents are read and the structure varies; a wide-column store such as Cassandra for a very high write rate with known queries; a search engine for full text; a graph for deep relationships. The price is usually fewer transactions, duplicate data and queries that must be known beforehand. Several together are possible, with one leading source and the others filled by events.'],
  ['t', 'How do you proceed if a system has to handle ten times the load?', 'First measure: where is the bottleneck today? Traces and metrics show whether CPU, database, pool or a remote call is the limit. Often an index, removing N+1 or a smaller response brings a factor of ten on its own. Then the cheap levers: CDN for static content, a cache for frequent reads, with a plan for invalidation and failure.\nServices are stateless and grow by number behind the load balancer, but I check that the connection pools together do not exceed the database’s limit. Work that does not have to be done at once goes into a queue, which also smooths out peaks. In the database: read replicas for reads that tolerate a delay, partitions, separation of large areas, and only at the end sharding with a well-chosen key. After each step a load test, and rate limits as protection, since the limit always exists somewhere.'],
  ['t', 'How do you prevent two people from booking the same seat, although paying takes five minutes?', 'No database lock for five minutes: it would occupy a connection per customer and block others. Instead a reservation with an expiry date as a business state. A conditional update sets the seat to HELD with user and held_until, only if it is FREE or an expired reservation. The database executes it atomically; the number of changed rows says who has won, also with many instances.\nAfter payment a second conditional update sets it to SOLD, only if the reservation still belongs to this user. If the payment confirmation comes late and the seat is gone, a refund is triggered automatically. The payment itself has an idempotency key. Expired reservations need no job, as the condition covers them; a job only tidies up. For the rush at the start of sales there is a waiting room in front, and the seat map may be a few seconds old.'],
  ['t', 'Explain the CAP theorem with an example. Why is “two out of three” misleading?', 'CAP concerns distributed data: consistency here means that every read sees the latest write (linearizability), availability that every reachable node answers, partition tolerance that the system continues although nodes cannot reach one another. Partitions happen in any network, so P is not a choice. The choice is only: if there is a partition, do I refuse answers, or do I give possibly old ones?\nAn account balance: better refuse, CP, for example etcd or a database with synchronous replication and a majority. A shopping cart or likes: better answer and merge later, AP, such as Cassandra with weak settings. Without a partition both are possible, and then the interesting choice is latency versus consistency, which PACELC adds. And it is not decided per system, but per operation.'],
  ['t', 'What belongs to observability? How do you find the cause of a slow request across six services?', 'Three signals. Metrics are cheap numbers over time: rate, errors, duration as percentiles, saturation of pools; alarms are based on them, preferably on SLOs, that is, what users feel. Traces show the path of one request with the duration of every step. Logs contain the details, structured as JSON with a trace id.\nThe search: the alarm says p99 over 2 seconds. In the metric I see since when and at which endpoint, and compare with deployments. An example trace shows the six services as bars: 1.8 of 2 seconds in the inventory service, in 60 individual queries. With the trace id I find the logs of exactly this request. Cause: N+1 after yesterday’s release. I roll back, then repair it and add a test. For this, OpenTelemetry passes the traceparent header through all calls, including Kafka messages. No personal data in the logs.'],
  ['c', 'Circuit breaker', 'Write `class Breaker` with the constructor `(int maxFailures, long openMillis, java.util.function.LongSupplier clock)` and `<T> T call(java.util.function.Supplier<T> s, T fallback)`. After `maxFailures` failures **in a row** it opens: `s` is not called, `fallback` is returned. After `openMillis` one test call is allowed: success closes it, failure opens it again. If a call fails, `fallback` is returned too.', `class Breaker {
    Breaker(int maxFailures, long openMillis, java.util.function.LongSupplier clock) { }
    <T> T call(java.util.function.Supplier<T> s, T fallback) {
        try { return s.get(); } catch (RuntimeException e) { return fallback; }
    }
}`, `long[] now = {0};
int[] calls = {0};
Breaker b = new Breaker(2, 100, () -> now[0]);
java.util.function.Supplier<String> bad = () -> { calls[0]++; throw new IllegalStateException(); };
java.util.function.Supplier<String> good = () -> { calls[0]++; return "ok"; };
checkEq("fb", b.call(bad, "fb"), "first failure");
checkEq("ok", b.call(good, "fb"), "success resets");
b.call(bad, "fb");
checkEq("ok", b.call(good, "fb"), "one failure does not open it");
b.call(bad, "fb");
b.call(bad, "fb");
calls[0] = 0;
checkEq("fb", b.call(good, "fb"), "open");
checkEq(0, calls[0], "the service is not called");
now[0] = 99;
b.call(good, "fb");
checkEq(0, calls[0], "still open");
now[0] = 100;
checkEq("fb", b.call(bad, "fb"), "test call fails");
checkEq(1, calls[0], "exactly one test call");
b.call(good, "fb");
checkEq(1, calls[0], "open again");
now[0] = 200;
checkEq("ok", b.call(good, "fb"), "test call succeeds");
b.call(bad, "fb");
checkEq("ok", b.call(good, "fb"), "closed: one failure is harmless");`, `class Breaker {
    private final int maxFailures;
    private final long openMillis;
    private final java.util.function.LongSupplier clock;
    private int failures;
    private boolean open;
    private long openedAt;
    Breaker(int maxFailures, long openMillis, java.util.function.LongSupplier clock) {
        this.maxFailures = maxFailures;
        this.openMillis = openMillis;
        this.clock = clock;
    }
    synchronized <T> T call(java.util.function.Supplier<T> s, T fallback) {
        if (open && clock.getAsLong() - openedAt < openMillis) return fallback;
        try {
            T r = s.get();
            failures = 0;
            open = false;
            return r;
        } catch (RuntimeException e) {
            if (open || ++failures >= maxFailures) { open = true; openedAt = clock.getAsLong(); failures = 0; }
            return fallback;
        }
    }
}`],
  ['c', 'Saga with compensation', 'Write `class Saga` with `Saga step(String name, Runnable action, Runnable undo)` (chainable) and `java.util.List<String> run()`: executes the steps in order and logs `name`. If an action throws, it logs `name failed`, calls the `undo` of the **successful** steps in reverse order (`undo name`), and ends. If an `undo` throws, log `undo name failed` and go on with the others.', `class Saga {
    Saga step(String name, Runnable action, Runnable undo) { return this; }
    java.util.List<String> run() { return new java.util.ArrayList<>(); }
}`, `int[] stock = {5}, money = {100};
Runnable none = () -> { };
Runnable boom = () -> { throw new IllegalStateException(); };
Saga ok = new Saga().step("reserve", () -> stock[0]--, () -> stock[0]++).step("pay", () -> money[0] -= 30, () -> money[0] += 30);
checkEq(List.of("reserve", "pay"), ok.run(), "success");
checkEq(4, stock[0], "stock reserved");
checkEq(70, money[0], "paid");
Saga bad = new Saga().step("reserve", () -> stock[0]--, () -> stock[0]++).step("pay", () -> money[0] -= 30, () -> money[0] += 30).step("ship", boom, none).step("mail", none, none);
checkEq(List.of("reserve", "pay", "ship failed", "undo pay", "undo reserve"), bad.run(), "compensated in reverse");
checkEq(4, stock[0], "stock released");
checkEq(70, money[0], "refunded");
checkEq(List.of("a", "b", "c failed", "undo b failed", "undo a"), new Saga().step("a", none, none).step("b", none, boom).step("c", boom, none).run(), "undo fails: go on");
checkEq(List.of("x failed"), new Saga().step("x", boom, none).run(), "first step");
checkEq(List.of(), new Saga().run(), "empty");`, `class Saga {
    private record Step(String name, Runnable action, Runnable undo) { }
    private final java.util.List<Step> steps = new java.util.ArrayList<>();

    Saga step(String name, Runnable action, Runnable undo) { steps.add(new Step(name, action, undo)); return this; }

    java.util.List<String> run() {
        java.util.List<String> log = new java.util.ArrayList<>();
        java.util.Deque<Step> done = new java.util.ArrayDeque<>();
        for (Step s : steps) {
            try {
                s.action().run();
                log.add(s.name());
                done.push(s);
            } catch (RuntimeException e) {
                log.add(s.name() + " failed");
                while (!done.isEmpty()) {
                    Step d = done.pop();
                    try { d.undo().run(); log.add("undo " + d.name()); }
                    catch (RuntimeException again) { log.add("undo " + d.name() + " failed"); }
                }
                break;
            }
        }
        return log;
    }
}`],
  ['c', 'Holding a seat', 'Write `class Seats` with the constructor `(long holdMillis, java.util.function.LongSupplier clock)`: `boolean hold(int seat, String user)` succeeds if the seat is free or the reservation has expired (`now >= until`) or belongs to the same user (extends it); `boolean pay(int seat, String user)` sells it only if the user’s reservation is still valid; `String owner(int seat)` returns the buyer or `null`. Safe for several threads.', `class Seats {
    private final java.util.Map<Integer, String> held = new java.util.HashMap<>();
    Seats(long holdMillis, java.util.function.LongSupplier clock) { }
    boolean hold(int seat, String user) { return held.putIfAbsent(seat, user) == null; }
    boolean pay(int seat, String user) { return true; }
    String owner(int seat) { return held.get(seat); }
}`, `long[] now = {0};
Seats s = new Seats(300, () -> now[0]);
check(s.hold(1, "asha"), "free");
check(!s.hold(1, "ben"), "held by another");
checkEq(null, s.owner(1), "held is not sold");
check(!s.pay(1, "ben"), "not his reservation");
now[0] = 200;
check(s.hold(1, "asha"), "same user extends");
now[0] = 499;
check(!s.hold(1, "ben"), "extended to 500");
now[0] = 500;
check(!s.pay(1, "asha"), "too late: expired");
check(s.hold(1, "ben"), "expired: free again");
check(!s.pay(1, "asha"), "belongs to ben now");
check(s.pay(1, "ben"), "sold");
checkEq("ben", s.owner(1), "buyer");
now[0] = 10_000;
check(!s.hold(1, "asha"), "sold seats never become free");
check(!s.pay(1, "ben"), "do not pay twice");
check(!s.pay(2, "asha"), "never held");
java.util.concurrent.atomic.AtomicInteger won = new java.util.concurrent.atomic.AtomicInteger();
List<Thread> ts = new ArrayList<>();
for (int i = 0; i < 8; i++) { String u = "u" + i; ts.add(new Thread(() -> { for (int k = 100; k < 1100; k++) if (s.hold(k, u)) won.incrementAndGet(); })); }
ts.forEach(Thread::start);
for (Thread t : ts) t.join(10_000);
checkEq(1000, won.get(), "one winner per seat");`, `class Seats {
    private record Hold(String user, long until, boolean sold) { }
    private final java.util.Map<Integer, Hold> seats = new java.util.HashMap<>();
    private final long holdMillis;
    private final java.util.function.LongSupplier clock;
    Seats(long holdMillis, java.util.function.LongSupplier clock) { this.holdMillis = holdMillis; this.clock = clock; }

    synchronized boolean hold(int seat, String user) {
        long now = clock.getAsLong();
        Hold h = seats.get(seat);
        if (h != null && (h.sold() || now < h.until() && !h.user().equals(user))) return false;
        seats.put(seat, new Hold(user, now + holdMillis, false));
        return true;
    }
    synchronized boolean pay(int seat, String user) {
        Hold h = seats.get(seat);
        if (h == null || h.sold() || !h.user().equals(user) || clock.getAsLong() >= h.until()) return false;
        seats.put(seat, new Hold(user, h.until(), true));
        return true;
    }
    synchronized String owner(int seat) {
        Hold h = seats.get(seat);
        return h != null && h.sold() ? h.user() : null;
    }
}`, { local: 'real threads' }],
],
'interview-cs-core': [
  ['m', 'What do the threads of a process **not** share?', ['The heap', 'The stack', 'Open files', 'The code'], 1, 'Each thread has its own stack, registers and program counter.'],
  ['m', 'Which scheduling method gives the smallest average waiting time if all jobs arrive together?', ['FCFS', 'Round robin', 'Shortest job first', 'By name'], 2, 'But long jobs can starve if new short ones keep arriving.'],
  ['m', 'What is the difference between a mutex and a binary semaphore?', ['The mutex belongs to the thread that acquired it', 'There is none', 'The semaphore is faster', 'The mutex can count'], 0, 'Any thread may release a semaphore.'],
  ['m', 'Which is **not** one of the four conditions for a deadlock?', ['Hold and wait', 'Circular wait', 'Mutual exclusion', 'Starvation'], 3, 'The fourth is: no preemption.'],
  ['m', 'Which condition does a fixed order of locks remove?', ['Mutual exclusion', 'Circular wait', 'No preemption', 'None'], 1, 'If everyone acquires A before B, no circle can form.'],
  ['m', 'What does it mean if Banker’s algorithm reports an “unsafe state”?', ['There is a deadlock', 'A process has crashed', 'A deadlock is possible', 'Memory is full'], 2, 'No order guarantees that all can finish.'],
  ['m', 'What distinguishes paging from segmentation?', ['Pages have a fixed size, segments a logical, variable one', 'Pages are larger', 'Segments are only for code', 'Paging needs no table'], 0, 'Therefore internal against external fragmentation.'],
  ['m', 'What is thrashing?', ['A crash of the disk', 'A deadlock', 'Many threads', 'The system pages more than it calculates'], 3, 'The working sets do not fit into memory.'],
  ['m', 'What does the TLB store?', ['Files', 'Recent translations of virtual to physical addresses', 'Web pages', 'Machine code'], 1, 'Without it each access would need additional accesses to the page table.'],
  ['m', 'On which OSI layer does a router work?', ['2', '4', '3', '7'], 2, 'It forwards packets by IP address.'],
  ['m', 'What are the steps for establishing a TCP connection?', ['SYN, SYN-ACK, ACK', 'ACK, SYN, FIN', 'SYN, ACK', 'HELLO, OK'], 0, 'Both sides confirm the other’s initial sequence number.'],
  ['m', 'Why does HTTP/3 use UDP?', ['Because it needs no security', 'Because TCP is forbidden', 'Because UDP guarantees the order', 'Because QUIC controls streams itself and avoids head-of-line blocking of TCP'], 3, 'A lost packet then only holds up its own stream.'],
  ['m', 'What does flow control protect in TCP?', ['The network', 'The receiver', 'The router', 'The certificate'], 1, 'The window states how much it can still take; congestion control protects the network.'],
  ['m', 'What does a `LEFT JOIN` return for a left row without a partner?', ['Nothing', 'An error', 'The row with `NULL` on the right', 'The row twice'], 2, 'In an INNER JOIN it would be missing.'],
  ['m', 'Which function gives 1, 2, 2, 3 for the salaries 90, 80, 80, 70?', ['`DENSE_RANK`', '`RANK`', '`ROW_NUMBER`', '`COUNT`'], 0, 'RANK leaves a gap: 1, 2, 2, 4.'],
  ['m', 'A table `emp(id, zip, city)`, and the zip code determines the city. Which normal form is violated?', ['First', 'Second', 'None', 'Third'], 3, 'A transitive dependence: id → zip → city.'],
  ['m', 'Why does `WHERE id NOT IN (SELECT x …)` sometimes return no rows?', ['`NOT IN` is not standard', 'The subquery contains a `NULL`', 'The index is missing', 'Too many rows'], 1, 'The comparison with NULL is unknown, so the condition is never true.'],
  ['m', 'You read the same row twice in one transaction and get different values. What is that called?', ['Dirty read', 'Phantom read', 'Non-repeatable read', 'Lost update'], 2, 'Repeatable read prevents it.'],
  ['m', 'There is an index on `(last_name, first_name)`. Which query benefits least from it?', ['`WHERE first_name = ?`', '`WHERE last_name = ?`', '`WHERE last_name = ? AND first_name = ?`', '`ORDER BY last_name`'], 0, 'As in a phone book: searching by first name alone does not help.'],
  ['m', 'What is filtered by `HAVING`?', ['Rows before grouping', 'Columns', 'Tables', 'Groups after grouping'], 3, 'WHERE runs earlier and does not know any aggregates.'],
  ['o', `int[] burst = {6, 2, 4};
int start = 0, wait = 0;
for (int b : burst) { wait += start; start += b; }
int fcfs = wait;
Arrays.sort(burst);
start = 0; wait = 0;
for (int b : burst) { wait += start; start += b; }
System.out.println(fcfs + " " + wait);`, ['12 12', '14 8', '8 14', '18 12'], 1, 'FCFS: 0 + 6 + 8 = 14. SJF: 0 + 2 + 6 = 8.'],
  ['o', `Deque<Integer> frames = new ArrayDeque<>();
int faults = 0;
for (int p : new int[]{1, 2, 3, 1, 4, 1}) {
    if (frames.contains(p)) continue;
    faults++;
    if (frames.size() == 3) frames.removeFirst();
    frames.addLast(p);
}
System.out.println(faults + " " + frames);`, ['4 [2, 3, 4]', '4 [1, 3, 4]', '5 [3, 4, 1]', '6 [4, 1]'], 2, 'FIFO removes page 1 although it was just used; it is needed again right away.'],
  ['o', `LinkedHashMap<Integer, Integer> frames = new LinkedHashMap<>(16, 0.75f, true);
int faults = 0;
for (int p : new int[]{1, 2, 3, 1, 4, 1}) {
    if (frames.get(p) != null) continue;
    faults++;
    if (frames.size() == 3) frames.remove(frames.keySet().iterator().next());
    frames.put(p, p);
}
System.out.println(faults + " " + frames.keySet());`, ['4 [3, 4, 1]', '5 [3, 4, 1]', '4 [1, 2, 4]', '6 [4, 1]'], 0, 'LRU removes page 2, since page 1 was used more recently: one fault fewer than FIFO.'],
  ['o', `java.util.concurrent.Semaphore s = new java.util.concurrent.Semaphore(1);
s.acquire();
s.release();
s.release();
System.out.println(s.availablePermits() + " " + s.tryAcquire(2));`, ['1 false', '0 false', 'An exception', '2 true'], 3, 'A semaphore has no owner and no upper limit: an extra release adds a permit.'],
  ['o', `java.util.concurrent.locks.ReentrantLock lock = new java.util.concurrent.locks.ReentrantLock();
Thread t = new Thread(lock::lock);
t.start();
t.join();
try { lock.unlock(); System.out.println("unlocked"); }
catch (IllegalMonitorStateException e) { System.out.println("not the owner"); }`, ['unlocked', 'not the owner', 'It hangs', 'NullPointerException'], 1, 'A mutex may only be released by the thread that acquired it.'],
  ['o', `int page = 4096;
int address = 10_000;
System.out.println(address / page + " " + address % page);`, ['2 1808', '3 904', '2 4096', '1 5904'], 0, 'Page number 2, offset 10,000 − 8,192 = 1,808.'],
  ['o', `Map<Integer, String> dept = Map.of(1, "IT", 2, "HR");
Map<String, Integer> emp = new TreeMap<>(Map.of("Asha", 1, "Ben", 9));
List<String> inner = new ArrayList<>(), left = new ArrayList<>();
emp.forEach((n, d) -> {
    if (dept.containsKey(d)) inner.add(n + "-" + dept.get(d));
    left.add(n + "-" + dept.get(d));
});
System.out.println(inner + " " + left);`, ['[Asha-IT] [Asha-IT]', '[Asha-IT, Ben-null] [Asha-IT]', '[Asha-IT] [Asha-IT, Ben-null]', '[Asha-IT, HR] [Asha-IT, Ben-null]'], 2, 'INNER leaves out Ben, LEFT keeps him with null.'],
  ['o', `List<Integer> salaries = List.of(90, 90, 70, 60);
Integer second = salaries.stream().distinct().sorted(Comparator.reverseOrder()).skip(1).findFirst().orElse(null);
Integer wrong = salaries.stream().sorted(Comparator.reverseOrder()).skip(1).findFirst().orElse(null);
System.out.println(second + " " + wrong);`, ['90 90', '60 70', '70 70', '70 90'], 3, 'Without DISTINCT a tie at the top returns the highest again.'],
  ['o', `Map<String, String> waitsFor = Map.of("T1", "T2", "T2", "T3", "T3", "T1");
String t = "T1";
int steps = 0;
do { t = waitsFor.get(t); steps++; } while (t != null && !t.equals("T1"));
System.out.println(t == null ? "free" : "cycle of " + steps);`, ['cycle of 3', 'free', 'cycle of 2', 'cycle of 1'], 0, 'A cycle in the wait graph is a deadlock; this is how databases and the JVM detect it.'],
  ['o', `int bits = 26;
long hosts = (1L << (32 - bits)) - 2;
System.out.println(hosts);`, ['64', '62', '26', '254'], 1, 'A /26 network has 64 addresses, minus the network and broadcast addresses.'],
  ['o', `int time = 0, slice = 2;
Deque<int[]> q = new ArrayDeque<>(List.of(new int[]{1, 3}, new int[]{2, 2}, new int[]{3, 1}));
StringBuilder sb = new StringBuilder();
while (!q.isEmpty()) {
    int[] p = q.poll();
    int run = Math.min(slice, p[1]);
    time += run;
    p[1] -= run;
    if (p[1] > 0) q.add(p); else sb.append("P").append(p[0]).append("@").append(time).append(" ");
}
System.out.println(sb.toString().trim());`, ['P1@3 P2@5 P3@6', 'P3@1 P2@3 P1@6', 'P2@4 P3@5 P1@6', 'P1@2 P2@4 P3@5'], 2, 'P1 runs 2 and has to queue again; P2 finishes at 4, P3 at 5, P1 at 6.'],
  ['o', `import java.sql.*;
public class Main {
    public static void main(String[] args) throws SQLException {
        try (Connection c = DriverManager.getConnection("jdbc:h2:mem:q1"); Statement s = c.createStatement()) {
            s.execute("CREATE TABLE t(a INT)");
            s.execute("INSERT INTO t VALUES (1), (NULL), (3)");
            ResultSet r = s.executeQuery("SELECT COUNT(*), COUNT(a), SUM(a), AVG(a) FROM t WHERE a <> 1 OR a IS NULL");
            r.next();
            System.out.println(r.getInt(1) + " " + r.getInt(2) + " " + r.getInt(3) + " " + r.getInt(4));
        }
    }
}`, ['2 2 3 1', '1 1 3 3', '3 2 4 2', '2 1 3 3'], 3, 'COUNT(*) counts rows, COUNT(a), SUM and AVG ignore NULL.', { lib: 'Spring JDBC 7.1 (spring-tx, H2)' }],
  ['t', 'What is a deadlock? Give the conditions, an example, and how you prevent it in Java.', 'Two or more threads wait for each other in a circle, and none can go on. Example: a transfer from A to B locks A and then B, another from B to A locks B and then A. If each has taken its first lock, both wait for ever.\nFour conditions must hold at once: mutual exclusion, hold and wait, no preemption, circular wait. It is enough to break one. Usually the circle: always acquire locks in the same order, for example by the smaller account number. Or hold and wait: tryLock with a timeout, release everything on failure and try again after a random pause. It is best not to need two locks at all. In the JVM a thread dump with jcmd Thread.print names the threads and the locks. Databases detect the cycle themselves and abort a transaction, which the application repeats.'],
  ['t', 'Explain virtual memory, paging and what happens on a page fault.', 'Every process sees its own contiguous address space, regardless of the physical memory. It is divided into pages of usually 4 KB, the RAM into frames of the same size. The page table maps one to the other, and the TLB in the processor stores recent translations, so that not every access needs additional ones.\nIf the page is not in memory, the processor triggers a page fault. The kernel checks whether the address is valid (otherwise segmentation fault), looks for a free frame or evicts a page, writes it back if it was changed, loads the needed one, updates the table and repeats the instruction. That takes far longer than a memory access. If it happens constantly, we speak of thrashing. For Java this means: the heap must fit into RAM, since the garbage collector touches it all, and with swapping the pauses become extremely long.'],
  ['t', 'TCP or UDP: explain the differences and when you would choose which.', 'TCP establishes a connection with a three-way handshake, numbers the bytes, has them confirmed, repeats what was lost and delivers in order. It adapts to the receiver, flow control, and to the network, congestion control. The price is a round trip at the start and waiting for lost segments, although later ones are already there.\nUDP sends individual datagrams without a connection, order or repetition; the header has only 8 bytes. I choose TCP when everything must arrive: web, database, files, email. UDP when current is more important than complete, such as calls, games and live video, or for short questions like DNS. And if I want to build my own reliability on top: QUIC, the basis of HTTP/3, does so per stream, so a lost packet does not hold up all of them. In Java these are Socket and DatagramSocket.'],
  ['t', 'What happens when you enter https://shop.example in the browser? Go through the layers.', 'The browser looks for the address: its own cache, the operating system, then the resolver, which asks root, TLD and authoritative servers if necessary. With the IP it establishes a TCP connection to port 443: SYN, SYN-ACK, ACK. The TLS handshake follows: the server proves its identity with a certificate, both derive a symmetric key. With HTTP/3 the two are combined in QUIC.\nThen the HTTP request is sent, split into segments, packed into IP packets and forwarded by routers. A load balancer passes it on to an instance, where a thread processes it, usually with a query to a cache or a database. The response has a status, headers and HTML. The browser builds the DOM, loads CSS, JavaScript and images, many of them from a CDN, over the same connection, and renders. Each step has a cache, and each may fail, which is why timeouts exist.'],
  ['t', 'Find the second-highest salary. Show several ways and discuss their weaknesses.', 'First I ask: with ties, does the second-highest different value count? And what should come if there is none?\nWay one: SELECT MAX(salary) FROM emp WHERE salary < (SELECT MAX(salary) FROM emp). Correct with ties, NULL if there is none, but it cannot be generalised to the n-th. Way two: SELECT DISTINCT salary … ORDER BY salary DESC LIMIT 1 OFFSET 1. Short and general; without DISTINCT it is wrong with ties, and it returns no row instead of NULL if there is none. Way three: DENSE_RANK() OVER (ORDER BY salary DESC) in a subquery and r = 2 outside. It returns all employees with that salary and, with PARTITION BY dept_id, also per department. I would choose this one. RANK would skip the 2 with two in first place, ROW_NUMBER would return one of them. An index on salary helps.'],
  ['t', 'Explain the first three normal forms with one example. When do you denormalise?', 'Starting point: order_item(order_id, products, customer_zip, customer_city) with several products in one cell. First normal form: one value per cell, so one row per product, key (order_id, product_id). Second: no column may depend on only part of the key. The product name depends only on product_id, the customer only on order_id; both get tables of their own.\nThird: no dependence between non-key columns. In customer(id, zip, city) the city follows from the zip code; strictly speaking it goes into a table of its own. The purpose: every fact in one place, no contradictions on change. I denormalise deliberately, for measured reasons: a stored total, a read model for reports. And sometimes it is not even redundancy: the price at the time of the order belongs in the order item, because it is a different fact from today’s price.'],
  ['t', 'What does ACID mean? Which anomalies do the isolation levels allow?', 'Atomicity: all or nothing. Consistency: from one valid state to another; constraints hold. Isolation: concurrent transactions do not disturb one another. Durability: what is committed survives a crash, through the write-ahead log. Example: a transfer debits and credits, or neither.\nRead uncommitted allows dirty reads, that is, uncommitted data. Read committed prevents these, but the same row can be different on the second read. Repeatable read keeps rows already read stable; by the standard phantoms remain possible, that is, new rows for the same condition. Serializable behaves as if they ran one after the other, with waiting or aborts. PostgreSQL and Oracle use read committed by default, InnoDB repeatable read. In addition there is the lost update with read-modify-write, against which a version column, FOR UPDATE or an atomic UPDATE helps.'],
  ['t', 'How does a database index work? When does it not help or even harm?', 'Mostly a B+ tree: sorted keys in wide nodes, so that even for millions of rows three or four levels are enough. The leaves are linked, so ranges and sorting are fast too. Instead of reading the whole table, the database goes down the tree and fetches the matching rows. If all needed columns are in the index, it does not even need the table (covering index).\nIt does not help with a function on the column, LIKE with a leading %, a composite index without its first column, or if a large part of the rows matches anyway; then the full scan is cheaper. It does harm on writing, because every insertion maintains all indexes, and it takes up space. So I create indexes for the real queries, check with EXPLAIN whether they are used, and remove unused ones. Foreign keys need one in many databases, since it is not created automatically.'],
  ['t', 'What are stored procedures and triggers? Would you use them in a Java project?', 'A stored procedure is a program in the database that is called explicitly, with parameters, control flow and transactions. A trigger runs automatically on INSERT, UPDATE or DELETE. Advantages: close to the data, few round trips, they take effect for every application, and rights can be granted on the procedure only.\nDisadvantages: business logic spread over two places, harder to test, version and debug, dependent on one manufacturer, and triggers have an invisible effect: someone looks for hours for why a column changes. In a Java project I therefore keep the logic in the services. I use triggers at most for audit tables, if several applications write, and procedures for mass processing for which moving millions of rows to the application makes no sense. Then the scripts go into Flyway or Liquibase, and the tests run with Testcontainers.'],
  ['t', 'Compare the scheduling algorithms. What does your operating system use, and how do virtual threads fit in?', 'FCFS runs in order of arrival; simple, but a long job holds up all the short ones. SJF takes the shortest and has the minimal average waiting time, but requires the durations to be known and lets long ones starve. Priorities have the same problem, against which ageing helps. Round robin gives everybody a slice in turn: good response times, with more context switches; slices that are too small cost a lot, too large ones become FCFS.\nReal systems mix: several queues, dynamic priorities, preemption. Linux used CFS for a long time, which distributes CPU time fairly, and since version 6.6 EEVDF. Platform threads in Java are scheduled by the operating system. Virtual threads are scheduled by the JVM on a few carrier threads; when they block, they are unmounted. They are not preempted by time slice, which is why they are suited to waiting, not to long calculations.'],
  ['c', 'Page faults', 'Write `class Pages` with `static int fifo(int frames, int... refs)` and `static int lru(int frames, int... refs)`: number of page faults with initially empty memory.', `class Pages {
    static int fifo(int frames, int... refs) { return refs.length; }
    static int lru(int frames, int... refs) { return refs.length; }
}`, `int[] belady = {1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5};
checkEq(9, Pages.fifo(3, belady), "FIFO, 3 frames");
checkEq(10, Pages.fifo(4, belady), "FIFO, 4 frames: Belady");
checkEq(10, Pages.lru(3, belady), "LRU, 3 frames");
checkEq(8, Pages.lru(4, belady), "LRU, 4 frames");
int[] book = {7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1};
checkEq(15, Pages.fifo(3, book), "textbook, FIFO");
checkEq(12, Pages.lru(3, book), "textbook, LRU");
checkEq(1, Pages.lru(1, 5, 5, 5), "the same page");
checkEq(3, Pages.fifo(1, 1, 2, 1), "one frame");
checkEq(0, Pages.lru(3), "no accesses");`, `class Pages {
    static int fifo(int frames, int... refs) { return run(false, frames, refs); }
    static int lru(int frames, int... refs) { return run(true, frames, refs); }
    private static int run(boolean accessOrder, int frames, int[] refs) {
        var memory = new java.util.LinkedHashMap<Integer, Boolean>(16, 0.75f, accessOrder);
        int faults = 0;
        for (int p : refs) {
            if (memory.get(p) != null) continue;
            faults++;
            if (memory.size() == frames) memory.remove(memory.keySet().iterator().next());
            memory.put(p, true);
        }
        return faults;
    }
}`],
  ['c', 'Banker’s algorithm', 'Write `class Banker` with `static boolean safe(int[] available, int[][] allocated, int[][] max)`: is there an order in which all processes can finish? And `static boolean grant(int[] available, int[][] allocated, int[][] max, int p, int[] request)`: may the request of process `p` be granted (does not exceed its need or what is available, and the state afterwards is safe)? Do not change the arrays.', `class Banker {
    static boolean safe(int[] available, int[][] allocated, int[][] max) { return true; }
    static boolean grant(int[] available, int[][] allocated, int[][] max, int p, int[] request) { return true; }
}`, `int[] av = {3, 3, 2};
int[][] al = {{0, 1, 0}, {2, 0, 0}, {3, 0, 2}, {2, 1, 1}, {0, 0, 2}};
int[][] mx = {{7, 5, 3}, {3, 2, 2}, {9, 0, 2}, {2, 2, 2}, {4, 3, 3}};
check(Banker.safe(av, al, mx), "textbook: safe");
checkEq("[3, 3, 2]", Arrays.toString(av), "array unchanged");
check(!Banker.safe(new int[]{1, 0, 0}, al, mx), "too little available");
check(Banker.grant(av, al, mx, 1, new int[]{1, 0, 2}), "P1 (1,0,2) can be granted");
checkEq("[2, 0, 0]", Arrays.toString(al[1]), "allocation unchanged");
check(!Banker.grant(av, al, mx, 4, new int[]{3, 3, 1}), "more than its need");
check(!Banker.grant(av, al, mx, 0, new int[]{4, 0, 0}), "more than is available");
int[] av2 = {2, 3, 0};
int[][] al2 = {{0, 1, 0}, {3, 0, 2}, {3, 0, 2}, {2, 1, 1}, {0, 0, 2}};
check(!Banker.grant(av2, al2, mx, 0, new int[]{0, 2, 0}), "available, but unsafe afterwards");
check(Banker.safe(new int[]{0}, new int[][]{{1}}, new int[][]{{1}}), "already has everything");`, `class Banker {
    static boolean safe(int[] available, int[][] allocated, int[][] max) {
        int[] free = available.clone();
        boolean[] done = new boolean[max.length];
        int finished = 0;
        for (boolean progress = true; progress; ) {
            progress = false;
            for (int p = 0; p < max.length; p++) {
                if (done[p]) continue;
                boolean fits = true;
                for (int r = 0; r < free.length; r++) fits &= max[p][r] - allocated[p][r] <= free[r];
                if (!fits) continue;
                for (int r = 0; r < free.length; r++) free[r] += allocated[p][r];
                done[p] = progress = true;
                finished++;
            }
        }
        return finished == max.length;
    }
    static boolean grant(int[] available, int[][] allocated, int[][] max, int p, int[] request) {
        int[] free = available.clone();
        int[][] after = allocated.clone();
        after[p] = allocated[p].clone();
        for (int r = 0; r < free.length; r++) {
            if (request[r] > max[p][r] - allocated[p][r] || request[r] > free[r]) return false;
            free[r] -= request[r];
            after[p][r] += request[r];
        }
        return safe(free, after, max);
    }
}`],
  ['c', 'Salary ranking', 'Write `class Ranking` with `static java.util.Map<String, java.util.List<String>> nth(java.util.List<String[]> rows, int n)`; each row is `{name, department, salary}`. The result contains, for each department (sorted), the names (sorted) with the **n-th highest different** salary, like `DENSE_RANK`. Departments without an n-th salary are missing.', `class Ranking {
    static java.util.Map<String, java.util.List<String>> nth(java.util.List<String[]> rows, int n) { return java.util.Map.of(); }
}`, `List<String[]> rows = List.of(
    new String[]{"Asha", "IT", "90"}, new String[]{"Ben", "IT", "90"}, new String[]{"Chen", "IT", "70"},
    new String[]{"Zoe", "IT", "70"}, new String[]{"Eva", "IT", "100"}, new String[]{"Dina", "HR", "60"}, new String[]{"Ali", "HR", "9"});
checkEq("{HR=[Dina], IT=[Eva]}", Ranking.nth(rows, 1).toString(), "highest");
checkEq("{HR=[Ali], IT=[Asha, Ben]}", Ranking.nth(rows, 2).toString(), "second: compare as numbers");
checkEq("{IT=[Chen, Zoe]}", Ranking.nth(rows, 3).toString(), "third: HR is missing");
checkEq("{}", Ranking.nth(rows, 4).toString(), "none");
checkEq("{}", Ranking.nth(List.of(), 1).toString(), "empty");`, `import java.util.*;

class Ranking {
    static Map<String, List<String>> nth(List<String[]> rows, int n) {
        Map<String, TreeMap<Integer, List<String>>> bySalary = new TreeMap<>();
        for (String[] r : rows)
            bySalary.computeIfAbsent(r[1], d -> new TreeMap<>(Comparator.reverseOrder()))
                    .computeIfAbsent(Integer.parseInt(r[2]), s -> new ArrayList<>()).add(r[0]);
        Map<String, List<String>> result = new TreeMap<>();
        bySalary.forEach((dept, salaries) -> salaries.values().stream().skip(n - 1).findFirst()
                .ifPresent(names -> result.put(dept, names.stream().sorted().toList())));
        return result;
    }
}`],
],
'career-portfolio': [
  ['m', 'What makes a portfolio project convincing?', ['As many technologies as possible', 'It is finished, starts easily, and you can justify the decisions', 'It is a clone of a well-known shop', 'It has many stars'], 1, 'The conversation is about your decisions, not about the list of technologies.'],
  ['m', 'Which section of a README is most valuable for an interview?', ['The list of all annotations', 'The licence', 'The decisions with reasons and price', 'The badges'], 2, 'It leads the interviewer to a subject you have chosen.'],
  ['m', 'You did not measure the effect of an improvement. What do you write?', ['A visible effect that is true', '“by 40 %”, that sounds realistic', '“significantly, massively”', 'The figure from an article'], 0, 'An invented number collapses at the first follow-up question.'],
  ['m', 'Which is the best beginning of a résumé line?', ['“Responsible for …”', '“Worked with …”', '“Various tasks in …”', '“Built …”'], 3, 'A verb that says what you did.'],
  ['m', 'What is the usual mistake in STAR answers?', ['Too much result', 'Too much situation, too little of your own action', 'Too many numbers', 'Too short'], 1, 'The interviewer wants to know what you did.'],
  ['m', 'Why should you be able to clone and start your own repository in an empty folder?', ['Because of the licence', 'To save space', 'It shows whether the README is complete and nothing depends on your computer', 'GitHub demands it'], 2, 'Missing environment variables and files are noticed immediately.'],
  ['m', 'A password was committed and removed in the next commit. What is right?', ['Change the password; it is still in the history', 'Nothing more, it is gone', 'Make the repository private, that is enough', 'Rename the file'], 0, 'Anybody who has the history has the password: rotate it first, then clean up.'],
  ['m', 'When do new Java feature versions appear?', ['Every three years', 'Each January', 'Irregularly', 'Each March and September'], 3, 'Since Java 10, every six months.'],
  ['m', 'Which are LTS versions?', ['16, 20, 24', '17, 21, 25', '18, 22, 26', 'All of them'], 1, 'Since 17, every two years, always in September.'],
  ['m', 'What is a JEP?', ['A test framework', 'A build tool', 'A proposal describing a change to the JDK', 'A licence'], 2, 'JDK Enhancement Proposal, with motivation and alternatives.'],
  ['m', 'What is a **preview** feature?', ['Complete but not final; must be enabled with `--enable-preview`', 'A bug', 'A feature only for LTS', 'A removed feature'], 0, 'It may still change or disappear, so not for production.'],
  ['m', 'You are asked about a tool you have never used. What is best?', ['Claim that you know it', 'Change the subject', 'Say nothing', 'Say so, and explain what you would expect and how you would find out'], 3, 'Bluffing is noticed at the next question and costs trust.'],
  ['m', 'What do you do on the day of the interview, afterwards?', ['Nothing', 'Write down the questions, above all the ones you could not answer', 'Write to all the interviewers every hour', 'Rewrite the résumé'], 1, 'This is the most precise learning plan you will get.'],
  ['m', 'Which question to the interviewer is **weakest**?', ['“How are code reviews done?”', '“What will the first three months look like?”', '“What does your company do?”', '“What happens in case of a failure at night?”'], 2, 'You should have read that beforehand.'],
  ['m', 'What helps the machine reading of a résumé?', ['One column, usual headings, real text', 'Icons and skill bars', 'Text in images', 'Two columns with tables'], 0, 'Fancy layouts are often read in the wrong order.'],
  ['m', 'The advertisement says “Hibernate”, your résumé says “JPA”, and you have used both. What do you do?', ['Leave it', 'Delete JPA', 'Add ten other frameworks', 'Write “JPA (Hibernate)”'], 3, 'Use the words of the advertisement where they are true.'],
  ['m', 'What applies to numbers from your employer in the résumé?', ['Always publish everything', 'No confidential figures or customer names; relative values if in doubt', 'They are always forbidden', 'Only revenue figures'], 1, 'A quarter of the time says enough without revealing anything.'],
  ['m', 'An AI tool wrote part of your project. What matters in the interview?', ['That you conceal it', 'That it is a lot of code', 'That you understand, have tested and can explain every line', 'Nothing'], 2, 'You are responsible for what you submit, and honest about how it came about.'],
  ['m', 'What is the best use of the last day before the interview?', ['Rest and prepare the organisational side', 'Learn a new framework', 'Solve 50 problems', 'Rewrite the project'], 0, 'New material now only creates uncertainty.'],
  ['m', 'What do you do first when you receive an offer by phone?', ['Accept immediately', 'Claim a higher offer', 'Refuse', 'Thank them and ask for it in writing and for time to think'], 3, 'Then compare the whole package and negotiate with a reason.'],
  ['o', `java.time.YearMonth ten = java.time.YearMonth.of(2018, 3);
System.out.println(ten.plusMonths(6 * (25 - 10)) + " " + ten.plusMonths(6 * (29 - 10)));`, ['2025-03 2027-03', '2025-09 2027-09', '2026-03 2028-03', '2025-09 2028-09'], 1, 'Java 10 appeared in March 2018; since then one version every six months.'],
  ['o', `StringBuilder sb = new StringBuilder();
for (int v = 17; v < 30; v++) if ((v - 17) % 4 == 0) sb.append(v).append(' ');
System.out.println(sb.toString().trim());`, ['17 20 23 26 29', '17 19 21 23 25 27 29', '17 21 25 29', '17 22 27'], 2, 'Every two years, that is, every fourth version, is LTS.'],
  ['o', `double before = 4100, after = 180;
System.out.printf(Locale.ROOT, "%.0f%% less, %.0f times as fast%n", 100 * (before - after) / before, before / after);`, ['96% less, 23 times as fast', '23% less, 96 times as fast', '96% less, 96 times as fast', '4% less, 23 times as fast'], 0, 'Give both values, 4100 → 180 ms; everyone can calculate the rest.'],
  ['o', `double a = 200, b = 100;
double down = 100 * (a - b) / a, up = 100 * (a - b) / b;
System.out.println(down + " " + up);`, ['50.0 50.0', '100.0 50.0', '100.0 100.0', '50.0 100.0'], 3, 'Half the time is twice the throughput: be careful with percentages, the base differs.'],
  ['o', `String line = "Reduced build time from 12 min to 4 min";
var m = java.util.regex.Pattern.compile("from (\\\\d+) \\\\w+ to (\\\\d+)").matcher(line);
System.out.println(m.find() ? Integer.parseInt(m.group(1)) / Integer.parseInt(m.group(2)) + "x" : "no result");`, ['no result', '3x', '12x', '4x'], 1, 'The groups contain 12 and 4.'],
  ['o', `Map<String, Integer> star = new LinkedHashMap<>();
star.put("S+T", 20);
star.put("A", 60);
star.put("R", 20);
int sum = star.values().stream().mapToInt(Integer::intValue).sum();
System.out.println(sum + " s, action " + 100 * star.get("A") / sum + " %");`, ['100 s, action 20 %', '60 s, action 100 %', '100 s, action 60 %', '90 s, action 66 %'], 2, 'More than half of the time belongs to your own action.'],
  ['o', `Map<String, LocalDate> log = new TreeMap<>(Map.of(
    "volatile", LocalDate.of(2026, 12, 1), "N+1", LocalDate.of(2026, 12, 18), "CAP", LocalDate.of(2026, 11, 30)));
LocalDate today = LocalDate.of(2026, 12, 22);
System.out.println(log.entrySet().stream().filter(e -> ChronoUnit.DAYS.between(e.getValue(), today) > 14).map(Map.Entry::getKey).toList());`, ['[CAP, volatile]', '[N+1]', '[volatile, CAP]', '[CAP, N+1, volatile]'], 0, 'Older than two weeks, in the order of the TreeMap: upper case before lower case.'],
  ['o', `List<String> job = List.of("java", "spring", "kafka", "docker");
Set<String> mine = new HashSet<>(List.of("java", "spring", "sql", "docker"));
long hit = job.stream().filter(mine::contains).count();
List<String> gap = job.stream().filter(s -> !mine.contains(s)).toList();
System.out.println(hit + "/" + job.size() + " " + gap);`, ['4/4 []', '3/4 [sql]', '1/4 [kafka]', '3/4 [kafka]'], 3, 'The gap is a learning goal, not a reason to claim it anyway.'],
  ['o', `LocalDate start = LocalDate.of(2026, 12, 22);
System.out.println(start.plusDays(30) + " " + start.plusMonths(1));`, ['2027-01-22 2027-01-22', '2027-01-21 2027-01-22', '2027-01-21 2027-01-21', '2027-01-20 2027-01-22'], 1, 'December has 31 days, so 30 days end one day earlier.'],
  ['o', `List<Integer> ms = new ArrayList<>();
for (int i = 1; i <= 100; i++) ms.add(i <= 95 ? 40 : 900);
Collections.sort(ms);
System.out.println(ms.get(94) + " " + ms.get(98) + " " + ms.stream().mapToInt(x -> x).average().orElse(0));`, ['900 900 83.0', '40 40 40.0', '40 900 83.0', '40 900 470.0'], 2, 'p95 is 40 ms, p99 is 900 ms: state which percentile you are quoting.'],
  ['o', `String s = "Responsible for various things";
System.out.println(s.matches("(?i).*(responsible for|worked with).*") + " " + s.matches("(?i)(responsible for|worked with)"));`, ['true false', 'true true', 'false false', 'false true'], 0, 'matches tests the whole text; without .* only the phrase alone would match.'],
  ['o', `import java.util.*;
public class Main {
    record Win(String what, int before, int after) {
        int factor() { return before / after; }
    }
    public static void main(String[] args) {
        var wins = List.of(new Win("list", 4100, 180), new Win("image", 480, 190), new Win("build", 12, 4));
        System.out.println(wins.stream().max(Comparator.comparingInt(Win::factor)).get().what() + " " + wins.stream().map(Win::factor).toList());
    }
}`, ['image [22, 2, 3]', 'build [22, 3, 3]', 'list [23, 3, 3]', 'list [22, 2, 3]'], 3, 'Integer division truncates: 22.7 becomes 22, 2.5 becomes 2.'],
  ['t', 'Describe your portfolio project in two minutes. Which structure do you use?', 'First one sentence on purpose and users: “A booking service for the courts of our sports club, used by forty members.” Then the architecture in three sentences: Spring Boot with PostgreSQL, one service on purpose since there is no reason for several, deployed as a container. Then the difficult point: two people book the same hour. I explain the solution, a conditional update with a unique constraint, and why I rejected a lock.\nThen the evidence: integration tests with Testcontainers, a test with fifty threads, CI on every push, a small load test with its figures. Finally the honest part: what is missing, and what I would do differently today. So the interviewer has three points for follow-up questions, and I am prepared for all of them. I do not list annotations, and I say clearly which parts came from a template or an AI tool.'],
  ['t', 'How do you find honest numbers for your résumé, and what do you do if there are none?', 'I measure before a change and after it, under the same conditions, and keep both with a date in a file. Sources: load tests with k6 or Gatling, EXPLAIN ANALYZE, Actuator metrics, duration of the pipeline, size of the image, number of tickets. I name the percentile and the environment: “p95, on my laptop, 200 requests per second”. That is less impressive than a figure without context, but it withstands questions.\nIf there was no measurement, I sometimes find traces: old dashboards, tickets, commits. If there is really nothing, I describe a true, visible effect, for example that a manual step was dropped. I do not invent percentages. I also respect confidentiality: no customer names or internal figures, relative values instead. If I was part of a team, I say what my share was.'],
  ['t', 'Tell me about a mistake you made. How do you build up the answer?', 'I choose a real mistake with real consequences that I have repaired, not a hidden strength. Short situation: “I changed a column name in one step. During the rolling update, the old version was still running and threw errors for eight minutes.” Then my action: noticed through the alarm, rolled back, informed the team, wrote down what had happened without assigning blame.\nThen the result and the lesson: I repeated the change with expand and contract, wrote a checklist for migrations and added a test in CI that runs the old version against the new schema. No such case since. The important things are: taking responsibility without excuses or accusing others, a concrete change in the process, and evidence that it works. About twenty seconds for the situation, one minute for the action, twenty seconds for the result. The story must be mine and true, since follow-up questions are certain.'],
  ['t', 'How do you keep your Java knowledge up to date?', 'With a fixed small rhythm instead of a flood of news. Twice a year a version appears; I read the list of JEPs, choose those that concern my work, and try them in JShell or a small project. The motivation and alternatives in a JEP explain why something was built as it is, and that is often worth more than the syntax. I note one sentence for each: what does it replace?\nIn addition the release notes of the libraries I use, Inside Java and the Spring blog. I test what I have read in my project: for example, I tried virtual threads with a load test and saw that afterwards the connection pool was the limit. In the team we discuss a topic now and then. For production I stay on an LTS version and do not use preview features, but I know what is coming. For an interview I can say what 17, 21 and 25 brought and which version my project uses.'],
  ['t', 'You had a disagreement with a colleague about a technical solution. How do you tell this story?', 'Briefly the matter, without judging the person: “My colleague wanted to introduce Kafka, I thought a table with a job was enough.” Then what I did: first asked which problem he wanted to solve; it turned out that he was expecting several more consumers next year. We wrote down both solutions with their costs on one page and agreed on criteria: volume, number of recipients, operating effort.\nA small test showed that the table can handle a hundred times today’s volume. We decided on the table, with an interface that makes a later change possible, and recorded when we would reconsider. Result: finished in one week, and the relationship had improved rather than suffered. If I had lost, I would have supported the decision. Interviewers look for: listening, arguments with data, a decision, no bitterness. That is why I also tell stories in which the other person was right.'],
  ['t', 'What questions do you ask at the end of an interview, and why?', 'Questions whose answers would change my decision. About the work: what would I be working on in the first three months, and how would you see that it is going well? About the process: how does a change get from commit to production, how long does it take, how are reviews done? About operation: who is on call, what did the last major failure teach you? About the team: what is the greatest technical debt, and is there time for it? How do people learn here?\nI choose three or four and adapt them to the person: technical ones to developers, goals to the manager, process and conditions to HR. I do not ask for things that are on the website. The answers show me the culture: whoever talks openly about a failure probably has a good error culture. And I write the answers down, because after the third interview I would mix them up.'],
  ['t', 'What belongs in a good README? Why is it worth the effort?', 'At the top one sentence: what the project does and for whom. Then a picture, a short recording or the link to the running version. Then starting it: prerequisites and one copyable command, ideally docker compose up, plus test data. Then an overview of the architecture with a small diagram.\nThe most important part is the decisions: three to five points in the pattern “X because of Y, the price is Z”. Then how to run the tests, and what is still missing. No long list of technologies, no copied text. It is worth it because it is often the only thing a reviewer reads, in about a minute, and because it determines the questions in the interview. It helps me too: whoever has to justify a decision in writing notices whether there was one. I test it by following it in an empty folder, or I ask a friend to do so.'],
  ['t', 'How do you use AI tools when programming, and how do you answer when asked about it in an interview?', 'Openly and concretely. I use them for drafts, tests, explanations of unfamiliar code and as a second opinion on a design. I do not hand over the responsibility: I read every line, check it against the documentation, run tests and ask about edge cases, for tools confidently invent methods or overlook concurrency. Confidential code and customer data only go into tools approved by the company.\nAn example helps: a tool suggested exists followed by save; I recognised the race, replaced it with a unique constraint and wrote a test with several threads. That shows judgement rather than mere use. During the interview itself I only use such tools if it is expressly allowed, and otherwise I ask. For learning I solve the problem myself first and compare afterwards, because in the interview it is my understanding that is tested.'],
  ['t', 'You have received a rejection after the last round. What do you do?', 'First accept it: a rejection often has reasons that I do not see, such as an internal candidate or a budget. I thank them briefly and ask for one concrete piece of feedback: “Which one thing should I improve?” Often no answer comes, and that is all right.\nThen my own evaluation, while it is fresh: which questions were asked, where did I hesitate, what would the better answer be? These go into my mistakes log with the matching lesson. If the same area comes up twice, it has priority in the next week’s plan. I check whether the résumé promised something that I could not back up. Then I carry on, with several applications running in parallel, so that not everything depends on one. After six to twelve months I can apply again and say what has changed. What I do not do: take it personally, argue, or write badly about the company in public.'],
  ['t', 'Plan the last 30 days before a series of Java interviews.', 'Week one: core Java and collections, because they are always asked; ten output puzzles a day; finish the résumé so that applications can go out. Week two: concurrency and JVM, two coding problems a day with a time limit, and the first mock interview, aloud with another person. Week three: Spring, JPA and SQL; tidy up the project, write down the decisions, measure numbers.\nWeek four: four system designs aloud, CS fundamentals, six STAR stories. The last two days are only for repetition from the mistakes log, and the day before is for rest, the route or the camera, and my own questions. Each day has three parts: something new, repetition of the wrong ones after two and seven days, and five minutes of explaining aloud. After each mock interview I change the plan according to the gaps. If time is shorter, I cut breadth, not the practice of speaking.'],
  ['c', 'Checking résumé lines', 'Write `class Resume` with `static java.util.List<String> hints(String line)`: `"verb"` if the first word (ignoring case) is **not** one of `built, reduced, introduced, automated, migrated, fixed`; `"empty phrase"` if `responsible for` or `worked with` occurs (ignoring case); `"result"` if no digit occurs. In this order. For an empty or blank line only `"empty"`.', `class Resume {
    static java.util.List<String> hints(String line) { return java.util.List.of(); }
}`, `checkEq(List.of(), Resume.hints("Reduced p95 from 4100 ms to 180 ms"), "strong line");
checkEq(List.of("verb", "empty phrase", "result"), Resume.hints("Responsible for performance"), "everything missing");
checkEq(List.of("result"), Resume.hints("built the order service"), "no number");
checkEq(List.of("verb", "empty phrase"), Resume.hints("I WORKED WITH 3 teams"), "case is ignored");
checkEq(List.of("empty phrase"), Resume.hints("Fixed 3 bugs, responsible for releases"), "phrase in the middle");
checkEq(List.of("empty"), Resume.hints("   "), "blank");
checkEq(List.of("empty"), Resume.hints(""), "empty");
checkEq(List.of(), Resume.hints("  Automated 5 reports"), "spaces at the start");
checkEq(List.of("verb"), Resume.hints("Rebuilt 2 services"), "whole word");`, `import java.util.*;

class Resume {
    private static final Set<String> VERBS = Set.of("built", "reduced", "introduced", "automated", "migrated", "fixed");
    static List<String> hints(String line) {
        if (line.isBlank()) return List.of("empty");
        String s = line.strip().toLowerCase(Locale.ROOT);
        List<String> h = new ArrayList<>();
        if (!VERBS.contains(s.split("\\\\s+")[0])) h.add("verb");
        if (s.contains("responsible for") || s.contains("worked with")) h.add("empty phrase");
        if (s.chars().noneMatch(Character::isDigit)) h.add("result");
        return h;
    }
}`],
  ['c', 'Java calendar', 'Write `class Java` with `static java.time.YearMonth release(int version)` (from Java 10 = March 2018, every six months), `static boolean lts(int version)` (11, and from 17 on every fourth one) and `static int newest(java.time.YearMonth month, boolean onlyLts)`: the newest version released up to and including that month.', `class Java {
    static java.time.YearMonth release(int version) { return java.time.YearMonth.of(2008 + version, 3); }
    static boolean lts(int version) { return version % 4 == 1; }
    static int newest(java.time.YearMonth month, boolean onlyLts) { return 25; }
}`, `java.util.function.Function<String, java.time.YearMonth> ym = java.time.YearMonth::parse;
checkEq(ym.apply("2018-03"), Java.release(10), "Java 10");
checkEq(ym.apply("2021-09"), Java.release(17), "Java 17");
checkEq(ym.apply("2025-09"), Java.release(25), "Java 25");
checkEq("[11, 17, 21, 25, 29]", java.util.stream.IntStream.rangeClosed(10, 30).filter(Java::lts).boxed().toList().toString(), "LTS versions");
checkEq(27, Java.newest(ym.apply("2026-12"), false), "December 2026");
checkEq(25, Java.newest(ym.apply("2026-12"), true), "LTS in December 2026");
checkEq(24, Java.newest(ym.apply("2025-08"), false), "the month before");
checkEq(25, Java.newest(ym.apply("2025-09"), false), "in the month itself");
checkEq(21, Java.newest(ym.apply("2025-08"), true), "LTS the month before");
checkEq(11, Java.newest(ym.apply("2021-08"), true), "11 for a long time");`, `class Java {
    static java.time.YearMonth release(int version) { return java.time.YearMonth.of(2018, 3).plusMonths(6L * (version - 10)); }
    static boolean lts(int version) { return version == 11 || version >= 17 && (version - 17) % 4 == 0; }
    static int newest(java.time.YearMonth month, boolean onlyLts) {
        int v = 10;
        while (!release(v + 1).isAfter(month)) v++;
        while (onlyLts && !lts(v)) v--;
        return v;
    }
}`],
  ['c', 'Repetition plan', 'Write `class Plan` with `void add(String topic, java.time.LocalDate day)`, `java.util.List<String> due(java.time.LocalDate day)` (due topics: the longest overdue first, then by name) and `void answer(String topic, boolean right, java.time.LocalDate day)`. A new topic is due after **1** day. If right, the interval doubles (1 → 2 → 4 …, at most 30), counted from the day of the answer; if wrong, it goes back to 1. Unknown topic in `answer`: `IllegalArgumentException`.', `class Plan {
    void add(String topic, java.time.LocalDate day) { }
    java.util.List<String> due(java.time.LocalDate day) { return java.util.List.of(); }
    void answer(String topic, boolean right, java.time.LocalDate day) { }
}`, `java.time.LocalDate d = java.time.LocalDate.of(2026, 12, 22);
Plan p = new Plan();
p.add("volatile", d);
p.add("N+1", d);
checkEq(List.of(), p.due(d), "nothing due on the same day");
checkEq(List.of("N+1", "volatile"), p.due(d.plusDays(1)), "due the next day, by name");
p.answer("volatile", true, d.plusDays(1));
checkEq(List.of("N+1"), p.due(d.plusDays(2)), "right: interval 2");
checkEq(List.of("N+1", "volatile"), p.due(d.plusDays(3)), "both, the longest overdue first");
p.answer("volatile", true, d.plusDays(3));
p.answer("N+1", false, d.plusDays(3));
checkEq(List.of("N+1"), p.due(d.plusDays(4)), "wrong: again the next day");
p.answer("volatile", false, d.plusDays(7));
p.answer("volatile", true, d.plusDays(8));
checkEq(List.of("N+1", "volatile"), p.due(d.plusDays(10)), "back to 1, then 2");
java.time.LocalDate x = d.plusDays(10);
for (int i = 0; i < 8; i++) p.answer("volatile", true, x);
check(!p.due(x.plusDays(29)).contains("volatile"), "at most 30: not after 29 days");
check(p.due(x.plusDays(30)).contains("volatile"), "at most 30 days");
boolean threw = false;
try { p.answer("CAP", true, d); } catch (IllegalArgumentException e) { threw = true; }
check(threw, "unknown topic");`, `import java.time.LocalDate;
import java.util.*;

class Plan {
    private record Card(String topic, LocalDate due, int interval) { }
    private final Map<String, Card> cards = new HashMap<>();

    void add(String topic, LocalDate day) { cards.put(topic, new Card(topic, day.plusDays(1), 1)); }

    List<String> due(LocalDate day) {
        return cards.values().stream().filter(c -> !c.due().isAfter(day))
                .sorted(Comparator.comparing(Card::due).thenComparing(Card::topic)).map(Card::topic).toList();
    }
    void answer(String topic, boolean right, LocalDate day) {
        Card c = cards.get(topic);
        if (c == null) throw new IllegalArgumentException("unknown: " + topic);
        int next = right ? Math.min(30, c.interval() * 2) : 1;
        cards.put(topic, new Card(topic, day.plusDays(next), next));
    }
}`],
],
};
