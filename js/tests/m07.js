export default {
'class-anatomy': [
  ['m', 'What is the default value of an uninitialised `boolean` instance field?', ['true', 'null', 'It has none: reading it does not compile', 'false'], 3, 'The JVM zeroes new objects, and zero for boolean is false. Only locals lack defaults.'],
  ['m', 'What happens when you compile `int x; System.out.println(x);` inside a method?', ['Prints 0', 'Prints garbage', 'Compile error: variable might not have been initialized', 'Throws NullPointerException'], 2, 'Locals are not zeroed; definite assignment analysis rejects the read at compile time.'],
  ['m', 'Which is part of a method’s signature in Java?', ['Return type', 'Parameter names', 'Name and parameter types', 'The throws clause'], 2, 'The signature is the name plus the ordered parameter types; return type and throws do not count.'],
  ['m', 'A class declares `Account(String owner)` and nothing else. What does `new Account()` do?', ['Calls the default constructor', 'Passes null for owner', 'Runtime InstantiationException', 'Compile error: no such constructor'], 3, 'The default no-arg constructor is generated only when a class declares no constructor at all.'],
  ['m', 'What is `public void Account() { }` inside class `Account`?', ['A constructor', 'A compile error', 'An instance initializer', 'A method named Account'], 3, 'A return type makes it an ordinary method that shares the class name; the default constructor still exists.'],
  ['m', 'In a constructor with parameter `name`, what does `name = name;` do?', ['Sets the field', 'Compile error', 'Sets both', 'Assigns the parameter to itself; the field is untouched'], 3, 'The parameter shadows the field, so both sides are the parameter. Write this.name = name.'],
  ['m', 'Where can `this(…)` appear in a constructor before Java 25?', ['Only as the first statement', 'Anywhere', 'Only as the last statement', 'Only in private constructors'], 0, 'Before JEP 513 (Java 25), the explicit constructor call had to be the first statement.'],
  ['m', 'What does Java 25 (JEP 513) allow before `super(…)` in a constructor?', ['Reading instance fields', 'Calling instance methods', 'Statements that do not use the object under construction, such as argument checks', 'Nothing new'], 2, 'Flexible constructor bodies allow a prologue that validates or computes, but it may not touch this.'],
  ['m', 'Can a constructor call both `this(…)` and `super(…)`?', ['Yes, in that order', 'Yes, in either order', 'No, at most one explicit constructor call', 'Only in abstract classes'], 2, 'A constructor either delegates to another constructor of the class or to the superclass, never both.'],
  ['m', 'Which bytecode sequence does `new Account("Ann")` compile to?', ['invokestatic Account.new', 'allocate, invokevirtual <init>', 'newobject, invokeinterface', 'new, dup, push args, invokespecial <init>'], 3, 'new allocates, dup keeps a copy of the reference, invokespecial runs the constructor.'],
  ['m', 'When do field initialisers like `int limit = 10;` run during `new`?', ['After the superclass constructor, before the rest of this constructor’s body', 'Before the superclass constructor', 'After the constructor body', 'When the class is loaded'], 0, 'Order inside <init>: super(…), then field initialisers and instance blocks in textual order, then the body.'],
  ['m', 'Why can a `static` method not use `this`?', ['It is private', 'this is final', 'Only constructors can use this', 'There is no current object in a static context'], 3, 'Static methods have no receiver; slot 0 is the first parameter, not an object.'],
  ['m', 'Which is a valid reason to write `return this;` from a method?', ['To allow fluent chaining like a.deposit(1).deposit(2)', 'To return a copy', 'To end the object’s life', 'To make the method static'], 0, 'Returning the receiver lets callers chain calls on the same object.'],
  ['m', 'What danger does calling an overridable method from a constructor create?', ['None', 'It is a compile error', 'It makes the method final', 'The subclass override may run before the subclass’s fields are initialised'], 3, 'The parent constructor runs first; an override that reads subclass fields sees their defaults.'],
  ['m', 'What is the main benefit of a static factory such as `Account.frozen("Ann")` over a constructor?', ['It has a descriptive name and can return cached or subclass instances', 'It is faster', 'It skips validation', 'It avoids the heap'], 0, 'Factories can be named, cache, return subtypes or Optional; constructors cannot.'],
  ['m', 'A top-level class may have which access modifiers?', ['Any of the four', 'private only', 'protected or public', 'public or package-private only'], 3, 'Only member classes can be private or protected.'],
  ['m', 'Which statement about constructors is true?', ['They are inherited by subclasses', 'They are not inherited', 'They must be public', 'They return the new object'], 1, 'Constructors are not members in the inheritance sense; each class declares its own.'],
  ['m', 'Two methods `int size()` and `long size()` in the same class:', ['Overload correctly', 'Do not compile: same signature', 'Compile but fail at run time', 'Override each other'], 1, 'Return type is not part of the signature, so these clash.'],
  ['m', 'What is the risk of `bus.register(this)` in a constructor?', ['None, the object is complete', 'Other threads may see the object before its fields are set', 'Compile error', 'It makes the object immutable'], 1, 'this escapes before construction ends; even final-field guarantees no longer hold.'],
  ['m', 'Which feature (Java 16) generates fields, constructor, accessors, equals, hashCode and toString for a data carrier?', ['Lombok', 'Enums', 'Records', 'Sealed classes'], 2, 'A record declares the components once and the compiler writes the rest.'],
  ['o', `class Box { int n; String s; double d; }
public class Main {
    public static void main(String[] args) {
        Box b = new Box();
        System.out.println(b.n + " " + b.s + " " + b.d);
    }
}`, ['0 null 0.0', '0  0', 'null null null', 'Does not compile'], 0, 'Fields are zeroed: 0, null and 0.0.'],
  ['o', `class P {
    String name;
    P(String name) { name = name; }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(new P("Ann").name);
    }
}`, ['Ann', 'null', 'Does not compile', 'An empty line'], 1, 'name = name assigns the parameter to itself; the field stays null.'],
  ['o', `class C {
    int v;
    public void C() { v = 7; }
}
public class Main {
    public static void main(String[] args) {
        C c = new C();
        System.out.print(c.v + " ");
        c.C();
        System.out.println(c.v);
    }
}`, ['7 7', '0 7', '0 0', 'Does not compile'], 1, 'void C() is a method; the default constructor leaves v at 0 until the method is called.'],
  ['o', `class T {
    int a, b;
    T() { this(1); b = 9; }
    T(int a) { this.a = a; b = a * 2; }
}
public class Main {
    public static void main(String[] args) {
        T t = new T();
        System.out.println(t.a + " " + t.b);
    }
}`, ['1 2', '1 9', '0 9', '1 0'], 1, 'this(1) sets a=1, b=2; then the rest of T() sets b=9.'],
  ['o', `class Counter {
    int n;
    Counter inc() { n++; return this; }
}
public class Main {
    public static void main(String[] args) {
        Counter c = new Counter();
        c.inc().inc().inc();
        System.out.println(c.n);
    }
}`, ['1', '3', '0', 'Does not compile'], 1, 'Each inc returns the same object, so all three increments hit c.'],
  ['o', `class Over {
    static String f(int x) { return "int"; }
    static String f(long x) { return "long"; }
    static String f(Object x) { return "Object"; }
}
public class Main {
    public static void main(String[] args) {
        short s = 1;
        System.out.println(Over.f(s) + " " + Over.f(5L) + " " + Over.f("x"));
    }
}`, ['int long Object', 'Object long Object', 'long long Object', 'int int Object'], 0, 'short widens to int, the most specific primitive match; 5L is long; a String goes to Object.'],
  ['o', `class Base {
    Base() { System.out.print(describe() + " "); }
    String describe() { return "base"; }
}
class Child extends Base {
    String tag = "child";
    @Override String describe() { return "tag=" + tag; }
}
public class Main {
    public static void main(String[] args) {
        Child c = new Child();
        System.out.println(c.describe());
    }
}`, ['base tag=child', 'tag=child tag=child', 'tag=null tag=child', 'base base'], 2, 'Base() calls the override before Child’s field initialiser runs, so tag is still null.'],
  ['o', `class Seq {
    int x = 5;
    { x = x * 2; }
    Seq() { x = x + 1; }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(new Seq().x);
    }
}`, ['5', '6', '11', '10'], 2, 'Initialiser 5, block doubles to 10, constructor body adds 1.'],
  ['o', `class Pt {
    int x;
    Pt(int x) { this.x = x; }
}
public class Main {
    static void reset(Pt p) { p = new Pt(0); }
    static void bump(Pt p) { p.x++; }
    public static void main(String[] args) {
        Pt p = new Pt(4);
        reset(p);
        bump(p);
        System.out.println(p.x);
    }
}`, ['0', '1', '5', '4'], 2, 'reset rebinds only its copy; bump mutates the shared object: 4 → 5.'],
  ['o', `class W {
    static int made;
    final int id;
    W() { id = ++made; }
}
public class Main {
    public static void main(String[] args) {
        W a = new W(), b = new W(), c = new W();
        System.out.println(a.id + " " + c.id + " " + W.made);
    }
}`, ['1 3 3', '0 2 3', '1 1 3', '3 3 3'], 0, 'Each construction bumps the shared static counter and stores its own id.'],
  ['o', `class A {
    String s;
    A() { this("x"); s += "1"; }
    A(String s) { this.s = s + "2"; }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(new A().s);
    }
}`, ['x21', 'x12', 'x2', '1x2'], 0, 'A(String) sets "x2"; back in A() the body appends "1".'],
  ['o', `class Q {
    int v;
    Q set(int v) { v = v; return this; }
    Q put(int v) { this.v = v; return this; }
}
public class Main {
    public static void main(String[] args) {
        Q q = new Q().set(3);
        System.out.print(q.v + " ");
        System.out.println(q.put(4).v);
    }
}`, ['3 4', '0 4', '0 0', '3 3'], 1, 'set assigns the parameter to itself; put uses this.v.'],
  ['t', 'Walk through exactly what happens when Java executes `new Account("Ann", 100)`.', 'The new bytecode first ensures Account is loaded, linked and initialised (static initialisers run once, on first active use). It then allocates memory, usually by bumping a pointer in the thread’s TLAB, zeroes every field and writes the object header (mark word plus class pointer). The reference is duplicated on the operand stack and invokespecial calls <init>(String, long).\nInside <init>, the first action is super(…) (implicit super() if none is written), which recurses to Object(). Then field initialisers and instance initializer blocks run in textual order, then the rest of the constructor body. Only when <init> returns does the caller store the reference in its variable. So a field always passes through its default value before reaching its final one, which is why leaking this or calling overridable methods from a constructor exposes defaults.'],
  ['t', 'Why do fields have default values while local variables do not?', 'Fields live inside heap objects, and the JVM zeroes every object’s memory on allocation for safety: no object can ever expose memory left over from a previous object. Because any method can assign a field at any time, the compiler cannot prove a field is set before it is read, so a defined default is the only safe rule.\nLocals live in stack frames that are not zeroed, but their whole lifetime is inside one method body, so the compiler can track every path. Definite assignment analysis (JLS chapter 16) rejects a read that might come before a write. The result: a missing field assignment shows up as null or 0 at run time, while a missing local assignment is a compile error, which is one reason to prefer final fields that the compiler also checks.'],
  ['t', 'When does a class get a default constructor, and what can go wrong?', 'The compiler adds a public-or-same-access, no-argument constructor whose body is just super() only when the class declares no constructor at all. As soon as you write any constructor, even one with parameters, the default disappears.\nTwo things break as a result. Existing callers that wrote new Account() stop compiling, and so does any subclass whose constructor relies on an implicit super() call, because there is no longer a no-arg superclass constructor to call. Frameworks that instantiate by reflection (JPA entities, some serializers) also need a no-arg constructor, so adding a convenience constructor to an entity can break it at run time unless you also declare the no-arg one explicitly.'],
  ['t', 'Explain shadowing and the `this.name = name` idiom.', 'A local variable or parameter with the same name as a field shadows the field inside its scope: the simple name refers to the nearest declaration, the parameter. To reach the field you qualify it with this., which is a reference to the current object.\nThe idiom this.name = name; in a constructor or setter copies the parameter into the field. Forgetting the qualifier gives name = name;, which assigns the parameter to itself: it compiles, javac does not warn by default, and the field keeps null or 0, causing a NullPointerException much later. Making the field final turns this mistake into a compile error, because a final field must be definitely assigned by the end of every constructor.'],
  ['t', 'What is constructor chaining and why centralise logic in one constructor?', 'A constructor can begin with this(…) to delegate to another constructor of the same class, or super(…) to call the parent’s. Overloaded constructors typically chain towards one canonical constructor that takes every value, validates it and assigns every field.\nThis keeps invariants in one place: if the rule “balance may not be negative” lives only in the canonical constructor, no shortcut constructor can bypass it, and a later change happens once. Before Java 25 the delegation had to be the first statement, so validation had to sit in static helpers inside the argument list. Java 25’s flexible constructor bodies (JEP 513) allow checks and computations before this(…) or super(…), as long as they do not use the object under construction.'],
  ['t', 'Why is it dangerous to let `this` escape from a constructor?', 'Until the constructor returns, the object may be only partly initialised: subclass fields are still at their defaults while a superclass constructor runs, and later assignments have not happened yet. If the constructor registers this with a listener, stores it in a static collection or starts a thread that uses it, other code can observe that half-built state.\nThe Java Memory Model makes it worse across threads: final fields are guaranteed visible to other threads only after the constructor finishes, and only if this did not escape during construction. The fix is to construct fully first and publish afterwards, typically with a static factory: create the object, then register it, then return it. Likewise, call only private, final or static methods from constructors.'],
  ['t', 'Compare constructors with static factory methods.', 'Constructors always create a new object of exactly that class and all share the class’s name, so overloaded constructors are told apart only by parameter types. Static factories can have descriptive names (of, from, withOpening), can return a cached instance (Integer.valueOf caches -128 to 127), can return a subtype or an interface type that hides the implementation, and can return Optional or null.\nThe costs: a class with only private constructors cannot be subclassed, and factories are less visible in documentation, so naming conventions matter. Effective Java item 1 recommends considering factories first. A common shape is a private constructor, a few public factories, and validation in the constructor so every path is checked.'],
  ['t', 'Should every field have a getter and a setter?', 'No. Getters and setters (the JavaBeans convention) are useful for frameworks and keep the representation private, but a setter for every field lets any caller put the object into an invalid state at any moment, which throws away what the constructor established. A class with rules should expose operations that preserve them, such as deposit and withdraw, rather than setBalance.\nFor plain data with no rules, a record (Java 16) is usually better: it gives private final fields, a canonical constructor where you can validate, accessors, equals, hashCode and toString. Mutable beans remain appropriate where a framework demands them, such as JPA entities or form binding, but keep the mutation as narrow as possible.'],
  ['t', 'How does an instance method know which object it was called on?', 'The receiver is passed as a hidden first argument. In the bytecode of an instance method, local variable slot 0 holds this, followed by the declared parameters. The call a.deposit(50) pushes a, then 50, then executes invokevirtual Account.deposit(J)V, which dispatches on the runtime class of a and stores a into slot 0 of the new frame.\nThat is why a static method, which has no slot-0 receiver, cannot read instance fields without an explicit object, and why calling an instance method on a null reference throws NullPointerException at the call: the JVM checks the receiver before dispatching. Methods are stored once per class in Metaspace; only the fields are per object.'],
  ['t', 'What is overloading and when is the overload chosen?', 'Overloading means several methods or constructors with the same name but different parameter lists in one class. The compiler chooses among them at compile time, based on the static types of the arguments, in three phases: exact or widening matches without boxing, then with boxing and unboxing, then with varargs. Among the candidates it picks the most specific one.\nBecause the choice is static, f(Object o) is chosen for an argument whose declared type is Object even if at run time it holds a String, unlike overriding, which dispatches on the runtime class. Return type plays no part, so methods differing only in return type do not compile. Overloads that accept related types (int vs Integer vs long) are a common source of surprising behaviour.'],
  ['c', 'Fix the account', 'Class `Account` has fields `owner` (String) and `balance` (long). Fix it so `new Account("Ann", 100)` stores both values, `new Account("Bob")` delegates with a balance of 0, a negative opening balance throws `IllegalArgumentException`, and `deposit(long)` returns `this` for chaining. `balance()` and `owner()` return the fields.', `class Account {
    String owner;
    long balance;
    Account(String owner) { }
    Account(String owner, long balance) { owner = owner; balance = balance; }
    void deposit(long amount) { balance += amount; }
    long balance() { return balance; }
    String owner() { return owner; }
}`, `Account a = new Account("Ann", 100);
checkEq("Ann", a.owner(), "owner stored");
checkEq(100L, a.balance(), "balance stored");
checkEq("Bob", new Account("Bob").owner(), "one-arg ctor delegates");
checkEq(0L, new Account("Bob").balance(), "opening 0");
a.deposit(5).deposit(10);
checkEq(115L, a.balance(), "chained deposits");
boolean threw = false;
try { new Account("X", -1); } catch (IllegalArgumentException e) { threw = true; }
check(threw, "negative opening rejected");`, `class Account {
    private final String owner;
    private long balance;
    Account(String owner) { this(owner, 0); }
    Account(String owner, long balance) {
        if (balance < 0) throw new IllegalArgumentException("negative");
        this.owner = owner;
        this.balance = balance;
    }
    Account deposit(long amount) { balance += amount; return this; }
    long balance() { return balance; }
    String owner() { return owner; }
}`],
  ['c', 'Counted instances', 'Write class `Ticket` where every new instance gets the next id starting at 1 (`int id()`), a `String label()` passed to the constructor, and `static int issued()` returns how many tickets were created. A no-arg constructor must delegate with the label "general".', `class Ticket {
    int id;
    String label;
    Ticket() { }
    Ticket(String label) { }
    int id() { return id; }
    String label() { return label; }
    static int issued() { return 0; }
}`, `int before = Ticket.issued();
Ticket a = new Ticket("vip");
Ticket b = new Ticket();
checkEq(before + 1, a.id(), "first id");
checkEq(before + 2, b.id(), "second id");
checkEq("vip", a.label(), "label");
checkEq("general", b.label(), "default label");
checkEq(before + 2, Ticket.issued(), "count");`, `class Ticket {
    private static int count;
    private final int id;
    private final String label;
    Ticket() { this("general"); }
    Ticket(String label) { this.label = label; this.id = ++count; }
    int id() { return id; }
    String label() { return label; }
    static int issued() { return count; }
}`],
  ['c', 'Fluent builder', 'Write class `Pizza` with a private constructor and a nested `static class Builder` that has `Builder size(int cm)`, `Builder topping(String t)` (may be called many times) and `Pizza build()`. `Pizza` exposes `int size()` and `String describe()` returning e.g. `"30cm: ham, olive"` (toppings in call order, comma-space separated; `"30cm: plain"` when none). Builder starts with size 30.', `class Pizza {
    static class Builder {
        Builder size(int cm) { return null; }
        Builder topping(String t) { return null; }
        Pizza build() { return null; }
    }
    int size() { return 0; }
    String describe() { return ""; }
}`, `Pizza p = new Pizza.Builder().size(32).topping("ham").topping("olive").build();
checkEq(32, p.size(), "size");
checkEq("32cm: ham, olive", p.describe(), "describe");
checkEq("30cm: plain", new Pizza.Builder().build().describe(), "defaults");`, `class Pizza {
    private final int size;
    private final java.util.List<String> toppings;
    private Pizza(Builder b) { this.size = b.size; this.toppings = java.util.List.copyOf(b.toppings); }
    static class Builder {
        private int size = 30;
        private final java.util.List<String> toppings = new java.util.ArrayList<>();
        Builder size(int cm) { this.size = cm; return this; }
        Builder topping(String t) { toppings.add(t); return this; }
        Pizza build() { return new Pizza(this); }
    }
    int size() { return size; }
    String describe() { return size + "cm: " + (toppings.isEmpty() ? "plain" : String.join(", ", toppings)); }
}`],
],
'static-members': [
  ['m', 'How many copies of `static int count` exist when 100 objects of the class are alive?', ['100', '0 until accessed', '101', '1 per class (per class loader)'], 3, 'Static fields belong to the class, not to objects.'],
  ['m', 'Where does HotSpot store static field values since Java 8?', ['In the class’s java.lang.Class mirror on the heap', 'PermGen', 'In each object', 'On the thread stack'], 0, 'PermGen was removed in Java 8; statics live with the Class object.'],
  ['m', 'What error does `this.id` inside a static method give?', ['NullPointerException', 'IllegalAccessError', 'It works', 'non-static variable cannot be referenced from a static context (compile error)'], 3, 'A static method has no receiver, so there is no this.'],
  ['m', 'What does `Thread t = new Thread(r); t.sleep(1000);` do?', ['Pauses the current thread', 'Pauses thread t', 'Compile error', 'Throws IllegalStateException'], 0, 'sleep is static; the reference is ignored and the calling thread sleeps.'],
  ['m', 'When does a `static { }` block run?', ['Every time an object is created', 'When main starts, for every class', 'When the class file is compiled', 'Once, when the class is initialised'], 3, 'Static blocks are part of <clinit>, run once per class per loader.'],
  ['m', 'In what order do static field initialisers and static blocks run?', ['Blocks first', 'Fields first', 'Textual order in the source', 'Alphabetical'], 2, 'All static initialisers are merged into <clinit> in source order.'],
  ['m', 'Which does NOT trigger initialisation of class `X`?', ['new X()', 'X.staticMethod()', 'X[] arr = new X[5];', 'Class.forName("X")'], 2, 'Creating an array of X does not initialise X.'],
  ['m', 'Which field is a compile-time constant?', ['static final int B = 5;', 'static final Integer A = 5;', 'static int C = 5;', 'static final int D = Integer.parseInt("5");'], 0, 'A final primitive or String initialised with a constant expression; boxed or computed values are not constants.'],
  ['m', 'A library changes `public static final int MAX = 10` to 20 and only the library is recompiled. Clients that use `MAX` see:', ['20', 'A linkage error', '0', '10, until they are recompiled'], 3, 'The constant was inlined into client bytecode at compile time.'],
  ['m', 'A static initialiser throws on first use. What does the second use of the class get?', ['The same exception again', 'ExceptionInInitializerError', 'NoClassDefFoundError: Could not initialize class', 'Nothing, it retries successfully'], 2, 'The class is marked erroneous; later uses get NoClassDefFoundError.'],
  ['m', 'What is the correct term when a subclass declares a static method with the same signature as its parent?', ['Overriding', 'Overloading', 'Hiding', 'Shadowing'], 2, 'Static methods are hidden; the declared type picks one at compile time.'],
  ['m', 'What does `@Override` on a static method do?', ['Compile error', 'Nothing', 'Makes it virtual', 'Makes it final'], 0, 'Static methods cannot override, so the annotation is rejected.'],
  ['m', 'Why is the holder idiom thread-safe without `synchronized`?', ['Holder is final', 'static fields are volatile', 'It is not thread-safe', 'Class initialisation runs once under a JVM-held lock'], 3, 'JLS 12.4.2 guarantees initialisation happens once and is visible to all threads.'],
  ['m', 'When is `Holder.INSTANCE` created in the holder idiom?', ['When get() is first called', 'When the outer class loads', 'At JVM start', 'At compile time'], 0, 'Holder is initialised only on its first active use, inside get().'],
  ['m', 'Two wildcard static imports both provide `of(…)`. What happens on an unqualified `of(1)`?', ['The first import wins', 'The last import wins', 'Compile error: reference is ambiguous (if both apply)', 'Runtime error'], 2, 'Two equally applicable imported methods make the call ambiguous.'],
  ['m', 'Why do static mutable collections often cause memory leaks?', ['They are copied on every access', 'They are stored off-heap', 'They disable the GC', 'They live as long as their class loader, so entries never become unreachable'], 3, 'A static field is a GC root for as long as the class is loaded.'],
  ['m', 'What does a utility class like `Collections` typically declare to stop instantiation?', ['A private constructor', 'A public constructor', 'An abstract method', 'A static block'], 0, 'A private constructor prevents new Collections() from outside.'],
  ['m', 'Can an instance method read a static field?', ['No', 'Only if final', 'Only through this', 'Yes, by its simple name or Class.field'], 3, 'Instance code can always see the class’s statics.'],
  ['m', 'Is initialising a subclass enough to initialise its superclass?', ['Yes, the superclass is initialised first', 'No', 'Only for abstract superclasses', 'Only if both are in one file'], 0, 'Class initialisation initialises superclasses first (but not superinterfaces).'],
  ['m', 'Which bytecode calls a static method?', ['invokevirtual', 'invokespecial', 'invokestatic', 'invokeinterface'], 2, 'invokestatic needs no receiver and is bound at link time.'],
  ['o', `class K {
    static int n;
    int m;
    K() { n++; m++; }
}
public class Main {
    public static void main(String[] args) {
        K a = new K(), b = new K(), c = new K();
        System.out.println(K.n + " " + c.m);
    }
}`, ['3 3', '3 1', '1 1', '1 3'], 1, 'n is shared and reaches 3; each object’s own m is 1.'],
  ['o', `class S {
    static String hi() { return "hi"; }
}
public class Main {
    public static void main(String[] args) {
        S s = null;
        System.out.println(s.hi());
    }
}`, ['hi', 'null', 'NullPointerException', 'Does not compile'], 0, 'invokestatic ignores the null reference.'],
  ['o', `class A { static String f() { return "A"; } String g() { return "A"; } }
class B extends A { static String f() { return "B"; } String g() { return "B"; } }
public class Main {
    public static void main(String[] args) {
        A x = new B();
        System.out.println(x.f() + x.g());
    }
}`, ['AA', 'BB', 'AB', 'BA'], 2, 'Static f is chosen by declared type A; instance g dispatches to B.'],
  ['o', `class Init {
    static { System.out.print("S "); }
    { System.out.print("I "); }
    Init() { System.out.print("C "); }
}
public class Main {
    public static void main(String[] args) {
        new Init();
        new Init();
        System.out.println();
    }
}`, ['S I C S I C ', 'S I C I C ', 'I C I C S ', 'S C I C I '], 1, 'The static block runs once; instance block then constructor run per object.'],
  ['o', `class Cfg {
    static final int MAX = 5;
    static { System.out.print("init "); }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(Cfg.MAX);
    }
}`, ['init 5', '5', 'init', 'Does not compile'], 1, 'MAX is a compile-time constant, inlined: Cfg is never initialised.'],
  ['o', `class Cfg {
    static final Integer MAX = 5;
    static { System.out.print("init "); }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(Cfg.MAX);
    }
}`, ['5', 'init 5', 'init null', 'null'], 1, 'A boxed Integer is not a compile-time constant, so reading it initialises Cfg.'],
  ['o', `class Order {
    static int a = 1;
    static { a = a * 10; }
    static int b = a + 1;
}
public class Main {
    public static void main(String[] args) {
        System.out.println(Order.a + " " + Order.b);
    }
}`, ['1 2', '10 11', '10 2', '1 11'], 1, 'Textual order: a=1, block makes 10, then b = 11.'],
  ['o', `class Box {
    static int total;
    int v;
    Box(int v) { this.v = v; total += v; }
}
public class Main {
    public static void main(String[] args) {
        Box x = new Box(2);
        Box y = new Box(5);
        x.total = 100;
        System.out.println(y.total + " " + Box.total);
    }
}`, ['7 100', '100 100', '7 7', '100 7'], 1, 'x.total and y.total are the same static field.'],
  ['o', `class Holder {
    static { System.out.print("H "); }
    static final Object X = new Object();
}
public class Main {
    public static void main(String[] args) {
        Holder[] arr = new Holder[3];
        System.out.print(arr.length + " ");
        Object o = Holder.X;
        System.out.println("done");
    }
}`, ['H 3 done', '3 H done', '3 done', 'H H H 3 done'], 1, 'The array does not initialise Holder; reading the non-constant X does.'],
  ['o', `class Bad {
    static int v = 10 / Integer.parseInt("0");
}
public class Main {
    public static void main(String[] args) {
        for (int i = 0; i < 2; i++) {
            try { System.out.print(Bad.v); }
            catch (Throwable t) { System.out.print(t.getClass().getSimpleName() + " "); }
        }
        System.out.println();
    }
}`, ['ArithmeticException ArithmeticException ', 'ExceptionInInitializerError ExceptionInInitializerError ', 'ExceptionInInitializerError NoClassDefFoundError ', 'ArithmeticException NoClassDefFoundError '], 2, 'The first failure is wrapped in ExceptionInInitializerError; later uses get NoClassDefFoundError.'],
  ['o', `class P { static String name = "P"; }
class C extends P { static String name = "C"; }
public class Main {
    public static void main(String[] args) {
        P p = new C();
        C c = new C();
        System.out.println(p.name + c.name + ((P) c).name);
    }
}`, ['CCC', 'PCP', 'PCC', 'CCP'], 1, 'Fields are hidden and resolved by declared type: P, C, P.'],
  ['o', `class Lazy {
    static { System.out.print("L "); }
    static class Holder {
        static { System.out.print("H "); }
        static final String V = new String("v");
    }
    static void touch() { System.out.print("t "); }
}
public class Main {
    public static void main(String[] args) {
        Lazy.touch();
        System.out.println(Lazy.Holder.V);
    }
}`, ['L H t v', 'L t H v', 't L H v', 'L t v'], 1, 'Lazy initialises on touch(); the nested Holder only when V is read.'],
  ['t', 'What is the difference between a static field and an instance field?', 'An instance field is part of each object: every new allocates storage for it inside the object, so two objects can hold different values. A static field belongs to the class: there is one copy per class per class loader, stored in HotSpot (Java 8+) inside the class’s java.lang.Class mirror, and every instance and every static method sees the same value.\nConsequences: static fields suit constants, counters and registries, but static mutable fields are shared by all threads (they need synchronisation) and live as long as the class loader (a common leak). Access statics through the class name; writing obj.staticField compiles but misleads readers, because the object is ignored.'],
  ['t', 'Why does calling a static method through a null reference not throw?', 'The compiler resolves a static call using only the declared type of the expression on the left. c.describe() with c declared as Counter compiles to invokestatic Counter.describe(): the expression c is evaluated (for side effects) and its value discarded. No receiver is passed, so there is nothing to null-check and no NullPointerException.\nThe same mechanism explains why static methods are not polymorphic and why t.sleep(1000) on another thread object sleeps the current thread. It is a style smell: IDEs and -Xlint:static warn about it, and the fix is to call statics through the class name so the code says what it does.'],
  ['t', 'Explain method hiding versus overriding.', 'An instance method in a subclass with the same signature as a superclass instance method overrides it: the call is dispatched at run time on the object’s actual class (invokevirtual and the vtable), so Parent p = new Child(); p.describe() runs Child’s version.\nA static method with the same signature hides the parent’s instead. The compiler chooses which one to call from the declared type, so p.who() runs Parent.who() even though the object is a Child. @Override on a static method is a compile error, and fields of the same name are hidden in the same compile-time way. The practical rule: never rely on static methods for polymorphism; call them through the class name.'],
  ['t', 'When exactly is a class initialised?', 'Just before its first active use (JLS 12.4.1): creating an instance, invoking a static method, assigning a static field, reading a static field that is not a compile-time constant, calling Class.forName with initialisation (the default), or initialising a subclass (superclasses are initialised first). The JVM runs <clinit>, the merged static initialisers and static blocks, once, under a per-class lock.\nThings that do not initialise: reading a compile-time constant (the value was inlined), X.class, declaring a variable of type X, and new X[n]. This lazy, locked initialisation is why the holder idiom gives a lazy, thread-safe singleton, and why a static block’s output sometimes appears later than people expect.'],
  ['t', 'What is a compile-time constant and why can changing one be dangerous?', 'A compile-time constant is a final variable of primitive or String type initialised with a constant expression, such as static final int MAX = 10 or static final String NAME = "x". Javac copies the value directly into every class that uses it (bipush 10 instead of getstatic), and uses it in switch labels and annotation values.\nIf a library changes the value and clients are not recompiled, they keep the old value silently, because their bytecode contains the literal. Accessing the constant also does not initialise its class. Values that may change between releases should be exposed through a method or configuration, or be non-constant (boxed, computed), so clients read them at run time.'],
  ['t', 'What happens when a static initialiser throws an exception?', 'The exception propagates out of <clinit>, the JVM wraps it in ExceptionInInitializerError (if it is not already an Error) and marks the class as erroneous. The code that triggered initialisation sees that error with the original exception as its cause.\nEvery later attempt to use the class, from any thread, fails with NoClassDefFoundError: Could not initialize class X, without re-running the initialiser. That second message is misleading because it looks like a classpath problem. When you see it, search the logs for the first ExceptionInInitializerError. Keep static initialisers small, avoid I/O in them, and prefer lazy initialisation for anything that can fail.'],
  ['t', 'Describe the initialization-on-demand holder idiom.', 'The singleton instance lives in a private static nested class: private static class Holder { static final Lazy INSTANCE = new Lazy(); } and the accessor is static Lazy get() { return Holder.INSTANCE; }. The outer class can be loaded and used without creating the instance; Holder is initialised only when get() first reads Holder.INSTANCE.\nThread safety comes from the JVM: class initialisation runs at most once, under a lock, and its results are visible to every thread that later uses the class, so no synchronized or volatile is needed and reads after the first are plain field reads. Alternatives are double-checked locking with a volatile field (easy to get wrong) and a single-element enum, which also resists serialisation and reflection attacks.'],
  ['t', 'Why is static mutable state considered harmful?', 'It is global: any code can change it, so reasoning about a method requires knowing every other place that touches the field. All threads share it, so it needs synchronisation or concurrent structures, and races are easy. All tests in one JVM share it too, so test order starts to matter.\nIt also lives as long as the class loader. A static Map used as a cache keeps every entry reachable forever unless removed, a classic memory leak, and in application servers such references keep whole old class loaders alive after redeploys. Prefer immutable constants for statics, pass mutable collaborators through constructors (dependency injection), and use bounded caches when you need caching.'],
  ['t', 'When would you make a method static, and when not?', 'Make it static when its result depends only on its arguments and nothing about it will need to vary: pure functions (Math.max), parsing (Integer.parseInt), factories (List.of) and small private helpers that touch no fields. Static methods have no hidden state, need no object and are dispatched cheaply with invokestatic.\nKeep it an instance method when it reads or writes object state, when subclasses or strategies should be able to change the behaviour, or when it uses dependencies you will want to replace in tests, such as a clock, repository or HTTP client. Static calls cannot be overridden or easily mocked, which is why many codebases refactor static service classes into injected Spring beans.'],
  ['t', 'Can two copies of the same class’s static field exist in one JVM?', 'Yes. A class is identified by its name plus its defining class loader. If two class loaders each load com.example.Registry from their own class path, the JVM has two distinct classes with two separate sets of static fields, and objects of one are not instances of the other (a ClassCastException between “the same” class is the symptom).\nThis happens in application servers (each web app has its own loader), plugin systems, OSGi and some test runners. It is why a hand-written static singleton is really one per loader, and why leaks through static fields can keep an entire undeployed application’s classes in memory: the old loader stays reachable as long as anything references one of its classes.'],
  ['c', 'Instance counter', 'Write class `Widget` with `static int created()` that returns how many Widgets have ever been constructed, `static int alive()` that returns created minus disposed, and an instance method `void dispose()` that counts each object at most once.', `class Widget {
    int created;
    Widget() { created++; }
    void dispose() { }
    static int created() { return 0; }
    static int alive() { return 0; }
}`, `int c0 = Widget.created(), a0 = Widget.alive();
Widget a = new Widget(), b = new Widget(), c = new Widget();
checkEq(c0 + 3, Widget.created(), "created");
b.dispose();
b.dispose();
checkEq(a0 + 2, Widget.alive(), "dispose counts once");
checkEq(c0 + 3, Widget.created(), "created unchanged");`, `class Widget {
    private static int created, disposed;
    private boolean gone;
    Widget() { created++; }
    void dispose() { if (!gone) { gone = true; disposed++; } }
    static int created() { return created; }
    static int alive() { return created - disposed; }
}`],
  ['c', 'Lookup table in a static block', 'Write utility class `Roman` with a private constructor, a static lookup `Map<Character, Integer>` filled in a `static { }` block (I V X L C D M), and `static int parse(String s)` that converts a valid Roman numeral (subtractive form, e.g. "XIV" → 14, "MCMXCIV" → 1994).', `class Roman {
    static int parse(String s) { return 0; }
}`, `checkEq(14, Roman.parse("XIV"), "XIV");
checkEq(1994, Roman.parse("MCMXCIV"), "MCMXCIV");
checkEq(3, Roman.parse("III"), "III");
checkEq(40, Roman.parse("XL"), "XL");`, `class Roman {
    private static final java.util.Map<Character, Integer> V = new java.util.HashMap<>();
    static {
        V.put('I', 1); V.put('V', 5); V.put('X', 10); V.put('L', 50);
        V.put('C', 100); V.put('D', 500); V.put('M', 1000);
    }
    private Roman() { }
    static int parse(String s) {
        int total = 0;
        for (int i = 0; i < s.length(); i++) {
            int v = V.get(s.charAt(i));
            if (i + 1 < s.length() && v < V.get(s.charAt(i + 1))) total -= v; else total += v;
        }
        return total;
    }
}`],
  ['c', 'Lazy holder singleton', 'Write class `Registry` with a private constructor that increments `static int builds`, a holder-idiom `static Registry get()`, `void put(String k, String v)` and `String get(String k)`. Calling `Registry.builds()` before `get()` must return 0; after any number of `get()` calls it must be 1.', `class Registry {
    static int builds;
    Registry() { builds++; }
    static Registry get() { return new Registry(); }
    static int builds() { return builds; }
    void put(String k, String v) { }
    String get(String k) { return null; }
}`, `checkEq(0, Registry.builds(), "not built before get()");
Registry r = Registry.get();
r.put("a", "1");
checkEq("1", Registry.get().get("a"), "same instance");
check(r == Registry.get(), "identity");
checkEq(1, Registry.builds(), "built once");`, `class Registry {
    private static int builds;
    private final java.util.Map<String, String> map = new java.util.HashMap<>();
    private Registry() { builds++; }
    private static class Holder { static final Registry INSTANCE = new Registry(); }
    static Registry get() { return Holder.INSTANCE; }
    static int builds() { return builds; }
    void put(String k, String v) { map.put(k, v); }
    String get(String k) { return map.get(k); }
}`],
],
'initialization-order': [
  ['m', 'What does javac compile static field initialisers and `static { }` blocks into?', ['<init>', 'main', 'static()', '<clinit>'], 3, '<clinit> is the class initialisation method, run once.'],
  ['m', 'What runs first when `new Child()` is the very first use of both classes?', ['Child static initialisers', 'Parent constructor', 'Child instance block', 'Parent static initialisers'], 3, 'Class initialisation initialises the superclass first.'],
  ['m', 'Inside one constructor without `this(…)`, what is the order?', ['body → super() → initialisers', 'initialisers → super() → body', 'super() → body → initialisers', 'super() → field initialisers and { } in textual order → body'], 3, 'javac inserts initialisers right after the super call.'],
  ['m', 'Constructor A() starts with `this(5)`. Are instance initialisers copied into A()?', ['Yes, so they run twice', 'Only field initialisers', 'Only blocks', 'No, A(int) runs them once'], 3, 'Delegating constructors skip the copy so initialisers run exactly once.'],
  ['m', 'What does `int x = y + 1; int y = 5;` (instance fields) do?', ['x = 6', 'x = 1', 'Compile error: illegal forward reference', 'Runtime error'], 2, 'Simple-name forward references in initialisers are rejected (JLS 8.3.3).'],
  ['m', 'What is x after `int x = this.y + 1; int y = 5;`?', ['6', '5', 'Compile error', '1'], 3, 'The qualified reference compiles and reads y’s default 0.'],
  ['m', 'Which field is set before any line of `<clinit>` runs?', ['static int A = 7;', 'static final Integer B = 7;', 'static final int C = 7;', 'static final int D = Integer.parseInt("7");'], 2, 'Only constant variables come from the ConstantValue attribute.'],
  ['m', 'A parent constructor calls an overridden method that reads a child int field initialised to 9. What does it see?', ['0', '9', 'Compile error', 'ExceptionInInitializerError'], 0, 'Child initialisers run after super() returns.'],
  ['m', 'Second `new Child()` in the same JVM: do static blocks run again?', ['Yes', 'Only the parent’s', 'No', 'Only the child’s'], 2, 'Classes are initialised once.'],
  ['m', 'Which of these runs code during instance initialisation of an anonymous class?', ['A constructor', 'A static block', 'Nothing can', 'An instance initializer block'], 3, 'Anonymous classes cannot declare constructors; instance blocks fill that role.'],
  ['m', 'Why is double-brace initialisation discouraged?', ['It creates an anonymous subclass per use and may capture the enclosing instance', 'It is slow to compile', 'It is deprecated', 'It does not compile since Java 9'], 0, 'Each {{ }} is a new class; inside instance code it holds a hidden outer reference.'],
  ['m', 'Two classes’ static initialisers read each other, in one thread. What happens?', ['Deadlock', 'StackOverflowError', 'One of them sees the other’s field at its default value', 'Compile error'], 2, 'Recursive initialisation by the same thread returns immediately, exposing defaults.'],
  ['m', 'Two threads trigger the circular initialisation of A and B from opposite ends at once. The risk is:', ['Nothing', 'ClassCastException', 'A class-initialisation deadlock', 'Duplicate statics'], 2, 'Each thread holds one init lock and waits for the other.'],
  ['m', '`static final Elvis INSTANCE = new Elvis();` appears above `static int size = 40;`. Inside Elvis(), `size` is:', ['40', 'null', 'Compile error', '0'], 3, 'Static initialisers run in textual order; size is assigned after the constructor ran.'],
  ['m', 'Which design rule removes most initialisation-order bugs?', ['Do not call overridable methods from constructors', 'Use static blocks for all setup', 'Make all fields public', 'Use more instance blocks'], 0, 'Virtual calls during construction are the main source of surprises.'],
  ['m', 'Field `int count;` with no initialiser: what code does javac add to the constructor for it?', ['count = 0', 'A null check', 'Nothing: new already zeroed it', 'A static assignment'], 2, 'Allocation zeroes fields, so no store is needed.'],
  ['m', 'Is an interface initialised just because a class implementing it is initialised?', ['Always', 'Never, under any rule', 'Only functional interfaces', 'Not in general (only interfaces that declare default methods are)'], 3, 'JLS 12.4.2 initialises superinterfaces only if they declare default methods.'],
  ['m', 'What does `javap -c -p` show as `static {}`?', ['The constructor', 'The class initialiser <clinit>', 'The main method', 'Instance blocks'], 1, 'javap prints <clinit> as static {}.'],
  ['m', 'Where in the order do instance blocks run relative to field initialisers?', ['Always before', 'Always after', 'Interleaved in textual order', 'Only in anonymous classes'], 2, 'They are one sequence in source order.'],
  ['m', 'Which statement about `super()` is true?', ['It runs after field initialisers', 'It is inserted implicitly when a constructor calls neither this(…) nor super(…)', 'It can be called twice', 'It runs only for abstract parents'], 1, 'The compiler inserts super() if no explicit constructor call is written.'],
  ['o', `class P {
    static { System.out.print("Ps "); }
    { System.out.print("Pi "); }
    P() { System.out.print("Pc "); }
}
class C extends P {
    static { System.out.print("Cs "); }
    { System.out.print("Ci "); }
    C() { System.out.print("Cc "); }
}
public class Main {
    public static void main(String[] args) {
        new C();
        System.out.println();
    }
}`, ['Ps Cs Pi Pc Ci Cc ', 'Ps Pi Pc Cs Ci Cc ', 'Cs Ps Ci Cc Pi Pc ', 'Ps Cs Ci Cc Pi Pc '], 0, 'Statics parent then child, then parent part, then child part.'],
  ['o', `class P {
    static { System.out.print("Ps "); }
    P() { System.out.print("Pc "); }
}
class C extends P {
    static { System.out.print("Cs "); }
    C() { System.out.print("Cc "); }
}
public class Main {
    public static void main(String[] args) {
        new C();
        new C();
        System.out.println();
    }
}`, ['Ps Cs Pc Cc Ps Cs Pc Cc ', 'Ps Cs Pc Cc Pc Cc ', 'Ps Pc Cs Cc Pc Cc ', 'Pc Cc Pc Cc Ps Cs '], 1, 'Static blocks run once only.'],
  ['o', `class Base {
    Base() { show(); }
    void show() { System.out.print("base "); }
}
class Sub extends Base {
    int n = 7;
    @Override void show() { System.out.print(n + " "); }
}
public class Main {
    public static void main(String[] args) {
        new Sub().show();
        System.out.println();
    }
}`, ['7 7 ', 'base 7 ', '0 7 ', '0 0 '], 2, 'During Base(), Sub.n is still 0; afterwards it is 7.'],
  ['o', `class S {
    int x = 2;
    { x += 3; }
    S() { x *= 10; }
    S(int k) { this(); x += k; }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(new S(1).x);
    }
}`, ['51', '50', '31', '6'], 0, 'this() runs initialisers and body: (2+3)*10 = 50, then +1.'],
  ['o', `public class Main {
    int a = this.b * 2;
    int b = 4;
    int c = b * 2;
    public static void main(String[] args) {
        Main m = new Main();
        System.out.println(m.a + " " + m.b + " " + m.c);
    }
}`, ['8 4 8', '0 4 8', '0 4 0', '8 4 0'], 1, 'a reads b’s default 0; c is declared after b and sees 4.'],
  ['o', `class E {
    static final E ONE = new E();
    static int count = 5;
    final int seen;
    E() { seen = count; count++; }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(E.ONE.seen + " " + E.count);
    }
}`, ['5 6', '0 5', '0 1', '5 5'], 1, 'The constructor sees count 0 and makes it 1; then count = 5 overwrites it.'],
  ['o', `class E {
    static final E ONE = new E();
    static final int LIMIT = 5;
    final int seen;
    E() { seen = LIMIT; }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(E.ONE.seen);
    }
}`, ['0', '5', 'null', 'Does not compile'], 1, 'LIMIT is a constant variable, set before <clinit> runs.'],
  ['o', `class A { static int a = B.b + 1; }
class B { static int b = A.a + 1; }
public class Main {
    public static void main(String[] args) {
        System.out.println(B.b + " " + A.a);
    }
}`, ['2 1', '1 2', '1 1', '2 2'], 0, 'B is touched first: B needs A, A sees B.b = 0, so a = 1 and b = 2.'],
  ['o', `class P {
    String s = "p";
    P() { s += "1"; }
}
class C extends P {
    String t = s + "c";
    C() { s += "2"; t += "3"; }
}
public class Main {
    public static void main(String[] args) {
        C c = new C();
        System.out.println(c.s + " " + c.t);
    }
}`, ['p12 p1c3', 'p12 pc3', 'p2 p1c3', 'p12 p12c3'], 0, 'After P(): s = p1; C’s initialiser t = p1c; body: s = p12, t = p1c3.'],
  ['o', `class Log {
    static StringBuilder sb = new StringBuilder();
    static String add(String s) { sb.append(s); return s; }
}
class T {
    static String a = Log.add("a");
    String b = Log.add("b");
    static { Log.add("c"); }
    { Log.add("d"); }
    T() { Log.add("e"); }
}
public class Main {
    public static void main(String[] args) {
        new T();
        new T();
        System.out.println(Log.sb);
    }
}`, ['acbdebde', 'abcdeabcde', 'acbdbde', 'cabdebde'], 0, 'Static part once (a, c), then per object b, d, e twice.'],
  ['o', `abstract class Shape {
    final String desc;
    Shape() { desc = name() + ":" + sides(); }
    abstract String name();
    abstract int sides();
}
class Tri extends Shape {
    final int n = 3;
    String label = "tri";
    String name() { return label; }
    int sides() { return n; }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(new Tri().desc);
    }
}`, ['tri:3', 'null:3', 'null:0', 'tri:0'], 1, 'label is not yet set (null), but n is a constant variable (final int = 3), so it reads 3.'],
  ['o', `class W {
    static { System.out.print("W "); }
    static final String K = "k";
    static String v = "v";
}
public class Main {
    public static void main(String[] args) {
        System.out.print(W.K + " ");
        System.out.print(W.v + " ");
        System.out.println(W.K);
    }
}`, ['W k v k', 'k W v k', 'k v k', 'W k W v k'], 1, 'K is a constant (no init); v triggers W’s initialisation once.'],
  ['t', 'Give the full initialisation order for `new Child()` when Child extends Parent and both have static blocks, instance blocks, field initialisers and constructors.', 'If neither class is initialised yet, the JVM first initialises Parent (its static field initialisers and static blocks, in textual order), then Child (likewise). Constant variables of both classes already hold their values before any of this. Each class is initialised once per class loader, so a second new Child() skips this part.\nThen the object is allocated with every field of both classes zeroed. Child() calls super(), so Parent’s instance field initialisers and instance blocks run in textual order, then Parent’s constructor body. After super() returns, Child’s instance field initialisers and blocks run in textual order, then Child’s constructor body, and finally the reference is returned to the caller.'],
  ['t', 'Why must a constructor not call an overridable method?', 'Dynamic dispatch uses the object’s runtime class, which is the subclass from the moment of allocation. So when a superclass constructor calls an overridable method, the subclass override runs, but at that point super() has not returned and the subclass’s field initialisers and constructor body have not run. The override sees its own fields at 0, false or null.\nThe result is silent wrong values or NullPointerExceptions that depend on code the superclass author never saw. Effective Java item 19 states the rule; the fixes are to call only private, final or static methods from constructors, or move the work to a separate init step or factory method that runs after construction completes.'],
  ['t', 'What is a forward reference and when is it illegal?', 'A forward reference is the use of a field in an initialiser (or initializer block) that textually precedes the field’s declaration. JLS 8.3.3 makes it a compile error when the use is a simple name that is read, as in int x = y + 1; int y = 5;. Assigning to it (y = 3; in an earlier block) is allowed.\nThe check is syntactic, so int x = this.y + 1; or int x = getY(); compile and read y before its initialiser runs, getting the default value. Static fields follow the same rule inside static initialisers, with ClassName.field as the qualified escape. The safe habit is to declare fields before any initialiser that uses them.'],
  ['t', 'Explain the difference between a constant variable and other static final fields during initialisation.', 'A constant variable is a final field of primitive or String type initialised with a compile-time constant expression, such as static final int MAX = 10. Its value is written into the class file as a ConstantValue attribute and assigned when the class is prepared, before <clinit> runs, and javac also inlines it into every class that uses it.\nAny other static field, including static final Integer, static final List or static final int X = compute(), receives its value only when <clinit> reaches its line. Code that runs earlier, such as a constructor called from an earlier static initialiser, sees 0 or null. That is why an early singleton can see one static correctly and another at zero.'],
  ['t', 'Describe the “singleton created too early” bug and its fixes.', 'If static final Elvis INSTANCE = new Elvis(); is declared above other static fields that the constructor reads, <clinit> runs the constructor while those fields are still at their defaults. The constructor computes with 0 or null, and only afterwards does <clinit> assign the real values, so the singleton keeps wrong state forever.\nFixes: declare the instance after every static it depends on; make the dependencies constant variables if possible; or create the instance lazily with the holder idiom, so it is built only after the outer class is fully initialised. Static analysers flag the pattern, but declaration order is easy to break during refactoring, which is another argument for injected singletons over static ones.'],
  ['t', 'What happens with circular static initialisation between two classes?', 'Suppose A’s static initialiser reads B.b and B’s reads A.a. Touching A starts A’s initialisation, which triggers B’s; B then reads A.a, but A is already being initialised by the same thread, so JLS 12.4.2 lets the read proceed immediately and it sees A.a’s current value, its default. The final values depend on which class was touched first.\nAcross threads it can deadlock: one thread holds A’s initialisation lock and waits for B while another holds B’s and waits for A. Thread dumps show threads stuck in <clinit>. The cure is to break the cycle: move shared constants to a third class, use constant variables, or initialise lazily.'],
  ['t', 'How does javac implement instance initialisers given that a class may have several constructors?', 'Each constructor becomes an <init> method. For every constructor whose first statement is super(…) (explicit or implicit), javac copies the code of all instance field initialisers and instance initializer blocks, in textual order, right after the super call and before the constructor’s own statements.\nConstructors that begin with this(…) do not get the copy, because the constructor they delegate to (eventually one that calls super) runs it. This guarantees that, whichever constructor is invoked, initialisers run exactly once per object and always after the superclass is fully constructed. You can see the copies with javap -c -p.'],
  ['t', 'When would you use an instance initializer block in real code?', 'Rarely in named classes: a constructor (or a private helper called by all constructors) is clearer, and constructor chaining already removes duplication. Instance blocks are mainly useful in anonymous classes, which cannot declare constructors, for example to set properties on an anonymous Thread or test fixture subclass.\nThe pattern to avoid is double-brace initialisation, new ArrayList<>() {{ add(1); }}. It creates an extra anonymous class per use site, makes getClass() differ from ArrayList (breaking some equals implementations and serialisation), and inside an instance method it captures the enclosing object, which can cause memory leaks. Since Java 9, List.of, Set.of and Map.of cover the use case.'],
  ['t', 'How would you approach an initialisation-order output puzzle in an interview?', 'Work in passes. First, determine when each class is first actively used and write its static output, superclass before subclass, each class once, in textual order; remember constant variables are already set and that a non-constant static field read triggers initialisation.\nSecond, for each new, write the superclass part (initialisers and blocks in order, then constructor body) before the subclass part, following this(…) delegation. Third, for any overridable call made during construction, ask which fields are initialised yet: overrides see defaults. Fourth, check forward references and early static instances that read later statics. Saying these passes out loud shows the interviewer you understand the mechanism.'],
  ['t', 'Why does an object already have its subclass type while the superclass constructor runs?', 'The new instruction allocates an object of the exact class named in the expression, with a header pointing to that class, before any constructor runs. The constructors then initialise the parts of the object top-down, but the object’s class never changes: during Parent() the object is already a Child, so getClass() returns Child and virtual calls dispatch to Child’s overrides.\nThis differs from C++, where during a base-class constructor the object behaves as the base type and virtual calls go to base versions. Java chose dynamic dispatch from the start, which is simpler but exposes partly initialised subclass state, hence the rule against overridable calls in constructors.'],
  ['c', 'Order log', 'Write classes `Base` and `Derived extends Base` so that `new Derived()` appends, in this exact order, to the shared `static StringBuilder LOG` in class `Trace`: `"Bs,Ds,Bi,Bc,Di,Dc,"` the first time and only `"Bi,Bc,Di,Dc,"` on later constructions. Use a static block, an instance block and a constructor in each class (s = static, i = instance block, c = constructor).', `class Trace { static StringBuilder LOG = new StringBuilder(); }
class Base {
    Base() { Trace.LOG.append("Bc,"); }
}
class Derived extends Base {
    Derived() { Trace.LOG.append("Dc,"); }
}`, `new Derived();
checkEq("Bs,Ds,Bi,Bc,Di,Dc,", Trace.LOG.toString(), "first object");
Trace.LOG.setLength(0);
new Derived();
checkEq("Bi,Bc,Di,Dc,", Trace.LOG.toString(), "second object");`, `class Trace { static StringBuilder LOG = new StringBuilder(); }
class Base {
    static { Trace.LOG.append("Bs,"); }
    { Trace.LOG.append("Bi,"); }
    Base() { Trace.LOG.append("Bc,"); }
}
class Derived extends Base {
    static { Trace.LOG.append("Ds,"); }
    { Trace.LOG.append("Di,"); }
    Derived() { Trace.LOG.append("Dc,"); }
}`],
  ['c', 'Fix the template', 'Abstract class `Report` builds its `header` in the constructor by calling `title()`, which subclass `Sales` overrides to return its `region` field. Today `new Sales("EU").header()` returns `"== null =="`. Fix the design so it returns `"== EU =="`: make `header()` compute lazily (no overridable call from the constructor). Keep `abstract String title()` and the constructor `Sales(String region)`.', `abstract class Report {
    private final String header;
    Report() { header = "== " + title() + " =="; }
    abstract String title();
    String header() { return header; }
}
class Sales extends Report {
    private final String region;
    Sales(String region) { this.region = region; }
    String title() { return region; }
}`, `checkEq("== EU ==", new Sales("EU").header(), "header after construction");
checkEq("== US ==", new Sales("US").header(), "second");`, `abstract class Report {
    private String header;
    abstract String title();
    String header() {
        if (header == null) header = "== " + title() + " ==";
        return header;
    }
}
class Sales extends Report {
    private final String region;
    Sales(String region) { this.region = region; }
    String title() { return region; }
}`],
  ['c', 'Safe singleton order', 'Class `Pricing` has `static final Pricing INSTANCE` whose constructor stores `rate = BASE * 2`, where `BASE` is a static field. Today `Pricing.INSTANCE.rate()` returns 0. Fix the class (without making `rate` a constant) so it returns 20, and keep `static int base()` returning 10.', `class Pricing {
    static final Pricing INSTANCE = new Pricing();
    static int BASE = 10;
    private final int rate;
    private Pricing() { rate = BASE * 2; }
    int rate() { return rate; }
    static int base() { return BASE; }
}`, `checkEq(20, Pricing.INSTANCE.rate(), "rate uses initialised BASE");
checkEq(10, Pricing.base(), "base");`, `class Pricing {
    static int BASE = 10;
    static final Pricing INSTANCE = new Pricing();
    private final int rate;
    private Pricing() { rate = BASE * 2; }
    int rate() { return rate; }
    static int base() { return BASE; }
}`],
],
'access-packages': [
  ['m', 'Which access level has no keyword?', ['private', 'protected', 'public', 'package-private'], 3, 'Leaving out the modifier gives package-private (default) access.'],
  ['m', 'Order the levels from narrowest to widest.', ['private, protected, package-private, public', 'package-private, private, protected, public', 'private, public, protected, package-private', 'private, package-private, protected, public'], 3, 'protected includes package access, so it is wider than the default.'],
  ['m', 'Who can access a `protected` member of `com.a.Base`?', ['Only subclasses', 'Only classes in com.a', 'Classes in com.a, plus subclasses elsewhere (via their own type)', 'Everyone'], 2, 'protected = package access + subclass access with the JLS 6.6.2 restriction.'],
  ['m', 'Inside `class Money`, can `equals(Object o)` read `((Money) o).cents` when `cents` is private?', ['No', 'Only if o == this', 'Only with reflection', 'Yes'], 3, 'Private access is granted to code in the class, for any instance.'],
  ['m', 'What did Java 11’s nest-based access control (JEP 181) remove?', ['Private methods in interfaces', 'Package-private access', 'Synthetic accessor methods for private access between nested classes', 'The unnamed package'], 2, 'The JVM now knows about nestmates, so javac no longer generates access$000 bridges.'],
  ['m', 'Does `com.shop.orders` have package-private access to `com.shop`?', ['Yes, sub-packages inherit it', 'Only for classes', 'Only for protected members', 'No, they are unrelated packages'], 3, 'Package names look hierarchical but access treats them as flat.'],
  ['m', 'Which modifiers can a top-level class have (for access)?', ['All four', 'private or public', 'public or none', 'protected or none'], 2, 'private and protected only make sense for members.'],
  ['m', 'How many public top-level types can one .java file declare?', ['Any number', 'Exactly one', 'None', 'At most one, matching the file name'], 3, 'javac requires a public top-level type to live in a file of the same name.'],
  ['m', 'What does `import java.util.*;` NOT give you?', ['java.util.List', 'java.util.Map', 'java.util.function.Function', 'java.util.ArrayList'], 2, 'On-demand imports do not include sub-packages.'],
  ['m', 'What is the run-time cost of an `import` statement?', ['It loads the classes', 'It initialises the package', 'None: it only affects how names are written in source', 'It adds a classpath entry'], 2, 'Bytecode always uses fully qualified names.'],
  ['m', 'Both `java.util.*` and `java.sql.*` are imported on demand and code uses `Date`. Result?', ['java.util.Date is used', 'java.sql.Date is used', 'Compile error: reference to Date is ambiguous', 'Runtime error'], 2, 'Add a single-type import (it wins) or use the qualified name.'],
  ['m', 'What does Java 25’s `import module java.base;` do?', ['Adds a module to the module path', 'Opens java.base for reflection', 'Nothing, it is preview', 'Imports all public types of all packages that java.base exports'], 3, 'JEP 511 (final in 25): module import declarations.'],
  ['m', 'A class overrides a `protected` method. Which access may the override have?', ['private', 'package-private', 'protected or public', 'Only protected'], 2, 'Overrides may widen access, never narrow it.'],
  ['m', 'Why must methods implementing an interface be `public`?', ['Style rule', 'Interface methods are implicitly public, and overrides cannot narrow access', 'The JVM requires it for lambdas', 'They need not be'], 1, 'Narrowing is a compile error: weaker access privileges.'],
  ['m', 'In a modular app, is a `public` class in a non-exported package usable from another module?', ['Yes', 'No', 'Only by reflection without flags', 'Only if it is final'], 1, 'Modules restrict public types to exported packages.'],
  ['m', 'Since Java 17, `String.class.getDeclaredField("value").setAccessible(true)` from the class path:', ['Works', 'Throws InaccessibleObjectException unless java.base/java.lang is opened', 'Returns false', 'Does not compile'], 1, 'JEP 403 strongly encapsulates JDK internals; --add-opens is needed.'],
  ['m', 'Where should a unit test live to reach package-private methods of `com.bank.Ledger`?', ['Any package', 'Package com.bank (e.g. src/test/java/com/bank)', 'The unnamed package', 'It is impossible'], 1, 'Same package name gives package-private access, even from another source folder.'],
  ['m', 'Can classes in a named package import a class from the unnamed (default) package?', ['Yes', 'No', 'Only with import static', 'Only public ones'], 1, 'Types in the unnamed package cannot be imported.'],
  ['m', 'Which is the best default for fields?', ['public', 'protected', 'package-private', 'private'], 3, 'Make members as inaccessible as possible; expose behaviour through methods.'],
  ['m', 'Why does `obj.clone()` on an arbitrary `Object` reference not compile?', ['clone is private', 'Object.clone() is protected', 'clone is static', 'clone is deprecated'], 1, 'Protected access from another package requires the subclass’s own type; classes widen it to public when they support cloning.'],
  ['o', `class Box {
    private int v;
    Box(int v) { this.v = v; }
    int sumWith(Box other) { return v + other.v; }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(new Box(3).sumWith(new Box(4)));
    }
}`, ['7', '3', 'Does not compile: v has private access', '0'], 0, 'Private is per class; sumWith may read other.v.'],
  ['o', `class Outer {
    private int secret = 42;
    static class Peek {
        int read(Outer o) { return o.secret; }
    }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(new Outer.Peek().read(new Outer()));
    }
}`, ['42', 'Does not compile', '0', 'IllegalAccessError'], 0, 'Nested classes are nestmates and share private access.'],
  ['o', `import java.lang.reflect.Modifier;
class M {
    private int a;
    int b;
    protected static int c;
    public final int d = 1;
}
public class Main {
    public static void main(String[] args) throws Exception {
        for (String f : new String[] {"a", "b", "c", "d"}) {
            String s = Modifier.toString(M.class.getDeclaredField(f).getModifiers());
            System.out.print("[" + s + "]");
        }
        System.out.println();
    }
}`, ['[private][][protected static][public final]', '[private][package][protected static][public final]', '[private][default][static protected][final public]', '[private][][protected][public]'], 0, 'Package-private has no modifier bits, so the string is empty; order follows Modifier.toString’s canonical order.'],
  ['o', `public class Main {
    public static void main(String[] args) {
        System.out.println(java.util.List.class.getPackageName() + " " + Main.class.getPackageName().isEmpty());
    }
}`, ['java.util true', 'java.util false', 'util true', 'java.util.List true'], 0, 'Main is in the unnamed package, whose name is the empty string.'],
  ['o', `class Base {
    protected String who() { return "base"; }
}
class Sub extends Base {
    @Override public String who() { return "sub"; }
}
public class Main {
    public static void main(String[] args) {
        Base b = new Sub();
        System.out.println(b.who());
    }
}`, ['base', 'sub', 'Does not compile: cannot widen', 'Does not compile: cannot narrow'], 1, 'Widening protected to public is allowed; dispatch picks Sub.who().'],
  ['o', `class P {
    private String name() { return "P"; }
    String call() { return name(); }
}
class C extends P {
    String name() { return "C"; }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(new C().call() + new C().name());
    }
}`, ['CC', 'PC', 'PP', 'Does not compile'], 1, 'Private methods are not overridden: P.call() calls P’s private name(); C.name() is a new method.'],
  ['o', `public class Main {
    public static void main(String[] args) {
        System.out.println(String.class.getModule().getName() + " " + Main.class.getModule().isNamed());
    }
}`, ['java.base false', 'java.lang false', 'java.base true', 'null false'], 0, 'String is in module java.base; class-path code is in the unnamed module.'],
  ['o', `class Counter {
    private int n;
    void add(Counter other) { other.n++; n += other.n; }
    int get() { return n; }
}
public class Main {
    public static void main(String[] args) {
        Counter a = new Counter(), b = new Counter();
        a.add(b);
        a.add(b);
        System.out.println(a.get() + " " + b.get());
    }
}`, ['3 2', '2 2', '1 1', '3 1'], 0, 'b.n goes 1 then 2; a.n adds 1 then 2.'],
  ['o', `import java.util.*;
public class Main {
    public static void main(String[] args) {
        java.util.Date d = new java.util.Date(0);
        java.sql.Date s = new java.sql.Date(0);
        System.out.println((d.getTime() == s.getTime()) + " " + (s instanceof java.util.Date));
    }
}`, ['true true', 'true false', 'false true', 'Does not compile: ambiguous Date'], 0, 'Fully qualified names avoid ambiguity; java.sql.Date extends java.util.Date.'],
  ['o', `class Shape {
    String name = "shape";
    protected int sides() { return 0; }
}
class Square extends Shape {
    Square() { name = "square"; }
    @Override protected int sides() { return 4; }
}
public class Main {
    public static void main(String[] args) {
        Shape s = new Square();
        System.out.println(s.name + " " + s.sides());
    }
}`, ['square 4', 'shape 4', 'square 0', 'Does not compile: sides is protected'], 0, 'Same package: protected and package-private members are accessible from Main.'],
  ['o', `interface Greeter {
    String greet();
    private String helper() { return "hi"; }
    default String twice() { return helper() + helper(); }
}
public class Main {
    public static void main(String[] args) {
        Greeter g = () -> "x";
        System.out.println(g.greet() + g.twice());
    }
}`, ['xhihi', 'xhi', 'Does not compile: private in interface', 'hihix'], 0, 'Java 9 allows private interface methods for sharing code between default methods.'],
  ['o', `import java.lang.reflect.Modifier;
interface Api {
    int LIMIT = 5;
    void run();
}
public class Main {
    public static void main(String[] args) throws Exception {
        System.out.println(Modifier.toString(Api.class.getField("LIMIT").getModifiers()) + " | "
            + Modifier.toString(Api.class.getMethod("run").getModifiers()));
    }
}`, ['public static final | public abstract', 'static final | abstract', ' | ', 'public | public'], 0, 'Interface fields are implicitly public static final; abstract methods public abstract.'],
  ['t', 'Explain the four access levels in Java.', 'private: visible only inside the top-level class that declares it, including its nested classes (nestmates); access is per class, so one instance’s code may read another instance’s private fields. Package-private (no keyword): visible to every class in the same package. protected: package access plus access from subclasses in other packages, restricted to expressions of the subclass’s own type. public: visible everywhere the type is visible.\nTop-level types can be only public or package-private. In a modular application, public members are visible outside the module only if their package is exported. The design rule is to make every member as inaccessible as possible: fields private, implementation classes package-private, and only a deliberate API public.'],
  ['t', 'Why is private access per class rather than per object?', 'Java checks access statically, at compile time, based on where the code is written, not on which object is being touched at run time. Any code in class Account is trusted with Account’s representation, so it can read other.balance of a different Account.\nThis is essential for methods that work with two instances: equals and compareTo compare private state, copy constructors and clone copy it, and merge or transfer operations update both sides. Encapsulation in Java protects a class’s representation from other classes, not one instance from another. Languages like Ruby or Scala (private[this]) offer object-private access, but Java does not.'],
  ['t', 'What is the protected access trap across packages?', 'From a subclass in a different package, a protected member can be accessed only through an expression whose type is that subclass or one of its subclasses (JLS 6.6.2). So inside Savings extends Account, this.owner and otherSavings.owner compile, but someAccount.owner, where someAccount is declared as Account, does not.\nThe intent is that a subclass may manipulate protected state of objects of its own kind, not of unrelated sibling subclasses. The best-known symptom is Object.clone(): it is protected, so calling clone() on an arbitrary object fails to compile unless the class overrides it as public. Also remember protected includes package access, so the whole package can use the member too.'],
  ['t', 'Are packages hierarchical in Java?', 'Only in naming and directory layout. com.bank.retail maps to com/bank/retail/ and reads like a child of com.bank, but for access control the two are completely separate packages. A package-private member of com.bank is invisible in com.bank.retail, and on-demand imports such as import com.bank.*; do not import anything from com.bank.retail.\nDevelopers who expect hierarchy often end up making internals public so a “sub-package” can use them, which leaks them to everyone. Options are to keep collaborating classes in one package, to define a small public API between packages, or, with JPMS, to make them public but not export the internal package from the module.'],
  ['t', 'What do imports do, and how are naming conflicts resolved?', 'Imports are purely a compile-time convenience: they let you write a simple name instead of a fully qualified one. The compiled class file always contains fully qualified names, so imports load nothing, initialise nothing and cost nothing at run time. java.lang is imported implicitly, and on-demand imports (java.util.*) do not cover sub-packages.\nWhen names clash, a single-type import shadows an on-demand import, and a type declared in the file or the same package shadows on-demand imports. If two on-demand imports provide the same simple name, using it is a compile error (ambiguous reference); fix it with a single-type import or the qualified name. Java 25 module imports (import module java.base;) behave like on-demand imports of every exported package.'],
  ['t', 'Why can an override not reduce visibility?', 'Substitutability: code that holds a reference of the superclass type is allowed to call the method according to the superclass’s declaration. If a subclass could make a public method private, a caller with a Parent reference to a Child object would be calling an inaccessible method, which breaks the type system’s promise.\nSo an override must be at least as accessible: it may widen protected to public, but never narrow. This is why interface implementations must be public, and why classes that support cloning override Object’s protected clone() as public. Private methods are not inherited and cannot be overridden; a same-named method in a subclass is a separate method.'],
  ['t', 'How did Java 9 modules change the meaning of public?', 'Before modules, a public type was accessible to any code on the class path. With JPMS, each module declares which packages it exports and which modules it requires. A public type in a non-exported package is inaccessible to other modules at compile time and at run time, and reflection into non-opened packages is blocked.\nThe JDK uses this to hide its internals: since Java 16 (JEP 396) and strictly since Java 17 (JEP 403), deep reflection on java.* private members throws InaccessibleObjectException unless the application passes --add-opens. Class-path code lives in the unnamed module, which reads every module but can use only exported packages. So in modern Java, public means public to readers of exported packages.'],
  ['t', 'How would you design a package’s visibility?', 'Start from the smallest possible public surface: the interfaces, value types (often records) and factories that callers truly need. Everything else, including implementation classes, helpers and constants used only inside, stays package-private, and fields are always private. Callers then depend only on the API, so the implementation can be split, renamed or replaced without breaking them.\nTests live in the same package under src/test/java and can exercise package-private helpers directly, so nothing needs widening for testing. Use protected only for intentional extension hooks, ideally methods rather than fields. In a modular build, additionally export only API packages and keep internal packages unexported, which enforces the boundary for other teams.'],
  ['t', 'What are nestmates and why were they introduced?', 'A nest is a top-level class together with all the classes nested inside it. The Java language always let nested classes access each other’s private members, but before Java 11 the JVM had no such concept: to read a private field of the outer class, an inner class went through package-private synthetic accessor methods (access$000) that javac generated.\nJEP 181 (Java 11) added NestHost and NestMembers attributes so the JVM itself grants private access between nestmates. That removed the synthetic accessors (slightly smaller class files, no accidental package-level exposure) and made reflection consistent: Field.get on a nestmate’s private field works without setAccessible. Class.getNestHost() and isNestmateOf() expose the information.'],
  ['t', 'When is protected the right choice, and what are its costs?', 'protected is for deliberate extension points: a template-method base class that lets subclasses override a hook such as protected abstract void onStart(), or a framework class meant to be subclassed. Exposing methods, not fields, keeps invariants under the base class’s control.\nThe costs are easy to underestimate. protected members are visible to every class in the package as well as to every subclass in any package, forever: they are part of the public contract for subclassers, so changing them breaks unknown code (the fragile base class problem). Protected fields are worst, because subclasses can break invariants directly. Prefer private fields, small protected hook methods, and composition when the variability does not need inheritance.'],
  ['c', 'Private per class', 'Write class `Money` with a private `long cents`, constructor `Money(long cents)`, `Money plus(Money other)` returning a new Money, `boolean sameAs(Money other)` comparing cents, and `long cents()`. Use the other object’s private field directly.', `class Money {
    long cents;
    Money(long cents) { }
    Money plus(Money other) { return this; }
    boolean sameAs(Money other) { return false; }
    long cents() { return cents; }
}`, `Money a = new Money(150), b = new Money(250);
checkEq(400L, a.plus(b).cents(), "plus");
checkEq(150L, a.cents(), "a unchanged");
check(a.plus(b).sameAs(new Money(400)), "sameAs");
check(!a.sameAs(b), "different");`, `class Money {
    private final long cents;
    Money(long cents) { this.cents = cents; }
    Money plus(Money other) { return new Money(cents + other.cents); }
    boolean sameAs(Money other) { return cents == other.cents; }
    long cents() { return cents; }
}`],
  ['c', 'Hidden implementation', 'Write a `public`-style API: interface `Shape` with `double area()`, a factory class `Shapes` with a private constructor and `static Shape square(double side)` and `static Shape circle(double r)`. The implementations must be `private static` nested classes of `Shapes` named `Square` and `Circle`, whose `toString()` returns `"Square(2.0)"` / `"Circle(1.0)"`.', `interface Shape { double area(); }
class Shapes {
    static Shape square(double side) { return null; }
    static Shape circle(double r) { return null; }
}`, `Shape s = Shapes.square(2.0), c = Shapes.circle(1.0);
checkEq(4.0, s.area(), "square area");
check(Math.abs(c.area() - Math.PI) < 1e-9, "circle area");
checkEq("Square(2.0)", s.toString(), "square toString");
checkEq("Circle(1.0)", c.toString(), "circle toString");
check(java.lang.reflect.Modifier.isPrivate(s.getClass().getModifiers()), "Square is private");`, `interface Shape { double area(); }
class Shapes {
    private Shapes() { }
    static Shape square(double side) { return new Square(side); }
    static Shape circle(double r) { return new Circle(r); }
    private static class Square implements Shape {
        private final double side;
        Square(double side) { this.side = side; }
        public double area() { return side * side; }
        @Override public String toString() { return "Square(" + side + ")"; }
    }
    private static class Circle implements Shape {
        private final double r;
        Circle(double r) { this.r = r; }
        public double area() { return Math.PI * r * r; }
        @Override public String toString() { return "Circle(" + r + ")"; }
    }
}`],
  ['c', 'Access report', 'Write `static String level(Class<?> c, String field)` in class `Access` that returns `"private"`, `"package"`, `"protected"` or `"public"` for the declared field, using `java.lang.reflect.Modifier`.', `class Access {
    static String level(Class<?> c, String field) throws Exception { return "public"; }
}`, `class Probe { private int a; int b; protected int c; public int d; }
checkEq("private", Access.level(Probe.class, "a"), "a");
checkEq("package", Access.level(Probe.class, "b"), "b");
checkEq("protected", Access.level(Probe.class, "c"), "c");
checkEq("public", Access.level(Probe.class, "d"), "d");`, `class Access {
    static String level(Class<?> c, String field) throws Exception {
        int m = c.getDeclaredField(field).getModifiers();
        if (java.lang.reflect.Modifier.isPrivate(m)) return "private";
        if (java.lang.reflect.Modifier.isProtected(m)) return "protected";
        if (java.lang.reflect.Modifier.isPublic(m)) return "public";
        return "package";
    }
}`],
],
'final-keyword': [
  ['m', 'What does `final` on a local variable mean?', ['The object is immutable', 'It is stored on the heap', 'It can be assigned only once', 'It is a constant shared by all threads'], 2, 'final variables are assigned exactly once.'],
  ['m', '`final int[] a = {1, 2};` Which statement compiles?', ['a = new int[3];', 'Both', 'Neither', 'a[0] = 9;'], 3, 'The array object is mutable; only the reference is final.'],
  ['m', 'What is a blank final?', ['A final with value null', 'A final that may be reassigned once', 'A final variable declared without an initialiser and assigned later exactly once', 'An empty final class'], 2, 'The compiler checks definite assignment on every path.'],
  ['m', 'A class has `private final String id;` and two constructors. What must hold?', ['Only one constructor must set id', 'id must be set in an initializer block', 'id gets null by default', 'Every constructor must assign id exactly once (directly or via this(…))'], 3, 'Otherwise the class does not compile.'],
  ['m', 'What does “effectively final” mean?', ['Declared final', 'Final after the method returns', 'Never reassigned after initialisation, even without the keyword', 'A static final field'], 2, 'Java 8 term; such locals can be captured by lambdas.'],
  ['m', 'Why can lambdas capture only effectively final locals?', ['Lambdas are static', 'Locals are on the heap', 'To make lambdas serialisable', 'They capture a copy of the value, which must not diverge from the variable'], 3, 'The lambda may outlive the frame, so it holds a copy.'],
  ['m', 'What does the JMM guarantee for final fields?', ['Nothing special', 'They are volatile', 'Once the constructor completes (without this escaping), every thread sees their constructed values', 'They are stored in registers'], 2, 'JLS 17.5: final field freeze.'],
  ['m', 'Which keyword prevents a method from being overridden?', ['static', 'private only', 'sealed', 'final'], 3, 'final methods cannot be overridden (private ones are not inherited at all).'],
  ['m', 'Can a subclass overload a final method?', ['No', 'Only in the same package', 'Yes, final only blocks overriding', 'Only if static'], 2, 'A different parameter list is a new method.'],
  ['m', 'Which JDK classes are final?', ['ArrayList', 'Thread', 'AbstractList', 'String and Integer'], 3, 'String and the wrapper classes are final for immutability and security.'],
  ['m', 'Are records final?', ['No', 'Only if declared final', 'Yes, implicitly', 'Only nested records'], 2, 'Records are implicitly final classes with private final fields.'],
  ['m', 'What does `sealed interface Shape permits Circle, Square` add over `final`?', ['Nothing', 'It allows any subtype in the package', 'It makes Shape immutable', 'It allows exactly the listed subtypes'], 3, 'Sealed types (Java 17) restrict, rather than forbid, subtyping.'],
  ['m', 'Is `final` on a local variable visible in the bytecode?', ['Yes, as a flag', 'No, it is only a compile-time check', 'Yes, as a constant pool entry', 'Only with -g'], 1, 'Local variable finality is not recorded; the bytecode is identical.'],
  ['m', 'Why are final methods not much faster in HotSpot?', ['They are slower', 'Class hierarchy analysis lets the JIT inline non-final methods with a single implementation anyway', 'The JIT ignores final', 'They are interpreted'], 1, 'CHA inlines and deoptimises if a new subclass loads.'],
  ['m', 'Which field can deep reflection NOT modify even after setAccessible(true)?', ['A private final instance field', 'A static final field', 'A package-private final field', 'A protected final field'], 1, 'Static final fields (and record fields) cannot be set via Field.set.'],
  ['m', 'What does JEP 500 (JDK 26) do about final fields?', ['Removes the keyword', 'Warns when deep reflection mutates final fields, preparing to forbid it by default', 'Makes all fields final', 'Nothing'], 1, '“Prepare to Make Final Mean Final”.'],
  ['m', 'Since Mockito 5, mocking a final class:', ['Is impossible', 'Works by default with the inline mock maker', 'Needs PowerMock', 'Needs the class to be sealed'], 1, 'The inline mock maker became the default in Mockito 5.'],
  ['m', 'Why do Spring @Transactional classes usually need to be non-final?', ['Spring reads final fields', 'Spring may create CGLIB subclasses (proxies) of them', 'Annotations require it', 'They do not'], 1, 'Class-based proxies subclass the bean and override its methods.'],
  ['m', 'Which is implicitly final?', ['A regular catch parameter', 'A multi-catch parameter like catch (IOException | SQLException e)', 'Every method parameter', 'Every local in a lambda'], 1, 'Multi-catch parameters cannot be reassigned.'],
  ['m', 'What is the risk of `public static final String[] CODES = {…};`?', ['None', 'Any code can change the array’s elements', 'It does not compile', 'It is slow'], 1, 'A final array reference still exposes mutable elements; expose List.of(...) instead.'],
  ['o', `import java.util.*;
public class Main {
    public static void main(String[] args) {
        final List<Integer> xs = new ArrayList<>(List.of(1, 2));
        xs.add(3);
        xs.remove(Integer.valueOf(1));
        System.out.println(xs);
    }
}`, ['[2, 3]', '[1, 2]', 'Does not compile', '[1, 3]'], 0, 'final does not stop mutation of the list.'],
  ['o', `public class Main {
    public static void main(String[] args) {
        final int x;
        boolean big = args.length == 0;
        if (big) x = 10; else x = 1;
        System.out.println(x * 2);
    }
}`, ['20', '2', 'Does not compile: x might not be initialized', '0'], 0, 'No arguments, so big is true and x = 10; both branches assign once.'],
  ['o', `import java.util.function.*;
public class Main {
    public static void main(String[] args) {
        int base = 5;
        IntUnaryOperator add = v -> v + base;
        System.out.println(add.applyAsInt(1) + add.applyAsInt(2));
    }
}`, ['13', '6', '7', 'Does not compile'], 0, 'base is effectively final: 6 + 7 = 13.'],
  ['o', `public class Main {
    public static void main(String[] args) {
        int[] box = {0};
        Runnable r = () -> box[0] += 5;
        r.run();
        r.run();
        System.out.println(box[0]);
    }
}`, ['10', '5', '0', 'Does not compile'], 0, 'box is effectively final; its element is mutated.'],
  ['o', `class T {
    final String run() { return "<" + body() + ">"; }
    String body() { return "t"; }
}
class U extends T {
    String body() { return "u"; }
    String run(int n) { return run().repeat(n); }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(new U().run(2));
    }
}`, ['<u><u>', '<t><t>', '<u>', 'Does not compile: run is final'], 0, 'run(int) is an overload, not an override; body is overridden.'],
  ['o', `import java.util.*;
public class Main {
    static final List<String> L = Collections.unmodifiableList(new ArrayList<>(List.of("a")));
    public static void main(String[] args) {
        try {
            L.add("b");
            System.out.println("added");
        } catch (UnsupportedOperationException e) {
            System.out.println("UOE " + L);
        }
    }
}`, ['UOE [a]', 'added', 'Does not compile', 'UOE [a, b]'], 0, 'The unmodifiable view rejects add at run time.'],
  ['o', `import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<String> src = new ArrayList<>(List.of("a"));
        final List<String> view = Collections.unmodifiableList(src);
        final List<String> copy = List.copyOf(src);
        src.add("b");
        System.out.println(view + " " + copy);
    }
}`, ['[a, b] [a]', '[a] [a]', '[a, b] [a, b]', '[a] [a, b]'], 0, 'A view reflects changes to the source; copyOf takes a snapshot.'],
  ['o', `class Holder {
    final int a;
    final int b;
    Holder(int x) {
        a = x;
        b = a * 3;
    }
}
public class Main {
    public static void main(String[] args) {
        Holder h = new Holder(4);
        System.out.println(h.a + h.b);
    }
}`, ['16', '12', '4', 'Does not compile'], 0, 'a is assigned before it is read: 4 + 12 = 16.'],
  ['o', `public class Main {
    static final boolean DEBUG = false;
    public static void main(String[] args) {
        int n = 0;
        if (DEBUG) n += 100;
        for (final String s : new String[] {"x", "yy"}) n += s.length();
        System.out.println(n);
    }
}`, ['3', '103', 'Does not compile: s is final', '2'], 0, 'DEBUG is false; a final loop variable is fresh each iteration.'],
  ['o', `public class Main {
    static String f(final StringBuilder sb) {
        sb.append("!");
        return sb.toString();
    }
    public static void main(String[] args) {
        StringBuilder sb = new StringBuilder("hi");
        f(sb);
        System.out.println(f(sb));
    }
}`, ['hi!!', 'hi!', 'hi', 'Does not compile'], 0, 'A final parameter can still be used to mutate the object.'],
  ['o', `import java.lang.reflect.*;
final class Money {
    private final long cents = 5;
    long cents() { return cents; }
}
public class Main {
    public static void main(String[] args) throws Exception {
        System.out.println(Modifier.isFinal(Money.class.getModifiers()) + " "
            + Modifier.isFinal(Money.class.getDeclaredField("cents").getModifiers()) + " "
            + new Money().cents());
    }
}`, ['true true 5', 'true false 5', 'false true 5', 'true true 0'], 0, 'Both the class and the field carry the final flag.'],
  ['o', `record Point(int x, int y) { }
public class Main {
    public static void main(String[] args) {
        System.out.println(java.lang.reflect.Modifier.isFinal(Point.class.getModifiers()) + " " + new Point(1, 2).x());
    }
}`, ['true 1', 'false 1', 'true 2', 'Does not compile'], 0, 'Records are implicitly final.'],
  ['t', 'Does `final` make an object immutable? Explain.', 'No. final applies to the variable, not to the object it refers to. final List<String> names = new ArrayList<>() means names will always refer to that same ArrayList, but the list itself is fully mutable: add, remove and clear all work. The same holds for final arrays, where elements can be reassigned.\nImmutability is a property of the class: private final fields, no mutators, defensive copies of mutable inputs and outputs, and usually a final class. For collections, use List.of or List.copyOf for true immutable copies, or Collections.unmodifiableList for a read-only view that still reflects changes to the underlying list. A public static final array is a classic bug because callers can change its elements.'],
  ['t', 'What are blank finals and how does the compiler check them?', 'A blank final is a final variable declared without an initialiser: a local such as final String label; or a field such as private final long id;. It must be assigned exactly once before use. For locals, definite assignment analysis checks every path: an if without else, or an assignment inside a loop, is a compile error.\nFor instance fields, every constructor must assign the field exactly once, either directly or by delegating with this(…); static blank finals must be assigned in a static initializer. This makes final fields a cheap correctness tool: a forgotten assignment, or the name = name shadowing mistake, becomes a compile error instead of a null at run time.'],
  ['t', 'Why must captured local variables be effectively final?', 'A lambda or an anonymous or local class can outlive the method that created it: it may be stored in a field, passed to another thread or run after the method has returned and its stack frame is gone. So Java does not let it share the local’s stack slot; it copies the value into the lambda object (a synthetic field of the inner class, or an argument to the lambda factory).\nIf the variable could change after the copy, the lambda and the method would silently disagree. Requiring the variable to be final or effectively final (never reassigned, Java 8) makes the copy indistinguishable from sharing. To share mutable state, capture a reference to a mutable object such as an AtomicInteger or a field.'],
  ['t', 'Explain the Java Memory Model guarantee for final fields.', 'JLS 17.5 says that when a constructor completes, the object’s final fields are frozen. Any thread that later obtains a reference to the object, even through a racy, unsynchronised read, is guaranteed to see the final fields with the values set in the constructor, and to see the objects they refer to at least as up to date as at the freeze.\nOrdinary fields have no such guarantee: due to reordering, another thread could see the reference before the field writes. This is the foundation of thread-safe immutable objects like String. The guarantee is void if this escapes during construction, for example by registering a listener or starting a thread in the constructor before it finishes.'],
  ['t', 'When would you make a method final?', 'When a subclass must not change its behaviour. The classic case is the template method pattern: the public algorithm is a final method that calls protected or package-private hooks, so subclasses can customise steps but never the overall sequence or its invariants. Another case is methods called from constructors, where an override could run on a half-built object.\nSecurity-sensitive checks and methods that maintain invariants (such as equals in a hierarchy designed around it) are other candidates. Making a method final does not prevent overloading, and it is redundant for private methods (not inherited), for static methods (hidden, not overridden, though final stops hiding) and for every method of a final class. Performance is not a good reason.'],
  ['t', 'Why are String and the wrapper classes final?', 'Immutability and security. If String could be subclassed, a subclass could override methods like length or charAt, or add mutable state, so a String passed to a security check (a file path, a class name, a permission) could change after the check. Because String is final and immutable, it can be shared freely, cached in the string pool, used as a HashMap key and safely passed across threads.\nThe wrappers (Integer, Long …) are final for the same reasons, plus caching: Integer.valueOf returns shared instances for -128 to 127, which is only safe if nobody can create mutable subclasses. Making a value class final also keeps equals and hashCode consistent, because no subclass can add state that breaks the contract.'],
  ['t', 'Compare final, sealed and open classes.', 'A final class cannot be extended at all; it suits value types, utilities and any class not designed for inheritance. An open class (no modifier) can be extended by anyone, which is right for deliberate extension points, but it must document how methods use each other, since subclasses can break those self-use patterns.\nSealed classes and interfaces (Java 17) sit in between: sealed interface Shape permits Circle, Square allows exactly the listed subtypes, each of which must be final, sealed or non-sealed. The compiler then knows the full set, which enables exhaustive switch over sealed hierarchies without a default branch. Use sealed for closed domain models (payment methods, AST nodes) and final for single concrete types.'],
  ['t', 'Can a final field ever change after construction?', 'In normal Java code, no. Through deep reflection, sometimes: Field.setAccessible(true) followed by set can overwrite a non-static final instance field of an ordinary class (not static finals, record fields or hidden-class fields). Serialisation and some frameworks have relied on this.\nThe change may still be invisible. Reads of a constant variable (final int limit = 10) were replaced by the literal at compile time, and the JIT may have folded final values it trusts. Other threads lose the JMM freeze guarantee. JDK 26 (JEP 500) begins warning about final field mutation by reflection as a step towards disallowing it unless explicitly enabled, so code should set finals only through constructors.'],
  ['t', 'Does declaring things final improve performance?', 'Very little in modern HotSpot. final on locals and parameters is not in the bytecode at all. Non-final methods are inlined by the JIT when class hierarchy analysis shows a single implementation, with deoptimisation if a subclass is loaded later, so final methods give little extra. Megamorphic call sites are slow regardless of final.\nThe exceptions: static final constants are inlined by javac and folded by the JIT, enabling dead-code elimination of if (DEBUG) blocks; and the JVM treats final fields as constant in some trusted cases (records, hidden classes, certain JDK internals), which JEP 500 aims to extend. Final fields also enable cheaper safe publication. Use final for design clarity and safety first.'],
  ['t', 'Should every class be final by default?', 'Effective Java recommends designing and documenting for inheritance or else prohibiting it. A class not designed for subclassing has internal self-use (which public methods call which) that subclasses can break, and every protected member becomes a permanent contract. Making such classes final, and using composition for reuse, avoids the fragile base class problem.\nPractical exceptions exist. Frameworks that create runtime subclasses need non-final classes and methods: Spring CGLIB proxies for @Configuration and class-based @Transactional beans, and Hibernate lazy-loading proxies for entities. Mocking used to be another reason, but Mockito 5’s default inline mock maker mocks final classes. A sensible rule: final for value types and internals, open only with documented extension points.'],
  ['c', 'Make it final-safe', 'Class `Order` must have `private final` fields `id` (String) and `items` (List<String>). The constructor takes an id and a list and must store a **copy**, so later changes to the caller’s list do not affect the order; `items()` must return a list the caller cannot modify. `count()` returns the number of items.', `class Order {
    String id;
    java.util.List<String> items;
    Order(String id, java.util.List<String> items) { this.id = id; this.items = items; }
    java.util.List<String> items() { return items; }
    int count() { return items.size(); }
}`, `List<String> src = new ArrayList<>(List.of("pen", "ink"));
Order o = new Order("A1", src);
src.add("paper");
checkEq(2, o.count(), "copy on the way in");
boolean blocked = false;
try { o.items().add("x"); } catch (UnsupportedOperationException e) { blocked = true; }
check(blocked, "items() is unmodifiable");
checkEq(2, o.count(), "still 2");
check(java.lang.reflect.Modifier.isFinal(Order.class.getDeclaredField("items").getModifiers()), "items is final");`, `class Order {
    private final String id;
    private final java.util.List<String> items;
    Order(String id, java.util.List<String> items) {
        this.id = id;
        this.items = java.util.List.copyOf(items);
    }
    java.util.List<String> items() { return items; }
    int count() { return items.size(); }
}`],
  ['c', 'Template method', 'Write abstract class `Report` with a **final** method `String render()` that returns `header() + "|" + body() + "|end"`, where `String header()` returns `"REPORT"` (overridable) and `abstract String body()`. Write `class Sales extends Report` whose body is `"sales"` and whose header is `"SALES"`.', `abstract class Report {
    String render() { return body(); }
    String header() { return ""; }
    abstract String body();
}
class Sales extends Report {
    String body() { return ""; }
}`, `checkEq("SALES|sales|end", new Sales().render(), "render");
check(java.lang.reflect.Modifier.isFinal(Report.class.getDeclaredMethod("render").getModifiers()), "render is final");
Report anon = new Report() { String body() { return "x"; } };
checkEq("REPORT|x|end", anon.render(), "default header");`, `abstract class Report {
    final String render() { return header() + "|" + body() + "|end"; }
    String header() { return "REPORT"; }
    abstract String body();
}
class Sales extends Report {
    @Override String header() { return "SALES"; }
    String body() { return "sales"; }
}`],
  ['c', 'Counter without reassignment', 'Write `static int countLong(java.util.List<String> words, int min)` in class `Words` that counts words longer than `min` using `forEach` with a lambda. The lambda cannot reassign a local, so use a mutable holder such as `java.util.concurrent.atomic.AtomicInteger` or `int[]`.', `class Words {
    static int countLong(java.util.List<String> words, int min) {
        int n = 0;
        return n;
    }
}`, `checkEq(2, Words.countLong(List.of("a", "abcd", "abcdef", "ab"), 3), "two long words");
checkEq(0, Words.countLong(List.of(), 1), "empty");
checkEq(3, Words.countLong(List.of("xx", "yy", "zz"), 1), "all");`, `class Words {
    static int countLong(java.util.List<String> words, int min) {
        java.util.concurrent.atomic.AtomicInteger n = new java.util.concurrent.atomic.AtomicInteger();
        words.forEach(w -> { if (w.length() > min) n.incrementAndGet(); });
        return n.get();
    }
}`],
],
'nested-classes': [
  ['m', 'Which nested class has no reference to an enclosing instance?', ['Inner class', 'Anonymous class in an instance method', 'Static nested class', 'Local class in an instance method'], 2, 'Static nested classes are not tied to an outer object.'],
  ['m', 'What is the correct way to create `Outer.Inner` (non-static) from static code?', ['new Outer.Inner()', 'Outer.new Inner()', 'outer.new Inner() with an Outer instance outer', 'Inner.new Outer()'], 2, 'The qualified class instance creation expression supplies the enclosing instance.'],
  ['m', 'Inside inner class `Inner`, how do you refer to the outer field `name` when Inner also has a field `name`?', ['super.name', 'Outer.name', 'Outer.this.name', 'this$0.name'], 2, 'Outer.this is the enclosing instance.'],
  ['m', 'What does javac add to an inner class that uses its outer instance?', ['A static field', 'A getOuter() method', 'Nothing', 'A synthetic field (this$0) and an extra constructor parameter'], 3, 'The outer reference is passed to the constructor and stored.'],
  ['m', 'What happens on `Outer o = null; o.new Inner();`?', ['Inner gets a null outer', 'Compile error', 'IllegalStateException', 'NullPointerException'], 3, 'javac inserts a null check on the enclosing instance.'],
  ['m', 'Since which Java version may inner classes declare static members (beyond constants)?', ['Java 8', 'Java 11', 'Java 16', 'Never'], 2, 'JEP 395 (records, Java 16) relaxed the restriction.'],
  ['m', 'What may a local class capture from its enclosing method?', ['Any local', 'Only static fields', 'Nothing', 'Effectively final locals and parameters'], 3, 'Captured values are copied, so they must not change.'],
  ['m', 'Which of these can be declared locally (inside a method) since Java 16?', ['Only classes', 'Packages', 'Modules', 'Records, enums and interfaces'], 3, 'Local records, enums and interfaces are implicitly static.'],
  ['m', 'Can an anonymous class declare a constructor?', ['Yes', 'Only a no-arg one', 'Only if it extends a class', 'No, but it can use instance initializer blocks and pass arguments to the super constructor'], 3, 'It has no name, so it cannot declare a constructor.'],
  ['m', 'Can an anonymous class implement two interfaces at once?', ['Yes', 'Only functional interfaces', 'Only if one is Serializable', 'No, it has exactly one named supertype'], 3, 'new X() { } names a single class or interface.'],
  ['m', 'In a lambda inside an instance method, `this` refers to:', ['The lambda object', 'The enclosing instance', 'null', 'The functional interface'], 1, 'Lambdas are lexically scoped; they do not introduce a new this.'],
  ['m', 'Which produces a .class file on disk for each occurrence?', ['A lambda', 'An anonymous class', 'A method reference', 'A local variable'], 1, 'Anonymous classes compile to Outer$1.class etc.; lambdas are spun at run time.'],
  ['m', 'Why is `ArrayList.Itr` an inner (non-static) class?', ['By accident', 'It must read the list’s elementData and modCount', 'Inner classes are faster', 'To be serialisable'], 1, 'An iterator is a view of one particular list.'],
  ['m', 'Why is `LinkedList.Node` a static nested class?', ['Nodes must be public', 'A node does not need its list; an inner class would add a wasted reference per node', 'Static classes are immutable', 'Generics require it'], 1, 'Effective Java item 24.'],
  ['m', 'What memory problem can an inner-class listener stored in a static list cause?', ['Stack overflow', 'The outer object can never be garbage collected while the listener is reachable', 'Duplicate classes', 'None'], 1, 'this$0 keeps the outer instance alive.'],
  ['m', 'Serializing an instance of a (non-static) inner class also tries to serialize:', ['Nothing else', 'Its enclosing instance', 'Its class loader', 'Its static fields'], 1, 'The hidden outer reference is part of the object graph.'],
  ['m', 'Since JDK 18, when does javac omit the `this$0` field?', ['Never', 'When the inner class never uses its outer instance (and is not serializable)', 'Always', 'For anonymous classes only'], 1, 'Unused enclosing instance fields are no longer emitted.'],
  ['m', 'Can a static nested class read the private instance fields of its outer class?', ['No, never', 'Yes, through a reference to an outer object it is given', 'Yes, directly by simple name', 'Only static fields are visible'], 1, 'It shares private access but has no implicit outer instance.'],
  ['m', 'What is the class file name of a local class `Counter` declared in `Main.main`?', ['Counter.class', 'Main$Counter.class', 'Main$1Counter.class', 'Main.Counter.class'], 2, 'Local classes get a number before their name.'],
  ['m', 'Which modifier can a local class NOT have?', ['final', 'abstract', 'public', 'none of these is allowed'], 2, 'Local classes have no access modifiers; they may be final or abstract.'],
  ['o', `class Outer {
    int x = 1;
    class Inner {
        int x = 2;
        int sum() { int x = 3; return x + this.x + Outer.this.x; }
    }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(new Outer().new Inner().sum());
    }
}`, ['6', '3', '9', 'Does not compile'], 0, 'Local 3 + inner field 2 + outer field 1.'],
  ['o', `class Counter {
    int n;
    class Step { void go() { n++; } }
}
public class Main {
    public static void main(String[] args) {
        Counter c = new Counter();
        Counter.Step a = c.new Step(), b = c.new Step();
        a.go(); b.go(); b.go();
        System.out.println(c.n);
    }
}`, ['3', '1', '2', '0'], 0, 'Both Steps share the same outer Counter.'],
  ['o', `class Box {
    static int made;
    static class Part { Part() { made++; } }
}
public class Main {
    public static void main(String[] args) {
        new Box.Part();
        new Box.Part();
        System.out.println(Box.made);
    }
}`, ['2', '0', '1', 'Does not compile: needs a Box instance'], 0, 'A static nested class needs no outer instance and may update outer statics.'],
  ['o', `public class Main {
    String who = "outer";
    void run() {
        Runnable a = new Runnable() {
            String who = "anon";
            public void run() { System.out.print(this.who + " "); }
        };
        Runnable b = () -> System.out.print(this.who + " ");
        a.run();
        b.run();
        System.out.println();
    }
    public static void main(String[] args) { new Main().run(); }
}`, ['anon outer ', 'outer outer ', 'anon anon ', 'outer anon '], 0, 'Anonymous this = anonymous object; lambda this = Main.'],
  ['o', `import java.util.function.*;
public class Main {
    public static void main(String[] args) {
        int base = 100;
        class Adder implements IntUnaryOperator {
            int calls;
            public int applyAsInt(int v) { calls++; return v + base; }
        }
        Adder add = new Adder();
        int r = add.applyAsInt(1) + add.applyAsInt(2);
        System.out.println(r + " " + add.calls);
    }
}`, ['203 2', '3 2', '203 0', 'Does not compile'], 0, '101 + 102 = 203; the local class keeps its own call count.'],
  ['o', `import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<String> names = new ArrayList<>(List.of("bob", "Al", "cy"));
        names.sort(new Comparator<String>() {
            public int compare(String a, String b) { return a.length() - b.length(); }
        });
        System.out.println(names);
    }
}`, ['[Al, cy, bob]', '[Al, bob, cy]', '[bob, Al, cy]', '[cy, Al, bob]'], 0, 'Sorted by length; List.sort is stable, so Al stays before cy.'],
  ['o', `public class Main {
    public static void main(String[] args) {
        Object o = new Object() {
            @Override public String toString() { return "custom"; }
        };
        System.out.println(o + " " + (o.getClass() == Object.class) + " " + o.getClass().isAnonymousClass());
    }
}`, ['custom false true', 'custom true false', 'java.lang.Object false true', 'custom false false'], 0, 'The anonymous subclass overrides toString; its class is not Object.'],
  ['o', `abstract class Greeter {
    final String name;
    Greeter(String name) { this.name = name; }
    abstract String greet();
}
public class Main {
    public static void main(String[] args) {
        Greeter g = new Greeter("Ann") {
            String suffix;
            { suffix = "!"; }
            String greet() { return "Hi " + name + suffix; }
        };
        System.out.println(g.greet());
    }
}`, ['Hi Ann!', 'Hi null!', 'Hi Annnull', 'Does not compile: anonymous class with argument'], 0, 'Arguments go to the superclass constructor; the initializer block sets suffix.'],
  ['o', `class Shop {
    private int stock = 5;
    static class Audit {
        int read(Shop s) { return s.stock; }
    }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(new Shop.Audit().read(new Shop()));
    }
}`, ['5', 'Does not compile: stock is private', '0', 'Does not compile: Audit needs a Shop instance'], 0, 'Nestmates share private access; the Shop is passed explicitly.'],
  ['o', `public class Main {
    interface Op { int apply(int x); }
    public static void main(String[] args) {
        record Pair(String k, int v) { }
        Pair p = new Pair("a", 2);
        Op twice = x -> x * 2;
        System.out.println(p.k() + twice.apply(p.v()));
    }
}`, ['a4', 'a2', '4a', 'Does not compile: local record'], 0, 'Local records are allowed since Java 16.'],
  ['o', `class Outer {
    class A { }
    static class B { }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(Outer.A.class.getName() + " " + Outer.B.class.getSimpleName() + " "
            + java.lang.reflect.Modifier.isStatic(Outer.B.class.getModifiers()));
    }
}`, ['Outer$A B true', 'Outer.A B true', 'Outer$A Outer$B true', 'Outer$A B false'], 0, 'Binary names use $, simple names drop the outer part; B is static.'],
  ['o', `public class Main {
    static int counter = 0;
    public static void main(String[] args) {
        Runnable r1 = new Runnable() { public void run() { counter += 1; } };
        Runnable r2 = new Runnable() { public void run() { counter += 10; } };
        r1.run(); r2.run(); r1.run();
        System.out.println(counter + " " + (r1.getClass() == r2.getClass()));
    }
}`, ['12 false', '12 true', '21 false', '3 false'], 0, '1 + 10 + 1 = 12; each anonymous class expression is a different class.'],
  ['t', 'Describe the four kinds of nested classes in Java.', 'A static nested class is declared as a static member of another class; it has no enclosing instance and behaves like a top-level class with a scoped name (Map.Entry, LinkedList.Node, builders). An inner class is a non-static member class; each instance holds a hidden reference to an instance of the outer class and can use its fields directly.\nA local class is declared inside a method or block, visible only there, and can capture effectively final locals (and the enclosing instance in instance code). An anonymous class is declared and instantiated in a single expression, extends one class or implements one interface, and also captures. All of them can access the enclosing class’s private members, and each compiles to its own Outer$… class file.'],
  ['t', 'How does an inner class access its enclosing instance?', 'javac compiles the inner class into a separate class, Outer$Inner, and gives it a synthetic final field (this$0) plus an extra first constructor parameter of type Outer. The expression outer.new Inner() becomes new Outer$Inner(outer) after a null check, so a null outer throws NullPointerException. Inside the inner class, a use of an outer field x becomes this$0.x, and Outer.this is just this$0.\nWithin Outer’s own instance methods, new Inner() is shorthand for this.new Inner(). Since Java 11 the JVM understands nestmates, so private access needs no accessor methods, and since JDK 18 javac omits this$0 if the inner class never uses it, though the constructor still takes the outer reference.'],
  ['t', 'Why can inner and anonymous classes cause memory leaks?', 'Each instance of an inner class, and of an anonymous or local class created in instance code, holds a strong reference to its enclosing object. As long as the inner object is reachable, the outer object and everything it references cannot be garbage collected. Registering such a listener in a static or long-lived registry, posting it to a long-lived queue, or caching an inner iterator therefore keeps the outer object alive indefinitely.\nThe Android Handler and Activity leak is the famous example; in server code it is listeners and callbacks registered on singletons. Fixes: make member classes static unless they need the outer instance, pass only the data needed, unregister listeners, prefer lambdas (which capture this only if used), or use weak references deliberately.'],
  ['t', 'Compare anonymous classes and lambdas.', 'Both create behaviour inline, but they differ in scope and implementation. An anonymous class introduces a new scope: this refers to the anonymous instance, and its members can shadow outer names. A lambda is lexically scoped: this and names mean the same as in the enclosing code. Lambdas can only implement functional interfaces; anonymous classes can extend classes, implement interfaces with several abstract methods, hold fields and use initializer blocks.\nImplementation: each anonymous class is a real class file created with new on every evaluation, and in instance code it always captures the enclosing object. A lambda compiles to a private method and an invokedynamic call site; the JVM spins its class at run time, non-capturing lambdas are cached singletons, and the enclosing this is captured only if used.'],
  ['t', 'When should a member class be static?', 'Whenever it does not need access to an instance of the enclosing class. Effective Java item 24 makes this the default: a static member class is smaller (no hidden reference), can be instantiated without an outer object, cannot accidentally keep a large outer object alive, and serialises without dragging the outer object along.\nUse a non-static inner class only when each nested object is conceptually a view or helper of one specific outer object and needs its state, for example an iterator over a collection’s internal array, or a map’s keySet view. Nodes, entries, builders, helpers and result types should be static nested classes, or nested records and enums, which are implicitly static.'],
  ['t', 'What can a local class capture, and how?', 'A local class can use the enclosing method’s local variables and parameters only if they are final or effectively final, and, when declared in an instance method, the enclosing instance. javac implements captured locals as synthetic fields (named val$x) that are filled through extra constructor parameters, so the local class holds copies of the values.\nBecause they are copies, the variables must not change after capture, which is the same rule as for lambdas. Local classes can have state and several methods, which lambdas cannot. Java 16 also allows local records, enums and interfaces; these are implicitly static, cannot capture locals or the enclosing instance, and are handy for intermediate data inside one method.'],
  ['t', 'What does `this` mean inside different kinds of nested code?', 'In an inner class method, this is the inner instance, and Outer.this is the enclosing instance. In a static nested class, this is the nested instance and there is no Outer.this. In an anonymous class, this is the anonymous object; to reach the enclosing object you write Outer.this.\nIn a lambda, this means exactly what it means in the enclosing method: the enclosing instance (or it is illegal in static code). This difference explains puzzles where an anonymous Runnable prints its own field while an equivalent lambda prints the outer field, and why converting an anonymous class to a lambda can change behaviour if the body used this or shadowed names.'],
  ['t', 'How does the JDK use nested classes, and why?', 'ArrayList.iterator() returns a private inner class Itr, because an iterator must read the list’s elementData, size and modCount for fail-fast behaviour: it is a view of one specific list. HashMap’s keySet, values and entrySet views are inner classes for the same reason.\nLinkedList.Node and HashMap.Node are private static nested classes: a node is just data and does not need to know its owner, so a hidden outer reference would waste memory in every node. Map.Entry is a nested interface (implicitly static), AbstractMap.SimpleEntry a public static nested class, and builders such as HttpRequest.Builder are nested interfaces. The choice follows the rule: inner for views of an outer object, static for everything else.'],
  ['t', 'Can a static nested class access the instance members of the outer class?', 'Not implicitly. A static nested class has no enclosing instance, so there is no Outer.this and a simple name like count cannot refer to an outer instance field; the compiler reports that a non-static variable cannot be referenced from a static context.\nIt can, however, access them through an explicit reference: because the nested class is a nestmate, outerRef.count works even when count is private. That is how builders fill private fields of the object they build, and how a static Audit helper can inspect a private balance. It can also use the outer class’s static members directly by simple name.'],
  ['t', 'Why must variables captured by anonymous classes be effectively final?', 'The anonymous class instance may outlive the method invocation that created it: it can be stored, returned or run on another thread after the stack frame is gone. So Java does not share the local’s storage; it copies the current value into a synthetic field of the anonymous class when the instance is created.\nIf the local could be reassigned later, the copy and the original would diverge silently, giving confusing behaviour. Java therefore requires captured locals to be final, or since Java 8 effectively final (never reassigned). If you need to share changing state, capture a reference to a mutable object, such as an AtomicInteger or a field of an object, and mutate that.'],
  ['c', 'Static builder', 'Write class `Email` with private final fields `to`, `subject`, `body`, a private constructor, getters `to()`, `subject()`, `body()`, and a **static nested** class `Builder` with `to(String)`, `subject(String)`, `body(String)` (each returns the builder) and `build()`, which throws `IllegalStateException` if `to` was not set. Default subject is `"(none)"` and default body `""`.', `class Email {
    String to, subject, body;
    class Builder {
        Builder to(String t) { return this; }
        Builder subject(String s) { return this; }
        Builder body(String b) { return this; }
        Email build() { return new Email(); }
    }
    String to() { return to; }
    String subject() { return subject; }
    String body() { return body; }
}`, `Email e = new Email.Builder().to("a@x.io").subject("Hi").build();
checkEq("a@x.io", e.to(), "to");
checkEq("Hi", e.subject(), "subject");
checkEq("", e.body(), "default body");
checkEq("(none)", new Email.Builder().to("b@x.io").build().subject(), "default subject");
boolean threw = false;
try { new Email.Builder().build(); } catch (IllegalStateException ex) { threw = true; }
check(threw, "missing to rejected");`, `class Email {
    private final String to, subject, body;
    private Email(Builder b) { to = b.to; subject = b.subject; body = b.body; }
    static class Builder {
        private String to, subject = "(none)", body = "";
        Builder to(String t) { to = t; return this; }
        Builder subject(String s) { subject = s; return this; }
        Builder body(String b) { body = b; return this; }
        Email build() {
            if (to == null) throw new IllegalStateException("to is required");
            return new Email(this);
        }
    }
    String to() { return to; }
    String subject() { return subject; }
    String body() { return body; }
}`],
  ['c', 'Inner iterator', 'Write class `Range implements Iterable<Integer>` with constructor `Range(int from, int to)` (to exclusive) and an **inner** class `Iter implements java.util.Iterator<Integer>` returned by `iterator()`. Each `Iter` must keep its own position, so two iterators over the same range are independent. `next()` past the end throws `java.util.NoSuchElementException`.', `class Range implements Iterable<Integer> {
    Range(int from, int to) { }
    public java.util.Iterator<Integer> iterator() { return java.util.Collections.emptyIterator(); }
}`, `List<Integer> got = new ArrayList<>();
for (int i : new Range(2, 5)) got.add(i);
checkEq(List.of(2, 3, 4), got, "iterates");
Range r = new Range(0, 2);
Iterator<Integer> a = r.iterator(), b = r.iterator();
a.next();
checkEq(0, b.next(), "independent iterators");
a.next();
check(!a.hasNext(), "a done");
boolean threw = false;
try { a.next(); } catch (NoSuchElementException e) { threw = true; }
check(threw, "next past end throws");`, `class Range implements Iterable<Integer> {
    private final int from, to;
    Range(int from, int to) { this.from = from; this.to = to; }
    class Iter implements java.util.Iterator<Integer> {
        private int cur = from;
        public boolean hasNext() { return cur < to; }
        public Integer next() {
            if (!hasNext()) throw new java.util.NoSuchElementException();
            return cur++;
        }
    }
    public java.util.Iterator<Integer> iterator() { return new Iter(); }
}`],
  ['c', 'Counting listener', 'Write class `Button` with `void onClick(Runnable r)` that stores listeners and `void click()` that runs them all in order. Then write `static int[] wire(Button b)` in class `Wiring` that registers two **anonymous classes** (not lambdas): the first adds 1 to element 0 of a returned `int[2]`, the second adds 10 to element 1. Return the array.', `class Button {
    void onClick(Runnable r) { }
    void click() { }
}
class Wiring {
    static int[] wire(Button b) { return new int[2]; }
}`, `Button b = new Button();
int[] counts = Wiring.wire(b);
b.click();
b.click();
checkEq(2, counts[0], "first listener ran twice");
checkEq(20, counts[1], "second listener ran twice");`, `class Button {
    private final java.util.List<Runnable> listeners = new java.util.ArrayList<>();
    void onClick(Runnable r) { listeners.add(r); }
    void click() { for (Runnable r : listeners) r.run(); }
}
class Wiring {
    static int[] wire(Button b) {
        final int[] counts = new int[2];
        b.onClick(new Runnable() { public void run() { counts[0] += 1; } });
        b.onClick(new Runnable() { public void run() { counts[1] += 10; } });
        return counts;
    }
}`],
],
'object-class': [
  ['m', 'Which `Object` method is `final`?', ['toString', 'equals', 'getClass', 'hashCode'], 2, 'getClass, wait, notify and notifyAll are final.'],
  ['m', 'Which `Object` methods are `protected`?', ['equals and hashCode', 'wait and notify', 'toString and getClass', 'clone and finalize'], 3, 'clone and finalize are protected.'],
  ['m', 'What does the default `toString()` return?', ['The field values', 'The memory address', 'An empty string', 'getClass().getName() + "@" + Integer.toHexString(hashCode())'], 3, 'That is the documented default.'],
  ['m', 'Is the default `hashCode()` the object’s memory address?', ['Yes', 'Yes, but compressed', 'No, it is an identity hash generated once and stored in the object header', 'Only on 32-bit JVMs'], 2, 'Objects move during GC; the identity hash must not change.'],
  ['m', 'What does `System.identityHashCode(o)` return when `o`’s class overrides `hashCode()`?', ['The overridden value', '0', 'It throws', 'The identity hash, ignoring the override'], 3, 'It always returns Object’s identity hash.'],
  ['m', 'What happens if you override `equals` but not `hashCode`?', ['Nothing', 'Compile error', 'Equal objects may land in different hash buckets, so HashSet/HashMap lookups fail', 'equals stops working'], 2, 'The contract requires equal objects to have equal hash codes.'],
  ['m', 'Why does `public boolean equals(Money other)` cause bugs?', ['It is too slow', 'It is a compile error', 'It breaks hashCode', 'It overloads instead of overriding, so collections calling equals(Object) never use it'], 3, '@Override would flag it.'],
  ['m', 'What does `Object.clone()` do for a class that does not implement `Cloneable`?', ['Shallow copy', 'Deep copy', 'Throws CloneNotSupportedException', 'Returns null'], 2, 'Cloneable is the marker that enables the copy.'],
  ['m', 'What kind of copy does `Object.clone()` make?', ['Deep', 'Serialized', 'Shallow: fields copied, references shared', 'None'], 2, 'Mutable referenced objects are shared between original and copy.'],
  ['m', 'Does `clone()` call a constructor?', ['Yes, the no-arg one', 'Yes, the copy constructor', 'Only for records', 'No, the copy is created without running constructors'], 3, 'Object.clone allocates and copies fields directly.'],
  ['m', 'Which is generally preferred over `clone()`?', ['Serialization', 'Reflection', 'Copy constructors or copy factories', 'finalize'], 2, 'Effective Java item 13.'],
  ['m', 'What does `int[] b = a.clone();` give for an `int[] a`?', ['A shared array', 'A compile error: clone is protected', 'A deep copy of nested objects', 'A new array with the same values'], 3, 'Array clone is public and copies the elements; for int[] that is a full copy.'],
  ['m', 'Why are `wait()` and `notify()` defined in `Object`?', ['For historical accident only', 'Any object can be used as a monitor/lock', 'Threads extend Object', 'To allow overriding'], 1, 'They act on the object’s monitor.'],
  ['m', 'What must hold when calling `lock.notifyAll()`?', ['Nothing', 'The current thread must hold lock’s monitor', 'lock must be a Thread', 'lock must be volatile'], 1, 'Otherwise IllegalMonitorStateException.'],
  ['m', 'Why should `wait()` be called in a loop?', ['For performance', 'Spurious wakeups and changed conditions require re-checking', 'It returns a count', 'Java requires it syntactically'], 1, 'while (!condition) lock.wait();'],
  ['m', 'What is the status of `finalize()` since Java 18?', ['Recommended', 'Deprecated for removal (JEP 421)', 'Removed', 'Made final'], 1, 'Java 9 deprecated it; Java 18 deprecated it for removal.'],
  ['m', 'Which is the recommended replacement for finalization?', ['System.gc()', 'try-with-resources (AutoCloseable), with Cleaner as a safety net', 'Overriding hashCode', 'Weak references only'], 1, 'Deterministic cleanup first; Cleaner only as a backstop.'],
  ['m', 'What is `Objects.equals(null, null)`?', ['false', 'true', 'NullPointerException', 'Compile error'], 1, 'Both null counts as equal.'],
  ['m', '`Object o = "x";` What is `o.getClass()`?', ['Object.class', 'String.class', 'CharSequence.class', 'Class.class'], 1, 'getClass returns the runtime class.'],
  ['m', 'Can an interface declare a `default` method `toString()`?', ['Yes', 'No, a default method may not override a public Object method', 'Only if abstract', 'Only in sealed interfaces'], 1, 'Class methods would always win, so the compiler forbids it.'],
  ['o', `class P { }
public class Main {
    public static void main(String[] args) {
        P a = new P(), b = new P();
        System.out.println(a.equals(b) + " " + a.equals(a) + " " + a.toString().startsWith("P@"));
    }
}`, ['false true true', 'true true true', 'false true false', 'false false true'], 0, 'Identity equals; the default toString starts with the class name and @.'],
  ['o', `import java.util.*;
class Pt {
    final int x;
    Pt(int x) { this.x = x; }
    @Override public boolean equals(Object o) { return o instanceof Pt p && p.x == x; }
}
public class Main {
    public static void main(String[] args) {
        Set<Pt> s = new HashSet<>();
        s.add(new Pt(1));
        System.out.println(new Pt(1).equals(new Pt(1)) + " " + s.contains(new Pt(1)));
    }
}`, ['true false', 'true true', 'false false', 'false true'], 0, 'equals is overridden but hashCode is not, so the lookup checks the wrong bucket (almost always).'],
  ['o', `class M {
    final int v;
    M(int v) { this.v = v; }
    public boolean equals(M o) { return o != null && o.v == v; }
}
public class Main {
    public static void main(String[] args) {
        M a = new M(1), b = new M(1);
        Object ob = b;
        System.out.println(a.equals(b) + " " + a.equals(ob) + " " + java.util.List.of(a).contains(b));
    }
}`, ['true false false', 'true true true', 'false false false', 'true true false'], 0, 'equals(M) is an overload; calls with an Object argument use Object.equals.'],
  ['o', `import java.util.*;
class Bag implements Cloneable {
    List<String> items = new ArrayList<>();
    int count;
    public Bag clone() {
        try { return (Bag) super.clone(); } catch (CloneNotSupportedException e) { throw new AssertionError(); }
    }
}
public class Main {
    public static void main(String[] args) {
        Bag a = new Bag();
        a.items.add("x"); a.count = 1;
        Bag b = a.clone();
        b.items.add("y"); b.count = 2;
        System.out.println(a.items + " " + a.count);
    }
}`, ['[x, y] 1', '[x] 1', '[x, y] 2', '[x] 2'], 0, 'The list is shared (shallow copy); the int is copied.'],
  ['o', `class Nope {
    Object copy() throws CloneNotSupportedException { return clone(); }
}
public class Main {
    public static void main(String[] args) {
        try {
            new Nope().copy();
            System.out.println("copied");
        } catch (CloneNotSupportedException e) {
            System.out.println("not cloneable");
        }
    }
}`, ['not cloneable', 'copied', 'Does not compile', 'null'], 0, 'Without implementing Cloneable, Object.clone throws.'],
  ['o', `import java.util.Arrays;
public class Main {
    public static void main(String[] args) {
        int[][] a = {{1}, {2}};
        int[][] b = a.clone();
        b[0][0] = 5;
        b[1] = new int[] {9};
        System.out.println(Arrays.deepToString(a));
    }
}`, ['[[5], [2]]', '[[1], [2]]', '[[5], [9]]', '[[1], [9]]'], 0, 'Rows are shared; replacing a row in b does not affect a.'],
  ['o', `public class Main {
    public static void main(String[] args) {
        Object o = new java.util.ArrayList<String>();
        System.out.println((o.getClass() == java.util.List.class) + " " + (o instanceof java.util.List)
            + " " + o.getClass().getSimpleName());
    }
}`, ['false true ArrayList', 'true true ArrayList', 'false true List', 'false false ArrayList'], 0, 'getClass is the exact class ArrayList; instanceof accepts the interface.'],
  ['o', `public class Main {
    public static void main(String[] args) {
        Object lock = new Object();
        try {
            lock.notify();
            System.out.println("ok");
        } catch (IllegalMonitorStateException e) {
            System.out.println("IMSE");
        }
        synchronized (lock) { lock.notify(); System.out.println("ok inside"); }
    }
}`, ['IMSE\nok inside', 'ok\nok inside', 'IMSE', 'Does not compile'], 0, 'notify needs the monitor; inside synchronized it is fine even with no waiters.'],
  ['o', `import java.util.Objects;
public class Main {
    public static void main(String[] args) {
        String s = null;
        System.out.println(Objects.toString(s, "-") + Objects.hashCode(s) + Objects.isNull(s) + Objects.equals(s, ""));
    }
}`, ['-0truefalse', 'null0truefalse', '-0truetrue', 'NullPointerException'], 0, 'Default "-", hashCode(null) = 0, isNull true, equals(null, "") false.'],
  ['o', `public class Main {
    public static void main(String[] args) {
        System.out.println(java.util.Objects.hash(1, 2) + " " + java.util.Arrays.hashCode(new int[] {1, 2}) + " " + java.util.Objects.hash());
    }
}`, ['994 994 1', '994 994 0', '3 3 0', '994 33 1'], 0, '31 × (31 × 1 + 1) + 2 = 994; an empty array hashes to 1.'],
  ['o', `record Money(long cents, String cur) { }
public class Main {
    public static void main(String[] args) {
        Money a = new Money(500, "EUR"), b = new Money(500, "EUR");
        System.out.println(a + " " + a.equals(b) + " " + (a.hashCode() == b.hashCode()) + " " + (a == b));
    }
}`, ['Money[cents=500, cur=EUR] true true false', 'Money@1a2b true true false', 'Money[cents=500, cur=EUR] false false false', 'Money(500, EUR) true true true'], 0, 'Records generate toString, equals and hashCode; they are still different objects.'],
  ['o', `class Name {
    final String v;
    Name(String v) { this.v = java.util.Objects.requireNonNull(v, "v"); }
}
public class Main {
    public static void main(String[] args) {
        try {
            new Name(null);
        } catch (NullPointerException e) {
            System.out.println("NPE: " + e.getMessage());
        }
    }
}`, ['NPE: v', 'NPE: null', 'NPE: Name', 'Nothing printed'], 0, 'requireNonNull throws with the given message.'],
  ['t', 'List the methods of java.lang.Object and say which you override.', 'Object declares toString, equals(Object) and hashCode (public, commonly overridden), getClass (public final), clone and finalize (protected), and the monitor methods wait(), wait(long), wait(long, int), notify and notifyAll (all public final). Every class and every array inherits them.\nOverride toString for anything you log or debug, and override equals and hashCode together for value types whose equality is based on content. Leave getClass and the monitor methods alone (they are final anyway). Avoid clone in favour of copy constructors or factories, and never use finalize: it is deprecated for removal since Java 18. Records generate toString, equals and hashCode for you.'],
  ['t', 'What is the identity hash code and how is it implemented?', 'It is the value Object.hashCode returns when a class does not override it, also available as System.identityHashCode(o). It must stay constant for the object’s lifetime, but it is not a memory address: objects move during garbage collection and their hash cannot change.\nIn HotSpot it is generated lazily the first time it is requested (by default with a thread-local xorshift random generator) and stored in the object header’s mark word. Computing it can interfere with biased or lightweight locking, which also use the mark word. Two different objects can have the same identity hash, so it is not a unique ID; use it only for hashing and debugging.'],
  ['t', 'Why must equals and hashCode be overridden together?', 'Hash-based collections such as HashMap and HashSet first use hashCode to choose a bucket and only then call equals on the entries in that bucket. The contract says equal objects must have equal hash codes. If you override equals but keep the identity hashCode, two equal objects almost certainly have different hash codes and land in different buckets.\nThe symptom is that set.contains(copy) returns false and map.get(equalKey) returns null even though equals says the objects are equal, and duplicates appear in sets. The reverse (hashCode without equals) is harmless but useless. Generate both from the same fields, for example with Objects.equals and Objects.hash, or use a record.'],
  ['t', 'Explain how clone works and why it is considered broken.', 'Object.clone is protected and, if the object’s class implements the marker interface Cloneable, returns a new object of the same class with every field copied (a shallow copy) without running any constructor. Otherwise it throws the checked CloneNotSupportedException. To expose it, a class implements Cloneable, overrides clone as public with a covariant return type and calls super.clone.\nEffective Java criticises it because a marker interface changes the behaviour of another class’s protected method, objects are created without constructors (invariants unchecked), final fields cannot be fixed up for deep copies, and callers must handle a checked exception that cannot happen. Copy constructors and copy factories are clearer and work with final fields; array clone remains a reasonable use.'],
  ['t', 'What is the difference between a shallow and a deep copy?', 'A shallow copy creates a new top-level object and copies each field’s value: primitives are duplicated, but reference fields still point to the same objects as the original. Changing a shared mutable object (a list, an array, a Date) through the copy is visible through the original. Object.clone and array clone are shallow, and so are copy constructors that just assign fields.\nA deep copy also copies the mutable objects reachable from the fields, recursively as far as needed, so the two graphs are independent. It must be written deliberately, field by field (new ArrayList<>(other.tags)), or done via serialisation, which is slow. Immutable referenced objects such as Strings never need copying.'],
  ['t', 'Why are wait and notify in Object rather than in Thread?', 'Because they operate on an object’s monitor, not on a thread. In Java any object can serve as a lock with synchronized, and each monitor has its own wait set. obj.wait() releases obj’s lock and puts the current thread into obj’s wait set; obj.notify() moves one waiting thread out so it can reacquire the lock.\nThe caller must hold the monitor, otherwise IllegalMonitorStateException is thrown, and wait should be called in a loop because of spurious wakeups. Thread.sleep, by contrast, is a static Thread method that pauses the current thread without releasing any lock. Modern code usually prefers java.util.concurrent abstractions such as BlockingQueue, Condition and CountDownLatch.'],
  ['t', 'Why was finalize deprecated, and what replaces it?', 'finalize was supposed to run before an object is reclaimed, but there is no guarantee when, or whether, it runs; finalizable objects need extra GC cycles and a finalizer thread, which slows allocation and can cause memory build-up; exceptions in it are silently ignored; it can resurrect objects; and it enabled finalizer attacks on partially constructed objects.\nJava 9 deprecated it and Java 18 (JEP 421) deprecated it for removal, adding --finalization=disabled for testing. For resources, implement AutoCloseable and use try-with-resources for deterministic release. As a safety net for forgotten close calls, register a cleanup action with java.lang.ref.Cleaner; the action must not reference the tracked object, or it never becomes unreachable.'],
  ['t', 'Compare getClass() == X.class with instanceof X.', 'o.getClass() returns the exact runtime class of the object, so getClass() == X.class is true only for objects whose class is exactly X, not for subclasses. o instanceof X is true for X and every subtype, including implementations of an interface X, and false for null.\nThe choice matters in equals. A getClass-based equals never treats a subclass instance as equal to a superclass instance, which keeps symmetry when subclasses add fields but violates substitutability. An instanceof-based equals allows subclasses to be equal to the parent, which is fine if subclasses add no state or the class is final. The next lesson works through both.'],
  ['t', 'What helpers does java.util.Objects provide and why use them?', 'Objects.equals(a, b) compares with null safety; Objects.hash(fields...) combines hash codes with the 31-based formula; Objects.hashCode(o) returns 0 for null; Objects.toString(o, default) substitutes a default for null. Validation helpers include requireNonNull(x, message), requireNonNullElse (Java 9) and checkIndex (Java 9).\nThey make equals and hashCode implementations short and correct when fields may be null, and requireNonNull at the start of constructors makes a NullPointerException point at the bad caller with a clear message instead of failing later. One caveat: Objects.hash allocates a varargs array per call, so a very hot hashCode may combine fields by hand.'],
  ['t', 'What does a record generate from Object’s methods?', 'For record Money(long cents, String currency), the compiler generates equals that compares every component (primitives with their wrapper’s compare semantics, references with Objects.equals), a hashCode combining all components, and toString of the form Money[cents=500, currency=EUR]. They are implemented via an invokedynamic bootstrap in java.lang.runtime.ObjectMethods.\nYou may still override any of them explicitly, for example to hide a sensitive component from toString. Records are ideal for value types, keys and DTOs. They do not fit JPA entities (which need identity and mutability) or classes that must hide their representation or support inheritance, because records are final and their state is their API.'],
  ['c', 'Readable toString', 'Write class `Account` with private fields `id` (String), `owner` (String), `password` (String) and `balance` (long), a constructor taking all four in that order, and `toString()` returning e.g. `Account{id=A1, owner=Ann, balance=100}`. The password must never appear; a null owner shows as `?`.', `class Account {
    String id, owner, password;
    long balance;
    Account(String id, String owner, String password, long balance) { }
}`, `Account a = new Account("A1", "Ann", "s3cret", 100);
checkEq("Account{id=A1, owner=Ann, balance=100}", a.toString(), "format");
check(!a.toString().contains("s3cret"), "no password");
checkEq("Account{id=B2, owner=?, balance=0}", new Account("B2", null, "x", 0).toString(), "null owner");`, `class Account {
    private final String id, owner, password;
    private final long balance;
    Account(String id, String owner, String password, long balance) {
        this.id = id; this.owner = owner; this.password = password; this.balance = balance;
    }
    @Override public String toString() {
        return "Account{id=" + id + ", owner=" + java.util.Objects.toString(owner, "?") + ", balance=" + balance + "}";
    }
}`],
  ['c', 'Deep copy', 'Write class `Team` with a `String name` and a `java.util.List<String> members`, a constructor `Team(String name, java.util.List<String> members)` that copies the list, a **copy constructor** `Team(Team other)` making an independent deep copy, `void add(String m)`, and getters `name()` and `members()` (returning an unmodifiable view).', `class Team {
    String name;
    java.util.List<String> members;
    Team(String name, java.util.List<String> members) { this.name = name; this.members = members; }
    Team(Team other) { this.name = other.name; this.members = other.members; }
    void add(String m) { members.add(m); }
    String name() { return name; }
    java.util.List<String> members() { return members; }
}`, `Team a = new Team("red", new ArrayList<>(List.of("Ann")));
Team b = new Team(a);
b.add("Bob");
checkEq(List.of("Ann"), a.members(), "original untouched");
checkEq(List.of("Ann", "Bob"), b.members(), "copy changed");
boolean blocked = false;
try { a.members().add("x"); } catch (UnsupportedOperationException e) { blocked = true; }
check(blocked, "members() is read-only");`, `class Team {
    private final String name;
    private final java.util.List<String> members;
    Team(String name, java.util.List<String> members) { this.name = name; this.members = new java.util.ArrayList<>(members); }
    Team(Team other) { this(other.name, other.members); }
    void add(String m) { members.add(m); }
    String name() { return name; }
    java.util.List<String> members() { return java.util.Collections.unmodifiableList(members); }
}`],
  ['c', 'Clone done right', 'Make class `Matrix` (field `double[][] cells`) implement `Cloneable` with a `public Matrix clone()` that returns a **deep** copy: the clone must have its own outer array and its own rows. Keep the constructor `Matrix(double[][] cells)` (store the array as given) and `double get(int r, int c)` / `void set(int r, int c, double v)`.', `class Matrix {
    double[][] cells;
    Matrix(double[][] cells) { this.cells = cells; }
    double get(int r, int c) { return cells[r][c]; }
    void set(int r, int c, double v) { cells[r][c] = v; }
    public Matrix clone() { return this; }
}`, `Matrix m = new Matrix(new double[][] {{1, 2}, {3, 4}});
Matrix c = m.clone();
c.set(0, 0, 9);
checkEq(1.0, m.get(0, 0), "rows not shared");
checkEq(9.0, c.get(0, 0), "clone changed");
check(m != c, "new object");
check(m instanceof Cloneable, "implements Cloneable");`, `class Matrix implements Cloneable {
    double[][] cells;
    Matrix(double[][] cells) { this.cells = cells; }
    double get(int r, int c) { return cells[r][c]; }
    void set(int r, int c, double v) { cells[r][c] = v; }
    @Override public Matrix clone() {
        try {
            Matrix copy = (Matrix) super.clone();
            copy.cells = cells.clone();
            for (int i = 0; i < cells.length; i++) copy.cells[i] = cells[i].clone();
            return copy;
        } catch (CloneNotSupportedException e) {
            throw new AssertionError(e);
        }
    }
}`],
],
'equals-hashcode-contract': [
  ['m', 'Which is NOT one of the `equals` contract properties?', ['Reflexive', 'Symmetric', 'Transitive', 'Commutative with hashCode order'], 3, 'The five are reflexive, symmetric, transitive, consistent and non-null.'],
  ['m', 'What must `x.equals(null)` return?', ['true', 'It may throw NullPointerException', 'false', 'Undefined'], 2, 'The contract requires false.'],
  ['m', 'If `x.hashCode() == y.hashCode()`, what can you conclude?', ['x.equals(y)', 'x == y', 'Nothing about equality: it may be a collision', '!x.equals(y)'], 2, 'Unequal objects may share a hash code.'],
  ['m', 'Is `public int hashCode() { return 42; }` legal?', ['No, it violates the contract', 'Only for final classes', 'Only for records', 'Yes, but every key collides and lookups slow down'], 3, 'Equal objects still have equal hashes; performance suffers.'],
  ['m', 'How does a HashMap find a key?', ['Calls equals on every entry', 'Uses compareTo', 'Uses hashCode to pick a bucket, then compares hashes and calls equals within it', 'Uses identity only'], 2, 'Bucket first, equals second.'],
  ['m', 'Which field comparison is correct for a `double` field in equals?', ['a == b', 'Math.abs(a - b) < 1e-9', 'a.equals(b)', 'Double.compare(a, b) == 0'], 3, 'Handles NaN and -0.0 as an equivalence relation.'],
  ['m', 'Why is tolerance-based equality (`|a - b| < eps`) unsuitable for equals?', ['It is slow', 'It is not symmetric', 'It is not transitive', 'It throws for NaN'], 2, '0 ≈ 0.6eps ≈ 1.2eps, but 0 is not ≈ 1.2eps.'],
  ['m', 'A CaseInsensitiveString equals plain Strings ignoring case. Which property breaks?', ['Reflexivity', 'Consistency', 'Non-nullity', 'Symmetry'], 3, 'String.equals does not reciprocate.'],
  ['m', 'A subclass adds a field and compares it only with its own type, ignoring it for parent instances. Which property breaks?', ['Symmetry', 'Reflexivity', 'Transitivity', 'None'], 2, 'red = plain = blue but red ≠ blue.'],
  ['m', 'What is the main drawback of `getClass() != o.getClass()` in equals?', ['It breaks symmetry', 'It is not null-safe', 'It is slower than instanceof', 'A subclass (even with no new state, or a proxy) is never equal to the base class'], 3, 'It violates Liskov substitution.'],
  ['m', 'When is `instanceof` in equals clearly safe?', ['Always', 'Never', 'When the class is final (or a record), so no subclass can add state', 'Only for interfaces'], 2, 'No subclasses means no asymmetric comparisons.'],
  ['m', 'Which fields should hashCode use?', ['All fields', 'Exactly the fields equals uses (or a subset)', 'Only the id', 'Only final fields'], 1, 'Using a field equals ignores breaks the equal ⇒ same hash rule.'],
  ['m', 'Why is 31 used in hash combining?', ['It is required by the JLS', 'Odd prime: no information lost to the multiplier, and 31 × i = (i << 5) - i', 'It is the bucket count', 'Random choice'], 1, 'Same scheme as String.hashCode.'],
  ['m', 'What is `new BigDecimal("1.0").equals(new BigDecimal("1.00"))`?', ['true', 'false', 'It throws', 'Depends on locale'], 1, 'BigDecimal.equals compares value and scale.'],
  ['m', 'A TreeSet decides duplicates using:', ['equals', 'hashCode', 'compareTo or its Comparator', 'identity'], 2, 'Sorted collections ignore equals.'],
  ['m', 'Since Java 8, what does HashMap do when a bucket holds many colliding Comparable keys?', ['Resizes forever', 'Converts the bucket into a red-black tree', 'Throws', 'Drops entries'], 1, 'Treeification above 8 entries (with capacity ≥ 64) keeps lookups O(log n).'],
  ['m', 'Why does String cache its hash code?', ['Strings are mutable', 'Strings are immutable, so the hash never changes', 'The JLS requires it', 'For interning'], 1, 'The hash field is computed lazily once.'],
  ['m', 'Which is a safe equals/hashCode strategy for a JPA entity with a generated id?', ['All fields', 'id-based equals when id != null, with a constant hashCode per class', 'Identity only, always', 'toString-based'], 1, 'The hash must not change when the id is assigned.'],
  ['m', 'What does `x.equals(y)` returning true while `x.hashCode() != y.hashCode()` cause?', ['Nothing', 'Hash collections treat them as different keys: duplicates and failed lookups', 'A compile error', 'An exception on insert'], 1, 'They are filed in different buckets.'],
  ['m', 'What does `o instanceof Point p` return when `o` is null?', ['true', 'false', 'It throws', 'It does not compile'], 1, 'instanceof is false for null, which handles the non-null rule.'],
  ['o', `import java.util.*;
class A {
    final int v;
    A(int v) { this.v = v; }
    @Override public boolean equals(Object o) { return o instanceof A a && a.v == v; }
    @Override public int hashCode() { return v; }
}
public class Main {
    public static void main(String[] args) {
        Set<A> s = new HashSet<>();
        s.add(new A(1)); s.add(new A(1)); s.add(new A(2));
        System.out.println(s.size() + " " + s.contains(new A(2)));
    }
}`, ['2 true', '3 true', '2 false', '3 false'], 0, 'Correct equals and hashCode: duplicates collapse.'],
  ['o', `import java.util.*;
class Box {
    int v;
    Box(int v) { this.v = v; }
    @Override public boolean equals(Object o) { return o instanceof Box b && b.v == v; }
    @Override public int hashCode() { return v; }
}
public class Main {
    public static void main(String[] args) {
        Box b = new Box(1);
        Set<Box> s = new HashSet<>(Set.of(b));
        b.v = 7;
        System.out.println(s.contains(b) + " " + s.contains(new Box(1)) + " " + s.size());
    }
}`, ['false false 1', 'true false 1', 'false true 1', 'true true 1'], 0, 'Looking up v=7 searches bucket 7; looking up v=1 finds the bucket but equals now fails.'],
  ['o', `import java.util.*;
class C {
    final int v;
    C(int v) { this.v = v; }
    @Override public boolean equals(Object o) { return o instanceof C c && c.v == v; }
    @Override public int hashCode() { return 42; }
}
public class Main {
    public static void main(String[] args) {
        Map<C, String> m = new HashMap<>();
        m.put(new C(1), "a"); m.put(new C(2), "b"); m.put(new C(1), "c");
        System.out.println(m.size() + " " + m.get(new C(1)) + " " + m.get(new C(2)));
    }
}`, ['2 c b', '3 a b', '1 c c', '2 a b'], 0, 'A constant hash is legal: equals still separates keys; the second put of C(1) replaces "a".'],
  ['o', `public class Main {
    public static void main(String[] args) {
        double nan = Double.NaN;
        Double boxed = nan;
        System.out.println((nan == nan) + " " + boxed.equals(nan) + " " + (Double.compare(0.0, -0.0) == 0));
    }
}`, ['false true false', 'true true true', 'false false false', 'false true true'], 0, 'Primitive NaN != NaN; Double.equals treats NaN equal; compare distinguishes 0.0 and -0.0.'],
  ['o', `import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<java.math.BigDecimal> xs = List.of(new java.math.BigDecimal("2.50"), new java.math.BigDecimal("2.5"));
        System.out.println(new HashSet<>(xs).size() + " " + new TreeSet<>(xs).size() + " "
            + xs.get(0).stripTrailingZeros().equals(xs.get(1)));
    }
}`, ['2 1 true', '1 1 true', '2 2 false', '2 1 false'], 0, 'Different scales: equals false, compareTo 0; stripping zeros normalises 2.50 to 2.5.'],
  ['o', `class S {
    final String s;
    S(String s) { this.s = s; }
    @Override public boolean equals(Object o) {
        if (o instanceof S x) return s.equalsIgnoreCase(x.s);
        return o instanceof String str && s.equalsIgnoreCase(str);
    }
    @Override public int hashCode() { return s.toLowerCase().hashCode(); }
}
public class Main {
    public static void main(String[] args) {
        S a = new S("Hi");
        System.out.println(a.equals("HI") + " " + "HI".equals(a) + " " + java.util.List.of("HI").contains(a));
    }
}`, ['true false false', 'true true true', 'false false false', 'true false true'], 3, 'Asymmetric: a.equals("HI") is true but "HI".equals(a) is false. List.contains calls a.equals(element), so it says true: the result depends on which side the collection puts the argument.'],
  ['o', `class P {
    final int x;
    P(int x) { this.x = x; }
    @Override public boolean equals(Object o) {
        if (o == null || getClass() != o.getClass()) return false;
        return ((P) o).x == x;
    }
    @Override public int hashCode() { return x; }
}
class Q extends P { Q(int x) { super(x); } }
public class Main {
    public static void main(String[] args) {
        P p = new P(1);
        Q q = new Q(1);
        System.out.println(p.equals(q) + " " + q.equals(p) + " " + q.equals(new Q(1)));
    }
}`, ['false false true', 'true true true', 'true false true', 'false false false'], 0, 'getClass equality: different classes are never equal, same class compares fields.'],
  ['o', `class P {
    final int x;
    P(int x) { this.x = x; }
    @Override public boolean equals(Object o) { return o instanceof P p && p.x == x; }
    @Override public int hashCode() { return x; }
}
class Q extends P {
    final int y;
    Q(int x, int y) { super(x); this.y = y; }
    @Override public boolean equals(Object o) { return o instanceof Q q && q.x == x && q.y == y; }
}
public class Main {
    public static void main(String[] args) {
        P p = new P(1);
        Q q = new Q(1, 5);
        System.out.println(p.equals(q) + " " + q.equals(p));
    }
}`, ['true false', 'false false', 'true true', 'false true'], 0, 'P’s instanceof accepts Q; Q demands a Q: symmetry is broken.'],
  ['o', `import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<Integer> a = new ArrayList<>(List.of(1, 2));
        List<Integer> b = new LinkedList<>(List.of(1, 2));
        System.out.println(a.equals(b) + " " + (a.hashCode() == b.hashCode()) + " " + a.hashCode());
    }
}`, ['true true 994', 'false false 994', 'true true 3', 'false true 994'], 0, 'List equality is defined by the interface: same elements in order, same hash formula.'],
  ['o', `record Pt(int x, int y) { }
public class Main {
    public static void main(String[] args) {
        java.util.Set<Pt> s = new java.util.HashSet<>();
        s.add(new Pt(1, 2));
        s.add(new Pt(1, 2));
        s.add(new Pt(2, 1));
        System.out.println(s.size() + " " + s.contains(new Pt(2, 1)));
    }
}`, ['2 true', '3 true', '1 true', '2 false'], 0, 'Records generate correct equals and hashCode.'],
  ['o', `import java.util.*;
class Name {
    final String first, last;
    Name(String f, String l) { first = f; last = l; }
    @Override public boolean equals(Object o) {
        return o instanceof Name n && Objects.equals(first, n.first) && Objects.equals(last, n.last);
    }
    @Override public int hashCode() { return Objects.hash(first, last); }
}
public class Main {
    public static void main(String[] args) {
        Name a = new Name(null, "Lee"), b = new Name(null, "Lee");
        System.out.println(a.equals(b) + " " + (a.hashCode() == b.hashCode()) + " " + a.equals(null));
    }
}`, ['true true false', 'false true false', 'NullPointerException', 'true false false'], 0, 'Objects.equals and Objects.hash handle null fields.'],
  ['o', `import java.util.*;
class W {
    final String s;
    W(String s) { this.s = s; }
    public boolean equals(W o) { return o != null && s.equals(o.s); }
    @Override public int hashCode() { return s.hashCode(); }
}
public class Main {
    public static void main(String[] args) {
        Set<W> set = new HashSet<>();
        set.add(new W("a"));
        set.add(new W("a"));
        System.out.println(set.size() + " " + new W("a").equals(new W("a")));
    }
}`, ['2 true', '1 true', '2 false', '1 false'], 0, 'equals(W) is an overload: HashSet calls equals(Object), which is identity.'],
  ['t', 'State the equals and hashCode contracts.', 'equals must be reflexive (x.equals(x)), symmetric (x.equals(y) exactly when y.equals(x)), transitive (x=y and y=z imply x=z), consistent (the same result while the compared state is unchanged) and must return false for null rather than throwing.\nhashCode must return the same value on repeated calls while the fields used by equals are unchanged (it may differ between runs), equal objects must have equal hash codes, and unequal objects may collide. Hash collections depend on the second rule: they use hashCode to find a bucket and equals only within it, so equal objects with different hashes are never found.'],
  ['t', 'Walk through writing a correct equals and hashCode for a class with fields `String name`, `int age`, `double score`.', 'equals: first if (this == o) return true; then if (!(o instanceof Person p)) return false; which also handles null; then return age == p.age && Double.compare(score, p.score) == 0 && Objects.equals(name, p.name);. Use @Override so a wrong signature fails to compile, compare cheap fields first, and use Double.compare for doubles because of NaN and -0.0.\nhashCode: combine exactly the same fields: return Objects.hash(name, age, score); or by hand, int r = Objects.hashCode(name); r = 31 * r + Integer.hashCode(age); r = 31 * r + Double.hashCode(score); return r;. If the class is final and immutable, consider caching the hash. Or, if it is a pure value, declare it as a record and get both generated.'],
  ['t', 'Why can you not add a value field in a subclass and keep equals correct?', 'Suppose Point compares x and y with instanceof, and ColorPoint extends Point with a color field. If ColorPoint compares color only against other ColorPoints and ignores it for plain Points, then red(1,2) equals plain(1,2) and plain(1,2) equals blue(1,2), but red does not equal blue: transitivity fails. If ColorPoint always requires a ColorPoint, then plain.equals(red) is true but red.equals(plain) is false: symmetry fails.\nUsing getClass instead of instanceof keeps the contract but means no subclass instance can ever equal a base instance, violating substitutability. Effective Java’s conclusion is to favour composition: ColorPoint has a Point and a color and offers asPoint(). Making value classes final or records avoids the problem entirely.'],
  ['t', 'Compare getClass() and instanceof in equals implementations.', 'getClass() != o.getClass() makes equality require exactly the same runtime class. It preserves symmetry and transitivity even when subclasses add fields, so IDEs generate it for non-final classes. The downside is that harmless subclasses, such as ones that add only behaviour, anonymous subclasses, or framework proxies from Hibernate or Mockito, are never equal to base instances, which breaks the Liskov substitution principle.\ninstanceof allows subclass instances to compare equal to base instances, which is correct when the class is final, when equals is final and subclasses add no state, or when equality is defined by an interface (List, Set, Map compare across implementations). The cleanest answer is to make value classes final or use records, where both approaches behave identically.'],
  ['t', 'What happens when you mutate an object that is a key in a HashMap?', 'When the entry was inserted, HashMap computed the key’s hash, stored it in the node and placed the node in the bucket for that hash. If you later change a field used by hashCode, the stored hash and bucket are stale. A lookup with the same object computes the new hash and searches a different bucket, so get returns null and containsKey false, while iteration still shows the entry.\nThe entry effectively leaks: remove cannot find it and putting the key again creates a second entry. The same applies to TreeMap if fields used by compareTo change. The fix is to use immutable keys (String, boxed numbers, records of immutable values) or to key by a stable identifier instead of the mutable object.'],
  ['t', 'What does “consistent with equals” mean for compareTo, and why does it matter?', 'A natural ordering is consistent with equals when a.compareTo(b) == 0 exactly when a.equals(b). Sorted collections (TreeSet, TreeMap) use compareTo to detect duplicates, while hash collections use equals, so an inconsistent ordering makes the two kinds of collection disagree about the same data.\nBigDecimal is the standard example: 1.0 and 1.00 are not equal (different scale) but compare as 0. A HashSet keeps both, a TreeSet keeps one, and a map lookup can succeed in one and fail in the other. Comparable’s documentation strongly recommends consistency. When it cannot be achieved, document it, and normalise values (stripTrailingZeros) before using them as keys.'],
  ['t', 'How should doubles be handled in equals and hashCode?', 'Primitive == follows IEEE 754: NaN is not equal to itself and 0.0 equals -0.0. An equals built on == is therefore not reflexive for an object containing NaN, so a set could hold the same object many times. Double.compare and Double.equals define a total order that treats all NaNs as equal and distinguishes 0.0 from -0.0, giving a proper equivalence relation.\nSo compare with Double.compare(a, b) == 0 and hash with Double.hashCode(d), which records do automatically. Never put tolerance-based comparison into equals, because it is not transitive. For money, avoid doubles altogether and store long minor units or a BigDecimal with a fixed scale.'],
  ['t', 'How would you implement equals and hashCode for a JPA entity?', 'Entities are mutable and have a database identity that is often assigned only on persist, so value-style equality over all fields is wrong: the hash changes when any field changes, which breaks sets and maps. Identity-only equality is also wrong once the same row is loaded in different persistence contexts.\nTwo common approaches. Use an immutable business key (an ISBN, an email, a UUID assigned in the constructor) for both methods. Or use the id: equals returns true only if both ids are non-null and equal, and hashCode returns a constant per class (such as getClass().hashCode()) so it never changes when the id is assigned. Use instanceof or a proxy-aware class check because Hibernate proxies are subclasses.'],
  ['t', 'What happens if hashCode returns the same value for every object?', 'It is still correct: equal objects have equal hash codes, and the contract allows collisions. But every key lands in the same bucket, so a HashMap degrades from O(1) to scanning one bucket. Before Java 8 that bucket was a linked list, so lookups were O(n) and building a map was O(n²).\nSince Java 8, when a bucket grows beyond eight entries (and the table has at least 64 slots) HashMap converts it into a red-black tree, giving O(log n) lookups if the keys are Comparable; otherwise it can only order them by hash and class name, which does not help much. This treeification was also a defence against hash-flooding attacks.'],
  ['t', 'Why do records make equals and hashCode easy?', 'A record declares its state as components, and the compiler generates equals that compares every component (primitives with the wrapper compare semantics, so doubles behave correctly; references with Objects.equals), hashCode combining all components, and toString. Records are final, so there are no subclasses to break symmetry or transitivity, and their fields are final.\nThe remaining responsibility is to keep components immutable: a record holding a mutable List can still change its hash if the list is modified, so copy such inputs in a compact constructor (List.copyOf). For value types used as map keys, set elements or DTOs, records are the default choice; for entities and classes with hidden representation, use ordinary classes.'],
  ['c', 'Value class', 'Write `final class Money` with `long cents` and `String currency` (constructor in that order), `equals` and `hashCode` based on both fields (currency may be null), and `toString()` returning e.g. `"500 EUR"`.', `final class Money {
    final long cents;
    final String currency;
    Money(long cents, String currency) { this.cents = cents; this.currency = currency; }
    public boolean equals(Money o) { return cents == o.cents; }
}`, `Money a = new Money(500, "EUR"), b = new Money(500, "EUR"), c = new Money(500, "USD");
check(a.equals(b), "equal values");
check(!a.equals(c), "currency matters");
check(!a.equals(null), "null is false");
check(!a.equals("500 EUR"), "other type");
checkEq(a.hashCode(), b.hashCode(), "equal hashes");
Set<Money> s = new HashSet<>(List.of(a, b, c));
checkEq(2, s.size(), "set dedups");
check(new Money(1, null).equals(new Money(1, null)), "null currency");
checkEq("500 EUR", a.toString(), "toString");`, `final class Money {
    final long cents;
    final String currency;
    Money(long cents, String currency) { this.cents = cents; this.currency = currency; }
    @Override public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Money m)) return false;
        return cents == m.cents && java.util.Objects.equals(currency, m.currency);
    }
    @Override public int hashCode() { return java.util.Objects.hash(cents, currency); }
    @Override public String toString() { return cents + " " + currency; }
}`],
  ['c', 'Fix the asymmetric equals', 'Class `Tag` wraps a `String name` and is meant to compare case-insensitively. Today it also claims to equal plain Strings, which breaks symmetry. Fix `equals` so it only equals other `Tag`s (ignoring case) and make `hashCode` consistent with it.', `class Tag {
    final String name;
    Tag(String name) { this.name = name; }
    @Override public boolean equals(Object o) {
        if (o instanceof Tag t) return name.equalsIgnoreCase(t.name);
        if (o instanceof String s) return name.equalsIgnoreCase(s);
        return false;
    }
    @Override public int hashCode() { return name.hashCode(); }
}`, `Tag a = new Tag("Java"), b = new Tag("JAVA");
check(a.equals(b) && b.equals(a), "case-insensitive both ways");
checkEq(a.hashCode(), b.hashCode(), "hash consistent with equals");
check(!a.equals("java"), "not equal to a String");
checkEq(1, new HashSet<>(List.of(a, b)).size(), "set dedups");`, `class Tag {
    final String name;
    Tag(String name) { this.name = name; }
    @Override public boolean equals(Object o) {
        return o instanceof Tag t && name.equalsIgnoreCase(t.name);
    }
    @Override public int hashCode() { return name.toLowerCase(java.util.Locale.ROOT).hashCode(); }
}`],
  ['c', 'Array field', 'Write `final class Version` holding `int[] parts` (copy the array in the constructor `Version(int... parts)`), with `equals` and `hashCode` based on the array contents, and `toString()` joining parts with dots, e.g. `"1.4.2"`.', `final class Version {
    final int[] parts;
    Version(int... parts) { this.parts = parts; }
    @Override public boolean equals(Object o) { return o instanceof Version v && v.parts == parts; }
    @Override public int hashCode() { return parts.hashCode(); }
}`, `Version a = new Version(1, 4, 2), b = new Version(1, 4, 2);
check(a.equals(b), "contents equal");
checkEq(a.hashCode(), b.hashCode(), "hash");
check(!a.equals(new Version(1, 4)), "different length");
checkEq("1.4.2", a.toString(), "toString");
int[] src = {2, 0};
Version c = new Version(src);
src[0] = 9;
checkEq("2.0", c.toString(), "defensive copy");`, `final class Version {
    private final int[] parts;
    Version(int... parts) { this.parts = parts.clone(); }
    @Override public boolean equals(Object o) {
        return o instanceof Version v && java.util.Arrays.equals(parts, v.parts);
    }
    @Override public int hashCode() { return java.util.Arrays.hashCode(parts); }
    @Override public String toString() {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < parts.length; i++) { if (i > 0) sb.append('.'); sb.append(parts[i]); }
        return sb.toString();
    }
}`],
],
'immutable-classes': [
  ['m', 'Which is NOT one of the rules for an immutable class?', ['No mutator methods', 'Class cannot be extended', 'All fields private and final', 'All methods must be static'], 3, 'Static methods have nothing to do with immutability.'],
  ['m', 'Why should an immutable class be `final`?', ['For performance', 'Records require it', 'A subclass could add mutable state or override methods to report changing values', 'So it can be serialised'], 2, 'Subclasses can undermine the guarantee.'],
  ['m', 'In a constructor, when should a mutable argument be validated?', ['Before copying it', 'Never', 'Only in a setter', 'After copying it, on the copy'], 3, 'Copy first to close the time-of-check/time-of-use window.'],
  ['m', 'What is the TOCTOU risk when validating before copying?', ['None', 'The copy is slower', 'Another thread can change the argument between the check and the copy', 'The JIT removes the check'], 2, 'The invalid value then slips past validation.'],
  ['m', 'Why avoid `clone()` to copy a constructor argument of a non-final type?', ['It is slow', 'It is deprecated', 'It makes deep copies', 'A malicious subclass could override clone() to keep control'], 3, 'Copy with a constructor of a type you trust.'],
  ['m', 'What does `List.copyOf(list)` return if `list` is already an unmodifiable List.of list?', ['A new copy', 'A view', 'The same instance', 'It throws'], 2, 'Copying an immutable list is free.'],
  ['m', 'Which allows null elements?', ['List.of', 'List.copyOf', 'Collections.unmodifiableList', 'Set.of'], 2, 'The Java 9+ factories reject nulls; the old view wrapper does not.'],
  ['m', 'What is `Collections.unmodifiableList(src)`?', ['A snapshot copy', 'A deep copy', 'A synchronized list', 'A read-only view that reflects later changes to src'], 3, 'Writes through the view throw; writes to src show through.'],
  ['m', 'What does `date.plusDays(1);` alone on a line do to a `LocalDate date`?', ['Advances date', 'Throws', 'Nothing: the new LocalDate is discarded', 'Compile error'], 2, 'java.time types are immutable.'],
  ['m', 'A class has `private final Date created;` and a getter returning it. Is it immutable?', ['Yes, the field is final', 'Yes, Date is immutable', 'Only if the class is final', 'No, callers can call setTime on the returned Date'], 3, 'final is shallow; Date is mutable.'],
  ['m', 'Is a record with a `List<String>` component deeply immutable by default?', ['Yes', 'Yes, records copy lists', 'No, it stores and returns whatever list it was given', 'Records cannot hold lists'], 2, 'Copy in a compact constructor.'],
  ['m', 'Where do you copy a mutable record component?', ['In the accessor only', 'In toString', 'In a static block', 'In the compact constructor'], 3, 'Team { members = List.copyOf(members); }'],
  ['m', 'Why are immutable objects thread-safe?', ['They use locks internally', 'After construction there are only reads, and final fields are safely visible to all threads', 'The JVM pins them to one thread', 'They are stored on the stack'], 1, 'No writes means no conflicting access; JMM freeze gives visibility.'],
  ['m', 'What must hold for an “effectively immutable” object (non-final fields never changed) to be safe across threads?', ['Nothing', 'It must be safely published (volatile, lock, concurrent collection, static init)', 'It must be a record', 'It must override hashCode'], 1, 'Without final fields there is no freeze guarantee.'],
  ['m', 'Why is `String` immutable?', ['To save memory only', 'String pool sharing, reliable hash keys, security of paths/class names, thread safety', 'Because char arrays are final', 'It is not'], 1, 'Many parts of the platform rely on strings not changing.'],
  ['m', 'What is a “wither” method?', ['A setter', 'A method that returns a new instance with one value changed', 'A destructor', 'A static factory for empty objects'], 1, 'withX(5) leaves the original untouched.'],
  ['m', 'What helps when building an immutable value through many steps?', ['Calling the constructor in a loop is the only way', 'A builder or a mutable companion such as StringBuilder', 'Reflection', 'Making the fields non-final temporarily'], 1, 'Build mutably, then freeze.'],
  ['m', 'Which is usually NOT a good candidate for immutability?', ['Money', 'A JPA entity tracked by the persistence context', 'A configuration object', 'A message passed between threads'], 1, 'Entities are mutable by design; encapsulate them instead.'],
  ['m', 'What is the safest field type for a timestamp in an immutable class?', ['java.util.Date', 'java.time.Instant', 'long[]', 'Calendar'], 1, 'Instant is immutable; no copies needed.'],
  ['m', 'A getter must expose an internal `int[]`. What is safest?', ['return arr;', 'return arr.clone(); (or expose a List / element accessor)', 'return (final) arr;', 'Make the array static'], 1, 'Arrays are always mutable; return a copy.'],
  ['o', `import java.util.*;
final class Bag {
    private final List<String> items;
    Bag(List<String> items) { this.items = items; }
    List<String> items() { return items; }
}
public class Main {
    public static void main(String[] args) {
        List<String> src = new ArrayList<>(List.of("a"));
        Bag b = new Bag(src);
        src.add("b");
        b.items().add("c");
        System.out.println(b.items());
    }
}`, ['[a, b, c]', '[a]', '[a, b]', 'UnsupportedOperationException'], 0, 'No copy in, no copy out: both mutations reach the Bag.'],
  ['o', `import java.util.*;
final class Bag {
    private final List<String> items;
    Bag(List<String> items) { this.items = List.copyOf(items); }
    List<String> items() { return items; }
}
public class Main {
    public static void main(String[] args) {
        List<String> src = new ArrayList<>(List.of("a"));
        Bag b = new Bag(src);
        src.add("b");
        try { b.items().add("c"); } catch (UnsupportedOperationException e) { System.out.print("UOE "); }
        System.out.println(b.items());
    }
}`, ['UOE [a]', '[a, b, c]', 'UOE [a, b]', '[a, c]'], 0, 'copyOf snapshots the list and rejects modification.'],
  ['o', `import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<String> src = new ArrayList<>(List.of("x"));
        List<String> view = Collections.unmodifiableList(src);
        List<String> copy = List.copyOf(src);
        src.add("y");
        System.out.println(view.size() + " " + copy.size());
    }
}`, ['2 1', '1 1', '2 2', '1 2'], 0, 'The view reflects the source; the copy does not.'],
  ['o', `import java.time.LocalDate;
public class Main {
    public static void main(String[] args) {
        LocalDate d = LocalDate.of(2026, 1, 31);
        d.plusDays(1);
        LocalDate e = d.plusMonths(1);
        System.out.println(d + " " + e);
    }
}`, ['2026-01-31 2026-02-28', '2026-02-01 2026-03-01', '2026-01-31 2026-03-03', '2026-02-01 2026-02-28'], 0, 'The first result is ignored; plusMonths clamps to the last valid day.'],
  ['o', `import java.math.BigDecimal;
public class Main {
    public static void main(String[] args) {
        BigDecimal total = BigDecimal.ZERO;
        for (int i = 0; i < 3; i++) total.add(BigDecimal.TEN);
        BigDecimal fixed = BigDecimal.ZERO;
        for (int i = 0; i < 3; i++) fixed = fixed.add(BigDecimal.TEN);
        System.out.println(total + " " + fixed);
    }
}`, ['0 30', '30 30', '0 0', '30 0'], 0, 'add returns a new BigDecimal; only the reassigned loop accumulates.'],
  ['o', `import java.util.*;
record Team(String name, List<String> members) { }
public class Main {
    public static void main(String[] args) {
        List<String> m = new ArrayList<>(List.of("Ann"));
        Team t = new Team("red", m);
        m.add("Bob");
        t.members().add("Cy");
        System.out.println(t.members());
    }
}`, ['[Ann, Bob, Cy]', '[Ann]', '[Ann, Bob]', 'UnsupportedOperationException'], 0, 'Without a compact constructor the record shares the caller’s list.'],
  ['o', `import java.util.*;
record Team(String name, List<String> members) {
    Team { members = List.copyOf(members); }
}
public class Main {
    public static void main(String[] args) {
        List<String> m = new ArrayList<>(List.of("Ann"));
        Team t = new Team("red", m);
        m.add("Bob");
        boolean blocked = false;
        try { t.members().add("Cy"); } catch (UnsupportedOperationException e) { blocked = true; }
        System.out.println(t.members() + " " + blocked);
    }
}`, ['[Ann] true', '[Ann, Bob] true', '[Ann, Bob, Cy] false', '[Ann] false'], 0, 'The compact constructor stores an unmodifiable snapshot.'],
  ['o', `import java.util.*;
final class Stamp {
    private final Date at;
    Stamp(Date at) { this.at = new Date(at.getTime()); }
    Date at() { return at; }
}
public class Main {
    public static void main(String[] args) {
        Date d = new Date(1000);
        Stamp s = new Stamp(d);
        d.setTime(5);
        s.at().setTime(7);
        System.out.println(s.at().getTime());
    }
}`, ['7', '1000', '5', '0'], 0, 'Copy in protects against d, but the getter leaks the internal Date.'],
  ['o', `public class Main {
    public static void main(String[] args) {
        String s = "  Java ";
        s.trim();
        s.toLowerCase();
        String t = s.trim().toLowerCase();
        System.out.println("[" + s + "][" + t + "]");
    }
}`, ['[  Java ][java]', '[java][java]', '[Java][java]', '[  java ][java]'], 0, 'String methods return new strings; s never changes.'],
  ['o', `final class Point {
    private final int x, y;
    Point(int x, int y) { this.x = x; this.y = y; }
    Point withX(int nx) { return new Point(nx, y); }
    @Override public String toString() { return "(" + x + "," + y + ")"; }
}
public class Main {
    public static void main(String[] args) {
        Point a = new Point(1, 2);
        Point b = a.withX(9);
        Point c = b.withX(9);
        System.out.println(a + " " + b + " " + (b == c));
    }
}`, ['(1,2) (9,2) false', '(9,2) (9,2) true', '(1,2) (9,2) true', '(9,2) (9,2) false'], 0, 'Each wither builds a new object, even for the same value.'],
  ['o', `import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<String> a = List.of("x", "y");
        List<String> b = List.copyOf(a);
        List<String> c = List.copyOf(new ArrayList<>(a));
        System.out.println((a == b) + " " + (a == c) + " " + a.equals(c));
    }
}`, ['true false true', 'false false true', 'true true true', 'false true true'], 0, 'copyOf returns an already-unmodifiable list as is; from an ArrayList it creates a new one.'],
  ['o', `import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<String> src = new ArrayList<>();
        src.add(null);
        try {
            List.copyOf(src);
            System.out.print("copied ");
        } catch (NullPointerException e) {
            System.out.print("NPE ");
        }
        System.out.println(Collections.unmodifiableList(src).size());
    }
}`, ['NPE 1', 'copied 1', 'NPE 0', 'copied 0'], 0, 'List.copyOf rejects nulls; the view does not care.'],
  ['t', 'How do you make a class immutable?', 'Follow five rules. Provide no methods that modify state; operations return new instances instead. Prevent subclassing by making the class final (or using private constructors with static factories). Make every field private and final, so the compiler checks single assignment and the JMM guarantees safe publication. Ensure exclusive access to any mutable components.\nThe last rule needs defensive copies: copy mutable constructor arguments (List.copyOf, new Date(d.getTime())) before validating them, and never return internal mutable objects; return immutable collections, unmodifiable views or copies. Better still, use immutable field types such as String, BigDecimal, java.time types and records of immutable values. For pure data, a record with a compact constructor that copies mutable components does most of this automatically.'],
  ['t', 'Why must defensive copies be made before validation?', 'If the constructor validates the caller’s mutable object and then copies it, there is a window between the check and the copy. Another thread holding the same object (or a malicious caller) can change it in that window, so the stored copy contains a value that never passed validation: a time-of-check/time-of-use attack.\nCopying first and validating the copy closes the window, because nobody else holds a reference to the copy. Use a constructor or static factory of a trusted type for the copy, not clone() on a non-final parameter type, since a subclass could override clone() to return an object it still controls. The same reasoning applies to arrays and collections received from untrusted code.'],
  ['t', 'Compare List.copyOf, List.of and Collections.unmodifiableList.', 'List.of (Java 9) creates a new unmodifiable list from its arguments; List.copyOf (Java 10) creates an unmodifiable list from a collection, returning the argument itself if it is already such a list. Both reject null elements and throw UnsupportedOperationException on any modification attempt. They are true snapshots: later changes to the source are not visible.\nCollections.unmodifiableList wraps a list in a read-only view: modification through the view throws, but the view reflects any change made to the underlying list. That is useful for exposing a privately owned list cheaply, but not as a defensive copy of input. Stream.toList (Java 16) also gives an unmodifiable list and permits nulls.'],
  ['t', 'Is a record immutable?', 'A record is final, its fields are private and final, and it has no setters, so it satisfies four of the five rules automatically. But it stores exactly the references passed to its canonical constructor and the accessors return them, so if a component is a mutable type, such as an ArrayList, an array or a Date, callers can still change the state through their own reference or through the accessor. Records are therefore shallowly immutable.\nTo make them deeply immutable, copy mutable components in a compact constructor, for example Team { members = List.copyOf(members); }, and for arrays also override the accessor to return a clone. Prefer immutable component types (String, java.time, other records) so no copying is needed.'],
  ['t', 'Why are immutable objects inherently thread-safe?', 'A data race needs at least one write that conflicts with another access to the same field. An immutable object is written only during construction; afterwards every access is a read, and concurrent reads never conflict. So no locking is needed to use it from many threads.\nVisibility is the other half: another thread must see the fully constructed state. The Java Memory Model guarantees that a thread seeing a reference to an object sees the values of its final fields as set in the constructor, even if the reference was published through a data race, provided this did not escape during construction. Effectively immutable objects without final fields lack that guarantee and must be published safely.'],
  ['t', 'Why is String immutable, and what does that enable?', 'Immutability lets the JVM share String instances: literals are interned in the string pool, and substring results and constants can be reused without copying. Because a String’s hash never changes, it is cached in a field and Strings make ideal HashMap keys.\nIt is also a security property: class names, file paths, URLs and permission names are Strings, and a check on a String cannot be bypassed by changing it afterwards. Finally, Strings can be passed between threads with no synchronisation. The costs, such as creating new objects for each modification, are handled with StringBuilder and with compiler optimisations of concatenation (invokedynamic StringConcatFactory since Java 9).'],
  ['t', 'How do you “modify” an immutable object efficiently?', 'You create a new object that differs in the changed fields, usually through wither methods (withX, plus, add) that call the constructor, so every new instance is validated. The original stays valid for whoever holds it. For a single change the extra allocation is cheap: modern garbage collectors handle short-lived objects efficiently.\nFor many successive changes, use a builder or a mutable companion and freeze at the end: StringBuilder for String, a Builder that accumulates fields and calls build(), or a mutable working list followed by List.copyOf. Persistent data structures (structural sharing, as in some functional libraries) avoid copying large collections. Never ignore the return value of an immutable operation; tools like Error Prone flag it.'],
  ['t', 'What is the difference between shallow and deep immutability?', 'Shallow immutability means the object’s own fields cannot be reassigned: private final fields, no setters. Deep immutability means nothing reachable from the object can change either. A class with private final List<String> items is shallowly immutable, but if items refers to a mutable ArrayList that someone else also holds, its contents can still change.\nDeep immutability requires every reachable object to be immutable or exclusively owned: immutable field types (String, BigDecimal, java.time, enums, records of these), or defensive copies in and out for mutable ones. Elements matter too: List.copyOf(listOfDates) copies the list, not the Dates. Records and final fields give shallow immutability; deep immutability is a design decision you enforce.'],
  ['t', 'When would you choose a mutable class instead?', 'When the object represents something whose state changes as part of its identity, such as a JPA entity tracked by a persistence context, a long-lived aggregate updated in place, a cache, a buffer or a connection. Recreating such objects on every change would fight the framework or waste resources. Also during heavy incremental construction, where a mutable builder or companion (StringBuilder) avoids allocating one object per step.\nEven then, minimise mutability: keep fields private, mutate only through methods that preserve invariants, return unmodifiable views or copies of internal collections, and make as many fields final as possible. Effective Java’s rule is to make classes immutable unless there is a very good reason not to, and to limit mutability where there is.'],
  ['t', 'How can a non-final “immutable” class be broken?', 'If the class is not final and has an accessible constructor, anyone can subclass it. The subclass can add mutable fields and override accessors to return values that change over time, while still being accepted wherever the parent type is expected. Code that validated a value once (an amount under a limit, a path inside a directory) can then read a different value later.\nThe subclass can also override equals or hashCode, breaking the contracts that maps rely on, or let this escape during construction. Making the class final, or giving it only private constructors and static factories, prevents all of this. That is why String, the wrappers, java.time types and records are final.'],
  ['c', 'Immutable period', 'Write `final class Range` with `java.time.LocalDate start, end` (inclusive) and constructor `Range(LocalDate start, LocalDate end)` that throws `IllegalArgumentException` if end is before start. Add `long days()` (number of days, inclusive), `boolean contains(LocalDate d)`, and wither `Range withEnd(LocalDate newEnd)`. Fields must be private and final.', `class Range {
    java.time.LocalDate start, end;
    Range(java.time.LocalDate start, java.time.LocalDate end) { this.start = start; this.end = end; }
    long days() { return 0; }
    boolean contains(java.time.LocalDate d) { return false; }
    Range withEnd(java.time.LocalDate e) { end = e; return this; }
}`, `java.time.LocalDate a = java.time.LocalDate.of(2026, 3, 1), b = java.time.LocalDate.of(2026, 3, 10);
Range r = new Range(a, b);
checkEq(10L, r.days(), "inclusive days");
check(r.contains(java.time.LocalDate.of(2026, 3, 5)), "contains");
check(!r.contains(java.time.LocalDate.of(2026, 3, 11)), "outside");
Range r2 = r.withEnd(java.time.LocalDate.of(2026, 3, 2));
checkEq(2L, r2.days(), "wither");
checkEq(10L, r.days(), "original unchanged");
boolean threw = false;
try { new Range(b, a); } catch (IllegalArgumentException e) { threw = true; }
check(threw, "end before start");
check(java.lang.reflect.Modifier.isFinal(Range.class.getModifiers()), "final class");`, `final class Range {
    private final java.time.LocalDate start, end;
    Range(java.time.LocalDate start, java.time.LocalDate end) {
        if (end.isBefore(start)) throw new IllegalArgumentException("end before start");
        this.start = start;
        this.end = end;
    }
    long days() { return java.time.temporal.ChronoUnit.DAYS.between(start, end) + 1; }
    boolean contains(java.time.LocalDate d) { return !d.isBefore(start) && !d.isAfter(end); }
    Range withEnd(java.time.LocalDate e) { return new Range(start, e); }
}`],
  ['c', 'Defensive playlist', 'Write `final class Playlist` with a private final name and song list. Constructor `Playlist(String name, java.util.List<String> songs)` must copy the list (rejecting nulls is fine) and throw `IllegalArgumentException` if it is empty. `songs()` must not allow modification, and `Playlist plus(String song)` returns a new playlist with the song appended.', `class Playlist {
    String name;
    java.util.List<String> songs;
    Playlist(String name, java.util.List<String> songs) { this.name = name; this.songs = songs; }
    java.util.List<String> songs() { return songs; }
    Playlist plus(String song) { songs.add(song); return this; }
}`, `List<String> src = new ArrayList<>(List.of("intro"));
Playlist p = new Playlist("mix", src);
src.add("hack");
checkEq(List.of("intro"), p.songs(), "copied in");
Playlist q = p.plus("outro");
checkEq(List.of("intro", "outro"), q.songs(), "plus");
checkEq(List.of("intro"), p.songs(), "original unchanged");
boolean blocked = false;
try { p.songs().add("x"); } catch (UnsupportedOperationException e) { blocked = true; }
check(blocked, "read-only");
boolean threw = false;
try { new Playlist("empty", List.of()); } catch (IllegalArgumentException e) { threw = true; }
check(threw, "empty rejected");`, `final class Playlist {
    private final String name;
    private final java.util.List<String> songs;
    Playlist(String name, java.util.List<String> songs) {
        java.util.List<String> copy = java.util.List.copyOf(songs);
        if (copy.isEmpty()) throw new IllegalArgumentException("empty playlist");
        this.name = name;
        this.songs = copy;
    }
    java.util.List<String> songs() { return songs; }
    Playlist plus(String song) {
        java.util.List<String> next = new java.util.ArrayList<>(songs);
        next.add(song);
        return new Playlist(name, next);
    }
}`],
  ['c', 'Record with a copied array', 'Write `record Scores(String player, int[] values)` that is deeply immutable: copy the array in a compact constructor, override `values()` to return a copy, and add `int best()` returning the maximum (0 when empty). Also override `equals`/`hashCode` to compare array contents.', `record Scores(String player, int[] values) {
    int best() { return 0; }
}`, `int[] raw = {3, 9, 4};
Scores s = new Scores("ann", raw);
raw[1] = 100;
checkEq(9, s.best(), "copied in");
s.values()[0] = 50;
checkEq(3, s.values()[0], "copied out");
check(s.equals(new Scores("ann", new int[] {3, 9, 4})), "content equality");
checkEq(s.hashCode(), new Scores("ann", new int[] {3, 9, 4}).hashCode(), "hash");
checkEq(0, new Scores("bo", new int[0]).best(), "empty");`, `record Scores(String player, int[] values) {
    Scores { values = values.clone(); }
    @Override public int[] values() { return values.clone(); }
    int best() {
        int m = 0;
        for (int v : values) m = Math.max(m, v);
        return m;
    }
    @Override public boolean equals(Object o) {
        return o instanceof Scores s && java.util.Objects.equals(player, s.player) && java.util.Arrays.equals(values, s.values);
    }
    @Override public int hashCode() { return 31 * java.util.Objects.hashCode(player) + java.util.Arrays.hashCode(values); }
}`],
],
};
