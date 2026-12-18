import { lesson } from '../mk.js';
export default {
'enums-deep': lesson({
  min: 24,
  learn: ['Explain what javac turns an `enum` into: a final class extending `Enum<E>` with one static final instance per constant', 'Give enum constants fields, constructors and constant-specific method bodies (including abstract methods)', 'Switch on enums in both the old statement form and the exhaustive switch expression', 'Use `values()`, `valueOf`, `name()`, `ordinal()` and `compareTo` correctly, and never persist an ordinal', 'Replace bit flags and int-keyed maps with `EnumSet` and `EnumMap`, and say how they are implemented', 'Write the enum singleton and explain why serialization and reflection cannot break it'],
  met: ['Constants', 'Classes', 'Pitfalls'],
  boxes: [['src', 'enum Planet', 'code', 'your source'], ['cls', 'final class Planet', 'layers', 'extends Enum<Planet>'], ['consts', 'static final fields', 'grid', 'one instance each'], ['coll', 'EnumSet / EnumMap', 'chip', 'bits / array by ordinal']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'HEAP (after Planet is initialised)', c: ['Planet.MERCURY → Planet#1 { name="MERCURY", ordinal=0 }', 'Planet.EARTH → Planet#2 { name="EARTH", ordinal=1 }', 'Planet.$VALUES → [#1, #2]'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why is `enum Day { MON, TUE }` better than `static final int MON = 0, TUE = 1`?',
      p: ['Before Java 5 the usual way to model a fixed set of values was the **int enum pattern**: `public static final int APPLE_FUJI = 0; public static final int ORANGE_NAVEL = 0;`. It compiles, and it is a trap. Nothing stops you passing an orange where an apple is expected, adding two fruits together, or calling `setDay(42)`. Printing a value shows `0`, not a name. The constants are inlined into every client class file, so renumbering them silently breaks clients that were not recompiled.',
        'A Java `enum` fixes every one of those problems. Each constant is a real object of its own type, so `setDay(Fruit.APPLE)` does not compile, `toString()` prints the name, and clients link to the constant by name, not by value. Enums can also carry fields, constructors and behaviour, switch cleanly, and come with two specialised collections. This lesson opens the hood on all of it, ending with the one-line singleton.'],
      c: ['key', 'An enum is a class with a fixed, compiler-known set of instances; an int constant is just a number.'], on: ['src'], bad: ['consts'], note: 'static final int MON = 0;  setDay(42);  // compiles   ·   enum Day { MON }  setDay(42);  // error', m: ['2', '1', '3'] },
    { tag: 'THEORY', n: 'What javac emits', h: 'Theory: an enum is a final class with one static final field per constant',
      p: ['`javac` compiles `enum Planet { MERCURY, EARTH }` into roughly `public final class Planet extends java.lang.Enum<Planet>`, with `public static final Planet MERCURY` and `EARTH` fields, a private `$VALUES` array, and a static initialiser that runs `new Planet("MERCURY", 0)` and `new Planet("EARTH", 1)`. The two hidden constructor arguments are the **name** and the **ordinal**, stored in final fields of `Enum` and returned by `name()` and `ordinal()`.',
        'javac also adds two static methods you never wrote: `values()`, which returns a **clone** of `$VALUES` (so callers cannot corrupt it), and `valueOf(String)`, which looks a name up. Because the class is `final` (unless a constant has a body, see later) and the constructor is private, no code can ever create another `Planet`. The constants are created once, when the class is initialised, exactly like any other `static final` field.'],
      c: ['key', 'Each enum constant is a `public static final` field holding the one and only instance with that name.'], on: ['src', 'cls', 'consts'], f: [['src', 'cls', 'good', 'javac'], ['cls', 'consts', 'good', '<clinit>']], o: { mem: { c: ['Planet.MERCURY → Planet#1 { name="MERCURY", ordinal=0 }', 'Planet.EARTH → Planet#2 { name="EARTH", ordinal=1 }', 'Planet.$VALUES → [#1, #2]   // values() returns a clone'], hl: [2] } }, note: 'javap Planet → public final class Planet extends java.lang.Enum<Planet> { public static final Planet MERCURY; … }', m: ['2', '1', '0'] },
    { tag: 'CONCEPT', n: 'Fields & ctors', h: 'Constants can carry data through a constructor',
      p: ['Write arguments after a constant and declare a matching constructor: `MERCURY(3.303e+23, 2.4397e6)` calls `Planet(double mass, double radius)`. The constants must come first in the body, ended by a semicolon when anything follows. The constructor is implicitly `private`; writing `public` is a compile error, and `new Planet(…)` is rejected everywhere, even inside the enum. Make the fields `final`: an enum constant is a shared global, so mutable state on it is shared mutable state.',
        'One rule surprises people: a constructor or instance initialiser may not read a **static field** of its own enum, because the constants are built during static initialisation, before later static fields are assigned. `G` in the example is allowed only because `static final double G = 6.67300E-11` is a **constant variable** (a compile-time constant that javac inlines). To build a lookup map from the constants, use a `static` block placed after them.'],
      c: ['warn', 'Do not keep mutable state on enum constants: every caller in the JVM shares the same instance.'], on: ['src', 'consts'], o: { mem: { c: ['Planet#1 { name="MERCURY", ordinal=0, mass=3.303e23, radius=2.4397e6 }', 'static final double G = 6.673E-11   // constant variable, inlined'], hl: [0] } }, note: 'MERCURY(3.303e+23, 2.4397e6),  …;   Planet(double mass, double radius) { this.mass = mass; … }', m: ['3', '1', '1'] },
    { tag: 'CONCEPT', n: 'Constant bodies', h: 'Constant-specific bodies turn each constant into its own subclass',
      p: ['A constant may have a class body: `PLUS("+") { int apply(int a, int b) { return a + b; } }`. Declare `abstract int apply(int a, int b);` in the enum and the compiler forces every constant to implement it, so adding `MINUS` without an `apply` is a compile error rather than a forgotten `case` in a switch. This is the **constant-specific method** pattern, and it puts behaviour exactly where the data lives.',
        'Under the hood each body becomes an anonymous subclass: `Op$1`, `Op$2`. The enum class itself is then not `final` any more (it is sealed to those subclasses). That is why `op.getClass()` prints `Op$1`, while `op.getDeclaringClass()` returns `Op`. Use `getDeclaringClass()` whenever you need “the enum type” of a constant, for example as the key class for an `EnumMap`.'],
      c: ['tip', 'An abstract method on the enum makes the compiler check that every constant supplies the behaviour.'], on: ['cls', 'consts'], o: { mem: { c: ['Op.PLUS → Op$1 { name="PLUS", ordinal=0, symbol="+" }', 'Op.TIMES → Op$2 { name="TIMES", ordinal=1, symbol="*" }', 'getClass() = Op$1   ·   getDeclaringClass() = Op'], hl: [2] } }, note: 'PLUS("+") { int apply(int a, int b) { return a + b; } },  …;   abstract int apply(int a, int b);', m: ['2', '3', '1'] },
    { tag: 'CONCEPT', n: 'Switch', h: 'Switching on an enum, old style and as an exhaustive expression',
      p: ['In a `switch` on an enum the case labels are the **bare** constant names: `case MON:`, not `case Day.MON:` (qualified labels became legal only in Java 21). Behind the scenes javac maps each constant to an int through a synthetic `$SwitchMap$` array indexed by `ordinal()`, so reordering the constants does not break the compiled switch. Switching on a `null` enum reference throws `NullPointerException`.',
        'The arrow form `return switch (size) { case S -> 100; case M, L -> 150; case XL -> 200; };` (Java 14) is an **expression**, and an expression must be exhaustive. If every constant is covered, no `default` is needed, and that is the better choice: when someone adds `XXL`, every switch expression over `Size` stops compiling instead of silently falling into a default. If a class compiled against the old enum meets a new constant at run time, javac’s hidden default throws `MatchException` (Java 21; `IncompatibleClassChangeError` before).'],
      c: ['tip', 'Cover every constant in a switch expression and leave out `default`: the compiler then flags new constants for you.'], on: ['src'], v: 'Java 14: switch expressions · Java 21: qualified enum labels', note: 'return switch (s) { case S -> 100; case M, L -> 150; case XL -> 200; };   // no default', m: ['4', '1', '1'] },
    { tag: 'PROBLEM', n: 'Ordinal trap', h: 'Never store or compute with `ordinal()`',
      p: ['`ordinal()` is the constant’s position in the declaration, starting at 0. It is tempting to save it to a database, use it as an array index, or derive a value from it (`return ordinal() + 1` for “number of musicians”). All of these break the day someone inserts a constant in the middle or reorders the list alphabetically: the stored `2` now means a different constant and nothing fails loudly.',
        'The Javadoc says plainly that most programmers will have no use for `ordinal()`: it exists for `EnumSet` and `EnumMap`. If a constant needs a number, give it a field: `TRIO(3)`. When persisting, store `name()` (JPA: `@Enumerated(EnumType.STRING)`; the default `ORDINAL` is the classic bug) or, better, a stable code field that survives renames. The same applies to JSON: Jackson writes the name by default, which is fine as long as you never rename constants.'],
      c: ['warn', 'Persisting ordinals turns a harmless reorder of the constants into silent data corruption.'], bad: ['consts'], note: 'ENSEMBLE: SOLO, DUET, TRIO  →  insert QUARTET first  →  stored 2 now reads DUET', m: ['3', '1', '3'] },
    { tag: 'THEORY', n: 'Built-in methods', h: 'Theory: `values`, `valueOf`, `name`, `toString` and friends',
      p: ['`Planet.values()` returns a fresh array of all constants in declaration order; because it clones every time, cache it in a `private static final` field if you call it in a hot loop. `Planet.valueOf("EARTH")` returns the constant with exactly that name; it is case-sensitive and throws `IllegalArgumentException` (“No enum constant Planet.earth”) for an unknown name and `NullPointerException` for null. The generic form is `Enum.valueOf(Planet.class, name)`.',
        '`name()` is `final` and always returns the identifier as written. `toString()` returns the same by default but may be overridden for display (`"Earth"`), so code that round-trips through `valueOf` should use `name()`, never `toString()`. A common helper is a static map from a display label or code to the constant, built once in a static block, which gives an `Optional` or a clear error instead of an exception.'],
      table: [['Method', 'Returns', 'Notes'], ['`values()`', '`E[]`', 'new clone each call, declaration order'], ['`valueOf(String)`', '`E`', 'exact name; IAE if unknown, NPE if null'], ['`name()`', '`String`', 'final, identifier as declared'], ['`toString()`', '`String`', 'name by default, overridable'], ['`ordinal()`', '`int`', 'position, for EnumSet/EnumMap only'], ['`getDeclaringClass()`', '`Class<E>`', 'the enum type, even with constant bodies']],
      c: ['key', 'Round-trip with `name()` and `valueOf`; use `toString()` only for display.'], on: ['cls'], note: 'Day.valueOf("fri") → IllegalArgumentException: No enum constant Day.fri', m: ['7', '0', '2'] },
    { tag: 'CONCEPT', n: 'Identity', h: '`==` is the right comparison, and `compareTo` follows declaration order',
      p: ['Because each constant has exactly one instance, comparing enums with `==` is correct and preferred: it is null-safe (`day == Day.MON` is just false when `day` is null, whereas `day.equals(Day.MON)` throws) and checked at compile time (comparing a `Day` to a `Fruit` with `==` does not compile). `Enum` makes `equals` and `hashCode` `final`, using identity, so no constant can override them.',
        'Every enum implements `Comparable<E>`, and `compareTo` is also `final`: it returns `this.ordinal - other.ordinal`, so `Day.FRI.compareTo(Day.MON)` is `4` and sorting a list of days gives declaration order. Enums are also `Serializable`, but only the **name** is written; deserialising calls `valueOf`, so the singleton property survives and fields are never serialised. `clone()` is `final` and throws `CloneNotSupportedException`.'],
      c: ['tip', 'Compare enums with `==`: it is null-safe, type-checked, and exactly what `equals` does anyway.'], on: ['consts'], note: 'day == Day.MON  ✓ null-safe   ·   Day.FRI.compareTo(Day.MON) → 4', m: ['2', '1', '0'] },
    { tag: 'CONCEPT', n: 'EnumSet', h: '`EnumSet`: a set that is really a bit vector',
      p: ['`EnumSet.of(SAT, SUN)` stores membership as bits indexed by ordinal. For enums with up to 64 constants the JDK uses `RegularEnumSet`, a single `long`; above that, `JumboEnumSet` with a `long[]`. `contains`, `add` and `remove` are single bit operations, `containsAll` and `retainAll` are whole-word ANDs, and iteration follows declaration order. Factory methods: `noneOf(Day.class)`, `allOf`, `of`, `range(TUE, THU)`, `complementOf(weekend)` and `copyOf`.',
        'This is the modern replacement for **bit flags** like `STYLE_BOLD = 1 << 0; STYLE_ITALIC = 1 << 1` combined with `|`. You keep the speed and compactness of a bitmask and gain type safety, readable `toString` output (`[SAT, SUN]`) and the full `Set` API. `EnumSet` is not thread-safe and rejects `null` elements. Its iterator is weakly consistent: it never throws `ConcurrentModificationException`.'],
      c: ['key', '`EnumSet` gives bitmask performance with a type-safe `Set` API: use it instead of int flags.'], on: ['coll'], f: [['consts', 'coll', 'good', 'ordinal → bit']], o: { mem: { c: ['EnumSet.of(SAT, SUN) → RegularEnumSet { elements = 0b1100000 }', 'complementOf → 0b0011111 = [MON, TUE, WED, THU, FRI]'], hl: [0] } }, note: 'EnumSet.of(Day.SAT, Day.SUN)   // one long: bits 5 and 6 set', m: ['7', '1', '0'] },
    { tag: 'CONCEPT', n: 'EnumMap', h: '`EnumMap`: a map that is really an array indexed by ordinal',
      p: ['`new EnumMap<>(Day.class)` keeps its values in an `Object[]` whose index is the key’s ordinal, so `get` and `put` are an array access with no hashing and no collisions. Iteration, `keySet()` and `toString()` follow declaration order, not insertion order: putting `WED` then `MON` prints `{MON=6, WED=8}`. Null keys are rejected; null values are allowed.',
        'Whenever you see `Map<Day, …>` built on `HashMap`, or worse an array indexed by `ordinal()`, `EnumMap` is the better tool: faster, smaller, ordered, and safe against reordering because the indexing is internal. It pairs well with streams: `Collectors.groupingBy(Plant::lifeCycle, () -> new EnumMap<>(LifeCycle.class), toSet())`. A nested `EnumMap<Phase, EnumMap<Phase, Transition>>` is the classic way to build a transition table, which the next lesson uses.'],
      c: ['tip', 'Never index an array with `ordinal()` yourself; `EnumMap` does it internally and safely.'], on: ['coll'], f: [['consts', 'coll', 'good', 'ordinal → slot']], o: { mem: { c: ['EnumMap<Day,Integer> { vals = [6, null, 8, null, null, null, null] }', 'toString → {MON=6, WED=8}   // declaration order'], hl: [1] } }, note: 'hours.put(WED, 8); hours.put(MON, 6);  →  {MON=6, WED=8}', m: ['7', '1', '0'] },
    { tag: 'CASE', n: 'Enum singleton', h: 'Case: `enum Registry { INSTANCE; }` is the strongest singleton in Java',
      p: ['A classic singleton (`private` constructor plus `static final` instance) can be broken twice. Serialization creates a second instance on `readObject` unless you add `readResolve`. Reflection can call the private constructor after `setAccessible(true)`. *Effective Java* (item 3) recommends a single-element enum instead: `enum Registry { INSTANCE; int hit() { … } }`.',
        'Both attacks fail on an enum. Serialization writes only the name and `valueOf` returns the existing constant. Reflection fails because `Constructor.newInstance` refuses enum classes with `IllegalArgumentException: Cannot reflectively create enum objects`. Initialisation is lazy and thread-safe for free: the instance is built when `Registry` is first used, under the JVM’s class-initialisation lock. The limits: an enum cannot extend another class, and in Spring apps you usually let the container manage singletons instead.'],
      c: ['key', 'A single-element enum is serialization-proof, reflection-proof and lazily, safely initialised.'], on: ['consts'], o: { mem: { c: ['Registry.INSTANCE → Registry#1 { hits=2 }', 'newInstance(…) → IllegalArgumentException: Cannot reflectively create enum objects'], hl: [1] } }, note: 'enum Registry { INSTANCE; private int hits; int hit() { return ++hits; } }', m: ['1', '1', '0'] },
    { tag: 'TRADE-OFF', n: 'Limits', h: 'Enums cannot extend, but they can implement',
      p: ['Every enum already extends `java.lang.Enum`, so it cannot extend anything else, and nothing can extend an enum (constant bodies aside). When a set of operations must be **open**, so that a plugin can add new ones, declare an interface and let the enum implement it: `enum BasicOp implements Op { PLUS, MINUS }` and later `enum ExtendedOp implements Op { EXP, REMAINDER }`. APIs accept `Op`, or `<T extends Enum<T> & Op>` when they need the enum features too.',
        'Use an enum when the set of values is fixed and known at compile time: days, states, HTTP methods, card suits. Do not use one for sets that change at run time or live in data, such as product categories maintained by staff: that would need a redeploy for every new value. A sealed interface with records (lesson 4) is the better fit when each case needs different fields rather than the same fields with different values.'],
      c: ['tip', 'Fixed set with the same shape → enum. Fixed set with different shapes → sealed interface + records. Open set → data.'], on: ['src'], dim: ['coll'], note: 'enum BasicOp implements Op { PLUS, MINUS }   ·   enum ExtendedOp implements Op { EXP }', m: ['2', '2', '1'] },
    { tag: 'RECAP', n: 'Rules', h: 'Recap: the enum rules interviewers check',
      p: ['An enum is a final class extending `Enum<E>` with a private constructor and one static final instance per constant. Constants may carry fields and constant-specific bodies; an abstract method forces every constant to implement it. Compare with `==`, round-trip with `name()`/`valueOf`, switch with bare labels, and prefer exhaustive switch expressions without `default`.',
        'Never persist or compute with `ordinal()`. Use `EnumSet` (bit vector) instead of flags and `EnumMap` (array by ordinal) instead of `HashMap` with enum keys. A single-element enum is the most robust singleton. Enums implement interfaces but never extend classes, and they model only sets fixed at compile time.'],
      table: [['Topic', 'Rule'], ['What it is', 'final class extends Enum<E>; constants = static final instances'], ['Constructor', 'implicitly private; may not read non-constant static fields'], ['Behaviour', 'abstract method + constant bodies (Op$1, Op$2)'], ['Equality', '`==`; equals/hashCode/compareTo are final'], ['Lookup', '`valueOf(name)` → IAE if unknown; values() clones'], ['Persistence', '`name()` or a code field, never `ordinal()`'], ['Collections', 'EnumSet = bits, EnumMap = array by ordinal'], ['Singleton', '`enum X { INSTANCE; }` beats serialization and reflection']],
      c: ['key', 'Enums are type-safe, switchable singletons per constant; ordinals are an implementation detail.'], on: ['src', 'cls', 'consts', 'coll'], note: 'enum = final class + static final instances + values()/valueOf() + EnumSet/EnumMap', m: ['8', '3', '3'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'Fields, constant-specific bodies, valueOf, EnumSet and EnumMap.', src: `import java.util.*;

enum Planet {
    MERCURY(3.303e+23, 2.4397e6),
    EARTH(5.976e+24, 6.37814e6),
    JUPITER(1.9e+27, 7.1492e7);

    private static final double G = 6.67300E-11;   // constant variable: legal in the constructor
    private final double mass, radius;

    Planet(double mass, double radius) { this.mass = mass; this.radius = radius; }

    double surfaceGravity() { return G * mass / (radius * radius); }
}

enum Op {
    PLUS("+")  { int apply(int a, int b) { return a + b; } },
    TIMES("*") { int apply(int a, int b) { return a * b; } };

    final String symbol;
    Op(String symbol) { this.symbol = symbol; }
    abstract int apply(int a, int b);              // every constant must implement it
}

enum Day { MON, TUE, WED, THU, FRI, SAT, SUN }

public class Main {
    public static void main(String[] args) {
        for (Planet p : Planet.values())
            System.out.printf("%-8s ordinal=%d g=%.2f%n", p, p.ordinal(), p.surfaceGravity());

        for (Op op : Op.values())
            System.out.println("6 " + op.symbol + " 7 = " + op.apply(6, 7)
                + "  class=" + op.getClass().getName()
                + " declaring=" + op.getDeclaringClass().getSimpleName());

        System.out.println(Day.valueOf("FRI").compareTo(Day.MON));
        try {
            Day.valueOf("fri");
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }

        EnumSet<Day> weekend = EnumSet.of(Day.SAT, Day.SUN);
        System.out.println(EnumSet.complementOf(weekend) + " " + EnumSet.range(Day.TUE, Day.THU));

        EnumMap<Day, Integer> hours = new EnumMap<>(Day.class);
        hours.put(Day.WED, 8);
        hours.put(Day.MON, 6);
        System.out.println(hours);
    }
}`, out: `MERCURY  ordinal=0 g=3.70
EARTH    ordinal=1 g=9.80
JUPITER  ordinal=2 g=24.81
6 + 7 = 13  class=Op$1 declaring=Op
6 * 7 = 42  class=Op$2 declaring=Op
4
No enum constant Day.fri
[MON, TUE, WED, THU, FRI] [TUE, WED, THU]
{MON=6, WED=8}` },
  codes: [
    { title: 'JAVA', name: 'Main.java', note: 'Old and new switch, and the enum singleton resisting reflection.', src: `import java.lang.reflect.Constructor;

enum Registry {
    INSTANCE;
    private int hits;
    int hit() { return ++hits; }
}

enum Size { S, M, L, XL }

public class Main {
    static String old(Size s) {
        switch (s) {                       // bare labels: case S, not case Size.S
            case S: case M: return "small";
            case L: return "large";
            default: return "huge";
        }
    }

    static int price(Size s) {
        return switch (s) {                // exhaustive: no default needed
            case S -> 100;
            case M, L -> 150;
            case XL -> 200;
        };
    }

    public static void main(String[] args) throws Exception {
        for (Size s : Size.values())
            System.out.println(s + " " + old(s) + " " + price(s));

        Registry.INSTANCE.hit();
        System.out.println("hits=" + Registry.INSTANCE.hit());

        Constructor<Registry> c = Registry.class.getDeclaredConstructor(String.class, int.class);
        c.setAccessible(true);
        try {
            c.newInstance("SECOND", 1);
        } catch (IllegalArgumentException e) {
            System.out.println("reflection: " + e.getMessage());
        }
    }
}`, out: `S small 100
M small 150
L large 150
XL huge 200
hits=2
reflection: Cannot reflectively create enum objects` },
  ],
  quiz: [
    ['What does `Day.valueOf("fri")` do when the constant is `FRI`?', ['Returns FRI', 'Returns null', 'Throws IllegalArgumentException'], 2, 'valueOf is case-sensitive and throws for unknown names.'],
    ['How is `EnumSet` stored for an enum with 7 constants?', ['A HashSet of constants', 'Bits of a single long', 'A sorted array'], 1, 'RegularEnumSet uses one long for up to 64 constants.'],
    ['Why is the enum singleton safe against reflection?', ['Its constructor is final', 'Constructor.newInstance refuses enum classes', 'Enums cannot be loaded by reflection'], 1, 'newInstance throws IllegalArgumentException: Cannot reflectively create enum objects.'],
  ],
  cheat: ['enum = final class extends Enum<E>; each constant is a public static final instance.', 'Constructor is implicitly private; it may not read non-constant static fields.', 'abstract method + constant bodies = per-constant behaviour (classes Op$1, Op$2); use getDeclaringClass().', 'Compare with ==; equals/hashCode/compareTo/name are final.', 'values() clones; valueOf(name) is exact, IAE if unknown.', 'Never persist ordinal(); store name() or a code (JPA: EnumType.STRING).', 'EnumSet = bit vector (≤64: one long); EnumMap = array by ordinal, declaration order.', 'Singleton: enum X { INSTANCE; } beats serialization and reflection.'],
}),
'enum-state-machines': lesson({
  min: 22,
  learn: ['Model a lifecycle as a finite state machine: states, events, transitions, guards and terminal states', 'Implement transitions three ways: a switch expression, constant-specific methods, and an `EnumMap` transition table', 'Reject illegal transitions fail-fast and keep the current state in a context object, not in the enum', 'Use enums as strategies, with constant bodies or with lambdas passed to the constructor', 'Apply the strategy-enum pattern (a nested private enum) to avoid switches on the outer enum', 'Choose between an enum state machine, the class-based State pattern, sealed types and a library'],
  met: ['States', 'Transitions', 'Illegal'],
  boxes: [['ctx', 'Order (context)', 'doc', 'holds current state'], ['state', 'enum Status', 'route', 'NEW → PAID → …'], ['table', 'Transition table', 'grid', 'EnumMap<S, EnumSet<S>>'], ['strat', 'Strategy enum', 'gear', 'behaviour per constant']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'STATE', c: ['Order#1 { status = PAID, history = [NEW->PAID] }', 'NEXT: PAID → [SHIPPED, CANCELLED]'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why do `boolean paid, shipped, cancelled` flags produce impossible orders?',
      p: ['A first version of an order often tracks its progress with flags: `paid`, `shipped`, `cancelled`, `delivered`. Four booleans allow sixteen combinations, and most of them are nonsense: shipped but not paid, cancelled and delivered. Every method has to check several flags in the right order, and a single forgotten check lets an order jump from “new” straight to “delivered”. A `String status` is no better: `"Shipped"`, `"SHIPPED"` and `"shiped"` are all valid strings.',
        'The underlying model is a **finite state machine**: an order is in exactly one state at a time, and only some moves between states are legal. Java enums are an excellent fit, because the set of states is fixed and known at compile time. This lesson builds the same lifecycle three ways, makes illegal moves fail fast, and then uses enums as interchangeable **strategies**.'],
      c: ['key', 'If an object moves through a fixed set of phases, model the phase as one enum field, not as several flags.'], bad: ['ctx'], note: 'paid=false, shipped=true, cancelled=true   // 4 flags → 16 combinations, 5 legal', m: ['16', '?', 'many'] },
    { tag: 'THEORY', n: 'FSM vocabulary', h: 'Theory: states, events, transitions, guards and actions',
      p: ['A finite state machine has a finite set of **states**, one **initial** state, and a set of **transitions**, each saying “in state A, on event E, move to state B”. A **guard** is an extra condition on a transition (“ship only if the address is verified”), and an **action** is work done while moving (send an email, write a history row). States with no outgoing transitions are **terminal**: `DELIVERED` and `CANCELLED` in our order.',
        'Draw it before coding: boxes for states, arrows labelled with events. The drawing doubles as documentation and as a test plan, because every arrow is a legal move to test and every missing arrow is an illegal move that must be rejected. Two questions decide the design: does the next state depend only on the current state and the event (pure transition function), and where does the current state live?'],
      table: [['From', 'Event', 'To'], ['NEW', 'pay', 'PAID'], ['NEW / PAID', 'cancel', 'CANCELLED'], ['PAID', 'ship', 'SHIPPED'], ['SHIPPED', 'deliver', 'DELIVERED'], ['DELIVERED, CANCELLED', 'anything', '(terminal: rejected)']],
      c: ['tip', 'Every arrow in the diagram is a test case, and so is every arrow that is missing.'], on: ['state'], f: [['state', 'table', 'good', 'drawn as']], note: 'NEW --pay--> PAID --ship--> SHIPPED --deliver--> DELIVERED   ·   NEW|PAID --cancel--> CANCELLED', m: ['5', '5', '—'] },
    { tag: 'CONCEPT', n: 'Switch version', h: 'Version 1: a transition function as a switch expression',
      p: ['The most direct encoding is one method that takes the current state and an event and returns the next state: `Status next(Event e) { return switch (this) { case NEW -> switch (e) { case PAY -> PAID; case CANCEL -> CANCELLED; default -> throw illegal(e); }; … }; }`. Because the outer `switch` is an expression over the enum, the compiler insists that every state is covered, so adding a state without deciding its transitions does not compile.',
        'This works well for small machines and keeps the whole diagram readable in one place. It grows awkward when there are many events, because each state needs an inner switch, and the `default -> throw` arms are easy to get subtly wrong. It is also code, not data: you cannot print the transition table, validate it, or render it as a diagram without parsing source.'],
      c: ['tip', 'A switch expression over all states gives a compile error when a new state has no transitions yet.'], on: ['state'], note: 'return switch (this) { case NEW -> …; case PAID -> …; case SHIPPED -> …; case DELIVERED, CANCELLED -> throw … };', m: ['5', '5', '1'] },
    { tag: 'CONCEPT', n: 'Constant bodies', h: 'Version 2: each state decides its own next state',
      p: ['With constant-specific methods, each state carries its own transition logic: `LOCKED { Turnstile on(Event e) { return e == COIN ? UNLOCKED : LOCKED; } }`. An `abstract Turnstile on(Event e)` on the enum forces every state to implement it. This is the enum form of the **State pattern**: behaviour that differs per state is moved into the state itself, and the context just calls `state = state.on(event)`.',
        'A constant body may refer to another constant (`UNLOCKED`) because by the time `on` runs, class initialisation has finished. What it may not do is store per-object data: `LOCKED` is a single shared instance, so the coin count of one turnstile cannot live there. Keep counters and timestamps in the context object, and pass them in as arguments if a state needs them for a guard.'],
      c: ['key', 'Each constant body is a tiny state class; the abstract method makes forgetting a state impossible.'], on: ['state'], o: { mem: { c: ['Turnstile.LOCKED → Turnstile$1 { on(COIN) = UNLOCKED }', 'Turnstile.UNLOCKED → Turnstile$2 { on(PUSH) = LOCKED }'], hl: [0] } }, note: 'LOCKED { Turnstile on(Event e) { return e == Event.COIN ? UNLOCKED : LOCKED; } }', m: ['2', '4', '0'] },
    { tag: 'CONCEPT', n: 'Table version', h: 'Version 3: the transitions as data in an `EnumMap`',
      p: ['The data-driven version stores the diagram itself: `Map<Status, Set<Status>> NEXT = new EnumMap<>(Status.class)`, filled in a `static` block placed after the constants, with `NEXT.put(NEW, EnumSet.of(PAID, CANCELLED))` and so on. `canMoveTo(to)` is then `NEXT.get(this).contains(to)`: an array lookup followed by a bit test. Terminal states map to `EnumSet.noneOf(Status.class)`.',
        'Because the table is data, the static block can also **validate** it (every state has an entry, no transition leaves a terminal state) and fail at class load time if someone edits it wrongly. You can print it for documentation, expose it to a UI that greys out invalid buttons, or derive an event table, `EnumMap<Status, EnumMap<Event, Status>>`, when events rather than target states drive the machine.'],
      c: ['key', 'An `EnumMap<State, EnumSet<State>>` is a fast, printable, self-validating transition table.'], on: ['table', 'state'], f: [['state', 'table', 'good', 'NEXT.get(this)']], o: { mem: { c: ['NEXT = { NEW → [PAID, CANCELLED], PAID → [SHIPPED, CANCELLED], SHIPPED → [DELIVERED], DELIVERED → [], CANCELLED → [] }'], hl: [0] } }, note: 'NEXT.put(NEW, EnumSet.of(PAID, CANCELLED));   boolean canMoveTo(Status to) { return NEXT.get(this).contains(to); }', m: ['5', '5', '0'] },
    { tag: 'PROBLEM', n: 'Illegal moves', h: 'Reject illegal transitions loudly, and keep state in the context',
      p: ['The enum describes what is legal; the **context** object (`Order`) holds the current state and enforces it: `void moveTo(Status to) { if (!status.canMoveTo(to)) throw new IllegalStateException(status + " -> " + to + " not allowed"); history.add(…); status = to; }`. `IllegalStateException` is the right type: the argument is fine, but the object is in the wrong state for it. Check first, then change, so a rejected call leaves the order untouched.',
        'Never put the current state in a static field or on the enum constant: there is one `PAID` constant for every order in the JVM. When orders are shared between threads, make the check-and-set atomic, with `synchronized` on `moveTo` or an `AtomicReference<Status>` updated by `compareAndSet`. In a database, the same rule becomes an optimistic `UPDATE orders SET status = ? WHERE id = ? AND status = ?` that checks one row changed.'],
      c: ['warn', 'Check the transition, then mutate: a rejected move must leave the context exactly as it was.'], bad: ['table'], on: ['ctx'], f: [['ctx', 'table', 'bad', 'SHIPPED → CANCELLED?']], o: { mem: { c: ['Order#1 { status = SHIPPED }', 'moveTo(CANCELLED) → IllegalStateException; status still SHIPPED'], hl: [1] } }, note: 'if (!status.canMoveTo(to)) throw new IllegalStateException(status + " -> " + to + " not allowed");', m: ['5', '5', '1'] },
    { tag: 'CONCEPT', n: 'Strategy enum', h: 'Enums as strategies: one constant per algorithm',
      p: ['The **Strategy** pattern swaps an algorithm behind a common interface. When the set of algorithms is fixed, an enum is the most compact way to write it: `enum Shipping { STANDARD, EXPRESS, FREE }`, each computing a cost. Callers hold a `Shipping` value, store it by name, and call `shipping.cost(kg)`. Adding a new strategy is a one-line change, and switches elsewhere are not needed.',
        'Since Java 8 the behaviour can be passed to the constructor as a lambda instead of a constant body: `STANDARD(kg -> 5 + kg), EXPRESS(kg -> 15 + 2 * kg)` with a `private final IntUnaryOperator cost` field. This avoids generating one anonymous class per constant and reads like a table. Prefer constant bodies when the behaviour spans several methods or needs helper code; prefer lambdas for one short formula.'],
      c: ['tip', 'One-formula strategies read best as lambdas passed to the enum constructor.'], on: ['strat'], o: { mem: { c: ['Shipping.STANDARD { cost = kg -> 5 + kg }', 'Shipping.EXPRESS { cost = kg -> 15 + 2 * kg }'], hl: [0] } }, note: 'STANDARD(kg -> 5 + kg), EXPRESS(kg -> 15 + 2 * kg), FREE(kg -> 0);', v: 'Java 8: lambdas', m: ['3', '0', '0'] },
    { tag: 'CONCEPT', n: 'Nested strategy', h: 'The strategy-enum pattern: delegate to a private nested enum',
      p: ['*Effective Java* (item 34) shows `PayrollDay`: seven days, but only two pay rules, weekday and weekend overtime. A `switch (this)` inside `PayrollDay` works until someone adds a public holiday constant and forgets the switch. The fix is a private nested enum `PayType { WEEKDAY, WEEKEND }` with the overtime rules as constant bodies, and a constructor argument on each day: `SAT(PayType.WEEKEND)`.',
        'Now each day must choose its pay type when it is declared, the compiler enforces it, and the rules live in one place. This is the general shape when many outer constants share a small number of behaviours: the outer enum names the cases callers care about, the inner enum names the behaviours, and the constructor argument wires them together without any switch.'],
      c: ['key', 'Many constants sharing few behaviours: pass a nested strategy enum to each constant’s constructor.'], on: ['strat', 'state'], f: [['state', 'strat', 'good', 'delegates']], note: 'SAT(PayType.WEEKEND)   ·   int pay(int mins, int rate) { return payType.pay(mins, rate); }', m: ['7', '0', '0'] },
    { tag: 'CASE', n: 'Order lifecycle', h: 'Case: the order machine end to end',
      p: ['The code tab wires it together. `Status` holds the `EnumMap` table and answers `canMoveTo` and `isTerminal`. `Order` starts in `NEW`, moves to `PAID` and `SHIPPED`, and records each move in a history list. An attempt to cancel a shipped order throws `IllegalStateException: SHIPPED -> CANCELLED not allowed`, and the order stays `SHIPPED`. Delivering it reaches a terminal state, after which every move is rejected.',
        'Notice how little `Order` knows: it never mentions individual states except the initial one. A new rule, say “a shipped order may be returned”, is a one-line change to the table plus a new constant, and the switch-free design means no other code changes. The history list is the audit trail interviewers like to hear about: in production it is often an append-only `order_events` table.'],
      c: ['tip', 'Keep the rules in the enum, the current value in the context, and the history in an append-only log.'], on: ['ctx', 'state', 'table'], f: [['ctx', 'state', 'good', 'moveTo'], ['state', 'table', 'good', 'canMoveTo']], o: { mem: { c: ['Order#1 { status = DELIVERED, history = [NEW->PAID, PAID->SHIPPED, SHIPPED->DELIVERED] }', 'rejected: SHIPPED -> CANCELLED not allowed'], hl: [1] } }, note: 'o.moveTo(PAID); o.moveTo(SHIPPED); o.moveTo(CANCELLED) → rejected; o.moveTo(DELIVERED)', m: ['5', '5', '1'] },
    { tag: 'THEORY', n: 'Guards & actions', h: 'Theory: where guards, actions and side effects belong',
      p: ['Keep the enum **pure**: it answers “is this move legal?” and maybe “what comes next?”, with no I/O and no dependencies on services. Guards that need data (is the payment captured? is the address verified?) are evaluated by the context or a service before calling `moveTo`, or passed in as arguments. Actions such as sending emails or publishing events run after the move succeeds, so a rejected move has no side effects.',
        'This split keeps the machine trivial to unit-test: a loop over `values()` can assert every legal and illegal pair. It also matters for persistence. The database stores `status.name()`, reads it back with `valueOf`, and the rules come from code, so a migration that renames a constant must rewrite stored rows. Frameworks such as Spring Statemachine add persistence, hierarchical states and listeners, but are only worth it for large machines.'],
      c: ['key', 'Pure enum rules, guards in the context or service, actions after a successful move.'], on: ['state', 'ctx'], dim: ['strat'], note: 'service: verify guard → order.moveTo(SHIPPED) → publish OrderShipped', m: ['5', '5', '0'] },
    { tag: 'TRADE-OFF', n: 'Which design', h: 'Enum machine vs State classes vs sealed types',
      p: ['Use an **enum state machine** when states carry no data of their own and the set is fixed: order status, traffic lights, connection phases. Use the classic **State pattern** with classes when each state holds different data and rich behaviour, for example a `Connected` state with a socket and an `Idle` state with a timer. Since Java 17, a **sealed interface with records** (lesson 4) gives that design exhaustive switches too.',
        'Reach for a **library** (Spring Statemachine, a workflow engine such as Temporal or Camunda) when the machine needs persistence across restarts, timers, parallel regions, human tasks or a visual editor. Do not start there: most business lifecycles are five to ten states that an enum, an `EnumMap` and a fifty-line context class handle completely, with no framework to learn.'],
      table: [['Design', 'Good for', 'Cost'], ['Enum + switch', 'tiny machines', 'logic grows inline'], ['Enum + constant bodies', 'behaviour per state', 'no per-object data'], ['Enum + EnumMap table', 'rules as data, validation, UI', 'events need a second map'], ['Sealed interface + records', 'states with different data', 'more types'], ['Library / workflow engine', 'timers, persistence, long-running', 'framework weight']],
      c: ['tip', 'Start with an enum and a table; graduate to sealed types or a library only when states need data or durability.'], on: ['state'], dim: ['strat'], note: 'enum (no data) → sealed records (data per state) → Spring Statemachine / workflow engine (durable)', m: ['5', '5', '0'] },
    { tag: 'INTERVIEW', n: 'Design prompt', h: 'Interview: “model an elevator / ATM / order” with enums',
      p: ['Low-level design rounds often hide a state machine: a vending machine, an ATM session, an elevator, a parking ticket. Interviewers look for four things: an explicit `enum` of states instead of flags, a transition rule you can point to, illegal moves rejected with a clear exception, and the current state stored in the context object with a thread-safety story if several threads touch it.',
        'Say the diagram out loud first, list terminal states, then write `canMoveTo` or `on(event)`. Mention the trade-offs: switch vs table vs constant bodies, and when you would switch to classes or sealed records. Point out tests that loop over every pair of states. That structure fits in ten minutes and shows you design for change, not just for the happy path.'],
      c: ['key', 'States as an enum, rules in one place, illegal moves rejected, current state in the context.'], on: ['ctx', 'state', 'table'], note: 'enum VendingState { IDLE, HAS_COIN, DISPENSING, OUT_OF_STOCK }', m: ['4', '?', '0'] },
    { tag: 'RECAP', n: 'Rules', h: 'Recap: enum state machines and strategies',
      p: ['Model a fixed lifecycle as one enum field, not several flags. Encode transitions as a switch expression (small), constant-specific methods (behaviour per state), or an `EnumMap<State, EnumSet<State>>` table (rules as data, validated at class load). The context object holds the current state, checks before it mutates, throws `IllegalStateException` for illegal moves, and keeps a history.',
        'Enums also make compact strategies: constant bodies for multi-method behaviour, lambdas in the constructor for one formula, and a nested strategy enum when many constants share few behaviours. Move to sealed records when states carry different data, and to a framework only when the machine needs durability or timers.'],
      table: [['Need', 'Tool'], ['Fixed phases', '`enum Status`'], ['Transition rule', 'switch expr / constant bodies / EnumMap table'], ['Illegal move', '`IllegalStateException`, no change'], ['Current state', 'field on the context, atomic if shared'], ['Strategy', 'constant bodies or `IntUnaryOperator` lambdas'], ['Shared behaviour', 'nested private strategy enum'], ['States with data', 'sealed interface + records']],
      c: ['key', 'The enum owns the rules, the context owns the value, and nothing else needs a switch.'], on: ['ctx', 'state', 'table', 'strat'], note: 'state = state.on(event)   ·   if (!status.canMoveTo(to)) throw new IllegalStateException(…)', m: ['5', '5', '1'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'Order lifecycle: EnumMap transition table, context object, illegal move rejected.', src: `import java.util.*;

enum Status {
    NEW, PAID, SHIPPED, DELIVERED, CANCELLED;

    private static final Map<Status, Set<Status>> NEXT = new EnumMap<>(Status.class);
    static {                                       // runs after all constants exist
        NEXT.put(NEW, EnumSet.of(PAID, CANCELLED));
        NEXT.put(PAID, EnumSet.of(SHIPPED, CANCELLED));
        NEXT.put(SHIPPED, EnumSet.of(DELIVERED));
        NEXT.put(DELIVERED, EnumSet.noneOf(Status.class));
        NEXT.put(CANCELLED, EnumSet.noneOf(Status.class));
        if (NEXT.size() != values().length) throw new IllegalStateException("missing state");
    }

    boolean canMoveTo(Status to) { return NEXT.get(this).contains(to); }
    boolean isTerminal() { return NEXT.get(this).isEmpty(); }
    Set<Status> next() { return Collections.unmodifiableSet(NEXT.get(this)); }
}

class Order {
    private Status status = Status.NEW;
    private final List<String> history = new ArrayList<>();

    void moveTo(Status to) {
        if (!status.canMoveTo(to))                 // check first, then change
            throw new IllegalStateException(status + " -> " + to + " not allowed");
        history.add(status + "->" + to);
        status = to;
    }
    Status status() { return status; }
    List<String> history() { return history; }
}

public class Main {
    public static void main(String[] args) {
        for (Status s : Status.values())
            System.out.println(s + " -> " + s.next() + (s.isTerminal() ? " (terminal)" : ""));

        Order o = new Order();
        o.moveTo(Status.PAID);
        o.moveTo(Status.SHIPPED);
        try {
            o.moveTo(Status.CANCELLED);
        } catch (IllegalStateException e) {
            System.out.println("rejected: " + e.getMessage() + ", still " + o.status());
        }
        o.moveTo(Status.DELIVERED);
        System.out.println(o.status() + " " + o.history());
    }
}`, out: `NEW -> [PAID, CANCELLED]
PAID -> [SHIPPED, CANCELLED]
SHIPPED -> [DELIVERED]
DELIVERED -> [] (terminal)
CANCELLED -> [] (terminal)
rejected: SHIPPED -> CANCELLED not allowed, still SHIPPED
DELIVERED [NEW->PAID, PAID->SHIPPED, SHIPPED->DELIVERED]` },
  codes: [
    { title: 'JAVA', name: 'Main.java', note: 'A turnstile with constant bodies, lambda strategies, and the nested strategy enum.', src: `import java.util.*;
import java.util.function.*;

enum Event { COIN, PUSH }

enum Turnstile {
    LOCKED   { Turnstile on(Event e) { return e == Event.COIN ? UNLOCKED : LOCKED; } },
    UNLOCKED { Turnstile on(Event e) { return e == Event.PUSH ? LOCKED : UNLOCKED; } };
    abstract Turnstile on(Event e);
}

enum Shipping {
    STANDARD(kg -> 5 + kg), EXPRESS(kg -> 15 + 2 * kg), FREE(kg -> 0);
    private final IntUnaryOperator cost;
    Shipping(IntUnaryOperator cost) { this.cost = cost; }
    int cost(int kg) { return cost.applyAsInt(kg); }
}

enum PayrollDay {
    MON(PayType.WEEKDAY), TUE(PayType.WEEKDAY), WED(PayType.WEEKDAY), THU(PayType.WEEKDAY),
    FRI(PayType.WEEKDAY), SAT(PayType.WEEKEND), SUN(PayType.WEEKEND);

    private final PayType payType;
    PayrollDay(PayType payType) { this.payType = payType; }
    int pay(int minutes, int rate) { return payType.pay(minutes, rate); }

    private enum PayType {                        // the strategy: two rules for seven days
        WEEKDAY { int overtime(int m, int r) { return m <= 480 ? 0 : (m - 480) * r / 2; } },
        WEEKEND { int overtime(int m, int r) { return m * r / 2; } };
        abstract int overtime(int minutes, int rate);
        int pay(int m, int r) { return m * r + overtime(m, r); }
    }
}

public class Main {
    public static void main(String[] args) {
        Turnstile t = Turnstile.LOCKED;
        for (Event e : List.of(Event.PUSH, Event.COIN, Event.COIN, Event.PUSH, Event.PUSH)) {
            t = t.on(e);
            System.out.print(e + "->" + t + " ");
        }
        System.out.println();

        for (Shipping s : Shipping.values()) System.out.print(s + "=" + s.cost(3) + " ");
        System.out.println();

        System.out.println("FRI 540 min: " + PayrollDay.FRI.pay(540, 2) + ", SAT 60 min: " + PayrollDay.SAT.pay(60, 2));
    }
}`, out: `PUSH->LOCKED COIN->UNLOCKED COIN->UNLOCKED PUSH->LOCKED PUSH->LOCKED 
STANDARD=8 EXPRESS=21 FREE=0 
FRI 540 min: 1140, SAT 60 min: 180` },
  ],
  quiz: [
    ['Where should the current state of an order live?', ['In a static field of the enum', 'In a field of the Order object', 'On the enum constant'], 1, 'Constants are shared by every order; the context holds its own state.'],
    ['Which exception fits “cannot ship a cancelled order”?', ['IllegalArgumentException', 'IllegalStateException', 'UnsupportedOperationException'], 1, 'The argument is valid; the object is in the wrong state.'],
    ['What is a good transition table type?', ['HashMap<String, List<String>>', 'EnumMap<Status, EnumSet<Status>>', 'int[][] indexed by ordinal'], 1, 'Type-safe, fast, ordered, and safe against reordering.'],
  ],
  cheat: ['Fixed lifecycle → one enum field, never several boolean flags.', 'Transitions: switch expression (small), constant bodies `on(event)`, or EnumMap<S, EnumSet<S>> table.', 'Fill and validate the table in a static block after the constants.', 'Context holds the state; check, then change; IllegalStateException for illegal moves.', 'Shared across threads: synchronized moveTo, AtomicReference CAS, or SQL `WHERE status = ?`.', 'Strategy enum: constant bodies or a lambda per constant (IntUnaryOperator).', 'Many constants, few behaviours: nested private strategy enum passed to the constructor.', 'States with different data → sealed interface + records; durable/timers → library.'],
}),
'records': lesson({
  min: 24, v: 'Java 16',
  learn: ['List exactly what javac generates for a record: fields, canonical constructor, accessors, `equals`, `hashCode`, `toString`', 'Validate and normalise in a compact canonical constructor, and delegate extra constructors to `this(…)`', 'Explain record equality, including `double` components and array components', 'Make records deeply immutable with defensive copies such as `List.copyOf`', 'State the restrictions (no instance fields, no `extends`, implicitly final) and use local and generic records', 'Decide between a record, a class, Lombok and a JPA entity'],
  met: ['Components', 'Lines', 'Mutable'],
  boxes: [['src', 'record Point(int x, int y)', 'code', 'one line'], ['gen', 'Generated members', 'gear', 'ctor, accessors, equals…'], ['rec', 'final class Point', 'layers', 'extends java.lang.Record'], ['use', 'Callers', 'user', 'p.x(), equals, sets, maps']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'HEAP', c: ['Point#1 { final x=3, final y=4 }', 'Point#2 { final x=3, final y=4 }   // equals #1, not ==', 'Team#1 { name="core", members=ImmutableList[ann, bob] }'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why does a two-field value class take fifty lines, and what does `record` remove?',
      p: ['A correct immutable `Point` class needs private final fields, a constructor, two getters, `equals` that checks the type and both fields, a `hashCode` consistent with it, and a readable `toString`. That is about fifty lines, and every line is a chance for a bug: a `hashCode` that forgets a field, an `equals` that uses `==` on a `String`. Worse, adding a third field means editing four methods by hand.',
        'A **record**, final since Java 16 (JEP 395), declares the same thing in one line: `record Point(int x, int y) {}`. The header lists the **components**; the compiler derives everything else from them, consistently. Records are “transparent carriers for immutable data”: their state is exactly their components, nothing hidden. This lesson covers what is generated, how to customise it, and where records stop being the right tool.'],
      c: ['key', 'A record is a class whose state is exactly the components in its header; the compiler writes the boilerplate.'], on: ['src'], dim: ['gen'], note: 'record Point(int x, int y) {}   // ≈ 50 lines of hand-written class', v: 'Java 16 (JEP 395)', m: ['2', '1', '0'] },
    { tag: 'THEORY', n: 'What is generated', h: 'Theory: the members javac derives from the header',
      p: ['For `record Point(int x, int y)` the compiler produces `final class Point extends java.lang.Record` with: a `private final` field per component; a **canonical constructor** `Point(int x, int y)` that assigns them; a public **accessor** per component named exactly like it, `x()` and `y()`, not `getX()`; and `equals`, `hashCode` and `toString` built from all components. `toString` prints `Point[x=3, y=4]`.',
        'The three object methods are not ordinary generated code: javac emits an `invokedynamic` call to `java.lang.runtime.ObjectMethods`, which builds the implementation at first use. That keeps class files small and lets the JDK improve the implementation later. You may still write any of these members yourself; an explicit accessor must be `public`, return the component type and take no parameters.'],
      table: [['Member', 'Generated as'], ['fields', '`private final int x, y`'], ['canonical ctor', '`Point(int x, int y)` assigns all fields'], ['accessors', '`public int x()`, `public int y()`'], ['equals', 'same record class and every component equal'], ['hashCode', 'combination of component hash codes'], ['toString', '`Point[x=3, y=4]`']],
      c: ['key', 'Accessors are `x()`, not `getX()`: frameworks that look for getters needed updates for records.'], on: ['src', 'gen', 'rec'], f: [['src', 'gen', 'good', 'javac'], ['gen', 'rec', 'good', 'members']], note: 'javap Point → final class Point extends java.lang.Record { private final int x; public int x(); … }', m: ['2', '1', '0'] },
    { tag: 'CONCEPT', n: 'Compact ctor', h: 'The compact canonical constructor validates and normalises',
      p: ['Most records need checks: a `Range` with `lo > hi` should never exist. Write a **compact canonical constructor**, the record name with no parameter list: `Range { if (lo > hi) throw new IllegalArgumentException(…); }`. Inside it, `lo` and `hi` are the constructor parameters. After your code runs, the compiler assigns `this.lo = lo; this.hi = hi;` automatically.',
        'Because the parameters are assigned at the end, you can **normalise** by reassigning them: `name = name.strip();` stores the stripped value. What you may not do is assign the fields yourself (`this.lo = lo` is a compile error in a compact constructor), or `return` early. If you need full control, write the explicit canonical form `Range(int lo, int hi) { … this.lo = lo; this.hi = hi; }`, which must assign every field.'],
      c: ['tip', 'Put validation and normalisation in the compact constructor; reassign the parameter, never the field.'], on: ['gen'], bad: [], o: { mem: { c: ['new Range(5, 1) → compact ctor: lo > hi → IllegalArgumentException', 'no Range object ever exists with lo > hi'], hl: [0] } }, note: 'record Range(int lo, int hi) { Range { if (lo > hi) throw new IllegalArgumentException("lo > hi"); } }', m: ['2', '3', '0'] },
    { tag: 'CONCEPT', n: 'More ctors', h: 'Other constructors must delegate to the canonical one',
      p: ['A record may declare additional constructors, but each must start with `this(…)` that ends up at the canonical constructor: `Range(int single) { this(single, single); }`. This guarantees that every instance passes through the same validation, so the invariant cannot be bypassed. There is no way to create a record without running its canonical constructor, not even through deserialisation, which also calls it.',
        'Static factory methods are often clearer than extra constructors because they have names: `static Range of(int lo, int hi)`, `static Range empty()`, `static Point origin()`. Records may declare **static** fields and methods freely, so a cached constant such as `static final Point ORIGIN = new Point(0, 0)` is fine. Instance methods are allowed too, so behaviour derived from the components, like `length()` or `dist()`, belongs on the record.'],
      c: ['key', 'Every record instance is created by the canonical constructor, so its checks cannot be skipped.'], on: ['gen', 'use'], f: [['use', 'gen', 'good', 'this(…)']], note: 'Range(int single) { this(single, single); }   ·   static Range empty() { return new Range(0, 0); }', m: ['2', '4', '0'] },
    { tag: 'CONCEPT', n: 'Equality', h: 'Record equality is component-wise, with two traps',
      p: ['`equals` returns true when the other object is the same record class and every component is equal: reference components with `Objects.equals`, primitives with the wrapper’s `compare` method. So `new Point(3, 4).equals(new Point(3, 4))` is true while `==` is false: they are two objects. `hashCode` is consistent with that, which makes records ideal **keys** in `HashMap` and elements of `HashSet`.',
        'Two consequences surprise people. A `double` component compares with `Double.compare`, so `new D(0.0).equals(new D(-0.0))` is **false** although `0.0 == -0.0` is true, and `NaN` equals `NaN`. An **array** component compares by reference, because arrays inherit `Object.equals`: two records holding equal-content arrays are not equal, and `toString` prints `[I@1b6d3586`. Prefer `List` components, or override `equals`, `hashCode` and `toString` together using `Arrays.equals`.'],
      c: ['warn', 'Array components break record equality and toString; use a List or override all three methods.'], on: ['use'], bad: ['gen'], o: { mem: { c: ['Point#1 { x=3, y=4 }  equals  Point#2 { x=3, y=4 }  → true', 'Point#1 == Point#2 → false', 'Arr { a=int[]#7 } equals Arr { a=int[]#8 } → false (array identity)'], hl: [2] } }, note: 'new D(0.0).equals(new D(-0.0)) → false   ·   new Arr(new int[]{1}).equals(new Arr(new int[]{1})) → false', m: ['2', '1', '1'] },
    { tag: 'PROBLEM', n: 'Shallow', h: 'Records are only shallowly immutable',
      p: ['The fields of a record are `final`, but `final` freezes the reference, not the object it points to. `record Team(String name, List<String> members)` built from an `ArrayList` keeps a reference to the caller’s list: if the caller later adds `"eve"`, the team changes, and anyone calling `team.members().add(…)` changes it too. Its `hashCode` changes with it, which corrupts any `HashSet` that already holds the team.',
        'Fix it in the compact constructor: `members = List.copyOf(members);`. `List.copyOf` makes an unmodifiable copy (and returns the same list if it is already an unmodifiable `List.of` result), and it rejects null elements. The accessor can then return the field directly. Do the same with `Set.copyOf` and `Map.copyOf`, and clone arrays both in the constructor and in an overridden accessor.'],
      c: ['warn', '`final` fields do not make a mutable component immutable: copy collections with `List.copyOf` in the compact constructor.'], bad: ['use'], on: ['gen'], o: { mem: { c: ['caller: names → ArrayList#5 [ann, bob, eve]', 'Team#1 { members = ImmutableList#6 [ann, bob] }   // copied in the ctor'], hl: [1] } }, note: 'Team { name = name.strip(); members = List.copyOf(members); }', m: ['2', '2', '1'] },
    { tag: 'THEORY', n: 'Restrictions', h: 'Theory: what a record may not do',
      p: ['A record is implicitly `final` and implicitly extends `java.lang.Record`, so it cannot extend another class and cannot be extended. It may not declare **instance fields** beyond its components (static fields are fine) and may not have instance initialiser blocks, so its state really is its header. It may not declare `native` methods. The component fields are always `private final`, and javac rejects an assignment to them outside the constructor.',
        'Everything else is allowed: implementing interfaces (`record Point(int x, int y) implements Comparable<Point>`), generics (`record Pair<A, B>(A first, B second)`), static and instance methods, nested types, and annotations on components, which javac propagates to the field, accessor and constructor parameter where the annotation’s target allows. A nested record is implicitly `static`, so it never holds a hidden reference to an outer instance.'],
      table: [['Allowed', 'Not allowed'], ['implements interfaces', 'extends a class'], ['static fields and methods', 'instance fields beyond components'], ['instance methods, overriding accessors', 'instance initialiser blocks'], ['generics, nested types, annotations', 'assigning component fields after construction'], ['extra ctors delegating to this(…)', 'being extended (implicitly final)']],
      c: ['key', 'No extra instance fields and no `extends`: a record’s state is its header and nothing else.'], on: ['rec'], note: 'record Pair<A, B>(A first, B second) implements Comparable<Pair<A, B>> { … }', m: ['2', '1', '0'] },
    { tag: 'CONCEPT', n: 'Local records', h: 'Local records: a named tuple inside one method',
      p: ['Java 16 also allows records, enums and interfaces to be declared **locally**, inside a method body. That is perfect for an intermediate value in a stream pipeline: `record Score(String who, int pts) {}` declared inside `main`, then `.map(a -> new Score(a[0], Integer.parseInt(a[1])))` and `.sorted(Comparator.comparingInt(Score::pts).reversed())`. You get named fields and a readable `toString` instead of `Map.Entry` or `Object[]`.',
        'Local records are implicitly `static`: they cannot capture local variables or the enclosing instance, which keeps them simple data carriers. They are visible only inside the method, so they never leak into a public API. The same rule makes nested records in a class safe to use as keys and DTOs without accidentally holding the outer object alive.'],
      c: ['tip', 'Need a tuple inside one method? Declare a local record instead of using `Map.Entry` or `Object[]`.'], on: ['src', 'use'], o: { mem: { c: ['Score#1 { who="bob", pts=9 }', 'Score#2 { who="ann", pts=7 }', 'Score#3 { who="cy", pts=4 }'], hl: [0] } }, note: 'record Score(String who, int pts) {}   // declared inside main', v: 'Java 16: local records, enums, interfaces', m: ['2', '1', '0'] },
    { tag: 'CONCEPT', n: 'Withers & behaviour', h: 'Records with behaviour, interfaces and “withers”',
      p: ['Records are not just bags of data. Put derived values and domain logic on them: `double dist()`, `boolean contains(int v)`, `Money plus(Money other)`. They can implement interfaces, so `record Circle(double r) implements Shape` works, which is the basis of sealed hierarchies in the next lesson. Method references to accessors read naturally in streams: `Comparator.comparing(Point::x).thenComparing(Point::y)`.',
        'Because records are immutable, “changing” one means creating a new one. Write small **wither** methods for the components that change often: `Point withX(int nx) { return new Point(nx, y); }`. They pass through the canonical constructor, so validation still applies. A built-in `with` expression for records has been proposed (JEP 468, “derived record creation”), but hand-written withers are the portable way today.'],
      c: ['tip', 'Withers (`withX`) give immutable updates and still run the canonical constructor’s checks.'], on: ['rec', 'use'], note: 'Point withX(int nx) { return new Point(nx, y); }   ·   Comparator.comparing(Point::x)', m: ['2', '1', '0'] },
    { tag: 'CASE', n: 'Where records fit', h: 'Case: DTOs, keys, multiple return values, events',
      p: ['Records shine as **DTOs** at API boundaries (Spring MVC and Jackson 2.12+ bind JSON to records through the canonical constructor), as **composite map keys** (`Map<Pair<String, LocalDate>, Integer>`), as **multiple return values** (`record MinMax(int min, int max)`), as immutable **events and messages**, and as **query projections** (`select new com.app.CityCount(c.name, count(*))` in JPQL, or Spring Data interface/record projections).',
        'Records are a poor fit for **JPA entities**. Hibernate needs a no-arg constructor, non-final fields it can set, and often a subclass proxy for lazy loading; records offer none of these. Serialisation of records is safer than for classes: Java serialisation always reconstructs them through the canonical constructor, so the compact constructor’s checks run on untrusted input too, closing a classic deserialisation hole.'],
      c: ['key', 'Records: yes for DTOs, keys, events and projections; no for JPA entities.'], on: ['use'], note: 'record OrderDto(long id, String status) {}   ·   @Entity class Order { … }   // stays a class', m: ['2', '1', '0'] },
    { tag: 'TRADE-OFF', n: 'Record or class', h: 'Record vs class vs Lombok',
      p: ['A record commits you to its representation: the components are the public API, because every one gets a public accessor and takes part in `equals`. Adding, removing or reordering a component changes the canonical constructor and breaks every caller and every pattern that deconstructs it. Choose a regular class when the internal representation should stay hidden, when the object is mutable, or when you need inheritance.',
        'Lombok’s `@Value` generates similar code for a class and keeps `getX()` naming, `@Builder` and `@With` support, which matters for large objects with many optional fields. Records need no annotation processor, are understood by the language (patterns, serialisation) and by every tool. A practical rule: record for small, transparent values; class (possibly Lombok) for entities, mutable objects and types with hidden representation.'],
      table: [['Need', 'Pick'], ['Small immutable value, transparent', 'record'], ['Mutable state, lifecycle', 'class'], ['JPA entity', 'class'], ['Many optional fields, builder', 'class + builder (or Lombok)'], ['Hidden representation', 'class'], ['Deconstruction in patterns', 'record']],
      c: ['tip', 'Components are a public contract: pick a record only when you are happy to publish the exact state.'], on: ['src'], dim: ['use'], note: 'record = transparent value   ·   class = encapsulated representation', m: ['2', '1', '0'] },
    { tag: 'VERSION', n: 'History', h: 'From preview to patterns: the record timeline',
      p: ['Records arrived as a preview in Java 14 (JEP 359), a second preview in Java 15 (JEP 384) that added local records, enums and interfaces, and became final in **Java 16** (JEP 395), which also allowed static members in inner classes. `java.lang.Class` gained `isRecord()` and `getRecordComponents()`, so frameworks can discover the components by reflection in declaration order.',
        'Java 21 added **record patterns** (JEP 440): `if (obj instanceof Point(int x, int y))` deconstructs a record in one step, and patterns nest. Together with sealed interfaces (Java 17) and pattern matching for switch (Java 21) they make records the building block of algebraic data types, covered in the next two lessons. Records compiled with `--release 16` or later run on every newer JVM.'],
      c: ['key', 'Java 16 final; Java 21 adds record patterns that deconstruct them.'], on: ['rec'], v: 'Java 14 preview · 16 final · 21 record patterns', note: 'Point.class.isRecord() → true   ·   getRecordComponents() → [x, y]', m: ['2', '1', '0'] },
    { tag: 'RECAP', n: 'Rules', h: 'Recap: record rules',
      p: ['A record is a final class extending `Record` whose state is its components: private final fields, a canonical constructor, `x()` accessors, and `equals`/`hashCode`/`toString` over all components. Validate and normalise in the compact constructor by reassigning parameters; make other constructors delegate with `this(…)`. Copy mutable components with `List.copyOf` and avoid array components.',
        'No extra instance fields, no `extends`, implicitly final; interfaces, generics, static members, methods and local records are fine. Use records for DTOs, keys, return values, events and projections; keep classes for entities, mutable objects and hidden representations. Record patterns (Java 21) deconstruct them.'],
      table: [['Rule', 'Detail'], ['Generated', 'fields, canonical ctor, x(), equals, hashCode, toString'], ['Compact ctor', 'validate, reassign params; fields assigned after'], ['Other ctors', 'must call this(…)'], ['Equality', 'component-wise; double via Double.compare; arrays by reference'], ['Immutability', 'shallow: List.copyOf in the ctor'], ['Restrictions', 'final, no extends, no instance fields'], ['Not for', 'JPA entities, mutable objects']],
      c: ['key', 'Records are transparent, shallowly immutable carriers: validate in the compact constructor and copy what is mutable.'], on: ['src', 'gen', 'rec', 'use'], note: 'record Range(int lo, int hi) { Range { if (lo > hi) throw …; } }', m: ['2', '1', '0'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'Generated members, compact constructor, delegation, defensive copy, local record.', src: `import java.util.*;
import java.util.stream.*;

record Point(int x, int y) {
    static final Point ORIGIN = new Point(0, 0);
    Point withX(int nx) { return new Point(nx, y); }
    double dist() { return Math.sqrt(x * x + y * y); }
}

record Range(int lo, int hi) {
    Range {                                        // compact canonical constructor
        if (lo > hi) throw new IllegalArgumentException("lo > hi: " + lo + " > " + hi);
    }
    Range(int single) { this(single, single); }   // must delegate to the canonical one
    int length() { return hi - lo; }
}

record Team(String name, List<String> members) {
    Team {
        name = name.strip();                       // normalise: reassign the parameter
        members = List.copyOf(members);            // defensive, unmodifiable copy
    }
}

public class Main {
    public static void main(String[] args) {
        Point p = new Point(3, 4);
        System.out.println(p + " x=" + p.x() + " dist=" + p.dist() + " " + p.withX(0));
        Point q = new Point(3, 4);
        System.out.println(p.equals(q) + " " + (p == q) + " " + (p.hashCode() == q.hashCode()));
        System.out.println(new HashSet<>(List.of(p, Point.ORIGIN)).contains(q));

        System.out.println(new Range(7) + " len=" + new Range(2, 9).length());
        try {
            new Range(5, 1);
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }

        List<String> names = new ArrayList<>(List.of("ann", "bob"));
        Team t = new Team("  core ", names);
        names.add("eve");                          // does not reach the record
        System.out.println(t);
        try {
            t.members().add("x");
        } catch (UnsupportedOperationException e) {
            System.out.println("members are read-only");
        }

        record Score(String who, int pts) {}       // local record
        List<Score> ranked = Stream.of("ann:7", "bob:9", "cy:4")
            .map(s -> s.split(":"))
            .map(a -> new Score(a[0], Integer.parseInt(a[1])))
            .sorted(Comparator.comparingInt(Score::pts).reversed())
            .toList();
        System.out.println(ranked);
    }
}`, out: `Point[x=3, y=4] x=3 dist=5.0 Point[x=0, y=4]
true false true
true
Range[lo=7, hi=7] len=7
lo > hi: 5 > 1
Team[name=core, members=[ann, bob]]
members are read-only
[Score[who=bob, pts=9], Score[who=ann, pts=7], Score[who=cy, pts=4]]` },
  codes: [
    { title: 'JAVA', name: 'Main.java', note: 'Equality traps (double, arrays) and records seen through reflection.', src: `import java.lang.reflect.*;
import java.util.*;

record D(double v) {}
record Arr(int[] a) {}
record Pair<A, B>(A first, B second) {}

public class Main {
    public static void main(String[] args) {
        System.out.println((0.0 == -0.0) + " " + new D(0.0).equals(new D(-0.0)));
        System.out.println((Double.NaN == Double.NaN) + " " + new D(Double.NaN).equals(new D(Double.NaN)));

        int[] xs = {1, 2};
        System.out.println(new Arr(xs).equals(new Arr(new int[] {1, 2})) + " " + new Arr(xs).equals(new Arr(xs)));

        Pair<String, Integer> p = new Pair<>("age", 42);
        System.out.println(p + " " + p.first().length());

        System.out.println(Pair.class.isRecord() + " " + Modifier.isFinal(Pair.class.getModifiers())
            + " " + Pair.class.getSuperclass().getName());
        for (RecordComponent rc : Pair.class.getRecordComponents())
            System.out.println("component " + rc.getName() + " accessor " + rc.getAccessor().getName());
    }
}`, out: `true false
false true
false true
Pair[first=age, second=42] 3
true true java.lang.Record
component first accessor first
component second accessor second` },
  ],
  quiz: [
    ['What is the accessor for component `x` of `record Point(int x, int y)`?', ['getX()', 'x()', 'the public field x'], 1, 'Record accessors are named exactly like the component.'],
    ['In a compact constructor, how do you store a trimmed name?', ['this.name = name.strip();', 'name = name.strip();', 'return new Team(name.strip());'], 1, 'Reassign the parameter; the compiler assigns the field afterwards.'],
    ['Why are records a poor fit for JPA entities?', ['They cannot have fields', 'No no-arg constructor, final fields, no proxies', 'They are not Serializable'], 1, 'Hibernate needs a no-arg ctor, settable fields and subclass proxies.'],
  ],
  cheat: ['record P(int x, int y) {} → final class extends Record: private final fields, canonical ctor, x(), equals/hashCode/toString.', 'Compact ctor `P { … }`: validate, reassign params; fields assigned after; no this.x = …', 'Extra ctors must start with this(…); static factories are fine.', 'equals: same class + components equal; double via Double.compare (0.0 ≠ -0.0, NaN = NaN); arrays by reference.', 'Shallow immutability: List.copyOf / Set.copyOf / Map.copyOf in the compact ctor.', 'No extends, no extra instance fields, implicitly final; interfaces, generics, static members OK.', 'Local records (16) are implicitly static: tuples inside one method.', 'Use for DTOs, keys, events, projections; not JPA entities. Withers: withX(…) → new record.'],
}),
'sealed-types': lesson({
  min: 24, v: 'Java 17',
  learn: ['Declare sealed classes and interfaces with `permits`, and give every permitted subtype one of `final`, `sealed` or `non-sealed`', 'State where permitted subtypes may live (same module, or same package in the unnamed module) and when `permits` can be omitted', 'Write exhaustive `switch` expressions over a sealed hierarchy with no `default`, and know what happens when a subtype is added', 'Model algebraic data types: sealed interfaces as sum types, records as product types (Shape, Expr, Result)', 'Use `non-sealed` to reopen one branch, and inspect sealing with `isSealed()` and `getPermittedSubclasses()`', 'Weigh sealed types plus switch against virtual methods (the expression problem)'],
  met: ['Subtypes', 'Switch arms', 'Defaults'],
  boxes: [['top', 'sealed interface Shape', 'shield', 'permits a fixed list'], ['subs', 'Circle · Square · Rect', 'layers', 'final / records'], ['sw', 'switch (shape)', 'route', 'exhaustive, no default'], ['ext', 'Outsiders', 'x', 'cannot implement Shape']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'CLASS FILE ATTRIBUTES', c: ['Shape: PermittedSubclasses = [Circle, Square, Rect]', 'Circle: final record, implements Shape', 'Triangle implements Shape → compile error (not permitted)'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why can’t the compiler tell you that your `instanceof` chain missed a shape?',
      p: ['Before Java 17 a type hierarchy had two settings: **open**, where any class anywhere could implement `Shape`, or **closed to everyone**, with a `final` class. Code that processes shapes with `if (s instanceof Circle) … else if (s instanceof Square) …` always needed a trailing `else throw new IllegalStateException()`, because the compiler could not know the list was complete. Adding `Triangle` later compiled cleanly and failed at run time.',
        '**Sealed types**, final in Java 17 (JEP 409), add the missing middle setting: “these subtypes, and no others”. `sealed interface Shape permits Circle, Square, Rect` tells the compiler and the JVM the complete list. The compiler can then check that a `switch` covers every case without a `default`, and adding a subtype turns every incomplete switch into a compile error. This lesson covers the rules and the modelling style they enable.'],
      c: ['key', 'Sealing makes a hierarchy closed to outsiders but open to a list you choose, so the compiler knows every case.'], on: ['top'], bad: ['sw'], note: 'if (s instanceof Circle) … else if (s instanceof Square) … else throw new IllegalStateException();', v: 'Java 17 (JEP 409)', m: ['3', '3', '1'] },
    { tag: 'THEORY', n: 'Syntax', h: 'Theory: `sealed`, `permits`, and the three modifiers for subtypes',
      p: ['`public sealed interface Shape permits Circle, Square, Rect {}` (or `sealed abstract class`) lists the only direct subtypes. Each permitted subtype must directly extend or implement the sealed type and must declare how it continues the hierarchy, with exactly one of three modifiers: `final` (no further subtypes), `sealed … permits …` (another closed list), or `non-sealed` (open again to anyone).',
        'Records and enums are implicitly `final`, so they need no modifier, which is why `record Circle(double r) implements Shape {}` is the common shape. The compiler records the list in a `PermittedSubclasses` attribute of the class file, and the **JVM enforces it** at class loading: a class that is not listed cannot extend the sealed type even if it was compiled separately or generated at run time; loading it fails with `IncompatibleClassChangeError`.'],
      table: [['Subtype modifier', 'Meaning'], ['`final`', 'leaf: no subclasses (records, enums are implicitly final)'], ['`sealed … permits`', 'closed again, with its own list'], ['`non-sealed`', 'open again: anyone may extend this branch']],
      c: ['key', 'Every permitted subtype must say `final`, `sealed` or `non-sealed`; records and enums are implicitly final.'], on: ['top', 'subs'], f: [['top', 'subs', 'good', 'permits']], note: 'sealed interface Shape permits Circle, Square, Rect {}   record Circle(double r) implements Shape {}', m: ['3', '0', '0'] },
    { tag: 'CONCEPT', n: 'Where they live', h: 'Where permitted subtypes may live, and when `permits` can be dropped',
      p: ['Permitted subtypes must be in the **same module** as the sealed type, or, if the code is in the unnamed module (the classpath), in the **same package**. This keeps the whole hierarchy under one owner: a library can seal its `Shape` and know that no user of the library can add a case. Each named subclass must be accessible to the sealed type and must actually extend it, or compilation fails.',
        'If all subtypes are declared in the **same source file** as the sealed type, you may omit `permits`, and the compiler infers the list from the file. That is common for small algebraic data types where a sealed interface and its records sit together, often nested inside it: `sealed interface Expr { record Num(int v) implements Expr {} record Add(Expr l, Expr r) implements Expr {} }`. Nested records are implicitly static, so they make tidy case types.'],
      c: ['tip', 'Small hierarchies: nest the records inside the sealed interface and omit `permits`.'], on: ['top', 'subs'], dim: ['ext'], note: 'sealed interface Expr { record Num(int v) implements Expr {} record Add(Expr l, Expr r) implements Expr {} }', m: ['3', '0', '0'] },
    { tag: 'CONCEPT', n: 'Exhaustive switch', h: 'Exhaustive switches with no `default`',
      p: ['Pattern matching for `switch` (final in Java 21) lets a case test a type and bind a variable: `case Circle c -> Math.PI * c.r() * c.r()`. When the selector is a sealed type, the compiler knows the full list, so `switch (shape) { case Circle c -> …; case Square q -> …; case Rect r -> …; }` is **exhaustive** with no `default`. Leave one case out and it does not compile: “the switch expression does not cover all possible input values”.',
        'Leaving out `default` is the point. A `default` arm would silently swallow a future `Triangle`; without it, adding `Triangle` to `permits` produces a compile error at every switch that must handle it, a free to-do list generated by the compiler. A `null` selector still throws `NullPointerException` unless you write `case null`. Exhaustive switch **statements** over sealed types are also checked, since Java 21 requires pattern switches to be exhaustive.'],
      c: ['tip', 'Do not add `default` to a switch over a sealed type: let the compiler flag new subtypes.'], on: ['sw', 'subs'], f: [['sw', 'subs', 'good', 'all 3 cases']], o: { mem: { c: ['case Circle c → π·r²', 'case Square q → side²', 'case Rect r → w·h', '(no default: Triangle would be a compile error)'], hl: [3] } }, note: 'return switch (s) { case Circle c -> …; case Square q -> …; case Rect r -> …; };', v: 'Java 21: pattern switch final', m: ['3', '3', '0'] },
    { tag: 'THEORY', n: 'ADTs', h: 'Theory: sum types and product types',
      p: ['Functional languages model data with **algebraic data types**. A **product type** combines values: a `Rect` is a width **and** a height, so the number of possible `Rect` values is the product of the possible widths and heights. In Java, records are product types. A **sum type** is a choice: a `Shape` is a `Circle` **or** a `Square` **or** a `Rect`, and its possible values are the sum of theirs. Sealed interfaces are Java’s sum types.',
        'Together they describe data precisely. `sealed interface Result<T> permits Ok, Err` with `record Ok<T>(T value)` and `record Err<T>(String error)` says a result is exactly one of two shapes, each with its own fields. Compare an enum, which is a sum of constants with the **same** fields, and a class with nullable `value` and `error` fields, which allows the impossible states “both” and “neither”.'],
      table: [['Concept', 'Java', 'Example'], ['Product type', 'record', '`record Rect(double w, double h)`'], ['Sum type', 'sealed interface', '`sealed interface Shape permits Circle, Square, Rect`'], ['Sum of constants', 'enum', '`enum Suit { HEARTS, … }`'], ['Pattern match', 'switch with type patterns', '`case Circle c -> …`']],
      c: ['key', 'Records are “and”, sealed interfaces are “or”: together they make illegal states unrepresentable.'], on: ['top', 'subs'], note: 'Result<T> = Ok(T value) | Err(String error)   ·   Shape = Circle | Square | Rect', m: ['2', '2', '0'] },
    { tag: 'CASE', n: 'Expression tree', h: 'Case: an expression evaluator in thirty lines',
      p: ['The classic ADT example is an arithmetic expression: `sealed interface Expr permits Num, Add, Mul, Neg`, with `record Add(Expr l, Expr r)`. The tree for `(2 + 3) * -4` is `new Mul(new Add(new Num(2), new Num(3)), new Neg(new Num(4)))`. An evaluator is one recursive switch: `case Num n -> n.v(); case Add a -> eval(a.l()) + eval(a.r()); …`, and a pretty-printer is another.',
        'Notice where the operations live: in separate functions, not on the records. Adding a new operation (simplify, differentiate, compile to bytecode) means one new function with one switch, and no change to the data types. Compilers, query planners, JSON trees and rule engines are written this way. Record patterns (next lesson) make these switches shorter still: `case Add(Num(var a), Num(var b)) -> new Num(a + b)`.'],
      c: ['tip', 'Data as sealed records plus functions with exhaustive switches is the standard way to write interpreters and transformers.'], on: ['sw', 'subs'], o: { mem: { c: ['Mul { l = Add { l = Num(2), r = Num(3) }, r = Neg { e = Num(4) } }', 'eval → (2 + 3) * -4 = -20'], hl: [1] } }, note: 'case Add a -> eval(a.l()) + eval(a.r());   case Neg n -> -eval(n.e());', m: ['4', '4', '0'] },
    { tag: 'CONCEPT', n: 'non-sealed', h: '`non-sealed`: reopen one branch on purpose',
      p: ['Sometimes most of a hierarchy should be closed but one branch must stay extensible, for example a `Vehicle` library with `final class Car`, `final class Truck` and a `non-sealed class Custom` that users may subclass. `non-sealed` is the only hyphenated keyword in Java. Anyone can write `class Tuk extends Custom`, and the sealed parent is unaffected: its permitted list is still `Car, Truck, Custom`.',
        'Exhaustiveness still works, because every subclass of `Custom` **is a** `Custom`: `switch (v) { case Car c -> 4; case Truck t -> 6; case Custom c -> 3; }` covers everything, including `Tuk`. What you lose is knowing the concrete classes below `Custom`, so behaviour for that branch usually comes from a method that subclasses override. `non-sealed` documents a deliberate extension point instead of leaving the whole hierarchy accidentally open.'],
      c: ['tip', 'Use `non-sealed` to mark the one branch that is a deliberate extension point.'], on: ['subs', 'ext'], f: [['ext', 'subs', 'good', 'extends Custom']], note: 'non-sealed class Custom extends Vehicle {}   class Tuk extends Custom {}   // allowed', m: ['3', '3', '0'] },
    { tag: 'PROBLEM', n: 'Adding a case', h: 'Adding a permitted subtype: compile errors now, `MatchException` later',
      p: ['Add `Triangle` to `permits` and recompile: every exhaustive `switch` over `Shape` without a `default` now fails to compile, each one pointing at code that must decide what a triangle means. This is a feature: in an open hierarchy those places would silently do the wrong thing. It is also why libraries should seal only hierarchies they truly control, because adding a case is a breaking change for every client that switches over it.',
        'If a client compiled against the old hierarchy runs with the new one without recompiling, the compiler-inserted fallback in its switch throws `MatchException` (Java 21) when it meets a `Triangle`. Old-style `instanceof` chains just fall through to their final `else`. In a single codebase built together this never happens; across independently versioned libraries, treat permitted subtypes as part of the public API.'],
      c: ['warn', 'For library authors, adding a permitted subtype is a breaking change: clients’ exhaustive switches stop compiling.'], bad: ['sw'], on: ['subs'], o: { mem: { c: ['permits Circle, Square, Rect, Triangle', 'area(Shape): switch does not cover Triangle → compile error', 'old client binary meets Triangle → MatchException'], hl: [1] } }, note: 'error: the switch expression does not cover all possible input values', v: 'Java 21: MatchException', m: ['4', '3', '0'] },
    { tag: 'THEORY', n: 'Reflection & JVM', h: 'Theory: sealing is enforced by the JVM and visible by reflection',
      p: ['Sealing is not just a compiler convention. The class file of the sealed type carries a `PermittedSubclasses` attribute; when the JVM loads a class whose superclass or superinterface is sealed, it checks that the class is in that list and in the same module, and throws `IncompatibleClassChangeError` otherwise. So bytecode generators, proxies and mocking tools cannot sneak in a new subtype either.',
        'Reflection exposes it: `Shape.class.isSealed()` returns `true` and `getPermittedSubclasses()` returns the `Class` objects for `Circle`, `Square` and `Rect` (the Java 15 preview had `permittedSubclasses()` returning `ClassDesc[]` instead). Frameworks use this, for example JSON libraries can discover subtypes for polymorphic deserialisation without a hand-written list. A `java.lang.reflect.Proxy` can never implement a sealed interface.'],
      c: ['key', 'The JVM checks `PermittedSubclasses` at class load, so no tool can add a subtype behind the compiler’s back.'], on: ['top'], bad: ['ext'], f: [['ext', 'top', 'bad', 'IncompatibleClassChangeError']], note: 'Shape.class.isSealed() → true   ·   getPermittedSubclasses() → [Circle, Square, Rect]', m: ['3', '0', '0'] },
    { tag: 'TRADE-OFF', n: 'Expression problem', h: 'Switch over sealed types vs virtual methods',
      p: ['Object-oriented design puts `area()` on each shape class. Adding a new **type** is then easy (one class, nothing else changes), but adding a new **operation** means editing every class. Data-oriented design with sealed types and switches is the mirror image: adding an **operation** is one new function, while adding a **type** means visiting every switch, which the compiler lists for you. This tension is called the **expression problem**.',
        'Choose by what changes more often. Plugin systems and UI widgets gain new types constantly: use interfaces and virtual methods. Domain results, protocol messages, ASTs and events have a stable set of cases but keep gaining operations (validate, render, serialise, audit): use sealed records and switches. Mixing is fine: core behaviour as methods on the records, cross-cutting operations as switches in the services that need them.'],
      table: [['Change', 'OO (virtual methods)', 'Sealed + switch'], ['Add a type', 'easy: one class', 'edit every switch (compiler lists them)'], ['Add an operation', 'edit every class', 'easy: one function'], ['Best for', 'plugins, widgets, strategies', 'ASTs, messages, results, events']],
      c: ['tip', 'Types change often → methods. Operations change often → sealed types and switches.'], on: ['sw', 'subs'], note: 'shape.area()   vs   area(shape) with switch', m: ['3', '3', '0'] },
    { tag: 'CASE', n: 'Domain results', h: 'Case: return a sealed result instead of throwing',
      p: ['A payment gateway call has three outcomes callers must handle: approved with an id, declined with a reason, or pending with a retry time. Modelled as `sealed interface PaymentResult permits Approved, Declined, Pending` with a record each, the method signature tells callers exactly what can happen, and a `switch` forces them to handle all three. Exceptions would hide “declined” in a `catch` block callers can forget.',
        'The same pattern shows up as `Result<T>` (`Ok` or `Err`) for parsing and validation, as command and event hierarchies in event-driven systems, and as API response types. Compared with an enum status plus nullable fields, each case carries only its own data, so a `Declined` has no meaningless `transactionId`. Jackson can serialise such hierarchies with `@JsonTypeInfo` and `@JsonSubTypes`.'],
      c: ['key', 'Expected outcomes as a sealed result type; exceptions only for the unexpected.'], on: ['top', 'subs', 'sw'], o: { mem: { c: ['parse("21") → Ok[value=21]', 'parse("x1") → Err[error=not a number: x1]'], hl: [1] } }, note: 'sealed interface PaymentResult permits Approved, Declined, Pending {}', m: ['3', '3', '0'] },
    { tag: 'VERSION', n: 'Timeline', h: 'Timeline: preview in 15, final in 17, payoff in 21',
      p: ['Sealed classes were previewed in Java 15 (JEP 360) and 16 (JEP 397) and became final in **Java 17** (JEP 409), the LTS release most teams adopted them with. Java 17 also brought pattern matching for switch as a first preview, so exhaustive switches over sealed types only became production-ready with **Java 21**, where JEP 441 (pattern switch) and JEP 440 (record patterns) were finalised.',
        'Sealed types also explain some JDK behaviour you may meet: `java.lang.constant.ConstantDesc` is sealed, and since Java 21 the compiler uses sealing when it checks pattern dominance and exhaustiveness in `switch`. On Java 17 you can declare and enforce sealed hierarchies, but you still need `instanceof` chains or a `default` to consume them.'],
      c: ['key', 'Declare on 17, consume exhaustively on 21.'], on: ['top'], v: 'Java 15–16 preview · 17 final · 21 pattern switch', note: 'Java 17: sealed final   ·   Java 21: switch (shape) { case Circle c -> … } final', m: ['3', '3', '0'] },
    { tag: 'RECAP', n: 'Rules', h: 'Recap: sealed type rules',
      p: ['`sealed … permits A, B` fixes the direct subtypes; each must be `final`, `sealed` or `non-sealed` (records and enums are implicitly final), live in the same module (or package on the classpath), and directly extend the sealed type. Omit `permits` when all subtypes are in the same file. The JVM enforces the list at class load.',
        'Sealed interfaces are sum types, records are product types. Switch over them exhaustively without `default`, so new subtypes become compile errors; stale binaries get `MatchException`. Use `non-sealed` for a deliberate extension point. Prefer sealed types plus switches when operations change more often than types, and return sealed results for expected outcomes.'],
      table: [['Rule', 'Detail'], ['Declare', '`sealed interface S permits A, B`'], ['Subtypes', '`final` / `sealed` / `non-sealed`; records, enums implicitly final'], ['Location', 'same module, or same package if unnamed module'], ['permits omitted', 'all subtypes in the same file'], ['Switch', 'exhaustive, no default; null still needs case null'], ['New subtype', 'compile errors in switches; MatchException in stale binaries'], ['Reflection', '`isSealed()`, `getPermittedSubclasses()`']],
      c: ['key', 'Seal the hierarchy, model cases as records, switch without default.'], on: ['top', 'subs', 'sw'], dim: ['ext'], note: 'sealed interface Shape permits Circle, Square, Rect {}   ·   switch (s) { case Circle c -> …; … }', m: ['3', '3', '0'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'Shapes and an expression tree: sealed interfaces, records, exhaustive switches.', src: `import java.util.*;

sealed interface Shape permits Circle, Square, Rect {}
record Circle(double r) implements Shape {}
record Square(double side) implements Shape {}
record Rect(double w, double h) implements Shape {}

sealed interface Expr permits Num, Add, Mul, Neg {}
record Num(int v) implements Expr {}
record Add(Expr l, Expr r) implements Expr {}
record Mul(Expr l, Expr r) implements Expr {}
record Neg(Expr e) implements Expr {}

public class Main {
    static double area(Shape s) {
        return switch (s) {                        // exhaustive: no default
            case Circle c -> Math.PI * c.r() * c.r();
            case Square q -> q.side() * q.side();
            case Rect r -> r.w() * r.h();
        };
    }

    static int eval(Expr e) {
        return switch (e) {
            case Num n -> n.v();
            case Add a -> eval(a.l()) + eval(a.r());
            case Mul m -> eval(m.l()) * eval(m.r());
            case Neg n -> -eval(n.e());
        };
    }

    static String show(Expr e) {
        return switch (e) {
            case Num n -> String.valueOf(n.v());
            case Add a -> "(" + show(a.l()) + " + " + show(a.r()) + ")";
            case Mul m -> show(m.l()) + " * " + show(m.r());
            case Neg n -> "-" + show(n.e());
        };
    }

    public static void main(String[] args) {
        for (Shape s : List.of(new Circle(1), new Square(2), new Rect(2, 3)))
            System.out.println(s + " area=" + String.format("%.2f", area(s)));

        Expr e = new Mul(new Add(new Num(2), new Num(3)), new Neg(new Num(4)));
        System.out.println(show(e) + " = " + eval(e));

        List<String> permitted = new ArrayList<>();
        for (Class<?> c : Shape.class.getPermittedSubclasses()) permitted.add(c.getSimpleName());
        System.out.println(Shape.class.isSealed() + " " + permitted);
    }
}`, out: `Circle[r=1.0] area=3.14
Square[side=2.0] area=4.00
Rect[w=2.0, h=3.0] area=6.00
(2 + 3) * -4 = -20
true [Circle, Square, Rect]` },
  codes: [
    { title: 'JAVA', name: 'Main.java', note: 'A generic Result type, and a sealed class with a non-sealed branch.', src: `import java.util.*;

sealed interface Result<T> permits Ok, Err {}
record Ok<T>(T value) implements Result<T> {}
record Err<T>(String error) implements Result<T> {}

sealed abstract class Vehicle permits Car, Truck, Custom {}
final class Car extends Vehicle {}
final class Truck extends Vehicle {}
non-sealed class Custom extends Vehicle {}
class Tuk extends Custom {}                        // allowed: Custom is non-sealed

public class Main {
    static Result<Integer> parse(String s) {
        try {
            return new Ok<>(Integer.parseInt(s));
        } catch (NumberFormatException e) {
            return new Err<>("not a number: " + s);
        }
    }

    static String describe(Result<Integer> r) {
        return switch (r) {
            case Ok<Integer> ok -> "ok, doubled = " + ok.value() * 2;
            case Err<Integer> err -> "error: " + err.error();
        };
    }

    static int wheels(Vehicle v) {
        return switch (v) {
            case Car c -> 4;
            case Truck t -> 6;
            case Custom c -> 3;                    // covers Tuk and any future subclass
        };
    }

    public static void main(String[] args) {
        for (String s : List.of("21", "x1")) System.out.println(parse(s) + " -> " + describe(parse(s)));
        System.out.println(wheels(new Car()) + " " + wheels(new Truck()) + " " + wheels(new Tuk()));
        System.out.println(Vehicle.class.isSealed() + " " + Custom.class.isSealed() + " " + Tuk.class.getSuperclass().getSimpleName());
    }
}`, out: `Ok[value=21] -> ok, doubled = 42
Err[error=not a number: x1] -> error: not a number: x1
4 6 3
true false Custom` },
  ],
  quiz: [
    ['Which modifier must a permitted subclass of a sealed class declare (unless it is a record or enum)?', ['public', 'One of final, sealed or non-sealed', 'abstract'], 1, 'Each subtype states how the hierarchy continues.'],
    ['Why leave out `default` in a switch over a sealed interface?', ['It is not allowed', 'So adding a subtype becomes a compile error at each switch', 'It makes the switch faster'], 1, 'A default would silently swallow new cases.'],
    ['Records and sealed interfaces correspond to…', ['product and sum types', 'sum and product types', 'two kinds of enums'], 0, 'A record is A and B; a sealed interface is A or B.'],
  ],
  cheat: ['sealed interface S permits A, B {} → only A and B may implement S (JVM-enforced).', 'Subtypes: final | sealed … permits | non-sealed; records/enums implicitly final.', 'Same module, or same package in the unnamed module; omit permits if all in one file.', 'switch (s) { case A a -> …; case B b -> …; } exhaustive, no default (Java 21).', 'New subtype → compile errors at every switch; stale binary → MatchException.', 'Records = product (and), sealed = sum (or): make illegal states unrepresentable.', 'non-sealed reopens one branch; case Custom c covers its subclasses.', 'isSealed(), getPermittedSubclasses(); 15–16 preview, 17 final.'],
}),
'pattern-matching': lesson({
  min: 26,
  learn: ['Replace instanceof-then-cast with type patterns and explain flow scoping of pattern variables', 'Write pattern `switch` with type patterns, `when` guards, `case null`, and know the dominance and exhaustiveness rules', 'Deconstruct records with record patterns, including nested patterns, `var` and generic records', 'Use unnamed variables and patterns `_` (Java 22) in patterns, lambdas, loops and catch blocks', 'Explain primitive types in patterns (preview in Java 23–27) and run them with `--enable-preview`', 'Know how pattern switches compile and when to prefer them over virtual methods'],
  met: ['Casts', 'Patterns', 'Version'],
  boxes: [['val', 'Value (Object)', 'doc', 'the selector'], ['pat', 'Pattern', 'filter', 'type · record · _ · primitive'], ['bind', 'Bindings', 'key', 'variables in scope'], ['arm', 'Chosen arm', 'route', 'first match wins']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'MATCHING', c: ['o = Line[from=Point[x=0, y=0], to=Point[x=3, y=4]]', 'case Line(Point(var x1, var y1), Point(var x2, var y2))', 'bindings: x1=0 y1=0 x2=3 y2=4'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why write the type three times in `if (o instanceof String) { String s = (String) o; … }`?',
      p: ['For twenty years, testing a type in Java meant a ritual: check with `instanceof`, declare a variable of the same type, cast to it, then finally use it. The type name appears three times, the cast can drift out of sync with the test during refactoring, and a chain of such tests over a dozen types is long, repetitive and easy to get wrong. Records made it worse: after the cast you still call `p.x()` and `p.y()` one by one.',
        '**Pattern matching** fixes this in stages. Type patterns for `instanceof` arrived in Java 16, `switch` with patterns and **record patterns** in Java 21, the unnamed pattern `_` in Java 22, and primitive types in patterns are in preview from Java 23 to 27. A pattern tests a value and, if it matches, binds variables. This lesson walks through every kind of pattern, the scoping rules, and the compiler checks that make them safe.'],
      c: ['key', 'A pattern is a test plus bindings: it checks the shape of a value and names its parts in one step.'], on: ['val'], bad: ['pat'], note: 'if (o instanceof String) { String s = (String) o; … }   →   if (o instanceof String s) { … }', m: ['2', '0', '8'] },
    { tag: 'CONCEPT', n: 'instanceof', h: 'Type patterns in `instanceof` and flow scoping',
      p: ['`if (o instanceof String s)` tests the type and, when it matches, binds `s` as a `String`, no cast needed. The binding is in scope exactly where the compiler can prove the match happened: inside the `if`, after `&&` (`o instanceof String s && s.length() > 3`), and even **after** the `if` when the test was negated and the branch exits: `if (!(o instanceof String s)) return;` leaves `s` usable for the rest of the method. This is called **flow scoping**.',
        'With `||` the binding is not usable, because the right side runs precisely when the match failed. `instanceof` never matches `null`, so a pattern variable is never null. Final in Java 16 (JEP 394), this already removes most explicit casts, including in `equals` methods: `return o instanceof Point p && x == p.x && y == p.y;`.'],
      c: ['tip', 'Write `equals` as `o instanceof Point p && x == p.x && y == p.y`: one line, no cast, null-safe.'], on: ['val', 'pat', 'bind'], f: [['val', 'pat', 'good', 'instanceof'], ['pat', 'bind', 'good', 's']], o: { mem: { c: ['o → "hello"', 'o instanceof String s → true, s = "hello"', 'if (!(o instanceof String t)) return;  → t in scope below'], hl: [2] } }, note: 'if (o instanceof String s && s.length() > 3) System.out.println(s.toUpperCase());', v: 'Java 16 (JEP 394)', m: ['0', '1', '16'] },
    { tag: 'THEORY', n: 'Pattern kinds', h: 'Theory: the four kinds of patterns',
      p: ['A **type pattern** `String s` matches when the value is an instance of the type (never null, except in one nested case below). A **record pattern** `Point(int x, int y)` matches a `Point` and then matches each component against a nested pattern, binding the parts. The **unnamed pattern** `_` matches anything and binds nothing. A **primitive type pattern** `int i` (preview) matches when a value converts to `int` exactly, without loss.',
        'Patterns nest: `Line(Point(var x1, var y1), Point p2)` combines record patterns, `var` type patterns (the type is inferred from the record component) and an ordinary type pattern. A pattern is **unconditional** for a type when it matches every value of that type, like `Object o` for any reference or `var v` for a component; unconditional nested patterns also match `null` components, which matters later.'],
      table: [['Pattern', 'Example', 'Since'], ['Type pattern', '`String s`', '16 (instanceof) · 21 (switch)'], ['Record pattern', '`Point(int x, var y)`', '21'], ['Unnamed pattern', '`_`, `Circle _`', '22'], ['Primitive type pattern', '`int i`, `double d`', 'preview 23–27']],
      c: ['key', 'Type, record, unnamed and primitive patterns nest freely; `var` infers a component’s type.'], on: ['pat'], note: 'Line(Point(var x1, var y1), Point p2)   // record + var + type pattern', m: ['0', '4', '21'] },
    { tag: 'CONCEPT', n: 'Pattern switch', h: 'Pattern matching for `switch`',
      p: ['Since Java 21 (JEP 441) a `switch` may take a selector of **any reference type**, and its cases may be patterns: `switch (o) { case Integer i -> …; case String s -> …; default -> …; }`. Cases are tested **top to bottom** and the first match wins. The arrow form has no fall-through; the colon form still works but cannot fall into a case that declares bindings.',
        'A pattern switch must be **exhaustive**, whether it is an expression or a statement. Over `Object` that means a `default` (or a `case Object o`); over a sealed type, a case for each permitted subtype is enough, with no default. This replaces long `if/else instanceof` chains with a single, compiler-checked construct, and it works with the old constant labels too: an enum or `String` selector can mix constants and patterns.'],
      c: ['key', 'Pattern switches are tested top to bottom and must be exhaustive, statement or expression.'], on: ['val', 'arm'], f: [['val', 'arm', 'good', 'first match']], note: 'return switch (o) { case Integer i -> "int " + i; case String s -> "str " + s; default -> "other"; };', v: 'Java 21 (JEP 441)', m: ['0', '3', '21'] },
    { tag: 'CONCEPT', n: 'Guards & dominance', h: '`when` guards and the dominance rule',
      p: ['A **guard** refines a case with a boolean condition that can use the bindings: `case Integer i when i > 100 -> "big"`. If the guard is false, matching continues with the next case. Guards replace nested `if`s inside arms and keep each arm a single expression. (Java 19–20 previews spelled guards `&&`; the final syntax is `when`.)',
        'Order matters, and the compiler enforces it with **dominance**: a case may not come after an earlier case that matches everything it matches. `case CharSequence cs` before `case String s` is a compile error, because the `String` case could never run. A guarded case does not dominate an unguarded one of the same type, so the rule of thumb is: specific and guarded cases first, general ones last, `default` at the end.'],
      c: ['warn', 'A general case above a specific one is a compile error (dominance): put narrow and guarded cases first.'], on: ['pat', 'arm'], bad: [], o: { mem: { c: ['case Integer i when i > 100 → "big int"', 'case Integer i → "int"', 'case CharSequence cs … case String s → error: dominated'], hl: [2] } }, note: 'case Integer i when i > 100 -> "big int " + i;   case Integer i -> "int " + i;', m: ['0', '3', '21'] },
    { tag: 'CONCEPT', n: 'case null', h: '`case null` and how switch treats null',
      p: ['A classic `switch` throws `NullPointerException` on a null selector, before looking at any case, and a pattern switch keeps that behaviour unless you opt in: `case null -> "missing"`. You can combine it with default as `case null, default -> …` when null should be treated like any other unexpected value. Only `case null` matches null; no type pattern at the top level does, and `default` does not.',
        'This makes null handling explicit and local. Instead of an `if (x == null)` guard before the switch, the null case sits next to the others, and a reader sees every outcome in one place. A pattern switch with no `case null` still throws `NullPointerException` for a null selector, which is usually what you want for values that should never be null.'],
      c: ['tip', 'Add `case null` only where null is a legitimate input; otherwise let the switch throw.'], on: ['val', 'arm'], note: 'switch (o) { case null -> "null!"; case String s -> …; default -> … }', m: ['0', '3', '21'] },
    { tag: 'CONCEPT', n: 'Record patterns', h: 'Record patterns deconstruct, and they nest',
      p: ['A **record pattern** matches a record and its components at once: `if (o instanceof Point(int x, int y))` binds `x` and `y` by calling the accessors. Patterns nest to any depth: `case Line(Point(var x1, var y1), Point(var x2, var y2)) -> …` pulls four numbers out of a line in one case label. `var` infers each component’s type, so you only spell types when you want to test them.',
        'For generic records the type argument can be inferred: with `record Box<T>(T content)`, `case Box(String s)` matches a box whose content is a `String`. Record patterns were finalised in Java 21 (JEP 440) after previews in 19 and 20. Combined with sealed interfaces they make switches over data trees short and exhaustive: each case names a shape and binds exactly the parts it needs.'],
      c: ['key', 'Record patterns turn “cast, then call accessors” into one declarative shape, nested as deep as needed.'], on: ['pat', 'bind'], f: [['pat', 'bind', 'good', 'x1 y1 x2 y2']], o: { mem: { c: ['o = Line[from=Point[x=0, y=0], to=Point[x=3, y=4]]', 'case Line(Point(var x1, var y1), Point(var x2, var y2))', 'bindings: x1=0 y1=0 x2=3 y2=4'], hl: [2] } }, note: 'case Line(Point(var x1, var y1), Point(var x2, var y2)) -> (x2 - x1) * (x2 - x1) + …', v: 'Java 21 (JEP 440)', m: ['0', '4', '21'] },
    { tag: 'CASE', n: 'Simplifier', h: 'Case: simplifying expressions with nested patterns',
      p: ['With `sealed interface Expr` and records `Num`, `Add`, `Mul`, a simplifier is a list of rewrite rules: `case Add(Num(var a), Num(var b)) -> new Num(a + b)` folds constants, `case Mul(var e, Num(var one)) when one == 1 -> e` drops multiplication by one, `case Mul(Num(var z), var e) when z == 0 -> new Num(0)` and so on, with a final `case Expr e -> e` or a recursive default.',
        'Each rule reads like the algebra it implements, and the compiler checks exhaustiveness over the sealed type. Compilers, query optimisers and rule engines look like this. The same style handles JSON trees (`case JsonObject(var fields)`), protocol messages and events. Patterns turn shape-checking code, which used to be long instanceof chains, into a table of shapes and results.'],
      c: ['tip', 'Rewrite rules over sealed records read like a table: shape on the left, result on the right.'], on: ['pat', 'arm', 'bind'], note: 'case Add(Num(var a), Num(var b)) -> new Num(a + b);   case Mul(var e, Num(var one)) when one == 1 -> e;', m: ['0', '6', '21'] },
    { tag: 'PROBLEM', n: 'Traps', h: 'Traps: null components, `||` scope and shadowing',
      p: ['Nested patterns and `null` interact subtly. With `record Box(Object content)`, the pattern `Box(String s)` does **not** match `new Box(null)`, because a type pattern that is not unconditional never matches null. But `Box(Object o)` and `Box(var v)` **do** match, binding `null`, because they are unconditional for the component type. So `var` in a record pattern can still hand you a null.',
        'Other traps: a binding from `a instanceof String s || …` is not in scope after `||`; a pattern variable may shadow a field of the same name, which hides the field silently; and if a record accessor throws during matching, the switch throws `MatchException` wrapping it. Finally, a pattern switch over a sealed type compiled against an older hierarchy also throws `MatchException` when it sees a new subtype.'],
      c: ['warn', '`var` and unconditional nested patterns match null components; narrower type patterns do not.'], bad: ['bind'], on: ['pat'], o: { mem: { c: ['b = Box[content=null]', 'b instanceof Box(String s) → false', 'b instanceof Box(var v) → true, v = null'], hl: [2] } }, note: 'new Box<>(null) instanceof Box(String s) → false   ·   instanceof Box(var v) → true (v == null)', m: ['0', '4', '21'] },
    { tag: 'CONCEPT', n: 'Unnamed _', h: 'Unnamed variables and patterns `_`',
      p: ['Java 22 (JEP 456, previewed in 21) lets `_` stand for a variable or pattern you do not need. In patterns: `case Circle _ -> 0` tests the type without binding, and `Point(var x, _)` ignores `y`. Because they bind nothing, several such patterns can share one case: `case Square _, Rect _ -> 4`. In other places: `catch (NumberFormatException _)`, `for (var _ : list)`, `(_, v) -> …` in lambdas, and `try (var _ = lock.acquire())`.',
        '`_` makes intent explicit: the reader knows the value is deliberately unused, and tools stop warning about it. Since Java 9 `_` was not a legal identifier, so no existing code breaks. You can use `_` several times in one scope. Code that uses it needs `--release 22` or later, so in this course it carries a JDK 22+ badge.'],
      c: ['tip', 'Use `_` for values you must accept but never read: it documents intent and allows multi-pattern cases.'], on: ['pat'], dim: ['bind'], note: 'case Square _, Rect _ -> 4;   if (o instanceof Point(var x, _)) …   catch (Exception _) { … }', v: 'Java 22 (JEP 456)', m: ['0', '4', '22'] },
    { tag: 'VERSION', n: 'Primitive patterns', h: 'Primitive types in patterns (preview, Java 23–27)',
      p: ['Until now patterns only worked on reference types. JEP 455 (preview in Java 23, again in 24 as JEP 488 and 25 as JEP 507, and still preview through Java 27) extends them to primitives. `d instanceof int i` asks whether a `double` holds a value that converts to `int` **exactly**: `42.0` matches with `i = 42`, `42.5` does not, and a `long` of `1L << 40` does not fit. It replaces manual range checks before narrowing casts.',
        'Switch gains every primitive selector, including `long`, `float`, `double` and `boolean`, and primitive type patterns with guards: `case int i when i >= 400 && i < 500 -> "client error"`. Record patterns can use primitive patterns for components too. Because it is a preview, code must be compiled and run with `--enable-preview` on the matching JDK: `javac --release 25 --enable-preview` then `java --enable-preview Main`.'],
      c: ['warn', 'Preview features need `--enable-preview` and can still change; do not ship them in production code.'], on: ['pat'], note: 'if (d instanceof int i) …   // exact conversion test   ·   switch (flag) { case true -> …; case false -> …; }', v: 'Java 23–27 preview (JEP 455, 488, 507)', m: ['0', '4', '25p'] },
    { tag: 'THEORY', n: 'Under the hood', h: 'Theory: how pattern switches compile',
      p: ['An `instanceof` type pattern compiles to the old bytecode: `instanceof`, then `checkcast` into a local variable. A record pattern adds calls to the record’s accessors and further tests on their results. A pattern `switch` compiles to an `invokedynamic` call to `java.lang.runtime.SwitchBootstraps.typeSwitch`, which receives the list of case types and returns the index of the first matching case, and then a `tableswitch` on that index.',
        'The bootstrap can optimise the type tests at link time, so a pattern switch is usually as fast as a hand-written instanceof chain, often faster. Guards are evaluated after the type test, and if a guard fails, the switch re-enters the bootstrap from the next index. Enum selectors with qualified labels use `SwitchBootstraps.enumSwitch`. None of this changes semantics, but it explains `MatchException` and why class files for pattern switches need Java 21.'],
      c: ['key', 'Pattern switches are `invokedynamic` + `SwitchBootstraps.typeSwitch` + `tableswitch`: as fast as instanceof chains.'], on: ['arm'], note: 'invokedynamic typeSwitch(Object, int)  →  index  →  tableswitch', m: ['0', '4', '21'] },
    { tag: 'TRADE-OFF', n: 'When to use', h: 'Pattern switches vs polymorphism',
      p: ['Pattern matching is the tool for **data-oriented** code: values whose shapes are known and stable (sealed records, JSON nodes, messages) and operations that live outside them. It shines for parsing, validation, transformation and dispatch on external input typed as `Object`. It is not a reason to delete virtual methods: if behaviour belongs to the type and new types appear often, `shape.area()` remains the better design.',
        'Rules of thumb: switch over sealed types without `default`; keep arms small and move long logic into methods; order specific and guarded cases first; use `case null` only when null is meaningful; and prefer `var` in record patterns unless the type itself is part of the test. Interviewers like candidates who can say when they would **not** use a pattern switch.'],
      c: ['tip', 'Patterns for data you inspect from the outside; methods for behaviour that belongs inside the type.'], on: ['arm', 'pat'], note: 'switch over sealed records ✓   ·   switch replacing every virtual method ✗', m: ['0', '4', '21'] },
    { tag: 'RECAP', n: 'Rules', h: 'Recap: patterns by version',
      p: ['Type patterns in `instanceof` (16) bind without a cast and follow flow scoping: usable after `&&` and after a negated test that exits, never after `||`. Pattern `switch` (21) accepts any reference selector, tests top to bottom, needs exhaustiveness, supports `when` guards, rejects dominated cases, and matches null only with `case null`.',
        'Record patterns (21) deconstruct and nest; `var` and other unconditional nested patterns match null components. `_` (22) ignores what you do not need and allows multi-pattern cases. Primitive patterns are preview in 23–27 and need `--enable-preview`. Pattern switches compile to `invokedynamic` with `SwitchBootstraps`; mismatches with stale binaries throw `MatchException`.'],
      table: [['Feature', 'Syntax', 'Version'], ['instanceof type pattern', '`o instanceof String s`', '16'], ['switch patterns, guards, case null', '`case Integer i when i > 0 ->`', '21'], ['Record patterns', '`case Point(var x, var y) ->`', '21'], ['Unnamed `_`', '`case Circle _, Square _ ->`', '22'], ['Primitive patterns', '`d instanceof int i`', 'preview 23–27'], ['Errors', 'dominance (compile), MatchException (run)', '21']],
      c: ['key', 'Test and bind in one step, order cases narrow to wide, and let the compiler prove the switch complete.'], on: ['val', 'pat', 'bind', 'arm'], note: 'o instanceof Point(var x, _)  ·  case Integer i when i > 100 ->  ·  case null, default ->', m: ['0', '4', '27'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'instanceof patterns, flow scoping, a pattern switch with guards, null, records and arrays.', src: `import java.util.*;

record Point(int x, int y) {}
record Line(Point from, Point to) {}
record Box<T>(T content) {}

public class Main {
    static String describe(Object o) {
        return switch (o) {
            case null -> "null!";
            case Integer i when i > 100 -> "big int " + i;
            case Integer i -> "int " + i;
            case String s when s.isBlank() -> "blank string";
            case String s -> "string of " + s.length();
            case Point(int x, int y) when x == y -> "diagonal point " + x;
            case Point(var x, var y) -> "point " + x + "," + y;
            case Line(Point(var x1, var y1), Point(var x2, var y2)) ->
                "line, length squared " + ((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1));
            case int[] a -> "int array of " + a.length;
            default -> "something else: " + o.getClass().getSimpleName();
        };
    }

    public static void main(String[] args) {
        Object o = "hello";
        if (o instanceof String s && s.length() > 3)      // s is in scope after &&
            System.out.println("long string " + s.toUpperCase());
        if (!(o instanceof String t)) return;             // flow scoping
        System.out.println("still in scope: " + t);

        Object[] values = {42, 500, "  ", "java", new Point(3, 3), new Point(1, 2),
                           new Line(new Point(0, 0), new Point(3, 4)), new int[3], 2.5, null};
        for (Object x : values) System.out.println(describe(x));

        Box<Object> empty = new Box<>(null);
        System.out.println((empty instanceof Box<Object>(String s)) + " " + (empty instanceof Box<Object>(var v)));
    }
}`, out: `long string HELLO
still in scope: hello
int 42
big int 500
blank string
string of 4
diagonal point 3
point 1,2
line, length squared 25
int array of 3
something else: Double
null!
false true` },
  codes: [
    { title: 'JAVA', name: 'Main.java', jdk: 22, note: 'Unnamed variables and patterns (Java 22): ignore what you do not need.', src: `import java.util.*;

sealed interface Shape permits Circle, Square, Rect {}
record Circle(double r) implements Shape {}
record Square(double s) implements Shape {}
record Rect(double w, double h) implements Shape {}
record Point(int x, int y) {}

public class Main {
    static int corners(Shape s) {
        return switch (s) {
            case Circle _ -> 0;
            case Square _, Rect _ -> 4;                 // several patterns, no bindings
        };
    }

    public static void main(String[] args) {
        System.out.println(corners(new Circle(1)) + " " + corners(new Rect(1, 2)));

        Object o = new Point(7, 9);
        if (o instanceof Point(var x, _)) System.out.println("x only: " + x);

        int count = 0;
        for (var _ : List.of("a", "b", "c")) count++;
        System.out.println("count " + count);

        Map<String, Integer> m = new TreeMap<>(Map.of("a", 1, "b", 2));
        m.forEach((_, v) -> System.out.print(v + " "));
        System.out.println();

        try {
            Integer.parseInt("x");
        } catch (NumberFormatException _) {
            System.out.println("not a number");
        }
    }
}`, out: `0 4
x only: 7
count 3
1 2 
not a number` },
    { title: 'JAVA', name: 'Main.java', jdk: 25, preview: true, note: 'Primitive types in patterns: preview in Java 23–27, run with --enable-preview.', src: `public class Main {
    static String classify(int code) {
        return switch (code) {
            case 200 -> "ok";
            case int i when i >= 400 && i < 500 -> "client error " + i;
            case int i -> "other " + i;
        };
    }

    public static void main(String[] args) {
        System.out.println(classify(200) + ", " + classify(404) + ", " + classify(302));

        double d = 42.0;
        if (d instanceof int i) System.out.println("exact int " + i);
        double e = 42.5;
        System.out.println(e instanceof int ? "int" : "42.5 is not an exact int");
        long big = 1L << 40;
        System.out.println(big instanceof int ? "fits" : "2^40 does not fit in an int");

        boolean flag = true;
        System.out.println(switch (flag) { case true -> "yes"; case false -> "no"; });
    }
}`, out: `ok, client error 404, other 302
exact int 42
42.5 is not an exact int
2^40 does not fit in an int
yes` },
  ],
  quiz: [
    ['After `if (!(o instanceof String s)) return;`, is `s` usable below?', ['No, it is scoped to the if', 'Yes, by flow scoping', 'Only inside a new block'], 1, 'The compiler knows the match succeeded if execution continues.'],
    ['What does `case CharSequence cs -> …; case String s -> …` do?', ['Runs the String case for strings', 'Compile error: the String case is dominated', 'Throws MatchException'], 1, 'An earlier case matching everything the later one matches is rejected.'],
    ['Does `new Box<>(null) instanceof Box(var v)` match?', ['No, patterns never match null', 'Yes, v is null', 'It does not compile'], 1, 'var is unconditional for the component type, so it matches null.'],
  ],
  cheat: ['o instanceof String s (16): binds s; in scope after && and after a negated test that exits; not after ||.', 'switch on any reference (21): first match wins; must be exhaustive; arrow form, no fall-through.', 'Guards: case Integer i when i > 100 -> …; specific/guarded cases first (dominance is a compile error).', 'Null: only case null matches; case null, default -> …; otherwise NPE.', 'Record patterns (21): case Line(Point(var x1, var y1), Point p2) ->; Box(var v) matches null content.', 'Unnamed _ (22): case Circle _, Square _ ->; Point(var x, _); catch (E _); (_, v) ->.', 'Primitive patterns: preview 23–27, d instanceof int i = exact conversion; --enable-preview.', 'Compiles to invokedynamic SwitchBootstraps.typeSwitch; stale binary or throwing accessor → MatchException.'],
}),
'wrappers-autoboxing': lesson({
  min: 22,
  learn: ['Name the eight wrapper classes, why they exist, and that they are immutable and final', 'Explain what the compiler inserts for autoboxing (`Integer.valueOf`) and unboxing (`intValue()`)', 'Predict `==` on wrappers using the -128..127 cache, and always compare values with `equals` or unboxing', 'Find the three ways unboxing throws `NullPointerException`, including the ternary trap', 'Apply the overload resolution phases (widening, then boxing, then varargs) and the `List.remove(int)` trap', 'Avoid boxing costs in hot loops and use the right wrapper APIs (`parseInt`, `compare`, unsigned helpers)'],
  met: ['Wrappers', 'Cached', 'Traps'],
  boxes: [['prim', 'int 127', 'chip', 'stack value'], ['box', 'Integer.valueOf', 'gear', 'autoboxing'], ['cache', 'IntegerCache', 'grid', '-128 … 127'], ['heap', 'new Integer object', 'layers', 'outside the cache']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'HEAP', c: ['a, b → Integer#cache[127] { value=127 }   (same object)', 'c → Integer#1 { value=128 }', 'd → Integer#2 { value=128 }   // c != d, c.equals(d)'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why is `Integer a = 127, b = 127; a == b` true, but false for 128?',
      p: ['Run `Integer a = 127, b = 127; System.out.println(a == b);` and you get `true`. Change both to `128` and you get `false`. Nothing about the numbers explains it: `==` on two `Integer` variables compares **references**, not values, and whether two references point to the same object depends on a cache inside the JDK. The program is correct for small numbers in tests and wrong for real data in production, which is why this is a favourite interview question.',
        'This lesson explains the eight **wrapper classes**, what the compiler does when it boxes and unboxes for you, the caches behind `valueOf`, and the traps that follow: `==` comparisons, `NullPointerException` from unboxing, surprising ternary and overload behaviour, `List.remove(int)` and the hidden cost of boxing in loops.'],
      c: ['key', '`==` on wrapper objects compares identity; it only looks right for cached values.'], on: ['prim', 'cache'], bad: ['heap'], note: 'Integer a = 127, b = 127 → a == b true   ·   Integer c = 128, d = 128 → c == d false', m: ['8', '256', '1'] },
    { tag: 'THEORY', n: 'Eight wrappers', h: 'Theory: one wrapper per primitive, all immutable',
      p: ['Each primitive type has a wrapper class in `java.lang`: `Byte`, `Short`, `Integer`, `Long`, `Float`, `Double`, `Character` and `Boolean`. The six numeric ones extend the abstract class `Number`, which offers `intValue()`, `doubleValue()` and friends. Every wrapper is `final` and **immutable**: `Integer` holds a `private final int value`, so “changing” one always produces a different object.',
        'Wrappers exist because much of Java works only with objects: generics (`List<int>` is illegal, `List<Integer>` is fine), collections, `null` as “no value”, reflection, and APIs taking `Object`. The price is memory and indirection: an `int` is 4 bytes inline, while an `Integer` is a separate heap object of about 16 bytes plus a 4 or 8 byte reference to it, and reading it costs a pointer dereference.'],
      table: [['Primitive', 'Wrapper', 'Cache by valueOf'], ['`boolean`', '`Boolean`', 'TRUE, FALSE'], ['`byte`', '`Byte`', 'all 256 values'], ['`short`, `int`, `long`', '`Short`, `Integer`, `Long`', '-128 … 127'], ['`char`', '`Character`', '0 … 127'], ['`float`, `double`', '`Float`, `Double`', 'none']],
      c: ['key', 'Wrappers are immutable objects: about four times the memory of an `int`, plus a pointer to follow.'], on: ['prim', 'heap'], note: 'int x = 5;   // 4 bytes inline   ·   Integer y = 5;   // reference → 16-byte object', m: ['8', '256', '0'] },
    { tag: 'CONCEPT', n: 'Boxing', h: 'Autoboxing and unboxing are calls the compiler inserts',
      p: ['Since Java 5, the compiler converts between primitives and wrappers for you. **Boxing** `Integer n = 5;` compiles to `Integer n = Integer.valueOf(5);`. **Unboxing** `int m = n;` compiles to `int m = n.intValue();`. It happens on assignment, when passing arguments, when returning, when adding to collections (`list.add(5)`), and in arithmetic: `n++` on an `Integer` unboxes, adds one, and boxes a **new** object.',
        'Because the conversions are real method calls, they have consequences. Unboxing a `null` reference calls `intValue()` on null and throws `NullPointerException`. Boxing goes through `valueOf`, which may or may not return a shared object. And a boxed counter in a loop allocates a new object on every increment outside the cache range. Reading `javap -c` output shows the inserted `valueOf` and `intValue` calls.'],
      c: ['tip', 'Read autoboxing as method calls: `Integer.valueOf` on the way in, `intValue()` on the way out.'], on: ['prim', 'box'], f: [['prim', 'box', 'good', 'valueOf']], o: { mem: { c: ['Integer n = 5;   → Integer.valueOf(5)', 'int m = n;       → n.intValue()', 'n++;             → n = Integer.valueOf(n.intValue() + 1)'], hl: [2] } }, note: 'javap -c: invokestatic Integer.valueOf(I)   ·   invokevirtual Integer.intValue()', v: 'Java 5', m: ['8', '256', '0'] },
    { tag: 'CONCEPT', n: 'The cache', h: '`valueOf` caches small values; `new Integer` is gone',
      p: ['`Integer.valueOf(int)` returns a shared object from `IntegerCache` for values from -128 to 127, and a new object otherwise. The JLS requires boxing of values in that range (and of `boolean`, and `char` up to `\\u007f`) to yield identical objects, so the cache is guaranteed. `Short`, `Long` and `Byte` cache the same range; `Character` caches 0 to 127; `Boolean.valueOf` always returns `TRUE` or `FALSE`. `Float` and `Double` cache nothing.',
        'The upper bound for `Integer` can be raised with `-XX:AutoBoxCacheMax=1000` (or the `java.lang.Integer.IntegerCache.high` property), which shows that code relying on `==` changes behaviour with a JVM flag. The constructors `new Integer(5)` always created fresh objects; they were deprecated in Java 9 and marked for removal in Java 16. Use `valueOf`, or just let autoboxing call it.'],
      c: ['warn', 'The cache range is a JVM detail you must not rely on: a flag can change which `==` comparisons succeed.'], on: ['box', 'cache'], dim: ['heap'], f: [['box', 'cache', 'good', '-128..127'], ['box', 'heap', 'bad', '≥ 128']], o: { mem: { c: ['a, b → Integer#cache[127] { value=127 }   (same object)', 'c → Integer#1 { value=128 }', 'd → Integer#2 { value=128 }'], hl: [0] } }, note: 'Integer.valueOf(127) == Integer.valueOf(127) → true   ·   valueOf(128) == valueOf(128) → false', v: 'Java 9: new Integer deprecated · 16: for removal', m: ['8', '256', '1'] },
    { tag: 'PROBLEM', n: '== trap', h: 'Never compare wrapper values with `==`',
      p: ['`c == d` with two `Integer` references compares identity, so it is true inside the cache and false outside. Compare values with `c.equals(d)`, with `Objects.equals(c, d)` when either may be null, or by unboxing explicitly: `c.intValue() == d.intValue()`. Note the asymmetry: `c == 128` (a wrapper against a primitive) **does** unbox and compares values, and so do `<`, `>`, `<=` and `>=`, which never compare references.',
        '`equals` has its own trap: it also checks the **type**. `Long.valueOf(127).equals(127)` is `false`, because the argument boxes to an `Integer`, not a `Long`. The same bug appears as `Map<Long, String>.get(42)`, which looks up an `Integer` key and always returns `null`. Write `42L`, or convert explicitly. Static analysis tools such as SpotBugs and IntelliJ inspections flag both mistakes.'],
      c: ['warn', '`equals` across wrapper types is always false: `Long.valueOf(1).equals(1)` compares a Long with an Integer.'], bad: ['heap'], on: ['cache'], o: { mem: { c: ['c == d → false (two objects)', 'c.equals(d) → true', 'Long.valueOf(127).equals(127) → false (Integer argument)'], hl: [2] } }, note: 'x <= y && x >= y && x != y   // true for Integer 1000!', m: ['8', '256', '3'] },
    { tag: 'PROBLEM', n: 'Unboxing null', h: 'Three ways unboxing throws `NullPointerException`',
      p: ['First, a lookup that returns `null`: `int stock = map.get("ink");` compiles because `get` returns `Integer`, then throws when the key is missing. Use `getOrDefault(key, 0)` or check for null. Second, a nullable `Boolean` in a condition: `if (user.isActive())` where `isActive()` returns a `Boolean` that is `null`. Third, arithmetic or comparison on a nullable wrapper field, such as a JPA entity’s `Integer quantity` that was never set.',
        'Since Java 14 **helpful NullPointerExceptions** (JEP 358) name the culprit: “Cannot invoke `java.lang.Integer.intValue()` because the return value of `java.util.Map.get(Object)` is null”, which makes these easy to diagnose once you know that `intValue()` in a message means unboxing. The best fix is design: use primitives for values that always exist, and `Optional` or explicit defaults for values that might not.'],
      c: ['tip', 'An NPE mentioning `intValue()` or `booleanValue()` is an unboxing of null: look for a wrapper that can be missing.'], bad: ['prim'], on: ['box'], f: [['box', 'prim', 'bad', 'null.intValue()']], note: 'int n = map.get("ink");   // NPE: Cannot invoke "java.lang.Integer.intValue()" because … is null', v: 'Java 14: helpful NPE messages', m: ['8', '256', '3'] },
    { tag: 'CONCEPT', n: 'Ternary', h: 'The conditional operator unboxes and promotes',
      p: ['When the two branches of `?:` are a primitive and a wrapper (or two different numeric types), the result type is the **primitive** after binary numeric promotion. So `int r = cond ? none : 0;` with `Integer none = null` unboxes `none` and throws `NullPointerException` even though the assignment target could have held the null as an `Integer`. Writing `Integer r = cond ? none : 0;` throws too, because the conditional’s own type is still `int`.',
        'Promotion also changes values. `Object o = true ? Integer.valueOf(1) : Double.valueOf(2);` prints `1.0` with type `Double`, because both operands are unboxed and promoted to `double`, then boxed again. Switch expressions follow similar rules for their result type. The fix is to make both branches the same wrapper type (`cond ? none : Integer.valueOf(0)`) or to use `if`/`else`.'],
      c: ['warn', 'Mixing a wrapper and a primitive in `?:` unboxes the wrapper: null becomes an NPE, Integer becomes double.'], bad: ['box'], on: ['prim'], o: { mem: { c: ['cond ? none : 0   → type int → none.intValue() → NPE', 'true ? Integer(1) : Double(2) → 1.0 (Double)'], hl: [0] } }, note: 'Object o = true ? Integer.valueOf(1) : Double.valueOf(2);   // 1.0', m: ['8', '256', '2'] },
    { tag: 'CONCEPT', n: 'Overloading', h: 'Overload resolution: widening beats boxing beats varargs',
      p: ['javac chooses among overloads in three phases. **Phase 1** allows only widening (`int` → `long` → `double`, subclass → superclass), no boxing. **Phase 2** adds boxing and unboxing. **Phase 3** adds varargs. The first phase that finds a match wins. So with `f(long)`, `f(Integer)` and `f(int...)`, the call `f(5)` picks `f(long)`: widening is found in phase 1, before boxing is even considered. This rule kept pre-Java 5 code behaving the same when boxing arrived.',
        'The famous consequence is `List<Integer>.remove(1)`. `List` has `remove(int index)` and `remove(Object o)`; with an `int` argument, phase 1 matches `remove(int)` exactly, so it removes the element **at index 1**, not the value 1. To remove a value, pass an object: `list.remove(Integer.valueOf(1))`. The same applies to your own APIs: do not overload a method on `int` and `Integer` (or `Object`) with different meanings.'],
      c: ['warn', '`list.remove(1)` removes index 1; `list.remove(Integer.valueOf(1))` removes the value 1.'], on: ['prim', 'box'], note: 'f(5): f(long) ✓ phase 1   ·   f(Integer) phase 2   ·   f(int...) phase 3', m: ['8', '256', '2'] },
    { tag: 'TRADE-OFF', n: 'Cost', h: 'The cost of boxing in hot paths',
      p: ['`Long sum = 0L; for (int i = 0; i < n; i++) sum += i;` looks harmless, but each `+=` unboxes, adds and boxes a new `Long` outside the cache, so a million iterations allocate about a million objects. Changing `Long` to `long` makes the loop several times faster. *Effective Java* item 61 says it simply: prefer primitives to boxed primitives. The JIT’s escape analysis can remove some boxes, but you should not depend on it.',
        'The same applies to collections and streams: `List<Integer>` with a million elements holds a million objects plus references, roughly 4–5 times the memory of an `int[]`. Use `int[]`, `IntStream`/`LongStream` (`mapToInt`, `sum()`), or primitive collections (Eclipse Collections, fastutil) in hot code. Project Valhalla’s value classes (JEP 401) aim to let future wrappers be flattened like primitives, but today the cost is real.'],
      table: [['Code', 'Objects allocated (n = 1 000 000)'], ['`long sum` loop', '0'], ['`Long sum` loop', '≈ 1 000 000'], ['`int[]` of n', '1 array'], ['`List<Integer>` of n', '≈ n Integers + 1 array'], ['`IntStream.range(0, n).sum()`', 'none per element']],
      c: ['tip', 'Use primitives for counters, accumulators and large numeric data; wrappers where null or generics are needed.'], on: ['heap'], bad: ['box'], note: 'Long sum = 0L; sum += i;   // valueOf every iteration   →   long sum = 0;', m: ['8', '256', '0'] },
    { tag: 'CONCEPT', n: 'Useful APIs', h: 'Wrapper APIs worth knowing',
      p: ['Parsing: `Integer.parseInt("42")` returns an `int`, `Integer.valueOf("42")` an `Integer`; both accept a leading `+` or `-` and throw `NumberFormatException` for anything else, including blanks and `"4.0"`. `Boolean.parseBoolean` returns true only for `"true"` ignoring case, so `"yes"` is false and never throws. Radix variants: `Integer.parseInt("ff", 16)`, `Integer.toBinaryString(10)` gives `"1010"`, `Integer.toHexString`.',
        'Comparisons: `Integer.compare(a, b)` is the safe comparator; `(a, b) -> a - b` overflows for large values of opposite sign and sorts wrongly. Constants and bit helpers: `Integer.MAX_VALUE`, `MIN_VALUE`, `Integer.bitCount`, `highestOneBit`, `Long.numberOfTrailingZeros`. Unsigned arithmetic (Java 8): `Integer.toUnsignedString(-1)` gives `"4294967295"`, `Integer.divideUnsigned`. `Character.isDigit`, `isLetter` and `getNumericValue` handle Unicode properly.'],
      c: ['tip', 'Write comparators with `Integer.compare` or `Comparator.comparingInt`, never with subtraction.'], on: ['box'], note: 'Comparator<Integer> bad = (p, q) -> p - q;   bad.compare(Integer.MIN_VALUE, 1) → 2147483647', m: ['8', '256', '1'] },
    { tag: 'CASE', n: 'Production bug', h: 'Case: the counter that worked in every test',
      p: ['A shop compared stock reservations with `if (reserved.get(sku) == available.get(sku))`, both maps of type `Map<String, Integer>`. Every unit test used quantities like 5 and 10, all inside the cache, so `==` compared shared objects and passed. In production a warehouse held 300 units of a product, the two `Integer` objects were different, and the check failed every time, blocking orders for exactly the best-selling items.',
        'The fix was `Objects.equals(reserved.get(sku), available.get(sku))`, plus a test with a value above 127 and a static analysis rule that forbids `==` on boxed types. The lesson generalises: boundary tests for wrappers must cross the cache edge (127/128), and code that compares numbers from maps, JSON or JPA entities, which are all boxed, should unbox or use `equals` explicitly.'],
      c: ['key', 'Test wrapper comparisons with values above 127, or the cache will hide the bug.'], bad: ['heap'], on: ['cache'], o: { mem: { c: ['reserved.get("A") → Integer#cache[5],  available.get("A") → Integer#cache[5]  → == true', 'reserved.get("B") → Integer#7 { 300 },  available.get("B") → Integer#9 { 300 }  → == false'], hl: [1] } }, note: 'if (reserved.get(sku) == available.get(sku))   →   if (Objects.equals(reserved.get(sku), available.get(sku)))', m: ['8', '256', '1'] },
    { tag: 'INTERVIEW', n: 'Interview set', h: 'Interview: the five wrapper questions',
      p: ['Expect these: (1) why `127 == 127` but not `128 == 128` for `Integer` (identity plus the -128..127 cache, configurable with `AutoBoxCacheMax`); (2) what autoboxing compiles to (`valueOf`, `intValue`); (3) how unboxing causes `NullPointerException` (map lookups, nullable fields, the ternary); (4) what `list.remove(1)` does on a `List<Integer>` (index, because widening/exact match wins over boxing); (5) why `Long.equals(Integer)` is false.',
        'Strong answers add the fix and the design rule each time: use `equals` or primitives, `getOrDefault`, same-type ternary branches, `remove(Integer.valueOf(x))`, and literals with the right suffix. Bonus points for mentioning that `Double.equals` treats `NaN` as equal to itself and `0.0` as different from `-0.0`, exactly the opposite of `==` on primitives.'],
      c: ['key', 'Explain the mechanism (identity, cache, inserted calls), then give the fix.'], on: ['prim', 'box', 'cache', 'heap'], note: 'Double.valueOf(Double.NaN).equals(Double.NaN) → true   ·   Double.NaN == Double.NaN → false', m: ['8', '256', '5'] },
    { tag: 'RECAP', n: 'Rules', h: 'Recap: wrapper and boxing rules',
      p: ['Eight immutable, final wrappers; the numeric ones extend `Number`. Boxing calls `valueOf`, unboxing calls `xxxValue()`. `valueOf` caches -128..127 (Integer, Short, Long, Byte), 0..127 (Character) and both Booleans; never `Float` or `Double`. `new Integer` is deprecated for removal. Compare values with `equals`, `Objects.equals` or by unboxing; `equals` across wrapper types is always false.',
        'Unboxing null throws `NullPointerException` (map lookups, nullable fields, `?:` with a primitive branch). Overload resolution prefers widening, then boxing, then varargs, so `list.remove(1)` removes an index. Avoid boxing in hot loops and large collections; use primitives, primitive arrays and primitive streams.'],
      table: [['Rule', 'Detail'], ['Boxing / unboxing', '`Integer.valueOf(i)` / `n.intValue()`'], ['Cache', '-128..127 (Integer/Short/Long/Byte), Character 0..127, Boolean'], ['Compare', '`equals` / `Objects.equals` / unbox; never `==`'], ['Cross-type equals', '`Long.equals(Integer)` → false'], ['NPE', 'unboxing null: get(), fields, ternary'], ['Overloads', 'widening > boxing > varargs; `remove(int)` vs `remove(Object)`'], ['Performance', 'primitives in loops; IntStream; int[]']],
      c: ['key', 'Wrappers are objects: compare with equals, beware null, and keep them out of hot loops.'], on: ['prim', 'box', 'cache', 'heap'], note: 'Objects.equals(a, b)   ·   map.getOrDefault(k, 0)   ·   list.remove(Integer.valueOf(x))', m: ['8', '256', '5'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', note: 'The cache, cross-type equals, unboxing NPEs, ternary promotion and remove(int).', src: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Integer a = 127, b = 127, c = 128, d = 128;
        System.out.println((a == b) + " " + (c == d) + " " + c.equals(d) + " " + (c == 128));

        Long l = 127L;
        System.out.println(l.equals(127) + " " + l.equals(127L) + " " + (l == 127));

        Map<String, Integer> stock = new HashMap<>(Map.of("pen", 3));
        Integer pens = stock.get("pen"), ink = stock.get("ink");
        System.out.println(pens + 1);
        try {
            int n = ink;                                  // ink.intValue() on null
        } catch (NullPointerException e) {
            System.out.println("NPE unboxing null");
        }
        System.out.println(stock.getOrDefault("ink", 0));

        boolean cond = true;
        Integer none = null;
        try {
            Integer r = cond ? none : 0;                  // the conditional has type int
            System.out.println(r);
        } catch (NullPointerException e) {
            System.out.println("NPE in ternary");
        }
        Object o = true ? Integer.valueOf(1) : Double.valueOf(2);
        System.out.println(o + " " + o.getClass().getSimpleName());

        List<Integer> list = new ArrayList<>(List.of(10, 20, 30));
        list.remove(1);                                   // index 1
        list.remove(Integer.valueOf(10));                 // value 10
        System.out.println(list);

        System.out.println(Double.valueOf(Double.NaN).equals(Double.NaN) + " " + (Double.NaN == Double.NaN)
            + " " + Double.valueOf(0.0).equals(-0.0) + " " + (0.0 == -0.0));
        System.out.println((Integer.parseInt("+42") + Integer.valueOf("8")) + " " + Boolean.parseBoolean("yes")
            + " " + Integer.toBinaryString(10) + " " + Integer.toUnsignedString(-1));
    }
}`, out: `true false true true
false true true
4
NPE unboxing null
0
NPE in ternary
1.0 Double
[30]
true false false true
50 false 1010 4294967295` },
  codes: [
    { title: 'JAVA', name: 'Main.java', noviz: true, note: 'Overload phases, the boxed accumulator, x != y for equal values, and the subtraction comparator.', src: `import java.util.*;

public class Main {
    static String f(long x) { return "long"; }
    static String f(Integer x) { return "Integer"; }
    static String f(int... x) { return "varargs"; }
    static String g(Object x) { return "Object"; }
    static String g(double x) { return "double"; }

    public static void main(String[] args) {
        int i = 5;
        System.out.println(f(i) + " " + g(i) + " " + g(Integer.valueOf(5)));

        Long sum = 0L;                       // boxed accumulator: a new Long almost every step
        for (int k = 0; k < 1000; k++) sum += k;
        long fast = 0;
        for (int k = 0; k < 1000; k++) fast += k;
        System.out.println(sum + " " + fast + " " + sum.equals(fast));

        Integer x = 1000, y = 1000;
        System.out.println(x <= y && x >= y && x != y);

        Comparator<Integer> bad = (p, q) -> p - q;
        System.out.println(bad.compare(Integer.MIN_VALUE, 1) + " " + Integer.compare(Integer.MIN_VALUE, 1));

        Character boxed = 'A';
        System.out.println(Character.isLetter(boxed) + " " + (char) (boxed + 1) + " " + Character.getNumericValue('7'));
    }
}`, out: `long double Object
499500 499500 true
true
2147483647 -1
true B 7` },
  ],
  quiz: [
    ['What does `Integer c = 128, d = 128; c == d` print?', ['true', 'false', 'It depends on equals'], 1, 'Outside the -128..127 cache each boxing creates a new object.'],
    ['What does `list.remove(1)` leave in a `List<Integer>` holding [10, 20, 1]?', ['[10, 20]', '[10, 1]', 'It throws'], 1, 'remove(int index) matches in phase 1, before boxing, so index 1 (the 20) is removed.'],
    ['Why does `Integer r = cond ? none : 0;` throw when none is null?', ['Integer cannot hold null', 'The conditional’s type is int, so none is unboxed', 'cond is false'], 1, 'A wrapper and a primitive branch give a primitive result type.'],
  ],
  cheat: ['8 wrappers, immutable and final; numeric ones extend Number.', 'Boxing = valueOf(), unboxing = xxxValue(); n++ on Integer creates a new object.', 'Cache: Integer/Short/Long/Byte -128..127, Character 0..127, Boolean; no Float/Double. -XX:AutoBoxCacheMax.', '== on wrappers = identity; use equals / Objects.equals / unbox. Long.equals(Integer) → false.', 'NPE on unboxing: map.get, nullable fields, `cond ? wrapper : primitive`.', 'Overloads: widening > boxing > varargs; list.remove(1) = index; remove(Integer.valueOf(1)) = value.', 'Boxed accumulators and List<Integer> cost objects; use long, int[], IntStream.', 'Integer.compare not a - b; parseInt vs valueOf; parseBoolean("yes") = false; Double.equals(NaN) = true.'],
}),
};
