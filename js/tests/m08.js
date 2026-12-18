export default {
'encapsulation': [
  ['m', 'Which two ideas make up encapsulation?', ['Bundling data with its operations, and hiding design decisions behind an interface', 'Inheritance and polymorphism', 'Static typing and generics', 'Interfaces and abstract classes'], 0, 'Encapsulation bundles state with behaviour and hides the decisions likely to change (Parnas’s information hiding).'],
  ['m', 'What is a class invariant?', ['A field marked final', 'A static constant', 'A method that never throws', 'A condition that holds for every object whenever no method is running'], 3, 'Invariants such as cents >= 0 must hold between method calls; methods may break them only temporarily.'],
  ['m', 'Who is responsible for establishing a class invariant?', ['The caller', 'The garbage collector', 'The constructor', 'The first getter call'], 2, 'The constructor must leave the new object in a state that satisfies the invariant.'],
  ['m', 'Why can a class not enforce an invariant on a `public` mutable field?', ['Any code can assign any value without running the class’s checks', 'Public fields are slower', 'Public fields cannot be final', 'The JIT ignores them'], 0, 'A field write runs no code, so the class never gets a chance to validate it.'],
  ['m', 'Which access level does a member with no modifier have?', ['private', 'protected', 'public', 'Package-private: visible inside the same package only'], 3, 'No keyword means package-private: same package yes, subclasses in other packages no.'],
  ['m', 'A `protected` member of `a.Base` is accessed from `b.Sub extends Base`. Which statement is true?', ['Sub can access it through inheritance, plus every class in package a can access it', 'Sub can never see it', 'Only classes in package b can see it', 'It behaves like private'], 0, 'protected = package access plus subclass access, including subclasses in other packages.'],
  ['m', 'What does `Objects.requireNonNull(owner, "owner")` do when owner is null?', ['Returns an empty string', 'Throws IllegalArgumentException', 'Throws NullPointerException with message “owner”', 'Logs a warning'], 2, 'It fails fast with an NPE carrying the given message, at the point of the mistake.'],
  ['m', 'What is failure atomicity?', ['A method that uses atomic variables', 'Methods that never fail', 'Transactions in a database', 'A failed method call leaves the object in the state it had before the call'], 3, 'Checking arguments before any assignment means a throw leaves no half-changed state.'],
  ['m', 'Which statement about getters and setters is the most accurate?', ['A setter that assigns without checks gives callers the same power as a public field', 'Every field must have both', 'Getters break encapsulation always', 'Setters are required by the JVM'], 0, 'Blind setters hide nothing; intent-named methods that enforce rules do.'],
  ['m', 'Where does the JavaBeans getX/setX naming convention come from?', ['The JLS requires it', 'The JIT compiler', 'A 1996 component spec so tools and frameworks can discover properties by reflection', 'The module system'], 2, 'JavaBeans defined the convention for GUI builders; frameworks like JPA and Jackson still understand it.'],
  ['m', 'Which line follows “tell, don’t ask”?', ['`if (cart.getItems().size() > 0) cart.getItems().clear();`', '`cart.items.clear();`', '`Cart.clearItems(cart.getItems());`', '`cart.clear();`'], 3, 'The caller tells the object what it wants; the object decides how.'],
  ['m', 'Besides duplication, what risk does the ask pattern `if (a.getBalance() >= x) a.setBalance(a.getBalance() - x)` add in concurrent code?', ['A race between the read and the write', 'None', 'Deadlock always', 'Integer overflow'], 0, 'Another thread can change the balance between the check and the update (check-then-act).'],
  ['m', 'A class stores the `List` passed to its constructor directly in a private final field. What can the caller still do?', ['Nothing, the field is private', 'Reassign the field', 'Modify the list and so change the object’s state', 'Only read it'], 2, 'The caller keeps a reference to the same list; private does not stop that alias.'],
  ['m', 'What does `Collections.unmodifiableList(history)` return?', ['A copy', 'The same list', 'A synchronized list', 'A read-only view that still reflects later changes to history'], 3, 'It is a view: mutators throw, but changes made through the original list are visible.'],
  ['m', 'Which call makes an unmodifiable copy and rejects null elements?', ['`new ArrayList<>(list)`', '`List.copyOf(list)`', '`Collections.unmodifiableList(list)`', '`list.clone()`'], 1, 'List.copyOf (Java 10) copies into an unmodifiable list and throws NPE on null elements.'],
  ['m', 'How do you protect a private `int[]` field from callers?', ['Mark it final', 'Clone it on the way in and on the way out', 'Make it static', 'Wrap it in Collections.unmodifiableList'], 1, 'final stops reassignment, not element writes; arrays have no read-only view, so copy them.'],
  ['m', 'Since which Java version are JDK internals strongly encapsulated with no `--illegal-access` escape hatch?', ['Java 8', 'Java 11', 'Java 17', 'Java 21'], 2, 'JEP 396 denied illegal access by default in 16; JEP 403 removed the option in 17.'],
  ['m', 'Can reflection set a private field of a class on the classpath?', ['Never', 'Yes, with setAccessible(true), because classpath code is in the unnamed module', 'Only for static fields', 'Only in Java 8'], 1, 'Strong encapsulation applies to non-open packages of named modules; classpath code is open to reflection.'],
  ['m', 'Which is the best one-line contrast?', ['They are synonyms', 'Abstraction chooses what callers see; encapsulation hides and protects how it works', 'Abstraction is about private fields', 'Encapsulation means using interfaces'], 1, 'Abstraction is the outside view, encapsulation guards the inside.'],
  ['m', 'Why does encapsulation let you switch `double balance` to `long cents` safely?', ['Because doubles are deprecated', 'Callers use only methods, so only the class body changes', 'Because long is faster', 'The compiler converts automatically'], 1, 'When the representation is private, changing it touches one class, not every caller.'],
  ['o', `import java.util.*;

class Box {
    private final List<String> items;
    Box(List<String> items) { this.items = items; }
    int size() { return items.size(); }
}

public class Main {
    public static void main(String[] args) {
        List<String> src = new ArrayList<>(List.of("a", "b"));
        Box box = new Box(src);
        src.add("c");
        System.out.println(box.size());
    }
}`, ['3', '2', '0', 'UnsupportedOperationException'], 0, 'The box keeps the caller’s list, so the later add is visible: 3.'],
  ['o', `import java.util.*;

class Box {
    private final List<String> items;
    Box(List<String> items) { this.items = List.copyOf(items); }
    int size() { return items.size(); }
}

public class Main {
    public static void main(String[] args) {
        List<String> src = new ArrayList<>(List.of("a", "b"));
        Box box = new Box(src);
        src.add("c");
        System.out.println(box.size());
    }
}`, ['3', '2', '0', 'NullPointerException'], 1, 'List.copyOf takes a snapshot, so the box still holds 2 items.'],
  ['o', `import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<String> log = new ArrayList<>(List.of("x"));
        List<String> view = Collections.unmodifiableList(log);
        log.add("y");
        System.out.println(view);
    }
}`, ['[x]', 'UnsupportedOperationException', '[x, y]', '[]'], 2, 'An unmodifiable view reflects changes made through the original list.'],
  ['o', `import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<String> log = new ArrayList<>(List.of("x"));
        List<String> view = Collections.unmodifiableList(log);
        try {
            view.add("y");
            System.out.println("added");
        } catch (UnsupportedOperationException e) {
            System.out.println("blocked " + log.size());
        }
    }
}`, ['added', 'blocked 2', 'added 2', 'blocked 1'], 3, 'Mutators on the view throw, and the original keeps its single element.'],
  ['o', `class Counter {
    private int n;
    void add(int d) {
        if (d < 0) throw new IllegalArgumentException("negative");
        n += d;
    }
    int value() { return n; }
}

public class Main {
    public static void main(String[] args) {
        Counter c = new Counter();
        c.add(5);
        try { c.add(-3); } catch (IllegalArgumentException e) { System.out.print(e.getMessage() + " "); }
        System.out.println(c.value());
    }
}`, ['negative 5', 'negative 2', '2', 'negative 0'], 0, 'The check runs before the change, so the failed call leaves n at 5.'],
  ['o', `class Range {
    private int lo, hi;
    void set(int lo, int hi) {
        this.lo = lo;
        if (lo > hi) throw new IllegalArgumentException("bad");
        this.hi = hi;
    }
    public String toString() { return lo + ".." + hi; }
}

public class Main {
    public static void main(String[] args) {
        Range r = new Range();
        r.set(1, 5);
        try { r.set(9, 2); } catch (IllegalArgumentException e) { }
        System.out.println(r);
    }
}`, ['1..5', '9..5', '9..2', '1..2'], 1, 'lo is assigned before the check, so the failure leaves a broken range 9..5: no failure atomicity.'],
  ['o', `class Temp {
    private final int[] readings;
    Temp(int[] r) { readings = r; }
    int first() { return readings[0]; }
}

public class Main {
    public static void main(String[] args) {
        int[] data = {10, 20};
        Temp t = new Temp(data);
        data[0] = 99;
        System.out.println(t.first());
    }
}`, ['10', '20', '99', '0'], 2, 'final only stops reassigning the field; the array is shared, so the caller’s write shows.'],
  ['o', `class Temp {
    private final int[] readings;
    Temp(int[] r) { readings = r.clone(); }
    int[] all() { return readings; }
}

public class Main {
    public static void main(String[] args) {
        Temp t = new Temp(new int[] {10, 20});
        t.all()[1] = 0;
        System.out.println(t.all()[1]);
    }
}`, ['20', '10', 'ArrayIndexOutOfBoundsException', '0'], 3, 'The constructor copies, but the getter returns the internal array, so the caller still writes into it.'],
  ['o', `import java.util.*;

class Wallet {
    private long cents;
    boolean pay(long amt) {
        if (amt > cents) return false;
        cents -= amt;
        return true;
    }
    void topUp(long amt) { cents += amt; }
    long cents() { return cents; }
}

public class Main {
    public static void main(String[] args) {
        Wallet w = new Wallet();
        w.topUp(300);
        System.out.println(w.pay(200) + " " + w.pay(200) + " " + w.cents());
    }
}`, ['true false 100', 'true true -100', 'false false 300', 'true true 100'], 0, 'The second payment is refused by the rule inside pay, leaving 100.'],
  ['o', `class Name {
    private String value;
    Name(String value) { this.value = value.strip(); }
    String get() { return value; }
}

public class Main {
    public static void main(String[] args) {
        Name n = new Name("  Ann ");
        System.out.println("[" + n.get() + "]");
    }
}`, ['[  Ann ]', '[Ann]', '[Ann ]', '[ Ann]'], 1, 'The constructor normalises its input once, so every reader sees the clean value.'],
  ['o', `import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<String> src = new ArrayList<>(List.of("a"));
        List<String> copy = List.copyOf(src);
        try {
            copy.add("b");
        } catch (UnsupportedOperationException e) {
            System.out.print("ro ");
        }
        src.add("c");
        System.out.println(copy.size());
    }
}`, ['ro 2', '1', 'ro 1', 'ro 3'], 2, 'The copy is unmodifiable and a snapshot: the add throws, and src changes do not reach it.'],
  ['o', `class Account {
    private long cents;
    Account(long cents) {
        if (cents < 0) throw new IllegalArgumentException("neg");
        this.cents = cents;
    }
}

public class Main {
    public static void main(String[] args) {
        Account a = null;
        try {
            a = new Account(-1);
        } catch (IllegalArgumentException e) {
            System.out.print(e.getMessage() + " ");
        }
        System.out.println(a == null);
    }
}`, ['neg false', 'true', 'false', 'neg true'], 3, 'The constructor threw, so no reference was ever assigned: an invalid object never escapes.'],
  ['t', 'What is encapsulation, and how is it different from just making fields private?', 'Encapsulation is bundling data with the operations that change it and hiding the representation behind an interface, so the class can guarantee its invariants and change its internals freely. Making fields private is only the mechanism.\nA class with private fields but a blind setter for each one, or getters that return its mutable collections, has hidden nothing: callers can still put it into any state. Real encapsulation means intent-named methods that validate, defensive copies of mutable inputs and outputs, and as few setters as possible.'],
  ['t', 'Explain class invariants with an example and say where they are enforced.', 'An invariant is a condition true of every instance whenever no method is executing, for example a BankAccount’s balance is never negative and its owner is never null. The constructor establishes it by validating its arguments, and each public method preserves it by checking inputs before changing state.\nInvariants are only enforceable if the fields are private: otherwise code outside the class can break them. Writing the invariant as a comment next to the fields helps reviewers check each new method against it.'],
  ['t', 'Are getters and setters evil? Give a balanced answer.', 'Getters and setters generated for every field are often a public field in disguise: a setter that assigns blindly lets callers create any state, and code that gets a value, decides, then sets it duplicates business rules across callers. That is the core of Holub’s criticism.\nBut accessors are not banned. Getters for values that callers need to display are fine, and frameworks such as JPA and Jackson still rely on bean properties. The fix is intent: prefer methods like withdraw or rename that enforce rules, make fields final where possible, and add a setter only when changing that value alone is a legitimate operation.'],
  ['t', 'What is “tell, don’t ask”? Show a before and after.', 'Tell, don’t ask means telling an object what you want instead of asking for its data and deciding for it. Before: if (account.getBalance() >= amount) account.setBalance(account.getBalance() - amount); After: account.withdraw(amount), with the overdraft rule inside withdraw.\nThe benefits are one place for the rule, no duplication across callers, a natural spot to make the operation atomic or thread-safe, and freedom to change how the balance is stored. It also reduces coupling, because the caller no longer needs to know the object’s fields.'],
  ['t', 'How can a class with only private final fields still leak its state?', 'If a private final field refers to a mutable object such as an ArrayList, an array or a java.util.Date, final only prevents reassignment of the reference. A constructor that stores the caller’s object keeps an alias the caller can still mutate, and a getter that returns the field hands out a second alias.\nThe fix is defensive copying: copy mutable arguments in the constructor (List.copyOf, array clone, new Date(d.getTime())) and return copies or unmodifiable views from getters, or use immutable types such as List.of and java.time classes in the first place.'],
  ['t', 'Unmodifiable view vs copy: when would you return each from a getter?', 'Collections.unmodifiableList(list) returns a cheap read-only view: callers cannot change it, but they see every later change the owner makes. That fits a live read-only window, for example an event log that callers watch, and costs no allocation of the elements.\nList.copyOf or new ArrayList<>(list) returns a snapshot that will not change under the caller, which is safer when the caller iterates later or on another thread (a view can throw ConcurrentModificationException if the owner changes it during iteration). The copy costs O(n) per call.'],
  ['t', 'Is `private` a security feature in Java?', 'No. private is checked by the compiler and by the JVM’s access checks for normal code, but reflection with setAccessible(true) can read and write private members of classes on the classpath, and serialization and mocking libraries do exactly that. It protects against accidental misuse, not malicious code.\nThe module system narrows this: packages of named modules that are not opened deny deep reflection, which is how JDK internals are protected since Java 16/17. Real security comes from process and OS boundaries, since the Security Manager was deprecated in 17 and disabled in 24.'],
  ['t', 'How do packages and modules extend encapsulation beyond a single class?', 'Package-private types and members let a package expose a small public facade while its helpers stay invisible to other packages, so the package becomes the unit of hiding. Organising packages by feature keeps classes that change together hidden together.\nModules (Java 9) add a second layer: a public type is usable outside its module only if module-info.java exports its package, and deep reflection needs an opens clause. That gives libraries a real public API boundary, the same mechanism that strongly encapsulates the JDK since Java 17.'],
  ['t', 'Encapsulation vs abstraction: explain the difference with a JDK example.', 'Abstraction is the outside view: which operations a type offers and what they mean, ignoring how. java.util.List is an abstraction with add, get and size. Encapsulation is the inside: hiding the representation and protecting invariants so the abstraction holds. ArrayList encapsulates a private Object[] elementData and an int size that must stay consistent.\nAbstraction lets callers ignore details; encapsulation lets the author change them, for example growing the array or adding modCount checks without any caller noticing.'],
  ['t', 'Why is an immutable class the strongest form of encapsulation?', 'An immutable class establishes its invariant once in the constructor and has no method that can change state afterwards, so the invariant cannot be broken later by any caller or thread. There is nothing to validate in setters because there are none.\nThat also makes it automatically thread-safe, safe to share and cache, and safe as a HashMap key. The cost is allocating a new object for each change (withX methods), which is usually cheap. Records and the java.time classes are the everyday examples.'],
  ['c', 'Guarded thermostat', 'Write class `Thermostat` with a private `int target` that must stay within 10..30 inclusive. Constructor `Thermostat(int target)` throws `IllegalArgumentException` when out of range. `boolean raise(int by)` and `boolean lower(int by)` change the target only if the result stays in range (return true) and otherwise leave it unchanged (return false). `int target()` returns it.', `class Thermostat {
    int target;
    Thermostat(int target) { this.target = target; }
    boolean raise(int by) { target += by; return true; }
    boolean lower(int by) { target -= by; return true; }
    int target() { return target; }
}`, `Thermostat t = new Thermostat(20);
check(t.raise(5), "raise ok");
checkEq(25, t.target(), "raised");
check(!t.raise(10), "raise refused");
checkEq(25, t.target(), "unchanged after refusal");
check(t.lower(15), "lower to 10");
check(!t.lower(1), "below range");
checkEq(10, t.target(), "floor");
boolean threw = false;
try { new Thermostat(31); } catch (IllegalArgumentException e) { threw = true; }
check(threw, "ctor validates");`, `class Thermostat {
    private int target;
    Thermostat(int target) {
        if (!ok(target)) throw new IllegalArgumentException("target out of range: " + target);
        this.target = target;
    }
    private static boolean ok(int t) { return t >= 10 && t <= 30; }
    boolean raise(int by) { return moveTo(target + by); }
    boolean lower(int by) { return moveTo(target - by); }
    private boolean moveTo(int next) {
        if (!ok(next)) return false;
        target = next;
        return true;
    }
    int target() { return target; }
}`],
  ['c', 'Defensive roster', 'Write class `Roster` that takes a `java.util.List<String>` in its constructor. Later changes to the caller’s list must not affect it, `names()` must return a list that callers cannot modify, and `void add(String name)` adds a name (rejecting null with `NullPointerException`). `int size()` returns the count.', `class Roster {
    private java.util.List<String> names;
    Roster(java.util.List<String> names) { this.names = names; }
    java.util.List<String> names() { return names; }
    void add(String name) { names.add(name); }
    int size() { return names.size(); }
}`, `List<String> src = new ArrayList<>(List.of("ann", "bob"));
Roster r = new Roster(src);
src.add("eve");
checkEq(2, r.size(), "copied in");
r.add("cid");
checkEq(List.of("ann", "bob", "cid"), r.names(), "add");
boolean blocked = false;
try { r.names().add("x"); } catch (UnsupportedOperationException e) { blocked = true; }
check(blocked, "names read-only");
checkEq(3, r.size(), "still 3");
boolean npe = false;
try { r.add(null); } catch (NullPointerException e) { npe = true; }
check(npe, "null rejected");`, `class Roster {
    private final java.util.List<String> names;
    Roster(java.util.List<String> names) { this.names = new java.util.ArrayList<>(names); }
    java.util.List<String> names() { return java.util.Collections.unmodifiableList(names); }
    void add(String name) { names.add(java.util.Objects.requireNonNull(name, "name")); }
    int size() { return names.size(); }
}`],
  ['c', 'Tell, don’t ask: the stock item', 'Write class `Stock` with a private `int onHand` (starts from the constructor argument, which must not be negative: `IllegalArgumentException`). Instead of getters and setters, give it `boolean reserve(int qty)` (succeeds only if qty > 0 and qty <= onHand, then subtracts), `void restock(int qty)` (qty must be > 0, else `IllegalArgumentException`) and `int available()`.', `class Stock {
    int onHand;
    Stock(int onHand) { this.onHand = onHand; }
    int getOnHand() { return onHand; }
    void setOnHand(int v) { onHand = v; }
    boolean reserve(int qty) { return false; }
    void restock(int qty) { }
    int available() { return onHand; }
}`, `Stock s = new Stock(5);
check(s.reserve(3), "reserve 3");
checkEq(2, s.available(), "2 left");
check(!s.reserve(3), "not enough");
check(!s.reserve(0), "zero refused");
checkEq(2, s.available(), "unchanged");
s.restock(4);
checkEq(6, s.available(), "restocked");
boolean a = false, b = false;
try { s.restock(-1); } catch (IllegalArgumentException e) { a = true; }
try { new Stock(-1); } catch (IllegalArgumentException e) { b = true; }
check(a && b, "validation");`, `class Stock {
    private int onHand;
    Stock(int onHand) {
        if (onHand < 0) throw new IllegalArgumentException("negative stock");
        this.onHand = onHand;
    }
    boolean reserve(int qty) {
        if (qty <= 0 || qty > onHand) return false;
        onHand -= qty;
        return true;
    }
    void restock(int qty) {
        if (qty <= 0) throw new IllegalArgumentException("qty must be positive");
        onHand += qty;
    }
    int available() { return onHand; }
}`],
],
'inheritance': [
  ['m', 'How many direct superclasses can a Java class have?', ['Exactly one (Object if none is written)', 'None', 'Two', 'Any number'], 0, 'Single inheritance of classes: one direct superclass, implicitly Object.'],
  ['m', 'Which of these does a subclass NOT inherit?', ['public methods', 'protected fields', 'constructors', 'public static methods'], 2, 'Constructors are never inherited; each class declares its own and chains with super(…).'],
  ['m', 'Does a `Car` object contain storage for `Vehicle`’s private field `trips`?', ['No, private fields are not inherited at all', 'Only if Car declares trips too', 'Only for static fields', 'Yes, the slot exists in every Car object; Car code just cannot name it'], 3, 'The name is not inherited, the storage is: Vehicle’s methods use it on the Car object.'],
  ['m', 'What does the compiler insert when a constructor has no explicit `this(…)` or `super(…)`?', ['A call to `super()`', 'Nothing', 'A call to `this()`', 'A return statement'], 0, 'The implicit first statement is super(), which needs an accessible no-arg parent constructor.'],
  ['m', 'In which order do these run for `new Car()`, where `Car extends Vehicle`?', ['Car body, Vehicle body, Object()', 'Car initialisers, Vehicle initialisers, bodies', 'Vehicle body, Object(), Car body', 'Object(), Vehicle initialisers + body, Car initialisers + body'], 3, 'Construction runs top-down: each super(…) returns before the child’s initialisers and body run.'],
  ['m', 'When do a subclass’s field initialisers run?', ['After the superclass constructor returns, before the rest of the subclass constructor body', 'Before the superclass constructor', 'After the subclass constructor finishes', 'At class loading'], 0, 'Instance initialisers are inlined after the super(…) call in each constructor.'],
  ['m', 'Why must constructors not call overridable methods?', ['It is a compile error', 'It causes infinite recursion', 'The override can run before the subclass fields are initialised', 'The JIT cannot inline them'], 2, 'Dynamic dispatch picks the subclass method while subclass fields still hold defaults.'],
  ['m', 'Which override is legal for `protected Number value()` in the parent?', ['`private Number value()`', '`protected Object value()`', '`static Number value()`', '`public Integer value()`'], 3, 'Access may widen and the return type may be covariant (Integer is a Number).'],
  ['m', 'What does `@Override` add?', ['A compile-time check that the method really overrides or implements a supertype method', 'Faster dispatch', 'Makes the method final', 'Nothing, it is a comment'], 0, 'It catches accidental overloads such as equals(Car) instead of equals(Object).'],
  ['m', '`public boolean equals(Car other)` in class `Car` does what?', ['Overrides Object.equals', 'Does not compile', 'Overloads equals; Object.equals(Object) is still used by collections', 'Hides Object.equals'], 2, 'Different parameter type means an overload; HashSet still calls equals(Object).'],
  ['m', 'Can an overriding method declare a broader checked exception than the overridden one?', ['Yes', 'Only RuntimeException subclasses are restricted', 'Only in interfaces', 'No, only the same, narrower or fewer checked exceptions'], 3, 'Callers of the supertype must not face new checked exceptions; unchecked ones are unrestricted.'],
  ['m', 'What does `super.drive()` compile to inside an override?', ['invokespecial: a non-virtual call to the parent’s implementation', 'invokevirtual', 'invokestatic', 'invokedynamic'], 0, 'super calls are not dispatched dynamically; they call the direct superclass version.'],
  ['m', 'How do you call a grandparent’s version of an overridden method?', ['`super.super.m()`', '`Grandparent.this.m()`', 'You cannot; only the direct parent is reachable with super', '`((Grandparent) this).m()`'], 2, 'super.super is not Java, and casting this still dispatches to the most specific override.'],
  ['m', 'Both `Vehicle` and `Car` declare `static String kind()`. This is called…', ['Overriding', 'Overloading', 'Shadowing by locals', 'Hiding'], 3, 'Static methods are hidden: the declared type at the call site decides.'],
  ['m', '`Vehicle v = new Car();` Both classes declare a field `name`. What does `v.name` read?', ['Car’s field', 'Vehicle’s field, because fields are bound to the declared type', 'Whichever was assigned last', 'It does not compile'], 1, 'Fields are never polymorphic; the object holds two slots and v’s type picks Vehicle’s.'],
  ['m', 'Which classes can access a `protected` member of `a.Vehicle`?', ['Only subclasses', 'Every class in package a, plus subclasses elsewhere (through their own type)', 'Only classes in package a', 'Everyone'], 1, 'protected includes package access, then adds restricted subclass access.'],
  ['m', 'In `b.Car extends a.Vehicle`, which access to protected field `id` does NOT compile?', ['`this.id`', '`otherCar.id`', '`someVehicle.id` where someVehicle is declared Vehicle', '`id`'], 2, 'JLS 6.6.2: cross-package protected access must go through Car or a subclass of Car.'],
  ['m', 'Why is `java.lang.String` declared final?', ['For speed only', 'So no subclass can break its immutability or equals/hashCode contract', 'Because it has no constructors', 'Because it is a record'], 1, 'Code receiving a String can trust it is immutable; a subclass could otherwise add mutable state.'],
  ['m', 'What is the fragile base class problem?', ['Base classes use too much memory', 'Subclasses break when the base class changes implementation details they depended on', 'Base classes cannot be final', 'Abstract classes cannot have constructors'], 1, 'Inheritance couples the subclass to the parent’s self-use and internals, not just its API.'],
  ['m', 'What is the status of `Object.finalize()`?', ['Recommended for cleanup', 'Deprecated, and deprecated for removal since Java 18 (JEP 421)', 'Removed in Java 11', 'Final, cannot be overridden'], 1, 'Use try-with-resources or java.lang.ref.Cleaner instead.'],
  ['o', `class A {
    A() { System.out.print("A "); }
}
class B extends A {
    B() { System.out.print("B "); }
}
class C extends B {
    C() { System.out.print("C"); }
}

public class Main {
    public static void main(String[] args) {
        new C();
    }
}`, ['A B C', 'C B A ', 'C', 'A C'], 0, 'Each constructor first runs its parent’s (implicit super()), so output is top-down.'],
  ['o', `class Base {
    Base() { System.out.println(hello()); }
    String hello() { return "base"; }
}
class Kid extends Base {
    private String word = "kid";
    @Override String hello() { return "hi " + word; }
}

public class Main {
    public static void main(String[] args) {
        new Kid();
    }
}`, ['hi kid', 'hi null', 'base', 'NullPointerException'], 1, 'Base() dispatches to Kid.hello() before Kid’s initialiser sets word.'],
  ['o', `class Base {
    Base() { System.out.println(hello()); }
    String hello() { return "base"; }
}
class Kid extends Base {
    private final String word = "kid";
    @Override String hello() { return "hi " + word; }
}

public class Main {
    public static void main(String[] args) {
        new Kid();
    }
}`, ['hi null', 'base', 'hi kid', 'NullPointerException'], 2, 'A final field with a constant initialiser is a constant variable: the compiler inlines "kid".'],
  ['o', `class P {
    static String who() { return "P"; }
    String me() { return "P"; }
}
class Q extends P {
    static String who() { return "Q"; }
    @Override String me() { return "Q"; }
}

public class Main {
    public static void main(String[] args) {
        P p = new Q();
        System.out.println(p.who() + p.me());
    }
}`, ['QQ', 'PP', 'QP', 'PQ'], 3, 'The static call binds to the declared type P; the instance call dispatches to Q.'],
  ['o', `class P { String name = "P"; }
class Q extends P { String name = "Q"; }

public class Main {
    public static void main(String[] args) {
        P p = new Q();
        Q q = (Q) p;
        System.out.println(p.name + q.name);
    }
}`, ['PQ', 'QQ', 'PP', 'QP'], 0, 'Fields are hidden, not overridden: each reference reads the field of its declared type.'],
  ['o', `class Animal {
    String sound() { return "..."; }
    String speak() { return "says " + sound(); }
}
class Dog extends Animal {
    @Override String sound() { return "woof"; }
}

public class Main {
    public static void main(String[] args) {
        Animal a = new Dog();
        System.out.println(a.speak());
    }
}`, ['says ...', 'says woof', 'woof', 'says null'], 1, 'speak() is inherited, but its call to sound() dispatches on the runtime class Dog.'],
  ['o', `class Animal {
    String sound() { return "..."; }
}
class Dog extends Animal {
    @Override String sound() { return "woof+" + super.sound(); }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Dog().sound());
    }
}`, ['woof', '...', 'woof+...', 'woof+woof'], 2, 'super.sound() calls Animal’s version directly.'],
  ['o', `import java.util.*;

class Counting<E> extends ArrayList<E> {
    int adds = 0;
    @Override public boolean add(E e) { adds++; return super.add(e); }
}

public class Main {
    public static void main(String[] args) {
        Counting<String> c = new Counting<>();
        c.add("a");
        c.addAll(List.of("b", "c"));
        System.out.println(c.size() + " " + c.adds);
    }
}`, ['3 3', '1 1', '3 2', '3 1'], 3, 'ArrayList.addAll copies the array directly and does not call add(), so only one add is counted: the subclass depends on an undocumented detail.'],
  ['o', `class Shape {
    static int created = 0;
    Shape() { created++; }
}
class Square extends Shape { }
class Circle extends Shape { }

public class Main {
    public static void main(String[] args) {
        new Square(); new Circle(); new Square();
        System.out.println(Square.created + " " + Shape.created);
    }
}`, ['3 3', '2 3', '2 2', '1 3'], 0, 'There is one static field, owned by Shape; Square.created is the same variable.'],
  ['o', `class Vehicle { }
class Car extends Vehicle { }

public class Main {
    public static void main(String[] args) {
        Vehicle v = new Car();
        System.out.println(v.getClass().getSimpleName() + " " + (v instanceof Vehicle) + " " + v.getClass().getSuperclass().getSimpleName());
    }
}`, ['Vehicle true Object', 'Car true Vehicle', 'Car false Vehicle', 'Vehicle true Car'], 1, 'getClass() returns the runtime class; its superclass is Vehicle.'],
  ['o', `class Base {
    int x = 10;
    Base() { x = x * 2; }
}
class Sub extends Base {
    int y = x + 1;
    Sub() { x = x + 100; }
}

public class Main {
    public static void main(String[] args) {
        Sub s = new Sub();
        System.out.println(s.x + " " + s.y);
    }
}`, ['120 11', '110 21', '120 21', '20 21'], 2, 'Base sets x=10 then 20; Sub’s initialiser sets y=21; Sub’s body makes x 120.'],
  ['o', `class Base {
    void greet() { System.out.print("base "); }
}
class Sub extends Base {
    void greet(String name) { System.out.print("hi " + name + " "); }
}

public class Main {
    public static void main(String[] args) {
        Sub s = new Sub();
        s.greet();
        s.greet("ann");
        System.out.println();
    }
}`, ['hi null hi ann ', 'compile error', 'hi ann hi ann ', 'base hi ann '], 3, 'greet(String) is an overload, not an override: both versions exist in Sub.'],
  ['t', 'What exactly is inherited by a subclass in Java, and what is not?', 'A subclass inherits the accessible instance and static methods and fields of its superclass: public and protected members always, package-private ones only when it is in the same package. Static members are shared, not copied: one variable owned by the declaring class.\nIt does not inherit constructors (it must chain with super(…)) or private members. Private fields are still stored in every subclass object, because the superclass’s inherited methods use them, but subclass code cannot name them. This is a common trick question: the storage is inherited, the access is not.'],
  ['t', 'Walk through constructor chaining for `new C()` where `C extends B extends A`.', 'C’s constructor starts with an explicit or implicit super(…) call, so control goes to B, which goes to A, which goes to Object. Object() returns, then A’s instance initialisers run, then the rest of A’s body; then B’s initialisers and body; then C’s initialisers and body; finally the reference is returned.\nConsequences: a parent sees the child’s fields at default values during its constructor, a missing no-arg parent constructor is a compile error when the child omits super(…), and Java 25 allows argument checks before super(…) as long as they do not touch this.'],
  ['t', 'Why should a constructor never call an overridable method? Show the failure.', 'Dynamic dispatch works during construction. If Base() calls describe() and Derived overrides it to use its own field name, Derived.describe() runs while Base’s constructor is still on the stack and before Derived’s field initialisers have executed, so name is still null. The result can be wrong output or a NullPointerException.\nThe rule (Effective Java item 19) is to call only private, static or final methods from constructors, or to make the class final. A subtle exception is a final field with a compile-time constant initialiser: it is inlined and so already visible.'],
  ['t', 'Overriding vs hiding vs overloading: define each and say when the choice of method is made.', 'Overriding: a subclass instance method with the same signature as an inherited one; chosen at run time by the object’s class (dynamic dispatch). Hiding: a static method or a field with the same name in a subclass; chosen at compile time by the declared type of the expression. Overloading: methods with the same name but different parameter types, usually in one class; chosen at compile time by the argument types.\nTrap example: Vehicle v = new Car(); v.kind() calls Vehicle’s static kind(), while v.describe() calls Car’s override.'],
  ['t', 'Explain the `protected` access trap across packages.', 'protected grants access to every class in the declaring package, plus subclasses in other packages. The second half is restricted by JLS 6.6.2: in subclass Car of a.Vehicle, living in package b, an expression E.member is allowed only if E’s type is Car or a subclass of Car.\nSo this.id and otherCar.id compile, but vehicleParam.id does not, because that object might be a Truck. People are also surprised by the first half: any class in Vehicle’s package can read protected members, so protected is not “subclasses only”.'],
  ['t', 'What is the fragile base class problem? Use the InstrumentedHashSet example.', 'InstrumentedHashSet extends HashSet and counts insertions by overriding add and addAll. addAll adds c.size() and calls super.addAll, but HashSet inherits addAll from AbstractCollection, which calls add for each element, so every element is counted twice and three elements give six.\nThe subclass depended on the parent’s internal self-use, which is not part of its contract and could change in any release. That is the fragile base class problem: inheritance breaks encapsulation. The fix is composition with forwarding (a wrapper that holds a Set and delegates).'],
  ['t', 'Why does Java not support multiple inheritance of classes, and what does it offer instead?', 'With two parent classes, a subclass could inherit two fields or two implementations with the same name, and if both parents share a grandparent the subclass might hold the grandparent’s state twice (the diamond problem). C++ needs virtual inheritance and qualification rules to cope; Java avoids the problem by allowing only one superclass, so instance fields always come from a single chain.\nInstead Java offers multiple inheritance of type through interfaces, and since Java 8 multiple inheritance of behaviour through default methods, with explicit conflict-resolution rules and Iface.super.m() to pick one.'],
  ['t', 'When should a class be final?', 'When it was not designed and documented for subclassing. Effective Java says design for inheritance or prohibit it: a class meant for extension must document its self-use, expose deliberate protected hooks and never call overridable methods from constructors. Most classes do not do that work, so they should be final.\nFinal also protects invariants and security properties: String, the wrappers and java.time types are final so that receivers can trust their immutability and equals/hashCode. Sealed classes (Java 17) are the middle ground when a fixed set of subclasses is wanted.'],
  ['t', 'What are the rules an overriding method must follow, and why do they exist?', 'Same name and parameter types; return type the same or a subtype (covariant returns, Java 5); access the same or wider; no new or broader checked exceptions; it cannot override a final, static or private method. An instance method cannot override a static one or vice versa.\nAll of these keep the Liskov substitution principle mechanically true: code written against the supertype must still compile and work when given a subclass. A narrower access or a new checked exception would break callers that only know the supertype.'],
  ['t', 'Which methods does every class inherit from Object, and which do you usually override?', 'equals, hashCode, toString, getClass, clone, finalize, and the monitor methods wait, notify and notifyAll. getClass and the monitor methods are final. clone is protected and only works with Cloneable; finalize is deprecated for removal since Java 18.\nValue-like classes override equals and hashCode together (otherwise HashMap and HashSet break) and almost every class benefits from a meaningful toString for logs and debugging. Records generate all three automatically.'],
  ['c', 'Fix the constructor chain', '`Employee` has only the constructor `Employee(String name)`. Make `Manager extends Employee` compile and work: `Manager(String name, int reports)` stores both, `title()` returns `"Manager " + name()`, and `describe()` must reuse `Employee`’s `describe()` (which returns the name) by appending `" (" + reports + " reports)"`.', `class Employee {
    private final String name;
    Employee(String name) { this.name = name; }
    String name() { return name; }
    String describe() { return name; }
}

class Manager extends Employee {
    int reports;
    Manager(String name, int reports) {
        super("");
        this.reports = reports;
    }
    String title() { return "Manager"; }
    String describe() { return "?"; }
}`, `Employee e = new Manager("Ann", 3);
checkEq("Ann (3 reports)", e.describe(), "describe reuses super");
checkEq("Manager Ann", ((Manager) e).title(), "title");
checkEq("Bob", new Employee("Bob").describe(), "base");`, `class Employee {
    private final String name;
    Employee(String name) { this.name = name; }
    String name() { return name; }
    String describe() { return name; }
}

class Manager extends Employee {
    private final int reports;
    Manager(String name, int reports) {
        super(name);
        this.reports = reports;
    }
    String title() { return "Manager " + name(); }
    @Override String describe() { return super.describe() + " (" + reports + " reports)"; }
}`],
  ['c', 'Safe template in the constructor', '`Widget`’s constructor currently calls the overridable `label()`, so `Button` sees a null `text`. Restructure: `Widget` must not call overridable methods during construction. Give `Widget` a method `String render()` that returns `"[" + label() + "]"`, and make `new Button("OK").render()` return `"[OK]"`. `Widget.created()` (static) must still count constructed widgets.', `class Widget {
    static int count = 0;
    String rendered;
    Widget() {
        count++;
        rendered = "[" + label() + "]";
    }
    String label() { return "widget"; }
    String render() { return rendered; }
    static int created() { return count; }
}

class Button extends Widget {
    private final String text;
    Button(String text) { this.text = text; }
    @Override String label() { return text; }
}`, `int before = Widget.created();
Widget b = new Button("OK");
checkEq("[OK]", b.render(), "button renders its text");
checkEq("[widget]", new Widget().render(), "plain widget");
checkEq(before + 2, Widget.created(), "count");`, `class Widget {
    private static int count = 0;
    Widget() { count++; }
    String label() { return "widget"; }
    String render() { return "[" + label() + "]"; }
    static int created() { return count; }
}

class Button extends Widget {
    private final String text;
    Button(String text) { this.text = text; }
    @Override String label() { return text; }
}`],
  ['c', 'Count without fragility', 'Write `class CountingList` that wraps (does not extend) a `java.util.ArrayList<String>`. It offers `boolean add(String s)`, `boolean addAll(java.util.Collection<String> c)`, `int size()` and `int added()`, where `added()` counts every element ever added, exactly once each, however they were added.', `class CountingList extends java.util.ArrayList<String> {
    int added = 0;
    @Override public boolean add(String s) { added++; return super.add(s); }
    @Override public boolean addAll(java.util.Collection<? extends String> c) { added += c.size(); for (String s : c) add(s); return true; }
    int added() { return added; }
}`, `CountingList c = new CountingList();
c.add("a");
c.addAll(List.of("b", "c", "d"));
checkEq(4, c.size(), "size");
checkEq(4, c.added(), "each counted once");
c.addAll(List.of());
checkEq(4, c.added(), "empty addAll");`, `class CountingList {
    private final java.util.List<String> items = new java.util.ArrayList<>();
    private int added = 0;
    boolean add(String s) {
        added++;
        return items.add(s);
    }
    boolean addAll(java.util.Collection<String> c) {
        added += c.size();
        return items.addAll(c);
    }
    int size() { return items.size(); }
    int added() { return added; }
}`],
],
'polymorphism': [
  ['m', 'In `Shape s = new Circle(); s.area();`, what does the compiler use to check the call?', ['The static type Shape', 'The runtime class Circle', 'Both equally', 'Neither, it is checked at run time'], 0, 'javac only knows the declared type; it checks that Shape has area() and records that signature.'],
  ['m', 'What decides which `area()` body runs for that call?', ['The declared type of s', 'The order of class loading', 'The last subclass compiled', 'The runtime class of the object s refers to'], 3, 'invokevirtual dispatches on the receiver’s runtime class.'],
  ['m', 'Which is compile-time (ad-hoc) polymorphism in Java?', ['Overloading', 'Overriding', 'Dynamic dispatch', 'Interfaces'], 0, 'Overloads are resolved by javac from argument static types.'],
  ['m', 'Which kind of polymorphism do Java generics provide?', ['Subtype', 'Ad-hoc', 'Dynamic', 'Parametric'], 3, 'Generics are parametric polymorphism, resolved at compile time and erased.'],
  ['m', '`Shape s = new Circle(1); s.radius();` where only Circle declares radius(). Result?', ['Compile error: Shape has no radius()', 'Calls Circle.radius()', 'ClassCastException', 'Returns 0'], 0, 'Only members of the static type may be called; narrow with a pattern or cast first.'],
  ['m', 'With overloads `f(long)` and `f(Integer)`, what does `f(5)` call?', ['f(Integer)', 'Ambiguous, compile error', 'f(long)', 'Neither'], 2, 'Phase 1 (widening, no boxing) finds f(long) before boxing is ever tried.'],
  ['m', 'With overloads `f(Object)` and `f(int...)`, what does `f(5)` call?', ['f(int...)', 'Compile error', 'Neither', 'f(Object) via boxing to Integer'], 3, 'Phase 2 (boxing) succeeds before phase 3 (varargs) is considered.'],
  ['m', 'With overloads `f(Object)`, `f(String)` and `f(Integer)`, what does `f(null)` do?', ['Calls f(Object)', 'Calls f(String)', 'Compile error: ambiguous', 'NullPointerException'], 2, 'String and Integer are both applicable and neither is more specific, so the call is ambiguous.'],
  ['m', 'Why is Java called a single-dispatch language?', ['Only the receiver’s runtime class affects which method runs; argument runtime types do not', 'It has one main method', 'Each class has one method', 'Methods run on one thread'], 0, 'Arguments select overloads statically; only the object before the dot is dispatched on.'],
  ['m', 'Which bytecode instruction performs dynamic dispatch for a call through a class type?', ['invokestatic', 'invokespecial', 'invokevirtual', 'invokedynamic'], 2, 'invokevirtual looks up the method in the receiver’s class; invokeinterface does the same for interface types.'],
  ['m', 'What happens on `s.area()` when `s` is null?', ['Shape.area() runs', 'Returns 0.0', 'NullPointerException', 'Compile error'], 2, 'Dispatch needs the receiver’s class, so a null receiver throws NPE.'],
  ['m', 'How does HotSpot make a virtual call fast without searching the hierarchy each time?', ['It caches results in the object', 'It compiles every call as static', 'It uses reflection', 'Each class has a vtable; the call loads the method from a fixed slot'], 3, 'vtable slot k holds the implementation for that class; overriding replaces the slot.'],
  ['m', 'Why do interface calls use itables rather than vtable slots?', ['A class implements many interfaces in any order, so fixed slot numbers do not work', 'Interfaces have no methods', 'itables are faster', 'For security'], 0, 'Each class keeps per-interface tables; invokeinterface first finds the right one.'],
  ['m', 'A call site sees only `Circle` receivers in practice. What does C2 typically do?', ['Uses the vtable every time', 'Throws away the call', 'Inlines Circle.area() behind a cheap class check (monomorphic inline cache)', 'Interprets it forever'], 2, 'Monomorphic and bimorphic sites are inlined; megamorphic ones fall back to table calls.'],
  ['m', 'What is class hierarchy analysis (CHA)?', ['A javadoc tool', 'A garbage collector phase', 'A linting rule', 'The JIT noticing that only one loaded class implements a method and calling it directly, with deoptimisation if that changes'], 3, 'CHA lets the JIT devirtualise calls and records a dependency on the loaded hierarchy.'],
  ['m', 'Which override uses a covariant return type legally?', ['`Shape copy()` overridden by `Object copy()`', '`Shape copy()` overridden by `Circle copy()`', '`int size()` overridden by `long size()`', '`void run()` overridden by `int run()`'], 1, 'The return type may narrow to a subtype (reference types only), since Java 5.'],
  ['m', 'Why does javac generate a bridge method for a covariant override?', ['For debugging', 'The JVM matches methods by full descriptor including return type, so a synthetic method with the old return type forwards to the new one', 'To support serialization', 'Because of security checks'], 1, 'The bridge keeps the override visible to the JVM; Method.isBridge() reports it.'],
  ['m', '`Base.run()` calls `private void step()`. `Sub extends Base` declares its own `step()`. What does `new Sub().run()` call?', ['Sub.step()', 'Base.step()', 'Both', 'Compile error'], 1, 'Private methods are not inherited or overridden; Base.run() is bound to Base.step().'],
  ['m', 'Which trade-off favours sealed types plus pattern-matching switch over overriding?', ['New types are added often', 'The set of types is fixed but new operations are added often', 'Performance', 'Serialization'], 1, 'Overriding makes new types cheap; pattern matching over a closed set makes new operations cheap.'],
  ['m', 'Which tool shows bridge methods and the call instructions in a compiled class?', ['jar', '`javap -c -p`', 'jshell', 'jlink'], 1, 'javap disassembles class files; -p includes private and synthetic members.'],
  ['o', `public class Main {
    static String f(long x) { return "long"; }
    static String f(Integer x) { return "Integer"; }
    static String f(int... x) { return "varargs"; }

    public static void main(String[] args) {
        System.out.println(f(5));
    }
}`, ['long', 'Integer', 'varargs', 'compile error'], 0, 'Widening int to long is allowed in phase 1, so boxing and varargs are never considered.'],
  ['o', `public class Main {
    static String f(Object x) { return "Object"; }
    static String f(int... x) { return "varargs"; }

    public static void main(String[] args) {
        System.out.println(f(5));
    }
}`, ['varargs', 'Object', 'compile error', 'Integer'], 1, 'Boxing (phase 2) makes f(Object) applicable before varargs (phase 3).'],
  ['o', `public class Main {
    static String f(int x) { return "int"; }
    static String f(Character x) { return "Character"; }

    public static void main(String[] args) {
        System.out.println(f('a'));
    }
}`, ['Character', 'a', 'int', 'compile error'], 2, 'char widens to int in phase 1; boxing to Character is phase 2.'],
  ['o', `public class Main {
    static String f(Object x) { return "Object"; }
    static String f(String x) { return "String"; }

    public static void main(String[] args) {
        Object o = "hi";
        System.out.println(f(o) + " " + f("hi") + " " + f(null));
    }
}`, ['String String String', 'Object String Object', 'Object Object Object', 'Object String String'], 3, 'f(o) uses the static type Object; literals and null pick the more specific String.'],
  ['o', `class Animal { }
class Dog extends Animal { }

public class Main {
    static String m(Animal a) { return "animal"; }
    static String m(Dog d) { return "dog"; }

    public static void main(String[] args) {
        Animal a = new Dog();
        System.out.println(m(a) + " " + m(new Dog()));
    }
}`, ['animal dog', 'dog dog', 'animal animal', 'dog animal'], 0, 'Overloads ignore the runtime class: a is declared Animal.'],
  ['o', `class A {
    String n = "A";
    String n() { return n; }
}
class B extends A {
    String n = "B";
}

public class Main {
    public static void main(String[] args) {
        B b = new B();
        System.out.println(b.n + b.n());
    }
}`, ['BB', 'BA', 'AA', 'AB'], 1, 'b.n reads B’s field; n() is A’s method and reads A’s field, since fields do not dispatch.'],
  ['o', `class Base {
    void run() { System.out.println(step()); }
    private String step() { return "base"; }
}
class Sub extends Base {
    String step() { return "sub"; }
}

public class Main {
    public static void main(String[] args) {
        new Sub().run();
    }
}`, ['sub', 'compile error', 'base', 'null'], 2, 'The private Base.step() is not overridden, so run() always calls it.'],
  ['o', `class A {
    String show() { return "A" + name(); }
    String name() { return "a"; }
}
class B extends A {
    @Override String name() { return "b"; }
}

public class Main {
    public static void main(String[] args) {
        A x = new B();
        System.out.println(x.show());
    }
}`, ['Aa', 'Bb', 'Ba', 'Ab'], 3, 'show() is inherited from A, but its call to name() dispatches to B.'],
  ['o', `abstract class Shape { abstract String name(); public String toString() { return name(); } }
class Circle extends Shape { String name() { return "circle"; } }
class Square extends Shape { String name() { return "square"; } }

public class Main {
    public static void main(String[] args) {
        Shape[] all = { new Square(), new Circle(), new Square() };
        StringBuilder sb = new StringBuilder();
        for (Shape s : all) sb.append(s).append(' ');
        System.out.println(sb.toString().trim());
    }
}`, ['square circle square', 'shape shape shape', 'Square Circle Square', 'circle circle circle'], 0, 'append(Object) calls toString(), which dispatches to each object’s name().'],
  ['o', `abstract class Shape { }
class Circle extends Shape { }
class Square extends Shape { }

public class Main {
    public static void main(String[] args) {
        Shape s = new Square();
        try {
            Circle c = (Circle) s;
            System.out.println("cast ok");
        } catch (ClassCastException e) {
            System.out.println("CCE");
        }
    }
}`, ['cast ok', 'CCE', 'compile error', 'null'], 1, 'The cast compiles (Shape could be a Circle) but fails at run time: the object is a Square.'],
  ['o', `class Animal {
    Animal self() { return this; }
}
class Cat extends Animal {
    @Override Cat self() { return this; }
    String meow() { return "meow"; }
}

public class Main {
    public static void main(String[] args) {
        Cat c = new Cat();
        System.out.println(c.self().meow() + " " + c.self().getClass().getSimpleName());
    }
}`, ['compile error', 'meow Animal', 'meow Cat', 'null Cat'], 2, 'The covariant override returns Cat, so meow() is callable with no cast.'],
  ['o', `class P {
    static String s() { return "P"; }
    String i() { return "P"; }
}
class Q extends P {
    static String s() { return "Q"; }
    String i() { return "Q"; }
}

public class Main {
    public static void main(String[] args) {
        P p = new Q();
        Q q = new Q();
        System.out.println(p.s() + p.i() + q.s() + q.i());
    }
}`, ['QQQQ', 'PPQQ', 'PQPQ', 'PQQQ'], 3, 'Static calls follow the declared type (P, then Q); instance calls follow the object (Q both times).'],
  ['t', 'Explain compile-time vs runtime polymorphism in Java with the mechanism behind each.', 'Compile-time polymorphism is overloading: several methods share a name and javac picks one from the static types of the arguments, in phases (widening/subtyping, then boxing, then varargs) followed by the most-specific rule. The chosen signature is written into the bytecode.\nRuntime polymorphism is overriding: the call is compiled against the static type, and invokevirtual or invokeinterface selects the implementation from the receiver’s runtime class, using the class’s vtable or itable. The JIT then inlines call sites that see one or two classes.'],
  ['t', 'Why does `print(o)` with `Object o = "hi"` call `print(Object)` rather than `print(String)`?', 'Overload resolution happens at compile time using only static types. The compiler sees o declared as Object, finds print(Object) applicable and print(String) not applicable, and writes print(Ljava/lang/Object;)V into the bytecode. At run time nothing reconsiders the overload choice.\nJava is single-dispatch: only the receiver’s class affects which body runs. To branch on an argument’s runtime type, use instanceof or a pattern-matching switch, or the Visitor pattern, which simulates double dispatch with two virtual calls.'],
  ['t', 'What is a vtable, and how does overriding change it?', 'A vtable is a per-class array of method pointers that HotSpot builds when a class is linked. Each virtual method gets a slot index; a subclass starts with a copy of its parent’s vtable, overwrites the slots of the methods it overrides and appends slots for new methods.\nA virtual call then compiles to: load the receiver’s class pointer, load vtable[k], jump. Interfaces use itables because a class can implement many interfaces in any order. final, static and private methods are called directly and need no dispatch.'],
  ['t', 'Are virtual calls slow in Java?', 'Rarely. The interpreter uses vtable lookups, which are two loads and an indirect jump. Once a method is hot, C2 uses class hierarchy analysis to treat calls with one implementation as direct, and inline caches based on profiling: monomorphic and bimorphic call sites are inlined behind cheap type checks.\nOnly megamorphic sites (three or more receiver classes seen at one call site) keep a real table call and lose inlining. That matters only in very hot loops; it is not a reason to avoid interfaces or to mark methods final for speed. Measure with a profiler before optimising.'],
  ['t', 'What is a covariant return type, and what does the compiler generate for it?', 'Since Java 5 an overriding method may return a subtype of the overridden method’s return type, for example Animal self() overridden by Cat self(). Callers holding a Cat get a Cat with no cast, while callers holding an Animal still get an Animal.\nBecause the JVM identifies methods by name plus full descriptor including the return type, javac adds a synthetic bridge method Animal self() in Cat that calls Cat self(). javap -p or Method.isBridge() reveals it; generics use the same bridges after erasure.'],
  ['t', 'Which members are not polymorphic in Java, and what problems does that cause?', 'Fields, static methods and private methods. A subclass field with the same name hides the parent’s and the reference’s static type selects which is read; a static method with the same signature hides the parent’s; a private method is not inherited, so a same-named subclass method is unrelated.\nThis causes bugs such as a template method in the parent calling a private hook that subclasses think they override, or getters in the parent reading the parent’s hidden field. Keep fields private, never hide them, call statics through their class, and use @Override to prove overriding.'],
  ['t', 'How does the overload resolution order (widening, boxing, varargs) protect old code?', 'Boxing and varargs arrived in Java 5. If they had been mixed into the existing rules, adding a new overload or upgrading the compiler could have changed which method old code called. So the JLS tries the pre-Java-5 rules first (phase 1: subtyping and widening only), then allows boxing (phase 2), then varargs (phase 3).\nThat is why f(5) prefers f(long) over f(Integer), and f(Object) over f(int...). The most-specific rule then breaks ties inside a phase, and an unresolvable tie is a compile-time ambiguity.'],
  ['t', 'How would you replace a `switch` on a type code with polymorphism, and when is that the wrong choice?', 'Move each branch into a subclass (or enum constant, or record implementing an interface) that overrides the operation, and delete the type field. Callers simply call shape.area(); adding a new shape is one new class, and the compiler forces it to implement every abstract operation. That follows the open/closed principle.\nIt is the wrong choice when the set of types is stable but operations keep being added, because each new operation then touches every class. In that case a sealed interface plus exhaustive pattern-matching switch (Java 21) keeps operations in one place and still gets compiler checking.'],
  ['t', 'What is double dispatch and why does Java need a pattern for it?', 'Double dispatch selects a method by the runtime types of two objects, for example collide(Asteroid, Ship) vs collide(Asteroid, Asteroid). Java dispatches dynamically only on the receiver, and overloads on arguments are chosen statically, so a single call cannot do it.\nThe Visitor pattern performs two virtual calls: element.accept(visitor) dispatches on the element, which then calls visitor.visit(this) where this has the precise static type, selecting the overload. Since Java 21, a pattern-matching switch over a sealed hierarchy is often a simpler alternative.'],
  ['t', 'What can a reference of a supertype call, and how do you safely reach subtype methods?', 'A reference can call only the members declared in (or inherited by) its static type, even when it points to a subclass object. Reaching subclass-specific methods requires narrowing: a cast, which is checked at run time and throws ClassCastException when wrong, or better an instanceof pattern (Java 16) or pattern switch (Java 21) that tests and binds in one step.\nNeeding many downcasts is a design smell: it often means the operation belongs on the supertype as an overridable method.'],
  ['c', 'Shapes without a switch', 'Write `abstract class Shape` with `abstract double area()` and a concrete `String describe()` returning `name() + " " + Math.round(area())`, where `abstract String name()`. Add `Circle(double r)` (name “circle”) and `Rect(double w, double h)` (name “rect”). Add `static double total(java.util.List<Shape> shapes)` in `Shape` that sums the areas.', `abstract class Shape {
    String type;
    double a, b;
    double area() {
        if (type.equals("circle")) return a * a;
        return a * b;
    }
    String name() { return type; }
    String describe() { return name(); }
    static double total(java.util.List<Shape> shapes) { return 0; }
}
class Circle extends Shape { Circle(double r) { type = "circle"; a = r; } }
class Rect extends Shape { Rect(double w, double h) { type = "rect"; a = w; b = h; } }`, `Shape c = new Circle(1);
Shape r = new Rect(2, 3);
check(Math.abs(c.area() - Math.PI) < 1e-9, "circle area");
checkEq(6.0, r.area(), "rect area");
checkEq("circle 3", c.describe(), "describe circle");
checkEq("rect 6", r.describe(), "describe rect");
check(Math.abs(Shape.total(List.of(c, r)) - (Math.PI + 6)) < 1e-9, "total");`, `abstract class Shape {
    abstract double area();
    abstract String name();
    String describe() { return name() + " " + Math.round(area()); }
    static double total(java.util.List<Shape> shapes) {
        double sum = 0;
        for (Shape s : shapes) sum += s.area();
        return sum;
    }
}
class Circle extends Shape {
    private final double r;
    Circle(double r) { this.r = r; }
    @Override double area() { return Math.PI * r * r; }
    @Override String name() { return "circle"; }
}
class Rect extends Shape {
    private final double w, h;
    Rect(double w, double h) { this.w = w; this.h = h; }
    @Override double area() { return w * h; }
    @Override String name() { return "rect"; }
}`],
  ['c', 'Discount strategies', 'Write `interface Discount { double apply(double price); }` and three implementations: `NoDiscount`, `Percent(int pct)` (takes pct percent off) and `Flat(double amount)` (subtracts amount, never below 0). Add `static double best(double price, java.util.List<Discount> ds)` in a class `Checkout` returning the lowest price any discount gives (the price itself if the list is empty).', `interface Discount { double apply(double price); }
class NoDiscount implements Discount { public double apply(double p) { return p; } }
class Percent implements Discount { Percent(int pct) { } public double apply(double p) { return p; } }
class Flat implements Discount { Flat(double a) { } public double apply(double p) { return p; } }
class Checkout { static double best(double price, java.util.List<Discount> ds) { return price; } }`, `checkEq(100.0, new NoDiscount().apply(100), "none");
checkEq(80.0, new Percent(20).apply(100), "percent");
checkEq(70.0, new Flat(30).apply(100), "flat");
checkEq(0.0, new Flat(500).apply(100), "flat floor");
checkEq(70.0, Checkout.best(100, List.of(new Percent(20), new Flat(30), new NoDiscount())), "best");
checkEq(50.0, Checkout.best(50, List.of()), "empty");`, `interface Discount { double apply(double price); }
class NoDiscount implements Discount {
    public double apply(double price) { return price; }
}
class Percent implements Discount {
    private final int pct;
    Percent(int pct) { this.pct = pct; }
    public double apply(double price) { return price * (100 - pct) / 100.0; }
}
class Flat implements Discount {
    private final double amount;
    Flat(double amount) { this.amount = amount; }
    public double apply(double price) { return Math.max(0, price - amount); }
}
class Checkout {
    static double best(double price, java.util.List<Discount> ds) {
        double best = price;
        for (Discount d : ds) best = Math.min(best, d.apply(price));
        return best;
    }
}`],
  ['c', 'Dispatch on the runtime type', 'Class `Describer` has `static String describe(Object o)`. It must look at the runtime type: a `String` gives `"string:" + o`, an `Integer` gives `"int:" + o`, a `java.util.List` gives `"list:" + size`, `null` gives `"null"`, anything else `"other"`. Overloads do not help, because callers pass `Object` variables.', `class Describer {
    static String describe(Object o) { return "other"; }
    static String describe(String s) { return "string:" + s; }
    static String describe(Integer i) { return "int:" + i; }
}`, `Object a = "hi", b = 42, c = List.of(1, 2, 3), d = 3.5, e = null;
checkEq("string:hi", Describer.describe(a), "string");
checkEq("int:42", Describer.describe(b), "int");
checkEq("list:3", Describer.describe(c), "list");
checkEq("other", Describer.describe(d), "other");
checkEq("null", Describer.describe(e), "null");`, `class Describer {
    static String describe(Object o) {
        if (o == null) return "null";
        if (o instanceof String s) return "string:" + s;
        if (o instanceof Integer i) return "int:" + i;
        if (o instanceof java.util.List<?> l) return "list:" + l.size();
        return "other";
    }
}`],
],
'abstraction-abstract-classes': [
  ['m', 'What is abstraction in object-oriented design?', ['Exposing only what callers need and hiding the rest', 'Making every field private', 'Using the abstract keyword', 'Avoiding inheritance'], 0, 'Abstraction is about the outside view; the abstract keyword is only one tool for it.'],
  ['m', 'What does `new Shape()` do if `Shape` is abstract?', ['Creates a Shape with null fields', 'Runtime InstantiationException', 'Compile error: Shape is abstract; cannot be instantiated', 'Creates an anonymous subclass'], 2, 'Abstract classes cannot be instantiated directly; only concrete subclasses can.'],
  ['m', 'Which class must be declared abstract?', ['A class that declares or inherits an abstract method without implementing it', 'Any class with a constructor', 'Any superclass', 'A class with static methods'], 0, 'An unimplemented abstract method makes the class incomplete, so it must be abstract.'],
  ['m', 'Is an abstract class with no abstract methods legal?', ['No', 'Only if it is final', 'Yes; it simply cannot be instantiated', 'Only in Java 8+'], 2, 'abstract alone forbids instantiation, even if every method has a body.'],
  ['m', 'Which modifier combination is legal on a method?', ['abstract static', 'abstract private', 'abstract final', 'protected abstract'], 3, 'An abstract method must be overridable, so static, private and final are excluded.'],
  ['m', 'When does an abstract class’s constructor run?', ['Never', 'At class loading', 'Only via reflection', 'When a subclass is instantiated, through super(…)'], 3, 'Every subclass constructor chain passes through it.'],
  ['m', 'What visibility is best for an abstract class’s constructor?', ['protected', 'private', 'public is required', 'It cannot have one'], 0, 'Only subclasses can call it anyway; protected documents that.'],
  ['m', 'What is the template method pattern?', ['A generic method', 'A static factory', 'A base-class method defining an algorithm’s skeleton that calls steps subclasses supply', 'A copy constructor'], 2, 'The GoF pattern: the skeleton is fixed, the steps vary by subclass.'],
  ['m', 'Why mark the template method `final`?', ['To make it faster', 'Because it is static', 'So it can be inlined by javac', 'So subclasses cannot override the skeleton and skip or reorder steps'], 3, 'Subclasses should vary steps, not the algorithm’s structure.'],
  ['m', 'What is a hook in a template method?', ['An overridable step with a default body that subclasses may change', 'An abstract step', 'A static callback', 'A shutdown hook'], 0, 'Abstract steps say must; hooks say may.'],
  ['m', 'What is the Hollywood principle?', ['Subclasses call the base class', 'Always use singletons', '“Don’t call us, we’ll call you”: the base class or framework calls your code', 'Prefer static methods'], 2, 'Control stays in the skeleton; subclasses provide callbacks.'],
  ['m', 'Which two methods must you implement to get a read-only List from `AbstractList`?', ['add and remove', 'iterator() and size()', 'equals and hashCode', 'get(int) and size()'], 3, 'Everything else, including iteration and contains, is built on get and size.'],
  ['m', 'What does `add` do on a list that extends `AbstractList` without overriding `add(int, E)`?', ['Throws UnsupportedOperationException', 'Adds the element', 'Does nothing', 'Compile error'], 0, 'The default add(int, E) throws; override it (plus set/remove) to make the list modifiable.'],
  ['m', 'What is the only abstract method of `java.io.InputStream`?', ['close()', 'available()', 'read()', 'read(byte[])'], 2, 'Bulk reads are built on the single-byte read(); subclasses usually override them for speed.'],
  ['m', 'What do `HttpServlet.doGet` and `doPost` default to?', ['Empty 200 OK', 'Redirect to index', 'Abstract, must be implemented', 'An error such as 405 Method Not Allowed'], 3, 'They are hooks: service() dispatches to them and the defaults report the method as unsupported.'],
  ['m', 'Can a lambda implement an abstract class with exactly one abstract method?', ['Yes', 'No, lambdas target only functional interfaces', 'Only if the class is public', 'Only since Java 21'], 1, 'Use an anonymous subclass for abstract classes, or turn the type into an interface.'],
  ['m', 'What does `new Report("Q") { protected List<String> rows() { return List.of(); } }` create?', ['A Report instance', 'An instance of an anonymous subclass of Report', 'A compile error', 'A lambda'], 1, 'The braces declare an anonymous subclass (e.g. Main$1) and instantiate it once.'],
  ['m', 'Can an abstract class implement an interface without implementing its methods?', ['No', 'Yes, the first concrete subclass must implement them', 'Only default methods', 'Only if marked final'], 1, 'The obligation is inherited by concrete subclasses.'],
  ['m', 'Which is a disadvantage of the template method compared with strategy?', ['It cannot share state', 'Steps are bound at compile time through inheritance and cannot be combined freely', 'It needs reflection', 'It is slower to run'], 1, 'One superclass per class; strategies can be mixed at run time.'],
  ['m', 'Is `Report[] all = new Report[3];` legal when Report is abstract?', ['No', 'Yes; it creates an array of three null references', 'Only with an initializer', 'Only for interfaces'], 1, 'Arrays of abstract types are fine; their elements must later be concrete objects.'],
  ['o', `abstract class Animal {
    abstract String sound();
    final String speak() { return name() + " says " + sound(); }
    String name() { return "animal"; }
}
class Cow extends Animal {
    String sound() { return "moo"; }
    String name() { return "cow"; }
}

public class Main {
    public static void main(String[] args) {
        Animal a = new Cow();
        System.out.println(a.speak());
    }
}`, ['cow says moo', 'animal says moo', 'cow says null', 'compile error'], 0, 'The final skeleton calls both overridden methods on the Cow.'],
  ['o', `abstract class Base {
    Base() { System.out.print("Base "); }
    abstract void run();
}
class Impl extends Base {
    Impl() { System.out.print("Impl "); }
    void run() { System.out.println("run"); }
}

public class Main {
    public static void main(String[] args) {
        new Impl().run();
    }
}`, ['Impl Base run', 'Base Impl run', 'run', 'compile error'], 1, 'The abstract class’s constructor runs first through the implicit super().'],
  ['o', `abstract class Task {
    final String execute() { return before() + work() + after(); }
    String before() { return "["; }
    abstract String work();
    String after() { return "]"; }
}

public class Main {
    public static void main(String[] args) {
        Task t = new Task() {
            String work() { return "job"; }
            String after() { return "!"; }
        };
        System.out.println(t.execute());
    }
}`, ['[job]', 'job!', '[job!', '[!'], 2, 'The anonymous subclass supplies work() and overrides the after() hook.'],
  ['o', `import java.util.*;

class Squares extends AbstractList<Integer> {
    public Integer get(int i) { return i * i; }
    public int size() { return 4; }
}

public class Main {
    public static void main(String[] args) {
        List<Integer> s = new Squares();
        System.out.println(s + " " + s.contains(9) + " " + s.indexOf(4));
    }
}`, ['[0, 1, 4, 9] true 4', '[1, 4, 9, 16] true 2', '[1, 4, 9, 16] false -1', '[0, 1, 4, 9] true 2'], 3, 'Elements are 0,1,4,9; contains and indexOf come free from AbstractList; 4 sits at index 2.'],
  ['o', `import java.util.*;

class Fixed extends AbstractList<String> {
    public String get(int i) { return "x" + i; }
    public int size() { return 2; }
}

public class Main {
    public static void main(String[] args) {
        List<String> f = new Fixed();
        try {
            f.add("y");
            System.out.println(f.size());
        } catch (UnsupportedOperationException e) {
            System.out.println("UOE " + f.size());
        }
    }
}`, ['UOE 2', '3', 'UOE 3', '2'], 0, 'AbstractList.add delegates to add(int, E), which throws by default.'],
  ['o', `abstract class Counter {
    private int n;
    protected Counter(int start) { n = start; }
    final int next() { n = step(n); return n; }
    abstract int step(int n);
}
class ByTwo extends Counter {
    ByTwo() { super(10); }
    int step(int n) { return n + 2; }
}

public class Main {
    public static void main(String[] args) {
        Counter c = new ByTwo();
        c.next();
        System.out.println(c.next());
    }
}`, ['12', '14', '10', '2'], 1, 'Start 10, two steps of +2 give 14.'],
  ['o', `abstract class Greeter {
    abstract String name();
    public String toString() { return "Hello " + name(); }
}

public class Main {
    public static void main(String[] args) {
        Greeter g = new Greeter() { String name() { return "Ann"; } };
        System.out.println(g + " " + (g.getClass().getSuperclass() == Greeter.class));
    }
}`, ['Hello null true', 'Hello Ann false', 'Hello Ann true', 'compile error'], 2, 'The anonymous class extends Greeter, so its superclass is Greeter.'],
  ['o', `abstract class Shape {
    abstract double area();
    static Shape square(double s) {
        return new Shape() { double area() { return s * s; } };
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(Shape.square(3).area());
    }
}`, ['9', '6.0', 'compile error', '9.0'], 3, 'A static factory on the abstract class returns an anonymous subclass; area() is a double.'],
  ['o', `abstract class Pipeline {
    final String run(String in) {
        String s = clean(in);
        return validate(s) ? transform(s) : "invalid";
    }
    String clean(String s) { return s.strip(); }
    boolean validate(String s) { return !s.isEmpty(); }
    abstract String transform(String s);
}
class Upper extends Pipeline {
    String transform(String s) { return s.toUpperCase(); }
}

public class Main {
    public static void main(String[] args) {
        Pipeline p = new Upper();
        System.out.println(p.run("  hi ") + " " + p.run("   "));
    }
}`, ['HI invalid', '  HI  invalid', 'HI ', 'invalid invalid'], 0, 'clean strips both inputs; the blank one fails validate.'],
  ['o', `abstract class A {
    A() { System.out.print(describe() + " "); }
    abstract String describe();
}
class B extends A {
    private String label = "B";
    String describe() { return "label=" + label; }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new B().describe());
    }
}`, ['label=B label=B', 'label=null label=B', 'label=null label=null', 'compile error'], 1, 'A’s constructor calls the abstract step before B’s initialiser runs.'],
  ['o', `abstract class Base {
    static String id() { return "base"; }
}
abstract class Mid extends Base {
    abstract int value();
}
class Leaf extends Mid {
    int value() { return 7; }
}

public class Main {
    public static void main(String[] args) {
        Mid m = new Leaf();
        System.out.println(Base.id() + " " + m.value());
    }
}`, ['compile error', 'base 0', 'base 7', 'null 7'], 2, 'Abstract classes may have static methods, and abstract layers can sit between them and a concrete leaf.'],
  ['o', `import java.util.function.*;

final class Report {
    private final Supplier<String> body;
    private final UnaryOperator<String> frame;
    Report(Supplier<String> body, UnaryOperator<String> frame) { this.body = body; this.frame = frame; }
    String render() { return frame.apply(body.get()); }
}

public class Main {
    public static void main(String[] args) {
        Report r = new Report(() -> "data", s -> "<" + s + ">");
        System.out.println(r.render());
    }
}`, ['data', '<>data', 'compile error', '<data>'], 3, 'The strategy version: the steps are passed in as lambdas instead of overridden.'],
  ['t', 'What is an abstract class, and what can it contain?', 'An abstract class is a class declared with abstract that cannot be instantiated directly. It can contain everything a normal class can: instance and static fields, constructors, concrete methods, static methods including main, nested types and initialisers, plus abstract methods, which have a signature and no body.\nAny class that declares or inherits an unimplemented abstract method must be abstract; the first concrete subclass must implement them all. It is used to share state and partially implemented behaviour among closely related subclasses.'],
  ['t', 'Why can an abstract class have a constructor if it can never be instantiated?', 'Because it is instantiated indirectly every time a subclass is. Each subclass constructor calls super(…) first, so the abstract class’s constructor runs on every new subclass object and initialises the fields the abstract class declares.\nThat makes it the natural place to validate and store common state (a non-null id, a creation timestamp), and no subclass can bypass it. It is usually protected because only subclasses can call it.'],
  ['t', 'Explain the template method pattern with an example from the JDK or a framework.', 'Template method defines an algorithm’s skeleton in a base-class method and lets subclasses supply some steps. HttpServlet.service() is the classic example: it reads the HTTP method and calls doGet, doPost, doPut and so on, which subclasses override; the defaults answer with an error. AbstractList builds iteration, contains and equals on the get and size steps.\nThe skeleton should be final, required steps protected abstract, optional steps hooks with defaults, and the self-use documented, because subclasses depend on the order of calls.'],
  ['t', 'Abstract step vs hook: how do you decide which to use?', 'An abstract step is right when there is no sensible default and every subclass must decide, for example the rows of a report; the compiler then forces each concrete subclass to implement it. A hook has a default body, often empty, and fits behaviour that most subclasses accept as is, such as a footer or a before/after callback.\nToo many abstract steps make subclasses repetitive; too many hooks make the base class hard to reason about. Name hooks by when they run and document their defaults.'],
  ['t', 'Why are `abstract static`, `abstract private` and `abstract final` illegal?', 'abstract means a subclass must provide the implementation through overriding. A final method or class forbids overriding or subclassing, a private method is invisible to subclasses so it cannot be overridden, and static methods are not overridden at all, only hidden, so there is no dynamic dispatch to reach a subclass version.\nEach combination would declare a method that can never be implemented, so the compiler reports an illegal combination of modifiers.'],
  ['t', 'Template method vs strategy: compare them and say when you would use each.', 'Template method uses inheritance: the base class owns the skeleton and subclasses override steps, chosen at compile time by which class you instantiate. Strategy uses composition: a final class owns the skeleton and receives step objects, often lambdas, through its constructor or method arguments, chosen at run time.\nUse template method for frameworks with many related steps or shared base state (servlets, test base classes). Use strategy when one or two steps vary, when they should be combined independently, or when you want to avoid the fragile base class problem. Modern Java favours strategy because lambdas make it lightweight.'],
  ['t', 'How do the `Abstract…` collection classes help you implement collections?', 'AbstractCollection, AbstractList, AbstractSet, AbstractMap and AbstractQueue implement most of their interfaces on top of a few primitive methods. AbstractList needs get and size for a read-only list (plus set, add and remove for a modifiable one); AbstractMap needs entrySet; AbstractCollection needs iterator and size.\nYou get correct equals, hashCode, toString, contains and bulk operations for free and override only what you can do faster. The cost is the template method risk: you depend on how the skeleton calls your primitives, which these classes document.'],
  ['t', 'What are the risks of deep abstract class hierarchies?', 'Each level adds steps, hooks and state, and subclasses depend on the call order of every level above them. Understanding where a behaviour comes from requires reading the whole chain, a change in an upper level can break leaf classes (the fragile base class problem), and a class can only ever extend one chain, so combining features forces more levels or duplication.\nKeep hierarchies shallow (one abstract level is usually enough), prefer interfaces for types, and move varying behaviour into strategy objects that can be composed.'],
  ['t', 'Can you instantiate an abstract class with an anonymous class or a lambda?', 'An anonymous class, yes: new Report("x") { protected List<String> rows() { … } } declares a nameless subclass, passes the arguments to the abstract class’s constructor and creates one instance. It must implement every abstract method.\nA lambda, no: lambdas can only implement functional interfaces, never classes, even abstract classes with a single abstract method. That is one reason callback-style APIs are designed as interfaces.'],
  ['t', 'Name some legal but surprising things about abstract classes.', 'An abstract class can have no abstract methods, a constructor, a main method that runs, final and static methods, and fields of any kind. It can extend a concrete class and re-declare an inherited concrete method as abstract, forcing subclasses to implement it again. It can implement an interface and leave its methods to concrete subclasses.\nYou can declare arrays and variables of an abstract type, and call static methods on it. What you cannot do is instantiate it directly or reflectively; Class.newInstance or Constructor.newInstance throws InstantiationException.'],
  ['c', 'Report template', 'Write `abstract class Report` with a protected constructor taking a title (reject null with `NullPointerException`), a `public final String render()` that returns `"# " + title + "\\n"` followed by each row from `protected abstract java.util.List<String> rows()` formatted by the hook `protected String format(String row)` (default `"- " + row`) plus `"\\n"`. Write `class TodoReport extends Report` (title “Todo”, rows given to its constructor) that formats rows as `"[ ] " + row`.', `abstract class Report {
    String title;
    Report(String title) { this.title = title; }
    String render() { return title; }
    abstract java.util.List<String> rows();
}
class TodoReport extends Report {
    java.util.List<String> items;
    TodoReport(java.util.List<String> items) { super("Todo"); this.items = items; }
    java.util.List<String> rows() { return items; }
}`, `Report r = new TodoReport(List.of("milk", "eggs"));
checkEq("# Todo\\n[ ] milk\\n[ ] eggs\\n", r.render(), "todo render");
Report plain = new Report("Plain") { protected List<String> rows() { return List.of("a"); } };
checkEq("# Plain\\n- a\\n", plain.render(), "default hook");
boolean npe = false;
try { new Report(null) { protected List<String> rows() { return List.of(); } }; } catch (NullPointerException e) { npe = true; }
check(npe, "null title rejected");`, `abstract class Report {
    private final String title;
    protected Report(String title) { this.title = java.util.Objects.requireNonNull(title, "title"); }
    public final String render() {
        StringBuilder sb = new StringBuilder("# ").append(title).append('\\n');
        for (String row : rows()) sb.append(format(row)).append('\\n');
        return sb.toString();
    }
    protected abstract java.util.List<String> rows();
    protected String format(String row) { return "- " + row; }
}
class TodoReport extends Report {
    private final java.util.List<String> items;
    TodoReport(java.util.List<String> items) {
        super("Todo");
        this.items = java.util.List.copyOf(items);
    }
    @Override protected java.util.List<String> rows() { return items; }
    @Override protected String format(String row) { return "[ ] " + row; }
}`],
  ['c', 'A list from two methods', 'Write `class Repeat extends java.util.AbstractList<String>` whose constructor takes `(String word, int times)` and which behaves as a read-only list containing `word` repeated `times` times. Throw `IndexOutOfBoundsException` for bad indexes. Negative `times` must throw `IllegalArgumentException`.', `class Repeat extends java.util.AbstractList<String> {
    Repeat(String word, int times) { }
    public String get(int i) { return null; }
    public int size() { return 0; }
}`, `List<String> r = new Repeat("ha", 3);
checkEq(3, r.size(), "size");
checkEq("[ha, ha, ha]", r.toString(), "toString from AbstractList");
check(r.contains("ha"), "contains");
checkEq(List.of("ha", "ha", "ha"), r, "equals a real list");
boolean oob = false, uoe = false, neg = false;
try { r.get(3); } catch (IndexOutOfBoundsException e) { oob = true; }
try { r.add("x"); } catch (UnsupportedOperationException e) { uoe = true; }
try { new Repeat("x", -1); } catch (IllegalArgumentException e) { neg = true; }
check(oob && uoe && neg, "errors");`, `class Repeat extends java.util.AbstractList<String> {
    private final String word;
    private final int times;
    Repeat(String word, int times) {
        if (times < 0) throw new IllegalArgumentException("times < 0");
        this.word = word;
        this.times = times;
    }
    @Override public String get(int i) {
        if (i < 0 || i >= times) throw new IndexOutOfBoundsException("index " + i);
        return word;
    }
    @Override public int size() { return times; }
}`],
  ['c', 'Template to strategy', 'Rewrite the inheritance-based `Greeting` as a final class that takes its step as a strategy: `Greeting(java.util.function.UnaryOperator<String> style)` and `String greet(String name)` returning `"Hello, " + style.apply(name) + "!"`. Add static factories `Greeting.plain()` (name unchanged) and `Greeting.shout()` (upper-case).', `final class Greeting {
    Greeting(java.util.function.UnaryOperator<String> style) { }
    String greet(String name) { return "Hello, " + name + "!"; }
    static Greeting plain() { return new Greeting(s -> s); }
    static Greeting shout() { return new Greeting(s -> s); }
}`, `checkEq("Hello, Ann!", Greeting.plain().greet("Ann"), "plain");
checkEq("Hello, ANN!", Greeting.shout().greet("Ann"), "shout");
checkEq("Hello, nnA!", new Greeting(s -> new StringBuilder(s).reverse().toString()).greet("Ann"), "custom lambda");`, `final class Greeting {
    private final java.util.function.UnaryOperator<String> style;
    Greeting(java.util.function.UnaryOperator<String> style) { this.style = java.util.Objects.requireNonNull(style); }
    String greet(String name) { return "Hello, " + style.apply(name) + "!"; }
    static Greeting plain() { return new Greeting(s -> s); }
    static Greeting shout() { return new Greeting(String::toUpperCase); }
}`],
],
'interfaces-deep': [
  ['m', 'What could a Java 7 interface contain?', ['Abstract methods and constants (plus nested types)', 'Default methods', 'Private methods', 'Instance fields'], 0, 'Defaults and statics arrived in Java 8, private methods in Java 9.'],
  ['m', 'Why were default methods introduced in Java 8?', ['To replace abstract classes', 'For performance', 'To allow multiple inheritance of state', 'To add methods like stream() and forEach() to existing interfaces without breaking implementers'], 3, 'Interface evolution: thousands of Collection implementations would otherwise stop compiling.'],
  ['m', 'What are the implicit modifiers of a method without a body in an interface?', ['public abstract', 'package-private abstract', 'protected abstract', 'public static'], 0, 'Interface abstract methods are always public and abstract.'],
  ['m', 'Why must `class Book implements Pricing` declare `public double net()`?', ['Style only', 'Because records require it', 'Pricing.net() is implicitly public and an implementation cannot have weaker access', 'Because net is static'], 2, 'Omitting public narrows access: “attempting to assign weaker access privileges; was public”.'],
  ['m', 'Can an interface declare `double rate;` without an initialiser?', ['Yes, it defaults to 0', 'Only in Java 9+', 'Only if private', 'No: interface fields are final constants and must be initialised'], 3, 'Every interface field is public static final, so it needs a value.'],
  ['m', 'Can an interface have a constructor?', ['No', 'Yes', 'Only a private one', 'Only since Java 9'], 0, 'Interfaces have no instance state to initialise, so no constructors.'],
  ['m', 'Which call to a static interface method `Pricing.of` compiles?', ['`Book.of(1)` where Book implements Pricing', '`new Book().of(1)`', '`Pricing.of(1)`', '`super.of(1)`'], 2, 'Static interface methods belong to the interface name only and are not inherited.'],
  ['m', 'What does Java 9 add to interfaces?', ['default methods', 'sealed', 'instance fields', 'private and private static methods'], 3, 'JEP 213 lets defaults share helper code without making it public.'],
  ['m', 'Which default method declaration fails to compile?', ['`default String toString() { return "x"; }`', '`default int size2() { return 2; }`', '`default boolean isEmpty2() { return true; }`', '`default void log() { }`'], 0, 'A default may not override a public method of java.lang.Object.'],
  ['m', 'A class inherits `default String name()` from an interface and also extends a class with a `public String name()`. Which runs?', ['The interface default', 'Compile error', 'The superclass method (class wins)', 'Both'], 2, 'Rule 1 of resolution: a method from the class hierarchy always beats an interface default.'],
  ['m', 'What is the constant interface anti-pattern?', ['Using enums', 'Declaring constants in a final class', 'Using import static', 'Implementing an interface only to use its constants unqualified'], 3, 'Effective Java item 22: constants leak into the class’s API forever.'],
  ['m', 'Which interface is functional?', ['`interface B { void x(); default void y() {} }`', '`interface A { void x(); void y(); }`', '`interface C { }`', '`interface D { default void x() {} }`'], 0, 'Exactly one abstract method; defaults do not count.'],
  ['m', 'Why is `Comparator` a functional interface even though it declares `compare` and `equals`?', ['equals is a default', 'Comparator is not functional', 'equals redeclares a public Object method, which does not count', 'Because of @FunctionalInterface'], 2, 'Every object already implements equals, so it adds nothing to implement.'],
  ['m', 'What does `@FunctionalInterface` do?', ['Makes the interface faster', 'Is required for lambdas', 'Adds a default method', 'Makes the compiler reject the interface if it does not have exactly one abstract method'], 3, 'Optional, but it guards against accidentally adding a second abstract method.'],
  ['m', 'Which is a marker interface?', ['Runnable', 'RandomAccess', 'Comparator', 'Iterable'], 1, 'RandomAccess has no methods; it tags lists with fast indexed access.'],
  ['m', 'What happens when you call `clone()` on an object whose class does not implement `Cloneable`?', ['Shallow copy anyway', 'CloneNotSupportedException', 'Deep copy', 'Returns null'], 1, 'Cloneable is a marker that changes Object.clone’s behaviour.'],
  ['m', 'How many interfaces can an interface extend?', ['Zero', 'One', 'Any number', 'Two'], 2, 'interface C extends A, B is legal: multiple inheritance of type.'],
  ['m', 'What are the implicit modifiers of a class nested inside an interface?', ['private', 'public static', 'protected', 'package-private, inner'], 1, 'Nested types in interfaces are public and static, like Map.Entry.'],
  ['m', 'Can a default method read an instance field of the implementing class?', ['Yes, via this', 'No, the interface knows nothing about implementer fields; it can only call interface methods', 'Only private fields', 'Only in records'], 1, 'Defaults are built from the interface’s own methods; state needs an abstract class.'],
  ['m', 'When is a marker interface preferable to a marker annotation?', ['Never', 'When methods should be able to require the tag in their parameter types at compile time', 'For fields', 'For packages'], 1, 'Effective Java item 41: marker interfaces define a type the compiler can check.'],
  ['o', `interface Greeter {
    String name();
    default String greet() { return "Hi " + name(); }
}
class En implements Greeter {
    public String name() { return "Ann"; }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new En().greet());
    }
}`, ['Hi Ann', 'Hi null', 'compile error', 'Ann'], 0, 'The inherited default calls the implemented abstract method.'],
  ['o', `interface Greeter {
    String name();
    default String greet() { return "Hi " + name(); }
}
class Fr implements Greeter {
    public String name() { return "Zoe"; }
    public String greet() { return "Salut " + name(); }
}

public class Main {
    public static void main(String[] args) {
        Greeter g = new Fr();
        System.out.println(g.greet());
    }
}`, ['Hi Zoe', 'Salut Zoe', 'compile error', 'Hi Salut Zoe'], 1, 'An implementing class may override a default; dispatch picks Fr’s version.'],
  ['o', `interface Limits {
    int MAX = 3;
}

public class Main implements Limits {
    public static void main(String[] args) {
        System.out.println(MAX + Limits.MAX + Main.MAX);
    }
}`, ['3', '333', '9', 'compile error'], 2, 'The constant is inherited (the anti-pattern at work): 3 + 3 + 3.'],
  ['o', `interface Maker {
    static String make() { return "maker"; }
}
class Impl implements Maker {
    static String make() { return "impl"; }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(Maker.make() + " " + Impl.make());
    }
}`, ['maker maker', 'compile error', 'impl impl', 'maker impl'], 3, 'Interface statics are not inherited, so Impl can declare its own make() with no conflict.'],
  ['o', `interface Calc {
    int base();
    default int twice() { return add(base(), base()); }
    default int thrice() { return add(twice(), base()); }
    private int add(int a, int b) { return a + b; }
}

public class Main {
    public static void main(String[] args) {
        Calc c = () -> 5;
        System.out.println(c.twice() + " " + c.thrice());
    }
}`, ['10 15', '5 5', '10 10', 'compile error'], 0, 'The private helper is shared by both defaults; Calc is functional, so a lambda implements base().'],
  ['o', `import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<String> a = new ArrayList<>(List.of("x"));
        List<String> b = new LinkedList<>(List.of("x"));
        System.out.println((a instanceof RandomAccess) + " " + (b instanceof RandomAccess) + " " + a.equals(b));
    }
}`, ['true true true', 'true false true', 'true false false', 'false false true'], 1, 'Only ArrayList carries the marker; List.equals compares elements, not classes.'],
  ['o', `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Map<String, Integer> m = new HashMap<>();
        m.put("a", 1);
        System.out.println(m.getOrDefault("a", 0) + m.getOrDefault("b", 10));
    }
}`, ['1', '10', '11', 'NullPointerException'], 2, 'getOrDefault is a Java 8 default method on Map: 1 + 10.'],
  ['o', `import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<Integer> xs = new ArrayList<>(List.of(5, 1, 4, 2));
        xs.removeIf(x -> x % 2 == 0);
        xs.sort(Comparator.reverseOrder());
        System.out.println(xs);
    }
}`, ['[1, 5]', '[4, 2]', '[5, 4, 2, 1]', '[5, 1]'], 3, 'removeIf and sort are Java 8 defaults on Collection and List.'],
  ['o', `@FunctionalInterface
interface Op {
    int apply(int x);
    default Op then(Op next) { return x -> next.apply(apply(x)); }
    static Op add(int n) { return x -> x + n; }
}

public class Main {
    public static void main(String[] args) {
        Op f = Op.add(2).then(x -> x * 10);
        System.out.println(f.apply(1));
    }
}`, ['30', '12', '21', '3'], 0, 'First add 2 (1 → 3), then multiply by 10.'],
  ['o', `interface Named {
    String name();
}
record City(String name, int pop) implements Named { }

public class Main {
    public static void main(String[] args) {
        Named n = new City("Pune", 7);
        System.out.println(n.name() + " " + (n instanceof City c ? c.pop() : -1));
    }
}`, ['Pune -1', 'Pune 7', 'compile error', 'null 7'], 1, 'The record’s accessor name() implements the interface method.'],
  ['o', `interface A { default String who() { return "A"; } }
interface B extends A { default String who() { return "B+" + A.super.who(); } }
class C implements B { }

public class Main {
    public static void main(String[] args) {
        System.out.println(new C().who());
    }
}`, ['A', 'B', 'B+A', 'compile error'], 2, 'B overrides A’s default and calls it with A.super.who(); C inherits B’s.'],
  ['o', `interface Shape {
    double area();
    default String size() { return area() > 10 ? "big" : "small"; }
}

public class Main {
    public static void main(String[] args) {
        Shape s1 = () -> 4;
        Shape s2 = () -> 25;
        System.out.println(s1.size() + " " + s2.size());
    }
}`, ['big small', 'small small', 'compile error', 'small big'], 3, 'Each lambda supplies area(); the default decides from it.'],
  ['t', 'What can a Java interface contain today, and what are the implicit modifiers?', 'Constants (implicitly public static final), abstract methods (public abstract), default methods with bodies (public, Java 8), static methods (public static, Java 8, not inherited), private and private static methods (Java 9) and nested types (public static). Since Java 17 the interface itself may be sealed with permits.\nIt cannot have instance fields, constructors or instance initialisers, so it never holds per-object state. That is why implementing several interfaces is safe while extending several classes is not.'],
  ['t', 'Why were default methods added, and what are their limitations?', 'Java 8 needed to add stream, forEach, removeIf, sort and many Map methods to interfaces implemented by countless classes outside the JDK. Adding abstract methods would have broken all of them; a default provides an inherited implementation, so old classes keep compiling and can override it later.\nLimits: a default can only use the interface’s own methods, not implementer fields; it cannot override equals, hashCode or toString; it cannot be final or synchronized; and a class method with the same signature always wins over it, which can silently change behaviour when a default is added to a published interface.'],
  ['t', 'Why are static interface methods not inherited by implementing classes?', 'A class can implement many interfaces. If static methods were inherited, two interfaces declaring static of() would give the class two conflicting inherited statics with no sensible way to choose, and adding a static to an interface could break unrelated implementers.\nSo the language ties interface statics to the interface name: Comparator.comparing, List.of, Map.entry. Implementing classes may declare their own static method with the same signature without any conflict, and instance-qualified calls to interface statics do not compile.'],
  ['t', 'What problem do private interface methods solve?', 'In Java 8, two default methods that needed the same helper logic either duplicated it or exposed the helper as another public default, which became part of the API and could be overridden. Java 9 (JEP 213) allows private and private static methods with bodies in interfaces.\nThey work like private methods in classes: they may call the interface’s abstract and default methods, are invisible to implementers, are not inherited, and keep the public surface small.'],
  ['t', 'What is a functional interface? What counts toward its single abstract method?', 'A functional interface has exactly one abstract method, so a lambda or method reference can implement it. Default, static and private methods do not count, and neither do abstract redeclarations of public Object methods such as equals(Object), because every implementation already has them. Comparator is the classic example: compare plus equals, still functional.\n@FunctionalInterface is optional, but it makes the compiler verify the shape and protects lambdas against someone later adding a second abstract method.'],
  ['t', 'What is a marker interface? Compare it with a marker annotation.', 'A marker interface declares no methods; implementing it tags the class for code that checks instanceof. Serializable allows serialisation, Cloneable switches Object.clone from throwing to copying, and RandomAccess tells algorithms that get(i) is fast.\nA marker interface defines a type, so a method parameter can require it and the compiler enforces it. An annotation can tag methods, fields and packages too, carries attributes, and is read reflectively by frameworks. Effective Java item 41: use an interface when the tag should be a type, an annotation otherwise.'],
  ['t', 'What is the constant interface anti-pattern and what should you do instead?', 'Declaring an interface that only holds constants and having classes implement it to use the names unqualified. It leaks implementation detail into the class’s public type, all subclasses inherit the constants, and removing the interface later breaks binary compatibility. Effective Java item 22: interfaces should define types only.\nInstead put the constants in the class that owns the concept, in an enum when they form a set, or in a final utility class with a private constructor, and use import static for short names.'],
  ['t', 'How do default methods change the old advice “program to an interface”?', 'The advice still holds: declare variables, parameters and return types with interfaces so implementations can be swapped and faked. Defaults make interfaces richer: a small set of abstract methods plus convenience defaults, as Comparator does with reversed and thenComparing, so implementers write less code.\nBut defaults do not make interfaces abstract classes: they still hold no state and cannot enforce construction rules. When implementations need shared fields or a fixed algorithm with protected steps, an abstract class (often implementing the interface, like AbstractList) is still the right tool.'],
  ['t', 'Can adding a default method to a published interface break existing code?', 'It is source and binary compatible in the simple case, which is why defaults exist. But there are traps: if an implementing class already has a method with the same signature and a different meaning, that class method silently wins; if a class implements two interfaces that now both have the same default, it stops compiling until it resolves the conflict; and wrapper classes may need to override the new default to keep their guarantees.\nThe JDK hit the last case with Collection.removeIf and synchronized wrappers. Treat adding a default to a widely implemented interface as an API change that needs review.'],
  ['t', 'How has interface design changed from Java 7 to Java 17?', 'Java 7: pure contracts with abstract methods and constants, so utility logic lived in companion classes like Collections. Java 8: default methods for evolution and convenience, static methods for factories (Comparator.comparing), functional interfaces for lambdas. Java 9: private methods for shared helper code. Java 11 continued moving factories onto interfaces (Path.of). Java 17: sealed interfaces, which turn an interface into a closed set of implementations suited to exhaustive pattern matching.\nThe direction is richer interfaces with small abstract cores and fewer helper classes.'],
  ['c', 'Interface with defaults and a factory', 'Write `interface Temperature` with one abstract method `double celsius()`, default methods `double fahrenheit()` (c * 9 / 5 + 32) and `boolean freezing()` (celsius <= 0), and a static factory `static Temperature of(double c)` returning a lambda. Add a private helper if you like.', `interface Temperature {
    double celsius();
    double fahrenheit();
    static Temperature of(double c) { return null; }
}`, `Temperature t = Temperature.of(100);
checkEq(100.0, t.celsius(), "celsius");
checkEq(212.0, t.fahrenheit(), "fahrenheit");
check(!t.freezing(), "not freezing");
check(Temperature.of(-5).freezing(), "freezing");
Temperature custom = () -> 0;
checkEq(32.0, custom.fahrenheit(), "lambda gets the default");`, `interface Temperature {
    double celsius();
    default double fahrenheit() { return celsius() * 9 / 5 + 32; }
    default boolean freezing() { return celsius() <= 0; }
    static Temperature of(double c) { return () -> c; }
}`],
  ['c', 'Composable predicate', 'Write `@FunctionalInterface interface Rule<T>` with `boolean ok(T t)`, default `Rule<T> and(Rule<T> o)`, default `Rule<T> or(Rule<T> o)`, default `Rule<T> negate()`, and `static <T> Rule<T> always()` (true for everything).', `interface Rule<T> {
    boolean ok(T t);
    default Rule<T> and(Rule<T> o) { return this; }
    default Rule<T> or(Rule<T> o) { return this; }
    default Rule<T> negate() { return this; }
    static <T> Rule<T> always() { return t -> false; }
}`, `Rule<Integer> pos = x -> x > 0;
Rule<Integer> even = x -> x % 2 == 0;
check(pos.and(even).ok(4), "4 pos and even");
check(!pos.and(even).ok(3), "3 not even");
check(pos.or(even).ok(-2), "-2 even");
check(!pos.or(even).ok(-3), "-3 neither");
check(pos.negate().ok(-1), "negate");
check(Rule.<String>always().ok("x"), "always");`, `@FunctionalInterface
interface Rule<T> {
    boolean ok(T t);
    default Rule<T> and(Rule<T> o) { return t -> ok(t) && o.ok(t); }
    default Rule<T> or(Rule<T> o) { return t -> ok(t) || o.ok(t); }
    default Rule<T> negate() { return t -> !ok(t); }
    static <T> Rule<T> always() { return t -> true; }
}`],
  ['c', 'Replace a constant interface', 'The constant interface `Limits` is implemented by `Uploader` just to use `MAX_MB`. Rewrite: make `Limits` a `final class` with a private constructor and `static final int MAX_MB = 25`, and make `Uploader` stop implementing anything. `Uploader.accepts(int mb)` returns true for 1..MAX_MB. Tests check `Limits` is no longer an interface and `Uploader` implements nothing.', `interface Limits {
    int MAX_MB = 20;
}
class Uploader implements Limits {
    static boolean accepts(int mb) { return mb > 0 && mb <= MAX_MB; }
}`, `check(!Limits.class.isInterface(), "Limits is a class");
checkEq(0, Uploader.class.getInterfaces().length, "Uploader implements nothing");
checkEq(25, Limits.MAX_MB, "limit");
check(Uploader.accepts(25), "25 ok");
check(!Uploader.accepts(26), "26 refused");
check(!Uploader.accepts(0), "0 refused");`, `final class Limits {
    private Limits() { }
    static final int MAX_MB = 25;
}
class Uploader {
    static boolean accepts(int mb) { return mb > 0 && mb <= Limits.MAX_MB; }
}`],
],
'abstract-vs-interface': [
  ['m', 'Which can an interface NOT have?', ['default methods', 'static methods', 'instance fields', 'private methods'], 2, 'Interfaces hold constants only; no per-object state.'],
  ['m', 'How many abstract classes can a class extend?', ['One', 'Any number', 'Two', 'None'], 0, 'Abstract classes are classes: single inheritance applies.'],
  ['m', 'Which can be implemented by a lambda?', ['An abstract class with one abstract method', 'Any interface', 'Any abstract class', 'An interface with exactly one abstract method'], 3, 'Lambdas target functional interfaces only.'],
  ['m', 'Which can declare a `protected` method?', ['Abstract class', 'Interface', 'Both', 'Neither'], 0, 'Interface methods are public (or private helpers since 9); protected needs a class.'],
  ['m', 'Which can have a `final` method?', ['Interface default', 'Interface static', 'Both', 'Abstract class'], 3, 'Defaults cannot be final; abstract classes often have final template methods.'],
  ['m', 'You need a `Closeable`-like capability shared by unrelated classes. Best choice?', ['Interface', 'Abstract class', 'Enum', 'Final class'], 0, 'Unrelated classes in different hierarchies can all implement an interface.'],
  ['m', 'Implementations must all store an id and timestamp set in a constructor. Best fit?', ['Interface with defaults', 'Marker interface', 'Static utility class', 'Abstract class (possibly implementing an interface)'], 3, 'Shared fields and constructors need a class.'],
  ['m', 'What does Effective Java item 20 recommend?', ['Interfaces for types, plus a skeletal abstract implementation for reuse', 'Abstract classes only', 'Never use abstract classes', 'Constant interfaces'], 0, 'Like List + AbstractList: callers see the interface; implementers may extend the skeleton.'],
  ['m', 'What is the diamond problem?', ['A deadlock pattern', 'A GC issue', 'Ambiguity when a class inherits the same member from two paths that share an ancestor', 'A generics error'], 2, 'Which method, and how many copies of state, does the bottom class get?'],
  ['m', 'Why does Java have only the behaviour half of the diamond?', ['Default methods are forbidden', 'Classes cannot implement two interfaces', 'Because of erasure', 'Interfaces cannot contribute instance fields, so state is never duplicated'], 3, 'Only methods can conflict; fields come from the single superclass chain.'],
  ['m', 'Rule 1 of default resolution says…', ['A method from the class or its superclasses wins over interface defaults', 'The first interface listed wins', 'The last interface wins', 'Defaults always win'], 0, 'Class wins, which also protects pre-Java-8 code.'],
  ['m', '`interface B extends A`, both define `default m()`. `class C implements A, B { }` calls…', ['A.m()', 'Compile error', 'B.m()', 'Both'], 2, 'Rule 2: B is more specific because it extends A.'],
  ['m', 'Does the order in `implements A, B` affect which default is chosen?', ['Yes, first wins', 'Yes, last wins', 'No, only the inheritance relation between the interfaces matters', 'Only for static methods'], 2, 'Order is irrelevant; specificity decides, or the class must override.'],
  ['m', '`class D implements X, Y`, unrelated, both with `default String id()`, and D declares no id(). Result?', ['X.id() runs', 'Y.id() runs', 'Compile error: D inherits unrelated defaults', 'Runtime error'], 2, 'Rule 3: the class must override and choose.'],
  ['m', 'Inside `class D implements X, Y`, how do you call X’s default `id()`?', ['`super.id()`', '`X.id()`', '`((X) this).id()`', '`X.super.id()`'], 3, 'X.super.id() is a non-virtual call to the default inherited through direct super-interface X.'],
  ['m', '`X.super.m()` is allowed only when…', ['X is any ancestor', 'X is a direct super-interface of the current type (and m is not overridden by another direct supertype)', 'X is abstract', 'm is static'], 1, 'You cannot skip levels or bypass a more specific override.'],
  ['m', 'Interface `X` has `default void run()`; unrelated interface `Y` declares abstract `void run()`. Class Z implements both. Result?', ['X’s default satisfies Y', 'Z must implement run() itself', 'Y wins', 'Runtime error'], 1, 'A default and an unrelated abstract declaration still conflict; Z must override.'],
  ['m', 'An abstract superclass re-declares `move()` as abstract; an interface the subclass implements has a default `move()`. The concrete subclass…', ['Uses the default', 'Must implement move()', 'Fails to compile always', 'Uses Object’s'], 1, 'Class wins: the abstract class method hides the default, so it must be implemented.'],
  ['m', 'Which change to a widely implemented interface breaks every implementer?', ['Adding a static method', 'Adding an abstract method', 'Adding a private method', 'Adding a default with a unique name'], 1, 'Every implementer would be missing the new method.'],
  ['m', 'Why can an interface default not override `toString()`?', ['toString is final', 'The class hierarchy (Object) always wins, so such a default could never be used', 'Interfaces cannot return String', 'It can since Java 9'], 1, 'Rule 1 makes it pointless, so the compiler forbids it.'],
  ['o', `interface A { default String who() { return "A"; } }
interface B { default String who() { return "B"; } }
class C implements A, B {
    public String who() { return B.super.who() + A.super.who(); }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new C().who());
    }
}`, ['BA', 'AB', 'A', 'compile error'], 0, 'The override calls B’s default, then A’s.'],
  ['o', `interface Flyer { default String move() { return "fly"; } }
class Bird { public String move() { return "hop"; } }
class Sparrow extends Bird implements Flyer { }

public class Main {
    public static void main(String[] args) {
        System.out.println(new Sparrow().move());
    }
}`, ['fly', 'hop', 'compile error', 'hopfly'], 1, 'Rule 1: Bird’s method from the class hierarchy wins.'],
  ['o', `interface Base { default String tag() { return "base"; } }
interface Special extends Base { default String tag() { return "special"; } }
class Item implements Base, Special { }

public class Main {
    public static void main(String[] args) {
        System.out.println(new Item().tag());
    }
}`, ['base', 'compile error', 'special', 'basespecial'], 2, 'Rule 2: Special is more specific; listing Base first changes nothing.'],
  ['o', `interface Base { default String tag() { return "base"; } }
interface Special extends Base { default String tag() { return "special+" + Base.super.tag(); } }
class Item implements Special { }

public class Main {
    public static void main(String[] args) {
        System.out.println(new Item().tag());
    }
}`, ['special', 'base', 'compile error', 'special+base'], 3, 'A sub-interface can call its parent’s default with Base.super.tag().'],
  ['o', `interface Greeter { default String hi() { return "hi from " + name(); } String name(); }
abstract class Named implements Greeter {
    private final String n;
    Named(String n) { this.n = n; }
    public String name() { return n; }
}
class Person extends Named { Person() { super("Ann"); } }

public class Main {
    public static void main(String[] args) {
        Greeter g = new Person();
        Greeter l = () -> "lambda";
        System.out.println(g.hi() + ", " + l.hi());
    }
}`, ['hi from Ann, hi from lambda', 'hi from null, hi from lambda', 'compile error', 'hi from Ann, lambda'], 0, 'The skeletal class supplies state; the lambda supplies name() directly.'],
  ['o', `interface Walker { default int legs() { return 2; } }
interface Crawler { default int legs() { return 6; } }
class Bug implements Walker, Crawler {
    public int legs() { return Walker.super.legs() + Crawler.super.legs(); }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Bug().legs());
    }
}`, ['2', '8', '6', 'compile error'], 1, 'Both defaults are called and added: 2 + 6.'],
  ['o', `abstract class Shape {
    private static int count = 0;
    protected final int id;
    Shape() { id = ++count; }
    abstract double area();
}
class Sq extends Shape { double area() { return 4; } }

public class Main {
    public static void main(String[] args) {
        new Sq();
        Shape s = new Sq();
        System.out.println(s.id + " " + s.area());
    }
}`, ['1 4.0', '2 4', '2 4.0', '0 4.0'], 2, 'Shared state lives in the abstract class: the second Sq gets id 2.'],
  ['o', `interface Loud { default String speak() { return "LOUD"; } }
abstract class Animal implements Loud {
    public abstract String speak();
}
class Cat extends Animal {
    public String speak() { return "meow"; }
}

public class Main {
    public static void main(String[] args) {
        Loud l = new Cat();
        System.out.println(l.speak());
    }
}`, ['LOUD', 'compile error', 'LOUDmeow', 'meow'], 3, 'The abstract class re-declares speak() abstract, blocking the default; Cat implements it.'],
  ['o', `import java.util.*;

interface Sized { int size(); default boolean empty() { return size() == 0; } }

public class Main {
    public static void main(String[] args) {
        List<Sized> xs = List.of(() -> 0, () -> 3);
        StringBuilder sb = new StringBuilder();
        for (Sized s : xs) sb.append(s.empty()).append(' ');
        System.out.println(sb.toString().trim());
    }
}`, ['true false', 'false true', 'true true', 'false false'], 0, 'Each lambda implements size(); the default computes empty().'],
  ['o', `interface A { default String m() { return "A"; } }
interface B extends A { }
interface C extends A { default String m() { return "C"; } }
class D implements B, C { }

public class Main {
    public static void main(String[] args) {
        System.out.println(new D().m());
    }
}`, ['A', 'C', 'compile error', 'AC'], 1, 'B only inherits A.m(); C overrides it, so C.m() is the most specific non-overridden candidate.'],
  ['o', `interface Counter { int next(); }
abstract class Base implements Counter {
    protected int n;
    public final int next() { return step(++n); }
    abstract int step(int n);
}

public class Main {
    public static void main(String[] args) {
        Counter c = new Base() { int step(int n) { return n * n; } };
        c.next(); c.next();
        System.out.println(c.next());
    }
}`, ['3', '4', '9', '1'], 2, 'Third call: n becomes 3 and step squares it.'],
  ['o', `interface Named { default String name() { return getClass().getSimpleName(); } }
class Robot implements Named { }
class Droid extends Robot { }

public class Main {
    public static void main(String[] args) {
        Named n = new Droid();
        System.out.println(n.name());
    }
}`, ['Robot', 'Named', 'compile error', 'Droid'], 3, 'getClass() inside the default reports the runtime class.'],
  ['t', 'Compare abstract classes and interfaces in modern Java (8+).', 'Both can have abstract methods, methods with bodies (defaults in interfaces), static methods and nested types, and both can be sealed since Java 17. An abstract class can additionally have instance fields, constructors, protected and package-private members and final methods; a class can extend only one. An interface has no instance state or constructors, its methods are public (except private helpers since 9), a class can implement many, and a functional interface can be implemented by a lambda.\nSo the choice is no longer about whether there is code, but about state, constructors, single vs multiple inheritance and lambdas.'],
  ['t', 'When would you choose an abstract class over an interface?', 'When closely related implementations share instance state that must be initialised and validated in a constructor, when you want a template method with a final skeleton and protected steps, or when you need non-public members such as protected hooks or package-private helpers.\nEven then, it is often best to also define an interface for the type and have the abstract class implement it as a skeletal implementation, so callers and tests depend only on the interface and classes that already have a superclass can still implement the type.'],
  ['t', 'What is a skeletal implementation? Give a JDK example.', 'It is an abstract class that implements an interface and provides most of its methods on top of a few primitives, so implementers can extend it to write little code. AbstractList implements List using get and size; AbstractMap implements Map using entrySet; AbstractCollection implements Collection using iterator and size.\nThe interface remains the type everyone uses, and implementers that already extend another class can still implement the interface directly, possibly delegating to a private inner class that extends the skeleton (simulated multiple inheritance).'],
  ['t', 'Explain the diamond problem and how Java handles it with default methods.', 'The diamond appears when a class inherits the same member through two paths, for example from two interfaces that both provide default m(). With classes Java avoided it entirely by allowing one superclass. Defaults reintroduce the method half of the problem but not the state half, because interfaces have no instance fields.\nThe compiler applies three rules: a method from the class hierarchy wins; otherwise the most specific interface (a sub-interface over its parent) wins; otherwise the class fails to compile until it overrides the method, where it can call a chosen default with X.super.m().'],
  ['t', 'What does `X.super.m()` mean and what are its restrictions?', 'It calls the implementation of m inherited through the direct super-interface X, as a non-virtual invokespecial call, typically inside an override that resolves a default-method conflict or extends a default.\nRestrictions: X must be listed directly in the implements or extends clause of the current type, and the call is rejected if another direct supertype overrides that m, because that would bypass the more specific override. You cannot use it to reach an interface further up the hierarchy.'],
  ['t', 'Why is “class wins” a sensible rule?', 'Classes carry state and concrete behaviour written with knowledge of that state, while interface defaults are generic code built only from abstract methods. Preferring the class method keeps behaviour predictable and, crucially, protects existing code: when Java 8 added defaults such as forEach or sort to old interfaces, classes that already had methods with those signatures kept their own behaviour.\nIt also explains why defaults may not override equals, hashCode or toString: Object’s methods come through the class chain and would always win.'],
  ['t', 'How do evolution risks differ for abstract classes and interfaces?', 'For both, adding an abstract method breaks every implementer, and adding a concrete or default method is usually safe but can collide with an existing method of the same signature. Interfaces have an extra risk: a new default can create an unresolvable conflict (rule 3) in classes that also implement another interface with the same default.\nAbstract classes can gain fields and constructors; interfaces cannot. Because interfaces are easier to adopt they usually have more external implementers, so changes to published interfaces need more care.'],
  ['t', 'An interviewer asks: “interfaces can have method bodies now, so why do we still need abstract classes?” Answer.', 'Because default methods are only behaviour built on the interface’s own abstract methods. They cannot hold or initialise per-object state, cannot enforce rules in a constructor, cannot be final, cannot be protected, and cannot redefine equals, hashCode or toString.\nWhen implementations share fields (an id, a lock, a cache), need a template method whose skeleton must not be overridden, or need protected hooks, an abstract class is still the right tool, usually implementing an interface so the type stays flexible.'],
  ['t', 'How do you simulate multiple inheritance of implementation in Java?', 'Implement several interfaces and use composition: the class holds instances of helper classes (often private inner classes extending skeletal abstract classes) and forwards interface methods to them. Effective Java calls this simulated multiple inheritance.\nDefault methods add a lightweight form of inherited behaviour from several interfaces, with conflicts resolved by the class-wins, most-specific and must-override rules. State still comes from a single superclass chain plus composed objects.'],
  ['t', 'Where do sealed types fit into the abstract-class-vs-interface choice?', 'Since Java 17 both abstract classes and interfaces can be sealed with a permits list, so the choice of sealing is independent. A sealed interface is the more common choice for algebraic data types: records implement it, no shared state is needed, and pattern-matching switches can be exhaustive.\nA sealed abstract class makes sense when the permitted subclasses share fields or a constructor. In both cases sealing trades open extension for compiler-checked exhaustiveness.'],
  ['c', 'Resolve the clash', '`Printer` and `Scanner` both have a default `String status()`. Make `class Copier implements Printer, Scanner` compile, with `status()` returning `"copier[" + Printer.super-status + "," + Scanner.super-status + "]"`, i.e. `"copier[printing,scanning]"`. Keep the interfaces as given.', `interface Printer { default String status() { return "printing"; } }
interface Scanner { default String status() { return "scanning"; } }
class Copier implements Printer {
    public String status() { return "copier"; }
}`, `Copier c = new Copier();
checkEq("copier[printing,scanning]", c.status(), "combined status");
check(c instanceof Scanner, "is a Scanner too");`, `interface Printer { default String status() { return "printing"; } }
interface Scanner { default String status() { return "scanning"; } }
class Copier implements Printer, Scanner {
    @Override public String status() {
        return "copier[" + Printer.super.status() + "," + Scanner.super.status() + "]";
    }
}`],
  ['c', 'Interface plus skeleton', 'Write `interface Shape { double area(); String name(); default String describe() { … } }` where `describe()` returns `name() + ":" + Math.round(area())`. Then `abstract class BaseShape implements Shape` that stores a name passed to a protected constructor (reject null with NPE) and implements `name()`. Then `class Circle extends BaseShape` (`Circle(double r)`, name “circle”) and `class Rect extends BaseShape` (`Rect(double w, double h)`, name “rect”).', `interface Shape {
    double area();
    String name();
    default String describe() { return "?"; }
}
abstract class BaseShape implements Shape {
    BaseShape(String name) { }
    public String name() { return null; }
}
class Circle extends BaseShape { Circle(double r) { super("circle"); } public double area() { return 0; } }
class Rect extends BaseShape { Rect(double w, double h) { super("rect"); } public double area() { return 0; } }`, `Shape c = new Circle(2), r = new Rect(2, 5);
checkEq("circle:13", c.describe(), "circle");
checkEq("rect:10", r.describe(), "rect");
Shape tri = new Shape() { public double area() { return 6; } public String name() { return "tri"; } };
checkEq("tri:6", tri.describe(), "direct implementation");
boolean npe = false;
try { new BaseShape(null) { public double area() { return 0; } }; } catch (NullPointerException e) { npe = true; }
check(npe, "null name rejected");`, `interface Shape {
    double area();
    String name();
    default String describe() { return name() + ":" + Math.round(area()); }
}
abstract class BaseShape implements Shape {
    private final String name;
    protected BaseShape(String name) { this.name = java.util.Objects.requireNonNull(name); }
    @Override public String name() { return name; }
}
class Circle extends BaseShape {
    private final double r;
    Circle(double r) { super("circle"); this.r = r; }
    @Override public double area() { return Math.PI * r * r; }
}
class Rect extends BaseShape {
    private final double w, h;
    Rect(double w, double h) { super("rect"); this.w = w; this.h = h; }
    @Override public double area() { return w * h; }
}`],
  ['c', 'Most specific default', 'Write `interface Logger { default String log(String m) { return "log:" + m; } }` and `interface TimedLogger extends Logger` whose default `log` returns `"[t] " + ` the parent default’s result (use `Logger.super`). Then `class App implements Logger, TimedLogger { }` with no body. `new App().log("x")` must return `"[t] log:x"`.', `interface Logger { default String log(String m) { return m; } }
interface TimedLogger extends Logger { }
class App implements Logger, TimedLogger { }`, `checkEq("[t] log:x", new App().log("x"), "most specific wins");
checkEq("log:y", new Logger() { }.log("y"), "plain logger");`, `interface Logger { default String log(String m) { return "log:" + m; } }
interface TimedLogger extends Logger {
    @Override default String log(String m) { return "[t] " + Logger.super.log(m); }
}
class App implements Logger, TimedLogger { }`],
],
'composition-relationships': [
  ['m', 'A method receives a `Printer` as a parameter and uses it once. Which relationship is that?', ['Dependency', 'Composition', 'Aggregation', 'Generalisation'], 0, 'A brief use through a parameter or local is a dependency, the weakest link.'],
  ['m', '`Order` keeps a field referring to a `Customer` that existed before the order. Which relationship?', ['Composition', 'Generalisation', 'Association', 'Realisation'], 2, 'A lasting reference to an independent object is an association.'],
  ['m', 'What distinguishes composition from aggregation?', ['Composition uses arrays', 'Aggregation uses inheritance', 'There is no difference', 'In composition the whole owns its parts exclusively and they share its lifecycle'], 3, 'Ownership and lifecycle, not syntax, separate them.'],
  ['m', 'Which is a typical aggregation?', ['Team–Player', 'Order–OrderLine', 'House–Room', 'Invoice–InvoiceLine'], 0, 'A player exists independently and can belong to several teams.'],
  ['m', 'Which is a typical composition?', ['Course–Student', 'Playlist–Song', 'Order–OrderLine', 'Department–Professor'], 2, 'Order lines have no meaning without their order.'],
  ['m', 'How is composition enforced in Java, which has no destructors?', ['With finalize()', 'With the final keyword on the class', 'It cannot be', 'The whole creates its parts and never lets references to them escape'], 3, 'If no one else can reach a part, it becomes garbage together with the whole.'],
  ['m', 'In UML, a filled diamond on a line means…', ['Composition', 'Aggregation', 'Inheritance', 'Dependency'], 0, 'Filled diamond = composition; hollow diamond = aggregation.'],
  ['m', 'Which UML relationship corresponds to `implements`?', ['Generalisation', 'Association', 'Realisation', 'Aggregation'], 2, 'Realisation is a class fulfilling an interface; generalisation is extends.'],
  ['m', 'What is the main risk of a bidirectional association?', ['Slower GC', 'It cannot be serialised', 'It needs reflection', 'The two references can disagree unless one method updates both'], 3, 'Two references describe one fact; update them together.'],
  ['m', '`Team.toString()` prints its players and `Player.toString()` prints its team. What happens on printing a team?', ['Infinite recursion ending in StackOverflowError', 'It prints both once', 'Compile error', 'It prints null'], 0, 'Each toString calls the other; keep only identifiers on one side.'],
  ['m', 'What does the Liskov substitution principle require?', ['Subclasses must add fields', 'Every class must be final', 'Code written for the supertype works correctly with any subtype', 'Interfaces must be small'], 2, 'Subtypes must honour the supertype’s contract.'],
  ['m', 'Why does a mutable `Square extends Rectangle` violate LSP?', ['Squares have no area', 'Rectangle is final', 'Square has fewer fields', 'setWidth on a Square also changes the height, breaking code that relies on Rectangle’s contract'], 3, 'Callers expecting independent sides get the wrong result.'],
  ['m', 'Why is `java.util.Stack extends Vector` a mistake?', ['Stack inherits index-based methods that break LIFO, so it is not a substitutable IS-A', 'Vector is deprecated', 'Stack has no push', 'Vector is final'], 0, 'Stack should have contained a Vector; use ArrayDeque today.'],
  ['m', 'What goes wrong with `Properties extends Hashtable<Object,Object>`?', ['Nothing', 'It is not thread-safe', 'You can put non-String keys/values that getProperty silently ignores', 'It cannot be loaded from files'], 2, 'The inherited put accepts any Object, breaking Properties’ String contract.'],
  ['m', 'Who first popularised “favour object composition over class inheritance”?', ['Martin Fowler, 2002', 'James Gosling, 1995', 'JEP 409', 'The Gang of Four, Design Patterns (1994)'], 3, 'Effective Java item 18 later restated it for Java.'],
  ['m', 'Why does a forwarding wrapper not suffer from the InstrumentedHashSet double-count bug?', ['It uses synchronized', 'It never sees the inner set’s internal self-calls; it only forwards public calls', 'It overrides fewer methods', 'It extends AbstractSet'], 1, 'The wrapper is coupled only to the public API of what it wraps.'],
  ['m', 'Which JDK call is a decorator built by composition?', ['`new ArrayList<>()`', '`Collections.unmodifiableList(list)`', '`List.of()`', '`Arrays.asList()`'], 1, 'It wraps any List and forwards reads while blocking writes.'],
  ['m', 'What do you lose if a wrapper class does not implement the interface of what it wraps?', ['Performance', 'Substitutability: it cannot be passed where that interface is expected', 'Thread safety', 'Encapsulation'], 1, 'Composition needs a shared interface to stay polymorphic.'],
  ['m', 'What is the “self problem” of wrappers?', ['They cannot call super', 'A wrapped object that passes `this` to callbacks hands out itself, bypassing the wrapper', 'Wrappers cannot be final', 'Wrappers leak memory always'], 1, 'Callbacks reach the inner object directly, skipping added behaviour.'],
  ['m', 'Why prefer `ReportService(Mailer mailer)` over `new SmtpMailer()` inside the service?', ['Fewer classes', 'Callers and tests choose the implementation; the dependency is explicit and replaceable', 'It is required by Java', 'It is faster'], 1, 'Constructor injection is composition applied to services.'],
  ['o', `import java.util.*;

class Bag {
    private final List<String> items;
    Bag(List<String> items) { this.items = items; }
    int count() { return items.size(); }
}

public class Main {
    public static void main(String[] args) {
        List<String> shared = new ArrayList<>(List.of("a"));
        Bag b1 = new Bag(shared), b2 = new Bag(shared);
        shared.add("b");
        System.out.println(b1.count() + b2.count());
    }
}`, ['4', '2', '3', '1'], 0, 'Both bags aggregate the same list: each sees 2 items.'],
  ['o', `import java.util.*;

class Bag {
    private final List<String> items = new ArrayList<>();
    void add(String s) { items.add(s); }
    int count() { return items.size(); }
}

public class Main {
    public static void main(String[] args) {
        Bag b1 = new Bag(), b2 = new Bag();
        b1.add("a"); b1.add("b"); b2.add("c");
        System.out.println(b1.count() + " " + b2.count());
    }
}`, ['3 3', '2 1', '1 2', '2 2'], 1, 'Each bag creates and owns its own list (composition).'],
  ['o', `class Rect {
    protected int w, h;
    void setW(int w) { this.w = w; }
    void setH(int h) { this.h = h; }
    int area() { return w * h; }
}
class Square extends Rect {
    void setW(int w) { this.w = w; this.h = w; }
    void setH(int h) { this.w = h; this.h = h; }
}

public class Main {
    static int stretch(Rect r) { r.setW(5); r.setH(4); return r.area(); }
    public static void main(String[] args) {
        System.out.println(stretch(new Rect()) + " " + stretch(new Square()));
    }
}`, ['20 20', '20 25', '20 16', '16 16'], 2, 'The square forces equal sides, so the last setter wins: 4 × 4.'],
  ['o', `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Stack<Integer> s = new Stack<>();
        s.push(1); s.push(2);
        s.add(0, 99);
        System.out.println(s + " " + s.peek());
    }
}`, ['[1, 2, 99] 99', '[1, 2] 2', '[99, 1, 2] 99', '[99, 1, 2] 2'], 3, 'add(0, …) inherited from Vector inserts at the bottom: LIFO bypassed.'],
  ['o', `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Properties p = new Properties();
        p.put("port", 8080);
        p.setProperty("host", "db");
        System.out.println(p.getProperty("port") + " " + p.getProperty("host") + " " + p.size());
    }
}`, ['null db 2', '8080 db 2', 'null db 1', 'ClassCastException'], 0, 'getProperty ignores non-String values, though the entry exists.'],
  ['o', `import java.util.*;

class CountingSet {
    private final Set<String> inner = new HashSet<>();
    int added = 0;
    boolean add(String s) { added++; return inner.add(s); }
    boolean addAll(Collection<String> c) { added += c.size(); return inner.addAll(c); }
}

public class Main {
    public static void main(String[] args) {
        CountingSet c = new CountingSet();
        c.addAll(List.of("x", "y"));
        c.add("x");
        System.out.println(c.added);
    }
}`, ['5', '3', '2', '4'], 1, 'Composition: addAll counts 2, add counts 1; no double counting.'],
  ['o', `import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<String> base = new ArrayList<>(List.of("a"));
        List<String> ro = Collections.unmodifiableList(base);
        base.add("b");
        try { ro.add("c"); } catch (UnsupportedOperationException e) { System.out.print("blocked "); }
        System.out.println(ro);
    }
}`, ['blocked [a]', '[a, b, c]', 'blocked [a, b]', 'blocked [a, b, c]'], 2, 'The decorator forwards reads to base and blocks writes through itself.'],
  ['o', `import java.util.*;

class Team {
    final String name;
    final List<Player> ps = new ArrayList<>();
    Team(String n) { name = n; }
    void add(Player p) { ps.add(p); p.team = this; }
}
class Player {
    Team team;
    String where() { return team == null ? "none" : team.name; }
}

public class Main {
    public static void main(String[] args) {
        Team a = new Team("A"), b = new Team("B");
        Player p = new Player();
        a.add(p);
        b.add(p);
        System.out.println(p.where() + " " + a.ps.size() + " " + b.ps.size());
    }
}`, ['A 1 1', 'B 0 1', 'A 1 0', 'B 1 1'], 3, 'add never removes the player from the old team, so both sides now disagree: a classic bidirectional bug.'],
  ['o', `interface Mailer { String send(String to); }

class ReportService {
    private final Mailer mailer;
    ReportService(Mailer mailer) { this.mailer = mailer; }
    String run() { return mailer.send("boss"); }
}

public class Main {
    public static void main(String[] args) {
        ReportService test = new ReportService(to -> "fake:" + to);
        ReportService prod = new ReportService(to -> "smtp:" + to);
        System.out.println(test.run() + " " + prod.run());
    }
}`, ['fake:boss smtp:boss', 'smtp:boss smtp:boss', 'fake:boss fake:boss', 'compile error'], 0, 'The injected collaborator decides the behaviour.'],
  ['o', `import java.util.*;

class Engine { int starts = 0; void start() { starts++; } }
class Car {
    private final Engine engine = new Engine();
    void drive() { engine.start(); }
    int starts() { return engine.starts; }
}

public class Main {
    public static void main(String[] args) {
        Car c1 = new Car(), c2 = new Car();
        c1.drive(); c1.drive(); c2.drive();
        System.out.println(c1.starts() + " " + c2.starts());
    }
}`, ['3 3', '2 1', '1 1', '2 2'], 1, 'Each car composes its own engine.'],
  ['o', `import java.util.*;

class Engine { int starts = 0; void start() { starts++; } }
class Car {
    private final Engine engine;
    Car(Engine e) { engine = e; }
    void drive() { engine.start(); }
}

public class Main {
    public static void main(String[] args) {
        Engine shared = new Engine();
        Car c1 = new Car(shared), c2 = new Car(shared);
        c1.drive(); c1.drive(); c2.drive();
        System.out.println(shared.starts);
    }
}`, ['1', '2', '3', '0'], 2, 'Both cars aggregate the same engine object.'],
  ['o', `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Deque<Integer> stack = new ArrayDeque<>();
        stack.push(1); stack.push(2); stack.push(3);
        System.out.println(stack.pop() + " " + stack.peek() + " " + stack);
    }
}`, ['1 2 [2, 3]', '3 2 [1, 2]', '3 3 [2, 1]', '3 2 [2, 1]'], 3, 'ArrayDeque as a stack: pop returns 3, then 2 is on top; iteration goes top to bottom.'],
  ['t', 'Explain association, aggregation and composition with Java examples.', 'All three are lasting references between objects. Association is the general case: Order holds a Customer it did not create and does not own. Aggregation is a whole-part association where parts are independent and may be shared: a Team holds Players who exist before and after it. Composition is whole-part with exclusive ownership and shared lifecycle: an Order creates its OrderLines and they mean nothing without it.\nIn Java the syntax is the same (a field); composition is enforced by creating parts inside the whole and never letting references to them escape, so they become garbage with it.'],
  ['t', 'How do you keep a bidirectional association consistent?', 'Make one side responsible for the link and route every change through it. For Team and Player, Team.add(p) adds p to the list and calls a package-private p.joinInternal(this); Team.remove clears both; moving a player removes it from the old team first. No other code assigns either reference.\nAlso keep toString, equals and hashCode off the cycle: print the other side’s name or id only, and base equality on an identifier, otherwise printing or hashing recurses until StackOverflowError (a common JPA/Lombok bug). Prefer unidirectional links when you can.'],
  ['t', 'What is the Liskov substitution principle? Give a violation from the JDK.', 'LSP says objects of a subtype must be usable wherever the supertype is expected without breaking the program: subtypes may not strengthen preconditions, weaken postconditions or break invariants of the parent’s contract.\njava.util.Stack extends Vector violates it in spirit: a stack inherits add(index, e), remove(index) and set, which let callers modify the middle and break LIFO. Properties extends Hashtable lets callers put non-String entries that getProperty ignores. Both should have used composition.'],
  ['t', 'Why should you favour composition over inheritance?', 'Inheritance couples a subclass to its parent’s implementation, including undocumented self-use, so parent changes can silently break it (fragile base class). It is fixed at compile time and limited to one parent, and it exposes every inherited public method, even those that break the subclass’s invariants.\nComposition holds the collaborator in a field and forwards calls: it depends only on the public API, works with any implementation of an interface, can be chosen and combined at run time, and exposes only what you choose. Inherit only for real substitutable IS-A relationships with parents designed for extension.'],
  ['t', 'What does composition cost compared to inheritance?', 'Boilerplate: every method you want to expose must be forwarded by hand, since Java has no delegation keyword. Substitutability is not automatic: the wrapper must implement the same interface, which requires the wrapped type to have one. Identity differs: wrapper and wrapped are different objects, equals needs thought, and callbacks registered by the inner object with this bypass the wrapper (the self problem).\nThese costs are explicit and local, which is why they are usually preferred to the hidden coupling of inheritance. Reusable Forwarding classes and IDE generation reduce the boilerplate.'],
  ['t', 'What is the decorator pattern and where does the JDK use it?', 'A decorator implements the same interface as the object it wraps, forwards calls to it and adds behaviour before or after. Because it is substitutable, decorators can be stacked in any order and chosen at run time.\nJDK examples: BufferedReader around a Reader, InputStreamReader around an InputStream, Collections.unmodifiableList, synchronizedMap and checkedList around collections. Spring’s AOP proxies for @Transactional or @Cacheable are generated decorators.'],
  ['t', 'Is a square a rectangle? Answer as you would in an interview.', 'Mathematically yes, but in code it depends on the contract. If Rectangle is mutable with independent setWidth and setHeight, a Square subclass must keep sides equal, so code that sets width 5 and height 4 and expects area 20 gets 16: an LSP violation.\nIf both are immutable, an immutable square is a perfectly valid rectangle and the subclass is fine. Otherwise use a common Shape interface without an IS-A link between them, or a single Rectangle with an isSquare() query.'],
  ['t', 'How does constructor injection relate to composition?', 'Constructor injection is composition where the caller chooses the parts. A service declares its collaborators as constructor parameters typed by interfaces, stores them in final fields and uses them; it does not call new on concrete implementations.\nThis makes dependencies explicit, lets tests pass fakes or lambdas, allows switching implementations without editing the class, and yields fully initialised immutable objects. Spring automates the wiring, but the design works in plain Java.'],
  ['t', 'How would you model “an employee works in one department; a department has many employees; an employee can exist without a department”?', 'That is an aggregation (or plain association) with multiplicity many-to-one, because employees are independent and outlive departments. Department keeps a list of Employees added through department.add(employee); Employee may keep a nullable department reference if navigation in that direction is needed.\nIf both directions exist, Department.add and remove own the link and update both sides, removing the employee from a previous department first. toString shows ids or names only. Deleting a department clears the employees’ department references rather than deleting the employees.'],
  ['t', 'IS-A vs HAS-A: how do you decide, and what are typical mistakes?', 'Ask whether every instance of the candidate subclass can be used wherever the parent is expected, honouring every promise of the parent’s methods (LSP). If yes and the parent is designed for extension, IS-A with extends is fine. If the relationship is “uses”, “contains” or “is implemented with”, it is HAS-A: use a field.\nTypical mistakes: extending a collection to reuse storage (Stack extends Vector, CustomerList extends ArrayList), extending a class to reuse a few helper methods, and modelling roles as subclasses (Manager extends Employee when a person can change role) instead of composing a Role.'],
  ['c', 'Composed order', 'Write `final class Order` composed of private lines. `void add(String sku, int qty, long unitCents)` (qty must be > 0, else `IllegalArgumentException`) adds a line, merging quantities if the sku already exists. `long total()` sums qty × unit price. `java.util.List<String> skus()` returns the skus in insertion order and must not expose internal objects or allow modification.', `class Order {
    java.util.List<Object[]> lines = new java.util.ArrayList<>();
    void add(String sku, int qty, long unitCents) { lines.add(new Object[] { sku, qty, unitCents }); }
    long total() { return 0; }
    java.util.List<String> skus() { return new java.util.ArrayList<>(); }
}`, `Order o = new Order();
o.add("pen", 2, 150);
o.add("pad", 1, 400);
o.add("pen", 1, 150);
checkEq(850L, o.total(), "total with merge");
checkEq(List.of("pen", "pad"), o.skus(), "skus in order, merged");
boolean ro = false;
try { o.skus().add("x"); } catch (UnsupportedOperationException e) { ro = true; }
check(ro, "skus read-only");
boolean bad = false;
try { o.add("x", 0, 1); } catch (IllegalArgumentException e) { bad = true; }
check(bad, "qty validated");`, `final class Order {
    private final java.util.Map<String, Line> lines = new java.util.LinkedHashMap<>();

    void add(String sku, int qty, long unitCents) {
        if (qty <= 0) throw new IllegalArgumentException("qty must be positive");
        Line l = lines.get(sku);
        if (l == null) lines.put(sku, new Line(qty, unitCents));
        else l.qty += qty;
    }

    long total() {
        long t = 0;
        for (Line l : lines.values()) t += l.qty * l.unitCents;
        return t;
    }

    java.util.List<String> skus() { return java.util.List.copyOf(lines.keySet()); }

    private static final class Line {
        int qty;
        final long unitCents;
        Line(int qty, long unitCents) { this.qty = qty; this.unitCents = unitCents; }
    }
}`],
  ['c', 'Two-way team links', 'Write `class Team` (field `name`) and `class Player` (field `name`) with a consistent bidirectional link. `team.add(player)` adds the player, removing them from any previous team first. `team.remove(player)` unlinks. `player.team()` returns the current `Team` or null; `team.names()` returns player names in join order.', `class Team {
    final String name;
    java.util.List<Player> players = new java.util.ArrayList<>();
    Team(String name) { this.name = name; }
    void add(Player p) { players.add(p); }
    void remove(Player p) { players.remove(p); }
    java.util.List<String> names() { java.util.List<String> r = new java.util.ArrayList<>(); for (Player p : players) r.add(p.name); return r; }
}
class Player {
    final String name;
    Team team;
    Player(String name) { this.name = name; }
    Team team() { return team; }
}`, `Team a = new Team("A"), b = new Team("B");
Player ann = new Player("ann"), bob = new Player("bob");
a.add(ann); a.add(bob);
check(ann.team() == a, "ann in A");
b.add(ann);
check(ann.team() == b, "ann moved to B");
checkEq(List.of("bob"), a.names(), "removed from A");
checkEq(List.of("ann"), b.names(), "in B");
b.remove(ann);
check(ann.team() == null, "free agent");
checkEq(List.of(), b.names(), "B empty");`, `class Team {
    final String name;
    private final java.util.List<Player> players = new java.util.ArrayList<>();
    Team(String name) { this.name = name; }
    void add(Player p) {
        if (p.team() == this) return;
        if (p.team() != null) p.team().remove(p);
        players.add(p);
        p.link(this);
    }
    void remove(Player p) {
        if (players.remove(p)) p.link(null);
    }
    java.util.List<String> names() {
        java.util.List<String> r = new java.util.ArrayList<>();
        for (Player p : players) r.add(p.name);
        return r;
    }
}
class Player {
    final String name;
    private Team team;
    Player(String name) { this.name = name; }
    Team team() { return team; }
    void link(Team t) { team = t; }
}`],
  ['c', 'A stack that is really a stack', 'Write `class SafeStack<E>` that uses composition (hold a `java.util.ArrayDeque<E>`) so callers get only `void push(E e)`, `E pop()` (throws `java.util.NoSuchElementException` when empty), `E peek()` (null when empty), `int size()` and `boolean isEmpty()`. It must not extend or implement any collection type.', `class SafeStack<E> extends java.util.ArrayList<E> {
    void push(E e) { add(e); }
    E pop() { return remove(0); }
    E peek() { return isEmpty() ? null : get(0); }
}`, `SafeStack<String> s = new SafeStack<>();
s.push("a"); s.push("b"); s.push("c");
checkEq("c", s.pop(), "LIFO pop");
checkEq("b", s.peek(), "peek");
checkEq(2, s.size(), "size");
check(!(((Object) s) instanceof java.util.Collection), "not a Collection");
s.pop(); s.pop();
check(s.isEmpty(), "empty");
check(s.peek() == null, "peek empty");
boolean threw = false;
try { s.pop(); } catch (NoSuchElementException e) { threw = true; }
check(threw, "pop empty throws");`, `class SafeStack<E> {
    private final java.util.ArrayDeque<E> items = new java.util.ArrayDeque<>();
    void push(E e) { items.push(e); }
    E pop() { return items.pop(); }
    E peek() { return items.peek(); }
    int size() { return items.size(); }
    boolean isEmpty() { return items.isEmpty(); }
}`],
],
'coupling-cohesion': [
  ['m', 'What does coupling measure?', ['How much a module depends on other modules and their internals', 'Lines of code per class', 'How many methods a class has', 'How fast code runs'], 0, 'Coupling is inter-module dependence; less is better.'],
  ['m', 'What does cohesion measure?', ['How strongly the members of one module belong to a single purpose', 'Number of imports', 'Inheritance depth', 'Test coverage'], 0, 'High cohesion = one clear responsibility.'],
  ['m', 'Which design goal is standard?', ['High coupling, high cohesion', 'Low coupling, low cohesion', 'Low coupling, high cohesion', 'High coupling, low cohesion'], 2, 'Changes stay local and each module is focused.'],
  ['m', 'A `public static List<Order> ALL` that many classes modify is which coupling?', ['Common (global) coupling', 'Data', 'Stamp', 'Message'], 0, 'Shared global mutable state couples every user to every other.'],
  ['m', 'Which is the loosest kind of coupling?', ['Content', 'Control', 'Stamp', 'Data'], 3, 'Passing only the values needed, as parameters.'],
  ['m', 'A method `label(Customer c)` uses only `c.city()`. Which coupling is that?', ['Data', 'Content', 'Stamp', 'Common'], 2, 'Passing a whole structure when only part is needed.'],
  ['m', 'A `Utils` class with `formatDate`, `sendEmail` and `parseCsv` has which cohesion?', ['Functional', 'Communicational', 'Sequential', 'Coincidental'], 3, 'The members share nothing but a file.'],
  ['m', 'Which is the strongest cohesion?', ['Logical', 'Temporal', 'Coincidental', 'Functional'], 3, 'Everything contributes to one well-defined task.'],
  ['m', 'What is a quick test for a class’s cohesion?', ['Describe it in one sentence without “and”', 'Count its getters', 'Check that it is final', 'Count its interfaces'], 0, 'Each “and” hints at another responsibility.'],
  ['m', 'Which is a symptom of a god class?', ['Small and final', 'Only static methods', 'Many unrelated fields and dependencies, changed by most features', 'Implements one interface'], 2, 'It knows and does too much, so everything touches it.'],
  ['m', 'Under the Law of Demeter, which may a method call?', ['Any object reachable from its fields', 'Only static methods', 'Only interface methods', 'Methods on this, its parameters, objects it creates and its own fields'], 3, 'Not on objects returned by those calls.'],
  ['m', 'Which chain is NOT a Demeter concern?', ['`a.getB().getC().run()`', '`order.getCustomer().getAddress().getCity()`', '`list.stream().filter(p).map(f).toList()`', '`car.getEngine().getPiston().move()`'], 2, 'Fluent stream chains return the same abstraction, not strangers.'],
  ['m', 'Best fix for `order.getCustomer().getAddress().getCity()` used in many places?', ['Add an intent method such as `order.shipTo()` on the class that owns the answer', 'Wrap it in a try/catch', 'Make the fields public', 'Use reflection'], 0, 'Callers then depend on Order only; the path is private to Order.'],
  ['m', 'What does Information Expert (GRASP) say?', ['Use experts for code review', 'Put all logic in services', 'Assign a responsibility to the class that has the information to fulfil it', 'Use static helpers'], 2, 'Rules live next to the data they read.'],
  ['m', 'Where should the rule “an account may not go negative” live?', ['In every caller', 'In a static utility', 'In the database only', 'In Account, e.g. `debit(amount)` refusing overdrafts'], 3, 'Account owns the balance, so it owns the rule.'],
  ['m', 'Why should `CheckoutService` depend on a `Receipts` interface instead of a JDBC class?', ['Interfaces are faster', 'It can be given a fake in tests and a different implementation later without changing the service', 'JDBC is deprecated', 'Interfaces cannot throw'], 1, 'Dependency inversion: policy depends on abstractions.'],
  ['m', 'Robert Martin’s instability metric I is…', ['Ca / Ce', 'Ce / (Ca + Ce)', 'Ca + Ce', 'LCOM / Ce'], 1, 'Efferent coupling over total coupling: 0 = stable, 1 = unstable.'],
  ['m', 'What does a high LCOM value suggest?', ['High cohesion', 'The class’s methods share few fields: it may be several classes in one', 'Too few tests', 'Deep inheritance'], 1, 'Lack of cohesion of methods.'],
  ['m', 'Which JDK tool prints class and package dependencies of a JAR?', ['jstack', 'jdeps', 'jcmd', 'jlink'], 1, 'jdeps analyses static dependencies; ArchUnit can enforce rules in tests.'],
  ['m', 'When is adding an interface mostly ceremony?', ['Around the database', 'For a class with one implementation, no I/O and no need to fake it in tests', 'Between teams', 'Around the system clock'], 1, 'Put abstractions at real boundaries; extract later if needed.'],
  ['o', `class Customer {
    private final boolean gold;
    Customer(boolean gold) { this.gold = gold; }
    int discount() { return gold ? 10 : 0; }
}
class Order {
    private final Customer c;
    private final long subtotal;
    Order(Customer c, long subtotal) { this.c = c; this.subtotal = subtotal; }
    long total() { return subtotal * (100 - c.discount()) / 100; }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Order(new Customer(true), 2000).total() + " " + new Order(new Customer(false), 2000).total());
    }
}`, ['1800 2000', '2000 2000', '1800 1800', '200 0'], 0, 'Each expert supplies its part: Customer the discount, Order the total.'],
  ['o', `class Account {
    private long cents;
    Account(long c) { cents = c; }
    boolean debit(long x) {
        if (x <= 0 || x > cents) return false;
        cents -= x;
        return true;
    }
    long balance() { return cents; }
}

public class Main {
    public static void main(String[] args) {
        Account a = new Account(100);
        System.out.println(a.debit(60) + " " + a.debit(60) + " " + a.debit(-5) + " " + a.balance());
    }
}`, ['true true false -20', 'true false false 40', 'true false true 45', 'false false false 100'], 1, 'The account enforces its own rule: the second and third debits are refused.'],
  ['o', `class Address { String city = "Goa"; }
class Customer { Address address; }
class Order { Customer customer = new Customer(); }

public class Main {
    public static void main(String[] args) {
        Order o = new Order();
        try {
            System.out.println(o.customer.address.city);
        } catch (NullPointerException e) {
            System.out.println("NPE");
        }
    }
}`, ['Goa', 'null', 'NPE', 'compile error'], 2, 'address was never set; each hop in a chain is a null risk.'],
  ['o', `class Address { final String city; Address(String c) { city = c; } }
class Customer {
    private Address address;
    void moveTo(String city) { address = new Address(city); }
    String city() { return address == null ? "unknown" : address.city; }
}
class Order {
    private final Customer customer;
    Order(Customer c) { customer = c; }
    String shipTo() { return customer.city(); }
}

public class Main {
    public static void main(String[] args) {
        Customer c = new Customer();
        Order o = new Order(c);
        String before = o.shipTo();
        c.moveTo("Delhi");
        System.out.println(before + " " + o.shipTo());
    }
}`, ['Delhi Delhi', 'null Delhi', 'NPE', 'unknown Delhi'], 3, 'The intent method handles the missing address in one place and reflects later changes.'],
  ['o', `import java.util.*;

interface Receipts { void record(String s); }

class Checkout {
    private final Receipts r;
    Checkout(Receipts r) { this.r = r; }
    void pay(long cents) { r.record("paid " + cents); }
}

public class Main {
    public static void main(String[] args) {
        List<String> log = new ArrayList<>();
        Checkout c = new Checkout(log::add);
        c.pay(5); c.pay(7);
        System.out.println(log);
    }
}`, ['[paid 5, paid 7]', '[]', '[paid 7]', 'paid 5 paid 7'], 0, 'The injected collaborator (a method reference) records each call.'],
  ['o', `public class Main {
    static String save(String doc, boolean draft, boolean notify) {
        return (draft ? "draft" : "final") + (notify ? "+mail" : "");
    }
    static String saveDraft(String doc) { return save(doc, true, false); }
    static String publish(String doc) { return save(doc, false, true); }

    public static void main(String[] args) {
        System.out.println(saveDraft("x") + " " + publish("x"));
    }
}`, ['final+mail draft', 'draft final+mail', 'draft+mail final', 'draft final'], 1, 'Named methods hide the control flags from callers.'],
  ['o', `class Counter {
    static int total = 0;
    void hit() { total++; }
}

public class Main {
    public static void main(String[] args) {
        Counter a = new Counter(), b = new Counter();
        a.hit(); a.hit(); b.hit();
        System.out.println(Counter.total);
    }
}`, ['2', '1', '3', '0'], 2, 'One static field is shared by every instance: common coupling through global state.'],
  ['o', `import java.util.*;

final class Cart {
    private final Map<String, Integer> qty = new LinkedHashMap<>();
    Cart add(String sku, int n) { qty.merge(sku, n, Integer::sum); return this; }
    int count() { int c = 0; for (int n : qty.values()) c += n; return c; }
    Set<String> skus() { return Collections.unmodifiableSet(qty.keySet()); }
}

public class Main {
    public static void main(String[] args) {
        Cart c = new Cart().add("a", 2).add("b", 1).add("a", 3);
        System.out.println(c.count() + " " + c.skus());
    }
}`, ['3 [a, b, a]', '5 [a, b]', '6 [b, a]', '6 [a, b]'], 3, 'merge sums quantities: a=5, b=1; LinkedHashMap keeps insertion order.'],
  ['o', `interface Clock { long now(); }

class Token {
    private final long expiresAt;
    private final Clock clock;
    Token(long ttl, Clock clock) { this.clock = clock; this.expiresAt = clock.now() + ttl; }
    boolean valid() { return clock.now() < expiresAt; }
}

public class Main {
    public static void main(String[] args) {
        long[] t = {1000};
        Clock fake = () -> t[0];
        Token tok = new Token(50, fake);
        boolean a = tok.valid();
        t[0] = 1050;
        System.out.println(a + " " + tok.valid());
    }
}`, ['true false', 'true true', 'false false', 'false true'], 0, 'Depending on a Clock interface makes time controllable in tests.'],
  ['o', `import java.util.*;

class Library {
    private final List<String> books = new ArrayList<>();
    void add(String b) { books.add(b); }
    boolean has(String b) { return books.contains(b); }
    List<String> getBooks() { return books; }
}

public class Main {
    public static void main(String[] args) {
        Library lib = new Library();
        lib.add("SICP");
        lib.getBooks().clear();
        System.out.println(lib.has("SICP"));
    }
}`, ['true', 'false', 'NullPointerException', 'compile error'], 1, 'The getter exposed internals, so a caller changed state without going through the library.'],
  ['o', `class Engine { String status() { return "ok"; } }
class Car {
    private final Engine engine = new Engine();
    Engine getEngine() { return engine; }
    boolean ready() { return engine.status().equals("ok"); }
}
class Driver {
    String check(Car car) { return car.ready() ? "go" : "stop"; }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Driver().check(new Car()));
    }
}`, ['stop', 'ok', 'go', 'compile error'], 2, 'Driver asks Car (its friend) instead of car.getEngine().status().'],
  ['o', `import java.util.*;

public class Main {
    record Line(String sku, long cents) { }
    static long total(List<Line> lines, int discountPct) {
        long s = 0;
        for (Line l : lines) s += l.cents();
        return s * (100 - discountPct) / 100;
    }

    public static void main(String[] args) {
        List<Line> lines = List.of(new Line("a", 999), new Line("b", 1));
        System.out.println(total(lines, 0) + " " + total(lines, 25));
    }
}`, ['1000 250', '999 749', '1000 75', '1000 750'], 3, 'Data coupling: the method receives exactly what it needs; 1000 × 75 / 100 = 750.'],
  ['t', 'Define coupling and cohesion and explain why we want low coupling and high cohesion.', 'Coupling is the degree to which one module depends on others: how many it knows, and how much of their internals. Cohesion is the degree to which the elements of one module belong to a single purpose.\nLow coupling means a change in one class rarely forces changes elsewhere and a class can be tested with few collaborators. High cohesion means each class is small, understandable and has one reason to change. The two usually improve together: moving a rule to the class that owns its data removes cross-class dependencies and makes both classes more focused.'],
  ['t', 'List the classic kinds of coupling with a Java example of each.', 'From worst to best: content coupling, reaching into another class’s internals (reflection on private fields, mutating its exposed array); common coupling, shared global mutable state (public static collections, singletons with setters); control coupling, passing flags that steer the callee (save(order, true, false)); stamp coupling, passing a whole object when only part is used (label(Customer) using only city); data coupling, passing only needed values (label(String city)).\nIn modern terms: depend on few types, through their public methods or interfaces, and avoid globals and flags.'],
  ['t', 'What is the Law of Demeter? Give a violation and a fix.', 'A method should only call methods on itself, its parameters, objects it creates and its own fields, not on objects returned by those calls. order.getCustomer().getAddress().getCity() violates it: the caller now depends on Order, Customer and Address and on how they connect, and each hop can be null.\nFix by asking the object that owns the answer: order.shipTo(), implemented inside Order however it likes. Do not mechanically add forwarders for everything; add methods that belong to the owner’s responsibility. Fluent chains on one abstraction (streams, builders) are not violations.'],
  ['t', 'What is a god class, how does it form and how do you break it up?', 'A god class concentrates many unrelated responsibilities and dependencies: an OrderManager that prices, checks stock, sends emails, writes PDFs and talks to the database. It forms because adding “just one more method” to an existing central class is always easiest.\nBreak it up by finding each rule’s data and moving the rule there (Information Expert), replacing getter-decide-setter code with intent methods, extracting cohesive collaborators such as a PricingPolicy or InvoiceRenderer, injecting I/O behind interfaces, and leaving at most a thin coordinator. Characterisation tests first make the refactor safe.'],
  ['t', 'Explain Information Expert with the Customer, Account, Order example.', 'Information Expert assigns each responsibility to the class with the information needed to fulfil it. Customer holds the tier, so Customer.discountPercent() computes the discount. Account holds the balance, so Account.debit(amount) enforces the no-overdraft rule. Order holds the lines and knows its customer, so Order.total() sums the lines and applies the discount.\nA CheckoutService then only coordinates: total(), debit(), record a receipt. No class reads another’s fields, every rule exists once, and each can be unit-tested on its own class.'],
  ['t', 'How do services and domain objects split the work in a well-designed Java application?', 'Domain objects own state and the rules about that state: validation, calculations, state transitions, expressed as intent methods. Services coordinate use cases that span several objects or need infrastructure: load objects, call their methods in order, persist results, publish events.\nA service that contains business if-statements about other objects’ data is a sign of an anaemic domain model. Services should depend on interfaces for repositories, clocks and messaging (dependency inversion), so they can be tested with fakes.'],
  ['t', 'How can you measure coupling and cohesion in a Java codebase?', 'Coupling: count afferent (Ca, incoming) and efferent (Ce, outgoing) dependencies per class or package and compute instability I = Ce / (Ca + Ce); look for dependency cycles between packages; jdeps lists static dependencies, and IntelliJ or SonarQube show matrices and cycles. Cohesion: LCOM variants measure how many method pairs share no fields; high values suggest splitting.\nTo keep the design from drifting, encode rules as ArchUnit tests, for example that domain packages never depend on infrastructure packages.'],
  ['t', 'Can you decouple too much? Give examples.', 'Yes. Every interface, event bus or extra layer adds indirection, files and configuration, and hides control flow. An interface with one implementation and no boundary behind it, generic “Manager” layers that only forward, or events used instead of direct calls inside one module make code harder to follow without making change easier.\nPut abstractions at real boundaries: I/O (database, HTTP, filesystem), time and randomness, module or team boundaries, and anything you need to fake in tests. Inside a cohesive module, concrete classes and direct calls are fine; extracting an interface later is cheap.'],
  ['t', 'Why are boolean flag parameters considered a coupling smell?', 'A flag such as save(order, true, false) is control coupling: the caller must know how the callee branches internally, call sites are unreadable without the signature, and every new mode adds another flag and combinations of them.\nSplit the method into intent-named methods (saveDraft, publish) that share a private implementation, or pass an enum or a small strategy object when the variation is genuinely open. Callers then express what they want, and the callee is free to change how it does it.'],
  ['t', 'How does dependency injection reduce coupling?', 'Without it, a class creates its collaborators with new, so it is coupled to their concrete classes and their constructors, and tests cannot replace them. With constructor injection, the class declares interfaces it needs as constructor parameters; the caller or a framework supplies implementations.\nThe class then depends only on abstractions, its dependencies are visible in one place, it can be tested with fakes or lambdas, and implementations can change without editing it. It also encourages small, focused classes, because a long constructor parameter list exposes low cohesion.'],
  ['c', 'Rules in the right place', 'Write `Customer(String name, boolean gold)` with `int discountPercent()` (10 for gold, else 0), `Account(long cents)` with `boolean debit(long amount)` (refuse non-positive or overdraft) and `long balance()`, and `Order(Customer c)` with `Order add(long cents)` (returns this) and `long total()` (sum minus the customer’s discount, integer arithmetic).', `class Customer {
    String name; boolean gold;
    Customer(String name, boolean gold) { this.name = name; this.gold = gold; }
    int discountPercent() { return 0; }
}
class Account {
    long cents;
    Account(long cents) { this.cents = cents; }
    boolean debit(long amount) { cents -= amount; return true; }
    long balance() { return cents; }
}
class Order {
    Customer c; long sum;
    Order(Customer c) { this.c = c; }
    Order add(long cents) { sum += cents; return this; }
    long total() { return sum; }
}`, `Customer gold = new Customer("Ann", true), reg = new Customer("Bob", false);
checkEq(10, gold.discountPercent(), "gold discount");
checkEq(2700L, new Order(gold).add(2000).add(1000).total(), "gold total");
checkEq(3000L, new Order(reg).add(2000).add(1000).total(), "regular total");
Account a = new Account(3000);
check(a.debit(2700), "debit ok");
check(!a.debit(2700), "overdraft refused");
check(!a.debit(0), "zero refused");
checkEq(300L, a.balance(), "balance");`, `class Customer {
    private final String name;
    private final boolean gold;
    Customer(String name, boolean gold) { this.name = name; this.gold = gold; }
    int discountPercent() { return gold ? 10 : 0; }
}
class Account {
    private long cents;
    Account(long cents) { this.cents = cents; }
    boolean debit(long amount) {
        if (amount <= 0 || amount > cents) return false;
        cents -= amount;
        return true;
    }
    long balance() { return cents; }
}
class Order {
    private final Customer customer;
    private long subtotal;
    Order(Customer customer) { this.customer = customer; }
    Order add(long cents) { subtotal += cents; return this; }
    long total() { return subtotal * (100 - customer.discountPercent()) / 100; }
}`],
  ['c', 'Demeter-friendly shipping', 'Classes `Address`, `Customer` and `Order` are given as fields-only. Add `String shipTo()` to `Order` and `String city()` to `Customer` so callers never chain: `order.shipTo()` returns the city, or `"unknown"` if the customer has no address. Keep the fields private.', `class Address { String city; Address(String city) { this.city = city; } }
class Customer { Address address; Customer(Address a) { address = a; } }
class Order {
    Customer customer;
    Order(Customer c) { customer = c; }
    String shipTo() { return customer.address.city; }
}`, `checkEq("Pune", new Order(new Customer(new Address("Pune"))).shipTo(), "city");
checkEq("unknown", new Order(new Customer(null)).shipTo(), "no address");
checkEq("unknown", new Customer(null).city(), "customer city");`, `class Address {
    private final String city;
    Address(String city) { this.city = city; }
    String city() { return city; }
}
class Customer {
    private final Address address;
    Customer(Address address) { this.address = address; }
    String city() { return address == null ? "unknown" : address.city(); }
}
class Order {
    private final Customer customer;
    Order(Customer customer) { this.customer = customer; }
    String shipTo() { return customer.city(); }
}`],
  ['c', 'Inject the clock', '`Session` currently reads `System.currentTimeMillis()` directly, so it cannot be tested. Introduce `interface Clock { long millis(); }`, give `Session` a constructor `Session(long ttlMillis, Clock clock)`, and make `boolean expired()` true once `ttlMillis` have passed since creation.', `class Session {
    private final long created = System.currentTimeMillis();
    private final long ttl;
    Session(long ttl) { this.ttl = ttl; }
    boolean expired() { return System.currentTimeMillis() - created >= ttl; }
}
interface Clock { long millis(); }`, `long[] now = {10_000};
Clock fake = () -> now[0];
Session s = new Session(500, fake);
check(!s.expired(), "fresh");
now[0] = 10_499;
check(!s.expired(), "just before");
now[0] = 10_500;
check(s.expired(), "expired at ttl");`, `interface Clock { long millis(); }
class Session {
    private final Clock clock;
    private final long created;
    private final long ttl;
    Session(long ttlMillis, Clock clock) {
        this.clock = clock;
        this.ttl = ttlMillis;
        this.created = clock.millis();
    }
    boolean expired() { return clock.millis() - created >= ttl; }
}`],
],
};
