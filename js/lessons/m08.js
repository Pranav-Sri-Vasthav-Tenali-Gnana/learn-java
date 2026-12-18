import { lesson } from '../mk.js';
export default {
'encapsulation': lesson({
  min: 22,
  learn: ['Define encapsulation as information hiding plus a guarded invariant, not as “private fields with getters”', 'State a class invariant and enforce it in constructors and every mutator', 'Argue both sides of the getters/setters debate and know when a setter is a smell', 'Apply tell-don’t-ask: move the rule into the object that owns the data', 'Stop leaking mutable internals through constructors and getters', 'Separate encapsulation (a design tool) from security, and know where modules add strong encapsulation'],
  met: ['Public fields', 'Invariants', 'Leaks'],
  boxes: [['client', 'Client code', 'user', 'calls methods'], ['api', 'Public API', 'shield', 'methods = the rules'], ['state', 'Private state', 'lock', 'fields'], ['inv', 'Invariant', 'check', 'always true']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'OBJECT STATE', c: ['Account#1 { owner="Ann", cents=100 }', 'invariant: cents >= 0'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why does `account.balance = -1_000_000` compile, and why is that a design bug?',
      p: ['Give a class a `public long balance` field and any line of code anywhere in the program can write any value into it, including a negative balance the bank never allowed. The compiler is happy: assigning a `long` to a `long` field is legal. The bug only appears later, far from the line that caused it, when an interest calculation or an audit report trips over impossible data.',
        '**Encapsulation** is the design discipline that makes that line impossible to write. The object keeps its data private and offers methods that are the only way to change it, so every change passes through code that checks the rules. This lesson builds one `Account` class that guards its own invariant, then looks at getters and setters, tell-don’t-ask, leaking references and where modules add a harder wall.'],
      c: ['key', 'Encapsulation means the object, not its callers, decides which states are legal.'], on: ['client', 'state'], bad: ['inv'], note: 'public long balance;   →   other.balance = -1_000_000;   // compiles, breaks the rules', f: [['client', 'state', 'bad', 'direct write']], m: ['1', '0', '1'] },
    { tag: 'THEORY', n: 'Two ideas', h: 'Theory: bundling plus information hiding',
      p: ['Encapsulation combines two ideas. **Bundling** puts data and the operations on that data in one unit, the class. **Information hiding**, named by David Parnas in 1972, says each module should hide a design decision that is likely to change behind an interface that is not. The decision might be how a balance is stored, which collection holds the history, or which rule decides that a withdrawal is allowed.',
        'Java gives you four access levels to draw the line. A `private` member is visible only inside the top-level class that declares it (nested classes included). Package-private, written with no keyword, opens it to the same package. `protected` adds subclasses in other packages. `public` opens it to everyone. Hiding is the default you should reach for: start `private` and widen only when a caller genuinely needs access.'],
      table: [['Modifier', 'Same class', 'Same package', 'Subclass elsewhere', 'Everyone'], ['`private`', 'yes', 'no', 'no', 'no'], ['(none)', 'yes', 'yes', 'no', 'no'], ['`protected`', 'yes', 'yes', 'yes', 'no'], ['`public`', 'yes', 'yes', 'yes', 'yes']],
      c: ['tip', 'Start every field `private` and every method as narrow as possible; widening later is easy, narrowing breaks callers.'], on: ['api', 'state'], note: 'private < package-private < protected < public', f: [['client', 'api', 'good', 'only door']], m: ['0', '0', '0'] },
    { tag: 'CONCEPT', n: 'Invariants', h: 'A class invariant is a promise every public method keeps',
      p: ['An **invariant** is a condition that holds for every object of the class whenever no method is running: `cents >= 0`, “`owner` is never null”, “`history` lists every change in order”. The constructor must **establish** it, and every public method must **preserve** it: it may break the condition briefly while it runs, but it must restore it before it returns or throws.',
        'Writing the invariant down, even as a one-line comment next to the fields, changes how you design. Each new method raises the question “can this break the promise?” If the answer is yes, the method validates its input first. Invariants are only enforceable when the fields are private: once a field is public, the class can no longer promise anything about it, because code it has never seen can change it.'],
      c: ['key', 'Constructors establish the invariant; every public method preserves it; private fields make that enforceable.'], on: ['inv', 'state'], o: { mem: { c: ['Account#1 { owner="Ann", cents=100 }', 'invariant: cents >= 0 && owner != null'], hl: [1] } }, note: '// invariant: cents >= 0, owner != null, history records every change', m: ['0', '2', '0'] },
    { tag: 'PROBLEM', n: 'Public fields', h: 'Three things public fields take away from you',
      p: ['First, **validation**: a public field accepts every value of its type, so the class cannot reject a negative balance or a null owner. Second, **representation freedom**: once callers read `account.balance`, you can never switch to `BigDecimal` or compute the value on demand without editing every caller. Third, **reaction**: a write to a field runs no code, so you cannot log it, notify a listener, or keep a second field in step.',
        'The JDK carries scars from this. `java.awt.Point` and `java.awt.Dimension` expose public `x`, `y`, `width` and `height` fields, so a `Point` handed to a component can be changed behind its back, and their designers could never add caching or validation. Public fields are acceptable for `static final` constants and for tiny private nested data holders; records (Java 16) now cover most of the second case.'],
      c: ['warn', 'A public mutable field is a promise to every future caller that the representation will never change.'], bad: ['state'], on: ['client'], f: [['client', 'state', 'bad', 'no checks run']], note: 'java.awt.Point p = c.getLocation(); p.x = -9999;   // nothing can stop this', m: ['3', '0', '1'] },
    { tag: 'CONCEPT', n: 'Fail fast', h: 'Validate in the constructor and in every mutator',
      p: ['The constructor is the first gate. `Objects.requireNonNull(owner, "owner")` throws a `NullPointerException` with a clear message at the moment of the mistake, instead of a mystery NPE three calls later. A rule such as `openingCents >= 0` becomes `if (openingCents < 0) throw new IllegalArgumentException(…)`. An object that fails validation is never returned, so no caller can hold an invalid one.',
        'Each mutator is the next gate. `deposit(long amount)` rejects a zero or negative amount before it touches `cents`. Check first, then change: if a method changes two fields and fails halfway, the invariant can be left broken. Ordering the checks before any assignment gives **failure atomicity**, the property Joshua Bloch recommends in Effective Java item 76: a failed call leaves the object as it was.'],
      c: ['tip', 'Check every argument before the first assignment, so a failing call leaves the object unchanged.'], on: ['api', 'inv'], f: [['client', 'api', 'good', 'deposit(50)'], ['api', 'state', 'good', 'checked write']], note: 'if (amount <= 0) throw new IllegalArgumentException("deposit must be positive");', m: ['0', '2', '0'] },
    { tag: 'TRADE-OFF', n: 'Getters/setters', h: 'The getters and setters debate: a setter for every field is a public field in disguise',
      p: ['Generating `getX()` and `setX()` for every field is a habit from the **JavaBeans** convention (1996), where GUI builders and frameworks discovered properties by reflection. A setter that assigns without checking gives callers exactly the power of a public field, plus some boilerplate. Allen Holub’s 2003 article “Why getter and setter methods are evil” made the point bluntly: the class has hidden nothing.',
        'The balanced view: getters are fine for values a caller genuinely needs to show or compute with, and a few frameworks (JPA, Jackson, some form binders) still expect bean accessors. Setters should be rare and should be named for intent: `rename(String)`, `close()`, `changeAddress(Address)`, each enforcing its own rule. Many fields need no setter at all because they are set once in the constructor and declared `final`.'],
      table: [['Style', 'Example', 'What it hides'], ['Public field', '`a.balance = x`', 'nothing'], ['Blind setter', '`a.setBalance(x)`', 'almost nothing'], ['Intent method', '`a.withdraw(x)`', 'the rule and the representation']],
      c: ['key', 'Prefer methods named for what the caller wants to happen over setters named for which field changes.'], on: ['api'], dim: ['state'], note: 'setBalance(long) → deposit(long), withdraw(long)', m: ['0', '2', '0'] },
    { tag: 'CONCEPT', n: 'Tell, don’t ask', h: 'Tell, don’t ask: put the rule next to the data',
      p: ['“Ask” code pulls data out, decides in the caller and pushes the result back: `if (a.getBalance() >= amt) a.setBalance(a.getBalance() - amt);`. The rule “no overdraft” now lives in the caller, and every caller that withdraws must repeat it. One of them will forget. In a multi-threaded program the gap between the read and the write is also a race window.',
        '“Tell” code asks the object to do the job: `a.withdraw(amt)`. The rule lives once, inside `Account`, next to the field it protects, and the method can report the outcome as a `boolean`, an exception or a result type. The phrase comes from Andy Hunt and Dave Thomas (2003). It is also the heart of the **Law of Demeter** you will meet in the coupling lesson.'],
      c: ['key', 'If a caller reads a field only to decide how to change it, that decision belongs inside the class.'], on: ['api', 'inv'], f: [['client', 'api', 'good', 'withdraw(120)'], ['api', 'inv', 'good', 'rule checked']], o: { mem: { c: ['ask: if (a.getBalance() >= x) a.setBalance(a.getBalance() - x)', 'tell: a.withdraw(x)  // rule lives in Account'], hl: [1] } }, note: 'a.withdraw(120)   // instead of get → decide → set in every caller', m: ['0', '2', '0'] },
    { tag: 'PROBLEM', n: 'Leaky references', h: 'Private is not enough when the field holds a mutable object',
      p: ['`private final List<String> history` stops callers from replacing the list, but if `history()` returns that same list, the caller can `add`, `remove` or `clear` it. The reference escaped, and with it the invariant. The same hole opens in the constructor: storing a caller’s `List` or `Date` directly means the caller still holds a reference and can change your state after construction.',
        'Close both doors. On the way in, copy: `this.members = List.copyOf(members)` (Java 10) makes an unmodifiable copy and rejects nulls. On the way out, either return that unmodifiable list, return `Collections.unmodifiableList(history)` (a read-only **view** that still shows later changes), or return a fresh copy. Arrays have no read-only view, so `clone()` them in both directions.'],
      table: [['Return', 'Caller can modify?', 'Sees later changes?'], ['`history`', 'yes (leak)', 'yes'], ['`Collections.unmodifiableList(history)`', 'no (throws)', 'yes'], ['`List.copyOf(history)`', 'no (throws)', 'no'], ['`new ArrayList<>(history)`', 'only its own copy', 'no']],
      c: ['warn', 'A getter that returns a mutable field hands the caller a key to your private state.'], bad: ['state'], f: [['client', 'state', 'bad', 'history().clear()']], o: { mem: { c: ['Team#1.members → List#7', 'caller.names → List#7 (same list!)'], hl: [1] } }, note: 'return Collections.unmodifiableList(history);   // or List.copyOf(...)', m: ['0', '2', '2'] },
    { tag: 'CONCEPT', n: 'Package level', h: 'Packages and modules are encapsulation boundaries too',
      p: ['A class is not the only unit you can hide inside. Package-private classes and methods let a package expose one small `public` facade and keep its helpers invisible to the rest of the program. That is how `java.util` keeps classes like `HashMap.Node` internal while `HashMap` itself is public. Design packages around features (`order`, `billing`) so the helpers that change together stay hidden together.',
        'The Java Platform Module System (Java 9) adds a wall above packages: a module’s `public` types are visible outside only if its `module-info.java` `exports` their package. JDK internals became **strongly encapsulated**: denied by default in Java 16 (JEP 396) and with the `--illegal-access` escape hatch removed in Java 17 (JEP 403). `sun.misc.Unsafe` stays reachable via `jdk.unsupported`, and its memory methods are being phased out.'],
      c: ['tip', 'Make helper classes package-private; only the types callers truly need should be `public`.'], on: ['api'], v: 'Java 9 modules · Java 17: strong by default', note: 'module bank { exports com.bank.api; }   // com.bank.internal stays hidden', m: ['0', '2', '0'] },
    { tag: 'CASE', n: 'Change inside', h: 'The payoff: change the representation, change no callers',
      p: ['Suppose `Account` starts by storing `double balance` and the team discovers rounding errors: `0.1 + 0.2` is `0.30000000000000004`. With a public field, every caller that touches `balance` must change. With encapsulation, you switch the private field to `long cents` (or `BigDecimal`), convert inside `deposit`, `withdraw` and `balance`, and the callers recompile unchanged.',
        'This is the property Parnas was after: the decision “how is money stored” lives in exactly one class. The same applies to collections (swap `ArrayList` for `ArrayDeque`), caching (compute a value lazily and remember it) and thread safety (add `synchronized` or a lock inside the methods). None of these is possible when the field itself is the API.'],
      c: ['key', 'Encapsulation’s real return is the freedom to change the inside without touching the outside.'], on: ['state', 'api'], dim: ['client'], o: { mem: { c: ['before: private double balance', 'after: private long cents   // callers unchanged'], hl: [1] } }, note: 'private double balance;  →  private long cents;   // API stays deposit / withdraw / balance', m: ['0', '2', '0'] },
    { tag: 'CONCEPT', n: 'Not security', h: 'Encapsulation is a design tool, not a security boundary',
      p: ['`private` stops the compiler, not a determined program. Reflection can read and write private fields: `Field f = Account.class.getDeclaredField("cents"); f.setAccessible(true); f.setLong(a, -1);`. Within the classpath (the unnamed module) this still works on your own classes. Serialization frameworks and mocking libraries rely on it, and so can an attacker who runs code in your JVM.',
        'Modules narrow the gap: `setAccessible` fails on a non-open package of a named module, which is why JDK internals are safe from casual reflection since Java 16 and 17. For real security, the boundary is the process: never run untrusted code in your JVM (the Security Manager was deprecated in Java 17 and permanently disabled in Java 24). Treat `private` as a message to other programmers, enforced by the compiler.'],
      c: ['warn', 'Private fields protect against mistakes, not against code that is already running inside your JVM.'], bad: ['inv'], on: ['state'], v: 'Java 24: Security Manager disabled', note: 'f.setAccessible(true); f.setLong(a, -1);   // works on classpath code', m: ['0', '1', '1'] },
    { tag: 'INTERVIEW', n: 'vs abstraction', h: 'Interview: encapsulation vs abstraction, in two sentences',
      p: ['**Abstraction** is about the outside: which operations a type offers and what they mean, ignoring how they work. `List` is an abstraction: `add`, `get`, `size`. **Encapsulation** is about the inside: hiding the representation and protecting the invariant so the abstraction cannot be broken. `ArrayList` encapsulates an `Object[] elementData` and a `size` field that must stay consistent.',
        'A good answer adds a consequence: abstraction lets callers ignore details, encapsulation lets the author change details. Then give the canonical example: private fields plus intent-named methods that validate, defensive copies of mutable inputs and outputs, and no blind setters. Mention immutability as the strongest form, since an object that cannot change cannot break its invariant after construction.'],
      c: ['tip', 'Abstraction decides what callers see; encapsulation decides what they cannot touch.'], on: ['api', 'state'], note: 'List = abstraction   ·   ArrayList { private Object[] elementData; private int size; } = encapsulation', m: ['0', '2', '0'], hub: [['sys', 'oop-principles']] },
    { tag: 'RECAP', n: 'Rules', h: 'Recap: the encapsulation checklist',
      p: ['Every field starts `private`, and `final` when it never changes after construction. Write the invariant next to the fields. The constructor validates every argument and copies every mutable one. Each public method checks before it changes anything and is named for what the caller wants, not for which field moves.',
        'Getters return immutable values, unmodifiable views or copies, never the mutable field itself. Logic that reads state only to decide how to change it moves into the class (tell, don’t ask). Helpers stay package-private, and modules export only API packages. And remember that reflection can still get in: encapsulation protects designs, not secrets.'],
      table: [['Rule', 'Why'], ['private fields', 'enforce invariants, free to change representation'], ['validate in ctor + mutators', 'no invalid object ever exists'], ['copy mutable in and out', 'no leaked references'], ['intent methods, few setters', 'rules live in one place'], ['tell, don’t ask', 'no duplicated decisions, fewer races'], ['package-private helpers', 'smaller public surface']],
      c: ['key', 'Hide the data, guard the invariant, copy what is mutable, and name methods for intent.'], on: ['client', 'api', 'state', 'inv'], f: [['client', 'api', 'good', 'tell'], ['api', 'state', 'good', 'checked']], note: 'private + final + validate + copy + tell-don’t-ask', m: ['0', '3', '0'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.util.*;

final class Account {
    private final String owner;
    private long cents;                                   // invariant: cents >= 0
    private final List<String> history = new ArrayList<>();

    Account(String owner, long openingCents) {
        this.owner = Objects.requireNonNull(owner, "owner");
        if (openingCents < 0) throw new IllegalArgumentException("negative opening balance");
        this.cents = openingCents;
        history.add("open " + openingCents);
    }

    void deposit(long amount) {
        if (amount <= 0) throw new IllegalArgumentException("deposit must be positive");
        cents += amount;
        history.add("deposit " + amount);
    }

    boolean withdraw(long amount) {                       // tell, don't ask: the rule lives here
        if (amount <= 0 || amount > cents) {
            history.add("refused " + amount);
            return false;
        }
        cents -= amount;
        history.add("withdraw " + amount);
        return true;
    }

    long balance() { return cents; }
    List<String> history() { return Collections.unmodifiableList(history); }
}

public class Main {
    public static void main(String[] args) {
        Account a = new Account("Ann", 100);
        a.deposit(50);
        System.out.println(a.withdraw(500));
        System.out.println(a.withdraw(120));
        System.out.println(a.balance());
        System.out.println(a.history());
        try {
            a.history().add("forged 1000000");
        } catch (UnsupportedOperationException e) {
            System.out.println("history is read-only");
        }
        try {
            new Account("Bob", -5);
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
    }
}`, out: `false
true
30
[open 100, deposit 50, refused 500, withdraw 120]
history is read-only
negative opening balance` },
  codes: [
    { title: 'JAVA', name: 'Main.java', note: 'Leaky vs defensive: the same caller list, two very different outcomes.', src: `import java.util.*;

class Team {
    private final List<String> members;
    Team(List<String> members) { this.members = members; }          // keeps the caller's list
    List<String> members() { return members; }                       // hands out the same list
}

class SafeTeam {
    private final List<String> members;
    SafeTeam(List<String> members) { this.members = List.copyOf(members); }
    List<String> members() { return members; }                       // already unmodifiable
}

public class Main {
    public static void main(String[] args) {
        List<String> names = new ArrayList<>(List.of("Ann", "Bob"));
        Team leaky = new Team(names);
        SafeTeam safe = new SafeTeam(names);
        names.add("Mallory");
        leaky.members().clear();
        System.out.println(leaky.members());
        System.out.println(safe.members());
        System.out.println(names);
    }
}`, out: `[]
[Ann, Bob]
[]` },
  ],
  quiz: [
    ['What does a class invariant require of the constructor?', ['Nothing, only methods matter', 'It must establish the invariant before returning', 'It must call every setter'], 1, 'Constructors establish the invariant; methods preserve it.'],
    ['Which getter leaks internal state?', ['`return List.copyOf(items);`', '`return items;` where items is an ArrayList field', '`return Collections.unmodifiableList(items);`'], 1, 'Returning the mutable field lets callers change it.'],
    ['“Tell, don’t ask” suggests replacing `if (a.getBalance() >= x) a.setBalance(a.getBalance() - x)` with…', ['`a.withdraw(x)`', 'a public balance field', 'a static helper in the caller'], 0, 'The rule moves into the object that owns the data.'],
  ],
  cheat: ['Encapsulation = bundling + information hiding (Parnas 1972).', 'Fields `private` (and `final` when possible); widen access only on demand.', 'Invariant: ctor establishes, every public method preserves; check before you change.', 'Blind setters ≈ public fields. Name methods for intent: `withdraw`, `rename`.', 'Tell, don’t ask: the rule lives next to the data.', 'Copy mutable inputs (`List.copyOf`) and outputs (unmodifiable view or copy); `clone()` arrays.', 'Modules (9) export packages; JDK internals strongly encapsulated since 16/17.', 'Reflection can still reach private fields on the classpath: design tool, not security.'],
}),
'inheritance': lesson({
  min: 25,
  learn: ['Say exactly what a subclass inherits and what it does not (private members, constructors, statics)', 'Trace constructor chaining from `Object` down, including the implicit `super()` and its compile errors', 'Override correctly with `@Override` and extend behaviour with `super.method()`', 'Tell overriding from hiding: static methods and fields are chosen by the static type', 'Use `protected` without falling into its cross-package trap', 'Explain the fragile base class problem and why Java has no multiple class inheritance'],
  met: ['Levels', 'Overrides', 'Traps'],
  boxes: [['base', 'Superclass', 'layers', 'Vehicle'], ['sub', 'Subclass', 'code', 'Car extends Vehicle'], ['ctor', 'Constructor chain', 'route', 'super(…) runs first'], ['obj', 'One object', 'grid', 'all fields, all levels']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'ONE CAR OBJECT ON THE HEAP', c: ['Object part: header, class pointer → Car', 'Vehicle part: id="KA-01", trips=0', 'Car part: seats=4'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'What does `class Car extends Vehicle` actually give `Car`?',
      p: ['`extends` says two things at once. For the **type system**, a `Car` IS-A `Vehicle`: anywhere a `Vehicle` is expected, a `Car` is accepted. For the **implementation**, `Car` reuses `Vehicle`’s fields and methods without copying them. Both halves have rules, and most interview questions on inheritance probe the edges: what is not inherited, in which order constructors run, and when a method call is not what it looks like.',
        'This lesson builds a `Vehicle` and a `Car`, creates one `Car` and follows it through construction, overriding, `super` calls, static method hiding and `protected` access. It closes with the problems inheritance causes when a base class changes, which sets up composition later in this module.'],
      c: ['key', '`extends` gives a subtype relationship and implementation reuse in one keyword; both have sharp edges.'], on: ['base', 'sub'], f: [['sub', 'base', 'good', 'extends']], note: 'class Car extends Vehicle { … }   // Car IS-A Vehicle', m: ['2', '0', '0'] },
    { tag: 'THEORY', n: 'What is inherited', h: 'Theory: what a subclass inherits, and what it never does',
      p: ['By JLS 8.4.8, a class inherits the non-`private` methods and fields of its direct superclass that are accessible from its package, recursively up to `java.lang.Object`, the root of every class. A class has exactly **one** direct superclass: `extends A, B` does not compile. If you write no `extends`, the superclass is `Object`.',
        '**Not inherited**: `private` members (they still exist in the object, but `Car` code cannot name them), **constructors** (each class declares its own), and package-private members when the subclass sits in another package. `static` members are reachable through the subclass name, but there is one copy, owned by the declaring class, so `Car.count` and `Vehicle.count` are the same variable.'],
      table: [['Member of Vehicle', 'Usable in Car?', 'Note'], ['`public`/`protected` method or field', 'yes', 'inherited'], ['package-private', 'only if same package', 'inherited only then'], ['`private` field', 'no (but stored in the object)', 'use a protected/public method'], ['constructor', 'no', 'call it with `super(…)`'], ['`static` field', 'yes, same variable', 'one copy per declaring class']],
      c: ['tip', 'Every Java class has exactly one direct superclass; `Object` is the implicit default.'], on: ['base', 'sub'], note: 'class Car extends Vehicle   ·   class Vehicle  ≡  class Vehicle extends Object', m: ['3', '0', '0'] },
    { tag: 'CONCEPT', n: 'One object', h: 'One object, layered fields: private parent fields are there, just unreachable',
      p: ['`new Car("KA-01", 4)` allocates **one** object, not a `Car` wrapped around a separate `Vehicle`. Its layout holds the object header, then `Vehicle`’s fields, then `Car`’s fields. `trips` is `private` in `Vehicle`, yet every `Car` carries its own `trips` slot: `Car` code cannot write `trips`, but `Vehicle`’s inherited `drive()` method can, on this very object.',
        'This is why “private fields are not inherited” confuses people. The **name** is not inherited, so the subclass cannot access it; the **storage** is part of every instance. When a subclass needs the value, the base class offers a method (`trips()`), or a `protected` accessor if only subclasses should see it. HotSpot lays superclass fields first so a `Vehicle` method finds `trips` at the same offset in any subclass.'],
      c: ['key', 'A subclass object contains every field of every superclass, private ones included; it just cannot name the private ones.'], on: ['obj'], o: { mem: { c: ['Object part: header, class pointer → Car', 'Vehicle part: id="KA-01", trips=0', 'Car part: seats=4'], hl: [1] } }, note: 'Car obj = [header | Vehicle.id, Vehicle.trips | Car.seats]', m: ['3', '0', '0'] },
    { tag: 'CONCEPT', n: 'Ctor chain', h: 'Constructor chaining: every constructor starts by running its parent’s',
      p: ['A constructor’s first action is a call to another constructor: `this(…)` in the same class or `super(…)` in the parent. If you write neither, the compiler inserts `super()`. So `new Car(…)` runs `Object()` first, then `Vehicle(String)`, then `Car`’s body. Field initialisers of each class run right after its `super(…)` returns, before the rest of that constructor’s body.',
        'The implicit `super()` causes a classic compile error. If `Vehicle` declares only `Vehicle(String id)`, it has no no-arg constructor, and a `Car` constructor without an explicit `super(id)` fails with “constructor Vehicle in class Vehicle cannot be applied to given types”. Since Java 25 (JEP 513) statements that do not touch `this` may appear before `super(…)`, for example to validate arguments.'],
      table: [['Order', 'What runs'], ['1', '`Object()`'], ['2', '`Vehicle` field initialisers, then `Vehicle(String)` body'], ['3', '`Car` field initialisers, then `Car(String, int)` body'], ['4', 'reference returned to the caller']],
      c: ['warn', 'If the parent has no no-arg constructor, every child constructor must call `super(…)` explicitly.'], on: ['ctor'], f: [['sub', 'ctor', 'good', 'super(id)'], ['ctor', 'base', 'good', 'runs first']], o: { mem: { c: ['1. Object()', '2. Vehicle(id): prints Vehicle(KA-01)', '3. Car(id, seats): prints Car(4)'], hl: [1] } }, note: 'Car(String id, int s) { super(id); this.seats = s; }', m: ['3', '0', '1'] },
    { tag: 'PROBLEM', n: 'Ctor calls override', h: 'Calling an overridable method from a constructor sees a half-built object',
      p: ['Dispatch is dynamic even during construction. If `Base()` calls `describe()` and `Derived` overrides it, `Derived.describe()` runs while `Base`’s constructor is still executing, before `Derived`’s field initialisers have run. Every `Derived` field is still at its default: `null`, `0`, `false`. The override prints “null/0” and, worse, may throw a `NullPointerException`.',
        'Effective Java item 19 states the rule: constructors must not invoke overridable methods, directly or indirectly. Call only `private`, `static` or `final` methods from constructors. One subtle exception surprises people: a `final` field initialised with a compile-time constant (`final String name = "x"`) is a **constant variable**, inlined by the compiler, so even the early call sees `"x"`. Non-constant fields do not get that luck.'],
      c: ['warn', 'Never call an overridable method from a constructor: the subclass version runs before the subclass is initialised.'], bad: ['ctor'], on: ['sub'], o: { mem: { c: ['Base() calls describe() → Derived.describe()', 'Derived.name = null, size = 0 (initialisers not run yet)'], hl: [1] } }, note: 'Base sees: null/0   ·   Derived sees: derived/5', m: ['3', '1', '2'] },
    { tag: 'CONCEPT', n: 'Overriding', h: 'Overriding: same signature, a compatible contract, and `@Override` to prove it',
      p: ['A subclass **overrides** an inherited instance method by declaring one with the same name and parameter types. The rules (JLS 8.4.8.3) keep the subtype substitutable: the return type may be the same or a subtype (covariant), access may be **wider** but never narrower, and the method may not declare broader checked exceptions. Breaking any of these is a compile error.',
        'Always write `@Override`. It costs nothing and turns silent mistakes into errors: `public boolean equals(Car other)` looks like an override but is an **overload**, because the parameter type differs from `equals(Object)`. With `@Override` the compiler says “method does not override or implement a method from a supertype”. `private`, `static` and `final` methods cannot be overridden at all.'],
      table: [['Rule', 'Allowed', 'Not allowed'], ['Access', '`protected` → `public`', '`public` → `protected`'], ['Return type', '`Vehicle` → `Car` (covariant)', '`int` → `long`'], ['Checked exceptions', 'fewer or narrower', 'new or broader'], ['Modifiers', 'add `final`', 'override a `final`, `static` or `private` method']],
      c: ['tip', '`@Override` makes the compiler confirm you really override; use it on every override.'], on: ['sub', 'base'], f: [['sub', 'base', 'good', '@Override drive()']], note: '@Override void drive() { … }   // compile error if no matching inherited method', m: ['3', '1', '0'] },
    { tag: 'CONCEPT', n: 'super calls', h: 'Extend, do not copy: `super.method()` reuses the parent’s version',
      p: ['Inside an override, `super.drive()` calls the superclass implementation non-virtually (the bytecode is `invokespecial`), so you can add behaviour before or after it instead of duplicating it. `Car.drive()` prints a seatbelt check and then delegates; `Vehicle.drive()` still updates its private `trips` counter, which `Car` could never touch directly.',
        'There is no `super.super.method()`: a class talks only to its direct parent, and skipping a level would bypass the parent’s invariants. `super.field` reads a hidden parent field, and `super(…)` is the separate constructor call. Inside a nested class, `Outer.super.method()` reaches the outer class’s parent, and for interfaces `Iface.super.method()` picks a default method (next lessons).'],
      c: ['key', '`super.m()` calls the parent’s implementation directly; there is no way to skip to the grandparent.'], on: ['sub', 'base'], f: [['sub', 'base', 'good', 'super.drive()']], o: { mem: { c: ['Car.drive(): print [seatbelts]', 'super.drive() → Vehicle.drive(): trips++ (private, on this object)'], hl: [1] } }, note: '@Override void drive() { System.out.print("[seatbelts] "); super.drive(); }', m: ['3', '2', '0'] },
    { tag: 'PROBLEM', n: 'Hiding', h: 'Static methods and fields are hidden, not overridden',
      p: ['Declare `static String kind()` in both `Vehicle` and `Car` and you have **hiding**, not overriding. Static calls are bound at compile time to the **declared type** of the expression: with `Vehicle v = new Car(…)`, `v.kind()` calls `Vehicle.kind()`. The runtime class is ignored. That is why calling static methods through instances is legal but misleading; IDEs warn and you should write `Vehicle.kind()`.',
        'Fields behave the same way: a `Car` field named `id` would hide `Vehicle.id`, and `v.id` would read the `Vehicle` one because `v` is declared as `Vehicle`. The object then holds **two** `id` slots. You cannot put `@Override` on a static method, and declaring an instance method that “overrides” a static one, or the reverse, is a compile error.'],
      table: [['Member', 'Bound by', 'Example with `Vehicle v = new Car()`'], ['instance method', 'runtime class', '`v.describe()` → Car’s'], ['static method', 'declared type', '`v.kind()` → Vehicle’s'], ['field', 'declared type', '`v.id` → Vehicle’s']],
      c: ['warn', 'Only instance methods are dispatched on the runtime class; statics and fields follow the declared type.'], bad: ['sub'], on: ['base'], note: 'Vehicle v = new Car(…); v.kind() → "vehicle"   // static: declared type wins', m: ['3', '2', '1'] },
    { tag: 'PROBLEM', n: 'protected trap', h: 'The `protected` trap: cross-package access only through your own type',
      p: ['`protected` is wider than most people assume: it includes **package** access, so every class in `Vehicle`’s package can touch a protected field, subclass or not. Many teams discover this when a “subclass-only” hook is being called from an unrelated helper in the same package.',
        'It is also narrower than people assume across packages. JLS 6.6.2: code in `Car` (package `b`) may access a protected instance member of `Vehicle` (package `a`) only through a reference whose type is `Car` or a subclass of `Car`. `this.id` and `otherCar.id` compile; `someVehicle.id` does not, even inside `Car`, because that vehicle might be a `Truck`, and `Car` has no business with a `Truck`’s internals.'],
      table: [['Inside class Car (package b)', 'Compiles?'], ['`id` / `this.id`', 'yes'], ['`otherCar.id`', 'yes'], ['`someVehicle.id` (declared Vehicle)', 'no'], ['any class in package a: `v.id`', 'yes (package access)']],
      c: ['warn', 'Protected = package access + subclass access through the subclass’s own type; neither half is what people expect.'], bad: ['base'], on: ['sub'], note: 'package b; class Car extends a.Vehicle { void f(a.Vehicle v) { v.id …  } }   // error', m: ['3', '2', '2'] },
    { tag: 'CONCEPT', n: 'final', h: '`final` classes and methods: closing the extension point on purpose',
      p: ['A `final` class cannot be extended, and a `final` method cannot be overridden. `String`, `Integer` and the other wrappers, `LocalDate` and every record are final. For `String` this is a security and correctness guarantee: code that receives a `String` knows it is immutable, because no subclass could add mutable state or override `equals`.',
        'Effective Java item 19 says: design and document for inheritance, or else prohibit it. A class that was not designed for extension (no documented self-use, no protected hooks) should be `final` or have only private constructors with static factories. Java 17 sealed classes (lesson M09) add a middle ground: extension allowed, but only by the subclasses you list.'],
      c: ['tip', 'Make classes `final` unless you have designed and documented them for subclassing.'], on: ['base'], dim: ['sub'], v: 'Java 17: sealed as the middle ground', note: 'public final class String …   ·   class MyString extends String { }   // compile error', m: ['3', '2', '1'] },
    { tag: 'TRADE-OFF', n: 'Fragile base', h: 'The fragile base class: subclassing depends on the parent’s private habits',
      p: ['Effective Java item 18 shows the classic bug. `InstrumentedHashSet extends HashSet` counts insertions by overriding both `add` and `addAll`. After `addAll(List.of("a", "b", "c"))` the count is **6**, not 3, because `HashSet` inherits `addAll` from `AbstractCollection`, which calls `add` for each element, so each element is counted twice. Nothing in `HashSet`’s public API promised that self-use.',
        'The subclass depends on an implementation detail of its parent, and a future JDK could change that detail and silently break it again. That is the **fragile base class** problem: inheritance breaks encapsulation. The fix is composition: a `ForwardingSet` that holds a `Set` and delegates, counting in its own methods. You will build that in the composition lesson.'],
      c: ['key', 'Inheritance couples the subclass to the parent’s implementation, not just its API.'], bad: ['base', 'sub'], f: [['sub', 'base', 'bad', 'addAll → add (self-use)']], o: { mem: { c: ['addAll(a,b,c): count += 3', 'super.addAll → add(a), add(b), add(c): count += 3 again'], hl: [1] } }, note: 'InstrumentedHashSet.addAll(List.of("a","b","c")) → count == 6', m: ['3', '2', '2'], hub: [['sys', 'oop-principles']] },
    { tag: 'CONCEPT', n: 'From Object', h: 'What every class inherits from `java.lang.Object`',
      p: ['Every object inherits `equals(Object)` (identity by default), `hashCode()` (an identity hash), `toString()` (class name plus `@` plus hex hash), `getClass()` (final, returns the runtime class), `wait`/`notify`/`notifyAll` (final, for monitors), `clone()` (protected, works only if the class implements `Cloneable`) and `finalize()`.',
        '`finalize()` has been deprecated since Java 9 and deprecated for removal since Java 18 (JEP 421): it is unpredictable, slow and a security risk; use `try-with-resources` or `Cleaner` instead. Overriding `equals` obliges you to override `hashCode` (M07). `getClass()` is a final method, so it cannot be overridden, and it always reports the runtime class: `Vehicle v = new Car(…); v.getClass()` is `Car`.'],
      table: [['Method', 'Default behaviour', 'Override?'], ['`equals`', 'same object (`==`)', 'for value classes, with hashCode'], ['`hashCode`', 'identity hash', 'whenever equals is overridden'], ['`toString`', '`Car@1b6d3586`', 'almost always'], ['`getClass`', 'runtime class', 'final'], ['`clone`', 'protected, needs Cloneable', 'prefer copy constructors'], ['`finalize`', 'deprecated for removal (18)', 'never']],
      c: ['tip', '`getClass()` is final and always returns the runtime class, whatever the declared type.'], on: ['base'], v: 'Java 18: finalize deprecated for removal', note: 'v.getClass() → class Car   ·   v.getClass().getSuperclass() → class Vehicle', m: ['3', '2', '1'] },
    { tag: 'INTERVIEW', n: 'Why single', h: 'Interview: why does Java forbid multiple inheritance of classes?',
      p: ['If `C extends A, B` were allowed and both declared a field `x` and a method `m()`, which `x` does a `C` object hold, one or two? Which `m()` does `super.m()` call? And if `A` and `B` both extend `Base`, does `C` contain `Base`’s fields once or twice? C++ answers with virtual inheritance and explicit qualification; Java’s designers chose to avoid the **diamond of state** entirely.',
        'Java still has multiple inheritance of **type**: a class implements any number of interfaces. Since Java 8 it also has multiple inheritance of **behaviour** through default methods, and resolves conflicts with explicit rules (next lessons). What it never allows is inheriting instance fields from two parents, because that is where the ambiguity is hardest.'],
      c: ['key', 'Java allows many supertypes (interfaces) but one superclass, so there is never more than one parent providing instance fields.'], on: ['base', 'sub'], note: 'class C extends A, B { }   // error   ·   class C extends A implements I, J { }   // fine', m: ['3', '2', '0'] },
    { tag: 'RECAP', n: 'Rules', h: 'Recap: inheritance rules to keep at your fingertips',
      p: ['One direct superclass; `Object` at the root. Subclasses inherit accessible methods and fields, not constructors and not private members, although private fields live in every subclass object. Constructors chain upward with an explicit or implicit `super(…)`, and the parent’s constructor and initialisers finish before the child’s.',
        'Override instance methods with the same signature, `@Override`, equal or wider access, covariant return types and no broader checked exceptions. Static methods and fields are hidden and bound to the declared type. `protected` means package plus subclass-through-own-type. Do not call overridable methods in constructors, make classes `final` unless designed for extension, and expect fragile base class bugs when you subclass a concrete class you do not own.'],
      table: [['Topic', 'Rule'], ['Superclasses', 'exactly one, default Object'], ['Not inherited', 'constructors, private members'], ['Construction', 'Object → … → parent → child'], ['Override', 'same signature, @Override, wider access'], ['Static', 'hidden, declared type decides'], ['protected', 'package + subclass via own type'], ['Safety', 'no overridable calls in ctors; final by default']],
      c: ['key', 'Inherit for a true IS-A with a parent designed for it; otherwise make it final and compose.'], on: ['base', 'sub', 'ctor', 'obj'], f: [['sub', 'base', 'good', 'extends']], note: 'Object ← Vehicle ← Car   ·   super(…) first   ·   @Override always', m: ['3', '2', '0'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `class Vehicle {
    protected final String id;
    private int trips;                         // stored in every Car, but not accessible in Car

    Vehicle(String id) {
        System.out.println("Vehicle(" + id + ")");
        this.id = id;
    }

    void drive() {
        trips++;
        System.out.println(id + " drives (trip " + trips + ")");
    }

    static String kind() { return "vehicle"; }
    String describe() { return "Vehicle " + id; }
}

class Car extends Vehicle {
    private final int seats;

    Car(String id, int seats) {
        super(id);                             // Vehicle has no no-arg constructor
        System.out.println("Car(" + seats + ")");
        this.seats = seats;
    }

    @Override void drive() {
        System.out.print("[seatbelts] ");
        super.drive();                         // reuse, then extend
    }

    static String kind() { return "car"; }     // hides Vehicle.kind(), does not override it

    @Override String describe() { return super.describe() + " with " + seats + " seats"; }
}

public class Main {
    public static void main(String[] args) {
        Vehicle v = new Car("KA-01", 4);
        v.drive();
        v.drive();
        System.out.println(v.describe());
        System.out.println(Vehicle.kind() + " / " + Car.kind());
        System.out.println(v instanceof Car);
        System.out.println(v.getClass().getSuperclass().getSimpleName());
    }
}`, out: `Vehicle(KA-01)
Car(4)
[seatbelts] KA-01 drives (trip 1)
[seatbelts] KA-01 drives (trip 2)
Vehicle KA-01 with 4 seats
vehicle / car
true
Vehicle` },
  codes: [
    { title: 'JAVA', name: 'Main.java', note: 'The constructor trap: Base() calls an override before Derived’s fields are initialised.', src: `class Base {
    Base() {
        System.out.println("Base sees: " + describe());
    }
    String describe() { return "base"; }
}

class Derived extends Base {
    private String name = "derived";
    private int size = 5;

    Derived() {
        System.out.println("Derived sees: " + describe());
    }

    @Override String describe() { return name + "/" + size; }
}

public class Main {
    public static void main(String[] args) {
        new Derived();
    }
}`, out: `Base sees: null/0
Derived sees: derived/5` },
    { title: 'JAVA', name: 'Main.java', note: 'Effective Java item 18: the fragile base class, reproduced.', src: `import java.util.*;

class InstrumentedHashSet<E> extends HashSet<E> {
    private int addCount = 0;

    @Override public boolean add(E e) {
        addCount++;
        return super.add(e);
    }

    @Override public boolean addAll(Collection<? extends E> c) {
        addCount += c.size();
        return super.addAll(c);                // AbstractCollection.addAll calls add() per element
    }

    int addCount() { return addCount; }
}

public class Main {
    public static void main(String[] args) {
        InstrumentedHashSet<String> s = new InstrumentedHashSet<>();
        s.addAll(List.of("a", "b", "c"));
        System.out.println("size " + s.size() + ", counted " + s.addCount());
    }
}`, out: `size 3, counted 6` },
  ],
  quiz: [
    ['`Vehicle` declares only `Vehicle(String id)`. What happens with `class Car extends Vehicle { Car() { } }`?', ['It compiles and passes null', 'Compile error: the implicit super() has no matching constructor', 'Runtime error'], 1, 'The compiler inserts super(), and Vehicle has no no-arg constructor.'],
    ['`Vehicle v = new Car();` Both declare `static String kind()`. What does `v.kind()` call?', ['Car.kind()', 'Vehicle.kind()', 'It does not compile'], 1, 'Static methods are hidden and bound to the declared type.'],
    ['Why does `InstrumentedHashSet.addAll` count 6 for 3 elements?', ['HashSet stores duplicates', 'The inherited addAll calls the overridden add for each element', 'addAll is called twice'], 1, 'Self-use inside the parent makes the override count each element twice.'],
  ],
  cheat: ['One superclass; default `Object`. Interfaces give extra supertypes.', 'Not inherited: constructors, private members (but private fields are stored in the object).', 'Ctor chain: `this(…)` or `super(…)` first; implicit `super()` needs a no-arg parent ctor.', 'Order: Object → parent initialisers + body → child initialisers + body.', 'No overridable calls from ctors: subclass fields are still defaults.', 'Override: same signature, `@Override`, access ≥, covariant return, no broader checked exceptions.', 'Static methods and fields are hidden: declared type decides. `super.super` does not exist.', 'protected = package + subclass via own type. Final by default; fragile base class → compose.'],
}),
'polymorphism': lesson({
  min: 25,
  learn: ['Split every call into two decisions: the compiler picks the signature, the JVM picks the body', 'Resolve overloads by hand: the three phases and “most specific”', 'Explain dynamic dispatch with `invokevirtual`, vtables and itables', 'Know how the JIT removes the cost: class hierarchy analysis and inline caches', 'Use covariant return types and recognise the bridge methods behind them', 'List what is not polymorphic: fields, static methods, private methods, overload choice'],
  met: ['Static type', 'Runtime class', 'Dispatch'],
  boxes: [['call', 'Call site', 'code', 's.area()'], ['javac', 'javac', 'tool', 'picks the signature'], ['jvm', 'JVM dispatch', 'bolt', 'picks the body'], ['vt', 'vtable', 'grid', 'one table per class']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'STATIC TYPE vs RUNTIME CLASS', c: ['Shape s → Circle#1', 'compile: Shape.area()   ·   run: Circle.area()'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'In `Shape s = new Circle(2); s.area();`, who decides which `area` runs, and when?',
      p: ['Two different decisions hide in that one call. At **compile time** `javac` looks only at the declared type `Shape`, checks that `Shape` has an `area()` method, and records the exact signature in the bytecode. At **run time** the JVM looks at the actual object, a `Circle`, and runs `Circle`’s body. The variable’s type limits what you may call; the object’s class decides what happens.',
        'Getting this split right answers most polymorphism interview questions: why overloading does not dispatch on the runtime type, why fields and static methods ignore the object, and how a virtual call stays as fast as a direct one. We will follow one call from source to bytecode to the vtable and into the JIT.'],
      c: ['key', 'The compiler chooses the method signature from the static type; the JVM chooses the implementation from the runtime class.'], on: ['call', 'javac', 'jvm'], f: [['call', 'javac', 'good', 'compile'], ['javac', 'jvm', 'good', 'run']], note: 'Shape s = new Circle(2);   s.area();   // signature: Shape.area()  body: Circle.area()', m: ['Shape', 'Circle', '1'] },
    { tag: 'THEORY', n: 'Three kinds', h: 'Theory: three kinds of polymorphism',
      p: ['**Subtype polymorphism** (also called inclusion or runtime polymorphism) is one call working on objects of many classes through a common supertype: `shape.area()` for circles and squares. **Ad-hoc polymorphism** is overloading: one name, several methods chosen by argument types at compile time, such as `println(int)` and `println(String)`. **Parametric polymorphism** is generics: one `List<T>` written once for every `T`.',
        'In Java interviews, “polymorphism” usually means the first kind, and “compile-time vs runtime polymorphism” means overloading vs overriding. Strictly, overloading is only a naming convenience: the compiler turns each overload into a different method, and nothing is decided at run time. Generics are erased (M11), so they are also resolved by the compiler.'],
      table: [['Kind', 'Java feature', 'Decided'], ['Subtype', 'overriding + dynamic dispatch', 'run time'], ['Ad-hoc', 'overloading', 'compile time'], ['Parametric', 'generics', 'compile time (erasure)']],
      c: ['tip', 'When an interviewer says “runtime polymorphism”, they mean overriding with dynamic dispatch.'], on: ['javac', 'jvm'], note: 'overriding = runtime   ·   overloading = compile time   ·   generics = compile time', m: ['Shape', 'Circle', '1'] },
    { tag: 'CONCEPT', n: 'Two types', h: 'Static type vs runtime class: what you may call vs what runs',
      p: ['Every expression has a **static type** known to the compiler: `Shape s` has static type `Shape` forever. Every object has a **runtime class**, fixed at `new`: the object is a `Circle` for its whole life. A variable of type `Shape` may hold a `Circle`, a `Square` or `null` over time, but the objects themselves never change class.',
        'The compiler allows only members of the static type: `s.radius()` does not compile even when `s` holds a `Circle`, because the compiler cannot prove it will. You narrow the static type with a cast `((Circle) s).radius()` (checked at run time, `ClassCastException` if wrong) or, better, a pattern `if (s instanceof Circle c) c.radius()` (Java 16). Upcasts (`Shape s = circle`) are implicit and always safe.'],
      c: ['key', 'The static type decides what compiles; the runtime class decides what runs.'], on: ['call'], o: { mem: { c: ['Shape s → Circle#1', 's.radius()  → compile error: Shape has no radius()'], hl: [1] } }, note: 'Shape s = new Circle(2);   s.radius();  // error   ·   ((Circle) s).radius()  // ok', m: ['Shape', 'Circle', '0'] },
    { tag: 'CONCEPT', n: 'Overloads', h: 'Overload resolution: three phases, then the most specific method',
      p: ['When several methods share a name, `javac` picks one using only the **static** types of the arguments (JLS 15.12.2). Phase 1 tries methods applicable without boxing or varargs. Only if none fits, phase 2 allows boxing and unboxing. Only then does phase 3 allow varargs. Among the applicable methods of the first successful phase, it picks the **most specific**: the one whose parameter types are subtypes of the others’.',
        'That explains classic puzzles. With `f(long)` and `f(Integer)`, `f(5)` calls `f(long)`: widening wins in phase 1, before boxing is tried. With `f(Object)` and `f(String)`, `f(null)` calls `f(String)`, the more specific one; add `f(Integer)` and `f(null)` becomes ambiguous and does not compile. Varargs `f(int...)` is the last resort.'],
      table: [['Phase', 'Allowed conversions', 'Example winner for f(5)'], ['1', 'widening, subtyping', '`f(long)`'], ['2', '+ boxing/unboxing', '`f(Integer)`'], ['3', '+ varargs', '`f(int...)`']],
      c: ['warn', 'Overloads are chosen from the declared argument types at compile time, and widening beats boxing beats varargs.'], on: ['javac'], dim: ['jvm'], note: 'f(long) vs f(Integer): f(5) → f(long)   ·   f(Object) vs f(String): f(null) → f(String)', m: ['Shape', 'Circle', '0'] },
    { tag: 'PROBLEM', n: 'Overload ≠ dispatch', h: 'Overloading does not look at the runtime type of an argument',
      p: ['`Object o = "hello"; print(o);` with overloads `print(Object)` and `print(String)` calls `print(Object)`. The compiler saw `Object` and baked `print(Ljava/lang/Object;)V` into the bytecode; the JVM never reconsiders. Java dispatches dynamically on **one** thing only: the receiver object, the one before the dot. It is a **single-dispatch** language.',
        'Mix the two and you get the puzzle in the second code tab: `FancyPrinter` overrides only `print(Object)`. `p.print(o)` with `Object o` runs `FancyPrinter.print(Object)` (overload by static type, then override by receiver), but `p.print("hello")` runs `Printer.print(String)`. When you need behaviour that depends on the argument’s runtime class too, use the **Visitor** pattern (double dispatch) or a pattern-matching `switch` (Java 21).'],
      c: ['warn', 'Java dispatches on the receiver only; argument types select overloads at compile time.'], bad: ['jvm'], on: ['javac'], o: { mem: { c: ['Object o → String#1', 'print(o) → print(Object): chosen by javac, not by the String'], hl: [1] } }, note: 'Object o = "hello"; p.print(o);   // print(Object), even though o holds a String', m: ['Object', 'String', '1'] },
    { tag: 'CONCEPT', n: 'invokevirtual', h: 'Dynamic dispatch: what `invokevirtual` does at run time',
      p: ['`s.area()` compiles to `invokevirtual Shape.area:()D`. At run time the JVM takes the receiver object from the operand stack, reads its class pointer from the object header, and looks for `area()D` starting in that class (`Circle`) and walking up through superclasses until it finds a non-abstract implementation. If `s` is `null`, the result is a `NullPointerException` before any lookup.',
        'Other call instructions do not dispatch. `invokestatic` calls a static method directly. `invokespecial` calls constructors, `private` methods (before Java 11) and `super.m()` directly. `invokeinterface` dispatches like `invokevirtual` but for interface types. `invokedynamic` links a call site through a bootstrap method (lambdas, string concatenation). Since Java 11 (nestmates, JEP 181) private methods may be called with `invokevirtual` too, but they are still never overridden.'],
      table: [['Instruction', 'Used for', 'Dispatch?'], ['`invokevirtual`', 'instance methods via a class type', 'yes'], ['`invokeinterface`', 'methods via an interface type', 'yes'], ['`invokespecial`', 'constructors, `super.m()`', 'no'], ['`invokestatic`', 'static methods', 'no'], ['`invokedynamic`', 'lambdas, string concat', 'linked at first call']],
      c: ['key', 'invokevirtual finds the method in the receiver’s runtime class, then its superclasses.'], on: ['jvm'], f: [['javac', 'jvm', 'good', 'invokevirtual Shape.area']], note: 'aload_1; invokevirtual #7 // Method Shape.area:()D', m: ['Shape', 'Circle', '1'] },
    { tag: 'THEORY', n: 'vtables', h: 'Theory: vtables and itables make the lookup a table index',
      p: ['Walking up the hierarchy on every call would be slow, so HotSpot precomputes a **virtual method table** (vtable) for each class when it is linked. Slot *k* holds the method that `Shape.area` maps to in that class. A subclass copies its parent’s vtable, **overwrites** the slots it overrides and appends new methods. A virtual call becomes: load the class pointer, load the method at slot *k*, jump. Two loads and an indirect call.',
        'Interfaces cannot use fixed slots, because a class implements many interfaces in any order. HotSpot gives each class **itables**: per interface, a table of its methods; `invokeinterface` first finds the right interface table, then the slot, so it is slightly slower before the JIT steps in. `final`, `private` and `static` methods need no vtable slot dispatch at all.'],
      table: [['Class', 'vtable slot 5: area()', 'slot 6: scaled()'], ['Shape', 'abstract', '`Shape.scaled`'], ['Circle', '`Circle.area`', '`Circle.scaled`'], ['Square', '`Square.area`', '`Shape.scaled` (inherited)']],
      c: ['tip', 'Overriding replaces a vtable slot; inheriting leaves the parent’s method in it.'], on: ['vt', 'jvm'], f: [['jvm', 'vt', 'good', 'slot k']], o: { mem: { c: ['Circle vtable: [ …, area → Circle.area, scaled → Circle.scaled ]', 'Square vtable: [ …, area → Square.area, scaled → Shape.scaled ]'], hl: [0] } }, note: 'receiver.klass → vtable[k] → jump', m: ['Shape', 'Circle', '2'] },
    { tag: 'CONCEPT', n: 'JIT', h: 'The JIT usually removes the virtual call entirely',
      p: ['HotSpot’s C2 compiler uses **class hierarchy analysis** (CHA): if only one loaded class implements `area()`, the call is treated as direct and inlined, with a dependency recorded so the code is deoptimised if a new subclass is loaded later. Where CHA cannot help, **inline caches** profile the receivers actually seen at a call site.',
        'A **monomorphic** site (one receiver class) becomes a class check plus inlined code. A **bimorphic** site (two classes) gets two checks. A **megamorphic** site (three or more in C2’s profile) falls back to the vtable or itable call and cannot inline. The lesson: do not avoid interfaces or overriding for speed, and do not add `final` purely for performance; design first, measure with a profiler if a hot loop really sees many classes.'],
      table: [['Call site sees', 'Name', 'Cost after JIT'], ['1 class', 'monomorphic', 'check + inlined body'], ['2 classes', 'bimorphic', 'two checks, both inlined'], ['3+ classes', 'megamorphic', 'table call, no inlining']],
      c: ['tip', 'Virtual calls are almost free after JIT warm-up unless a single hot call site sees many receiver classes.'], on: ['jvm'], dim: ['vt'], note: 'monomorphic → inline   ·   bimorphic → 2 checks   ·   megamorphic → vtable call', m: ['Shape', 'Circle', '1'] },
    { tag: 'CONCEPT', n: 'Covariant', h: 'Covariant return types and the bridge methods behind them',
      p: ['Since Java 5 an override may narrow its return type: `Shape scaled(double k)` in `Shape` can be overridden by `Circle scaled(double k)` in `Circle`. Callers that hold a `Circle` get a `Circle` back with no cast (`Circle bigger = circle.scaled(3)`), while code that holds a `Shape` still gets a `Shape`. `clone()` overrides commonly use this to return their own type.',
        'The JVM, however, identifies methods by name **and** full descriptor including the return type, so `scaled(D)LCircle;` would not override `scaled(D)LShape;` at the bytecode level. `javac` therefore generates a synthetic **bridge method** `Shape scaled(double)` in `Circle` that calls the `Circle` version. You can see it with `javap -p` or reflection (`Method.isBridge()`). Generics use the same trick after erasure.'],
      c: ['tip', 'A covariant override saves callers a cast; javac adds a bridge method so the JVM sees a true override.'], on: ['javac', 'vt'], v: 'Java 5', o: { mem: { c: ['Circle.scaled(double): Circle   // your method', 'Circle.scaled(double): Shape   // synthetic bridge → calls the one above'], hl: [1] } }, note: '@Override Circle scaled(double k) { return new Circle(r * k); }', m: ['Shape', 'Circle', '1'] },
    { tag: 'PROBLEM', n: 'Not polymorphic', h: 'What is not polymorphic: fields, statics and private methods',
      p: ['Only overridable **instance methods** dispatch. A field with the same name in a subclass **hides** the parent’s field, and the static type of the reference picks which one you read. A static method with the same signature **hides** the parent’s, bound by the static type. A `private` method is invisible to subclasses, so a subclass method with the same signature is a brand-new method, not an override.',
        'The private case bites in template-like code: if `Base.run()` calls private `step()`, it always calls `Base.step()`, even when the object is a `Sub` that declares its own `step()`. Make the hook `protected` (or package-private) and annotate the subclass method with `@Override` so the compiler checks it. On fields, the safe answer is simple: keep them private and expose behaviour through methods.'],
      table: [['Member', 'Polymorphic?', 'Chosen by'], ['instance method (non-private)', 'yes', 'runtime class'], ['field', 'no (hidden)', 'static type'], ['static method', 'no (hidden)', 'static type'], ['private method', 'no (not inherited)', 'the declaring class'], ['overload choice', 'no', 'argument static types']],
      c: ['warn', 'If `@Override` will not compile on a method, it is not overriding, and calls will not dispatch to it.'], bad: ['vt'], on: ['javac'], note: 'Base.run() { step(); }  private void step()   // Sub.step() is never called from run()', m: ['Base', 'Sub', '0'] },
    { tag: 'CASE', n: 'Kill the switch', h: 'Case: replace a type switch with polymorphism',
      p: ['A billing system has `if (s.type == CIRCLE) … else if (s.type == SQUARE) …` in `area()`, `perimeter()`, `draw()` and `export()`. Adding a triangle means finding and editing every one of those chains, and missing one is a silent bug. Replace the `type` field with subclasses that each override the operations: adding `Triangle` is now one new class, and the compiler forces it to implement every abstract method.',
        'This is the **open/closed principle**: open for extension (new subclasses), closed for modification (existing callers unchanged). The trade-off flips when the set of types is fixed but operations keep growing: then each new operation touches every class. Java 21 offers the other side cleanly with sealed types and exhaustive pattern-matching `switch`, covered in M09. Know both and pick by which axis changes more often.'],
      c: ['key', 'Polymorphism makes adding a type cheap; pattern matching over a sealed hierarchy makes adding an operation cheap.'], on: ['vt', 'jvm'], o: { mem: { c: ['before: switch (s.type) in area, perimeter, draw, export', 'after: Circle.area(), Square.area(), Triangle.area() …'], hl: [1] } }, note: 'shapes.forEach(s -> total += s.area());   // no switch, no casts', m: ['Shape', 'Triangle', '1'], hub: [['sys', 'solid-principles']] },
    { tag: 'INTERVIEW', n: 'The answer', h: 'Interview: “compile-time vs runtime polymorphism”',
      p: ['A strong answer: compile-time polymorphism is method overloading, resolved by `javac` from the static argument types in three phases (exact/widening, boxing, varargs) and the most-specific rule. Runtime polymorphism is method overriding: the call compiles against the static type, and `invokevirtual` or `invokeinterface` selects the implementation from the receiver’s runtime class through the vtable or itable.',
        'Then add the details that show depth: Java is single-dispatch, so argument runtime types never affect the choice (Visitor or pattern matching for double dispatch). Fields, static methods and private methods are not polymorphic. Covariant returns are legal and use bridge methods. The JIT inlines monomorphic and bimorphic sites, so virtual calls are cheap in practice.'],
      c: ['tip', 'Mention single dispatch and the JIT’s inline caches: they separate a memorised answer from an understood one.'], on: ['javac', 'jvm', 'vt'], note: 'overloading: javac, static types   ·   overriding: JVM, receiver class', m: ['Shape', 'Circle', '1'] },
    { tag: 'CODE', n: 'Run it', h: 'Read the code: dispatch, overloads and a covariant return in one program',
      p: ['The first program loops over a `List<Shape>` and calls `area()`: one call site, two implementations, chosen per element. It then calls an overloaded `kind(…)` three ways: with a `Shape` variable holding a `Circle` (prints “Shape”), with a cast (prints “Circle”), and shows `scaled` returning `Circle` with no cast needed.',
        'The second program mixes overloading and overriding on the same name. Predict each line before you run it: the compiler chooses `print(Object)` or `print(String)` from the argument’s declared type, then the JVM chooses `Printer` or `FancyPrinter` from the receiver. Only `print(Object)` was overridden, so only that overload ever reaches `FancyPrinter`.'],
      c: ['tip', 'For each call, write down the overload javac picks, then the class whose body runs.'], on: ['call', 'javac', 'jvm'], f: [['call', 'javac', 'good', 'overload'], ['javac', 'jvm', 'good', 'override']], note: 'p.print(o) → Fancy/Object   ·   p.print("hello") → Printer/String', m: ['Printer', 'FancyPrinter', '1'] },
    { tag: 'RECAP', n: 'Rules', h: 'Recap: who decides what',
      p: ['Every call is decided twice. The compiler uses static types to check that the method exists and to choose among overloads (widening, then boxing, then varargs, then most specific). The JVM uses the receiver’s runtime class to choose among overrides, through vtables for classes and itables for interfaces, and the JIT turns monomorphic and bimorphic sites into inlined code.',
        'Fields, static methods, private methods and overload choice are not polymorphic. Covariant returns let overrides narrow the return type, backed by bridge methods. Replace type switches with overriding when new types are frequent; use sealed types and pattern matching when new operations are frequent.'],
      table: [['Question', 'Answer'], ['Which overload?', 'javac, static argument types'], ['Which override?', 'JVM, receiver’s runtime class'], ['Dispatch on arguments?', 'never (single dispatch)'], ['Fields / statics?', 'hidden, static type'], ['Private method?', 'never overridden'], ['Cost?', 'vtable slot; JIT inlines 1–2 classes']],
      c: ['key', 'Static types pick signatures; runtime classes pick bodies; only the receiver is dispatched on.'], on: ['call', 'javac', 'jvm', 'vt'], f: [['call', 'javac', 'good', 'signature'], ['javac', 'jvm', 'good', 'body']], note: 'javac: what may be called and which overload   ·   JVM: which override', m: ['Shape', 'Circle', '1'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.util.*;

abstract class Shape {
    abstract double area();
    Shape scaled(double k) { return this; }
    String name() { return getClass().getSimpleName(); }
}

class Circle extends Shape {
    final double r;
    Circle(double r) { this.r = r; }
    @Override double area() { return Math.PI * r * r; }
    @Override Circle scaled(double k) { return new Circle(r * k); }   // covariant return
}

class Square extends Shape {
    final double side;
    Square(double side) { this.side = side; }
    @Override double area() { return side * side; }
}

public class Main {
    static String kind(Object o) { return "Object"; }
    static String kind(Shape s) { return "Shape"; }
    static String kind(Circle c) { return "Circle"; }

    static double round2(double x) { return Math.round(x * 100) / 100.0; }

    public static void main(String[] args) {
        List<Shape> shapes = List.of(new Circle(1), new Square(2));
        for (Shape s : shapes) {
            System.out.println(s.name() + " " + round2(s.area()));   // dispatch on each object
        }
        Shape s = new Circle(2);
        System.out.println(kind(s));                 // overload chosen from the static type Shape
        System.out.println(kind((Circle) s));
        Circle bigger = new Circle(1).scaled(3);     // no cast thanks to the covariant return
        System.out.println(round2(bigger.area()));
    }
}`, out: `Circle 3.14
Square 4.0
Shape
Circle
28.27` },
  codes: [
    { title: 'JAVA', name: 'Main.java', note: 'Overloading meets overriding: predict each line first.', src: `class Printer {
    void print(Object o) { System.out.println("Printer/Object"); }
    void print(String s) { System.out.println("Printer/String"); }
}

class FancyPrinter extends Printer {
    @Override void print(Object o) { System.out.println("Fancy/Object"); }
}

public class Main {
    public static void main(String[] args) {
        Printer p = new FancyPrinter();
        Object o = "hello";
        p.print(o);            // overload: print(Object) (static type), override: FancyPrinter
        p.print("hello");      // overload: print(String); FancyPrinter does not override it
        p.print((String) o);
        p.print(null);         // most specific applicable overload: print(String)
    }
}`, out: `Fancy/Object
Printer/String
Printer/String
Printer/String` },
  ],
  quiz: [
    ['`Object o = "x";` with overloads `f(Object)` and `f(String)`, which runs for `f(o)`?', ['f(String)', 'f(Object)', 'Ambiguous'], 1, 'Overloads are chosen from the static type Object at compile time.'],
    ['What does a subclass do to its vtable when it overrides a method?', ['Adds a second entry', 'Overwrites the inherited slot with its own method', 'Nothing; vtables are per object'], 1, 'Same slot index, new target: that is what makes dispatch a table lookup.'],
    ['Which of these is polymorphic (dispatched on the runtime class)?', ['A static method', 'A field', 'A non-private instance method'], 2, 'Only overridable instance methods are dispatched dynamically.'],
  ],
  cheat: ['Two decisions: javac picks signature (static types), JVM picks body (receiver class).', 'Overload phases: widening/subtyping → boxing → varargs; then most specific. `f(null)` picks the most specific.', 'Java is single-dispatch: argument runtime types never choose the method (use Visitor or pattern switch).', '`invokevirtual`/`invokeinterface` dispatch; `invokespecial`/`invokestatic` do not.', 'vtable per class: override = overwrite slot. itables for interfaces.', 'JIT: CHA + inline caches → mono/bimorphic sites inlined; megamorphic = table call.', 'Covariant returns (Java 5) via synthetic bridge methods.', 'Not polymorphic: fields, static methods, private methods.'],
}),
'abstraction-abstract-classes': lesson({
  min: 22,
  learn: ['Define abstraction as choosing what matters and hiding the rest, at every level from method to module', 'State the rules of abstract classes and the illegal modifier combinations', 'Use constructors and state in an abstract class to enforce rules for every subclass', 'Write a template method: a `final` skeleton with abstract steps and optional hooks', 'Recognise the pattern in the JDK: `AbstractList`, `InputStream`, `HttpServlet`', 'Weigh template method (inheritance) against strategy (composition and lambdas)'],
  met: ['Abstract', 'Concrete', 'Hooks'],
  boxes: [['abs', 'Abstract class', 'layers', 'partial implementation'], ['tmpl', 'Template method', 'route', 'final skeleton'], ['hook', 'Steps & hooks', 'gear', 'subclass fills in'], ['impl', 'Concrete class', 'code', 'can be instantiated']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'render() SKELETON', c: ['1. header (fixed)', '2. rows() (abstract: subclass must supply)', '3. formatRow(row) (hook: default “- row”)', '4. footer() (hook: default “(end)”)'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Every report has a header, rows and a footer. How do you share the skeleton but vary the rows?',
      p: ['A reporting module prints sales reports, audit reports and quick one-off reports. All of them print a title banner, then one line per row, then a footer, in that order. Only the rows differ every time, and a few reports want a different row format or footer. Copy-pasting the skeleton into each class guarantees that one day the order drifts in one of them.',
        'An **abstract class** lets you write the shared part once, leave named holes for the parts that differ, and forbid anyone from creating an incomplete object. Combined with a `final` skeleton method, it becomes the **template method** pattern. This lesson covers the rules of abstract classes, the pattern, its hooks, the JDK classes built on it, and when a lambda-based strategy is the better tool.'],
      c: ['key', 'An abstract class is a partially written class: shared code plus named holes that subclasses must fill.'], on: ['abs', 'impl'], f: [['impl', 'abs', 'good', 'extends']], note: 'abstract class Report { final String render() { … rows() … } abstract List<String> rows(); }', m: ['1', '2', '2'] },
    { tag: 'THEORY', n: 'Abstraction', h: 'Theory: abstraction means choosing what matters',
      p: ['**Abstraction** is modelling only what a caller needs and leaving out everything else. A method name like `render()` is an abstraction over twenty lines; a type like `List` is an abstraction over arrays and linked nodes; a module’s exported packages abstract over its internals. Good abstractions have a small surface, a clear contract and no leaks: callers should not need to know how it works to use it correctly.',
        'Java offers two language tools for type-level abstraction. An **interface** declares what a type can do and, since Java 8, can carry default behaviour but no instance state. An **abstract class** can declare the same contract and also hold fields, constructors and partially finished logic. The next lessons compare them in depth; this one focuses on the abstract class.'],
      c: ['tip', 'An abstraction is good when callers can use it correctly without reading its implementation.'], on: ['abs'], note: 'List (what)  ·  AbstractList (partly how)  ·  ArrayList (all of how)', m: ['1', '2', '2'], hub: [['sys', 'oop-principles']] },
    { tag: 'CONCEPT', n: 'The rules', h: 'The rules of `abstract`',
      p: ['A class marked `abstract` **cannot be instantiated**: `new Report("x")` is a compile error. It may contain anything a normal class can: fields, constructors, static members, concrete methods, nested types. It may also declare **abstract methods**: a signature with no body, ending in `;`. A class that declares or inherits an abstract method without implementing it **must** itself be declared abstract.',
        'A concrete subclass must implement every inherited abstract method, or be abstract itself. An abstract class with **no** abstract methods is legal and sometimes useful: it says “extend me, do not use me directly”, as many framework base classes do. Abstract classes can also extend concrete classes and override a concrete method with an abstract one, forcing their subclasses to re-implement it.'],
      table: [['Can an abstract class…', 'Answer'], ['be instantiated with `new`?', 'no (only via a subclass, incl. anonymous)'], ['have constructors?', 'yes, called through `super(…)`'], ['have fields and concrete methods?', 'yes'], ['have zero abstract methods?', 'yes'], ['have `main` or `static` methods?', 'yes'], ['be `final`?', 'no']],
      c: ['key', 'Abstract = cannot be instantiated; any class with an unimplemented abstract method must be abstract.'], on: ['abs'], bad: ['impl'], note: 'new Report("x");   // error: Report is abstract; cannot be instantiated', m: ['1', '0', '0'] },
    { tag: 'CONCEPT', n: 'Illegal combos', h: 'Modifiers that cannot go with `abstract`',
      p: ['`abstract` promises “a subclass will supply this”, so any modifier that makes overriding impossible contradicts it. `abstract final` (class or method): final forbids the subclass that abstract requires. `abstract private` method: a private method is invisible to subclasses, so nobody could implement it. `abstract static` method: static methods are not overridden, only hidden, so there is nothing to dispatch to.',
        'Some combinations are fine. An abstract method may be `public`, `protected` or package-private; `protected abstract` is the usual choice for template steps that callers should not invoke directly. An abstract method may declare `throws` clauses, and implementations may throw less. `synchronized` and `native` also make no sense on a method without a body and are rejected.'],
      table: [['Combination', 'Legal?', 'Why'], ['`abstract final`', 'no', 'final forbids the required subclass/override'], ['`abstract private` method', 'no', 'subclasses cannot see it'], ['`abstract static` method', 'no', 'statics are hidden, not overridden'], ['`protected abstract` method', 'yes', 'the usual template step'], ['abstract class with a constructor', 'yes', 'runs via super(…)']],
      c: ['warn', '`abstract` combined with `final`, `private` or `static` on a method is a compile error.'], bad: ['hook'], on: ['abs'], note: 'private abstract void step();   // error: illegal combination of modifiers', m: ['1', '0', '0'] },
    { tag: 'CONCEPT', n: 'Constructors', h: 'Constructors in an abstract class enforce rules for every subclass',
      p: ['An abstract class cannot be instantiated, yet its constructor runs every time a subclass is: each subclass constructor calls `super(…)` first. That makes the abstract constructor the one place to validate and store state common to all subclasses. `Report(String title)` can reject a null title once, and no subclass can skip it, because every constructor chain passes through it.',
        'Declare such constructors `protected`: only subclasses can call them anyway, and the modifier documents that. Fields set there can be `private final`, so subclasses read them through methods and cannot break them. This is a key practical difference from interfaces, which have no constructors and no instance fields, so they cannot enforce any construction-time rule.'],
      c: ['tip', 'Put shared validation in a `protected` constructor of the abstract class: every subclass must pass through it.'], on: ['abs', 'impl'], f: [['impl', 'abs', 'good', 'super(title)']], o: { mem: { c: ['new SalesReport() → SalesReport() → super("Sales")', 'Report(title): requireNonNull, this.title = title'], hl: [1] } }, note: 'protected Report(String title) { this.title = Objects.requireNonNull(title); }', m: ['1', '2', '0'] },
    { tag: 'CONCEPT', n: 'Template method', h: 'The template method: a final skeleton that calls the steps',
      p: ['The Gang of Four describes the **template method** as defining the skeleton of an algorithm in a base-class method and deferring some steps to subclasses. `render()` is the template: it writes the banner, loops over `rows()`, formats each with `formatRow(row)` and appends `footer()`. Subclasses never write a loop or a banner; they only supply the pieces.',
        'Mark the template `final`. Otherwise a subclass may override `render()` itself and skip or reorder steps, which is exactly what the pattern exists to prevent. The inversion is important: the base class calls the subclass (“don’t call us, we’ll call you”, the **Hollywood principle**), so control flow stays in one place. Frameworks use this everywhere: Spring’s `JdbcTemplate` and `AbstractController` began as template methods.'],
      c: ['key', 'Make the template method `final` and the steps `protected`: subclasses fill holes, they do not rewrite the algorithm.'], on: ['tmpl', 'hook'], f: [['tmpl', 'hook', 'good', 'calls steps']], o: { mem: { c: ['1. header (fixed)', '2. rows() (abstract: subclass must supply)', '3. formatRow(row) (hook: default “- row”)', '4. footer() (hook: default “(end)”)'], hl: [1] } }, note: 'public final String render() { header; for (row : rows()) formatRow(row); footer(); }', m: ['1', '2', '2'] },
    { tag: 'CONCEPT', n: 'Hooks', h: 'Abstract steps say “must”; hooks say “may”',
      p: ['A template has two kinds of step. An **abstract step** (`rows()`) has no sensible default, so every subclass must implement it, and the compiler enforces that. A **hook** (`formatRow`, `footer`) has a default body, often empty or trivial, and a subclass overrides it only when it wants different behaviour. `AuditReport` overrides both hooks; `SalesReport` overrides neither.',
        'Choose deliberately. Too many abstract steps make every subclass long and repetitive. Too many hooks make the base class hard to reason about, because any of them might be changed. Name hooks for when they run (`beforeRows`, `afterRow`) and document what the default does; Effective Java calls this documenting **self-use**, which is mandatory once a class is designed for extension.'],
      table: [['Step', 'Kind', 'Default'], ['`rows()`', 'abstract (must)', 'none'], ['`formatRow(row)`', 'hook (may)', '`"- " + row`'], ['`footer()`', 'hook (may)', '`"(end)"`']],
      c: ['tip', 'Use an abstract method when there is no sensible default, and a hook when most subclasses are happy with one.'], on: ['hook'], note: 'protected abstract List<String> rows();   protected String footer() { return "(end)"; }', m: ['1', '2', '2'] },
    { tag: 'CASE', n: 'In the JDK', h: 'Case: `AbstractList`, `InputStream` and `HttpServlet`',
      p: ['`java.util.AbstractList` implements almost all of `List` (iteration, `contains`, `indexOf`, `equals`, `hashCode`, `subList`, `toString`) on top of two abstract methods: `get(int)` and `size()`. Extend it, implement those two, and you have a read-only list. Override `set`, `add(int, E)` and `remove(int)` to make it modifiable; their defaults throw `UnsupportedOperationException`.',
        '`java.io.InputStream` declares one abstract method, `read()`, and builds `read(byte[], int, int)`, `skip`, `readAllBytes` and `transferTo` on it, while subclasses override the bulk methods for speed. `jakarta.servlet.http.HttpServlet` is the template in web code: its `service()` method dispatches on the HTTP method to the hooks `doGet`, `doPost` and so on, whose defaults reply “405 Method Not Allowed”.'],
      table: [['Class', 'You implement', 'You get'], ['`AbstractList`', '`get`, `size`', 'the rest of `List` (read-only)'], ['`AbstractMap`', '`entrySet`', 'the rest of `Map`'], ['`InputStream`', '`read()`', 'bulk reads, `transferTo`'], ['`HttpServlet`', '`doGet`, `doPost`…', 'dispatch from `service()`']],
      c: ['tip', 'Before implementing a collection interface from scratch, look for its `Abstract…` skeleton class.'], on: ['abs', 'impl'], f: [['impl', 'abs', 'good', 'get + size']], note: 'class Range extends AbstractList<Integer> { get(i); size(); }   // whole List API for free', m: ['1', '2', '1'] },
    { tag: 'CONCEPT', n: 'Anonymous', h: 'Anonymous subclasses: instantiating an abstract class “inline”',
      p: ['`new Report("Quick") { protected List<String> rows() { return List.of("one"); } }` looks like instantiating an abstract class, but it declares an **anonymous subclass** and creates one instance of it. The arguments go to the abstract class’s constructor, and the body must implement every abstract method. javac names it `Main$1`. It is handy for a one-off object in tests or small scripts.',
        'For an abstract class, an anonymous subclass is still the only inline option: lambdas work only for **functional interfaces**, which an abstract class never is, even if it has one abstract method. That is one practical reason modern APIs prefer interfaces for single-method callbacks. Anonymous classes also capture `this` of the enclosing instance, which can leak memory if the object lives long.'],
      c: ['warn', 'A lambda cannot implement an abstract class, even one with a single abstract method; only an interface can be a lambda target.'], on: ['impl'], dim: ['tmpl'], o: { mem: { c: ['new Report("Quick") { rows() … }', 'class Main$1 extends Report   // one instance created'], hl: [1] } }, note: 'Report quick = new Report("Quick") { @Override protected List<String> rows() { … } };', m: ['1', '3', '0'] },
    { tag: 'PROBLEM', n: 'Pitfalls', h: 'Template method pitfalls: inheritance coupling and early calls',
      p: ['The pattern inherits every inheritance problem. The steps are overridable, so calling them from the abstract class’s constructor runs subclass code on a half-built object (inheritance lesson). Subclasses depend on the order and frequency of step calls: if a later version calls `footer()` twice, an `AuditReport` that counts footers silently breaks. That self-use must be documented and kept stable.',
        'A subclass can extend only one base class, so a report that needs both “CSV formatting” and “audit footer” behaviour cannot inherit them from two templates. The deeper the hierarchy (`AbstractReport → BaseFinancialReport → MonthlySalesReport`), the harder it becomes to know which level does what. When you see three or more levels, consider whether the steps should be **objects** passed in instead.'],
      c: ['warn', 'Template methods tie subclasses to the base class’s call order forever: document it and keep hierarchies shallow.'], bad: ['tmpl', 'hook'], note: 'AbstractReport → BaseFinancialReport → MonthlySalesReport   // which level formats rows?', m: ['3', '3', '4'] },
    { tag: 'TRADE-OFF', n: 'vs strategy', h: 'Template method vs strategy: inherit the steps or pass them in',
      p: ['The **strategy** alternative keeps the skeleton in a final class and receives the varying steps as objects: `new Report("Sales", () -> rows, row -> "- " + row)`. Steps are now interfaces, often functional ones, so callers pass lambdas or reusable strategy objects and can mix any row source with any formatter at run time. No subclass, no fragile base class.',
        'Template method still wins when the steps share state with the base class, when there are many related steps that always vary together, or when a framework needs a type to register (a servlet, a JUnit extension). Strategy wins when steps vary independently, when you want to combine them, or when there are one or two steps. Modern Java leans toward strategy because lambdas make it cheap.'],
      table: [['', 'Template method', 'Strategy'], ['Mechanism', 'inheritance, override steps', 'composition, pass step objects'], ['Bound', 'compile time (class)', 'run time (constructor/arguments)'], ['Combine steps', 'no (one superclass)', 'yes'], ['Shared base state', 'easy', 'pass it explicitly'], ['Typical use', 'frameworks, many related steps', 'one or two steps, lambdas']],
      c: ['key', 'Use template method for frameworks with many related steps; use strategy (lambdas) when one or two steps vary independently.'], on: ['tmpl'], dim: ['impl'], note: 'new Report("Sales", () -> List.of(…), row -> "* " + row)   // strategy version', m: ['1', '0', '2'], hub: [['py', 'abc-protocols']] },
    { tag: 'INTERVIEW', n: 'Rapid fire', h: 'Interview rapid fire: abstract class edge cases',
      p: ['Can an abstract class have a constructor? Yes, and it runs on every subclass instantiation through `super(…)`. Can it have a `main` method and run it? Yes, `main` is static and needs no instance. Can it have `final` methods? Yes, that is how template methods are locked. Can it have no abstract methods? Yes. Can it implement an interface without implementing its methods? Yes, the obligation passes to the first concrete subclass.',
        'Can an abstract method be `static`, `private` or `final`? No. Can an abstract class extend a concrete class? Yes, and it may re-declare an inherited concrete method as abstract. Can you create an array `new Report[3]`? Yes: arrays of an abstract type are fine; only the elements must be concrete objects. Can it be instantiated through reflection? No, `newInstance` throws `InstantiationException`.'],
      c: ['tip', 'Abstract restricts instantiation only; almost everything else a class can have, an abstract class can have too.'], on: ['abs'], note: 'Report[] reports = new Report[3];   // fine: array of an abstract type', m: ['1', '2', '2'] },
    { tag: 'RECAP', n: 'Rules', h: 'Recap: abstract classes and the template method',
      p: ['Abstraction is choosing what callers see. An abstract class is a partially implemented type: it cannot be instantiated, may hold state, constructors and concrete code, and declares abstract methods that concrete subclasses must implement. `abstract` cannot be combined with `final`, `private` or `static` on a method.',
        'The template method puts a `final` skeleton in the abstract class that calls `protected` abstract steps and hooks with defaults. The JDK’s `AbstractList`, `InputStream` and `HttpServlet` follow it. Watch for constructor calls to steps, undocumented self-use and deep hierarchies, and switch to strategy objects or lambdas when steps vary independently.'],
      table: [['Rule', 'Detail'], ['Instantiation', 'never directly; subclass or anonymous subclass'], ['Members', 'fields, ctors, concrete + abstract methods'], ['Must be abstract', 'any class with an unimplemented abstract method'], ['Illegal', '`abstract` + `final` / `private` / `static` method'], ['Template', '`final` skeleton, `protected abstract` steps, hooks'], ['Alternative', 'strategy objects or lambdas']],
      c: ['key', 'Abstract classes share state and a skeleton; keep the skeleton final and the hierarchy shallow.'], on: ['abs', 'tmpl', 'hook', 'impl'], f: [['impl', 'abs', 'good', 'extends'], ['tmpl', 'hook', 'good', 'calls']], note: 'abstract class + final template + protected steps + hooks', m: ['1', '3', '2'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.util.*;

abstract class Report {
    private final String title;

    protected Report(String title) { this.title = Objects.requireNonNull(title); }

    public final String render() {                       // the template method: fixed order
        StringBuilder sb = new StringBuilder();
        sb.append("== ").append(title).append(" ==\\n");
        for (String row : rows()) sb.append(formatRow(row)).append('\\n');
        sb.append(footer());
        return sb.toString();
    }

    protected abstract List<String> rows();                         // required step
    protected String formatRow(String row) { return "- " + row; }    // hook with a default
    protected String footer() { return "(end)"; }                    // hook with a default
}

class SalesReport extends Report {
    SalesReport() { super("Sales"); }
    @Override protected List<String> rows() { return List.of("north 120", "south 80"); }
}

class AuditReport extends Report {
    AuditReport() { super("Audit"); }
    @Override protected List<String> rows() { return List.of("login ann", "export bob"); }
    @Override protected String formatRow(String row) { return "[!] " + row.toUpperCase(); }
    @Override protected String footer() { return "2 events"; }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new SalesReport().render());
        System.out.println(new AuditReport().render());
        Report quick = new Report("Quick") {                         // anonymous subclass
            @Override protected List<String> rows() { return List.of("one"); }
        };
        System.out.println(quick.render());
    }
}`, out: `== Sales ==
- north 120
- south 80
(end)
== Audit ==
[!] LOGIN ANN
[!] EXPORT BOB
2 events
== Quick ==
- one
(end)` },
  codes: [
    { title: 'JAVA', name: 'Main.java', note: 'AbstractList: implement get and size, get the rest of List for free.', src: `import java.util.*;

class Range extends AbstractList<Integer> {
    private final int from, to;
    Range(int from, int to) { this.from = from; this.to = to; }

    @Override public Integer get(int i) {
        if (i < 0 || i >= size()) throw new IndexOutOfBoundsException(i);
        return from + i;
    }

    @Override public int size() { return to - from; }
}

public class Main {
    public static void main(String[] args) {
        List<Integer> r = new Range(3, 8);
        System.out.println(r);
        System.out.println(r.contains(5) + " " + r.indexOf(7) + " " + r.subList(1, 3));
        try {
            r.add(9);
        } catch (UnsupportedOperationException e) {
            System.out.println("read-only: add not implemented");
        }
    }
}`, out: `[3, 4, 5, 6, 7]
true 4 [4, 5]
read-only: add not implemented` },
  ],
  quiz: [
    ['Can an abstract class declare a constructor?', ['No, it can never be instantiated', 'Yes, it runs when a subclass is constructed', 'Only a private one'], 1, 'Every subclass constructor chains to it with super(…).'],
    ['Which declaration is legal?', ['`abstract final class A {}`', '`protected abstract void step();`', '`private abstract void step();`'], 1, 'protected abstract is the usual template step; final and private contradict abstract.'],
    ['Why should a template method be `final`?', ['For speed', 'So subclasses cannot skip or reorder the steps', 'Because abstract classes require it'], 1, 'The skeleton is the point of the pattern; subclasses only fill in steps.'],
  ],
  cheat: ['Abstraction = expose what matters, hide the rest; abstract class = partial implementation.', 'Cannot `new` an abstract class; may have fields, ctors, static/`main`, concrete methods.', 'Unimplemented abstract method ⇒ class must be abstract. Zero abstract methods is legal.', 'Illegal: `abstract final`, abstract method that is `private` or `static`.', 'Shared validation in a `protected` ctor: every subclass passes through it.', 'Template method: `final` skeleton → `protected abstract` steps + hooks with defaults.', 'JDK: AbstractList (get, size), InputStream (read), HttpServlet (doGet…).', 'Lambdas need interfaces, not abstract classes. Prefer strategy when steps vary independently.'],
}),
'interfaces-deep': lesson({
  min: 24,
  learn: ['List everything an interface may contain today and the implicit modifiers on each member', 'Explain why default methods (Java 8) exist and the rules that limit them', 'Use static (Java 8) and private (Java 9) interface methods correctly, including how they are not inherited', 'Spot the constant interface anti-pattern and replace it', 'Define functional and marker interfaces and know what counts toward the single abstract method', 'Describe interface inheritance: extending several interfaces, generic interfaces, nested types'],
  met: ['Abstract', 'Default', 'Static'],
  boxes: [['iface', 'Interface', 'shield', 'the contract'], ['dflt', 'default methods', 'gear', 'Java 8'], ['stat', 'static / private', 'lock', 'Java 8 / 9'], ['impl', 'Implementing class', 'code', 'implements …']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'WHAT AN INTERFACE MAY DECLARE', c: ['constants: public static final', 'abstract methods: public abstract', 'default + static methods (8)', 'private methods (9)', 'nested types: public static'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'In Java 7 an interface held only abstract methods and constants. What can it hold today?',
      p: ['For its first eighteen years a Java interface was a pure contract: abstract method signatures plus `public static final` constants. Then Java 8 needed to add `stream()`, `forEach()` and `removeIf()` to `Collection`, an interface implemented by thousands of classes outside the JDK. Adding an abstract method would have broken every one of them. The answer was **default methods**, and with them interfaces started carrying code.',
        'Today an interface may declare constants, abstract methods, `default` methods, `static` methods, `private` methods and nested types, and can be `sealed`. Each member kind has implicit modifiers and rules that interviewers like to probe. This lesson takes one `Pricing` interface and uses every member kind, then looks at functional and marker interfaces and interface inheritance.'],
      c: ['key', 'Interfaces gained default and static methods in Java 8 and private methods in Java 9, mainly so the JDK could evolve them.'], on: ['iface', 'impl'], f: [['impl', 'iface', 'good', 'implements']], note: 'Java 7: abstract + constants   ·   8: + default, static   ·   9: + private   ·   17: sealed', m: ['1', '0', '0'] },
    { tag: 'THEORY', n: 'Contracts', h: 'Theory: an interface is a type without instance state',
      p: ['An interface declares a **type** and the operations every implementation promises. A class can `implement` any number of interfaces, and an interface can `extend` any number of other interfaces, which gives Java multiple inheritance of type. Code written against `List<String>` works with `ArrayList`, `LinkedList`, `List.of(…)` or your own class, which is the basis of loose coupling and of testing with fakes.',
        'What an interface can never have is **instance state**: no instance fields, no constructors, no instance initialisers. Every field it declares is a constant shared by all implementations. That single restriction is what keeps multiple inheritance of interfaces safe: two interfaces can both supply behaviour, but there is never a question of whose fields the object holds.'],
      c: ['tip', 'Declare variables and parameters with interface types (`List`, `Map`, `Pricing`) so any implementation fits.'], on: ['iface'], note: 'class Book implements Pricing, Comparable<Book>, Serializable { … }', m: ['1', '0', '0'] },
    { tag: 'CONCEPT', n: 'Implicit modifiers', h: 'Implicit modifiers: what the compiler adds for you',
      p: ['Every interface member gets modifiers whether you write them or not. A method without a body is `public abstract`. A field is `public static final`, so it must be initialised where it is declared: `double VAT = 0.20;` is a constant, and `double VAT;` does not compile. A nested class, interface, enum or record is `public static`. Writing these modifiers explicitly is legal but redundant.',
        'The `public` rule surprises people when implementing: a class that implements `double net()` must declare it `public double net()`, because an implementation cannot narrow access, and the interface method is public even though the word does not appear. Leaving out `public` gives “attempting to assign weaker access privileges; was public”. Since Java 9 the only non-public members allowed are `private` methods.'],
      table: [['You write', 'Compiler reads'], ['`double net();`', '`public abstract double net();`'], ['`double VAT = 0.20;`', '`public static final double VAT = 0.20;`'], ['`class Entry { }`', '`public static class Entry { }`'], ['`default double gross() {…}`', '`public default …`'], ['`private void helper() {…}`', 'private (Java 9), not inherited']],
      c: ['warn', 'Interface methods are implicitly public, so implementations must be declared `public` too.'], on: ['iface', 'impl'], note: 'class Book implements Pricing { double net() {…} }   // error: weaker access; was public', m: ['1', '0', '0'] },
    { tag: 'PROBLEM', n: 'Constant interface', h: 'The constant interface anti-pattern',
      p: ['Because interface fields are constants, some old code declares an interface just to hold constants and “implements” it to use them unqualified: `class Physics implements PhysicalConstants`. Effective Java item 22 calls this the **constant interface anti-pattern**. The constants become part of the class’s public API, every subclass inherits them, and the class can never stop implementing the interface without breaking binary compatibility.',
        'The JDK itself has examples, such as `java.io.ObjectStreamConstants`, kept for compatibility. Put constants where they belong instead: in the class or interface that uses them (`Integer.MAX_VALUE`), in an `enum` when they form a set, or in a non-instantiable utility class (`final` with a private constructor). Use `import static` if you want unqualified names.'],
      c: ['warn', 'Never implement an interface just to borrow its constants; use an enum, a utility class or `import static`.'], bad: ['iface'], on: ['impl'], note: 'final class Units { private Units() {} static final double G = 9.81; }   import static Units.G;', m: ['1', '0', '0'] },
    { tag: 'CONCEPT', n: 'default', h: 'Default methods: interface evolution without breaking implementers',
      p: ['A **default method** has a body and the `default` keyword: `default double gross() { return net() * (1 + VAT); }`. Every implementing class inherits it, and may override it. It can call the interface’s abstract methods, other defaults and `this`, but it cannot see any fields of the implementing class, because the interface knows nothing about them.',
        'Default methods were added in Java 8 so the JDK could grow old interfaces: `Iterable.forEach`, `Collection.stream`, `Collection.removeIf`, `List.sort`, `Map.getOrDefault`, `Map.computeIfAbsent`, `Comparator.reversed` and `thenComparing`. Before Java 8 the same need produced companion utility classes such as `Collections`. Defaults are also how an interface offers convenience methods built on one or two abstract ones.'],
      table: [['Interface', 'Default added in 8', 'Built on'], ['`Iterable`', '`forEach`, `spliterator`', '`iterator()`'], ['`Collection`', '`stream`, `removeIf`', '`iterator()`, `spliterator()`'], ['`List`', '`sort`, `replaceAll`', '`listIterator()`'], ['`Map`', '`getOrDefault`, `merge`, `compute…`', '`get`, `put`, `entrySet`'], ['`Comparator`', '`reversed`, `thenComparing`', '`compare`']],
      c: ['key', 'A default method is inherited behaviour built only from the interface’s own methods; it cannot touch implementation fields.'], on: ['dflt', 'impl'], f: [['impl', 'dflt', 'good', 'inherits gross()']], v: 'Java 8', note: 'default double gross() { return round(net() * (1 + VAT)); }', m: ['1', '1', '0'] },
    { tag: 'PROBLEM', n: 'Default limits', h: 'What default methods cannot do, and how they can still break code',
      p: ['A default method cannot override `equals`, `hashCode` or `toString`: `default String toString()` is a compile error, because a class’s inherited `Object` methods would always win anyway (the “class wins” rule), so such a default could never run. Defaults also cannot be `final` or `synchronized`, and they cannot hold state, so behaviour that needs a field belongs in an abstract class.',
        'Adding a default to a published interface is safer than adding an abstract method, but not risk-free. If an implementing class already has a method with the same signature and a different contract, the class method silently wins. The JDK’s own example: `Collection.removeIf` arrived as a default, and wrapper classes such as `Collections.synchronizedCollection` had to override it, or calls would have bypassed their lock.'],
      c: ['warn', 'Defaults cannot redefine Object methods and cannot hold state; adding one to a public interface can still clash with existing implementations.'], bad: ['dflt'], on: ['iface'], note: 'default String toString() { … }   // error: default method overrides a member of java.lang.Object', m: ['1', '1', '0'] },
    { tag: 'CONCEPT', n: 'static', h: 'Static interface methods are not inherited',
      p: ['Since Java 8 an interface may declare `static` methods with bodies, usually factories and helpers: `List.of`, `Map.entry`, `Comparator.comparing`, `Function.identity`, `Stream.of`. You must call them through the interface name: `Pricing.of(10)`. Unlike static methods in classes, they are **not inherited**: `Book.of(10)` and `someBook.of(10)` do not compile.',
        'The reason is ambiguity. A class can implement many interfaces; if each had a static `of`, inheriting them would create conflicts with no good resolution. Keeping interface statics tied to the interface name avoids that entirely. This also retired the need for many companion classes: factories that used to live in `Collections` or `Paths` now sit on the interface (`Path.of` in Java 11).'],
      c: ['key', 'Call interface static methods only through the interface name; implementing classes and instances do not inherit them.'], on: ['stat'], f: [['impl', 'stat', 'bad', 'Book.of(10) ✗']], v: 'Java 8', note: 'Pricing.of(10)   ✓      Book.of(10)   ✗      book.of(10)   ✗', m: ['1', '1', '1'] },
    { tag: 'CONCEPT', n: 'private', h: 'Private interface methods (Java 9) share code between defaults',
      p: ['When two defaults need the same helper logic, Java 8 forced you to make the helper a public default (polluting the API) or duplicate it. Java 9 (JEP 213) allows **private** methods in interfaces: `private String describe(String kind)` for instance helpers that may call abstract methods, and `private static double round(double x)` for static helpers. They need a body, are not inherited and are invisible to implementers.',
        'Use them exactly as you use private methods in a class: to name a step and remove duplication without widening the API. `private abstract` remains illegal (nobody could implement it), and `private default` is meaningless. With constants, abstract, default, static and private methods, an interface now has almost every member kind a class has, except state and constructors.'],
      table: [['Method kind', 'Since', 'Body?', 'Inherited?'], ['abstract', '1.0', 'no', 'yes (must implement)'], ['default', '8', 'yes', 'yes (may override)'], ['static', '8', 'yes', 'no'], ['private', '9', 'yes', 'no'], ['private static', '9', 'yes', 'no']],
      c: ['tip', 'Use private interface methods to share code between defaults instead of exposing helpers as public defaults.'], on: ['stat', 'dflt'], v: 'Java 9 (JEP 213)', note: 'private static double round(double x) { return Math.round(x * 100) / 100.0; }', m: ['1', '2', '1'] },
    { tag: 'CONCEPT', n: 'Functional', h: 'Functional interfaces: exactly one abstract method',
      p: ['An interface with exactly one abstract method is a **functional interface** and can be implemented by a lambda or method reference: `Pricing p = () -> 10;`. Defaults, statics and privates do not count. Neither do abstract methods that redeclare public `Object` methods: `Comparator` declares both `compare` and `boolean equals(Object)` and is still functional, because every object already implements `equals`.',
        'Annotate such interfaces with `@FunctionalInterface`. It is optional, but the compiler then rejects a second abstract method added later, which would break every lambda that implements the interface. `java.util.function` provides the common shapes (`Supplier`, `Function`, `Predicate`, `Consumer`, `UnaryOperator`, `BiFunction`); M14 covers them in depth.'],
      c: ['tip', 'Add `@FunctionalInterface` to any interface meant for lambdas so nobody can accidentally add a second abstract method.'], on: ['iface'], f: [['impl', 'iface', 'good', 'lambda']], v: 'Java 8', note: '@FunctionalInterface interface Validator<T> { boolean test(T t); boolean equals(Object o); }   // still functional', m: ['1', '1', '1'] },
    { tag: 'CONCEPT', n: 'Marker', h: 'Marker interfaces: a type with no methods',
      p: ['A **marker interface** declares nothing; implementing it only tags the class. `Serializable` tells `ObjectOutputStream` that serialising the class is allowed. `Cloneable` changes the behaviour of `Object.clone()`, which throws `CloneNotSupportedException` otherwise. `RandomAccess` tells algorithms such as `Collections.binarySearch` that indexed access is fast, so `ArrayList` implements it and `LinkedList` does not.',
        'Annotations (Java 5) can also tag classes, so when is a marker interface better? Effective Java item 41: use a marker interface when you want the tag to be a **type** the compiler checks, so a method can require it in its signature. Use an annotation for tags on methods, fields or packages, or when frameworks will read it reflectively (`@Entity`, `@Deprecated`).'],
      table: [['Marker', 'Who checks it', 'Effect'], ['`Serializable`', '`ObjectOutputStream`', 'allowed to serialise'], ['`Cloneable`', '`Object.clone()`', 'field copy instead of exception'], ['`RandomAccess`', 'collection algorithms', 'choose index-based loops']],
      c: ['tip', 'A marker interface is a compile-time type; an annotation is metadata. Pick by whether code should be able to require the tag in a signature.'], on: ['iface'], dim: ['dflt', 'stat'], note: 'new ArrayList<>() instanceof RandomAccess → true   ·   new LinkedList<>() → false', m: ['1', '1', '1'] },
    { tag: 'CONCEPT', n: 'Extending', h: 'Interface inheritance: extends many, generic, nested',
      p: ['An interface may `extend` several interfaces: `interface Deque<E> extends Queue<E>`, `interface NavigableMap<K, V> extends SortedMap<K, V>`. A class that implements the child must implement the abstract methods of the whole tree. If two parents declare the same abstract method with compatible signatures, one implementation satisfies both. Generic interfaces such as `Comparable<T>` let the contract name the implementing type: `class Book implements Comparable<Book>`.',
        'Interfaces may also declare nested types, which are implicitly `public static`: `Map.Entry<K, V>` is an interface nested in `Map`, and a nested record or enum works the same way. Since Java 17 an interface can be `sealed` and `permits` a fixed list of implementations, which unlocks exhaustive `switch` (M09). Default-method conflicts between parent interfaces are the subject of the next lesson.'],
      c: ['key', 'A class implementing an interface owes implementations for every abstract method in its whole super-interface tree.'], on: ['iface', 'impl'], f: [['impl', 'iface', 'good', 'all abstract methods']], note: 'interface Deque<E> extends Queue<E>   ·   Map.Entry<K, V>   ·   sealed interface Shape permits Circle, Square', m: ['1', '2', '1'] },
    { tag: 'INTERVIEW', n: 'By version', h: 'Interview: “what changed in interfaces across Java versions?”',
      p: ['Answer with a timeline. Java 1.0–7: abstract methods and constants only. Java 8: `default` methods (interface evolution: `stream`, `forEach`) and `static` methods (factories like `Comparator.comparing`), plus functional interfaces for lambdas. Java 9: `private` and `private static` methods to share code between defaults. Java 17: `sealed` interfaces with `permits`.',
        'Then the rules that show depth: fields are always `public static final`; abstract and default methods are always `public`; static interface methods are not inherited; defaults cannot override `Object` methods; a class implementing two interfaces with the same default must resolve the conflict itself (`A.super.m()`). Close with the design advice: interfaces still define types, so do not use them as constant bags.'],
      table: [['Version', 'Added'], ['1.0', 'abstract methods, constants'], ['5', 'generic interfaces, annotations as an alternative to markers'], ['8', 'default + static methods, functional interfaces'], ['9', 'private + private static methods'], ['17', 'sealed interfaces']],
      c: ['tip', 'A version timeline plus three rules (public, statics not inherited, no Object defaults) covers this question completely.'], on: ['iface', 'dflt', 'stat'], note: '1.0 abstract · 8 default/static · 9 private · 17 sealed', m: ['1', '2', '1'] },
    { tag: 'CODE', n: 'Read it', h: 'Read the code: one interface with every member kind',
      p: ['`Pricing` declares a constant `VAT`, one abstract method `net()`, two defaults (`gross`, `label`), a static factory `of` that returns a lambda (possible because `Pricing` is functional), a private helper `describe` and a private static `round`. `Book` is a record whose component `net` generates exactly the public `net()` accessor the interface needs, and it overrides only `label()`.',
        'The second program shows a functional interface that redeclares `equals(Object)` and stays functional, combines validators with a default `and` and a static `not`, and tests the `RandomAccess` marker on two lists. Try calling `Book.of(5)` to see the “static interface method not inherited” error.'],
      c: ['tip', 'A record component can implement an interface’s abstract accessor directly, as `Book.net()` does here.'], on: ['iface', 'dflt', 'stat', 'impl'], note: 'record Book(String title, double net) implements Pricing   // net() comes from the record', m: ['1', '2', '1'] },
    { tag: 'RECAP', n: 'Rules', h: 'Recap: interface members and their rules',
      p: ['An interface is a type with no instance state. Fields are `public static final` constants; abstract and default methods are `public`; nested types are `public static`. Default methods (8) evolve interfaces and add conveniences but cannot touch fields or redefine `Object` methods. Static methods (8) are called through the interface name only. Private methods (9) share code between defaults.',
        'A functional interface has exactly one abstract method, not counting public `Object` methods; mark it `@FunctionalInterface`. Marker interfaces tag types; annotations tag anything. Interfaces extend many interfaces, can be generic and, since 17, sealed. Do not implement an interface to borrow its constants.'],
      table: [['Member', 'Implicit modifiers', 'Inherited?'], ['field', 'public static final', 'yes (constant)'], ['abstract method', 'public abstract', 'yes'], ['default method (8)', 'public', 'yes'], ['static method (8)', 'public static', 'no'], ['private method (9)', 'private', 'no'], ['nested type', 'public static', 'yes']],
      c: ['key', 'Interfaces define types; defaults evolve them; statics and privates are helpers that never leak into implementing classes.'], on: ['iface', 'dflt', 'stat', 'impl'], f: [['impl', 'iface', 'good', 'implements']], note: 'constants · abstract · default · static · private · nested · sealed', m: ['1', '2', '1'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.util.*;

interface Pricing {
    double VAT = 0.20;                                          // implicitly public static final

    double net();                                               // implicitly public abstract

    default double gross() { return round(net() * (1 + VAT)); } // Java 8
    default String label() { return describe("item"); }

    static Pricing of(double net) { return () -> net; }         // Java 8: not inherited

    private String describe(String kind) {                      // Java 9
        return kind + " " + net() + " -> " + gross();
    }

    private static double round(double x) { return Math.round(x * 100) / 100.0; }
}

record Book(String title, double net) implements Pricing {      // net() comes from the record
    @Override public String label() { return "book '" + title + "' " + gross(); }
}

public class Main {
    public static void main(String[] args) {
        Pricing p = Pricing.of(10);
        System.out.println(p.gross());
        System.out.println(p.label());
        Book b = new Book("Java", 40);
        System.out.println(b.label());
        System.out.println(Pricing.VAT);
        double total = 0;
        for (Pricing x : List.of(p, b)) total += x.gross();
        System.out.println(total);
    }
}`, out: `12.0
item 10.0 -> 12.0
book 'Java' 48.0
0.2
60.0` },
  codes: [
    { title: 'JAVA', name: 'Main.java', note: 'Functional interface with default and static combinators, plus a marker interface check.', src: `import java.util.*;

@FunctionalInterface
interface Validator<T> {
    boolean test(T t);                     // the single abstract method
    boolean equals(Object o);              // redeclares an Object method: does not count

    default Validator<T> and(Validator<T> other) { return t -> test(t) && other.test(t); }
    static <T> Validator<T> not(Validator<T> v) { return t -> !v.test(t); }
}

public class Main {
    public static void main(String[] args) {
        Validator<String> nonEmpty = s -> !s.isEmpty();
        Validator<String> shortish = s -> s.length() <= 5;
        Validator<String> ok = nonEmpty.and(shortish);
        for (String s : List.of("", "java", "interfaces")) {
            System.out.println("'" + s + "' " + ok.test(s) + " " + Validator.not(ok).test(s));
        }
        System.out.println(new ArrayList<String>() instanceof RandomAccess);
        System.out.println(new LinkedList<String>() instanceof RandomAccess);
    }
}`, out: `'' false true
'java' true false
'interfaces' false true
true
false` },
  ],
  quiz: [
    ['What modifiers does `double VAT = 0.2;` in an interface implicitly have?', ['private final', 'public static final', 'public abstract'], 1, 'Interface fields are always constants.'],
    ['How do you call a static method `of` declared in interface `Pricing`?', ['`book.of(5)`', '`Book.of(5)`', '`Pricing.of(5)`'], 2, 'Static interface methods are not inherited by implementers.'],
    ['Which interface is still functional?', ['One with two abstract methods', 'One with `test(T)` and a redeclared `equals(Object)`', 'One with no abstract methods'], 1, 'Abstract redeclarations of public Object methods do not count.'],
  ],
  cheat: ['Fields: public static final. Abstract + default methods: public. Nested types: public static.', 'No instance fields, no constructors: interfaces carry no state.', 'default (8): inherited, overridable, built on abstract methods; cannot override Object methods.', 'static (8): call via `Iface.m()`; not inherited by classes or instances.', 'private / private static (9): helpers for defaults; not inherited.', 'Functional = one abstract method (Object methods excluded); use `@FunctionalInterface`.', 'Markers: Serializable, Cloneable, RandomAccess. Constant interfaces are an anti-pattern.', 'Interfaces extend many interfaces; sealed since 17.'],
}),
'abstract-vs-interface': lesson({
  min: 22,
  learn: ['Compare abstract classes and interfaces on state, constructors, access, multiplicity and lambdas', 'Choose between them from what the design needs: a type, shared state, or both', 'Combine them: an interface for the type plus a skeletal abstract class for reuse', 'Explain the diamond problem and why Java’s default methods bring back only its behaviour half', 'Apply the three resolution rules: class wins, more specific interface wins, otherwise override', 'Use `X.super.m()` to call a chosen default from an override'],
  met: ['Types', 'Defaults', 'Conflicts'],
  boxes: [['ac', 'Abstract class', 'layers', 'state + constructors'], ['if', 'Interface', 'shield', 'type + defaults'], ['dia', 'Diamond', 'graph', 'two inherited defaults'], ['cls', 'Your class', 'code', 'resolves the conflict']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'DEFAULT METHOD RESOLUTION', c: ['1. a class or superclass method wins', '2. else the most specific interface wins', '3. else: compile error, override and pick with X.super.m()'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Abstract class or interface? And what if two interfaces give you the same default method?',
      p: ['Since Java 8 the two tools overlap: both can declare abstract methods, both can carry method bodies. So “abstract class vs interface” is no longer “code vs no code”, and the old textbook answer is out of date. The real differences are state, constructors, how many you can inherit, access control and whether a lambda can implement it.',
        'Default methods also bring back a question Java’s designers once avoided: if `Duck` implements `Walker` and `Swimmer` and both provide `default String move()`, which one does a duck run? This lesson answers both questions: how to choose, how to combine the two tools, and the three exact rules the compiler uses when inherited methods collide.'],
      c: ['key', 'After Java 8 the choice is about state, constructors and multiple inheritance, not about whether methods have bodies.'], on: ['ac', 'if'], note: 'abstract class Base { … }   vs   interface Api { default … }', m: ['2', '0', '0'] },
    { tag: 'THEORY', n: 'Side by side', h: 'Theory: the differences that remain',
      p: ['An **abstract class** is a class: it can hold instance fields, run constructors, declare `protected` and package-private members, `final` methods and any method of `Object`. A class extends at most **one**. An **interface** holds no instance state and no constructors; its abstract and default methods are always `public`; a class implements **any number**; and an interface with one abstract method can be implemented by a **lambda**.',
        'Both can declare abstract methods, concrete methods (defaults in interfaces), static methods and nested types, and since Java 17 both can be `sealed`. Neither can be instantiated directly. Keep the table below in your head: almost every interview variant of this question is answered by one of its rows.'],
      table: [['', 'Abstract class', 'Interface'], ['Instance fields', 'yes', 'no (constants only)'], ['Constructors', 'yes', 'no'], ['How many per class', 'one (`extends`)', 'many (`implements`)'], ['Member access', 'any', 'public (private helpers since 9)'], ['`final` methods', 'yes', 'no'], ['Override `equals`/`toString`', 'yes', 'no (not as defaults)'], ['Lambda target', 'no', 'yes, if functional'], ['Sealed (17)', 'yes', 'yes']],
      c: ['tip', 'State, constructors, single vs multiple inheritance and lambdas: four rows decide most choices.'], on: ['ac', 'if'], note: 'abstract class: state, ctor, one   ·   interface: no state, many, lambdas', m: ['2', '0', '0'] },
    { tag: 'CONCEPT', n: 'Choosing', h: 'Choosing: a capability is an interface, a family with shared state is an abstract class',
      p: ['Use an **interface** when you are defining a type or capability that unrelated classes may have: `Comparable`, `Runnable`, `AutoCloseable`, `Iterable`, a `PaymentGateway` port. Classes from different hierarchies can all implement it, tests can fake it with a lambda or a small class, and it can be mixed with other capabilities. This should be the default, because it constrains implementers least.',
        'Use an **abstract class** when closely related classes share **state** or a fixed **algorithm**: they all need an `id` and a `createdAt` set in a constructor, or a template method with protected steps. The cost is the single superclass slot: a class that extends your base can extend nothing else. A rule of thumb: interface for “can do”, abstract class for “is a kind of, and shares the same guts”.'],
      table: [['Need', 'Choose'], ['A type many unrelated classes can have', 'interface'], ['Lambda-friendly callback', 'functional interface'], ['Shared fields set in a constructor', 'abstract class'], ['Template method with protected steps', 'abstract class'], ['Both a type and reuse', 'interface + skeletal abstract class']],
      c: ['key', 'Default to an interface; add an abstract class only when implementations really share state or a skeleton.'], on: ['if'], dim: ['ac'], note: 'interface PaymentGateway { Receipt charge(Money m); }   // many unrelated implementations', m: ['2', '0', '0'] },
    { tag: 'CONCEPT', n: 'Both', h: 'Use both: an interface for the type, a skeletal class for reuse',
      p: ['Effective Java item 20 recommends combining them. Declare the type as an interface (`List`), then provide a **skeletal implementation** as an abstract class that implements it (`AbstractList`). Callers depend only on the interface. Implementers can extend the skeleton to get most methods for free, or implement the interface directly when they already extend something else.',
        'The JDK does this everywhere: `Collection`/`AbstractCollection`, `Map`/`AbstractMap`, `Set`/`AbstractSet`. The second code tab shows the same shape: `Notifier` is the type (and a lambda can implement it), `AbstractNotifier` holds the shared log, the channel name and a `final` template `send`, and concrete notifiers fill in `deliver`. Nothing forces a caller or a test to know about the abstract class.'],
      c: ['tip', 'Callers depend on the interface; the abstract class is an optional convenience for implementers.'], on: ['if', 'ac', 'cls'], f: [['ac', 'if', 'good', 'implements'], ['cls', 'ac', 'good', 'extends']], note: 'interface Notifier  ←  abstract class AbstractNotifier implements Notifier  ←  class ConsoleNotifier', m: ['2', '1', '0'] },
    { tag: 'THEORY', n: 'Diamond', h: 'Theory: the diamond problem, and the half Java brought back',
      p: ['The **diamond problem**: `B` and `C` both extend `A`, and `D` extends both `B` and `C`. If `B` and `C` each override `A.m()`, which one does `D` inherit? If `A` has a field, does a `D` contain one copy or two? C++ answers with virtual inheritance and explicit qualification. Java originally avoided the whole problem by allowing only one superclass.',
        'Default methods let interfaces carry behaviour, so the method half of the diamond is back: `Walker` and `Swimmer` can both provide `move()`. The state half is not, because interfaces still have no instance fields: there is never a question of how many copies of a field an object holds. Java resolves the method half with three fixed rules, applied by the compiler.'],
      c: ['key', 'Java has the behaviour diamond (defaults) but never the state diamond (interfaces have no fields).'], on: ['dia'], f: [['cls', 'dia', 'bad', 'which move()?']], o: { mem: { c: ['Walker.move() = "walk"', 'Swimmer.move() = "swim"', 'Duck implements Walker, Swimmer → ?'], hl: [2] } }, note: 'interface Walker { default String move() … }  interface Swimmer { default String move() … }', m: ['2', '2', '1'] },
    { tag: 'CONCEPT', n: 'Rule 1', h: 'Rule 1: classes win over interfaces',
      p: ['If the class itself or any superclass declares (or inherits from a superclass) a concrete or abstract method with the same signature, that method wins over every interface default. `class Frog extends Animal implements Swimmer`: `Animal.move()` is used, and `Swimmer`’s default is ignored. This rule is why a default can never override `equals`, `hashCode` or `toString`: `Object`’s versions, inherited through the class chain, would always win.',
        'Rule 1 also protects old code. A class written before Java 8 that already had a `forEach` or `sort` method kept its own behaviour when the JDK added defaults with those names. And if an abstract superclass re-declares the method as abstract, the default is still blocked: the concrete subclass must implement it.'],
      c: ['key', 'Any method from the class hierarchy beats any interface default.'], on: ['cls', 'ac'], dim: ['if'], f: [['cls', 'ac', 'good', 'Animal.move() wins']], o: { mem: { c: ['1. a class or superclass method wins', '2. else the most specific interface wins', '3. else: compile error, override and pick with X.super.m()'], hl: [0] } }, note: 'class Frog extends Animal implements Swimmer { }   new Frog().move() → "animal-move"', m: ['2', '2', '0'] },
    { tag: 'CONCEPT', n: 'Rule 2', h: 'Rule 2: the most specific interface wins',
      p: ['If no class provides the method, but one candidate interface is a **sub-interface** of the other, the sub-interface’s default wins: it is more specific. `interface FastSwimmer extends Swimmer` overrides `move()` to return “dive”; `class Otter implements Swimmer, FastSwimmer` gets “dive”, even though it names `Swimmer` directly. Listing the parent explicitly changes nothing.',
        'This is ordinary overriding applied to interfaces: `FastSwimmer.move()` overrides `Swimmer.move()`, so from `Otter`’s point of view there is only one non-overridden candidate. The rule is about the inheritance relation between the interfaces, not about the order in which you write them in the `implements` clause.'],
      c: ['tip', 'The order of names in `implements` never matters; only which interface extends which.'], on: ['if'], f: [['cls', 'if', 'good', 'FastSwimmer is more specific']], o: { mem: { c: ['1. a class or superclass method wins', '2. else the most specific interface wins', '3. else: compile error, override and pick with X.super.m()'], hl: [1] } }, note: 'interface FastSwimmer extends Swimmer { default String move() { return "dive"; } }', m: ['2', '2', '0'] },
    { tag: 'PROBLEM', n: 'Rule 3', h: 'Rule 3: otherwise it does not compile, and you must choose',
      p: ['`Walker` and `Swimmer` are unrelated, both have a default `move()`, and `Duck` extends no class that declares one. Neither rule applies, so `class Duck implements Walker, Swimmer { }` fails: “types Walker and Swimmer are incompatible; class Duck inherits unrelated defaults for move() from types Walker and Swimmer”. The compiler refuses to pick for you.',
        'The fix is to override `move()` in `Duck`. Inside the override you may call either or both inherited defaults with `Walker.super.move()` and `Swimmer.super.move()`, or write something new. The same error appears if one interface has a default and an unrelated one declares the same method abstract: the class must implement it explicitly.'],
      c: ['warn', 'Two unrelated defaults with the same signature force the class to override; the compiler never picks one silently.'], bad: ['dia'], on: ['cls'], f: [['cls', 'dia', 'bad', 'inherits unrelated defaults']], o: { mem: { c: ['1. a class or superclass method wins', '2. else the most specific interface wins', '3. else: compile error, override and pick with X.super.m()'], hl: [2] } }, note: 'class Duck implements Walker, Swimmer { }   // error: inherits unrelated defaults for move()', m: ['2', '2', '1'] },
    { tag: 'CONCEPT', n: 'X.super', h: '`X.super.m()`: calling a specific inherited default',
      p: ['`Walker.super.move()` means “call the `move()` implementation that I inherit through my direct super-interface `Walker`”. It is valid only inside a class or interface that directly lists `Walker` in its `implements` or `extends` clause. It compiles to `invokespecial`, so it is a non-virtual call, just like `super.m()` for classes.',
        'You cannot skip levels: in `Otter`, which implements `FastSwimmer`, writing `Swimmer.super.move()` is legal only because `Otter` also lists `Swimmer` directly; and if `FastSwimmer` overrides `move()`, the compiler rejects `Swimmer.super.move()` in a class that also implements `FastSwimmer`, because that override would be bypassed. A sub-interface can call its parent’s default the same way: `default String move() { return "fast " + Swimmer.super.move(); }`.'],
      c: ['tip', '`X.super.m()` works only for a direct super-interface `X`, and cannot bypass an override of `m` in another direct super-interface.'], on: ['cls', 'if'], f: [['cls', 'if', 'good', 'Walker.super.move()']], note: 'public String move() { return Walker.super.move() + "+" + Swimmer.super.move(); }   // walk+swim', m: ['2', '2', '0'] },
    { tag: 'CASE', n: 'Evolving APIs', h: 'Case: which one is easier to evolve?',
      p: ['Adding a concrete method to an abstract class is safe for subclasses, unless one of them already has a method with that signature. Adding an abstract method breaks every subclass. For interfaces the same holds: a new abstract method breaks every implementer, while a new default usually does not, though it can collide with existing methods or with another interface’s default (rule 3 then breaks implementers that inherit both).',
        'So both can evolve, both have risks, and interfaces have more implementers in the wild because they are easier to adopt. Library designers often publish interfaces and keep abstract classes as internal or optional skeletons. For a closed set of implementations you own, a `sealed` interface (Java 17) gives you the type, multiple implementations and the freedom to add operations via pattern matching.'],
      table: [['Change', 'Abstract class', 'Interface'], ['add concrete/default method', 'safe (watch collisions)', 'safe (watch collisions, rule 3)'], ['add abstract method', 'breaks subclasses', 'breaks implementers'], ['add a field', 'possible', 'impossible (constants only)'], ['add a second parent', 'impossible', 'extend another interface']],
      c: ['tip', 'Publish interfaces as the API; keep abstract classes as optional skeletons you can change more freely.'], on: ['if', 'ac'], note: 'Collection.removeIf (8): a default added to a 1998 interface', m: ['2', '2', '1'] },
    { tag: 'INTERVIEW', n: 'The answer', h: 'Interview: a complete answer in four sentences',
      p: ['“An interface defines a type with no instance state: it can have abstract, default, static and private methods and constants, a class can implement many, and a functional interface can be a lambda. An abstract class is a partial class: it can have fields, constructors, any access modifiers and final methods, but a class extends only one. I default to interfaces for types and add a skeletal abstract class when implementations share state or a template method.”',
        '“With defaults, conflicts are resolved by three rules: a class or superclass method wins; otherwise the most specific interface wins; otherwise the class must override and can call `X.super.m()`.” If the interviewer pushes on the diamond problem, add that interfaces still have no fields, so Java only has the method half of the diamond, never duplicated state.'],
      c: ['tip', 'State the default (interfaces), the exception (shared state or skeleton) and the three conflict rules.'], on: ['if', 'ac', 'dia', 'cls'], note: 'type → interface   ·   shared state/skeleton → abstract class   ·   both → interface + skeletal class', m: ['2', '2', '1'] },
    { tag: 'CODE', n: 'Read it', h: 'Read the code: all three rules, then the combined design',
      p: ['The first program shows each rule once. `Duck` must override because `Walker` and `Swimmer` are unrelated, and combines both defaults with `X.super`. `Frog` extends `Animal`, whose `move()` wins over `Swimmer`’s default. `Otter` implements both `Swimmer` and `FastSwimmer`, and the more specific `FastSwimmer` wins.',
        'The second program is the recommended design: `Notifier` is a functional interface with a default `broadcast`; `AbstractNotifier` implements it with shared state and a `final send`; two concrete classes fill in `deliver`; and a lambda implements `Notifier` directly, bypassing the abstract class entirely. All three sit in one `List<Notifier>`.'],
      c: ['tip', 'Delete `Duck.move()` and read the compiler error: it names both interfaces.'], on: ['dia', 'cls'], note: 'Duck → walk+swim   ·   Frog → animal-move   ·   Otter → dive', m: ['2', '2', '1'] },
    { tag: 'RECAP', n: 'Rules', h: 'Recap: choosing and resolving',
      p: ['Interfaces: types without state, many per class, public methods, lambda targets. Abstract classes: partial classes with state, constructors, any access, one per class. Prefer interfaces; add a skeletal abstract class (implementing the interface) when implementations share state or a template method; let callers depend only on the interface.',
        'Default conflicts follow three rules: (1) a method from the class hierarchy wins; (2) otherwise the most specific interface wins; (3) otherwise the class must override, optionally calling `X.super.m()` on a direct super-interface. Java has only the behaviour half of the diamond, because interfaces never contribute instance fields.'],
      table: [['Question', 'Answer'], ['Type for unrelated classes?', 'interface'], ['Shared fields / ctor?', 'abstract class'], ['Both?', 'interface + skeletal abstract class'], ['Class vs default?', 'class wins'], ['Parent vs child interface?', 'child (more specific) wins'], ['Two unrelated defaults?', 'must override; `X.super.m()`']],
      c: ['key', 'Interfaces for types, abstract classes for shared guts; class wins, specific wins, else override.'], on: ['ac', 'if', 'dia', 'cls'], f: [['ac', 'if', 'good', 'implements'], ['cls', 'dia', 'good', 'override resolves']], note: 'class wins → specific interface wins → override + X.super.m()', m: ['2', '2', '0'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `interface Walker  { default String move() { return "walk"; } }
interface Swimmer { default String move() { return "swim"; } }

class Duck implements Walker, Swimmer {
    @Override public String move() {                   // rule 3: unrelated defaults, must override
        return Walker.super.move() + "+" + Swimmer.super.move();
    }
}

class Animal { public String move() { return "animal-move"; } }
class Frog extends Animal implements Swimmer { }       // rule 1: the class hierarchy wins

interface FastSwimmer extends Swimmer { default String move() { return "dive"; } }
class Otter implements Swimmer, FastSwimmer { }        // rule 2: the most specific interface wins

public class Main {
    public static void main(String[] args) {
        System.out.println(new Duck().move());
        System.out.println(new Frog().move());
        System.out.println(new Otter().move());
    }
}`, out: `walk+swim
animal-move
dive` },
  codes: [
    { title: 'JAVA', name: 'Main.java', note: 'Interface for the type, skeletal abstract class for reuse, lambda for a one-off.', src: `import java.util.*;

interface Notifier {                                         // the type callers depend on
    void send(String to, String msg);
    default void broadcast(List<String> to, String msg) { for (String t : to) send(t, msg); }
}

abstract class AbstractNotifier implements Notifier {        // skeletal implementation
    private final List<String> log = new ArrayList<>();
    private final String channel;

    protected AbstractNotifier(String channel) { this.channel = channel; }

    @Override public final void send(String to, String msg) {
        String line = channel + " -> " + to + ": " + format(msg);
        log.add(line);
        deliver(line);
    }

    protected String format(String msg) { return msg; }
    protected abstract void deliver(String line);
    int sent() { return log.size(); }
}

class ConsoleNotifier extends AbstractNotifier {
    ConsoleNotifier() { super("console"); }
    @Override protected void deliver(String line) { System.out.println(line); }
}

class ShoutNotifier extends AbstractNotifier {
    ShoutNotifier() { super("sms"); }
    @Override protected String format(String msg) { return msg.toUpperCase(); }
    @Override protected void deliver(String line) { System.out.println(line); }
}

public class Main {
    public static void main(String[] args) {
        Notifier lambda = (to, msg) -> System.out.println("lambda -> " + to + ": " + msg);
        List<Notifier> all = List.of(new ConsoleNotifier(), new ShoutNotifier(), lambda);
        for (Notifier n : all) n.broadcast(List.of("ann", "bob"), "build green");
    }
}`, out: `console -> ann: build green
console -> bob: build green
sms -> ann: BUILD GREEN
sms -> bob: BUILD GREEN
lambda -> ann: build green
lambda -> bob: build green` },
  ],
  quiz: [
    ['`class Frog extends Animal implements Swimmer`; both Animal and Swimmer (default) have `move()`. Which runs?', ['Swimmer’s default', 'Animal’s method', 'Compile error'], 1, 'Rule 1: the class hierarchy wins over interface defaults.'],
    ['Two unrelated interfaces both have `default String id()`. A class implements both and declares nothing. Result?', ['First listed wins', 'Compile error until the class overrides id()', 'Last listed wins'], 1, 'Rule 3: the compiler refuses to choose.'],
    ['Which can hold instance fields and a constructor?', ['Interface', 'Abstract class', 'Both since Java 8'], 1, 'Interfaces never have instance state or constructors.'],
  ],
  cheat: ['Interface: no state, no ctor, many per class, public methods, lambda target if functional.', 'Abstract class: fields, ctors, any access, final methods, one per class.', 'Default to interfaces; abstract class for shared state or a template method.', 'Best of both: interface + skeletal abstract class (List + AbstractList).', 'Rule 1: class/superclass method beats any default.', 'Rule 2: the more specific (sub-)interface’s default wins; `implements` order is irrelevant.', 'Rule 3: unrelated defaults → must override; call `X.super.m()` (direct super-interface only).', 'Java has the behaviour diamond, never the state diamond.'],
}),
'composition-relationships': lesson({
  min: 24,
  learn: ['Name the UML relationships (dependency, association, aggregation, composition, generalisation, realisation) and model each in Java', 'Tell aggregation from composition by ownership and lifecycle, not by syntax', 'Keep both sides of a bidirectional association consistent and avoid recursive `toString`/`equals`', 'Test IS-A with substitutability and spot the classic violations (`Stack extends Vector`, Square/Rectangle)', 'Replace inheritance with composition and forwarding, and know what that costs', 'Pass collaborators in through constructors so designs stay testable'],
  met: ['Owns', 'Knows', 'IS-A'],
  boxes: [['whole', 'Whole', 'grid', 'Order / Team'], ['part', 'Part', 'layers', 'Line / Player'], ['assoc', 'Association', 'route', 'knows about'], ['deleg', 'Delegation', 'bolt', 'forwards calls']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'WHO HOLDS WHAT', c: ['Order#1.customer → Customer#1 (shared)', 'Order#1.lines → [Line#1, Line#2] (owned, private)', 'Order#2.customer → Customer#1'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'An order has lines, knows its customer and is a kind of document. How do you model each link?',
      p: ['Real domains are full of relationships, and each kind deserves a different shape in code. An `Order` **owns** its lines: they make no sense without it. It **knows** a `Customer` who exists before and after it. A `Team` **has** players who can move to another team. And a `SavingsAccount` **is a** kind of `Account`. Writing every one of these as `extends` or as a public field leads to the bugs we have met all module long.',
        'This lesson names the relationships, shows how each one looks in Java (fields, private nested classes, constructor parameters, `extends`), and then makes the case behind the famous advice “favour composition over inheritance”: when HAS-A is the honest relationship, model it with a field and delegation, not with a superclass.'],
      c: ['key', 'Pick the relationship first (owns, knows, has, is-a), then the Java shape that expresses it.'], on: ['whole', 'part', 'assoc'], f: [['whole', 'part', 'good', 'owns'], ['whole', 'assoc', 'good', 'knows']], note: 'Order owns Line · Order knows Customer · Team has Player · SavingsAccount is an Account', m: ['1', '1', '0'] },
    { tag: 'THEORY', n: 'UML', h: 'Theory: six relationships, from weakest to strongest',
      p: ['UML class diagrams name six relationships. **Dependency**: a class uses another briefly, as a parameter or local (`Order.print(Printer p)`). **Association**: a class holds a lasting reference to another (`Order.customer`). **Aggregation**: an association with whole-part meaning where parts can be shared and outlive the whole (`Team`–`Player`). **Composition**: a whole-part association where the whole owns its parts exclusively and their life ends with it (`Order`–`Line`).',
        'Two more are about types rather than objects. **Generalisation** is inheritance (`extends`), the IS-A link. **Realisation** is implementing an interface (`implements`). Interviewers often ask for the difference between aggregation and composition; the answer is ownership and lifecycle, because in Java both look like a field holding a reference.'],
      table: [['Relationship', 'Meaning', 'Java shape', 'UML'], ['Dependency', 'uses briefly', 'parameter / local', 'dashed arrow'], ['Association', 'knows, lasting', 'field', 'solid line'], ['Aggregation', 'has, shared parts', 'field to outside objects', 'hollow diamond'], ['Composition', 'owns, exclusive', 'parts created inside, never leaked', 'filled diamond'], ['Generalisation', 'is a', '`extends`', 'hollow triangle'], ['Realisation', 'can do', '`implements`', 'dashed triangle']],
      c: ['tip', 'Aggregation and composition look identical in Java syntax; what differs is who creates the parts and whether anyone else can reach them.'], on: ['whole', 'part'], note: 'dependency < association < aggregation < composition   ·   generalisation, realisation', m: ['1', '1', '0'], hub: [['sys', 'oop-principles']] },
    { tag: 'CONCEPT', n: 'Association', h: 'Association: a lasting reference between independent objects',
      p: ['`Order` keeps a `private final Customer customer`. Both objects have independent lifecycles: the customer was created long before the order and is shared by many orders, so the order must never assume it controls it. The order receives the customer in its constructor and may read from it, but it does not create, copy or destroy it.',
        'Associations have a **direction** and a **multiplicity**. `Order → Customer` is unidirectional and many-to-one: an order knows its customer, and the customer does not know its orders. Prefer unidirectional links: every extra direction is another reference to keep in sync. When you do need both directions (a customer listing their orders), the next steps show how to keep them consistent.'],
      c: ['key', 'An association is a reference to an object you do not own: receive it, use it, never assume control over its lifecycle.'], on: ['assoc', 'whole'], f: [['whole', 'assoc', 'good', 'Order → Customer']], o: { mem: { c: ['Order#1.customer → Customer#1 (shared)', 'Order#1.lines → [Line#1, Line#2] (owned, private)', 'Order#2.customer → Customer#1'], hl: [0, 2] } }, note: 'Order(Customer customer) { this.customer = Objects.requireNonNull(customer); }', m: ['1', '1', '0'] },
    { tag: 'CONCEPT', n: 'Aggregation', h: 'Aggregation: a whole made of parts that live on their own',
      p: ['A `Team` has players, but a `Player` exists before joining and keeps existing after the team folds; a player may even be in a national team and a club at once. That is **aggregation**: a whole-part relationship with **shared** or **independent** parts. In Java the team holds a list of references to player objects created elsewhere, usually passed in through methods such as `add(Player)`.',
        'Because parts are shared, the whole must not mutate them in surprising ways or assume exclusive access. Removing a player from the team removes the link, not the player. Typical examples: `Department`–`Professor`, `Playlist`–`Song`, `Course`–`Student`. If you find yourself copying parts defensively and never letting anyone else see them, you are really modelling composition.'],
      c: ['tip', 'In aggregation, deleting the whole deletes links, never the parts.'], on: ['whole', 'part'], f: [['whole', 'part', 'good', 'has (shared)']], note: 'team.add(ann);  nationalTeam.add(ann);   // the same Player in two wholes', m: ['1', '2', '0'] },
    { tag: 'CONCEPT', n: 'Composition', h: 'Composition: the whole owns its parts outright',
      p: ['An `OrderLine` has no meaning without its `Order`, belongs to exactly one order and should disappear with it. That is **composition**. In Java, “disappear” means the garbage collector reclaims the parts when the whole becomes unreachable, which happens automatically only if **no one else holds a reference** to a part. So composition is enforced by encapsulation: the whole creates its parts itself and never hands them out.',
        'The code makes `Line` a `private static` nested class, creates lines inside `add(sku, qty, price)` and exposes only derived data (`skus()`, `totalCents()`). No caller can get a `Line`, so no caller can keep one alive or change one behind the order’s back. In databases the same idea appears as `ON DELETE CASCADE`, and in JPA as `orphanRemoval = true`.'],
      table: [['Question', 'Aggregation', 'Composition'], ['Who creates the part?', 'someone else', 'the whole'], ['Can the part be shared?', 'yes', 'no'], ['Does the part outlive the whole?', 'yes', 'no'], ['Java enforcement', 'none needed', 'private parts, no leaks'], ['Example', 'Team–Player', 'Order–OrderLine']],
      c: ['key', 'In Java, composition means the whole creates its parts and never lets a reference to them escape.'], on: ['whole', 'part'], f: [['whole', 'part', 'good', 'owns (exclusive)']], o: { mem: { c: ['Order#1.customer → Customer#1 (shared)', 'Order#1.lines → [Line#1, Line#2] (owned, private)', 'Order#2.customer → Customer#1'], hl: [1] } }, note: 'void add(String sku, int qty, long cents) { lines.add(new Line(sku, qty, cents)); }   // parts made inside', m: ['2', '1', '0'] },
    { tag: 'PROBLEM', n: 'Two-way links', h: 'Bidirectional associations: two references that must agree',
      p: ['When `Team` lists its players and each `Player` points back to its `team`, there are two references that describe one fact. Code that updates only one side (`team.players.add(p)` without setting `p.team`) leaves the model contradicting itself. The fix is to make **one** side own the update: `Team.add(p)` adds to the list and calls a package-private `p.joinInternal(this)`, and nobody else touches either reference.',
        'Cycles also break naive `toString`, `equals` and `hashCode`. If `Team.toString()` prints its players and `Player.toString()` prints its team, printing either recurses until `StackOverflowError`. The same happens with Lombok `@Data` or JPA entities on both sides of a relationship. Print only identifying fields of the other side (`team.name`), and base `equals` on an id, never on the linked collection.'],
      c: ['warn', 'Two-way references need one owning method that updates both sides, and `toString`/`equals` must not follow the cycle.'], bad: ['assoc'], on: ['whole', 'part'], f: [['whole', 'part', 'good', 'players'], ['part', 'whole', 'good', 'team']], note: 'void add(Player p) { players.add(p); p.joinInternal(this); }   // the only way in', m: ['1', '2', '0'] },
    { tag: 'THEORY', n: 'IS-A test', h: 'Theory: IS-A means substitutable, not “sounds like a kind of”',
      p: ['`extends` is justified only by a true **IS-A** relationship, and the test is the **Liskov substitution principle** (Barbara Liskov, 1987): wherever code expects the supertype, any subtype must work without the code noticing. “A square is a rectangle” sounds right in geometry, but a mutable `Square extends Rectangle` breaks code that calls `setWidth(5); setHeight(4)` and expects area 20.',
        'The JDK contains two famous violations from Java 1.0. `java.util.Stack extends Vector`, so a stack also offers `add(int index, E)` and `remove(int)` in the middle, breaking LIFO. `java.util.Properties extends Hashtable<Object, Object>`, so you can `put` non-String keys, after which `getProperty` silently ignores them. Both should have **contained** a `Vector` or `Hashtable` instead. Use `ArrayDeque` as a stack today.'],
      c: ['warn', 'If a subclass must disable, weaken or reinterpret a parent method, it is not an IS-A relationship.'], bad: ['whole'], on: ['part'], note: 'Stack<Integer> s = new Stack<>(); s.push(1); s.push(2); s.add(0, 99);   // LIFO broken', m: ['1', '1', '2'], hub: [['sys', 'solid-principles']] },
    { tag: 'CASE', n: 'Square', h: 'Case: why a mutable `Square` cannot extend `Rectangle`',
      p: ['`Rectangle` has `setWidth` and `setHeight`. `Square extends Rectangle` overrides both to keep the sides equal: `setWidth(w)` also sets the height. Now a method `stretch(Rectangle r) { r.setWidth(5); r.setHeight(4); return r.area(); }` returns 20 for a rectangle and 16 for a square. The method was correct for every `Rectangle`, so the subclass broke the parent’s contract (“setting width does not change height”).',
        'Fixes, in order of preference: make both types **immutable** (an immutable square is a perfectly good rectangle: no setter can break it); or give them a common interface `Shape { double area(); }` with no IS-A between them; or drop `Square` and add `Rectangle.isSquare()`. The lesson generalises: mutability and inheritance together are where substitutability usually breaks.'],
      c: ['key', 'Substitutability is about behaviour under the parent’s contract, and mutable state is where it usually fails.'], bad: ['part'], on: ['whole'], o: { mem: { c: ['stretch(new Rectangle()) → 5 × 4 = 20', 'stretch(new Square()) → setHeight(4) also sets width → 16'], hl: [1] } }, note: 'r.setWidth(5); r.setHeight(4); r.area()  → Rectangle 20, Square 16', m: ['1', '1', '2'] },
    { tag: 'CONCEPT', n: 'Composition wins', h: 'Favour composition over inheritance: wrap and forward',
      p: ['The Gang of Four wrote it in 1994 and Effective Java item 18 repeats it: favour object composition over class inheritance. Instead of `InstrumentedSet extends HashSet`, write a class that **holds** a `Set` and **forwards** each method to it, adding behaviour around the calls. Its `addAll` counts `c.size()` and forwards once; whatever `HashSet` does internally, nothing is counted twice, because the wrapper never sees the inner set’s self-calls.',
        'The wrapper also works for **any** `Set` passed to its constructor (`HashSet`, `TreeSet`, a concurrent set), which inheritance could never do: a subclass is welded to one parent class at compile time. Effective Java builds this as a reusable `ForwardingSet<E> implements Set<E>` that forwards every method, and `InstrumentedSet extends ForwardingSet` overriding only `add` and `addAll`.'],
      c: ['key', 'A wrapper depends only on the public API of what it wraps, so the wrapped class can change internals freely.'], on: ['deleg', 'whole'], f: [['whole', 'deleg', 'good', 'holds a Set'], ['deleg', 'part', 'good', 'forwards add']], note: 'class CountingSet<E> { private final Set<E> inner; boolean add(E e) { added++; return inner.add(e); } }', m: ['1', '1', '0'] },
    { tag: 'CONCEPT', n: 'Decorators', h: 'Delegation plus an interface: decorators in the JDK',
      p: ['When the wrapper implements the same interface as what it wraps, callers cannot tell them apart, and wrappers can be stacked. That is the **decorator** pattern. The JDK is full of it: `new BufferedReader(new InputStreamReader(System.in))`, `Collections.unmodifiableList(list)`, `Collections.synchronizedMap(map)`, `Collections.checkedList(list, String.class)`. Each adds one behaviour and forwards the rest.',
        'Compare the inheritance alternative: a `BufferedUnmodifiableSynchronizedArrayList` class for every combination. With composition, n behaviours give n small classes that combine at run time. Spring’s proxies (transactions, security, caching) are generated decorators of exactly this kind, which you will meet in M45.'],
      c: ['tip', 'Wrappers that implement the wrapped interface can be stacked in any order and combination at run time.'], on: ['deleg'], f: [['deleg', 'part', 'good', 'same interface']], note: 'List<String> safe = Collections.unmodifiableList(Collections.checkedList(list, String.class));', m: ['1', '1', '0'] },
    { tag: 'TRADE-OFF', n: 'Costs', h: 'What composition costs you',
      p: ['Forwarding is **boilerplate**: wrapping a 20-method interface means 20 one-line methods (an IDE or a reusable `Forwarding…` base class helps; Java has no built-in delegation syntax). Without a shared interface, the wrapper is **not substitutable**: a `CountingSet` that does not implement `Set` cannot be passed where a `Set` is expected.',
        'There is also the **self problem**: a wrapped object that registers `this` as a callback (with a listener, a scheduler) hands out itself, not the wrapper, so callbacks bypass the wrapper’s behaviour. And `equals` across wrapper and wrapped needs care. These costs are real, but they are visible and local, while inheritance’s costs (fragile base class, broken substitutability) are hidden and spread.'],
      table: [['', 'Inheritance', 'Composition'], ['Code to write', 'only overrides', 'forward every method'], ['Coupling', 'to parent internals', 'to public API'], ['Choose behaviour', 'compile time', 'run time'], ['Substitutable', 'automatic', 'needs a shared interface'], ['Callbacks to `this`', 'reach the subclass', 'can bypass the wrapper']],
      c: ['tip', 'Composition costs boilerplate and needs an interface for substitutability; inheritance costs hidden coupling.'], on: ['deleg'], dim: ['whole'], note: 'class Wrapper implements Set<E> { … 15 forwarding methods … }', m: ['1', '1', '0'] },
    { tag: 'CONCEPT', n: 'Inject parts', h: 'Constructor injection: let the caller choose the parts',
      p: ['A `ReportService` that writes `new SmtpMailer()` inside its constructor has a hard-wired composition: tests cannot replace the mailer, and switching to another mail provider means editing the service. Declare the dependency as an interface and accept it in the constructor: `ReportService(Mailer mailer)`. The caller, a `main` method, a test or a framework like Spring, decides which `Mailer` to plug in.',
        'This is **dependency injection** in its simplest form, and it is the composition principle applied to services. Fields assigned from constructor parameters can be `final`, the object is complete after construction, and the class lists its collaborators honestly in its constructor signature. Spring automates the wiring, but the design is plain Java (M40).'],
      c: ['key', 'Compose services from interfaces passed to the constructor, not from `new` calls hidden inside them.'], on: ['whole', 'assoc'], f: [['assoc', 'whole', 'good', 'injected']], note: 'new ReportService(new FakeMailer())   // in tests   ·   new ReportService(new SmtpMailer(cfg))   // in prod', m: ['1', '1', '0'] },
    { tag: 'INTERVIEW', n: 'The answers', h: 'Interview: the three questions you will get',
      p: ['“Aggregation vs composition?” Both are whole-part associations; in composition the whole owns its parts exclusively and they share its lifecycle (Order–OrderLine), in aggregation parts are independent and may be shared (Team–Player). In Java the difference is enforced by who creates the parts and whether references escape.',
        '“IS-A vs HAS-A?” IS-A is inheritance and must pass Liskov substitution; HAS-A is a field. “Why favour composition?” Inheritance couples you to the parent’s implementation (fragile base class), fixes the choice at compile time and allows only one parent; composition depends only on public APIs, can be chosen and combined at run time, and works with any implementation of an interface. Mention `Stack extends Vector` as the JDK’s own mistake.'],
      c: ['tip', 'Give one example per relationship and cite a JDK mistake: it shows you know the rule from experience, not from a list.'], on: ['whole', 'part', 'assoc', 'deleg'], note: 'composition: owns · aggregation: has · association: knows · IS-A: substitutable', m: ['1', '1', '1'] },
    { tag: 'RECAP', n: 'Rules', h: 'Recap: model the relationship you mean',
      p: ['Dependency is a parameter, association a field to an independent object, aggregation a field to shared parts, composition parts created inside and never leaked, generalisation `extends` (only for true substitutability) and realisation `implements`. Keep associations unidirectional where possible; when bidirectional, update both sides in one owning method and keep `toString`/`equals` off the cycle.',
        'Favour composition: wrap and forward, implement the same interface to stay substitutable and stackable, and inject collaborators through constructors. Inherit only when the subclass truly IS-A parent under the parent’s contract and the parent was designed for extension.'],
      table: [['Relationship', 'Java', 'Rule'], ['Association', 'field', 'do not own it'], ['Aggregation', 'field to shared parts', 'removing the whole removes links only'], ['Composition', 'create inside, private parts', 'never leak a part'], ['IS-A', '`extends`', 'must pass Liskov'], ['HAS-A + behaviour', 'wrap + forward', 'implement the same interface']],
      c: ['key', 'HAS-A gets a field and delegation; IS-A gets `extends` only if every subtype can stand in for the parent.'], on: ['whole', 'part', 'assoc', 'deleg'], f: [['whole', 'part', 'good', 'owns'], ['whole', 'deleg', 'good', 'delegates']], note: 'favour composition · inherit only for substitutable IS-A', m: ['1', '1', '1'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.util.*;

class Customer {                                              // independent lifecycle
    final String name;
    Customer(String name) { this.name = name; }
}

final class Order {
    private final Customer customer;                          // association: knows a Customer
    private final List<Line> lines = new ArrayList<>();       // composition: owns its lines

    Order(Customer customer) { this.customer = Objects.requireNonNull(customer); }

    void add(String sku, int qty, long unitCents) {           // parts are created inside
        lines.add(new Line(sku, qty, unitCents));
    }

    long totalCents() {
        long t = 0;
        for (Line l : lines) t += l.cents();
        return t;
    }

    List<String> skus() {                                     // parts never escape
        List<String> out = new ArrayList<>();
        for (Line l : lines) out.add(l.sku);
        return out;
    }

    String summary() { return customer.name + " " + skus() + " " + totalCents(); }

    private static final class Line {                         // nobody outside can hold a Line
        final String sku;
        final int qty;
        final long unitCents;
        Line(String sku, int qty, long unitCents) { this.sku = sku; this.qty = qty; this.unitCents = unitCents; }
        long cents() { return qty * unitCents; }
    }
}

class CountingSet<E> {                                        // composition instead of extends HashSet
    private final Set<E> inner;
    private int added;
    CountingSet(Set<E> inner) { this.inner = inner; }
    boolean add(E e) { added++; return inner.add(e); }
    boolean addAll(Collection<? extends E> c) { added += c.size(); return inner.addAll(c); }
    int size() { return inner.size(); }
    int added() { return added; }
}

public class Main {
    public static void main(String[] args) {
        Customer ann = new Customer("Ann");
        Order o1 = new Order(ann), o2 = new Order(ann);       // one customer, two orders
        o1.add("pen", 3, 150);
        o1.add("pad", 1, 400);
        o2.add("ink", 2, 999);
        System.out.println(o1.summary());
        System.out.println(o2.summary());

        CountingSet<String> s = new CountingSet<>(new HashSet<>());
        s.addAll(List.of("a", "b", "c"));
        System.out.println("size " + s.size() + ", counted " + s.added());
    }
}`, out: `Ann [pen, pad] 850
Ann [ink] 1998
size 3, counted 3` },
  codes: [
    { title: 'JAVA', name: 'Main.java', note: 'A bidirectional aggregation kept consistent by one owning method.', src: `import java.util.*;

class Team {
    final String name;
    private final List<Player> players = new ArrayList<>();
    Team(String name) { this.name = name; }

    void add(Player p) {                                   // the only way to link both sides
        if (players.contains(p)) return;
        players.add(p);
        p.joinInternal(this);
    }

    void remove(Player p) {
        if (players.remove(p)) p.joinInternal(null);       // the player survives, the link goes
    }

    List<String> roster() {
        List<String> r = new ArrayList<>();
        for (Player p : players) r.add(p.name);
        return r;
    }
}

class Player {
    final String name;
    private Team team;                                     // aggregation: a player outlives a team
    Player(String name) { this.name = name; }
    void joinInternal(Team t) { this.team = t; }
    String teamName() { return team == null ? "free agent" : team.name; }
    @Override public String toString() { return name + "@" + teamName(); }   // never print team.roster(): cycle
}

public class Main {
    public static void main(String[] args) {
        Team red = new Team("Red");
        Player ann = new Player("Ann"), bob = new Player("Bob");
        red.add(ann);
        red.add(bob);
        red.add(ann);
        System.out.println(red.roster() + " " + ann + " " + bob);
        red.remove(bob);
        System.out.println(red.roster() + " " + bob);
    }
}`, out: `[Ann, Bob] Ann@Red Bob@Red
[Ann] Bob@free agent` },
  ],
  quiz: [
    ['Order lines are created inside `Order` and never returned to callers. This models…', ['Aggregation', 'Composition', 'Dependency'], 1, 'Exclusive ownership and shared lifecycle, enforced by not leaking parts.'],
    ['Why is `java.util.Stack extends Vector` considered a design mistake?', ['Vector is slow', 'Stack inherits methods like add(index, e) that break LIFO: it is not substitutable', 'Stack should be an interface'], 1, 'HAS-A was modelled as IS-A; containing a Vector would have hidden those methods.'],
    ['What does a forwarding wrapper depend on?', ['The wrapped class’s internals', 'Only the public API of the wrapped object', 'Reflection'], 1, 'That is why it does not suffer from the fragile base class problem.'],
  ],
  cheat: ['Dependency: parameter/local. Association: field to an independent object.', 'Aggregation: has shared parts that outlive the whole (Team–Player).', 'Composition: owns parts exclusively; create inside, never leak (Order–OrderLine).', 'Generalisation = `extends` (IS-A); realisation = `implements`.', 'Bidirectional links: one owning method updates both sides; keep toString/equals off the cycle.', 'IS-A must pass Liskov: Stack extends Vector, Properties extends Hashtable, mutable Square extends Rectangle all fail.', 'Favour composition: wrap + forward; implement the same interface to stay substitutable (decorators).', 'Inject collaborators via constructor parameters typed as interfaces.'],
}),
'coupling-cohesion': lesson({
  min: 24,
  learn: ['Define coupling and cohesion and rank their classic kinds from worst to best', 'Recognise a god class and split it by responsibility', 'Apply the Law of Demeter and fix “train wreck” call chains', 'Assign responsibilities with Information Expert: put each rule where its data lives', 'Design a small domain (Customer, Account, Order) with a coordinating service that depends on abstractions', 'Measure coupling and cohesion with metrics and tools, and know when decoupling goes too far'],
  met: ['Coupling', 'Cohesion', 'Hops'],
  boxes: [['cust', 'Customer', 'user', 'tier, city'], ['acct', 'Account', 'dollar', 'balance rule'], ['order', 'Order', 'doc', 'lines, total'], ['svc', 'CheckoutService', 'gear', 'coordinates']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'WHO OWNS WHICH RULE', c: ['Customer: discountPercent() from its tier', 'Account: debit() refuses overdrafts', 'Order: total() = subtotal × (100 − discount) / 100', 'CheckoutService: order.total() → account.debit() → receipts.record()'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Customers, accounts and orders: where should each rule live?',
      p: ['A shop needs three rules: gold customers get 10% off, an account may never go negative, and an order’s total is its lines minus the customer’s discount. One way is a 600-line `OrderManager` that reads every field it needs and decides everything. Another is to give each rule to the class that holds its data and let a thin service coordinate. Both compile; only one survives a year of changes.',
        'Two measures tell them apart. **Coupling** is how much a class depends on others: how many classes it knows and how much of their insides. **Cohesion** is how strongly the things inside one class belong together. The goal, stated by Larry Constantine and Ed Yourdon in the 1970s and still true: **low coupling, high cohesion**. This lesson turns that slogan into concrete Java decisions.'],
      c: ['key', 'Low coupling means changes stay local; high cohesion means each class has one clear reason to exist.'], on: ['cust', 'acct', 'order', 'svc'], f: [['svc', 'order', 'good', 'total()'], ['svc', 'acct', 'good', 'debit()']], note: 'OrderManager (600 lines, knows everything)   vs   Customer · Account · Order · CheckoutService', m: ['high', 'low', '3'] },
    { tag: 'THEORY', n: 'Coupling', h: 'Theory: kinds of coupling, from worst to best',
      p: ['Structured design ranked coupling by how much one module knows about another. **Content** coupling reaches into another module’s internals (reflection on private fields, modifying another class’s array). **Common** coupling shares global mutable state (`public static` mutable fields, singletons with setters). **Control** coupling passes flags that tell the other module what to do (`process(order, true, false)`).',
        '**Stamp** coupling passes a whole structure when only a part is needed (`printLabel(Customer c)` that uses only the city). **Data** coupling passes only the values needed, as simple parameters or small value objects, and is the goal. In Java terms: depend on few types, on their public methods rather than their fields, and preferably on interfaces rather than concrete classes.'],
      table: [['Kind', 'Java example', 'Verdict'], ['Content', 'reflection on another class’s private field', 'worst'], ['Common', '`public static List<Order> ALL`', 'bad'], ['Control', '`save(order, true, false)`', 'smell'], ['Stamp', '`label(Customer c)` using only `c.city()`', 'acceptable'], ['Data', '`label(String city)`', 'best']],
      c: ['tip', 'Boolean flag parameters are control coupling: split the method into two well-named ones.'], on: ['svc'], bad: ['cust'], note: 'save(order, true, false)  →  saveDraft(order) / publish(order)', m: ['high', 'low', '3'] },
    { tag: 'THEORY', n: 'Cohesion', h: 'Theory: kinds of cohesion, from worst to best',
      p: ['Cohesion asks why the members of a class are together. **Coincidental**: no reason (`Utils` with `formatDate`, `sendEmail` and `parseCsv`). **Logical**: same category, different jobs (`Validators` for every entity). **Temporal**: they run at the same time (`StartupTasks`). **Procedural** and **communicational**: steps of one procedure, or operations on the same data. **Functional**: everything contributes to one well-defined responsibility.',
        'A quick test: can you describe the class in one sentence without “and”? “An `Account` holds a balance and enforces that it never goes negative” passes. “`OrderManager` prices orders and sends emails and writes PDFs and talks to the database” fails four times. This is also the **single responsibility principle** (M32): a class should have one reason to change.'],
      table: [['Kind', 'Example', 'Verdict'], ['Coincidental', '`Utils` grab bag', 'worst'], ['Logical', '`AllValidators`', 'weak'], ['Temporal', '`StartupTasks`', 'weak'], ['Communicational', 'methods sharing one data set', 'good'], ['Functional', '`Account` with balance rules', 'best']],
      c: ['key', 'If a class needs “and” to describe it, it probably has more than one responsibility.'], on: ['acct'], note: '“Account holds a balance and never lets it go negative”   ✓', m: ['high', 'low', '3'] },
    { tag: 'PROBLEM', n: 'God class', h: 'The god class: low cohesion and high coupling in one file',
      p: ['A **god class** knows and does too much: `OrderManager` with fields for the database, the mailer and the PDF engine, and methods for pricing, stock, email templates and invoices. Every feature touches it, so it becomes a merge-conflict magnet; testing one rule needs mocks for everything; and it depends on most of the codebase, so almost any change elsewhere can break it.',
        'Symptoms you can measure: hundreds of lines, dozens of fields, method names grouped by unrelated prefixes, constructor parameters for unrelated services, and getters on other classes called only from here. The cure is to move each rule to the class that owns its data (next steps) and keep, at most, a thin coordinator that calls them in order.'],
      c: ['warn', 'A class that imports half the project and changes in every pull request is a god class; split it by responsibility.'], bad: ['svc'], on: ['cust', 'acct', 'order'], f: [['svc', 'cust', 'bad', 'reads fields'], ['svc', 'acct', 'bad', 'sets balance'], ['svc', 'order', 'bad', 'computes total']], note: 'class OrderManager { Db db; Mailer m; Pdf pdf; price(); stock(); email(); invoice(); … }', m: ['high', 'low', '5'] },
    { tag: 'CONCEPT', n: 'Demeter', h: 'The Law of Demeter: talk only to your immediate friends',
      p: ['The **Law of Demeter** (Northeastern University, 1987) says a method `m` of object `O` should only call methods on: `O` itself, `m`’s parameters, objects `m` creates, and `O`’s own fields. Not on objects returned by those calls. `order.getCustomer().getAddress().getCity()` breaks it twice: the caller now depends on `Order`, `Customer` and `Address` and on how they are connected.',
        'Such **train wrecks** spread structural knowledge: rename `Address` or let a customer have two addresses and every chain breaks. They also multiply null risks, as the second code tab shows: each hop is a place for a `NullPointerException`. The law is about **knowledge**, not dots: `stream.filter(…).map(…).toList()` and builder chains call methods on the same kind of object and are fine.'],
      c: ['key', 'Each extra hop in `a.getB().getC().doIt()` is another class whose structure the caller now depends on.'], bad: ['cust'], on: ['order'], f: [['svc', 'order', 'good', 'friend'], ['svc', 'cust', 'bad', 'stranger via order']], o: { mem: { c: ['order.getCustomer().getAddress().getCity()   // 3 classes known', 'order.shipTo()   // 1 class known'], hl: [1] } }, note: 'u.profile.address.city  →  u.city()   // one place knows the path', m: ['high', 'low', '3'] },
    { tag: 'CONCEPT', n: 'Fixing chains', h: 'Fixing a chain: move the question to the object that can answer it',
      p: ['Do not just wrap the chain in a getter on the caller’s side. Ask who naturally knows the answer, and add a method there: `order.shipTo()` returns the destination; how the order finds it (via its customer, a shipping override, a pickup point) is now private to `Order`. Callers depend on one class instead of three, and the null handling lives in one place.',
        'Be careful not to swing to the opposite extreme: adding a forwarding method to `Order` for every method of `Customer` makes `Order` a pass-through with low cohesion. Add only methods that answer questions about the order (“where does it ship?”, “what is its discount?”). If callers need many unrelated customer facts, they should get the `Customer` from where it is managed, not through the order.'],
      c: ['tip', 'Add the method the caller wishes existed to the class that owns the answer, and only if it belongs to that class’s responsibility.'], on: ['order'], dim: ['cust'], f: [['svc', 'order', 'good', 'shipTo()']], note: 'String shipTo() { return customer.city(); }   // in Order: one hop, inside the owner', m: ['mid', 'mid', '1'] },
    { tag: 'CONCEPT', n: 'Information Expert', h: 'Information Expert: give each rule to the class with the data',
      p: ['Craig Larman’s GRASP principles start with **Information Expert**: assign a responsibility to the class that has the information to fulfil it. The discount depends on the customer’s tier, so `Customer.discountPercent()` computes it. The overdraft rule depends on the balance, so `Account.debit(amount)` enforces it. The total depends on the lines and the discount, so `Order.total()` computes it, asking its customer for the percentage.',
        'This is tell-don’t-ask at the domain level, and it raises cohesion and lowers coupling at the same time: no class needs another’s fields, each rule exists exactly once, and changing the gold discount touches one method. When a rule needs data from several objects, the one holding most of it (or a small new class, such as a `Pricing` policy) takes the job.'],
      table: [['Rule', 'Data it needs', 'Expert'], ['discount %', 'tier', '`Customer`'], ['no overdraft', 'balance', '`Account`'], ['order total', 'lines + discount', '`Order`'], ['run the checkout', 'order, account, receipts', '`CheckoutService`']],
      c: ['key', 'Put each rule next to the data it reads; then no other class needs that data.'], on: ['cust', 'acct', 'order'], o: { mem: { c: ['Customer: discountPercent() from its tier', 'Account: debit() refuses overdrafts', 'Order: total() = subtotal × (100 − discount) / 100', 'CheckoutService: order.total() → account.debit() → receipts.record()'], hl: [0, 1, 2] } }, note: 'customer.discountPercent() · account.debit(x) · order.total()', m: ['low', 'high', '1'] },
    { tag: 'CONCEPT', n: 'The service', h: 'A thin service coordinates and depends on abstractions',
      p: ['Some work spans objects: checking out needs an order, an account and somewhere to record receipts. `CheckoutService.checkout(order, account)` coordinates: it asks the order for its total, tells the account to debit it, and records the outcome. It contains **no** business rules of its own: the discount, the overdraft check and the total are all delegated to their experts.',
        'The service depends on `Receipts`, an interface, not on a database class: `CheckoutService(Receipts receipts)`. In `main` it gets `log::add`; in production it might get a JDBC repository; in a test, a list. This is the **dependency inversion principle**: high-level policy depends on abstractions, and details implement them. The arrows of compile-time dependency point from details toward the core, not the other way.'],
      c: ['tip', 'Services coordinate experts and depend on interfaces; if a service contains `if` statements about business rules, a rule is probably in the wrong place.'], on: ['svc'], f: [['svc', 'order', 'good', 'total()'], ['svc', 'acct', 'good', 'debit()']], o: { mem: { c: ['Customer: discountPercent() from its tier', 'Account: debit() refuses overdrafts', 'Order: total() = subtotal × (100 − discount) / 100', 'CheckoutService: order.total() → account.debit() → receipts.record()'], hl: [3] } }, note: 'CheckoutService(Receipts receipts)   // interface; log::add in main, a repository in prod', m: ['low', 'high', '1'], hub: [['sys', 'solid-principles']] },
    { tag: 'CONCEPT', n: 'Measuring', h: 'Measuring coupling and cohesion',
      p: ['Robert Martin’s package metrics count **afferent coupling** Ca (how many outside classes depend on this one) and **efferent coupling** Ce (how many outside classes this one depends on). **Instability** I = Ce / (Ca + Ce): near 0 means many depend on it and it depends on little (make it stable and abstract); near 1 means it depends on much and little depends on it (fine for UI or glue code).',
        'For cohesion, **LCOM** (lack of cohesion of methods) measures how many method pairs share no fields: a high value suggests the class is several classes. Tools: `jdeps` (in the JDK) prints package and module dependencies; ArchUnit writes architecture rules as unit tests (“domain must not depend on infrastructure”); SonarQube and IntelliJ’s dependency matrix show cycles and hotspots.'],
      table: [['Metric', 'Meaning', 'Watch for'], ['Ca', 'incoming dependencies', 'high on volatile classes'], ['Ce', 'outgoing dependencies', 'high on core domain'], ['I = Ce/(Ca+Ce)', 'instability 0..1', 'stable things depending on unstable'], ['LCOM', 'methods not sharing fields', 'high = split the class'], ['Cycles', 'A → B → A', 'any, between packages']],
      c: ['tip', '`jdeps -verbose:class app.jar` and an ArchUnit test turn coupling from opinion into a checked fact.'], on: ['svc', 'order'], note: 'I = Ce / (Ca + Ce)   ·   jdeps -s app.jar   ·   ArchUnit: noClasses().that()…dependOnClassesThat()…', m: ['low', 'high', '1'] },
    { tag: 'TRADE-OFF', n: 'Too far', h: 'Decoupling has a cost: do not interface everything',
      p: ['Every interface, event or indirection layer added to reduce coupling also adds a file, a jump when reading code, and a place for configuration errors. An interface with exactly one implementation that will never have another (`OrderServiceImpl implements OrderService`) mostly adds ceremony. Events that replace a direct call hide the flow, so nobody can see what happens after `publish(event)` without searching the whole codebase.',
        'Decouple where change is likely or where a boundary is real: around I/O (databases, HTTP, clocks, randomness), between modules owned by different teams, and around anything you need to fake in tests. Keep plain method calls and concrete classes inside a cohesive module. **YAGNI** (“you aren’t gonna need it”) applies: you can always extract an interface later, and IDEs do it in seconds.'],
      c: ['warn', 'Indirection is not free: add interfaces at real boundaries (I/O, teams, tests), not by reflex.'], on: ['svc'], dim: ['cust', 'acct'], note: 'interface OrderService + OrderServiceImpl (only one ever)   // ceremony, not decoupling', m: ['low', 'high', '1'] },
    { tag: 'CASE', n: 'Refactor', h: 'Case: turning a god method into collaborating objects',
      p: ['Before: `checkout(Order o, Account a)` in `OrderManager` reads `o.getCustomer().getTier()`, computes the discount with an `if`, loops over `o.getLines()` to sum prices, checks `a.getBalance() >= total`, calls `a.setBalance(a.getBalance() - total)` and finally writes a log line through a static `Logger.INSTANCE`. It is common coupling (the static logger), content-like coupling (setters on the balance) and a Demeter violation, in fifteen lines.',
        'After: the discount moves to `Customer`, the sum and discount to `Order.total()`, the balance rule to `Account.debit()`, the logger becomes an injected `Receipts`. The service shrinks to three calls, every rule is testable on its own class without mocks, and the gold discount or the overdraft rule can change without touching checkout. That is the shape of the first code tab.'],
      c: ['key', 'Refactor by moving each rule to its data, replacing setters with intent methods and globals with injected interfaces.'], on: ['cust', 'acct', 'order', 'svc'], f: [['svc', 'order', 'good', 'total()'], ['svc', 'acct', 'good', 'debit()']], note: 'before: 15 lines, 4 classes’ internals   ·   after: total() → debit() → record()', m: ['low', 'high', '1'] },
    { tag: 'INTERVIEW', n: 'The answer', h: 'Interview: explain “high cohesion, low coupling” with one example',
      p: ['Define both: coupling is the degree to which a class depends on other classes, especially on their internals; cohesion is how closely the responsibilities inside a class belong together. Low coupling keeps changes local and makes testing easy; high cohesion makes classes small, understandable and reusable. They usually improve together, because moving a rule to the class that owns the data does both.',
        'Then give the example: an `OrderManager` god class versus `Customer.discountPercent()`, `Account.debit()`, `Order.total()` and a thin `CheckoutService` that depends on a `Receipts` interface. Mention the Law of Demeter (no train wrecks), Information Expert, and that flag parameters and global mutable state are classic coupling smells. Finish with the caveat about over-abstraction.'],
      c: ['tip', 'Definitions, one before/after example, Demeter and Information Expert, and one caveat: that is a complete answer.'], on: ['cust', 'acct', 'order', 'svc'], note: 'god class → experts + thin coordinator + interfaces at boundaries', m: ['low', 'high', '1'] },
    { tag: 'RECAP', n: 'Rules', h: 'Recap: the coupling and cohesion checklist',
      p: ['Aim for data coupling: pass what is needed, depend on public methods and interfaces, avoid global mutable state, flag parameters and reaching into other objects’ structure. Aim for functional cohesion: one responsibility per class, describable without “and”; split god classes by moving each rule to the class with its data.',
        'Follow the Law of Demeter: talk to `this`, parameters, created objects and fields, and add intent methods (`order.shipTo()`) instead of chains. Coordinate with thin services that depend on abstractions. Measure with Ca/Ce/instability, LCOM, `jdeps` and ArchUnit, and put interfaces at real boundaries only.'],
      table: [['Smell', 'Fix'], ['god class', 'move rules to their data (Information Expert)'], ['`a.getB().getC().x()`', 'intent method on the owner'], ['boolean flag parameter', 'two named methods'], ['static mutable state', 'inject a collaborator'], ['setter used for business rules', 'intent method that validates'], ['interface with one impl, no boundary', 'just use the class']],
      c: ['key', 'Rules live with their data, services coordinate through interfaces, and callers talk only to their friends.'], on: ['cust', 'acct', 'order', 'svc'], f: [['svc', 'order', 'good', 'tell'], ['svc', 'acct', 'good', 'tell']], note: 'low coupling + high cohesion = local change + easy tests', m: ['low', 'high', '1'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.util.*;

enum Tier { REGULAR, GOLD }

final class Customer {
    private final String name;
    private final Tier tier;
    private final String city;
    Customer(String name, Tier tier, String city) { this.name = name; this.tier = tier; this.city = city; }
    String name() { return name; }
    int discountPercent() { return tier == Tier.GOLD ? 10 : 0; }    // the expert on its own discount
    String city() { return city; }
}

final class Account {
    private long cents;
    Account(long cents) { this.cents = cents; }
    boolean debit(long amount) {                                     // guards its own balance
        if (amount <= 0 || amount > cents) return false;
        cents -= amount;
        return true;
    }
    long balance() { return cents; }
}

final class Order {
    private final Customer customer;
    private final Map<String, Long> lines = new LinkedHashMap<>();
    Order(Customer customer) { this.customer = customer; }
    Order add(String sku, long cents) { lines.merge(sku, cents, Long::sum); return this; }
    long subtotal() {
        long s = 0;
        for (long c : lines.values()) s += c;
        return s;
    }
    long total() { return subtotal() * (100 - customer.discountPercent()) / 100; }
    String shipTo() { return customer.city(); }                     // callers never chain through customer
}

interface Receipts { void record(String line); }                    // abstraction at the I/O boundary

final class CheckoutService {
    private final Receipts receipts;
    CheckoutService(Receipts receipts) { this.receipts = receipts; }
    boolean checkout(Order order, Account account) {                 // coordinates, owns no business rule
        long total = order.total();
        boolean paid = account.debit(total);
        receipts.record((paid ? "PAID " : "DECLINED ") + total + " ship to " + order.shipTo());
        return paid;
    }
}

public class Main {
    public static void main(String[] args) {
        List<String> log = new ArrayList<>();
        CheckoutService svc = new CheckoutService(log::add);
        Customer gold = new Customer("Ann", Tier.GOLD, "Pune");
        Order o = new Order(gold).add("book", 2000).add("pen", 500).add("pen", 500);
        Account acct = new Account(5000);
        svc.checkout(o, acct);
        svc.checkout(o, acct);
        log.forEach(System.out::println);
        System.out.println("balance " + acct.balance());
    }
}`, out: `PAID 2700 ship to Pune
DECLINED 2700 ship to Pune
balance 2300` },
  codes: [
    { title: 'JAVA', name: 'Main.java', note: 'A train wreck vs one method that owns the path (and its nulls).', src: `import java.util.*;

class Address { final String city; Address(String c) { city = c; } }
class Profile { final Address address; Profile(Address a) { address = a; } }

class User {
    final Profile profile;
    User(Profile p) { profile = p; }
    String city() {                                    // one place knows the path and its nulls
        return profile == null || profile.address == null ? "unknown" : profile.address.city;
    }
}

public class Main {
    public static void main(String[] args) {
        List<User> users = List.of(
            new User(new Profile(new Address("Pune"))),
            new User(new Profile(null)),
            new User(null));
        for (User u : users) {
            String viaChain;
            try {
                viaChain = u.profile.address.city;         // the caller knows three classes
            } catch (NullPointerException e) {
                viaChain = "NPE";
            }
            System.out.println(viaChain + " | " + u.city());
        }
    }
}`, out: `Pune | Pune
NPE | unknown
NPE | unknown` },
  ],
  quiz: [
    ['`save(order, true, false)` is an example of…', ['Data coupling', 'Control coupling', 'Functional cohesion'], 1, 'Flags tell the callee what to do; split into named methods.'],
    ['Which call violates the Law of Demeter?', ['`order.total()`', '`order.getCustomer().getAddress().getCity()`', '`list.stream().map(f).toList()`'], 1, 'It reaches through two strangers; stream chains stay on one abstraction.'],
    ['By Information Expert, who should compute a gold customer’s discount?', ['CheckoutService', 'Customer', 'Account'], 1, 'The customer holds the tier, the data the rule needs.'],
  ],
  cheat: ['Coupling = dependence on others; cohesion = togetherness inside. Aim low / high.', 'Coupling, worst → best: content, common (globals), control (flags), stamp, data.', 'Cohesion, worst → best: coincidental, logical, temporal, …, functional (one sentence, no “and”).', 'God class: split by moving rules to their data.', 'Law of Demeter: call this, params, created objects, fields; no `a.getB().getC()`. Fluent chains are fine.', 'Information Expert (GRASP): the class with the data owns the rule.', 'Thin services coordinate experts and depend on interfaces (DIP).', 'Measure: Ca, Ce, I = Ce/(Ca+Ce), LCOM; jdeps, ArchUnit. Interfaces at real boundaries only.'],
}),
};
