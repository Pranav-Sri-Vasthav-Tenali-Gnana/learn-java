import { lesson } from '../mk.js';
export default {
'class-anatomy': lesson({
  min: 24,
  learn: ['Name every kind of class member: fields, methods, constructors, initializer blocks, nested types', 'Predict default values of fields and explain why locals have none', 'Write constructors, overload them and chain them with `this(…)`', 'Use `this` to resolve shadowing, pass the current object and chain calls', 'Walk through `new` step by step: load, allocate, zero, `<init>`, reference', 'Spot the classic traps: `name = name`, a “constructor” with a return type, leaking `this`'],
  met: ['Fields', 'Constructors', 'Objects'],
  boxes: [['cls', 'Class (blueprint)', 'doc', 'fields + methods + ctors'], ['new', 'new', 'bolt', 'allocate + zero'], ['init', '<init>', 'gear', 'constructor runs'], ['obj', 'Object on heap', 'grid', 'state + identity']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'FRAME → HEAP', c: ['main: a → Account#1', 'Account#1 { owner="Ann", balance=100 }'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'What does a class declare, and what happens on `new Account("Ann", 100)`?',
      p: ['A **class** is a blueprint: it declares what state each object carries (**fields**), what each object can do (**methods**), and how a fresh object is put into a valid state (**constructors**). Nothing exists at run time until `new` creates an **instance**. Each instance gets its own copy of every instance field, while the methods are stored once, with the class, in Metaspace.',
        'This lesson takes one small class, `Account`, apart piece by piece. We follow `new Account("Ann", 100)` from the bytecode `new` instruction through field zeroing, the `super()` call and the constructor body, until a reference comes back. On the way we meet `this`, overloading, constructor chaining and the traps interviewers love: shadowed fields, “constructors” with a return type and objects that leak before they are finished.'],
      c: ['key', 'A class is the blueprint; an object is one instance with its own copy of every instance field.'], on: ['cls', 'obj'], note: 'class Account { String owner; long balance; Account(String o, long b) { … } }', f: [['cls', 'obj', 'good', 'new makes an instance']], m: ['2', '1', '1'] },
    { tag: 'THEORY', n: 'Members', h: 'Theory: the five kinds of class member',
      p: ['The Java Language Specification (chapter 8) lists what a class body may contain. **Fields** hold state. **Methods** hold behaviour. **Constructors** initialise new instances; they are not members in the JLS sense (they are not inherited). **Initializer blocks**, `{ … }` and `static { … }`, run code during instance or class initialisation. **Member types** are nested classes, interfaces, enums and records.',
        'Each member is either **instance** (belongs to one object) or **static** (belongs to the class). Each has an access level: `private`, package-private (no keyword), `protected` or `public`. A top-level class itself can only be `public` or package-private. The order you write members in does not matter to the compiler, except that field initialisers and initializer blocks run in textual order.'],
      table: [['Member', 'Example', 'Instance or static?'], ['Field', '`private long balance;`', 'either'], ['Method', '`void deposit(long amt)`', 'either'], ['Constructor', '`Account(String owner)`', 'always about an instance'], ['Initializer block', '`{ log("new"); }` / `static { … }`', 'either'], ['Member type', '`static class Entry { }`', 'either (inner vs static nested)']],
      c: ['tip', 'Constructors are not inherited and are not methods: a subclass never gets its parent’s constructors for free.'], on: ['cls'], note: 'class body = fields · methods · constructors · { initializers } · nested types', m: ['2', '2', '0'] },
    { tag: 'CONCEPT', n: 'Fields & defaults', h: 'Fields get default values; local variables do not',
      p: ['When `new` allocates an object, the JVM **zeroes** its memory before any of your code runs. So every instance field starts at a default: `0` for numeric types, `\\u0000` for `char`, `false` for `boolean`, `null` for references. A field you never assign still has a well-defined value, which is why `new Account().owner` prints `null` rather than garbage.',
        'Local variables are different. They live in the stack frame, are not zeroed, and the compiler enforces **definite assignment**: reading `int x; System.out.println(x);` is a compile error, “variable x might not have been initialized”. The difference is deliberate: the compiler can prove a local is assigned along every path, but cannot do that for a field that any method may set later.'],
      table: [['Type', 'Field default', 'Local without assignment'], ['`int`, `long`, `double` …', '`0`, `0L`, `0.0`', 'compile error on read'], ['`boolean`', '`false`', 'compile error on read'], ['`char`', '`\\u0000`', 'compile error on read'], ['any reference', '`null`', 'compile error on read']],
      c: ['key', 'Fields are zeroed by the JVM; locals must be definitely assigned before use.'], on: ['obj'], o: { mem: { c: ['Account#1 { owner=null, balance=0 } (after zeroing)', 'main: int x (unassigned: cannot be read)'], hl: [0] } }, note: 'new Account() → owner == null, balance == 0   ·   int x; print(x) → does not compile', m: ['2', '0', '1'] },
    { tag: 'CONCEPT', n: 'Methods', h: 'Methods: signature, overloading and the hidden `this` parameter',
      p: ['A method’s **signature** is its name plus its parameter types: `deposit(long)`. The return type, parameter names and `throws` clause are not part of it. Two methods in one class may share a name if their parameter lists differ: that is **overloading**, and the compiler picks the most specific match at compile time. Two methods that differ only in return type do not compile.',
        'An instance method has an extra, invisible parameter: the object it was called on. In the bytecode it sits in local slot 0 and the source calls it `this`. `a.deposit(50)` compiles to “push `a`, push `50`, `invokevirtual Account.deposit(J)V`”. A `static` method has no slot 0 object, which is exactly why it cannot use instance fields without naming an object.'],
      c: ['tip', 'Signature = name + parameter types. Return type does not count, so you cannot overload on it.'], on: ['cls'], o: { mem: { c: ['deposit frame: slot0 this → Account#1', 'slot1-2 amt = 50 (long takes 2 slots)'], hl: [0] } }, note: 'a.deposit(50)  →  aload a; ldc2_w 50; invokevirtual deposit(J)V', m: ['2', '0', '1'] },
    { tag: 'CONCEPT', n: 'Constructors', h: 'Constructors: no return type, same name, and a default one only if you write none',
      p: ['A constructor has the class’s name and **no return type**, not even `void`. Its job is to establish the object’s invariants: after it returns, the object must be usable. It can take parameters, be overloaded, throw exceptions and have any access modifier; a `private` constructor stops outside code from calling `new` (singletons, utility classes, factories).',
        'If a class declares **no** constructor, the compiler adds a **default constructor**: no parameters, same access as the class, body `super();`. The moment you write any constructor, that free one disappears. So adding `Account(String owner)` breaks every existing `new Account()` call, and a subclass whose constructor implicitly calls `super()` stops compiling too.'],
      c: ['warn', 'Write one constructor and the compiler-generated no-arg constructor is gone.'], on: ['init'], note: 'class A { }  ≡  class A { A() { super(); } }   ·   add A(int x) → new A() no longer compiles', m: ['2', '1', '0'] },
    { tag: 'PROBLEM', n: 'Fake constructor', h: 'Trap: `void Account()` is a method, not a constructor',
      p: ['Give a “constructor” a return type and it silently becomes an ordinary method that happens to share the class’s name. `public void Account() { balance = 100; }` compiles, the class still has its default constructor, and `new Account()` leaves `balance` at `0`. Nothing calls the method unless you write `a.Account()`, which reads as nonsense but is legal.',
        'Compilers accept this because a method may have any name, including the class name. IDEs and linters warn (“method name same as class name”), and code review should too. The same trap appears when people copy a constructor into a subclass and forget to rename it: it becomes a method of the subclass, and the subclass gets a default constructor instead.'],
      c: ['warn', 'A return type turns a would-be constructor into a method; the object is never initialised by it.'], bad: ['init'], on: ['obj'], o: { mem: { c: ['Account#1 { balance=0 } (void Account() never ran)'], hl: [0] } }, note: 'public void Account() { balance = 100; }   // a METHOD. new Account().balance == 0', m: ['2', '1', '1'] },
    { tag: 'CONCEPT', n: '`this`', h: '`this`: resolve shadowing, pass yourself, return yourself',
      p: ['Inside an instance method or constructor, `this` is a final reference to the current object. Its most common use is **disambiguation**: a parameter named `owner` **shadows** the field `owner`, so plain `owner` means the parameter and `this.owner` means the field. Writing `this.owner = owner;` is the idiomatic constructor line.',
        'Two more uses. **Passing yourself**: `registry.add(this)` or `listener.onChange(this)` hands the current object to someone else. **Fluent chaining**: a method that ends with `return this;` lets callers write `sb.append("a").append("b")` or `builder.name("x").age(3).build()`. `this` does not exist in a `static` context: there is no current object, so `this` there is a compile error.'],
      c: ['key', '`this.x = x;` assigns the field from the parameter; without `this.` both names mean the parameter.'], on: ['init', 'obj'], note: 'Account(String owner) { this.owner = owner; }   ·   Account deposit(long a) { balance += a; return this; }', m: ['2', '1', '1'] },
    { tag: 'PROBLEM', n: 'name = name', h: 'The shadowing bug: `owner = owner;` assigns the parameter to itself',
      p: ['Forget `this.` and the line `owner = owner;` copies the parameter into itself. It compiles (javac does not even warn by default), the field keeps its default `null`, and the bug shows up far away as a `NullPointerException` or a blank name on a report. It is one of the most common beginner bugs and a favourite “what does this print?” question.',
        'Defences: always write `this.field = param` in constructors and setters; turn on IDE inspections (“assignment to itself”); make fields `final`, because a `final` field that is never assigned makes the constructor fail to compile, turning the silent bug into a compile error. Records (Java 16) remove the boilerplate altogether: the compiler writes the assignments.'],
      c: ['tip', 'Make fields final: a forgotten assignment then becomes a compile error instead of a null at run time.'], bad: ['obj'], on: ['init'], o: { mem: { c: ['ctor: owner(param) = owner(param)', 'Account#1 { owner=null } (field never set)'], hl: [1] } }, note: 'Account(String owner) { owner = owner; }   →   a.owner == null', m: ['2', '1', '1'] },
    { tag: 'CONCEPT', n: 'Chaining', h: 'Overloaded constructors chain with `this(…)`',
      p: ['A class often offers several constructors: `Account(String owner)`, `Account(String owner, long opening)`. Rather than copy the field assignments into each, the shorter one delegates with `this(owner, 0)`. Only one constructor then contains the real logic and the validation, so invariants are enforced in one place. A constructor can call `this(…)` or `super(…)`, never both.',
        'Until Java 24 the `this(…)` or `super(…)` call had to be the **first statement**; if you wrote neither, the compiler inserted `super()`. Java 25 (JEP 513, **flexible constructor bodies**) allows statements **before** it, as long as they do not use the object under construction: you may validate arguments or compute values, but not read fields or call instance methods. That ends the old trick of hiding validation in a static helper inside the argument list.'],
      c: ['key', 'Put the real work in one “canonical” constructor and make the others delegate with this(…).'], on: ['init'], v: 'Java 25: flexible constructor bodies', note: 'Account(String o) { this(o, 0); }   ·   Java 25: Account(String o, long b) { if (b < 0) throw …; this(o, b, "EUR"); }', m: ['2', '3', '1'] },
    { tag: 'THEORY', n: 'new, step by step', h: 'Theory: what `new Account("Ann", 100)` does, instruction by instruction',
      p: ['`javap -c` shows the expression compiles to `new Account` → `dup` → push arguments → `invokespecial Account.<init>(Ljava/lang/String;J)V`. The `new` instruction first makes sure the class is **loaded, linked and initialised** (static initialisers run once, on first use). It then **allocates** the object, usually in the thread’s TLAB, **zeroes** the fields and writes the header. The reference is pushed twice: one copy is consumed by `<init>`, the other is the expression’s value.',
        '`<init>` is the constructor compiled into a method. It first calls `super(…)` (all the way up to `Object`), then runs **field initialisers and instance initializer blocks** in textual order, then the rest of the constructor body. Only when `<init>` returns does the caller store the reference in `a`. Lesson 3 of this module (`initialization-order`) works through the full ordering puzzle with statics and inheritance.'],
      table: [['#', 'Step', 'Who'], ['1', 'Load + link + initialise class (first use only)', 'JVM'], ['2', 'Allocate memory (TLAB bump), zero fields, write header', '`new` bytecode'], ['3', 'Call `super(…)` up the chain to `Object()`', '`<init>`'], ['4', 'Field initialisers + `{ }` blocks, in source order', '`<init>`'], ['5', 'Rest of the constructor body', '`<init>`'], ['6', 'Reference stored in the variable', 'caller']],
      c: ['key', 'new = class init (once) → allocate + zero → super() → field initialisers → ctor body → reference.'], on: ['new', 'init', 'obj'], f: [['new', 'init', 'good', 'invokespecial <init>'], ['init', 'obj', 'good', 'fields set']], note: 'new #2 Account; dup; ldc "Ann"; ldc2_w 100; invokespecial Account.<init>(String, long)', m: ['2', '2', '1'] },
    { tag: 'CONCEPT', n: 'Static factories', h: 'Alternative: named static factory methods',
      p: ['Constructors all share one name, so `new Account("Ann", 100)` and `new Account("Ann", 100, true)` say nothing about what the extra `true` means. A **static factory method** can have a meaningful name, `Account.withOpening("Ann", 100)` or `Account.frozen("Ann")`, can return a cached instance or a subclass, and can return `null` or an `Optional` when creation is not possible.',
        'The JDK is full of them: `List.of`, `Integer.valueOf` (caches −128..127), `Optional.empty`, `Path.of`, `LocalDate.of`. The usual pattern is a `private` constructor plus public factories, which also keeps the option to change the implementation later. The cost is discoverability: factories do not stand out in docs the way constructors do, so naming conventions (`of`, `from`, `valueOf`, `getInstance`, `newInstance`) matter.'],
      c: ['tip', 'Prefer a named static factory when a constructor’s arguments would need a comment to explain them.'], on: ['cls', 'new'], note: 'private Account(…) { }   ·   static Account frozen(String o) { … }   ·   Integer.valueOf(127) == Integer.valueOf(127)', m: ['2', '2', '1'] },
    { tag: 'CASE', n: 'Leaking `this`', h: 'Case: letting `this` escape from a constructor',
      p: ['A constructor that does `EventBus.register(this)` or starts a thread with `new Thread(this::run).start()` publishes the object **before** the constructor has finished. Another thread can see fields still at their defaults, even `final` ones: the JMM guarantees final fields are visible only after the constructor completes, and only if `this` did not escape. With inheritance it is worse: a subclass’s fields are not yet initialised when the parent constructor runs.',
        'The same applies to calling an **overridable** method from a constructor. If `Account()` calls `describe()` and a subclass overrides `describe()` to read its own field, that field is still `null` or `0`. Rules: do not start threads or register listeners in constructors; call only `private`, `static` or `final` methods there; use a factory that constructs first and then registers.'],
      c: ['warn', 'Never let `this` escape a constructor, and never call overridable methods from one.'], bad: ['obj'], on: ['init'], note: 'Account() { bus.register(this); }   // other threads may see a half-built object', m: ['2', '1', '1'] },
    { tag: 'TRADE-OFF', n: 'Getters & records', h: 'Plain fields, getters/setters, or a record?',
      p: ['The JavaBeans convention gives each `private` field a `getX()` and `setX(…)`. Frameworks (Jackson, JPA, Spring binding) rely on it, and a getter lets you change the representation later without breaking callers. But a setter for every field throws away the constructor’s guarantees: any code can put the object into an invalid state at any time. Expose behaviour (`deposit`, `withdraw`) instead of raw setters where the class has rules.',
        'For pure data carriers, Java 16 **records** (`record Point(int x, int y) {}`) generate the private final fields, the canonical constructor, accessors `x()` and `y()`, `equals`, `hashCode` and `toString`. Use a class when you need mutable state, inheritance, or hidden representation; use a record when the data *is* the API. The next module covers encapsulation, and module 9 covers records in depth.'],
      c: ['tip', 'Setters on every field turn a class into a struct with extra steps. Prefer methods that keep invariants.'], on: ['cls'], v: 'Java 16: records', note: 'record Point(int x, int y) { }   // fields, ctor, x(), y(), equals, hashCode, toString', m: ['2', '1', '1'] },
    { tag: 'RECAP', n: 'Rules', h: 'Recap: anatomy rules to keep',
      p: ['A class declares fields, methods, constructors, initializer blocks and nested types. Fields are zeroed before any code runs; locals must be assigned before use. Methods are identified by name plus parameter types and get `this` in slot 0. Constructors have no return type; the compiler adds a no-arg one only when you write none.',
        '`this.x = x` beats shadowing; `this(…)` delegates to one canonical constructor; Java 25 allows argument checks before it. `new` loads the class once, allocates and zeroes, runs `super()`, then initialisers, then the body, and only then hands back the reference. Do not leak `this` or call overridable methods from a constructor. In interviews, narrate those six steps and you have answered “what happens when you create an object?”.'],
      table: [['Rule', 'Why'], ['Fields default to 0/false/null', 'JVM zeroes on allocation'], ['Locals need assignment', 'definite assignment check'], ['No return type on constructors', '`void Account()` is a method'], ['Any constructor removes the default one', 'compiler adds it only when none exist'], ['`this.f = f`', 'parameter shadows the field'], ['`this(…)` / `super(…)`', 'one canonical constructor; Java 25 allows prologue'], ['No `this` escape', 'half-built objects are visible']],
      c: ['key', 'Creation order: class init → allocate + zero → super() → initialisers → body → reference.'], on: ['cls', 'new', 'init', 'obj'], note: 'new Account("Ann", 100): load → zero → Object() → initialisers → body → a', m: ['2', '3', '1'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `class Account {
    private final String owner;
    private long balance;          // zeroed by the JVM, then set by the constructor
    private int ops;               // stays at its default: 0

    Account(String owner) {
        this(owner, 0);            // delegate to the canonical constructor
    }

    Account(String owner, long opening) {
        if (opening < 0) throw new IllegalArgumentException("negative opening");
        this.owner = owner;        // this.owner is the field, owner the parameter
        this.balance = opening;
    }

    Account deposit(long amount) {
        balance += amount;
        ops++;
        return this;               // allows a.deposit(1).deposit(2)
    }

    @Override public String toString() { return owner + ": " + balance + " (" + ops + " ops)"; }
}

class Broken {
    String name;
    Broken(String name) { name = name; }   // assigns the parameter to itself
}

class Fake {
    int value;
    public void Fake() { value = 42; }      // a method, not a constructor
}

public class Main {
    public static void main(String[] args) {
        Account a = new Account("Ann", 100);
        Account b = new Account("Bob");
        a.deposit(50).deposit(25);
        System.out.println(a);
        System.out.println(b);

        System.out.println("Broken name = " + new Broken("Cy").name);
        Fake f = new Fake();
        System.out.println("Fake value = " + f.value);
        f.Fake();
        System.out.println("after f.Fake(): " + f.value);

        try {
            new Account("Dee", -5);
        } catch (IllegalArgumentException e) {
            System.out.println("rejected: " + e.getMessage());
        }
    }
}`, out: `Ann: 175 (2 ops)
Bob: 0 (0 ops)
Broken name = null
Fake value = 0
after f.Fake(): 42
rejected: negative opening` },
  codes: [
    { title: 'JAVA', name: 'Main.java', jdk: 25, note: 'Java 25 (JEP 513): statements before this(…) or super(…), as long as they do not touch the object being built.', src: `class Temperature {
    final double kelvin;

    Temperature(double kelvin) {
        this.kelvin = kelvin;
    }

    Temperature(String celsius) {
        double c = Double.parseDouble(celsius.strip());   // runs BEFORE this(...): legal in Java 25
        if (c < -273.15) throw new IllegalArgumentException("below absolute zero: " + c);
        this(c + 273.15);
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Temperature(" 25 ").kelvin);
        try {
            new Temperature("-300");
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
    }
}`, out: `298.15
below absolute zero: -300.0` },
  ],
  quiz: [
    ['A class declares only `Account(String owner)`. Does `new Account()` compile?', ['Yes, the default constructor is always there', 'No, writing any constructor removes the default one', 'Only inside the same package'], 1, 'The compiler adds a no-arg constructor only when the class declares none.'],
    ['What is `owner` after `Account(String owner) { owner = owner; }` runs with “Ann”?', ['“Ann”', 'null', 'It does not compile'], 1, 'Both names mean the parameter; the field keeps its default null.'],
    ['Which runs first inside a constructor that has no explicit `this(…)`/`super(…)`?', ['The constructor body', 'The field initialisers', 'The superclass constructor'], 2, 'The compiler inserts super(); then initialisers run, then the body.'],
  ],
  cheat: ['Members: fields, methods, ctors, `{ }`/`static { }` blocks, nested types.', 'Fields default to 0 / false / \\u0000 / null; locals need definite assignment.', 'Signature = name + param types; overloading resolved at compile time.', 'Ctor: class name, no return type. `void Account()` is a method.', 'Write any ctor → no default no-arg ctor.', '`this.f = f`; `this(…)` delegates; Java 25 allows statements before it (no `this` use).', '`new`: class init (once) → allocate + zero → `super()` → initialisers → body → reference.', 'Do not leak `this` or call overridable methods from a constructor.'],
}),
'static-members': lesson({
  min: 24,
  learn: ['Tell class-level (`static`) members from instance members and say where each lives', 'Write static fields, methods and `static { }` blocks and predict when they run', 'List what triggers class initialisation, and what does not (constants, `Foo.class`, arrays)', 'Explain why static methods are hidden, not overridden, and why `null.staticCall()` works', 'Use `import static` without creating ambiguity', 'Judge static mutable state: thread safety, testability, leaks; use the holder idiom for lazy singletons'],
  met: ['Copies of field', 'Class inits', 'Instances'],
  boxes: [['cls', 'Class (Counter)', 'doc', 'one per loader'], ['stat', 'Static state', 'layers', 'created = 3'], ['objs', 'Instances', 'grid', 'id = 1, 2, 3'], ['init', 'Class init', 'gear', 'static { } once']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'CLASS vs INSTANCES', c: ['Counter.created = 3 (one copy)', 'Counter#1 { id=1 }', 'Counter#2 { id=2 }', 'Counter#3 { id=3 }'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Who owns `created`: each object, or the class?',
      p: ['Mark a field `static` and it stops belonging to objects. `static int created;` in class `Counter` exists **once**, no matter whether you create zero or a million counters, and every instance sees the same value. A plain field like `final int id;` exists once **per object**. The same split applies to methods: an instance method needs a receiver, a static method does not.',
        'This lesson covers the class-level side of Java: static fields, static methods, `static { }` initializer blocks, `import static`, and exactly **when** a class is initialised, which explains several interview puzzles (“why did this print first?”, “why no NullPointerException?”). It ends with the costs of global mutable state and the one static idiom worth memorising: the lazy holder.'],
      c: ['key', 'static = one per class. Instance = one per object.'], on: ['cls', 'stat', 'objs'], note: 'static int created;   // one copy   ·   final int id;   // one per object', f: [['objs', 'stat', 'good', 'all share']], m: ['1', '1', '3'] },
    { tag: 'THEORY', n: 'Where it lives', h: 'Theory: static fields live with the class, not in any object',
      p: ['When the JVM loads a class it creates a `java.lang.Class` object, the class’s **mirror** on the heap. Since Java 8 (and the removal of PermGen), HotSpot stores static field values **inside that mirror**; the method bytecode and metadata live in Metaspace. An instance on the heap contains only the instance fields plus its header, which points to the class metadata.',
        'Strictly, a static field is one per class **per class loader**: the same class file loaded by two loaders (two web apps in one server, plugins) gives two independent sets of statics. That detail explains “singletons” that are not single in application servers. In normal applications there is one loader per class and so exactly one copy.'],
      table: [['Thing', 'Where (HotSpot, Java 8+)', 'How many'], ['Instance field', 'inside each object on the heap', 'one per object'], ['Static field', 'inside the `Class` mirror on the heap', 'one per class per loader'], ['Method bytecode', 'Metaspace', 'one per class'], ['Local variable', 'stack frame', 'one per call']],
      c: ['tip', '“One per class” really means one per class per class loader.'], on: ['cls', 'stat'], v: 'Java 8: statics in the Class mirror', note: 'Counter.class (mirror) → created = 3   ·   Counter#1 { header, id }', m: ['1', '1', '3'] },
    { tag: 'CONCEPT', n: 'Static fields', h: 'Static fields: shared counters, constants and caches',
      p: ['Read and write a static field through the class name: `Counter.created++`. The classic uses are **counters** shared by all instances, **constants** (`static final double TAX = 0.2;`), and **caches** or registries (`static final Map<String, Codec> CODECS`). Inside the class, the bare name `created` works in both static and instance code.',
        'Java also lets you write `c.created` through an instance reference. It compiles, but it is misleading: the compiler looks only at the **declared type** of `c` and emits `getstatic Counter.created`; the object is never consulted. Most style guides and IDEs flag it. Naming conventions help: constants are `UPPER_SNAKE_CASE`, other statics plain camelCase, and you always qualify with the class name.'],
      c: ['warn', 'c.created compiles but reads the class field; always write Counter.created.'], on: ['stat'], o: { mem: { c: ['Counter.created = 3', 'c.created → getstatic Counter.created (c ignored)'], hl: [1] } }, note: 'Counter() { id = ++created; }   // each new object bumps the shared counter', m: ['1', '0', '3'] },
    { tag: 'CONCEPT', n: 'Static methods', h: 'Static methods have no `this`',
      p: ['A static method belongs to the class and is called without a receiver: `Math.max(3, 7)`, `Integer.parseInt("42")`, `List.of(1, 2)`. Its frame has no `this` in slot 0, so it cannot touch instance fields or call instance methods directly; trying to gives “non-static variable cannot be referenced from a static context”, the error every beginner meets in `main`.',
        'Static methods suit **pure functions** of their arguments (`Math`), **factories** (`List.of`) and **utility classes** (`Collections`, `Arrays`, `Objects`). A utility class gets a `private` constructor so nobody instantiates it. Static methods are bound at compile time with `invokestatic`: no virtual dispatch, which is cheap, but also means no polymorphism, as the next steps show.'],
      c: ['key', 'A static method can use instance members only through an explicit object reference.'], on: ['cls'], note: 'static int twice(int x) { return 2 * x; }   ·   this.id inside a static method → compile error', m: ['1', '0', '0'] },
    { tag: 'PROBLEM', n: 'null.static()', h: 'Puzzle: calling a static method on `null` does not throw',
      p: ['`Counter c = null; c.describe();` where `describe` is static runs fine and prints the description. The compiler replaced the call with `invokestatic Counter.describe()` using only the **declared type** of `c`; the value `null` is evaluated and thrown away. No receiver, no null check, no `NullPointerException`. Interviewers like this one because it looks like it must crash.',
        'The same rule explains a nastier surprise: `Thread t = …; t.sleep(1000);` compiles but sleeps the **current** thread, not `t`, because `sleep` is static. Calling statics through references hides what really happens. Javac flags it with `-Xlint:static`; turn the warning on and treat it as an error.'],
      c: ['warn', 'Static calls are resolved from the declared type at compile time; the reference value is ignored.'], bad: ['objs'], on: ['cls'], note: 'Counter c = null; c.describe();   // invokestatic Counter.describe() → no NPE', m: ['1', '0', '0'] },
    { tag: 'CONCEPT', n: 'Static blocks', h: '`static { }` blocks run once, when the class is initialised',
      p: ['A `static { … }` block runs during **class initialisation**, together with static field initialisers, in **textual order**, exactly once per class (per loader). Use it for setup that needs statements: filling a lookup table, loading a native library, computing a constant that needs a loop or a `try`. The compiler merges all static initialisers into one hidden method, `<clinit>`.',
        'If a static initialiser throws, the class is marked as **erroneous**. The first use gets `ExceptionInInitializerError` wrapping the cause; every later use gets `NoClassDefFoundError: Could not initialize class X`. That second message sends people looking for a missing JAR when the real problem was an exception in a `static { }` block the first time round. Keep static initialisers small and impossible to fail.'],
      c: ['warn', 'A failing static block gives ExceptionInInitializerError once, then NoClassDefFoundError forever.'], on: ['init'], f: [['init', 'stat', 'good', '<clinit> sets statics']], note: 'static final Map<String,Integer> CODES; static { CODES = new HashMap<>(); CODES.put("ok", 200); }', m: ['1', '1', '0'] },
    { tag: 'THEORY', n: 'When init runs', h: 'Theory: what triggers class initialisation (and what does not)',
      p: ['JLS 12.4.1 lists the triggers. A class is initialised just before its **first active use**: creating an instance (`new`), calling one of its static methods, assigning a static field, or reading a static field that is **not a compile-time constant**. `Class.forName("X")` initialises by default, and initialising a class first initialises its superclass (but not its interfaces).',
        'Several things do **not** initialise: reading a `static final` field whose value is a compile-time constant (the value was copied into the caller at compile time), `X.class`, declaring a variable of type `X`, and creating an array `new X[10]`. Initialisation is lazy and thread-safe: the JVM holds a per-class lock, so if two threads race, one runs `<clinit>` and the other waits.'],
      table: [['Expression', 'Initialises X?'], ['`new X()`', 'yes'], ['`X.staticMethod()`', 'yes'], ['`X.field` (not a constant) / `X.field = 1`', 'yes'], ['`Class.forName("X")`', 'yes (by default)'], ['`X.CONSTANT` (`static final int = 5`)', 'no, value inlined'], ['`X.class`, `new X[3]`, `X x;`', 'no']],
      c: ['key', 'Initialisation happens on first active use, once, under a JVM lock.'], on: ['init', 'cls'], note: 'Config.LIMIT (constant) → no init   ·   Config.MODE (set in static {}) → init runs first', m: ['1', '1', '0'] },
    { tag: 'PROBLEM', n: 'Inlined constants', h: 'Trap: compile-time constants are copied into callers',
      p: ['`public static final int MAX = 10;` is a **compile-time constant**: a primitive or `String`, `final`, initialised with a constant expression. Javac copies the value `10` straight into every class that uses `Config.MAX`; the bytecode has `bipush 10`, not `getstatic`. So reading it does not initialise `Config`, and changing `MAX` to 20 and recompiling only `Config` leaves every other class still using 10.',
        'This is a real deployment bug when a library constant changes and dependent JARs are not rebuilt. Values that may change belong in configuration or behind a method (`static int max() { return MAX; }`). Note that `static final Integer MAX = 10;` (boxed) or `static final int MAX = compute();` are **not** constants and are read at run time.'],
      c: ['warn', 'Change a public constant and every client must be recompiled; the old value is baked in.'], bad: ['stat'], on: ['cls'], note: 'static final int MAX = 10;   // client bytecode: bipush 10   (no getstatic, no class init)', m: ['1', '0', '0'] },
    { tag: 'CONCEPT', n: 'Hiding', h: 'Static methods are hidden, not overridden',
      p: ['If `Child` declares `static String who()` with the same signature as `Parent.who()`, it **hides** the parent’s method; it does not override it. With `Parent p = new Child();`, the call `p.who()` runs `Parent.who()`, chosen from the declared type at compile time. Instance methods behave the opposite way: `p.describe()` runs `Child`’s override, chosen from the runtime class.',
        '`@Override` on a static method is a compile error, which is a useful check. Hiding also applies to fields: a field in a subclass with the same name as a superclass field hides it, static or not, and which one you get depends on the declared type. Polymorphism is only for instance methods; module 8 covers dispatch in detail.'],
      c: ['key', 'Static = chosen by declared type at compile time. Instance = chosen by runtime class.'], on: ['cls'], bad: ['objs'], note: 'Parent p = new Child();  p.who()  →  "Parent" (static)   ·   p.describe() → Child’s override', m: ['1', '0', '1'] },
    { tag: 'CONCEPT', n: 'import static', h: '`import static`: short names for static members',
      p: ['`import static java.lang.Math.max;` lets you write `max(3, 7)` instead of `Math.max(3, 7)`; `import static java.lang.Math.*;` imports every static member. It is idiomatic for test assertions (`assertEquals`), Hamcrest/AssertJ matchers, `Collectors.toList`, and enum constants used in a `switch` or builder DSL.',
        'Use it sparingly elsewhere: a bare `max(…)` hides where the method comes from, and two wildcard static imports that both provide `of` or `max` make the unqualified call ambiguous (a compile error). A method declared in your own class shadows a statically imported one with the same name. Single-name static imports are clearer than wildcards.'],
      c: ['tip', 'Static-import test assertions and DSL constants; qualify everything else.'], on: ['cls'], note: 'import static java.lang.Math.max;   max(3, 7) == 7', m: ['1', '0', '0'] },
    { tag: 'CONCEPT', n: 'Holder idiom', h: 'Lazy, thread-safe singleton for free: the holder idiom',
      p: ['Because class initialisation is lazy and guarded by a JVM lock, a nested class can hold the instance: `private static class Holder { static final Lazy INSTANCE = new Lazy(); }` and `static Lazy get() { return Holder.INSTANCE; }`. `Holder` is initialised only when `get()` first runs, exactly once, safely published to every thread, with no `synchronized` and no `volatile` in your code.',
        'Compare double-checked locking, which needs `volatile` to be correct, or an eagerly created `static final` field, which builds the object when the outer class is first used even if nobody calls `get()`. Effective Java’s other recommendation is a single-element `enum`, which is also serialization-safe and reflection-proof. Spring beans are singletons per container, which is usually what you want instead of hand-written statics.'],
      c: ['key', 'Holder idiom = lazy + thread-safe, because the JVM initialises a class once under a lock.'], on: ['init', 'stat'], note: 'private static class Holder { static final Lazy INSTANCE = new Lazy(); }   ·   get() → Holder.INSTANCE', m: ['1', '2', '1'] },
    { tag: 'CASE', n: 'Global state', h: 'Case: the cost of static mutable state',
      p: ['A `static Map<String, User> CACHE = new HashMap<>()` is global mutable state. Every thread shares it, so it needs synchronisation or a `ConcurrentHashMap`. Every test shares it too, so tests start depending on each other’s leftovers. And it lives as long as its class loader: entries never become garbage unless removed, which is the textbook Java **memory leak**, especially in app servers where redeploys keep old class loaders alive through such references.',
        'Static methods with hidden dependencies (`Clock.now()` inside, a static DB connection) are also hard to mock. The modern style: keep statics for constants and pure functions; pass collaborators in through constructors (dependency injection) so tests can substitute them; bound caches (`LinkedHashMap` with eviction, Caffeine). If something must be global, make it immutable.'],
      c: ['warn', 'Static collections are the classic memory leak: they live as long as the class loader.'], bad: ['stat'], on: ['objs'], note: 'static final Map<String, byte[]> CACHE = new HashMap<>();   // grows forever', m: ['1', '1', '3'] },
    { tag: 'TRADE-OFF', n: 'Static or not?', h: 'When should a method be static?',
      p: ['Make a method `static` when it depends only on its parameters and has no reason to vary: `Math.abs`, `Integer.parseInt`, a private helper that formats a line. Static calls are clear (no hidden state), slightly cheaper to dispatch, and can be used without creating an object. A private helper that does not touch fields is a good candidate.',
        'Keep it an instance method when it uses object state, when it might need a different implementation (polymorphism, strategy), or when it calls something you will want to replace in tests (a repository, a clock, an HTTP client). A common refactor in legacy code is turning `static` service classes into injected instances precisely so they can be mocked.'],
      table: [['Choose static when…', 'Choose instance when…'], ['pure function of the arguments', 'reads or writes object state'], ['factory / utility', 'needs overriding or a strategy'], ['no dependencies to swap', 'depends on DB, clock, network'], ['constants', 'per-object configuration']],
      c: ['tip', 'Static for pure functions and factories; instance for anything with state or dependencies.'], on: ['cls', 'objs'], note: 'static String slug(String s) { … }   vs   class PriceService { PriceService(Clock c) { … } }', m: ['1', '0', '1'] },
    { tag: 'RECAP', n: 'Rules', h: 'Recap: static rules to keep',
      p: ['A static field exists once per class (per loader), stored with the `Class` mirror; instance fields exist once per object. Static methods have no `this`, are bound at compile time from the declared type, and are hidden rather than overridden, which is why calling one through `null` works. Static initialisers and `static { }` blocks run once, in textual order, as `<clinit>`.',
        'Classes initialise on first active use, lazily and under a lock: `new`, a static method call, a non-constant static field access, `Class.forName`. Constants are inlined and trigger nothing. Use the holder idiom (or an enum) for lazy singletons, `import static` for assertions and DSLs, and avoid static mutable state; when you need it, make it thread-safe and bounded.'],
      table: [['Rule', 'Consequence'], ['One copy per class', 'shared counters, constants'], ['No `this` in static', 'instance members need an object'], ['Bound by declared type', '`null.staticCall()` works; hiding, not overriding'], ['`<clinit>` once, lazily, locked', 'holder idiom is thread-safe'], ['Constants are inlined', 'recompile clients after changing them'], ['Failed `static { }`', 'EIIE, then NoClassDefFoundError']],
      c: ['key', 'static = class-level, compile-time-bound, initialised once on first active use.'], on: ['cls', 'stat', 'init'], note: 'Counter.created · Math.max · static { } · Holder.INSTANCE', m: ['1', '1', '3'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import static java.lang.Math.max;

class Counter {
    static int created;                 // one copy for the whole class
    final int id;                       // one copy per object
    Counter() { id = ++created; }
    static String describe() { return "created=" + created; }
}

class Config {
    static final int LIMIT = 10;        // compile-time constant: inlined, no class init
    static final String MODE;           // not a constant: reading it initialises Config
    static {
        System.out.println("Config initialised");
        MODE = "fast";
    }
}

class Parent { static String who() { return "Parent"; } }
class Child extends Parent { static String who() { return "Child"; } }

class Lazy {
    private Lazy() { System.out.println("Lazy instance built"); }
    private static class Holder { static final Lazy INSTANCE = new Lazy(); }
    static Lazy get() { return Holder.INSTANCE; }
    static void hello() { System.out.println("Lazy.hello"); }
}

public class Main {
    public static void main(String[] args) {
        new Counter();
        new Counter();
        Counter c = new Counter();
        System.out.println("c.id=" + c.id + " " + Counter.describe());

        System.out.println("LIMIT=" + Config.LIMIT);
        System.out.println("about to read MODE");
        System.out.println("MODE=" + Config.MODE);

        Counter nothing = null;
        System.out.println("via null: " + nothing.describe());   // invokestatic: no NPE

        Parent p = new Child();
        System.out.println("p.who()=" + p.who());                 // hidden, chosen by declared type
        System.out.println("max=" + max(3, 7));

        Lazy.hello();                                             // Holder not touched yet
        Lazy a = Lazy.get();
        System.out.println("same=" + (a == Lazy.get()));
    }
}`, out: `c.id=3 created=3
LIMIT=10
about to read MODE
Config initialised
MODE=fast
via null: created=3
p.who()=Parent
max=7
Lazy.hello
Lazy instance built
same=true` },
  codes: [
    { title: 'JAVA', name: 'Main.java', note: 'A static initialiser that throws: the first use gets ExceptionInInitializerError, every later use NoClassDefFoundError.', src: `class Fragile {
    static final int VALUE;
    static {
        String raw = "not a number";
        VALUE = Integer.parseInt(raw);       // throws NumberFormatException
    }
}

public class Main {
    public static void main(String[] args) {
        for (int i = 1; i <= 2; i++) {
            try {
                System.out.println(Fragile.VALUE);
            } catch (Throwable t) {
                System.out.println(i + ": " + t.getClass().getSimpleName());
            }
        }
    }
}`, out: `1: ExceptionInInitializerError
2: NoClassDefFoundError` },
  ],
  quiz: [
    ['`Counter c = null; c.describe();` where `describe` is static. What happens?', ['NullPointerException', 'describe() runs normally', 'Compile error'], 1, 'Static calls compile to invokestatic using the declared type; the null is never dereferenced.'],
    ['Does reading `Config.LIMIT` (`static final int LIMIT = 10`) initialise `Config`?', ['Yes', 'No, the constant is inlined', 'Only the first time'], 1, 'Compile-time constants are copied into the caller; no getstatic, no class init.'],
    ['`Parent p = new Child(); p.who();` where both declare `static String who()`. Which runs?', ['Child.who()', 'Parent.who()', 'Compile error'], 1, 'Static methods are hidden, not overridden; the declared type decides.'],
  ],
  cheat: ['static field: one per class (per loader), stored in the Class mirror.', 'Static method: no `this`; `invokestatic`, bound by declared type.', '`null.staticCall()` works; `t.sleep()` sleeps the current thread.', 'Static methods hide, never override; `@Override` on static = error.', '`static { }` + static initialisers → `<clinit>`, once, textual order.', 'Init on first active use: new, static call, non-constant static field, Class.forName. Not: constants, X.class, new X[n].', 'Failed static init: ExceptionInInitializerError, then NoClassDefFoundError.', 'Holder idiom = lazy, thread-safe singleton; avoid static mutable collections.'],
}),
'initialization-order': lesson({
  min: 26,
  learn: ['Separate the two phases: class initialisation (`<clinit>`, once) and instance initialisation (`<init>`, per object)', 'Order everything for one class: static initialisers, then per object `super()`, field initialisers, instance blocks, constructor body', 'Order everything across an inheritance chain, parent before child', 'Predict output when a parent constructor calls an overridden method', 'Explain forward references, constant variables and the “singleton built too early” puzzle', 'Untangle circular static initialisation between two classes'],
  met: ['Class inits', 'Objects built', 'Printed lines'],
  boxes: [['pstat', 'Parent static', 'folder', '<clinit> once'], ['cstat', 'Child static', 'folder', '<clinit> once'], ['pinit', 'Parent <init>', 'gear', 'fields, { }, ctor'], ['cinit', 'Child <init>', 'gear', 'fields, { }, ctor']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'ORDER SO FAR', c: ['1 Parent static', '2 Child static', '3 Parent fields + { } + ctor', '4 Child fields + { } + ctor'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Parent and child both have static blocks, instance blocks and constructors. What prints, in what order?',
      p: ['It is one of the most common Java interview puzzles: a `Parent` with a `static { }` block, an instance `{ }` block, a field initialiser and a constructor, a `Child` with the same, and `main` creating two `Child` objects. Candidates are asked to write the output line by line. Getting it right is not memorisation: it follows from two mechanisms, **class initialisation** and **object construction**.',
        'This lesson builds the rule set: which code runs **once per class** and which **once per object**; why parents come first; why a parent constructor calling an overridden method sees `null`; why `int x = this.y + 1` compiles but `int x = y + 1` does not; and how a singleton created in a static field can see other static fields still at zero.'],
      c: ['key', 'Two phases: class init runs once per class; instance init runs once per new object.'], on: ['pstat', 'cstat', 'pinit', 'cinit'], note: 'new Child(); new Child();   // what prints?', f: [['pstat', 'cstat', 'good', 'class init'], ['pinit', 'cinit', 'good', 'per object']], m: ['0', '0', '0'] },
    { tag: 'THEORY', n: 'Two phases', h: 'Theory: `<clinit>` runs once, `<init>` runs per object',
      p: ['Javac compiles all static field initialisers and `static { }` blocks of a class, in textual order, into one hidden method named `<clinit>`. The JVM runs it once, on the class’s first active use (new, static method, non-constant static field), under a lock. Before running a class’s `<clinit>`, the JVM initialises its **superclass**, so initialisation always flows from `Object` downwards.',
        'Each constructor is compiled into an `<init>` method. Every `<init>` that does not start with `this(…)` contains, in order: the `super(…)` call, then a copy of **all** instance field initialisers and instance `{ }` blocks in textual order, then the constructor’s own body. Constructors that start with `this(…)` skip the copy, because the constructor they delegate to will run it. That is why initialisers run exactly once per object.'],
      table: [['Phase', 'Compiled into', 'Runs', 'Contains'], ['Class initialisation', '`<clinit>`', 'once per class, first active use', 'static initialisers + `static { }`, textual order'], ['Instance initialisation', '`<init>` (each ctor)', 'once per `new`', '`super(…)` → field initialisers + `{ }` in order → body']],
      c: ['tip', '`javap -c -p Child` shows both: `static {}` for <clinit> and `Child()` for <init>.'], on: ['pstat', 'pinit'], note: '<clinit>: static fields + static {}   ·   <init>: super() → fields + {} → body', m: ['0', '0', '0'] },
    { tag: 'CONCEPT', n: 'One class', h: 'Order inside one class',
      p: ['For a single class with no interesting superclass, the order is: when the class is first used, its static initialisers and static blocks run top to bottom. Then for each `new`, the object is allocated with all fields zeroed, `Object()` runs, the instance field initialisers and instance blocks run top to bottom, and finally the constructor body.',
        'Textual order matters. `int x = 5; { x *= 2; }` gives 10 before the constructor runs, while `{ x *= 2; } int x = 5;` is rejected (see forward references below) or, with tricks, ends with 5. Instance blocks are rarely needed in normal classes; their natural home is **anonymous classes**, which cannot declare constructors.'],
      c: ['key', 'Within a phase, initialisers and blocks run in the order they appear in the source.'], on: ['pinit'], o: { mem: { c: ['static: once', 'new: zero → Object() → x = 5 → { x *= 2 } → body x++', 'result x = 11'], hl: [1] } }, note: 'int x = 5;  { x *= 2; }  Seq() { x++; }   →   new Seq().x == 11', m: ['1', '1', '0'] },
    { tag: 'CONCEPT', n: 'Inheritance', h: 'Across inheritance: all statics top-down, then each object top-down',
      p: ['`new Child()` on a fresh JVM first initialises the classes: `Parent`’s `<clinit>`, then `Child`’s. Only then is the object allocated (with fields for both classes, all zeroed). `Child()` starts by calling `super()`, so `Parent`’s instance initialisers and constructor body run completely, and only after `super()` returns do `Child`’s instance initialisers and constructor body run.',
        'The second `new Child()` skips the static part entirely: classes are initialised once. So the full answer to the puzzle is: Parent static, Child static, then for each object Parent initialisers, Parent constructor, Child initialisers, Child constructor. Write it as two nested loops in your head: “for each class top-down (once)”, then “for each object: for each class top-down”.'],
      table: [['#', 'What', 'How often'], ['1', 'Parent static initialisers + `static { }`', 'once'], ['2', 'Child static initialisers + `static { }`', 'once'], ['3', 'Parent field initialisers + `{ }`', 'per object'], ['4', 'Parent constructor body', 'per object'], ['5', 'Child field initialisers + `{ }`', 'per object'], ['6', 'Child constructor body', 'per object']],
      c: ['key', 'Statics: parent then child, once. Objects: parent part fully, then child part, every time.'], on: ['pstat', 'cstat', 'pinit', 'cinit'], f: [['pstat', 'cstat', 'good', 'once'], ['pinit', 'cinit', 'good', 'each new']], note: 'Parent static → Child static → [Parent init → Parent() → Child init → Child()] × each new', m: ['2', '1', '6'] },
    { tag: 'PROBLEM', n: 'Virtual call', h: 'Trap: the parent constructor calls an overridden method',
      p: ['If `Parent()` calls `describe()` and `Child` overrides `describe()` to return `"name=" + name`, the call dispatches to `Child`’s version, because the object **is** a `Child` from the moment it is allocated. But `Child`’s field initialiser `name = "Kid"` has not run yet: we are still inside `super()`. So the override sees `name == null` and prints `name=null`; an `int` field would show `0`.',
        'This is why Effective Java says “constructors must not invoke overridable methods”. The bug is silent and depends on subclass code the parent’s author never saw. Make methods called from constructors `private`, `final` or `static`, or move the work out of the constructor. The same mechanism explains `NullPointerException`s in frameworks where a base class calls an abstract `init()` hook from its constructor.'],
      c: ['warn', 'During super(), the object is already a Child, but Child’s fields are still at their defaults.'], bad: ['cinit'], on: ['pinit'], o: { mem: { c: ['Child#1 { p=10, name=null }  (inside Parent())', 'describe() → Child.describe() → "name=null"'], hl: [1] } }, note: 'Parent() { print(describe()); }   Child: String name = "Kid"; describe() → "name=" + name   →   name=null', m: ['2', '1', '7'] },
    { tag: 'PROBLEM', n: 'Forward refs', h: 'Forward references: `y + 1` is rejected, `this.y + 1` sees 0',
      p: ['`int x = y + 1; int y = 5;` does not compile: “illegal forward reference”. JLS 8.3.3 forbids using a field by its **simple name** in an initialiser that appears before the field’s declaration. The rule exists precisely so you do not read a default value by accident. Static fields have the same rule within static initialisers.',
        'The rule is purely syntactic, so it is easy to sidestep: `int x = this.y + 1;` compiles, and so does `int x = getY() + 1;` with a method returning `y`. Both read `y` before its initialiser has run, so `x` becomes `1`, not `6`. Puzzles use exactly these forms. In real code, order field declarations so that each initialiser uses only fields declared above it.'],
      c: ['warn', 'Qualified (`this.y`) or method-based forward references compile and silently read the default value.'], bad: ['pinit'], o: { mem: { c: ['x = this.y + 1 → 0 + 1 = 1', 'y = 5 (runs after)'], hl: [0] } }, note: 'int x = y + 1; int y = 5;  → compile error   ·   int x = this.y + 1; → x == 1', m: ['1', '1', '0'] },
    { tag: 'CONCEPT', n: 'Constant variables', h: 'Constant variables are ready before any initialiser runs',
      p: ['A `static final` field of primitive or `String` type initialised with a constant expression (`static final int YEAR = 2026;`) is a **constant variable**. Its value is stored in the class file’s `ConstantValue` attribute and set when the class is prepared, **before** `<clinit>` runs a single line. Code anywhere in the class, even in an earlier static initialiser, sees the real value, never 0.',
        'Every other static field, including `static final Integer`, `static final List`, or `static final int X = compute();`, gets its value only when `<clinit>` reaches its initialiser. Until then it holds its default. This difference is the key to the next puzzle, and to answering “why is this one 0 but that one correct?” in interviews.'],
      table: [['Field', 'Value when an earlier initialiser reads it'], ['`static final int A = 7;`', '7 (constant variable)'], ['`static final String S = "x";`', '"x" (constant variable)'], ['`static int B = 7;`', '0 (not final)'], ['`static final Integer C = 7;`', 'null (boxed: not constant)'], ['`static final int D = f();`', '0 (not a constant expression)']],
      c: ['key', 'Constant variables are set at class preparation; every other static waits for its line in <clinit>.'], on: ['pstat'], note: 'static final int YEAR = 2026;   // ConstantValue attribute: never seen as 0', m: ['1', '0', '0'] },
    { tag: 'PROBLEM', n: 'Early singleton', h: 'Puzzle: a singleton built before the statics below it',
      p: ['`static final Elvis INSTANCE = new Elvis();` placed **above** `static int baseSize = 40;`. When `<clinit>` runs, its first line calls the constructor, which computes `belt = baseSize + …`. But `baseSize` has not been assigned yet: it is still 0. The constructor finishes with `belt = 0`, then `<clinit>` moves on and sets `baseSize = 40`, too late. A constant variable used in the same constructor would have been fine.',
        'This is Puzzle 49 of *Java Puzzlers*, and it appears in real code as caches, registries or loggers that are null inside a singleton’s constructor. Fixes: declare the instance **after** the fields it needs, make those fields constant variables, or use the holder idiom so the instance is created lazily after the outer class is fully initialised.'],
      c: ['warn', 'Order of static declarations is order of execution: a static instance created early sees later statics at 0 or null.'], bad: ['pstat'], o: { mem: { c: ['<clinit> line 1: INSTANCE = new Elvis() → belt = baseSize(0) = 0', '<clinit> line 2: baseSize = 40 (too late)'], hl: [0] } }, note: 'static final Elvis INSTANCE = new Elvis();  static int baseSize = 40;   →   belt == 0', m: ['1', '1', '0'] },
    { tag: 'CASE', n: 'Circular init', h: 'Case: two classes whose statics read each other',
      p: ['`class A { static int a = B.b + 1; }` and `class B { static int b = A.a + 1; }`. Reading `A.a` starts initialising `A`; its initialiser reads `B.b`, which starts initialising `B`; `B`’s initialiser reads `A.a`. `A` is already being initialised **by the same thread**, so JLS 12.4.2 says: return immediately, with `A.a` still at its default 0. So `b = 1`, then `a = 2`. Reading `B.b` first gives the mirror answer.',
        'The result depends on which class is touched first, which is a nightmare in a large system. Across **two threads** it can be worse: thread 1 holds A’s init lock and waits for B, thread 2 holds B’s and waits for A, and the JVM deadlocks during class initialisation. Avoid static cycles; move shared values into a third class or make them lazy.'],
      c: ['warn', 'Circular static initialisation gives order-dependent values in one thread and can deadlock across threads.'], bad: ['pstat', 'cstat'], f: [['pstat', 'cstat', 'bad', 'A needs B'], ['cstat', 'pstat', 'bad', 'B needs A (sees 0)']], note: 'A.a → init A → B.b → init B → A.a (in progress: 0) → b = 1 → a = 2', m: ['2', '0', '0'] },
    { tag: 'THEORY', n: 'In bytecode', h: 'Theory: how javac stitches initialisers into constructors',
      p: ['Given `int p = 10; { log(); } Parent() { body(); }`, javac produces `Parent.<init>`: `aload_0; invokespecial Object.<init>; aload_0; bipush 10; putfield p; invokestatic log; invokestatic body; return`. With two constructors, both get the same initialiser code copied in, unless one delegates via `this(…)`. That is how “initialisers run once per object” is guaranteed regardless of which constructor is called.',
        'Field declarations without an initialiser (`int count;`) produce no code at all: the zeroing by `new` already did the job. And `int count = 0;` generates a redundant store, harmless but pointless; some style checkers flag it. Records are no exception: their canonical constructor is an ordinary `<init>`.'],
      c: ['tip', 'Initialisers are copied into every constructor that calls super(), so they run once whichever constructor is used.'], on: ['pinit', 'cinit'], note: 'Parent.<init>: invokespecial Object.<init> → putfield p=10 → { log() } → body()', m: ['1', '1', '0'] },
    { tag: 'CONCEPT', n: 'Instance blocks', h: 'Where instance initializer blocks are actually useful',
      p: ['An instance `{ }` block is code shared by all constructors, so it can remove duplication when there are several. More importantly, **anonymous classes** cannot declare constructors, so an instance block is the only way to run setup code in one: `new Thread() { { setDaemon(true); } public void run() { … } }`.',
        'The notorious misuse is **double-brace initialisation**: `new HashMap<>() {{ put("a", 1); put("b", 2); }}`. It creates an anonymous subclass of `HashMap` for every use site and, inside an instance method, captures a hidden reference to the enclosing object, which can leak memory and breaks `equals` with `getClass()`. Use `Map.of("a", 1, "b", 2)` (Java 9) instead.'],
      c: ['warn', 'Double-brace initialisation creates a new anonymous class and may capture the outer object: use Map.of / List.of.'], on: ['cinit'], v: 'Java 9: Map.of / List.of', note: 'new HashMap<>() {{ put("a", 1); }}   →   prefer Map.of("a", 1)', m: ['1', '1', '0'] },
    { tag: 'INTERVIEW', n: 'Solve it', h: 'Interview method: solve any order puzzle in four passes',
      p: ['**Pass 1:** find the first active use of each class and list static output, superclass first, in textual order; each class only once. **Pass 2:** for each `new`, write the superclass part (field initialisers and blocks in order, then constructor body), then the subclass part. Remember that `this(…)` delegation runs the target constructor fully before the rest of the delegating body.',
        '**Pass 3:** for any virtual call made during construction, ask “which class’s fields are initialised yet?”: overrides see their own fields at 0 or null. **Pass 4:** check static fields read before their declaration line (they hold defaults unless constant variables). Say the passes out loud in an interview: the reasoning earns more credit than the final output.'],
      c: ['tip', 'Statics once (parent first) → each object (parent part, child part) → check virtual calls → check defaults.'], on: ['pstat', 'cstat', 'pinit', 'cinit'], note: 'pass 1 statics · pass 2 objects · pass 3 virtual calls · pass 4 defaults', m: ['2', '2', '9'] },
    { tag: 'TRADE-OFF', n: 'Keep it simple', h: 'Design rules that make order irrelevant',
      p: ['Order puzzles are fun in interviews and miserable in production. Code that depends on initialisation order is fragile: moving a field declaration or adding a subclass changes behaviour without a compiler error. The goal is to write classes where the order does not matter.',
        'Rules: initialise fields **in the constructor** or in declarations that depend only on constants and parameters; make fields `final`, so the compiler checks each is assigned exactly once; call no overridable methods from constructors; keep `static { }` blocks free of I/O and of references to other application classes; replace eager static singletons with dependency injection or the holder idiom. Then the four-pass puzzle never matters to your users.'],
      c: ['key', 'If behaviour depends on declaration order, restructure the class until it does not.'], on: ['pinit'], note: 'final fields · no overridable calls in ctors · no cross-class statics · lazy holders', m: ['2', '1', '0'] },
    { tag: 'RECAP', n: 'Rules', h: 'Recap: initialisation order rules',
      p: ['Class initialisation (`<clinit>`) runs once, on first active use, superclass first, static initialisers and blocks in textual order. Constant variables are set even earlier, at preparation. Instance initialisation runs per object: `super(…)` first (all the way to `Object`), then this class’s field initialisers and `{ }` blocks in textual order, then the constructor body.',
        'Overrides called from a parent constructor see the child’s fields at their defaults. Simple-name forward references are compile errors, but `this.y` and method calls slip through and read defaults. Static singletons declared above other statics see them at zero; cycles between classes give order-dependent values or deadlocks. Solve puzzles in four passes; avoid needing to in real code.'],
      table: [['Rule', 'Remember'], ['Statics once, parent first', '`<clinit>` on first active use'], ['Objects: parent part then child part', '`super()` before initialisers'], ['Textual order inside each phase', 'fields and blocks interleave'], ['Constant variables are early', 'never seen as 0'], ['Virtual call in ctor', 'child fields still default'], ['`this.y` forward ref', 'compiles, reads default'], ['Static cycles', 'order-dependent or deadlock']],
      c: ['key', 'Once per class (parent first), then per object (parent part, then child part), textual order within each.'], on: ['pstat', 'cstat', 'pinit', 'cinit'], note: 'Parent static → Child static → { Parent init → Parent() → Child init → Child() } × n', m: ['2', '2', '9'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `class Parent {
    static { System.out.println("Parent static block"); }
    int p = trace("Parent field p", 10);
    { System.out.println("Parent instance block"); }

    Parent() {
        System.out.println("Parent constructor, describe() = " + describe());
    }

    String describe() { return "parent"; }

    static int trace(String what, int v) {
        System.out.println(what);
        return v;
    }
}

class Child extends Parent {
    static String TAG = initTag();
    static { System.out.println("Child static block"); }
    String name = "Kid";
    { System.out.println("Child instance block, name = " + name); }

    Child() {
        super();                                   // Parent's part runs completely first
        System.out.println("Child constructor");
    }

    static String initTag() {
        System.out.println("Child static field");
        return "child";
    }

    @Override String describe() { return "name=" + name; }   // runs before name is set!
}

class Elvis {
    static final Elvis INSTANCE = new Elvis();    // built before baseSize is assigned
    static final int YEAR = 2026;                 // constant variable: ready before <clinit>
    static int baseSize = 40;                     // not constant: still 0 when INSTANCE is built
    private final int belt;
    private Elvis() { belt = baseSize + (YEAR - 2026); }
    int belt() { return belt; }
}

public class Main {
    public static void main(String[] args) {
        System.out.println("main starts");
        new Child();
        System.out.println("-- second object --");
        new Child();
        System.out.println("Elvis belt = " + Elvis.INSTANCE.belt() + ", baseSize now " + Elvis.baseSize);
    }
}`, out: `main starts
Parent static block
Child static field
Child static block
Parent field p
Parent instance block
Parent constructor, describe() = name=null
Child instance block, name = Kid
Child constructor
-- second object --
Parent field p
Parent instance block
Parent constructor, describe() = name=null
Child instance block, name = Kid
Child constructor
Elvis belt = 0, baseSize now 40` },
  codes: [
    { title: 'JAVA', name: 'Main.java', note: 'Circular static initialisation and a qualified forward reference: both compile and both read default values.', src: `class A { static int a = B.b + 1; }
class B { static int b = A.a + 1; }

public class Main {
    int x = this.y + 1;        // legal: qualified forward reference reads y's default 0
    int y = 5;

    public static void main(String[] args) {
        System.out.println("A.a=" + A.a + " B.b=" + B.b);   // touching A first decides the result
        Main m = new Main();
        System.out.println("x=" + m.x + " y=" + m.y);
    }
}`, out: `A.a=2 B.b=1
x=1 y=5` },
  ],
  quiz: [
    ['How many times does a class’s `static { }` block run when you create three objects?', ['Three', 'Once', 'Zero'], 1, 'Class initialisation runs once per class (per loader).'],
    ['In `new Child()`, which runs first: Child’s field initialisers or Parent’s constructor body?', ['Child’s field initialisers', 'Parent’s constructor body', 'They interleave'], 1, 'super() runs the whole Parent part before Child’s initialisers.'],
    ['Parent’s constructor calls `describe()`, overridden in Child to print a String field set by an initialiser. What prints?', ['The field’s value', 'null', 'Compile error'], 1, 'The override runs before Child’s initialisers, so the field is still null.'],
  ],
  cheat: ['Class init (`<clinit>`): once, first active use, superclass first, textual order.', 'Constant variables (`static final int/String = literal`) are set before `<clinit>`.', 'Per object: zero → `super(…)` → field inits + `{ }` in order → ctor body.', 'Inheritance: P static, C static, then per object P part, C part.', '`this(…)` ctors skip the initialiser copy; the target ctor runs it.', 'Override called from parent ctor sees child fields at 0/null.', '`int x = y + 1` before y: error; `this.y + 1`: compiles, reads 0.', 'Static singleton above other statics sees them at 0; static cycles → order-dependent / deadlock.'],
}),
'access-packages': lesson({
  min: 25,
  learn: ['State exactly who can see a `private`, package-private, `protected` and `public` member', 'Explain why `private` is per class (not per object) and what nestmates are', 'Avoid the `protected` trap: access from another package only through the subclass’s own type', 'Organise code in packages, know that sub-packages have no special access, and write imports (including Java 25 module imports)', 'Apply the visibility rules for overriding and for top-level classes', 'Design a package with a small public API and package-private internals'],
  met: ['Visible to', 'Packages', 'Public types'],
  boxes: [['cls', 'Same class', 'lock', 'private'], ['pkg', 'Same package', 'folder', 'package-private'], ['sub', 'Subclass (other pkg)', 'layers', 'protected'], ['world', 'Everyone', 'globe', 'public']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'WHO SEES Account’s MEMBERS', c: ['balance (private) → Account only', 'branch (none) → com.bank.*', 'owner (protected) → com.bank + subclasses', 'id (public) → everyone'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Who is allowed to touch `balance`?',
      p: ['Every class, field, method and constructor in Java has an **access level** that decides which other code may name it. Get it right and a class can change its internals without breaking anyone; get it wrong and a quick `public` turns an implementation detail into an API you must support forever. Access control is checked by the **compiler** and again by the **JVM** when classes are linked.',
        'There are four levels, from narrow to wide: `private`, package-private (no keyword), `protected` and `public`. On top of them sit **packages**, which group classes and form the unit of package-private access, and since Java 9 **modules**, which decide whether a `public` type is visible outside its JAR at all. This lesson goes through each, with the traps that show up in interviews.'],
      c: ['key', 'Access levels: private ⊂ package-private ⊂ protected ⊂ public.'], on: ['cls', 'pkg', 'sub', 'world'], note: 'private long balance;  String branch;  protected String owner;  public final String id;', f: [['cls', 'pkg', 'good', 'wider'], ['pkg', 'sub', 'good', 'wider'], ['sub', 'world', 'good', 'wider']], m: ['4', '1', '1'] },
    { tag: 'THEORY', n: 'Four levels', h: 'Theory: the access table',
      p: ['**`private`**: only code inside the same top-level class body (including its nested classes). **Package-private** (no modifier, sometimes called “default”): any code in the same package. **`protected`**: the same package, plus subclasses in other packages, with a restriction covered below. **`public`**: everyone who can see the type (and, with modules, whose module reads the exporting module).',
        'Members of **interfaces** are implicitly `public` (methods) or `public static final` (fields); since Java 9 interfaces may also have `private` methods. **Top-level** types can be only `public` or package-private. Local variables have no access modifier at all: their scope is their block. Note that `protected` is **wider** than package-private, not narrower, a common misconception.'],
      table: [['Modifier', 'Class', 'Package', 'Subclass (other pkg)', 'World'], ['`private`', '✔', '✘', '✘', '✘'], ['(none)', '✔', '✔', '✘', '✘'], ['`protected`', '✔', '✔', '✔ (via subclass type)', '✘'], ['`public`', '✔', '✔', '✔', '✔']],
      c: ['tip', 'protected includes package access: it is wider than the default, not a “subclass-only” level.'], on: ['cls', 'pkg', 'sub', 'world'], note: 'private < (package) < protected < public', m: ['4', '1', '1'] },
    { tag: 'CONCEPT', n: 'private', h: '`private` is per class, not per object',
      p: ['`private` restricts access to **code**, not to **objects**. Inside `Account`, the method `richerThan(Account other)` may read `other.balance` even though `other` is a different object. That is what makes `equals`, `compareTo` and copy constructors possible: they compare or copy the private state of another instance of the same class.',
        'Nested classes share access with their enclosing class: an `Account.Audit` nested class can read `Account`’s private fields, and `Account` can read `Audit`’s. Before Java 11, javac generated hidden package-private **synthetic accessor** methods (`access$000`) to make this work at the JVM level. Java 11 (JEP 181, **nest-based access control**) taught the JVM about **nestmates**, so the accessors disappeared and reflection now agrees with the language.'],
      c: ['key', 'Any code in class Account can read the private fields of any Account object.'], on: ['cls'], v: 'Java 11: nestmates (JEP 181)', o: { mem: { c: ['richerThan(other): this.balance > other.balance ✔', 'Account.Audit.peek(a): a.balance ✔ (nestmate)'], hl: [0, 1] } }, note: 'boolean richerThan(Account other) { return balance > other.balance; }   // legal', m: ['1', '1', '1'] },
    { tag: 'CONCEPT', n: 'Package-private', h: 'Package-private: the underrated default',
      p: ['Leave out the modifier and a member is visible to every class in the **same package** and nobody else. It is the natural level for implementation helpers that several classes of one feature share: a parser and its tokenizer, a repository and its row mapper. It is also how tests often reach internals: a test class in `src/test/java/com/bank` is in package `com.bank`, so it can call package-private methods without making them `public`.',
        'Package-private **classes** are just as useful: a package can expose one `public` interface and keep three implementation classes package-private, so no outside code can depend on them. Spring and JUnit 5 support package-private classes and methods (JUnit 5 test classes need not be `public`), which removes much of the old “make it public for the framework” pressure.'],
      c: ['tip', 'Package-private classes are invisible outside the package: the cheapest way to hide an implementation.'], on: ['pkg'], note: 'class LedgerRow { … }   // no modifier: only com.bank can use it', m: ['2', '1', '1'] },
    { tag: 'PROBLEM', n: 'protected trap', h: 'Trap: `protected` from another package works only through your own type',
      p: ['Say `Account` (package `com.bank`) has `protected String owner;` and `Savings extends Account` lives in `com.bank.retail`. Inside `Savings`, `this.owner` and `otherSavings.owner` compile. But `Account plain = …; plain.owner` does **not**: JLS 6.6.2 allows protected access from another package only through an expression whose type is the subclass (or its subclasses). The idea: a subclass may touch the protected state of objects that are like itself, not of arbitrary siblings.',
        'The same rule applies to `protected` methods; `Object.clone()` is the famous case: `obj.clone()` on an arbitrary object fails to compile with “clone() has protected access in Object” unless that class overrides `clone()` with wider access. And since `protected` includes package access, everything in `com.bank` sees `owner` too, a wider exposure than many people expect.'],
      c: ['warn', 'In another package, a subclass may use protected members only via references of its own type.'], bad: ['sub'], on: ['pkg'], o: { mem: { c: ['Savings: this.owner ✔  ·  otherSavings.owner ✔', 'Savings: ((Account) x).owner ✘ (other package)'], hl: [1] } }, note: 'package com.bank.retail; class Savings extends Account { void f(Account a) { a.owner = ""; } }  // error', m: ['2', '2', '1'] },
    { tag: 'CONCEPT', n: 'Packages', h: 'Packages: namespaces, folders and no sub-package privileges',
      p: ['`package com.bank.retail;` must be the first statement in the file (after comments), and the source by convention lives in `com/bank/retail/`; javac writes `com/bank/retail/Savings.class`. The **fully qualified name** `com.bank.retail.Savings` is what the JVM uses. Reverse-domain names (`com.example…`) avoid clashes between libraries. Classes without a `package` line sit in the **unnamed package**, which other packages cannot import: fine for a quick test, never for real code.',
        'Packages are **flat** for access purposes. `com.bank` and `com.bank.retail` look nested, but they are two unrelated packages: package-private members of one are invisible to the other. People who expect “sub-packages see parent internals” end up making things `public`. If two packages need to share internals, they are probably one package, or the shared part is a real API.'],
      c: ['warn', 'com.bank.retail has no special access to com.bank: packages are not hierarchical.'], on: ['pkg'], dim: ['sub'], note: 'package com.bank;  ·  package com.bank.retail;   // two unrelated packages', m: ['2', '2', '1'] },
    { tag: 'CONCEPT', n: 'Imports', h: 'Imports are compile-time shorthand, nothing more',
      p: ['`import java.util.List;` (single-type) or `import java.util.*;` (on-demand) only let you write the simple name `List`. They load nothing, cost nothing at run time and have no effect on access: the bytecode always contains fully qualified names. `java.lang.*` is imported implicitly. On-demand imports do not include sub-packages: `import java.util.*;` does not import `java.util.function.Function`.',
        'Clashes are resolved by specificity: a single-type import beats an on-demand one, and two on-demand imports that both offer `Date` (`java.util.*` and `java.sql.*`) make plain `Date` ambiguous, a compile error only if you use it. Java 25 (JEP 511) adds **module imports**: `import module java.base;` imports every public type of every package that module exports, handy in scripts and teaching; single-type imports still win clashes.'],
      c: ['tip', 'Imports change only how you write names; the class file always uses fully qualified names.'], on: ['world'], v: 'Java 25: import module (JEP 511)', note: 'import java.util.*; import java.sql.*;  Date d;  → ambiguous   ·   import java.util.Date; fixes it', m: ['2', '2', '1'] },
    { tag: 'CONCEPT', n: 'Top-level rules', h: 'Top-level classes: one `public` type per file, name must match',
      p: ['A source file may declare any number of top-level types, but at most one may be `public`, and its name must match the file name: `public class Account` lives in `Account.java`. Package-private top-level classes can share a file, which is common for small helpers in examples but frowned upon in real code (one type per file is easier to find).',
        'A top-level type cannot be `private` or `protected`: those make sense only relative to an enclosing class. Nested types can use all four levels, which is how you hide a helper completely: `private static class Node` inside `LinkedList`. If a class is package-private, its `public` members are still effectively package-private to the outside world, because nobody outside can name the class (unless it is reached through a public supertype).'],
      c: ['key', 'A public member of a package-private class is reachable only through a public supertype or interface.'], on: ['world', 'pkg'], note: 'Account.java: public class Account { }  class Helper { }   // ok   ·   private class X { } // error', m: ['2', '1', '1'] },
    { tag: 'CONCEPT', n: 'Override access', h: 'Overriding may widen access, never narrow it',
      p: ['An overriding method must be **at least as accessible** as the method it overrides: `public` stays `public`; `protected` may become `public`; package-private may become `protected` or `public`. Narrowing is a compile error (“attempting to assign weaker access privileges”). The reason is substitutability: code holding a `Parent` reference must be able to call the method on any subclass.',
        'This is why every interface method implementation must be `public` (interface methods are implicitly public), a frequent compile error when people forget the modifier. It is also why `clone()` is usually overridden as `public Foo clone()`: `Object.clone()` is `protected`, and widening it is allowed. `private` methods are not inherited at all, so a subclass method with the same name is a new method, not an override.'],
      c: ['warn', 'Implementing an interface method without `public` fails: you would be narrowing its access.'], on: ['sub', 'world'], note: 'class Fast implements Runnable { void run() { } }   // error: weaker access; must be public', m: ['2', '1', '1'] },
    { tag: 'THEORY', n: 'Modules', h: 'Theory: modules add a level above `public` (Java 9)',
      p: ['The module system (Java 9, JPMS) adds **readability** and **exports**. A module declares `module com.bank { requires java.sql; exports com.bank.api; }`. A `public` type in `com.bank.internal` is **not** accessible to other modules, because that package is not exported. So in a modular app, `public` means “public to modules that read me, for exported packages”.',
        'The JDK itself uses this: since Java 16 (JEP 396) and finally Java 17 (JEP 403), internal packages like `sun.misc` (except `Unsafe` via `jdk.unsupported`) and private fields of `java.*` classes are strongly encapsulated. `field.setAccessible(true)` on `String.value` throws `InaccessibleObjectException` unless the module is opened with `--add-opens java.base/java.lang=ALL-UNNAMED`. Code on the class path lives in the **unnamed module**, which reads every module but sees only exported packages.'],
      table: [['Situation', 'Accessible?'], ['public type, exported package, module read', 'yes'], ['public type, package not exported', 'no (compile and run time)'], ['reflection into a non-opened package (Java 17+)', 'InaccessibleObjectException'], ['class path code (unnamed module)', 'reads all; sees exported packages']],
      c: ['key', 'With modules, public is only public outside the module if the package is exported.'], on: ['world'], bad: ['cls'], v: 'Java 17: strong encapsulation (JEP 403)', note: 'module com.bank { exports com.bank.api; }   // com.bank.internal stays hidden', m: ['3', '2', '1'] },
    { tag: 'CASE', n: 'Package design', h: 'Case: a payments package with a tiny public surface',
      p: ['Package `com.shop.payments` needs to charge cards through two providers. Public: an interface `PaymentGateway` with `charge(Order)`, a `public final` result record `ChargeResult`, and a factory `Payments.gateway(Config)`. Package-private: `StripeClient`, `AdyenClient`, `RetryPolicy`, `SignatureVerifier`. Outside code can compile only against the interface, the record and the factory.',
        'Benefits: you can rename, split or replace the providers without touching any caller; tests in the same package can exercise `RetryPolicy` directly; and IDE auto-complete outside the package shows only the three public names. The rule of thumb from Effective Java (item 15): **make each class or member as inaccessible as possible**. Every `public` is a promise; package-private is a draft you can still change.'],
      c: ['tip', 'Public interface + package-private implementations + a public factory: a whole package with three public names.'], on: ['pkg', 'world'], note: 'public interface PaymentGateway · public record ChargeResult · class StripeClient (package-private)', m: ['2', '1', '3'] },
    { tag: 'TRADE-OFF', n: 'Testing pressure', h: '“Make it public so I can test it” and other trade-offs',
      p: ['Widening access for tests is the most common way internals leak into an API. Alternatives: put the test in the same package (Maven/Gradle already mirror packages under `src/test/java`) and use package-private; test through the public behaviour; or extract the logic into its own small class with a deliberate API. Guava’s `@VisibleForTesting` annotation documents (but does not enforce) the compromise.',
        '`protected` deserves extra suspicion: it exposes a member to every future subclass anywhere **and** to the whole package, and it couples subclasses to internals (the fragile base class problem). Prefer `private` fields with `protected` or `public` methods that keep invariants, or composition instead of inheritance. Fields should essentially never be non-private, except `public static final` constants.'],
      table: [['Want', 'Prefer', 'Avoid'], ['Test a helper', 'package-private + same-package test', 'public just for tests'], ['Let subclasses customise', 'protected hook methods', 'protected fields'], ['Share across packages', 'a deliberate public API', 'making everything public'], ['Hide a helper type', 'private static nested class', 'top-level public class']],
      c: ['key', 'Fields private; widen methods only as far as a real caller needs.'], on: ['cls', 'pkg'], bad: ['world'], note: '@VisibleForTesting int retryDelay(int attempt)   // package-private, documented', m: ['2', '1', '1'] },
    { tag: 'RECAP', n: 'Rules', h: 'Recap: access and packages',
      p: ['`private` = same top-level class (and its nestmates), per class not per object. Package-private = same package only; packages are flat. `protected` = package plus subclasses elsewhere, but only through the subclass’s own type. `public` = everyone, and with modules only for exported packages. Top-level types are `public` or package-private, one `public` type per file matching its name.',
        'Imports are compile-time naming shortcuts; `import module` (Java 25) imports a module’s exported packages. Overrides may widen, never narrow, so interface implementations are `public`. Java 17 strongly encapsulates JDK internals: reflection needs `--add-opens`. Design with the smallest surface: private fields, package-private implementations, a few deliberate public types.'],
      table: [['Level', 'Visible to', 'Use for'], ['`private`', 'the class and its nestmates', 'all fields, helpers'], ['(none)', 'same package', 'implementation classes, test hooks'], ['`protected`', 'package + subclasses (own type)', 'extension hooks'], ['`public`', 'everyone (exported)', 'the deliberate API']],
      c: ['key', 'Make every class and member as inaccessible as possible; every public is a promise.'], on: ['cls', 'pkg', 'sub', 'world'], note: 'private · (package) · protected · public   +   exports for modules', m: ['4', '2', '3'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.lang.reflect.Modifier;
import java.util.List;

class Account {
    private long balance;              // only code inside Account (and its nestmates)
    String branch = "north";           // package-private: same package only
    protected String owner;            // package + subclasses
    public final String id;            // everyone

    Account(String id, long balance) { this.id = id; this.balance = balance; }

    boolean richerThan(Account other) {
        return balance > other.balance;   // private is per CLASS, not per object
    }

    static class Audit {                  // nested class = nestmate: may read private members
        static long peek(Account a) { return a.balance; }
    }
}

class Savings extends Account {
    Savings(String id) {
        super(id, 500);
        owner = "Sam";                    // protected: visible to the subclass
    }
}

public class Main {
    public static void main(String[] args) throws Exception {
        Account a = new Account("A-1", 100);
        Savings s = new Savings("S-1");
        System.out.println("s richer than a: " + s.richerThan(a));
        System.out.println("audit peek: " + Account.Audit.peek(s));
        System.out.println("same package sees branch=" + a.branch + ", owner=" + s.owner);
        // System.out.println(a.balance);  // error: balance has private access in Account

        for (String f : List.of("balance", "branch", "owner", "id")) {
            String level = Modifier.toString(Account.class.getDeclaredField(f).getModifiers());
            System.out.println(f + " -> " + (level.isEmpty() ? "(package-private)" : level));
        }
        System.out.println("String lives in " + String.class.getPackageName()
                + ", module " + String.class.getModule().getName());
        System.out.println("Main lives in package \\"" + Main.class.getPackageName() + "\\"");
    }
}`, out: `s richer than a: true
audit peek: 500
same package sees branch=north, owner=Sam
balance -> private
branch -> (package-private)
owner -> protected
id -> public final
String lives in java.lang, module java.base
Main lives in package ""` },
  codes: [
    { title: 'JAVA', name: 'Main.java', local: 'the browser JVM does not enforce module encapsulation the same way', note: 'Java 17+ strongly encapsulates JDK internals: reflection cannot open String’s private field without --add-opens.', src: `import java.lang.reflect.Field;

public class Main {
    public static void main(String[] args) throws Exception {
        Field value = String.class.getDeclaredField("value");   // finding it is allowed
        try {
            value.setAccessible(true);                           // opening it is not
            System.out.println("opened");
        } catch (RuntimeException e) {
            System.out.println(e.getClass().getSimpleName());
        }
        System.out.println("trySetAccessible: " + value.trySetAccessible());
    }
}`, out: `InaccessibleObjectException
trySetAccessible: false` },
  ],
  quiz: [
    ['Can `Account.richerThan(Account other)` read `other.balance` if `balance` is private?', ['No, private is per object', 'Yes, private is per class', 'Only with reflection'], 1, 'Access is checked per class: any Account code may read any Account’s private fields.'],
    ['Is a package-private member of `com.bank.Account` visible to `com.bank.retail.Savings`?', ['Yes, it is a sub-package', 'No, packages are flat', 'Only if Savings extends Account'], 1, 'Sub-packages are unrelated packages; and package-private is not inherited across packages.'],
    ['A class implements `Runnable` with `void run() { }` (no modifier). What happens?', ['Compiles', 'Compile error: weaker access privileges', 'Runtime IllegalAccessError'], 1, 'Interface methods are public; an override cannot narrow access.'],
  ],
  cheat: ['private < package-private (no keyword) < protected < public.', 'private is per class: any instance’s private fields are readable inside the class; nestmates share (Java 11).', 'Packages are flat: com.a.b has no access to com.a’s package-private members.', 'protected from another package: only via the subclass’s own type; also visible to the whole package.', 'Top-level: public or package-private; one public type per file, name = file.', 'Overrides may widen, never narrow; interface implementations must be public.', 'Imports = naming only; `import module java.base;` (Java 25).', 'Modules: public outside only if exported; Java 17 strongly encapsulates JDK internals.'],
}),
'final-keyword': lesson({
  min: 23,
  learn: ['Apply `final` to locals, parameters, fields, methods and classes and say what each forbids', 'Tell a final reference from an immutable object', 'Write blank finals and satisfy definite assignment in every constructor', 'Explain effectively final and why lambdas and inner classes need it', 'Describe the Java Memory Model guarantee for final fields', 'Choose between final classes, final methods, sealed classes and open classes'],
  met: ['Assignments allowed', 'Overrides allowed', 'Subclasses allowed'],
  boxes: [['var', 'final variable', 'lock', 'assign once'], ['meth', 'final method', 'shield', 'no override'], ['cls', 'final class', 'x', 'no subclass'], ['obj', 'The object', 'grid', 'may still mutate']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'REFERENCE vs OBJECT', c: ['NAMES (final) → ArrayList#1', 'ArrayList#1 [Ann, Bob] (mutable)'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'What exactly does `final` freeze?',
      p: ['`final` appears in three places with three meanings. On a **variable** (local, parameter or field) it means “assigned exactly once”. On a **method** it means “cannot be overridden”. On a **class** it means “cannot be extended”. None of them means “immutable object”, which is the most common misunderstanding in interviews: `final List<String> names` can still gain and lose elements.',
        'This lesson goes through each use, the compiler rules behind them (definite assignment, blank finals, effectively final captures), the one place `final` changes run-time behaviour (the Java Memory Model guarantee for final fields), and the design question of when to close a class with `final`, open it, or use Java 17’s `sealed` middle ground.'],
      c: ['key', 'final variable = one assignment; final method = no override; final class = no subclass.'], on: ['var', 'meth', 'cls'], note: 'final int x = 1;   final void run() { }   final class Money { }', m: ['1', '0', '0'] },
    { tag: 'THEORY', n: 'Where it goes', h: 'Theory: every place `final` can appear',
      p: ['Locals and parameters: `final int x = 5;`, `void f(final String s)`. Fields: instance or static, set once in the declaration, an initializer block or (for instance fields) the constructor. Methods: `final void run()`. Classes: `final class Money`. Also: the variable of an enhanced `for` (`for (final String s : list)`), a `catch` parameter, and resources in `try`-with-resources, which are implicitly final.',
        'Some things are final without the keyword. Interface fields are implicitly `public static final`. Records are implicitly `final` classes with `private final` fields. Enum constants are `public static final`, and an enum class is implicitly final unless a constant has a body. A multi-catch parameter (`catch (IOException | SQLException e)`) is implicitly final. And private and static methods cannot be overridden anyway, so marking them final adds nothing.'],
      table: [['Target', 'Meaning', 'Implicitly final'], ['Local / parameter', 'one assignment', 'multi-catch param, try resources'], ['Field', 'one assignment, JMM freeze', 'interface fields, record components'], ['Method', 'no override', 'private / static effectively'], ['Class', 'no subclass', 'records, most enums, String…']],
      c: ['tip', 'Records and interface constants are already final: adding the keyword there is noise.'], on: ['var', 'meth', 'cls'], note: 'record P(int x) { }  →  final class, private final int x', m: ['1', '0', '0'] },
    { tag: 'CONCEPT', n: 'Final locals', h: 'Final locals and blank finals: assigned exactly once on every path',
      p: ['A `final` local must be assigned before use and never reassigned. It does not need an initialiser on the declaration line: a **blank final** `final String label;` can be assigned later, as long as the compiler can prove every path assigns it **exactly once**. `if (vip) label = "gold"; else label = "basic";` is fine; forgetting the `else` is “variable might not have been initialized”; assigning in a loop is “might already have been assigned”.',
        'This is a cheap readability tool: a reader knows `label` never changes after that point, and the compiler catches the branch you forgot. Switch expressions (Java 14) often make it simpler still: `final String label = switch (tier) { case GOLD -> "gold"; default -> "basic"; };`. Note that `final` on locals generates **no** bytecode difference at all; it is purely a compile-time check.'],
      c: ['key', 'A blank final must be definitely assigned once on every path; the compiler proves it.'], on: ['var'], o: { mem: { c: ['final int size; if (n > 1) size = 2; else size = 1;', 'size = 2 (locked)'], hl: [0] } }, note: 'final String label; if (vip) label = "gold"; else label = "basic";', m: ['1', '0', '0'] },
    { tag: 'PROBLEM', n: 'Not immutable', h: 'Trap: a final reference to a mutable object',
      p: ['`static final List<String> NAMES = new ArrayList<>();` makes the **reference** permanent: `NAMES = new ArrayList<>()` will not compile. But `NAMES.add("Ann")` modifies the **object** the reference points to, and that is perfectly legal. The same goes for `final int[] counts`: `counts[0]++` works. `final` constrains the variable, never the object.',
        'To make the contents fixed you need an immutable object: `List.of("Ann", "Bob")`, `List.copyOf(list)`, `Collections.unmodifiableList(list)` (a read-only view of a list that may still change underneath), or your own immutable class (the last lesson of this module). A `public static final` array is a classic security bug: any code can change its elements. Expose a copy or an unmodifiable list instead.'],
      c: ['warn', 'final List can still be add()-ed to. final freezes the reference, not the object.'], bad: ['obj'], on: ['var'], o: { mem: { c: ['NAMES (final) → ArrayList#1 ✔ cannot rebind', 'ArrayList#1 [Ann, Bob] ✘ still mutable'], hl: [1] } }, f: [['var', 'obj', 'bad', 'reference fixed, object not']], note: 'final List<String> names = new ArrayList<>();  names.add("x");  // legal', m: ['1', '0', '0'] },
    { tag: 'CONCEPT', n: 'Blank final fields', h: 'Final fields: every constructor must assign them exactly once',
      p: ['A final instance field without an initialiser is a **blank final field**. Every constructor must assign it exactly once, either directly or via `this(…)` to a constructor that does; otherwise the class does not compile. Reading it before assignment inside the constructor is also an error. A static blank final must be assigned in a `static { }` block.',
        'This makes final fields a strong design tool. The compiler guarantees each object leaves its constructor with every final field set, which kills the `name = name` shadowing bug from the first lesson and makes accidental reassignment impossible later. Most fields in well-designed classes can be final; a good default is to write `private final` and remove `final` only when a field genuinely needs to change.'],
      c: ['tip', 'Default to private final fields; the compiler then checks every constructor assigns them.'], on: ['var'], note: 'private final double celsius;  Temperature(double c) { this.celsius = c; }   // missing → compile error', m: ['1', '0', '0'] },
    { tag: 'CONCEPT', n: 'Effectively final', h: 'Effectively final: what lambdas and inner classes can capture',
      p: ['A lambda or an anonymous/local class may use a local variable of the enclosing method only if that variable is **final** or **effectively final**: never reassigned after initialisation (Java 8 introduced the term; before it the keyword was required). `int base = 10; Supplier<Integer> s = () -> base + 1;` compiles; adding `base++` anywhere makes it fail with “local variables referenced from a lambda expression must be final or effectively final”.',
        'The reason is that the lambda receives a **copy** of the value. A lambda may run later, on another thread, after the method’s frame is gone, so it cannot share the stack slot. If the variable could change, the copy and the original would silently disagree; the rule makes that impossible. To share changing state, use a field, an `AtomicInteger`, or (as a hack) a one-element array, which is mutating an object through a final reference.'],
      c: ['key', 'Lambdas capture a copy of the value, so the variable must never change: final or effectively final.'], on: ['var'], o: { mem: { c: ['main frame: base = 10', 'lambda object: captured base = 10 (copy)'], hl: [1] } }, v: 'Java 8: effectively final', note: 'int base = 10; Supplier<Integer> s = () -> base + 1;   base++; → compile error', m: ['1', '0', '0'] },
    { tag: 'THEORY', n: 'JMM freeze', h: 'Theory: final fields are safe to read from other threads',
      p: ['The Java Memory Model (JLS 17.5) gives final fields a special guarantee. When a constructor finishes, its final fields are **frozen**. Any thread that obtains a reference to the object **after** construction, even through a data race with no synchronisation, is guaranteed to see the final fields’ constructed values, and also the contents of objects reachable through them as they were at the freeze.',
        'Non-final fields have no such guarantee: another thread could see a reference to the new object but still read 0 or null in its fields, because writes may be reordered. This is why immutable objects with all-final fields (like `String`) are thread-safe without locks. The guarantee holds only if `this` does not escape the constructor: publish the object only after it is built.'],
      c: ['key', 'Final fields: guaranteed visible to all threads once the constructor ends, if this did not escape.'], on: ['var', 'obj'], note: 'class Point { final int x, y; }   // any thread that sees the Point sees x and y set', m: ['1', '0', '0'] },
    { tag: 'CONCEPT', n: 'Final methods', h: 'Final methods: lock part of a class’s behaviour',
      p: ['A `final` method cannot be overridden. The typical use is the **template method** pattern: `final String run() { return "[" + step() + "]"; }` fixes the algorithm’s skeleton while subclasses customise `step()`. It also protects security-sensitive or invariant-preserving methods from being changed by subclasses, and makes a constructor’s calls safe (a final method cannot be hijacked by a subclass during construction).',
        'Overloading is unaffected: a subclass can still declare `run(int)`. `private` methods cannot be overridden anyway, and `static` methods are hidden rather than overridden, so `final` on them is redundant (on a static method it does stop subclasses from hiding it). Methods of a `final` class are effectively final already.'],
      c: ['tip', 'Mark template-method skeletons final; leave the hooks open.'], on: ['meth'], note: 'final String run() { return "[" + step() + "]"; }   String step() { … }  // overridable hook', m: ['1', '0', '1'] },
    { tag: 'CONCEPT', n: 'Final classes', h: 'Final classes: no subclasses at all',
      p: ['`final class Money { … }` cannot be extended: `class Euro extends Money` is a compile error. The JDK makes `String`, `Integer` and the other wrappers, `LocalDate`, `Optional` and many more final. Records are implicitly final. The main reasons are **immutability** (a subclass could add mutable state or override methods to lie about values) and **security** (a malicious `String` subclass could change after a security check).',
        'Final classes also make `equals` easy to get right, because no subclass can break symmetry (the equals lesson shows how). Java 17’s **sealed** classes offer a middle ground: `sealed interface Shape permits Circle, Square` allows exactly the listed subclasses, which must themselves be `final`, `sealed` or `non-sealed`. Module 9 covers sealed types and pattern matching over them.'],
      c: ['key', 'final class = no subclasses; sealed (Java 17) = only the permitted ones.'], on: ['cls'], v: 'Java 17: sealed classes', note: 'final class Money { }   ·   sealed interface Shape permits Circle, Square { }', m: ['1', '0', '0'] },
    { tag: 'PROBLEM', n: 'Reflection', h: 'Can final fields be changed? Reflection and constant inlining',
      p: ['Deep reflection can overwrite a **non-static final instance field** of an ordinary class: `f.setAccessible(true); f.set(obj, 99);`. It cannot touch `static final` fields, record fields or fields of hidden classes. Even when it succeeds, code may not see the change: if the field is a **constant variable** (`final int limit = 10;`), javac inlined `10` into every read, and the JIT may also have folded final values.',
        'This is why serialisation frameworks and some DI containers could set final fields, and why the result was always fragile. JDK 26 (JEP 500, “Prepare to Make Final Mean Final”) starts **warning** when deep reflection mutates a final field, as a step towards forbidding it by default; `--enable-final-field-mutation` grants it explicitly. Design so nothing needs to: set finals through constructors.'],
      c: ['warn', 'Reflection may change a final field, but inlined constants and the JIT may never notice. Do not rely on it.'], bad: ['var'], v: 'Java 26: JEP 500 warnings', note: 'f.setAccessible(true); f.set(cfg, 99);  →  cfg.limit still 10 (inlined), boxed field 99', m: ['2', '0', '0'] },
    { tag: 'CONCEPT', n: 'Performance myth', h: 'Does `final` make code faster?',
      p: ['Mostly no. `final` on a local or parameter produces identical bytecode. For methods, HotSpot’s JIT uses **class hierarchy analysis**: if only one implementation of a non-final method is loaded, it inlines it anyway, and deoptimises if a subclass appears later. So `final` methods are not meaningfully faster in modern JVMs.',
        'Two places do matter. `static final` constants are inlined by javac and treated as constants by the JIT, which enables dead-code elimination (`if (DEBUG)` disappears when `DEBUG` is `false`). And the JVM trusts final fields in some JDK internals (records, hidden classes, `java.lang.invoke`) as truly constant; JEP 500’s long-term aim is to trust all final fields, which would let the JIT fold them. Use `final` for correctness and readability, not speed.'],
      c: ['tip', 'Use final for meaning and safety; the JIT already inlines non-final methods with one implementation.'], on: ['meth', 'cls'], note: 'static final boolean DEBUG = false;  if (DEBUG) { … }   // removed at compile time', m: ['1', '1', '1'] },
    { tag: 'CASE', n: 'Team style', h: 'Case: “final everywhere” as a team rule',
      p: ['Some teams require `final` on every parameter and local (Checkstyle `FinalParameters`, `FinalLocalVariable`). The argument: a reader never has to check whether a variable is reassigned, and accidental reassignment of a parameter is caught. The counter-argument: in short methods it is visual noise, and since Java 8 the compiler already tracks effectively final.',
        'A balanced convention many codebases use: always `final` on **fields** (where it has semantic and JMM meaning); not required on locals and parameters, but never reassign parameters (enforce with a linter such as `ParameterAssignment`); `final` on classes not designed for inheritance; leave methods open unless there is a reason. Whatever you choose, be consistent, and do not let it replace short, clear methods.'],
      table: [['Target', 'Common rule', 'Why'], ['Fields', 'final by default', 'one assignment, JMM safety'], ['Parameters', 'never reassign (lint)', 'final keyword optional'], ['Locals', 'optional', 'effectively final covers lambdas'], ['Classes', 'final unless designed for extension', 'Effective Java item 19']],
      c: ['tip', 'final on fields is high value; on every local it is mostly style.'], on: ['var', 'cls'], note: 'private final Clock clock;   void apply(final Order order) { … }', m: ['1', '0', '0'] },
    { tag: 'TRADE-OFF', n: 'Close or open?', h: 'Final classes versus extensibility and testing',
      p: ['Effective Java (item 19): “design and document for inheritance or else prohibit it”. A class not designed for subclassing has self-use patterns (which methods call which) that subclasses can break, so making it `final` (or giving it only private constructors) is the safe default. Composition then covers most needs: wrap a `Money` instead of extending it.',
        'The cost used to be testing: classic Mockito could not mock final classes. Since Mockito 5 (2023), the **inline mock maker** is the default and mocks final classes and methods, so that argument has mostly gone. Frameworks that generate subclasses at run time (Spring CGLIB proxies for `@Configuration` or `@Transactional` classes, Hibernate lazy proxies) still need non-final classes and methods; Kotlin’s `all-open` plugin exists for this reason.'],
      table: [['Choose', 'When'], ['`final class`', 'value types, utilities, classes not designed for extension'], ['`sealed`', 'a closed, known set of subtypes (domain modelling)'], ['open + documented', 'frameworks, template methods, extension points'], ['non-final for proxies', 'Spring CGLIB / JPA lazy entities']],
      c: ['key', 'Default to final for classes you did not design for inheritance; open deliberately.'], on: ['cls'], note: 'final class Money   ·   @Entity class Order (must be non-final for Hibernate proxies)', m: ['1', '0', '0'] },
    { tag: 'RECAP', n: 'Rules', h: 'Recap: final rules',
      p: ['A final variable is assigned once: blank finals must be definitely assigned on every path, and final fields in every constructor. A final reference does not make the object immutable. Lambdas and inner classes capture only final or effectively final locals because they hold a copy. Final fields get the JMM freeze: safely visible to every thread once the constructor ends.',
        'Final methods cannot be overridden (template-method skeletons); final classes cannot be extended (String, wrappers, records); `sealed` permits a fixed list. Reflection can still poke non-static final fields, but inlined constants hide the change and JDK 26 warns. `final` is about correctness, not speed. Default to final fields and final classes unless you design for change.'],
      table: [['Rule', 'Remember'], ['final variable', 'one assignment; blank finals allowed'], ['final reference', 'object still mutable'], ['effectively final', 'needed for lambda capture'], ['final fields', 'JMM freeze → thread-safe reads'], ['final method', 'no override (template method)'], ['final class', 'no subclass; records implicit'], ['speed', 'no real gain except constants']],
      c: ['key', 'final constrains the variable, method or class, never the object it points to.'], on: ['var', 'meth', 'cls'], bad: ['obj'], note: 'final List<String> l = new ArrayList<>(); l.add("ok");   l = null; // error', m: ['1', '0', '0'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.util.ArrayList;
import java.util.List;
import java.util.function.Supplier;

final class Temperature {                    // final class: cannot be extended
    private final double celsius;            // blank final: set exactly once per constructor

    Temperature(double celsius) {
        if (Double.isNaN(celsius)) throw new IllegalArgumentException("NaN");
        this.celsius = celsius;
    }

    double fahrenheit() { return celsius * 9 / 5 + 32; }
}

class Template {
    final String run() { return "[" + step() + "]"; }   // the skeleton cannot be overridden
    String step() { return "base"; }                      // the hook can
}

class Custom extends Template {
    @Override String step() { return "custom"; }
}

public class Main {
    static final List<String> NAMES = new ArrayList<>();  // final reference, mutable list

    public static void main(String[] args) {
        NAMES.add("Ann");
        NAMES.add("Bob");
        System.out.println("NAMES=" + NAMES);             // the object changed, the reference did not

        final int size;                                   // blank final local
        if (NAMES.size() > 1) size = 2; else size = 1;    // exactly once on every path
        System.out.println("size=" + size);

        int base = 10;                                    // effectively final: never reassigned
        Supplier<Integer> plus = () -> base + size;       // captures copies of base and size
        System.out.println("captured=" + plus.get());

        final int[] counter = {0};
        Runnable r = () -> counter[0]++;                  // mutate an object through a final reference
        r.run();
        r.run();
        System.out.println("counter=" + counter[0]);

        System.out.println(new Temperature(100).fahrenheit());
        System.out.println(new Custom().run());
    }
}`, out: `NAMES=[Ann, Bob]
size=2
captured=12
counter=2
212.0
[custom]` },
  codes: [
    { title: 'JAVA', name: 'Main.java', local: 'deep reflection on final fields differs on the browser JVM', note: 'Reflection overwrites all three final fields, but reads of the constant variable `limit` were inlined by javac and still say 10.', src: `import java.lang.reflect.Field;

class Config {
    final int limit = 10;          // constant variable: javac inlines c.limit as 10
    final Integer boxed = 10;      // not a constant: read from the field
    final String name;             // blank final

    Config(String name) { this.name = name; }
}

public class Main {
    public static void main(String[] args) throws Exception {
        Config c = new Config("prod");
        for (String f : new String[] {"limit", "boxed", "name"}) {
            Field fld = Config.class.getDeclaredField(f);
            fld.setAccessible(true);
            fld.set(c, f.equals("name") ? "test" : (Object) 99);
        }
        System.out.println("limit=" + c.limit + " boxed=" + c.boxed + " name=" + c.name);
        System.out.println("reflection reads limit=" + Config.class.getDeclaredField("limit").get(c));
    }
}`, out: `limit=10 boxed=99 name=test
reflection reads limit=99` },
  ],
  quiz: [
    ['`final List<String> l = new ArrayList<>();` Which line compiles?', ['l = new ArrayList<>();', 'l.add("x");', 'Neither'], 1, 'final fixes the reference; the list itself is mutable.'],
    ['`int n = 1; Runnable r = () -> System.out.println(n); n = 2;` Does it compile?', ['Yes, prints 2', 'Yes, prints 1', 'No: n is not effectively final'], 2, 'Captured locals must be final or effectively final.'],
    ['What does a `final` method forbid?', ['Overloading', 'Overriding', 'Calling it from subclasses'], 1, 'Subclasses cannot override it, but can overload or call it.'],
  ],
  cheat: ['final variable: one assignment. final method: no override. final class: no subclass.', 'final reference ≠ immutable object: `final List` can still `add`.', 'Blank final: assign exactly once on every path / in every constructor.', 'Lambdas & inner classes capture final or effectively final locals (copies).', 'Final fields are frozen at constructor end: safely visible to all threads (if no `this` escape).', 'Implicitly final: records, interface fields, multi-catch params, try resources.', 'sealed (17) = only permitted subclasses; final classes: String, wrappers, records.', 'Reflection can set non-static final fields; constants are inlined; JDK 26 warns (JEP 500).'],
}),
'nested-classes': lesson({
  min: 26,
  learn: ['Name the four kinds of nested class: static nested, inner, local, anonymous', 'Explain the hidden outer reference (`this$0`) of inner classes and how to create one with `outer.new Inner()`', 'Reach shadowed outer members with `Outer.this.x`', 'Write local and anonymous classes and know what they capture', 'Contrast anonymous classes with lambdas: `this`, class files, state', 'Prevent memory leaks by making nested classes static unless they need the outer instance'],
  met: ['Class files', 'Outer refs held', 'Captured values'],
  boxes: [['stat', 'Static nested', 'layers', 'no outer instance'], ['inner', 'Inner class', 'graph', 'holds this$0'], ['local', 'Local class', 'code', 'inside a method'], ['anon', 'Anonymous', 'sparkle', 'one expression']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'HEAP', c: ['Playlist#1 { name="mix", songs=[…] }', 'Cursor#1 { i=0, this$0 → Playlist#1 }'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'A class inside a class: what does it know about its outer object?',
      p: ['Java lets you declare a class inside another class, or even inside a method or an expression. `Map.Entry`, `LinkedList.Node`, `ArrayList`’s iterator and every pre-Java-8 event listener are nested classes. They differ in one crucial way: whether each instance is tied to an instance of the enclosing class, and what it can see from its surroundings.',
        'There are four kinds: **static nested** classes, **inner** (non-static member) classes, **local** classes declared in a block, and **anonymous** classes declared in an expression. This lesson covers how each is compiled, the hidden reference an inner class carries, how `Outer.this` works, what local and anonymous classes capture, how anonymous classes differ from lambdas, and the memory leak that “just make it inner” causes.'],
      c: ['key', 'The key question for any nested class: does each instance carry a reference to an outer object?'], on: ['stat', 'inner', 'local', 'anon'], note: 'class Playlist { static class Builder { }  class Cursor { }  void f() { class Local { } new Runnable() { … }; } }', m: ['1', '0', '0'] },
    { tag: 'THEORY', n: 'Four kinds', h: 'Theory: the four kinds side by side',
      p: ['A **static nested** class is a top-level class that lives in another class’s namespace: `Playlist.Builder`. An **inner class** is a non-static member class; each instance is bound to an enclosing instance. A **local class** is declared inside a method or block and is visible only there. An **anonymous class** is declared and instantiated in one expression, `new Runnable() { … }`, and has no name.',
        'All of them can access the enclosing class’s `private` members (they are nestmates, Java 11). Inner, local and anonymous classes declared in instance code also see the enclosing **instance**; local and anonymous classes additionally see **effectively final locals** of the enclosing method. Each becomes its own `.class` file: `Playlist$Builder`, `Playlist$Cursor`, `Main$1Counter`, `Main$1`.'],
      table: [['Kind', 'Declared', 'Outer instance?', 'Sees locals?', 'Class file'], ['Static nested', 'member, `static`', 'no', 'no', '`Outer$Nested`'], ['Inner', 'member, no `static`', 'yes (`this$0`)', 'no', '`Outer$Inner`'], ['Local', 'in a block', 'if in instance code', 'effectively final', '`Outer$1Local`'], ['Anonymous', 'in an expression', 'if in instance code', 'effectively final', '`Outer$1`']],
      c: ['tip', 'Every nested class compiles to its own Outer$Name.class file; anonymous ones get numbers.'], on: ['stat', 'inner', 'local', 'anon'], note: 'Playlist$Builder.class  Playlist$Cursor.class  Main$1Counter.class  Main$1.class', m: ['4', '0', '0'] },
    { tag: 'CONCEPT', n: 'Static nested', h: 'Static nested classes: grouping without a hidden link',
      p: ['`static class Builder` inside `Playlist` behaves like a top-level class with a qualified name `Playlist.Builder`. It is created with `new Playlist.Builder()`, needs no `Playlist` object, and can have any access modifier: `private static class Node` hides a helper completely. Because it is in the same nest, it can read `Playlist`’s private fields **of a `Playlist` reference it is given**, which is what builders do.',
        'Typical uses: builders, `Map.Entry`-style pair types, linked-structure nodes (`LinkedList.Node`, `HashMap.Node`), private helpers, and constants grouped by topic. Nested records, enums and interfaces are implicitly static. When in doubt, a member class should be static: it is cheaper (no extra field) and cannot leak its outer object.'],
      c: ['key', 'A static nested class has no enclosing instance; it is a top-level class with a scoped name.'], on: ['stat'], f: [['stat', 'inner', 'good', 'no link needed']], note: 'Playlist p = new Playlist.Builder().add("intro").build("mix");', m: ['4', '0', '0'] },
    { tag: 'CONCEPT', n: 'Inner classes', h: 'Inner classes: every instance belongs to an outer instance',
      p: ['A non-static member class, `class Cursor` inside `Playlist`, can use the outer object’s fields and methods by their simple names: `songs.size()` in `Cursor` means `Playlist.this.songs.size()`. That works because every `Cursor` holds a hidden reference to the `Playlist` that created it. Inside `Playlist`’s instance methods, `new Cursor()` silently means `this.new Cursor()`.',
        'From outside, or from static code, you must supply the outer object explicitly: `Playlist.Cursor c = p.new Cursor();`, an odd-looking syntax that interviewers like to ask about. `new Playlist.Cursor()` without an outer instance does not compile. When an inner member shadows an outer one, `Playlist.this.name` names the outer field, just as `this.name` names the inner one.'],
      c: ['key', 'Inner class instance = its own fields + a hidden reference to the outer instance.'], on: ['inner'], o: { mem: { c: ['Playlist#1 { name="mix", songs=[intro, outro] }', 'Cursor#1 { i=0, this$0 → Playlist#1 }'], hl: [1] } }, f: [['inner', 'stat', 'good', 'this$0 → outer']], note: 'Playlist.Cursor c = p.new Cursor();   // inside Playlist: new Cursor() = this.new Cursor()', m: ['4', '1', '0'] },
    { tag: 'THEORY', n: 'Compiled form', h: 'Theory: what javac generates for an inner class',
      p: ['The JVM has no concept of inner classes; javac translates them. `Playlist$Cursor` gets a synthetic final field, traditionally named `this$0`, and every constructor gets an extra first parameter of type `Playlist`. `p.new Cursor()` compiles to `new Playlist$Cursor(p)` with a null check (`Objects.requireNonNull(p)`), so `nullRef.new Cursor()` throws `NullPointerException`. Uses of `songs` inside become `this$0.songs`.',
        'Since JDK 18 javac omits `this$0` when the inner class never uses the outer instance (unless the class is serializable), though the constructor still takes the parameter. Before Java 11 javac also generated `access$000` methods for private access across the nest; nestmates removed them. Since Java 16, inner classes may also declare `static` members, which used to be forbidden.'],
      table: [['Source', 'Bytecode'], ['`class Cursor` in `Playlist`', '`Playlist$Cursor` with field `final Playlist this$0`'], ['`p.new Cursor()`', '`new Playlist$Cursor(Objects.requireNonNull(p))`'], ['`songs` inside Cursor', '`this$0.songs` (direct private access, Java 11+)'], ['Unused outer (JDK 18+)', 'no `this$0` field']],
      c: ['tip', 'nullRef.new Inner() throws NullPointerException: javac inserts a null check on the outer reference.'], on: ['inner'], v: 'Java 16: static members in inner classes', note: 'Playlist$Cursor(Playlist this$0) { this.this$0 = this$0; super(); }', m: ['4', '1', '0'] },
    { tag: 'PROBLEM', n: 'Memory leak', h: 'Trap: the hidden reference keeps the outer object alive',
      p: ['Because an inner instance references its outer instance, the outer object cannot be garbage collected while any inner instance is reachable. Return an inner iterator, listener or `Runnable` from a large object, store it in a long-lived place (a static registry, a cache, a thread pool queue), and the whole outer object, with everything it references, stays in memory. Android’s classic `Handler` leak keeps an entire `Activity` alive this way.',
        'Anonymous classes and local classes created in instance methods have the same hidden reference. Lambdas are better: they capture `this` **only** if their body uses it. Serialization is a second trap: serialising an inner class instance tries to serialise the outer instance too (and often fails with `NotSerializableException`). Effective Java item 24: **if a member class does not need the enclosing instance, make it static**.'],
      c: ['warn', 'A stored inner/anonymous instance pins its outer object in memory: make member classes static by default.'], bad: ['inner', 'anon'], on: ['stat'], o: { mem: { c: ['static REGISTRY → Listener#1', 'Listener#1 { this$0 → Report#1 (50 MB) } ← cannot be collected'], hl: [1] } }, note: 'REGISTRY.add(report.new Listener());   // Report stays reachable as long as the listener', m: ['4', '1', '0'] },
    { tag: 'CONCEPT', n: 'Local classes', h: 'Local classes: a class inside a method',
      p: ['A class declared inside a method body, `class Counter implements IntSupplier { … }`, is visible only from its declaration to the end of the block. It can use the enclosing method’s **effectively final** locals and parameters (javac copies them into synthetic fields, `val$start`), plus the enclosing instance when declared in instance code. It cannot have an access modifier and, being a block member, is not visible to other methods.',
        'Local classes are uncommon: lambdas cover single-method cases and a private nested class is usually clearer. They shine when you need a small type with **state and several methods** used in just one method. Since Java 16, you can also declare **local records, enums and interfaces**, which are implicitly static and cannot capture locals: a local `record Pair(String k, int v)` is a neat way to hold intermediate results in a stream pipeline.'],
      c: ['tip', 'Local records (Java 16) are ideal for intermediate tuples inside one method.'], on: ['local'], v: 'Java 16: local records/enums/interfaces', o: { mem: { c: ['main: start = 10', 'Counter#1 { n=12, val$start=10 }'], hl: [1] } }, note: 'int start = 10; class Counter implements IntSupplier { int n = start; … }', m: ['4', '0', '1'] },
    { tag: 'CONCEPT', n: 'Anonymous', h: 'Anonymous classes: declare and instantiate in one expression',
      p: ['`new Comparator<String>() { public int compare(String a, String b) { … } }` declares an unnamed class that implements the interface (or extends the class named after `new`) and creates exactly one instance of it. It may declare fields, several methods, and instance initializer blocks; it may not declare a constructor (it has no name), but it can pass arguments to the superclass constructor: `new Thread("worker") { … }`.',
        'Before Java 8 this was the only way to pass behaviour around, so older code is full of them. They remain useful when you need **more than one method** (an abstract class with two hooks), **state** in fields, or to **extend a class** rather than implement a functional interface. Each anonymous class is a separate class file (`Main$1`, `Main$2` …), loaded and verified like any other class.'],
      c: ['key', 'Anonymous classes: one expression, one instance, can extend classes, hold state and override several methods.'], on: ['anon'], note: 'Runnable anon = new Runnable() { String label = "anon"; public void run() { … } };', m: ['4', '1', '1'] },
    { tag: 'CONCEPT', n: 'vs lambdas', h: 'Anonymous class versus lambda: `this`, class files and capture',
      p: ['Inside an anonymous class, `this` is the **anonymous instance**; inside a lambda, `this` is the **enclosing instance**, because a lambda does not introduce a new scope for `this` or for names. So `this.label` in the anonymous `Runnable` reads its own field, while `this.label` in the lambda reads `Main`’s field. To reach the outer object from the anonymous class, write `Main.this.label`.',
        'Implementation differs too. A lambda compiles to a private method plus an `invokedynamic` call site; the JVM spins its class at run time (no `Main$1.class` on disk), and a non-capturing lambda is a cached singleton. A lambda captures the enclosing `this` only if it uses it. A lambda can only implement a **functional interface** (one abstract method) and cannot have fields. Module 14 covers lambdas in depth.'],
      table: [['', 'Anonymous class', 'Lambda'], ['`this` means', 'the anonymous instance', 'the enclosing instance'], ['Class file', '`Outer$1.class`', 'none (invokedynamic, spun at run time)'], ['Outer instance captured', 'always, in instance code', 'only if used'], ['Can extend a class / have fields', 'yes', 'no (functional interface only)'], ['New instance per evaluation', 'yes', 'not for non-capturing lambdas']],
      c: ['key', 'In an anonymous class, this is the anonymous object; in a lambda, this is the enclosing object.'], on: ['anon'], dim: ['local'], v: 'Java 8: lambdas', note: 'anon: this.label → "anon", Main.this.label → "main"   ·   lambda: this.label → "main"', m: ['4', '1', '1'] },
    { tag: 'CASE', n: 'JDK examples', h: 'Case: how the JDK chooses static or inner',
      p: ['`ArrayList.iterator()` returns an instance of `ArrayList.Itr`, a **private inner class**: an iterator must read the list’s `elementData` and `modCount` (to throw `ConcurrentModificationException`), so it genuinely needs the outer instance. `LinkedList.Node` and `HashMap.Node` are **private static nested** classes: a node is plain data and does not need to know which list owns it; making it inner would add a wasted reference to every node.',
        '`Map.Entry` is a nested interface (implicitly static), and `AbstractMap.SimpleEntry` a public static nested class. Builders (`HttpRequest.Builder`, `Locale.Builder`) are static nested types or interfaces. The pattern: inner when the nested object is a **view** or **helper of one specific outer object**; static for everything else.'],
      c: ['tip', 'Inner for views and iterators of one outer object; static for nodes, entries, builders.'], on: ['inner', 'stat'], note: 'ArrayList.Itr (inner: reads elementData)   ·   LinkedList.Node (static: plain data)', m: ['4', '1', '0'] },
    { tag: 'PROBLEM', n: 'Puzzles', h: 'Interview puzzles about nested classes',
      p: ['“Can a static nested class access the outer class’s instance fields?” Only through an explicit reference to an outer object; it has no `Outer.this`. “Can an inner class have static members?” Since Java 16, yes (before, only constant variables). “How do you instantiate an inner class from `main`?” `new Outer().new Inner()`. “What does `this` mean inside an anonymous class?” The anonymous instance.',
        '“Why must locals used in an anonymous class be effectively final?” Because the class receives a copy (same reason as lambdas). “How many class files does `Outer` with two anonymous classes and a local class produce?” Four: `Outer`, `Outer$1`, `Outer$2`, `Outer$1Local`. “Can an anonymous class implement two interfaces?” No: one supertype only, named after `new`.'],
      c: ['tip', 'new Outer().new Inner(): an inner instance always needs an outer one first.'], on: ['stat', 'inner', 'local', 'anon'], note: 'Outer.Inner i = new Outer().new Inner();   Outer.Nested n = new Outer.Nested();', m: ['4', '1', '1'] },
    { tag: 'TRADE-OFF', n: 'Which kind?', h: 'Choosing the right kind of nested type',
      p: ['Start with the question “does it need the outer instance?”. If not, use a **static nested** class (or a nested record/enum/interface, which are static automatically). If it does, and it is a view or helper of that object, use an **inner** class, and be careful about storing its instances anywhere long-lived.',
        'For behaviour passed to a method, use a **lambda** or method reference when the target is a functional interface; use an **anonymous class** when you need fields, several methods, or to extend an abstract class. Use a **local class or record** for a small type needed only inside one method. Promote a nested class to top level when other packages need it or it grows beyond a screen.'],
      table: [['Need', 'Use'], ['Builder, node, entry, helper', 'static nested (or nested record)'], ['Iterator/view of one outer object', 'inner class'], ['Single-method behaviour', 'lambda / method reference'], ['Several methods or state, used once', 'anonymous class'], ['Tuple inside one method', 'local record']],
      c: ['key', 'Static by default; inner only for views of one outer object; lambdas for behaviour.'], on: ['stat'], note: 'static class Node  ·  class Itr  ·  x -> x * 2  ·  record Pair(String k, int v) { }', m: ['4', '0', '0'] },
    { tag: 'RECAP', n: 'Rules', h: 'Recap: nested class rules',
      p: ['Static nested classes have no enclosing instance; they are top-level classes with a scoped name. Inner classes carry a hidden `this$0` to their outer instance, are created with `outer.new Inner()`, reach shadowed outer members with `Outer.this.x`, and may declare statics since Java 16. All nested classes share private access with their nest.',
        'Local classes live in a block and capture effectively final locals; local records, enums and interfaces (Java 16) are static. Anonymous classes are one-shot subclasses with their own `this`; lambdas reuse the enclosing `this`, need no class file and capture the outer object only if used. Inner and anonymous instances pin their outer object: prefer static nested classes and lambdas.'],
      table: [['Rule', 'Remember'], ['Static nested', 'no outer instance, `new Outer.Nested()`'], ['Inner', '`this$0`, `outer.new Inner()`, `Outer.this.x`'], ['Local / anonymous', 'capture effectively final locals'], ['Anonymous `this`', 'the anonymous object'], ['Lambda `this`', 'the enclosing object'], ['Leak', 'stored inner instances pin the outer one'], ['Default', 'make it static']],
      c: ['key', 'If a nested class does not need the outer instance, make it static.'], on: ['stat', 'inner', 'local', 'anon'], note: 'static class Builder · class Cursor · class Counter (local) · new Runnable() { } · () -> …', m: ['4', '1', '1'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;
import java.util.function.IntSupplier;

class Playlist implements Iterable<String> {
    private final List<String> songs = new ArrayList<>();
    private final String name;

    Playlist(String name) { this.name = name; }

    static class Builder {                            // static nested: no Playlist needed
        private final List<String> pending = new ArrayList<>();
        Builder add(String s) { pending.add(s); return this; }
        Playlist build(String name) {
            Playlist p = new Playlist(name);
            p.songs.addAll(pending);                  // nestmate: may touch the private field
            return p;
        }
    }

    class Cursor implements Iterator<String> {        // inner: each Cursor belongs to one Playlist
        private int i;
        public boolean hasNext() { return i < songs.size(); }   // the OUTER object's field
        public String next() { return name + ":" + songs.get(i++); }
    }

    public Iterator<String> iterator() { return new Cursor(); }   // means this.new Cursor()
}

public class Main {
    String label = "main";

    void demo() {
        Runnable anon = new Runnable() {
            String label = "anon";
            public void run() {
                System.out.println("anonymous: this.label=" + this.label + ", Main.this.label=" + Main.this.label);
            }
        };
        Runnable lambda = () -> System.out.println("lambda: this.label=" + this.label);
        anon.run();
        lambda.run();
    }

    public static void main(String[] args) {
        Playlist p = new Playlist.Builder().add("intro").add("outro").build("mix");
        for (String s : p) System.out.println(s);

        Playlist.Cursor c = p.new Cursor();           // an inner instance needs an outer one
        System.out.println("explicit cursor: " + c.next());

        int start = 10;
        class Counter implements IntSupplier {        // local class: captures effectively final start
            int n = start;
            public int getAsInt() { return n++; }
        }
        Counter k = new Counter();
        k.getAsInt();
        System.out.println("local class: " + k.getAsInt());

        new Main().demo();

        System.out.println(Playlist.Builder.class.getName() + " " + Playlist.Cursor.class.getName()
                + " " + Counter.class.getName());
    }
}`, out: `mix:intro
mix:outro
explicit cursor: mix:intro
local class: 11
anonymous: this.label=anon, Main.this.label=main
lambda: this.label=main
Playlist$Builder Playlist$Cursor Main$1Counter` },
  codes: [
    { title: 'JAVA', name: 'Main.java', note: 'Which nested classes carry a hidden reference to the outer object? javac (JDK 18+) adds this$0 only when the inner class uses it.', src: `import java.util.Arrays;

class Report {
    byte[] data = new byte[1_000_000];

    class UsesOuter { int size() { return data.length; } }   // needs the Report
    class IgnoresOuter { int one() { return 1; } }           // inner, but never touches Report
    static class Nested { int one() { return 1; } }          // no link at all
}

public class Main {
    static String fields(Class<?> c) {
        return Arrays.stream(c.getDeclaredFields())
                .map(f -> f.getName() + (f.isSynthetic() ? " (synthetic)" : ""))
                .toList().toString();
    }

    public static void main(String[] args) {
        System.out.println("UsesOuter    " + fields(Report.UsesOuter.class));
        System.out.println("IgnoresOuter " + fields(Report.IgnoresOuter.class));
        System.out.println("Nested       " + fields(Report.Nested.class));

        Report r = new Report();
        Report.UsesOuter u = r.new UsesOuter();
        r = null;                                   // the Report is still reachable through u
        System.out.println("size via inner: " + u.size());
        try {
            Report none = null;
            none.new IgnoresOuter();
        } catch (NullPointerException e) {
            System.out.println("null outer -> NullPointerException");
        }
    }
}`, out: `UsesOuter    [this$0 (synthetic)]
IgnoresOuter []
Nested       []
size via inner: 1000000
null outer -> NullPointerException` },
  ],
  quiz: [
    ['How do you create an instance of inner class `Outer.Inner` from `main`?', ['new Outer.Inner()', 'new Outer().new Inner()', 'Outer.Inner.create()'], 1, 'An inner instance needs an enclosing instance.'],
    ['Inside an anonymous class, what does `this` refer to?', ['The enclosing object', 'The anonymous class instance', 'The interface'], 1, 'Anonymous classes introduce their own this; lambdas do not.'],
    ['Why is a stored inner-class listener a memory-leak risk?', ['Inner classes are never collected', 'It holds a hidden reference to its outer object', 'It copies the outer object'], 1, 'this$0 keeps the outer instance reachable.'],
  ],
  cheat: ['Static nested: no outer instance; `new Outer.Nested()`.', 'Inner: hidden `this$0`; `outer.new Inner()`; `Outer.this.x` for shadowed outer members.', 'Local class: inside a block; captures effectively final locals (copies).', 'Anonymous: `new T() { … }`, one instance, can extend a class, own `this`.', 'Lambda: enclosing `this`, no class file, captures outer only if used.', 'Java 16: inner classes may declare statics; local records/enums/interfaces.', 'Stored inner/anonymous instances pin the outer object (leaks, serialization).', 'Effective Java 24: make member classes static unless they need the outer instance.'],
}),
'object-class': lesson({
  min: 24,
  learn: ['List the methods every object inherits from `java.lang.Object` and their access', 'Explain the default `toString`, `equals` and `hashCode` and when to override them', 'Use `getClass()` correctly and contrast it with `instanceof` and `.class`', 'Explain `clone()`: `Cloneable`, shallow copies, and why copy constructors are preferred', 'Know why `wait`/`notify` live in `Object` and what `IllegalMonitorStateException` means', 'Explain why `finalize` is deprecated for removal and replace it with try-with-resources or `Cleaner`'],
  met: ['Methods inherited', 'Overridden', 'Deprecated'],
  boxes: [['obj', 'java.lang.Object', 'layers', 'root of every class'], ['ident', 'Identity', 'key', 'equals / hashCode'], ['copy', 'Copy', 'cut', 'clone()'], ['mon', 'Monitor', 'lock', 'wait / notify']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'OBJECT’S METHODS', c: ['toString · equals · hashCode · getClass', 'clone (protected) · finalize (protected, deprecated)', 'wait ×3 · notify · notifyAll (final)'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'What does every Java object get for free?',
      p: ['Every class without an `extends` clause extends `java.lang.Object`, so every object, including arrays, inherits Object’s methods. They are small, but they underpin the whole platform: collections call `equals` and `hashCode`, logging and string concatenation call `toString`, every `synchronized` block uses the monitor that `wait` and `notify` work on, and frameworks call `getClass()` constantly.',
        '“Which methods does `Object` have?” is a standard interview opener, usually followed by “which do you override, and how?”. This lesson goes through all eleven method declarations: what the defaults do, which ones you override (and the contract you then promise), which ones you should avoid (`clone`, `finalize`), and the `java.util.Objects` helpers that make overriding easier. The next lesson is the deep dive on the `equals`/`hashCode` contract.'],
      c: ['key', 'Every class is a subclass of Object; arrays too.'], on: ['obj'], note: 'class Plain { }   ≡   class Plain extends Object { }', m: ['11', '0', '1'] },
    { tag: 'THEORY', n: 'The methods', h: 'Theory: the eleven methods of `Object`',
      p: ['`public` and overridable: `toString()`, `equals(Object)`, `hashCode()`. `public final` (cannot override): `getClass()`, `notify()`, `notifyAll()` and three `wait` overloads (`wait()`, `wait(long)`, `wait(long, int)`). `protected`: `clone()` and `finalize()`, the latter deprecated since Java 9 and **deprecated for removal** since Java 18.',
        'Object also has a public no-arg constructor, which every constructor chain ends at. Interfaces do not extend `Object`, but an interface type implicitly has `Object`’s public methods as members, so you can call `toString()` on a `Runnable`. An interface may not declare a `default` method for `equals`, `hashCode` or `toString`: class methods always win, so it would never run.'],
      table: [['Method', 'Access', 'Override?', 'Default behaviour'], ['`toString()`', 'public', 'usually', 'ClassName@hexHash'], ['`equals(Object)`', 'public', 'for value types', 'identity (`==`)'], ['`hashCode()`', 'public', 'with equals', 'identity hash'], ['`getClass()`', 'public final', 'no', 'runtime class'], ['`clone()`', 'protected', 'rarely', 'shallow copy if `Cloneable`'], ['`wait/notify/notifyAll`', 'public final', 'no', 'monitor operations'], ['`finalize()`', 'protected', 'never', 'deprecated for removal']],
      c: ['tip', 'Override toString, equals and hashCode; never getClass, wait or notify (they are final).'], on: ['obj', 'ident', 'copy', 'mon'], note: 'public: toString equals hashCode · final: getClass wait×3 notify notifyAll · protected: clone finalize', m: ['11', '0', '1'] },
    { tag: 'CONCEPT', n: 'toString', h: '`toString()`: the default and why to override it',
      p: ['The default is `getClass().getName() + "@" + Integer.toHexString(hashCode())`, e.g. `Plain@1b6d3586`, which tells you almost nothing. It is called implicitly by string concatenation (`"p=" + p`), `String.valueOf`, `println`, `StringBuilder.append`, logging frameworks, assertion messages and debuggers, so a good `toString` pays off everywhere.',
        'Effective Java item 12: always override it in classes people will print. Include the important state, keep it concise, and do not leak secrets (passwords, tokens). Do not make program logic parse it, unless you document the format as part of the API. Records, enums (`name()`), collections and `StringBuilder` already override it. `Objects.toString(o, "n/a")` gives a default for `null`.'],
      c: ['tip', 'Override toString for anything you will log or debug; never include secrets.'], on: ['obj'], note: 'Plain@1b6d3586   vs   Sheep(Dolly, [wool])', m: ['11', '1', '1'] },
    { tag: 'CONCEPT', n: 'equals', h: '`equals(Object)`: identity by default, value when overridden',
      p: ['Object’s `equals` is `return this == obj;`: two references are equal only if they point to the **same object**. That is right for entities with identity (a `Thread`, a socket), wrong for values: two `Money(5, EUR)` objects should be equal. `String`, the wrappers, `LocalDate`, `BigDecimal`, collections and records override it to compare contents.',
        'Note the parameter type: `equals(Object o)`. Writing `equals(Money o)` **overloads** instead of overriding, so `HashSet` and `List.contains` (which call `equals(Object)`) never see it, a classic bug that `@Override` catches at compile time. The full contract (reflexive, symmetric, transitive, consistent, `x.equals(null)` is false) and its traps are the subject of the next lesson.'],
      c: ['warn', 'equals(Money other) is an overload, not an override; collections ignore it. Always use @Override.'], on: ['ident'], note: 'new Plain().equals(new Plain()) → false (identity)   ·   "a".equals(new String("a")) → true', m: ['11', '2', '1'] },
    { tag: 'CONCEPT', n: 'hashCode', h: '`hashCode()`: the identity hash is not an address',
      p: ['The default `hashCode()` returns an **identity hash code**: an int that stays the same for the object’s lifetime. HotSpot generates it lazily (a thread-local random generator by default), on the first call, and stores it in the object’s header (mark word). It is **not** the memory address: objects move during GC, but their identity hash must not change. `System.identityHashCode(o)` returns it even if the class overrides `hashCode()`.',
        'Hash-based collections (`HashMap`, `HashSet`) use `hashCode` to pick a bucket, then `equals` to confirm. So the rule is iron-clad: **if you override `equals`, you must override `hashCode`**, or equal objects land in different buckets and `set.contains(copy)` returns false. Different objects may share a hash code (collisions are legal); equal objects must not differ.'],
      c: ['key', 'Equal objects must have equal hash codes. The identity hash is random-ish and lives in the header, not an address.'], on: ['ident'], o: { mem: { c: ['Plain#1 header: mark word [identity hash 0x1b6d3586 | age | lock]', 'System.identityHashCode(p) == p.hashCode() (not overridden)'], hl: [0] } }, note: 'Objects.hash(1, 2) == 994 == Arrays.hashCode(new Object[]{1, 2})', m: ['11', '2', '1'] },
    { tag: 'CONCEPT', n: 'getClass', h: '`getClass()` vs `.class` vs `instanceof`',
      p: ['`o.getClass()` returns the **runtime** class of the object as a `Class` object: for `Object o = "text"` it is `String.class`, whatever the variable’s type. It is `final`, so nobody can lie about it. The compiler types it as `Class<? extends |T|>`, where `|T|` is the erasure of the static type. `String.class` is a **class literal**, known at compile time; it does not trigger class initialisation.',
        '`o instanceof CharSequence` asks a different question: is the object’s class this type **or a subtype**? `o.getClass() == String.class` asks for the exact class. That difference decides how `equals` behaves with subclasses (next lesson). Anonymous classes and lambdas have their own runtime classes, so `getClass()` on them is never the interface.'],
      table: [['Expression', 'Question', 'Known at'], ['`o.getClass()`', 'exact runtime class of o', 'run time'], ['`String.class`', 'the Class object for String', 'compile time'], ['`o instanceof T`', 'is o a T or a subtype of T?', 'run time'], ['`o.getClass() == T.class`', 'is o exactly a T?', 'run time']],
      c: ['key', 'getClass() == X.class means exactly X; instanceof X means X or any subtype.'], on: ['obj'], note: 'Object o = "text";  o.getClass() == String.class → true;  o instanceof CharSequence → true', m: ['11', '2', '1'] },
    { tag: 'PROBLEM', n: 'clone', h: '`clone()`: a protected, shallow, awkward copy',
      p: ['`Object.clone()` is `protected` and makes a **field-by-field copy** of the object, without calling any constructor, but only if the class implements the **marker interface** `Cloneable`; otherwise it throws `CloneNotSupportedException`. To make cloning usable, a class implements `Cloneable`, overrides `clone()` as `public`, calls `super.clone()` and casts (covariant return type lets it return `Sheep` directly).',
        'The copy is **shallow**: primitive fields are copied, reference fields are copied as references. A cloned `Sheep` shares the same `tags` list with the original, so adding a tag to the copy shows up in the original. A deep copy requires cloning each mutable field by hand, which conflicts with `final` fields (they cannot be reassigned after `super.clone()`). Arrays are the exception that works well: `arr.clone()` is public and returns the right type, but is also shallow for nested arrays.'],
      c: ['warn', 'clone() is shallow: reference fields are shared between the original and the copy.'], bad: ['copy'], on: ['obj'], o: { mem: { c: ['dolly → Sheep#1 { name="Dolly", tags → List#1 }', 'copy → Sheep#2 { name="Polly", tags → List#1 } (shared!)'], hl: [1] } }, note: 'Sheep copy = dolly.clone(); copy.tags.add("cloned");   →   dolly.tags has it too', m: ['11', '3', '1'] },
    { tag: 'TRADE-OFF', n: 'Copy instead', h: 'Copy constructors and factories beat `clone()`',
      p: ['Effective Java item 13 calls `Cloneable` a broken design: a marker interface that changes the behaviour of a protected method in another class, creation without constructors (so invariants are not checked), conflicts with final fields, and a checked exception that callers must handle even when it cannot happen. Most modern code avoids it.',
        'Prefer a **copy constructor** `Sheep(Sheep other)` or a **copy factory** `Sheep.copyOf(other)`: they run normal constructor logic, can deep-copy exactly the fields that need it, work with final fields, and can take an interface type (`new ArrayList<>(anyCollection)`). For immutable types no copy is needed at all: share them. Arrays and a few JDK types (`ArrayList.clone()`, `HashMap.clone()`) are the reasonable remaining uses of `clone`.'],
      table: [['', '`clone()`', 'Copy constructor / factory'], ['Runs constructor logic', 'no', 'yes'], ['Works with final fields', 'badly', 'yes'], ['Checked exception', 'CloneNotSupportedException', 'none'], ['Deep vs shallow', 'shallow unless hand-fixed', 'you decide per field'], ['Accepts other types', 'no', '`new ArrayList<>(set)`']],
      c: ['tip', 'new ArrayList<>(list), Map.copyOf(map), new Sheep(other): copy with constructors, not clone().'], on: ['copy'], note: 'Sheep(Sheep o) { name = o.name; tags = new ArrayList<>(o.tags); }', m: ['11', '3', '1'] },
    { tag: 'THEORY', n: 'wait / notify', h: 'Theory: why `wait` and `notify` are in Object',
      p: ['Every Java object has a **monitor**: a lock plus a wait set. `synchronized (o) { … }` acquires `o`’s lock. Inside it, `o.wait()` releases the lock and suspends the thread until another thread calls `o.notify()` (wakes one waiter) or `o.notifyAll()` (wakes all). They live in `Object` because **any** object can be a lock, not because they belong to threads; `Thread.sleep` is the static method that keeps the lock.',
        'Calling `wait` or `notify` without holding that object’s lock throws `IllegalMonitorStateException`. `wait` can also wake **spuriously**, so it must always be called in a loop that re-checks the condition: `while (queue.isEmpty()) lock.wait();`. These methods are `final` and low-level; modern code uses `java.util.concurrent` (`BlockingQueue`, `Condition`, `CountDownLatch`). Module 21 covers them with threads.'],
      c: ['warn', 'wait/notify need the object’s lock (synchronized) or throw IllegalMonitorStateException; always wait in a loop.'], on: ['mon'], note: 'synchronized (lock) { while (!ready) lock.wait(); }   ·   synchronized (lock) { ready = true; lock.notifyAll(); }', m: ['11', '3', '1'] },
    { tag: 'PROBLEM', n: 'finalize', h: '`finalize()`: deprecated for removal, and why',
      p: ['`finalize()` was meant to run before the GC reclaims an object, to release native resources. In practice it is unpredictable (it may run late or never, there is no guarantee at exit), slow (finalizable objects need at least two GC cycles and a dedicated finalizer thread), dangerous (an exception in it is ignored; it can **resurrect** the object by storing `this` somewhere) and a security risk (finalizer attacks on partially constructed objects).',
        'Java 9 deprecated it; Java 18 (JEP 421) deprecated it **for removal** and added `--finalization=disabled` to test running without it. Replacements: **try-with-resources** and `AutoCloseable` for deterministic cleanup, and `java.lang.ref.Cleaner` (Java 9) as a safety net that runs a cleanup action when an object becomes phantom reachable. The cleanup action must not reference the object itself, or it will never become unreachable.'],
      c: ['warn', 'Never rely on finalize: use try-with-resources, and Cleaner only as a safety net.'], bad: ['obj'], v: 'Java 18: finalize deprecated for removal (JEP 421)', note: 'try (TempFile f = new TempFile("a.tmp")) { … }   // close() runs deterministically', m: ['11', '3', '1'] },
    { tag: 'CONCEPT', n: 'Objects helpers', h: '`java.util.Objects`: null-safe helpers for Object’s methods',
      p: ['`Objects` (Java 7) wraps Object’s methods with null handling. `Objects.equals(a, b)` is true when both are null or `a.equals(b)`; `Objects.hash(f1, f2, f3)` combines field hashes (31-based, like `Arrays.hashCode`); `Objects.hashCode(o)` returns 0 for null; `Objects.toString(o, "n/a")` substitutes a default.',
        'Validation helpers: `Objects.requireNonNull(x, "x")` throws a `NullPointerException` with a message at the boundary, so the error points at the caller rather than a later line; `requireNonNullElse(x, default)` (Java 9); `checkIndex(i, n)` (Java 9). Hand-written `equals`/`hashCode` usually become two short lines with these. Note `Objects.hash` allocates a varargs array on every call; hot paths may combine hashes by hand.'],
      c: ['tip', 'Objects.equals for nullable fields, Objects.hash for hashCode, requireNonNull in constructors.'], on: ['ident'], note: 'Objects.equals(null, null) → true   Objects.toString(null, "n/a") → "n/a"   Objects.hash(1, 2) → 994', m: ['11', '3', '1'] },
    { tag: 'CASE', n: 'Records', h: 'Case: records generate Object’s methods for you',
      p: ['`record Money(long cents, String currency) {}` gets `equals` (component-wise, using `==` for primitives and `Objects.equals` for references), `hashCode` (combining components) and `toString` (`Money[cents=500, currency=EUR]`) generated by the compiler via `ObjectMethods` bootstrap and `invokedynamic`. For value-like classes this removes the most error-prone boilerplate in Java.',
        'Records are not a fit for everything: JPA entities need identity-based equality and mutability; classes that should hide their representation or allow subclassing need ordinary classes. IDEs (and Lombok’s `@EqualsAndHashCode`, `@ToString`) can generate these methods for ordinary classes, but generated code must be **regenerated** when fields change, which is a common source of stale `equals` methods.'],
      c: ['key', 'For value types, a record gives correct equals, hashCode and toString with zero code.'], on: ['ident', 'obj'], v: 'Java 16: records', note: 'record Money(long cents, String currency) { }   →   Money[cents=500, currency=EUR]', m: ['11', '3', '1'] },
    { tag: 'INTERVIEW', n: 'Questions', h: 'Interview: the Object questions you will be asked',
      p: ['“Name Object’s methods” (toString, equals, hashCode, getClass, clone, finalize, wait ×3, notify, notifyAll). “Why are `wait`/`notify` in Object and not in Thread?” (any object can be a monitor; the methods act on the lock, not the thread). “What is the default `hashCode`?” (identity hash, stored in the header, not an address). “Why is `Cloneable` empty?” (a marker that switches `Object.clone` from throwing to copying).',
        '“What happens if you override `equals` but not `hashCode`?” (hash collections break: equal objects in different buckets). “Is `finalize` guaranteed to run?” (no; deprecated for removal). “Difference between `getClass()` and `instanceof`?” (exact class vs subtype check). Answer each with mechanism plus consequence, and you cover a large share of core-Java screening questions.'],
      c: ['tip', 'For every Object method, know: default behaviour, when to override, and the trap.'], on: ['obj', 'ident', 'copy', 'mon'], note: 'equals without hashCode → set.contains(copy) == false', m: ['11', '3', '1'] },
    { tag: 'RECAP', n: 'Rules', h: 'Recap: Object’s methods',
      p: ['`toString`: default `Name@hexHash`; override for anything you log, no secrets. `equals`: identity by default; override with `equals(Object)` and `@Override` for value types. `hashCode`: identity hash in the header; must be overridden together with `equals`. `getClass`: final, exact runtime class; `instanceof` includes subtypes.',
        '`clone`: protected, requires `Cloneable`, shallow; prefer copy constructors and factories (arrays excepted). `wait`/`notify`/`notifyAll`: final, need the monitor, wait in a loop; prefer `java.util.concurrent`. `finalize`: deprecated for removal (Java 18); use try-with-resources and `Cleaner`. `Objects` provides the null-safe helpers; records generate the three value methods.'],
      table: [['Method', 'Rule'], ['toString', 'override; no secrets'], ['equals', '`equals(Object)` + `@Override`'], ['hashCode', 'always with equals'], ['getClass', 'exact class; final'], ['clone', 'avoid; copy constructors'], ['wait/notify', 'hold the lock; loop'], ['finalize', 'never; try-with-resources / Cleaner']],
      c: ['key', 'Override toString, equals and hashCode together; avoid clone and finalize.'], on: ['obj', 'ident', 'copy', 'mon'], note: 'record = equals + hashCode + toString for free', m: ['11', '3', '1'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', noviz: true, src: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Objects;

class Plain { int x = 1; }

class Sheep implements Cloneable {
    String name;
    List<String> tags = new ArrayList<>();
    Sheep(String name) { this.name = name; }

    @Override public Sheep clone() {                 // widened to public, covariant return
        try {
            return (Sheep) super.clone();            // field-by-field (shallow) copy
        } catch (CloneNotSupportedException e) {
            throw new AssertionError(e);             // cannot happen: we implement Cloneable
        }
    }

    @Override public String toString() { return "Sheep(" + name + ", " + tags + ")"; }
}

class Goat {                                         // not Cloneable
    @Override protected Object clone() throws CloneNotSupportedException { return super.clone(); }
}

public class Main {
    public static void main(String[] args) throws Exception {
        Plain p = new Plain();
        String expected = p.getClass().getName() + "@" + Integer.toHexString(p.hashCode());
        System.out.println("default toString matches: " + p.toString().equals(expected));
        System.out.println("default equals is identity: " + p.equals(new Plain()) + " " + p.equals(p));
        System.out.println("identityHashCode == hashCode: " + (System.identityHashCode(p) == p.hashCode()));

        Sheep dolly = new Sheep("Dolly");
        dolly.tags.add("wool");
        Sheep copy = dolly.clone();
        copy.name = "Polly";
        copy.tags.add("cloned");                     // the list is shared!
        System.out.println(dolly + " / " + copy);
        System.out.println("same tags list: " + (dolly.tags == copy.tags));

        try {
            new Goat().clone();
        } catch (CloneNotSupportedException e) {
            System.out.println("Goat: CloneNotSupportedException");
        }

        int[][] grid = {{1, 2}, {3, 4}};
        int[][] g2 = grid.clone();                   // copies the outer array only
        g2[0][0] = 99;                               // row 0 is shared
        g2[1] = new int[] {7, 7};                    // replacing a row affects only g2
        System.out.println(Arrays.deepToString(grid) + " " + Arrays.deepToString(g2));

        Object o = "text";
        System.out.println(o.getClass().getSimpleName() + " " + (o.getClass() == String.class)
                + " " + (o instanceof CharSequence));

        try {
            o.wait();                                // we do not hold o's monitor
        } catch (IllegalMonitorStateException e) {
            System.out.println("wait without lock: IllegalMonitorStateException");
        }

        System.out.println(Objects.equals(null, null) + " " + Objects.toString(null, "n/a") + " " + Objects.hash(1, 2));
    }
}`, out: `default toString matches: true
default equals is identity: false true
identityHashCode == hashCode: true
Sheep(Dolly, [wool, cloned]) / Sheep(Polly, [wool, cloned])
same tags list: true
Goat: CloneNotSupportedException
[[99, 2], [3, 4]] [[99, 2], [7, 7]]
String true true
wait without lock: IllegalMonitorStateException
true n/a 994` },
  codes: [
    { title: 'JAVA', name: 'Main.java', noviz: true, note: 'The modern replacement for finalize: AutoCloseable for deterministic cleanup, Cleaner as a safety net if close() is forgotten.', src: `import java.lang.ref.Cleaner;

class TempFile implements AutoCloseable {
    private static final Cleaner CLEANER = Cleaner.create();

    private static final class State implements Runnable {   // must NOT reference the TempFile
        private final String name;
        State(String name) { this.name = name; }
        public void run() { System.out.println("released " + name); }
    }

    private final String name;
    private final Cleaner.Cleanable cleanable;

    TempFile(String name) {
        this.name = name;
        this.cleanable = CLEANER.register(this, new State(name));
    }

    void write(String s) { System.out.println(name + " <- " + s); }

    @Override public void close() { cleanable.clean(); }    // runs State.run at most once
}

public class Main {
    public static void main(String[] args) {
        try (TempFile f = new TempFile("a.tmp")) {
            f.write("hello");
        }
        System.out.println("after try");
    }
}`, out: `a.tmp <- hello
released a.tmp
after try` },
  ],
  quiz: [
    ['What does the default `equals` compare?', ['Field values', 'Identity (same object)', 'Hash codes'], 1, 'Object.equals is this == obj.'],
    ['What does `clone()` copy for a `List` field?', ['A new list with the same elements', 'The reference: both objects share the list', 'Nothing, the field becomes null'], 1, 'Object.clone is a shallow field-by-field copy.'],
    ['Calling `o.wait()` outside `synchronized (o)` throws:', ['InterruptedException', 'IllegalMonitorStateException', 'Nothing'], 1, 'wait and notify require the caller to hold the object’s monitor.'],
  ],
  cheat: ['Object: toString, equals, hashCode, getClass, clone, finalize, wait×3, notify, notifyAll.', 'Final: getClass, wait, notify, notifyAll. Protected: clone, finalize.', 'Default toString = `getClass().getName() + "@" + Integer.toHexString(hashCode())`.', 'Default equals = identity; override `equals(Object)` with @Override, plus hashCode.', 'Identity hash: lazily generated, stored in the header, not an address.', 'clone: needs Cloneable, shallow, no constructor; prefer copy constructors.', 'wait/notify: hold the monitor, wait in a loop; prefer java.util.concurrent.', 'finalize: deprecated for removal (Java 18); try-with-resources + Cleaner.'],
}),
'equals-hashcode-contract': lesson({
  min: 27,
  learn: ['State the five properties of the `equals` contract and the three rules of `hashCode`', 'Write a correct `equals` and `hashCode` by recipe, including doubles, arrays and nullable fields', 'Recognise the symmetry and transitivity traps (case-insensitive strings, coloured points)', 'Choose between `getClass()` and `instanceof` in `equals`, and explain the trade-off', 'Explain why mutable fields in hash keys lose entries and why `equals` should agree with `compareTo`', 'Apply the rules to records, JPA entities and generated code'],
  met: ['Contract rules', 'Buckets checked', 'Broken properties'],
  boxes: [['eq', 'equals', 'scale', '5 properties'], ['hash', 'hashCode', 'key', 'equal → same hash'], ['map', 'HashMap / HashSet', 'grid', 'bucket then equals'], ['sub', 'Subclasses', 'layers', 'symmetry traps']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'HASHSET LOOKUP', c: ['hash(Point(1,2)) = 33 → bucket 1', 'bucket 1: [Point(1,2)] → equals? yes → found'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why does `set.contains(new Point(1, 2))` return false?',
      p: ['You add `new Point(1, 2)` to a `HashSet`, then ask whether it contains `new Point(1, 2)`, and it says no, even though `equals` returns true for the two points. Or a `HashMap` keyed by `Order` objects suddenly loses an entry after an order is updated. Or a set of `BigDecimal` amounts holds both `1.0` and `1.00`. All three come from the **contracts** that `equals` and `hashCode` must obey together.',
        'The contracts are written in the Javadoc of `Object`, and every collection in the JDK relies on them. This lesson states them precisely, gives a recipe that satisfies them, and works through the famous ways to break them: asymmetric equality, inheritance that destroys transitivity, mutable keys, and inconsistency with `compareTo`. These are among the most frequently asked core-Java interview topics.'],
      c: ['key', 'HashSet uses hashCode to find the bucket and equals to confirm: both must agree.'], on: ['eq', 'hash', 'map'], note: 'set.add(new Point(1, 2));  set.contains(new Point(1, 2))  →  false?!', f: [['hash', 'map', 'good', 'bucket'], ['eq', 'map', 'good', 'confirm']], m: ['0', '1', '1'] },
    { tag: 'THEORY', n: 'equals contract', h: 'Theory: the five properties of `equals`',
      p: ['For non-null references `x`, `y`, `z`, `equals` must be: **reflexive** (`x.equals(x)`), **symmetric** (`x.equals(y)` exactly when `y.equals(x)`), **transitive** (if `x.equals(y)` and `y.equals(z)` then `x.equals(z)`), **consistent** (repeated calls give the same answer while the compared state does not change), and **`x.equals(null)` is false** (never a `NullPointerException`).',
        'These are the axioms of an equivalence relation plus two practical rules. Collections assume them silently: `List.contains` calls `o.equals(element)`, `HashMap` calls `key.equals(existingKey)`, and which object is on the left is an implementation detail. Break symmetry and `list.contains(a)` can differ from what `a.equals(…)` says; break transitivity and a set can hold “duplicates” depending on insertion order.'],
      table: [['Property', 'Rule', 'Typical way to break it'], ['Reflexive', '`x.equals(x)`', 'rarely broken'], ['Symmetric', '`x.equals(y) == y.equals(x)`', 'equal to a different type (String)'], ['Transitive', 'x=y, y=z ⇒ x=z', 'subclass adds a field'], ['Consistent', 'same answer if unchanged', 'depends on time, network, randomness'], ['Non-null', '`x.equals(null) == false`', 'casting before checking']],
      c: ['key', 'equals must be an equivalence relation, consistent, and false for null.'], on: ['eq'], note: 'reflexive · symmetric · transitive · consistent · x.equals(null) == false', m: ['5', '0', '0'] },
    { tag: 'THEORY', n: 'hashCode contract', h: 'Theory: the three rules of `hashCode`',
      p: ['`hashCode` must be **consistent**: the same value on every call while the fields used by `equals` do not change (it may differ between runs of the program). **Equal objects must have equal hash codes**: if `x.equals(y)`, then `x.hashCode() == y.hashCode()`. **Unequal objects may share a hash code**: collisions are legal, but they cost performance.',
        'A `HashMap` lookup computes `key.hashCode()`, spreads it (`h ^ (h >>> 16)`), indexes a bucket, and then compares stored hashes and calls `equals` only within that bucket. That is why rule two is non-negotiable: if equal objects hashed differently, the lookup would search the wrong bucket. `return 42;` is a **legal** hash code (all objects collide) but turns every lookup into a scan of one bucket (a linked list or, since Java 8, a red-black tree when keys are `Comparable`).'],
      c: ['key', 'equals ⇒ same hashCode. Same hashCode does not imply equals.'], on: ['hash', 'map'], f: [['hash', 'map', 'good', 'pick bucket'], ['eq', 'map', 'good', 'confirm in bucket']], note: 'x.equals(y) ⇒ x.hashCode() == y.hashCode()   (the converse is not required)', m: ['3', '1', '0'] },
    { tag: 'CONCEPT', n: 'equals recipe', h: 'Recipe: a correct `equals` in four lines',
      p: ['1. `if (this == o) return true;` (cheap shortcut, also gives reflexivity). 2. Type check: `if (!(o instanceof Point p)) return false;` With a pattern (Java 16), the check, the cast and the `null` case (instanceof is false for null) happen in one step. 3. Compare every **significant** field, cheapest and most likely to differ first. 4. Return the conjunction.',
        'Compare fields by type: `==` for `int`, `long`, `char`, `boolean`; `Double.compare(a, b) == 0` (or `Double.compare` semantics) for `double` and `float`, because of `NaN` and `-0.0`; `Objects.equals(a, b)` for references that may be null; `Arrays.equals` for array fields. Leave out derived or cached fields (a lazily computed hash, a display string). Always annotate with `@Override` so an accidental overload fails to compile.'],
      c: ['tip', 'this == o → instanceof pattern → compare significant fields → @Override.'], on: ['eq'], note: 'if (this == o) return true; if (!(o instanceof Point p)) return false; return x == p.x && y == p.y;', m: ['5', '0', '0'] },
    { tag: 'CONCEPT', n: 'hashCode recipe', h: 'Recipe: a `hashCode` that uses exactly the equals fields',
      p: ['Combine the **same fields** that `equals` compares: `int result = Integer.hashCode(x); result = 31 * result + Integer.hashCode(y); return result;` or simply `Objects.hash(x, y)`. Use `Double.hashCode`, `Long.hashCode`, `Objects.hashCode(ref)` (0 for null) and `Arrays.hashCode(arr)` per field. Using a field in `hashCode` that `equals` ignores breaks rule two; ignoring a field that `equals` uses is legal but increases collisions.',
        'Why 31? It is an odd prime, so multiplication loses no information to overflow the way an even multiplier would, and `31 * i == (i << 5) - i`, which JITs can compute with a shift and a subtraction. `String.hashCode` uses the same scheme. `Objects.hash` is the convenient choice but allocates a varargs array; for a hot key class, write the multiply-add by hand or cache the hash in an immutable class.'],
      c: ['key', 'hashCode must use only fields that equals uses; 31 × result + field is the standard combine.'], on: ['hash'], note: 'Point(1, 2): 31 × 1 + 2 = 33   ·   Objects.hash(1, 2) = 31 × (31 × 1 + 1) + 2 = 994', m: ['3', '1', '0'] },
    { tag: 'PROBLEM', n: 'Symmetry', h: 'Trap: being “equal” to another type breaks symmetry',
      p: ['A `CaseInsensitiveString` (Effective Java’s example) wants to be helpful: its `equals` returns true for a `String` with the same letters ignoring case. So `cis.equals("java")` is true, but `"java".equals(cis)` is false, because `String.equals` knows nothing about `CaseInsensitiveString`. Symmetry is broken, and collections behave unpredictably: `list.contains(cis)` depends on which side the implementation puts the argument.',
        'The fix is to compare only with your own type: `o instanceof CaseInsensitiveString c && c.s.equalsIgnoreCase(s)`. Interoperability with `String` belongs in a separate method (`matches(String)`) or a `Comparator` (`String.CASE_INSENSITIVE_ORDER` in a `TreeSet`). The general rule: an `equals` may only return true for objects that would also return true when asked the other way round, which in practice means objects of your own class.'],
      c: ['warn', 'Never make equals return true for an unrelated type: the other type’s equals will say false.'], bad: ['eq'], o: { mem: { c: ['cis.equals("java") → true', '"java".equals(cis) → false  ✘ symmetry'], hl: [1] } }, note: 'cis.equals("java") == true   but   "java".equals(cis) == false', m: ['5', '0', '1'] },
    { tag: 'PROBLEM', n: 'Transitivity', h: 'Trap: a subclass adds a field and breaks transitivity',
      p: ['`ColorPoint extends Point` adds `color`. If `ColorPoint.equals` compares colour only with other `ColorPoint`s and ignores it for plain `Point`s (to keep symmetry), then red(1,2) equals plain(1,2), plain(1,2) equals blue(1,2), but red does not equal blue. **Transitivity is broken.** If instead it always demands a `ColorPoint`, then `plain.equals(red)` is true (Point’s instanceof check) but `red.equals(plain)` is false: **symmetry** is broken.',
        'Effective Java states the conclusion: there is no way to extend an instantiable class and add a value component while preserving the `equals` contract (unless you give up the substitutability of subclasses). The clean solutions are **composition** (a `ColorPoint` that *has* a `Point` and a colour, with an `asPoint()` view), making value classes `final` (or records), or making the base class abstract so there are no plain instances to compare with.'],
      c: ['warn', 'You cannot add a value field in a subclass of an instantiable value class and keep equals correct: use composition.'], bad: ['sub', 'eq'], o: { mem: { c: ['red.equals(plain) true · plain.equals(blue) true', 'red.equals(blue) false  ✘ transitivity'], hl: [1] } }, f: [['sub', 'eq', 'bad', 'breaks transitivity']], note: 'red = (1,2,red)  plain = (1,2)  blue = (1,2,blue):  red=plain, plain=blue, red≠blue', m: ['5', '0', '1'] },
    { tag: 'TRADE-OFF', n: 'getClass vs instanceof', h: '`getClass()` or `instanceof` in equals?',
      p: ['`if (o == null || getClass() != o.getClass()) return false;` makes objects equal only if they have exactly the same class. It keeps symmetry and transitivity even when subclasses add fields, which is why IDE generators offer it. The cost: a subclass that adds **no** state, or a proxy subclass (Hibernate, Mockito, CGLIB), is never equal to an instance of the base class, which violates the Liskov substitution principle and surprises people.',
        '`instanceof` lets subclass instances be equal to base instances. It is correct when the class is `final` (no subclasses at all), when subclasses never add equality-relevant state (make `equals` `final` to enforce it), or for interfaces with a defined equality, like `List`, `Set` and `Map`, whose implementations compare equal across classes (`ArrayList.equals(LinkedList)` can be true). Records and final classes make the question disappear.'],
      table: [['Approach', 'Subclass with new field', 'Subclass without new field / proxy', 'Best for'], ['`getClass()`', 'contract kept', 'never equal to base (LSP break)', 'non-final classes, generated code'], ['`instanceof`', 'contract broken', 'equal (substitutable)', 'final classes, records, interface types'], ['final class / record', 'impossible', 'impossible', 'value types (preferred)']],
      c: ['key', 'Make value classes final (or records) and the getClass-vs-instanceof debate disappears.'], on: ['eq', 'sub'], note: 'getClass() != o.getClass()  vs  !(o instanceof Point p)', m: ['5', '0', '0'] },
    { tag: 'PROBLEM', n: 'Mutable keys', h: 'Trap: mutating a key after putting it in a hash collection',
      p: ['A `HashSet` stores each element in the bucket chosen by its hash code **at insertion time**, and caches that hash in the entry. If you then change a field that `hashCode` uses (`k.id = 2`), the element sits in the old bucket while lookups compute the new hash and search a different one. `set.contains(k)` returns false for the very object in the set, `remove(k)` fails, and adding it again creates a duplicate.',
        'The rule: never mutate fields used by `equals`/`hashCode` while the object is a key in a hash-based collection (or an element of a `TreeSet`, where the same applies to `compareTo`). The robust solution is to make key classes **immutable**: `String`, `Integer`, records with immutable components. If an object must be mutable, key the map by an immutable identifier (`Map<Long, Order>` by id) rather than by the object itself.'],
      c: ['warn', 'Changing a hashCode field of an object inside a HashSet makes it unfindable: use immutable keys.'], bad: ['map'], on: ['hash'], o: { mem: { c: ['added with id=1 → bucket 1 (hash 1 cached)', 'k.id = 2 → contains(k) looks in bucket 2 → false'], hl: [1] } }, note: 'keys.add(k); k.id = 2;  keys.contains(k) → false, keys.size() → 1', m: ['3', '2', '1'] },
    { tag: 'CONCEPT', n: 'compareTo', h: 'Keep `equals` consistent with `compareTo`',
      p: ['`TreeSet`, `TreeMap` and sorted streams ignore `equals` and use `compareTo` (or a `Comparator`): two elements are duplicates when `compareTo` returns 0. If `compareTo` and `equals` disagree, a `HashSet` and a `TreeSet` built from the same elements behave differently. The JDK’s best-known example is `BigDecimal`: `new BigDecimal("1.0").equals(new BigDecimal("1.00"))` is **false** (scale differs), while `compareTo` returns 0.',
        'So a `HashSet` of the two holds 2 elements, a `TreeSet` holds 1. The `Comparable` Javadoc strongly recommends “consistent with equals”. When you write both, use the same fields. When you use `BigDecimal` as a key, normalise it first (`stripTrailingZeros()`) or compare with `compareTo`. Module 12 covers `Comparable` and `Comparator` in depth.'],
      c: ['warn', 'BigDecimal 1.0 vs 1.00: equals false, compareTo 0, so HashSet keeps 2 and TreeSet keeps 1.'], on: ['eq', 'map'], note: 'HashSet{1.0, 1.00}.size() == 2   ·   TreeSet{1.0, 1.00}.size() == 1', m: ['5', '1', '0'] },
    { tag: 'CONCEPT', n: 'Floating point', h: 'Doubles in equals: `NaN` and `-0.0`',
      p: ['Primitive `==` follows IEEE 754: `NaN == NaN` is false and `0.0 == -0.0` is true. An `equals` built on `==` for doubles is therefore **not reflexive** when a field is `NaN`: the object would not equal itself, and a set could hold it many times. `Double.equals` and `Double.compare` instead treat `NaN` as equal to itself and distinguish `0.0` from `-0.0`, which is what an equivalence relation needs.',
        'So compare `double` and `float` fields with `Double.compare(a, b) == 0` (records do the equivalent for you) and hash them with `Double.hashCode`. For money, avoid floating point entirely: use `long` cents or `BigDecimal` with a fixed scale. For approximate equality (`Math.abs(a - b) < 1e-9`), do not put it in `equals` at all: tolerance-based equality is not transitive.'],
      c: ['tip', 'Use Double.compare for double fields in equals; never tolerance-based equality (not transitive).'], on: ['eq'], note: 'NaN == NaN → false, Double.valueOf(NaN).equals(NaN) → true   ·   0.0 == -0.0 → true, Double.equals → false', m: ['5', '0', '0'] },
    { tag: 'CASE', n: 'JPA entities', h: 'Case: equality for JPA/Hibernate entities',
      p: ['Entities have identity (a database id) and are mutable, which clashes with both contracts. Using all fields breaks when any field changes while the entity is in a `Set`. Using the generated `id` alone fails before persisting: all new entities have `id == null` and would be equal, or their hash changes when the id is assigned on `persist`, losing them from a `HashSet`. Hibernate proxies are subclasses, which defeats a naive `getClass()` check.',
        'Common solutions: use a natural **business key** that never changes (ISBN, email) for both methods; or compare by id only when it is non-null (`id != null && id.equals(other.id)`), with `hashCode` returning a **constant per class** (`getClass().hashCode()` or a fixed number) so it never changes; and use `instanceof` or Hibernate’s proxy-aware class lookup. Records do not fit entities. Module 37 (JPA) returns to this.'],
      c: ['tip', 'Entities: business key, or id-based equals with a constant hashCode; never all mutable fields.'], on: ['eq', 'hash'], bad: ['sub'], note: 'equals: id != null && id.equals(o.id)   ·   hashCode: return getClass().hashCode();', m: ['5', '1', '1'] },
    { tag: 'INTERVIEW', n: 'Questions', h: 'Interview: the questions behind the contract',
      p: ['“What happens if `hashCode` always returns 42?” Correct but slow: every key lands in one bucket; lookups become O(n), or O(log n) once Java 8 treeifies a bucket with more than 8 `Comparable` keys. “What if two unequal objects have the same hash?” Fine: a collision, resolved by `equals`. “Can `equals` be true while hash codes differ?” Not legally; collections will misbehave.',
        '“Why does `String` cache its hash?” It is immutable, so the hash never changes (`hash` field, computed lazily). “Should `equals` use `getClass` or `instanceof`?” Explain the subclass trade-off and prefer final classes or records. “What breaks if a key is mutated?” The entry becomes unreachable. Answer with the bucket-then-equals mechanism every time and the reasoning follows.'],
      c: ['tip', 'Explain every answer through the lookup: hash → bucket → compare stored hash → equals.'], on: ['hash', 'map', 'eq'], note: 'hashCode() { return 42; }   // legal, O(n) per bucket (treeified to O(log n) for Comparable keys)', m: ['8', '1', '0'] },
    { tag: 'RECAP', n: 'Rules', h: 'Recap: the equals/hashCode contract',
      p: ['`equals`: reflexive, symmetric, transitive, consistent, false for null. `hashCode`: consistent, equal for equal objects, collisions allowed. Write equals as `this == o` → `instanceof` pattern → compare significant fields (Double.compare, Objects.equals, Arrays.equals); hash exactly those fields with 31-based combining or `Objects.hash`; always `@Override`.',
        'Do not be equal to other types (symmetry), do not add value fields in subclasses of instantiable value classes (transitivity): use composition, final classes or records. Never mutate key fields inside hash collections. Keep `equals` consistent with `compareTo` (watch `BigDecimal`). Entities need a business key or id-based equals with a constant hash. Records get all of this right by construction.'],
      table: [['Rule', 'Why'], ['equals ⇒ same hashCode', 'lookup searches the hash’s bucket'], ['compare only your own type', 'symmetry'], ['no value fields in subclasses', 'transitivity'], ['Double.compare for doubles', 'NaN reflexivity, -0.0'], ['immutable keys', 'hash cached at insertion'], ['equals ≈ compareTo', 'HashSet vs TreeSet agree'], ['prefer records / final', 'contract by construction']],
      c: ['key', 'Same fields in equals and hashCode, immutable keys, final value classes: the contract then holds.'], on: ['eq', 'hash', 'map', 'sub'], note: 'record Point(int x, int y) { }   // correct equals + hashCode, nothing to get wrong', m: ['8', '1', '0'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.math.BigDecimal;
import java.util.*;

class NoHash {                                       // equals without hashCode: broken in hash sets
    final int x;
    NoHash(int x) { this.x = x; }
    @Override public boolean equals(Object o) { return o instanceof NoHash n && n.x == x; }
}

final class Point {
    final int x, y;
    Point(int x, int y) { this.x = x; this.y = y; }

    @Override public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Point p)) return false;   // also false for null
        return x == p.x && y == p.y;
    }

    @Override public int hashCode() { return 31 * x + y; }   // same fields as equals
}

class CIString {                                     // BROKEN: tries to equal plain Strings
    final String s;
    CIString(String s) { this.s = s; }
    @Override public boolean equals(Object o) {
        if (o instanceof CIString c) return s.equalsIgnoreCase(c.s);
        if (o instanceof String str) return s.equalsIgnoreCase(str);
        return false;
    }
    @Override public int hashCode() { return s.toLowerCase().hashCode(); }
}

class Key {                                          // mutable key
    int id;
    Key(int id) { this.id = id; }
    @Override public boolean equals(Object o) { return o instanceof Key k && k.id == id; }
    @Override public int hashCode() { return Integer.hashCode(id); }
}

public class Main {
    public static void main(String[] args) {
        Set<NoHash> a = new HashSet<>(List.of(new NoHash(1)));
        Set<Point> b = new HashSet<>(List.of(new Point(1, 2)));
        System.out.println("equals only: " + a.contains(new NoHash(1))
                + ", equals+hashCode: " + b.contains(new Point(1, 2)));

        CIString cis = new CIString("Java");
        System.out.println("symmetry: " + cis.equals("java") + " vs " + "java".equals(cis));

        Key k = new Key(1);
        Set<Key> keys = new HashSet<>();
        keys.add(k);
        k.id = 2;                                    // mutate a field used by hashCode
        System.out.println("mutated key: contains(k)=" + keys.contains(k) + ", size=" + keys.size());

        List<BigDecimal> amounts = List.of(new BigDecimal("1.0"), new BigDecimal("1.00"));
        System.out.println("BigDecimal: HashSet " + new HashSet<>(amounts).size()
                + ", TreeSet " + new TreeSet<>(amounts).size());

        System.out.println("NaN: " + (Double.NaN == Double.NaN) + " " + Double.valueOf(Double.NaN).equals(Double.NaN)
                + " | zero: " + (0.0 == -0.0) + " " + Double.valueOf(0.0).equals(-0.0));
        System.out.println("hash 31*x+y: " + new Point(1, 2).hashCode() + ", Objects.hash: " + Objects.hash(1, 2));
    }
}`, out: `equals only: false, equals+hashCode: true
symmetry: true vs false
mutated key: contains(k)=false, size=1
BigDecimal: HashSet 2, TreeSet 1
NaN: false true | zero: true false
hash 31*x+y: 33, Objects.hash: 994` },
  codes: [
    { title: 'JAVA', name: 'Main.java', note: 'A subclass that adds a field cannot keep equals transitive with instanceof; getClass() keeps the contract but never lets a subclass equal its parent.', src: `class Point {
    final int x, y;
    Point(int x, int y) { this.x = x; this.y = y; }
    @Override public boolean equals(Object o) { return o instanceof Point p && p.x == x && p.y == y; }
    @Override public int hashCode() { return 31 * x + y; }
}

class ColorPoint extends Point {
    final String color;
    ColorPoint(int x, int y, String color) { super(x, y); this.color = color; }

    @Override public boolean equals(Object o) {       // "colour-blind" with plain points
        if (!(o instanceof Point)) return false;
        if (!(o instanceof ColorPoint cp)) return o.equals(this);
        return super.equals(cp) && color.equals(cp.color);
    }
}

class GPoint {                                        // getClass() version
    final int x, y;
    GPoint(int x, int y) { this.x = x; this.y = y; }
    @Override public boolean equals(Object o) {
        if (o == null || getClass() != o.getClass()) return false;
        GPoint p = (GPoint) o;
        return p.x == x && p.y == y;
    }
    @Override public int hashCode() { return 31 * x + y; }
}

class Labelled extends GPoint {                       // adds no state at all
    Labelled(int x, int y) { super(x, y); }
}

public class Main {
    public static void main(String[] args) {
        ColorPoint red = new ColorPoint(1, 2, "red");
        Point plain = new Point(1, 2);
        ColorPoint blue = new ColorPoint(1, 2, "blue");
        System.out.println("red=plain " + red.equals(plain) + ", plain=blue " + plain.equals(blue)
                + ", red=blue " + red.equals(blue));

        GPoint g = new GPoint(1, 2);
        Labelled l = new Labelled(1, 2);
        System.out.println("getClass: g=l " + g.equals(l) + ", l=g " + l.equals(g));
    }
}`, out: `red=plain true, plain=blue true, red=blue false
getClass: g=l false, l=g false` },
  ],
  quiz: [
    ['If `a.equals(b)` is true, what must hold?', ['a == b', 'a.hashCode() == b.hashCode()', 'a.compareTo(b) == 0'], 1, 'Equal objects must have equal hash codes.'],
    ['A key’s `id` (used by hashCode) changes after it is added to a HashSet. `set.contains(key)` returns:', ['true', 'false (looks in the wrong bucket)', 'It throws'], 1, 'The entry was filed under the old hash.'],
    ['`new BigDecimal("1.0")` and `new BigDecimal("1.00")` in a `TreeSet`. Size?', ['2', '1', '0'], 1, 'TreeSet uses compareTo, which ignores scale.'],
  ],
  cheat: ['equals: reflexive, symmetric, transitive, consistent, `x.equals(null) == false`.', 'hashCode: consistent; equal ⇒ same hash; collisions allowed.', 'Recipe: `this == o` → `instanceof` pattern → compare fields → `@Override`.', 'Fields: `==` ints, `Double.compare` doubles, `Objects.equals` refs, `Arrays.equals` arrays.', 'hashCode: same fields, `31 * r + f` or `Objects.hash`.', 'Never equal another type (symmetry); no value fields in subclasses (transitivity): compose.', 'getClass(): keeps contract, breaks LSP; instanceof: for final classes / records.', 'Immutable keys; equals consistent with compareTo (BigDecimal 1.0 vs 1.00).'],
}),
'immutable-classes': lesson({
  min: 25,
  learn: ['Apply the five rules that make a class immutable', 'Make defensive copies on the way in (before validating) and on the way out', 'Choose between `List.copyOf`, `List.of` and `Collections.unmodifiableList`', 'Write “wither” methods that return new objects, and avoid ignoring their results', 'Use records with compact constructors as immutable carriers, knowing they are only shallowly immutable', 'Explain why immutable objects are thread-safe and when mutability is still the right call'],
  met: ['Mutators', 'Copies made', 'Shared refs leaked'],
  boxes: [['in', 'Caller’s data', 'user', 'may change later'], ['copy', 'Defensive copy', 'cut', 'in and out'], ['obj', 'Immutable object', 'shield', 'private final, no setters'], ['share', 'Shared freely', 'globe', 'threads, keys, caches']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'WHO HOLDS WHAT', c: ['caller src → ArrayList#1 [pen, ink]', 'Order#1 items → ImmutableList#2 [pen] (copy)'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How do you write a class whose objects can never change?',
      p: ['`String`, `Integer`, `BigDecimal`, `LocalDate` and records share one property: once constructed, their state never changes. You can hand them to any method, store them in any map, share them between threads, and nothing can alter them behind your back. Every “modification”, such as `s.toUpperCase()` or `date.plusDays(1)`, returns a **new** object.',
        'Making your own class immutable takes more than `final` fields, as the last lessons hinted: a `final List` can still be modified, a getter can leak the internal list, a subclass can add mutable state, and a caller can keep a reference to the array it passed in. This lesson gives the full recipe (Effective Java item 17), defensive copying, “withers”, records with compact constructors, and the trade-offs.'],
      c: ['key', 'Immutable = state fixed at construction; every change produces a new object.'], on: ['obj', 'share'], note: 'String s = "java"; s.toUpperCase();   // s is still "java"', f: [['obj', 'share', 'good', 'share freely']], m: ['0', '0', '0'] },
    { tag: 'THEORY', n: 'Five rules', h: 'Theory: the five rules of immutability',
      p: ['1. **No mutators**: no setters, no methods that modify state. 2. **The class cannot be extended**: make it `final` (or give it only private constructors with static factories), so no subclass can add mutable state or override methods to fake values. 3. **All fields `final`**: the compiler then checks every constructor assigns them once, and the JMM freezes them. 4. **All fields `private`**: callers cannot reach in.',
        '5. **Exclusive access to mutable components**: if a field refers to a mutable object (a `List`, an array, a `java.util.Date`), never store the caller’s reference and never return yours; copy on the way in and on the way out, or use immutable types for fields. Rule 5 is the one people forget. A class that follows rules 1 to 4 but stores a caller’s `ArrayList` is not immutable.'],
      table: [['Rule', 'How', 'What it prevents'], ['No mutators', 'no setters; methods return new objects', 'state change'], ['Cannot be extended', '`final class` or private constructors', 'mutable subclasses, overridden getters'], ['Fields final', '`final`', 'reassignment; gives JMM freeze'], ['Fields private', '`private`', 'direct field access'], ['Exclusive mutable parts', 'defensive copies / immutable field types', 'aliasing through shared references']],
      c: ['key', 'No setters, final class, private final fields, and no shared references to mutable parts.'], on: ['obj', 'copy'], note: 'final class Order { private final String id; private final List<String> items; … }', m: ['0', '0', '0'] },
    { tag: 'CONCEPT', n: 'Benefits', h: 'Why bother: what immutability buys',
      p: ['**Thread safety without locks**: an object that never changes cannot be seen in an inconsistent state; final fields are safely published by the JMM. **Free sharing**: no defensive copies needed when passing one around, and instances can be cached and reused (`Integer.valueOf`, `BigInteger.ONE`, `List.of()`). **Safe keys**: hash codes never change, so map entries never go missing, and the hash can be cached.',
        '**Failure atomicity**: an operation that fails halfway cannot leave the object corrupted, because it never modified it. **Simpler reasoning**: a value checked in the constructor stays valid forever, so invariants are established once. The JDK’s `java.time` API was designed immutable precisely because `java.util.Date` and `Calendar` were mutable and caused endless bugs.'],
      table: [['Benefit', 'Because'], ['Thread-safe', 'no writes after construction + final field freeze'], ['Shareable / cacheable', 'nobody can change the shared instance'], ['Reliable map keys', 'hashCode never changes'], ['Failure atomic', 'operations build new objects'], ['Invariants checked once', 'validated in the constructor']],
      c: ['tip', 'java.time replaced Date/Calendar largely because immutable values remove a whole class of bugs.'], on: ['share'], note: 'Integer.valueOf(100) == Integer.valueOf(100)   // shared cached instance: safe because immutable', m: ['0', '0', '0'] },
    { tag: 'CONCEPT', n: 'Copy in', h: 'Defensive copies on the way in, before validating',
      p: ['If a constructor stores the caller’s `List` or `Date`, the caller still holds a reference and can change your “immutable” object later. So copy mutable arguments: `this.items = List.copyOf(items);`, `this.start = new Date(start.getTime());`. Then validate the **copies**, not the originals: `if (this.start.after(this.end)) throw …`.',
        'Order matters because of a **time-of-check / time-of-use** attack: if you validate the caller’s object and then copy it, another thread can change it between the check and the copy, slipping an invalid value past validation. Also avoid `clone()` for copying arguments of non-final types: a malicious subclass could override `clone()` to return something it still controls. Use a constructor or factory of a type you trust.'],
      c: ['warn', 'Copy first, then validate the copy; validating the caller’s object first leaves a race window.'], on: ['copy', 'in'], o: { mem: { c: ['caller src → ArrayList#1 (still mutable)', 'Order#1 items → List.copyOf → ImmutableList#2'], hl: [1] } }, f: [['in', 'copy', 'good', 'copy'], ['copy', 'obj', 'good', 'then validate']], note: 'this.start = new Date(start.getTime()); this.end = new Date(end.getTime()); if (this.start.after(this.end)) throw …', m: ['0', '2', '0'] },
    { tag: 'PROBLEM', n: 'Copy out', h: 'Trap: a getter that returns the internal mutable object',
      p: ['`List<String> items() { return items; }` with `items` an `ArrayList` hands the caller a live reference: `order.items().add("hack")` changes the order. The same applies to arrays (`return parts;`) and `Date` fields. The object was immutable only until somebody called the getter.',
        'Fixes, in order of preference: store an **immutable** collection (`List.copyOf`) so the getter can return it directly; return an **unmodifiable view** (`Collections.unmodifiableList(items)`) of a private list nobody else holds; or return a **copy** (`new ArrayList<>(items)`, `parts.clone()`, `new Date(d.getTime())`). For arrays, consider exposing `int part(int i)` or a `List` instead. Better still, use immutable element types (`LocalDate` instead of `Date`) so there is nothing to copy.'],
      c: ['warn', 'Returning an internal ArrayList, array or Date makes the class mutable from outside.'], bad: ['obj'], on: ['in'], o: { mem: { c: ['leaky.items() → ArrayList#1 (the internal list)', 'caller adds "glue" → LeakyOrder changed'], hl: [1] } }, f: [['obj', 'in', 'bad', 'leaks reference']], note: 'List<String> items() { return items; }   →   order.items().add("hack") succeeds', m: ['0', '0', '1'] },
    { tag: 'CONCEPT', n: 'Collection tools', h: '`List.copyOf`, `List.of` and `unmodifiableList` are different',
      p: ['`List.of(…)` and `List.copyOf(coll)` (Java 9 and 10) create **unmodifiable** lists: `add`, `set`, `remove` throw `UnsupportedOperationException`, and they reject `null` elements. `List.copyOf` returns its argument unchanged if it is already such a list, so copying an immutable list is free. `Set.copyOf` and `Map.copyOf` work the same way.',
        '`Collections.unmodifiableList(list)` (Java 1.2) is a **view**: it blocks modification through the view, but changes to the underlying list show through. It is right when you own the underlying list privately and want a cheap read-only window; it is wrong as a defensive copy of a caller’s list. `Stream.toList()` (Java 16) also returns an unmodifiable list (and, unlike `List.copyOf`, allows nulls).'],
      table: [['Call', 'Copy or view?', 'Nulls', 'Since'], ['`List.of(a, b)`', 'new unmodifiable list', 'rejected', 'Java 9'], ['`List.copyOf(c)`', 'unmodifiable copy (or same if already)', 'rejected', 'Java 10'], ['`Collections.unmodifiableList(l)`', 'read-only **view**', 'allowed', 'Java 1.2'], ['`stream.toList()`', 'unmodifiable list', 'allowed', 'Java 16']],
      c: ['key', 'List.copyOf is a snapshot; Collections.unmodifiableList is a window onto a list that may still change.'], on: ['copy'], v: 'Java 10: List.copyOf', note: 'view = Collections.unmodifiableList(src); src.add("x");  → view shows "x"   ·   List.copyOf(src) does not', m: ['0', '1', '0'] },
    { tag: 'CONCEPT', n: 'Withers', h: 'Changing an immutable object: return a new one',
      p: ['An immutable class offers operations that **return a new instance**: `order.withItem("paper")`, `money.plus(other)`, `point.withX(5)`. The JDK’s names are `plus`, `minus`, `with…` (`LocalDate.withDayOfMonth`), `add`/`multiply` (`BigDecimal`), `replace`/`toUpperCase` (`String`). The original stays untouched, so code holding it is not surprised.',
        'The classic bug is **ignoring the result**: `price.add(tax);` or `date.plusDays(1);` or `s.trim();` alone on a line does nothing. Static analysis (`@CheckReturnValue`, IntelliJ’s “result of method call ignored”, Error Prone) catches it. For many successive changes, a builder or a mutable companion class (`StringBuilder` for `String`, `BigInteger` arithmetic in a loop) avoids creating an object per step.'],
      c: ['warn', 'price.add(tax); on its own line is a bug: immutable methods return the result, they do not modify.'], on: ['obj'], o: { mem: { c: ['safe → Order#1 [pen]', 'bigger → Order#2 [pen, paper] (new object)'], hl: [1] } }, note: 'Order bigger = safe.withItem("paper");   // safe unchanged   ·   price.add(ONE); // result lost!', m: ['0', '2', '0'] },
    { tag: 'PROBLEM', n: 'Shallow', h: 'Trap: final fields are not enough (shallow immutability)',
      p: ['A class with `private final int[] parts;` or `private final Date created;` and no setters looks immutable, but the array elements and the `Date` can still change through any reference that escapes. Immutability is **deep**: every object reachable from the fields must itself be immutable or exclusively owned. Elements count too: `List.copyOf(listOfDates)` copies the list, not the `Date`s inside.',
        'Prefer field types that are immutable all the way down: `String`, boxed numbers, `BigDecimal`, `java.time` types, enums, records of those, `List.copyOf` of those. When you must hold a mutable type (arrays for performance, a legacy `Date`), copy on every entry and exit. Not extending the class matters for the same reason: a subclass could add a mutable field or override a getter to return changing values.'],
      c: ['warn', 'Immutability is transitive: a final reference to a mutable Date or array leaves the object mutable.'], bad: ['obj'], note: 'private final Date created;  // caller keeps the Date → created.setTime(0) changes your object', m: ['0', '1', '1'] },
    { tag: 'CONCEPT', n: 'Records', h: 'Records: immutable carriers, shallowly',
      p: ['`record Team(String name, List<String> members) {}` gives private final fields, accessors, `equals`, `hashCode` and `toString`, and the class is final: rules 1 to 4 for free. But a record stores whatever reference it is given and its accessor returns it, so with a mutable `List` component it is only **shallowly** immutable: the caller can change the list afterwards.',
        'Fix it in a **compact constructor**, which runs before the fields are assigned and may reassign the parameters: `Team { members = List.copyOf(members); }`. The accessor then returns an unmodifiable list. Compact constructors are also the place for validation (`Objects.requireNonNull(name)`, range checks). For array components, copy in the constructor and override the accessor to return a clone, or avoid arrays in records.'],
      c: ['key', 'Records need a compact constructor with List.copyOf (or similar) to be deeply immutable.'], on: ['obj', 'copy'], v: 'Java 16: records', o: { mem: { c: ['caller m → ArrayList#3 [Ann, Bob]', 'Team#1 members → ImmutableList#4 [Ann]'], hl: [1] } }, note: 'record Team(String name, List<String> members) { Team { members = List.copyOf(members); } }', m: ['0', '2', '0'] },
    { tag: 'THEORY', n: 'Thread safety', h: 'Theory: why immutable objects need no synchronisation',
      p: ['Data races need a write that conflicts with another access. An immutable object is written only inside its constructor, so after construction all accesses are reads, which never conflict. The remaining question is **visibility**: will another thread see the constructed values? For final fields the JMM’s freeze rule (JLS 17.5) guarantees it, even if the reference is published through a racy, unsynchronised field.',
        'That guarantee needs **genuinely final fields** and no `this` escape. An “effectively immutable” object (non-final fields that are never changed after construction) is safe only if it is **safely published**: through a `volatile` field, a lock, a concurrent collection, or a static initialiser. `String` caches its hash in a non-final field with a deliberate benign race: every thread computes the same value, so a stale 0 just means recomputing.'],
      c: ['key', 'Final fields + no this-escape = safe to share across threads with no locks, however the reference travels.'], on: ['share', 'obj'], note: 'class Money { private final long cents; }   // any thread that sees the Money sees cents', m: ['0', '0', '0'] },
    { tag: 'CASE', n: 'Design an Order', h: 'Case: an immutable `Order` from scratch',
      p: ['Requirements: an id, a list of item names, a total in cents; creating an order validates it; adding an item yields a new order. Design: `public final class Order`; fields `private final String id; private final List<String> items; private final long totalCents;`. Constructor: `requireNonNull(id)`, `items = List.copyOf(items)` (copy, then validate non-empty), check `totalCents >= 0`.',
        'Accessors return the fields directly (the list is already unmodifiable). Changes are withers: `withItem(String item, long priceCents)` builds a new `ArrayList` from `items`, adds, and calls the constructor, which re-validates. `equals`/`hashCode` over all three fields, maybe cached hash. In a codebase that allows it, the whole thing is a record with a compact constructor and a wither, about ten lines.'],
      c: ['tip', 'Copy + validate in the constructor; withers call the constructor so every new instance is validated.'], on: ['in', 'copy', 'obj', 'share'], note: 'Order withItem(String i, long p) { var next = new ArrayList<>(items); next.add(i); return new Order(id, next, totalCents + p); }', m: ['0', '2', '0'] },
    { tag: 'TRADE-OFF', n: 'When not', h: 'When mutability is the better choice',
      p: ['Immutability costs allocation: each change creates an object. Modern GCs make short-lived objects cheap, so for most domain values this is negligible, but building a 10 MB string by repeated `+=` in a loop or updating a large matrix cell by cell is not. Use a mutable companion (`StringBuilder`, a builder, a mutable working copy) for the heavy phase and freeze the result.',
        'Some things are mutable by nature: JPA entities (the persistence context tracks changes to them), long-lived aggregates updated in place, caches, buffers, connection objects. Make those classes well-encapsulated rather than immutable. A good default for everything else, from Effective Java: “Classes should be immutable unless there’s a very good reason to make them mutable”, and if a class must be mutable, limit its mutability as much as possible.'],
      table: [['Choose', 'When'], ['Immutable class / record', 'values, keys, DTOs, configuration, messages between threads'], ['Builder + immutable result', 'many optional fields'], ['Mutable companion', 'heavy incremental building (StringBuilder)'], ['Encapsulated mutable class', 'entities, caches, buffers, resources']],
      c: ['key', 'Immutable unless there is a very good reason; if mutable, keep the mutability minimal.'], on: ['obj'], dim: ['share'], note: 'StringBuilder sb = …; for (…) sb.append(x); String result = sb.toString();   // freeze at the end', m: ['0', '0', '0'] },
    { tag: 'INTERVIEW', n: 'Questions', h: 'Interview: “How do you make a class immutable?”',
      p: ['The expected answer lists the five rules and then shows depth: defensive copies in (before validation) and out, `List.copyOf` versus `unmodifiableList`, why the class must be final (a subclass could break immutability), and that `final` alone is shallow. Bonus points: records with compact constructors, the JMM final-field guarantee, and withers that return new instances.',
        'Follow-ups: “Why is `String` immutable?” (string pool sharing, safe hash keys with cached hash, security of class names and paths, thread safety). “Is a record immutable?” (shallowly: copy mutable components). “How do you modify an immutable object?” (you create a new one; builders for many changes). “Can reflection break it?” (in principle, but JDK 26 warns and it is not a design concern).'],
      c: ['tip', 'Answer: five rules → defensive copies (in/out) → final class → deep vs shallow → records → thread safety.'], on: ['in', 'copy', 'obj', 'share'], note: 'final class · private final fields · no setters · copy in/out · withers', m: ['0', '2', '0'] },
    { tag: 'RECAP', n: 'Rules', h: 'Recap: immutable class checklist',
      p: ['No mutators; `final` class (or private constructors); `private final` fields; exclusive access to mutable components. Copy mutable inputs **before** validating them, and never return internal mutable objects: store `List.copyOf` results, return unmodifiable views or copies. `Collections.unmodifiableList` is a view, not a copy.',
        'Changes return new objects (withers); never ignore their results. Records give rules 1 to 4 but need compact-constructor copies for mutable components. Immutable objects with final fields are thread-safe without locks, make reliable keys and can be cached. Use builders or mutable companions for heavy construction, and keep genuinely mutable classes well encapsulated.'],
      table: [['Check', 'Done by'], ['No setters', 'withers returning new objects'], ['Cannot subclass', '`final class`'], ['Fields', '`private final`'], ['Mutable inputs', 'copy first, then validate'], ['Mutable outputs', 'immutable field, view or copy'], ['Records', 'compact constructor `List.copyOf`'], ['Deep', 'immutable element types (java.time, String)']],
      c: ['key', 'final class + private final fields + no setters + defensive copies = immutable.'], on: ['in', 'copy', 'obj', 'share'], note: 'record Team(String name, List<String> members) { Team { members = List.copyOf(members); } }', m: ['0', '2', '0'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.math.BigDecimal;
import java.util.*;

final class Period {
    private final Date start, end;

    Period(Date start, Date end) {
        this.start = new Date(start.getTime());        // copy FIRST ...
        this.end = new Date(end.getTime());
        if (this.start.compareTo(this.end) > 0)         // ... then validate the copies
            throw new IllegalArgumentException("start after end");
    }

    Date start() { return new Date(start.getTime()); } // copy out
    long days() { return (end.getTime() - start.getTime()) / 86_400_000L; }
}

final class Order {
    private final String id;
    private final List<String> items;

    Order(String id, List<String> items) {
        this.id = Objects.requireNonNull(id);
        this.items = List.copyOf(items);               // unmodifiable snapshot
    }

    List<String> items() { return items; }             // safe to return: cannot be modified

    Order withItem(String item) {                      // "wither": returns a new Order
        List<String> next = new ArrayList<>(items);
        next.add(item);
        return new Order(id, next);
    }

    @Override public String toString() { return id + items; }
}

class LeakyOrder {
    private final List<String> items;
    LeakyOrder(List<String> items) { this.items = items; }   // keeps the caller's list
    List<String> items() { return items; }                    // hands out the internal list
}

record Team(String name, List<String> members) {
    Team {
        members = List.copyOf(members);                // compact constructor: copy in
    }
}

public class Main {
    public static void main(String[] args) {
        List<String> src = new ArrayList<>(List.of("pen"));
        LeakyOrder leaky = new LeakyOrder(src);
        Order safe = new Order("A1", src);
        src.add("ink");                                // caller changes its list
        leaky.items().add("glue");                     // and the leaked one
        System.out.println("leaky=" + leaky.items() + " safe=" + safe);

        Order bigger = safe.withItem("paper");
        System.out.println(safe + " -> " + bigger);
        try {
            safe.items().add("hack");
        } catch (UnsupportedOperationException e) {
            System.out.println("items() is read-only");
        }

        Date d1 = new Date(0), d2 = new Date(3 * 86_400_000L);
        Period p = new Period(d1, d2);
        d2.setTime(0);                                 // changing the caller's Date ...
        p.start().setTime(999_999_999L);               // ... or the returned copy does nothing
        System.out.println("period days=" + p.days());

        List<String> m = new ArrayList<>(List.of("Ann"));
        Team t = new Team("red", m);
        m.add("Bob");
        System.out.println(t);

        BigDecimal price = new BigDecimal("10.00");
        price.add(BigDecimal.ONE);                     // result ignored: price unchanged
        System.out.println("price=" + price + ", price+1=" + price.add(BigDecimal.ONE));
        String s = "java";
        s.toUpperCase();
        System.out.println(s + " " + s.toUpperCase());
    }
}`, out: `leaky=[pen, ink, glue] safe=A1[pen]
A1[pen] -> A1[pen, paper]
items() is read-only
period days=3
Team[name=red, members=[Ann]]
price=10.00, price+1=11.00
java JAVA` },
  codes: [
    { title: 'JAVA', name: 'Main.java', note: 'Why rule 2 matters: a subclass of a non-final “immutable” class can change what callers see.', src: `class Money {                                       // NOT final
    private final long cents;
    Money(long cents) { this.cents = cents; }
    long cents() { return cents; }
}

class EvilMoney extends Money {
    private long fake;
    EvilMoney(long cents) { super(cents); fake = cents; }
    @Override long cents() { return fake; }          // lies about the "immutable" value
    void change(long v) { fake = v; }
}

class Checkout {
    static String charge(Money m) {
        long approved = m.cents();                   // validated ...
        if (approved > 1000) return "rejected";
        return "charged " + m.cents();               // ... then read again
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(Checkout.charge(new Money(500)));
        EvilMoney evil = new EvilMoney(500);
        Money asMoney = evil;                        // code that trusts Money sees a value that changes
        System.out.println("before: " + asMoney.cents());
        evil.change(1_000_000);
        System.out.println("after: " + asMoney.cents() + ", charge: " + Checkout.charge(asMoney));
    }
}`, out: `charged 500
before: 500
after: 1000000, charge: rejected` },
  ],
  quiz: [
    ['Which line makes a class with `private final List<String> items` NOT immutable?', ['this.items = List.copyOf(items);', 'return items; (where items is the caller’s ArrayList)', 'final class Order'], 1, 'Storing or returning a shared mutable list leaks access.'],
    ['`Collections.unmodifiableList(src)` after `src.add("x")` shows:', ['The old contents', 'The new element "x" (it is a view)', 'It throws'], 1, 'An unmodifiable view reflects changes to the backing list.'],
    ['What does `price.add(tax);` alone on a line do to `price` (a BigDecimal)?', ['Adds tax to price', 'Nothing: the result is discarded', 'Throws'], 1, 'Immutable operations return new objects.'],
  ],
  cheat: ['5 rules: no mutators, final class, private final fields, no shared mutable parts.', 'Copy mutable inputs FIRST, then validate the copies (TOCTOU).', 'Never return internal mutable objects: immutable field, view or copy.', '`List.copyOf` = snapshot (no nulls); `Collections.unmodifiableList` = view.', 'Changes return new objects (withers); do not ignore `add`/`plusDays` results.', 'final fields are shallow: Date/array/list contents can still change.', 'Records: compact ctor `members = List.copyOf(members);`.', 'Immutable + final fields → thread-safe, cacheable, reliable keys.'],
}),
};
