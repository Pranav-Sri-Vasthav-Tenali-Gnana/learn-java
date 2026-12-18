export default {
'enums-deep': [
  ['m', 'What does javac compile `enum Day { MON, TUE }` into?', ['A final class extending `java.lang.Enum<Day>` with a public static final field per constant', 'An interface with int constants', 'A class with public static int fields', 'A record with two components'], 0, 'Each constant becomes a public static final Day field holding the only instance with that name.'],
  ['m', 'Which two values does every enum constant pass to the `Enum` constructor behind the scenes?', ['Its hash code and class', 'Its toString and index', 'Nothing: Enum has no constructor', 'Its name and its ordinal'], 3, 'javac adds hidden (String name, int ordinal) parameters to the enum’s constructor.'],
  ['m', 'What access modifier does an enum constructor have?', ['public', 'protected', 'package-private by default, public allowed', 'Implicitly private; public or protected is a compile error'], 3, 'Enum constructors are always private so that no code can create extra instances.'],
  ['m', 'What does `Planet.values()` return?', ['The internal $VALUES array itself', 'An unmodifiable List', 'An EnumSet of all constants', 'A new clone of the constants array, in declaration order'], 3, 'values() clones so callers cannot corrupt the shared array; cache it if called in a hot loop.'],
  ['m', 'What happens on `Day.valueOf("fri")` when the constant is declared as `FRI`?', ['Returns FRI (case-insensitive)', 'Returns null', 'Throws NullPointerException', 'Throws IllegalArgumentException: No enum constant Day.fri'], 3, 'valueOf matches the name exactly and throws IAE for unknown names.'],
  ['m', 'Why is comparing enums with `==` preferred over `equals`?', ['`==` is null-safe and type-checked, and each constant has exactly one instance', '`equals` is not defined for enums', '`==` compares ordinals', '`equals` compares names case-insensitively'], 0, 'Enum equals is final identity anyway; == avoids an NPE on a null left side and rejects comparing unrelated enum types.'],
  ['m', 'What does `Day.FRI.compareTo(Day.MON)` return when the order is MON…SUN?', ['4', '-4', '1', 'It throws: enums are not Comparable'], 0, 'compareTo is final and returns ordinal difference: 4 - 0.'],
  ['m', 'A constant has a body: `PLUS { int apply(int a, int b) { return a + b; } }`. What does `PLUS.getClass()` return?', ['Op', 'Enum', 'Object', 'An anonymous subclass such as Op$1'], 3, 'Constant bodies compile to anonymous subclasses; use getDeclaringClass() to get Op.'],
  ['m', 'Why declare `abstract int apply(int a, int b);` in an enum with constant bodies?', ['The compiler then forces every constant to implement apply', 'To make the enum an interface', 'To allow subclassing from outside', 'It speeds up switch statements'], 0, 'Missing implementations become compile errors instead of a forgotten switch case.'],
  ['m', 'Why may an enum constructor not read a non-constant static field of the same enum?', ['Static fields are private', 'Constructors cannot see statics at all', 'It is allowed and always works', 'The constants are built during static initialisation, before later static fields are assigned'], 3, 'Constants are initialised first; static fields declared after them are still default values. Constant variables are inlined, so they are fine.'],
  ['m', 'In a classic `switch (day)` statement, how are enum case labels written before Java 21?', ['case Day.MON:', 'case "MON":', 'case MON:', 'case 0:'], 2, 'Bare constant names; qualified labels became legal in Java 21.'],
  ['m', 'A switch expression covers every constant of `Size` and has no `default`. A new constant `XXL` is added. What happens?', ['The switch expression no longer compiles until XXL is handled', 'The switch silently returns 0', 'It compiles and throws at run time', 'Nothing: default is implied'], 0, 'Exhaustiveness is checked at compile time, which is why leaving out default is the safer choice.'],
  ['m', 'Why is storing `ordinal()` in a database a bug?', ['Ordinals are random', 'Ordinals are not serialisable', 'Databases cannot store ints', 'Ordinals change when constants are inserted or reordered, so stored numbers start meaning other constants'], 3, 'Store name() or a stable code field; JPA’s @Enumerated(EnumType.STRING) does the former.'],
  ['m', 'How does `EnumSet` store membership for an enum with 10 constants?', ['A HashMap', 'A sorted array', 'Bits of a single long (RegularEnumSet)', 'A linked list'], 2, 'Up to 64 constants fit in one long; JumboEnumSet uses long[] beyond that.'],
  ['m', 'What does `EnumSet.complementOf(EnumSet.of(SAT, SUN))` return for Day MON…SUN?', ['[SAT, SUN]', 'An empty set', '[MON, TUE, WED, THU, FRI]', 'It throws'], 2, 'complementOf flips the bits: every constant not in the given set.'],
  ['m', 'In what order does an `EnumMap` iterate its keys?', ['Insertion order', 'Hash order', 'Alphabetical order', 'Declaration (ordinal) order'], 3, 'EnumMap stores values in an array indexed by ordinal, so iteration follows declaration order.'],
  ['m', 'Which statement about `EnumMap` and nulls is true?', ['Null keys and values are both allowed', 'Null keys throw NullPointerException; null values are allowed', 'Neither is allowed', 'Null keys are allowed, null values are not'], 1, 'Keys must be constants of the enum; values may be null.'],
  ['m', 'Why does reflection fail to create a second instance of `enum Registry { INSTANCE; }`?', ['The constructor is final', 'Constructor.newInstance throws IllegalArgumentException for enum classes', 'setAccessible is ignored', 'The JVM unloads the class'], 1, 'The JDK explicitly refuses: “Cannot reflectively create enum objects”.'],
  ['m', 'What is written to the stream when an enum constant is serialised?', ['All its fields', 'Its ordinal only', 'Only its name; deserialising calls valueOf', 'Nothing; enums are not Serializable'], 2, 'Only the name travels, so the singleton per constant is preserved and fields are never serialised.'],
  ['m', 'You need an extensible set of operations that plugins can add to. What is the idiomatic design?', ['Extend the enum in the plugin', 'An interface that several enums implement', 'Reflection to add constants', 'An abstract enum'], 1, 'Enums cannot be extended, but they can implement an interface; APIs accept the interface type.'],
  ['o', `import java.util.*;

enum Level { LOW, MEDIUM, HIGH }

public class Main {
    public static void main(String[] args) {
        System.out.println(Level.HIGH.ordinal() + " " + Level.valueOf("LOW").compareTo(Level.HIGH));
    }
}`, ['2 -2', '3 -2', '2 2', '2 -1'], 0, 'HIGH is at index 2; LOW.compareTo(HIGH) = 0 - 2.'],
  ['o', `import java.util.*;

enum Coin {
    PENNY(1), NICKEL(5), DIME(10);
    final int cents;
    Coin(int cents) { this.cents = cents; }
}

public class Main {
    public static void main(String[] args) {
        int sum = 0;
        for (Coin c : Coin.values()) sum += c.cents;
        System.out.println(sum + " " + Coin.DIME);
    }
}`, ['16 10', '16 DIME', '3 DIME', '16 Coin.DIME'], 1, 'The fields sum to 16; toString of a constant is its name.'],
  ['o', `import java.util.*;

enum Color {
    RED, GREEN;
    @Override public String toString() { return name().toLowerCase(); }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(Color.RED + " " + Color.RED.name() + " " + Color.valueOf("GREEN"));
    }
}`, ['red RED green', 'RED RED GREEN', 'red red green', 'red RED GREEN'], 0, 'toString is overridden for display; name() stays the identifier; println of valueOf’s result calls toString.'],
  ['o', `import java.util.*;

enum Op {
    ADD { int apply(int a, int b) { return a + b; } },
    SUB { int apply(int a, int b) { return a - b; } };
    abstract int apply(int a, int b);
}

public class Main {
    public static void main(String[] args) {
        Op op = Op.SUB;
        System.out.println(op.apply(10, 3) + " " + (op.getClass() == Op.class) + " " + (op.getDeclaringClass() == Op.class));
    }
}`, ['7 true true', '7 false true', '13 false true', '7 false false'], 1, 'SUB has a body, so its class is an anonymous subclass (Op$2); getDeclaringClass() is Op.'],
  ['o', `import java.util.*;

enum Day { MON, TUE, WED, THU, FRI, SAT, SUN }

public class Main {
    public static void main(String[] args) {
        EnumSet<Day> s = EnumSet.range(Day.WED, Day.FRI);
        s.add(Day.MON);
        System.out.println(s);
    }
}`, ['[WED, THU, FRI, MON]', '[MON, WED, THU, FRI]', '[WED, FRI, MON]', '[MON, WED, FRI]'], 1, 'EnumSet iterates in declaration order regardless of insertion order.'],
  ['o', `import java.util.*;

enum Day { MON, TUE, WED }

public class Main {
    public static void main(String[] args) {
        Map<Day, String> m = new EnumMap<>(Day.class);
        m.put(Day.WED, "gym");
        m.put(Day.MON, "work");
        m.put(Day.WED, "swim");
        System.out.println(m + " " + m.size());
    }
}`, ['{WED=gym, MON=work} 2', '{MON=work, WED=swim} 2', '{WED=swim, MON=work} 2', '{MON=work, WED=gym, WED=swim} 3'], 1, 'Declaration order, and the second put replaces the value for WED.'],
  ['o', `import java.util.*;

enum Size { S, M, L }

public class Main {
    static int price(Size s) {
        return switch (s) {
            case S -> 1;
            case M, L -> 2;
        };
    }
    public static void main(String[] args) {
        int total = 0;
        for (Size s : Size.values()) total += price(s);
        System.out.println(total);
    }
}`, ['3', '4', '5', '6'], 2, '1 + 2 + 2 = 5; M and L share one arm.'],
  ['o', `import java.util.*;

enum Size { S, M, L }

public class Main {
    public static void main(String[] args) {
        Size s = null;
        try {
            switch (s) {
                case S: System.out.println("s"); break;
                default: System.out.println("other");
            }
        } catch (NullPointerException e) {
            System.out.println("NPE");
        }
    }
}`, ['other', 's', 'NPE', 'nothing is printed'], 2, 'A classic switch on a null enum throws NullPointerException; default does not catch null.'],
  ['o', `import java.util.*;

enum Day { MON, TUE }

public class Main {
    public static void main(String[] args) {
        Day[] a = Day.values();
        a[0] = Day.TUE;
        System.out.println(Day.values()[0] + " " + a[0] + " " + (Day.values() == Day.values()));
    }
}`, ['TUE TUE true', 'MON TUE true', 'MON TUE false', 'TUE TUE false'], 2, 'values() returns a fresh clone each call, so changing it affects nothing and two calls give different arrays.'],
  ['o', `import java.util.*;

enum Phase {
    SOLID, LIQUID, GAS;
    Phase next() { return values()[(ordinal() + 1) % values().length]; }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(Phase.LIQUID.next() + " " + Phase.GAS.next());
    }
}`, ['GAS SOLID', 'SOLID GAS', 'GAS GAS', 'LIQUID SOLID'], 0, 'LIQUID (1) + 1 = GAS; GAS (2) + 1 wraps to 0 = SOLID. Fine for cycling, but it depends on declaration order.'],
  ['o', `import java.util.*;

enum Fruit { APPLE, BANANA }

public class Main {
    public static void main(String[] args) {
        Fruit f = null;
        System.out.print(f == Fruit.APPLE);
        try {
            System.out.print(" " + f.equals(Fruit.APPLE));
        } catch (NullPointerException e) {
            System.out.print(" NPE");
        }
        System.out.println();
    }
}`, ['false false', 'false NPE', 'NPE NPE', 'true NPE'], 1, '== on a null reference is just false; calling equals on null throws.'],
  ['o', `import java.util.*;

enum Level { LOW, HIGH }

public class Main {
    public static void main(String[] args) {
        List<Level> list = new ArrayList<>(List.of(Level.HIGH, Level.LOW, Level.HIGH));
        Collections.sort(list);
        System.out.println(list + " " + EnumSet.copyOf(list).size());
    }
}`, ['[HIGH, HIGH, LOW] 2', '[LOW, HIGH, HIGH] 3', '[LOW, HIGH, HIGH] 2', '[HIGH, LOW, HIGH] 2'], 2, 'Sorting uses ordinal order; the EnumSet keeps two distinct constants.'],
  ['t', 'What does the compiler generate for an enum, and why can no one create an extra instance?', 'javac turns enum E into a final class extending java.lang.Enum<E>. Each constant becomes a public static final field initialised in the static initialiser with new E(name, ordinal, …), and a private $VALUES array backs the generated values() (which clones it) and valueOf(String). With constant-specific bodies the class is not final but each body is an anonymous subclass.\nNo extra instance can exist because the constructor is implicitly private and new on an enum is a compile error even inside it, Constructor.newInstance refuses enum classes, clone() is final and throws, and deserialisation resolves constants by name through valueOf.'],
  ['t', 'Why is `ordinal()` dangerous, and what should you use instead?', 'ordinal() is the position of the constant in the declaration. It changes whenever someone inserts, deletes or reorders constants, so anything derived from it (database columns, array indexes, computed numbers) silently changes meaning without any compile or run-time error.\nUse an explicit field when a constant needs a number (TRIO(3)), persist name() or a stable code (JPA @Enumerated(EnumType.STRING) rather than the ORDINAL default), and use EnumMap/EnumSet instead of arrays indexed by ordinal: they rely on ordinal internally but are rebuilt consistently from the current class.'],
  ['t', 'Explain constant-specific method bodies and when you would prefer them over a switch.', 'An enum can declare an abstract method and give each constant its own body, for example PLUS { int apply(int a, int b) { return a + b; } }. Each body compiles to an anonymous subclass, and the compiler checks that every constant implements the method.\nPrefer them when the behaviour belongs to the constant itself and every new constant must define it: there is no risk of a forgotten case. A switch expression is fine when the behaviour belongs to a different class (for example a pricing service deciding per Size), especially since an exhaustive switch expression without default also fails to compile when a constant is added.'],
  ['t', 'How are EnumSet and EnumMap implemented, and why are they faster than HashSet/HashMap?', 'EnumSet stores membership as a bit vector indexed by ordinal: RegularEnumSet uses one long for up to 64 constants and JumboEnumSet a long[] beyond that. add/contains/remove are single bit operations and bulk operations are word-wise AND/OR.\nEnumMap stores values in an Object[] indexed by the key’s ordinal, so get and put are array accesses with no hashing, no collisions and no entry objects. Both iterate in declaration order, reject null keys/elements, and their iterators are weakly consistent. They replace int bit flags and ordinal-indexed arrays with type-safe APIs.'],
  ['t', 'Why is a single-element enum the recommended singleton?', 'A classic singleton (private constructor plus static final INSTANCE) can be broken by serialisation, which creates a new object on readObject unless you add readResolve, and by reflection, which can call the private constructor after setAccessible(true).\nAn enum singleton is immune to both: only the name is serialised and resolved with valueOf, and Constructor.newInstance throws IllegalArgumentException for enum types. Initialisation is lazy and thread-safe through the JVM’s class-initialisation lock. The downsides are that it cannot extend a class and that frameworks like Spring usually manage singletons for you anyway.'],
  ['t', 'How does a switch on an enum work at the bytecode level, and what happens if the enum gains a constant after the switch was compiled?', 'javac does not switch on ordinal() directly. It generates a synthetic class with a $SwitchMap$ int array indexed by the run-time ordinal and filled at class initialisation by looking constants up by name, then switches on that array value (newer javac versions may use invokedynamic-based bootstraps for pattern switches). This keeps the compiled switch correct when constants are reordered.\nIf a new constant appears at run time that the compiled code does not know: a classic switch statement simply runs default (or nothing); an exhaustive switch expression without default hits a compiler-inserted default that throws MatchException (Java 21+) or IncompatibleClassChangeError (earlier).'],
  ['t', 'Why can an enum constructor not use a static field of the same enum, and how do you build a lookup map?', 'Enum constants are the first static fields of the class and are created in order during static initialisation. When a constructor runs, static fields declared after the constants still hold default values, so reading one would see null or 0. The compiler rejects such access, except for constant variables (static final primitives or Strings with constant initialisers), which are inlined.\nTo build a lookup such as code → constant, declare a private static final Map after the constants and fill it in a static block that loops over values(). By then all constants exist, and the lookup method can return Optional or throw a clear exception.'],
  ['t', 'Can enums extend classes or be extended? How do you make an extensible set of operations?', 'No. Every enum implicitly extends java.lang.Enum, and Java has single inheritance, so it cannot extend another class. Nothing outside can extend an enum either: its constructor is private and the class is final (or sealed to its constant bodies).\nEnums can implement interfaces, which gives the extensible-enum pattern: interface Operation { double apply(double x, double y); } implemented by enum BasicOperation and later enum ExtendedOperation. APIs accept Operation, or a bounded type <T extends Enum<T> & Operation> with a Class<T> when they also need values().'],
  ['t', 'When should you not use an enum?', 'Use an enum only for a set of values fixed at compile time with the same shape, such as days, card suits, HTTP methods or order states. If values are added at run time or maintained as data (product categories, country lists that change, user-defined tags) an enum forces a code change and redeploy for each one; store them in a table or configuration instead.\nIf each case needs different data, a sealed interface with records models it better than an enum with many nullable fields. And avoid mutable state on constants: they are global singletons shared by every thread.'],
  ['t', 'What do `name()` and `toString()` return, and why does the difference matter?', 'name() is final and always returns the identifier exactly as declared. toString() returns the same by default but can be overridden, for example to give a human-readable label like "Light blue".\nThe difference matters for round-trips: valueOf expects the name, so code that persists or parses enums must use name(), never toString(). Using toString() works until someone overrides it for display, and then parsing throws IllegalArgumentException. Serialisation frameworks such as Jackson use name() by default for the same reason.'],
  ['c', 'Coins with values', 'Write `enum Coin` with constants `PENNY(1)`, `NICKEL(5)`, `DIME(10)`, `QUARTER(25)`, a final `int cents` field and a method `static int total(java.util.List<Coin> coins)` that sums their cents. Add `static Coin ofCents(int cents)` returning the matching coin, or throwing `IllegalArgumentException` when none matches.', `enum Coin {
    PENNY, NICKEL, DIME, QUARTER;
    static int total(java.util.List<Coin> coins) { return 0; }
    static Coin ofCents(int cents) { return PENNY; }
}`, `checkEq(41, Coin.total(List.of(Coin.QUARTER, Coin.DIME, Coin.NICKEL, Coin.PENNY)), "total");
checkEq(0, Coin.total(List.of()), "empty");
checkEq(Coin.DIME, Coin.ofCents(10), "lookup");
checkEq(Coin.QUARTER, Coin.ofCents(25), "lookup 25");
boolean threw = false;
try { Coin.ofCents(3); } catch (IllegalArgumentException e) { threw = true; }
check(threw, "unknown cents");`, `enum Coin {
    PENNY(1), NICKEL(5), DIME(10), QUARTER(25);

    final int cents;
    Coin(int cents) { this.cents = cents; }

    private static final java.util.Map<Integer, Coin> BY_CENTS = new java.util.HashMap<>();
    static {
        for (Coin c : values()) BY_CENTS.put(c.cents, c);
    }

    static int total(java.util.List<Coin> coins) {
        int sum = 0;
        for (Coin c : coins) sum += c.cents;
        return sum;
    }

    static Coin ofCents(int cents) {
        Coin c = BY_CENTS.get(cents);
        if (c == null) throw new IllegalArgumentException("no coin worth " + cents);
        return c;
    }
}`],
  ['c', 'Calculator operations', 'Write `enum Calc` with constants `ADD("+")`, `SUB("-")`, `MUL("*")`, `DIV("/")`, a `String symbol()` accessor and an abstract-style `int apply(int a, int b)` implemented per constant (`DIV` throws `ArithmeticException` on division by zero, as int division does). Add `static Calc bySymbol(String s)` that throws `IllegalArgumentException` for an unknown symbol.', `enum Calc {
    ADD, SUB, MUL, DIV;
    String symbol() { return ""; }
    int apply(int a, int b) { return 0; }
    static Calc bySymbol(String s) { return ADD; }
}`, `checkEq(7, Calc.ADD.apply(3, 4), "add");
checkEq(-1, Calc.SUB.apply(3, 4), "sub");
checkEq(12, Calc.MUL.apply(3, 4), "mul");
checkEq(2, Calc.DIV.apply(9, 4), "div");
checkEq("*", Calc.MUL.symbol(), "symbol");
checkEq(Calc.DIV, Calc.bySymbol("/"), "bySymbol");
checkEq(Calc.SUB, Calc.bySymbol("-"), "bySymbol sub");
boolean a = false, b = false;
try { Calc.DIV.apply(1, 0); } catch (ArithmeticException e) { a = true; }
try { Calc.bySymbol("%"); } catch (IllegalArgumentException e) { b = true; }
check(a, "div by zero");
check(b, "unknown symbol");`, `enum Calc {
    ADD("+") { int apply(int a, int b) { return a + b; } },
    SUB("-") { int apply(int a, int b) { return a - b; } },
    MUL("*") { int apply(int a, int b) { return a * b; } },
    DIV("/") { int apply(int a, int b) { return a / b; } };

    private final String symbol;
    Calc(String symbol) { this.symbol = symbol; }

    String symbol() { return symbol; }
    abstract int apply(int a, int b);

    static Calc bySymbol(String s) {
        for (Calc c : values()) if (c.symbol.equals(s)) return c;
        throw new IllegalArgumentException("unknown operator " + s);
    }
}`],
  ['c', 'Weekly schedule with EnumMap', 'Given `enum Day { MON, TUE, WED, THU, FRI, SAT, SUN }`, write class `Schedule` with `void add(Day d, int hours)` (adds to that day’s total), `int hours(Day d)` (0 if none), `java.util.Set<Day> busyDays(int min)` returning the days with at least `min` hours as an `EnumSet`, and `int weekdayTotal()` summing MON–FRI. Use `EnumMap` and `EnumSet`.', `enum Day { MON, TUE, WED, THU, FRI, SAT, SUN }

class Schedule {
    void add(Day d, int hours) { }
    int hours(Day d) { return -1; }
    java.util.Set<Day> busyDays(int min) { return new java.util.HashSet<>(); }
    int weekdayTotal() { return -1; }
}`, `Schedule s = new Schedule();
s.add(Day.WED, 3); s.add(Day.MON, 8); s.add(Day.WED, 5); s.add(Day.SAT, 2);
checkEq(8, s.hours(Day.WED), "accumulates");
checkEq(0, s.hours(Day.SUN), "default 0");
checkEq("[MON, WED]", s.busyDays(8).toString(), "busy days in order");
check(s.busyDays(8) instanceof EnumSet, "EnumSet");
checkEq(16, s.weekdayTotal(), "weekday total");`, `enum Day { MON, TUE, WED, THU, FRI, SAT, SUN }

class Schedule {
    private final java.util.EnumMap<Day, Integer> hours = new java.util.EnumMap<>(Day.class);

    void add(Day d, int h) { hours.merge(d, h, Integer::sum); }

    int hours(Day d) { return hours.getOrDefault(d, 0); }

    java.util.Set<Day> busyDays(int min) {
        java.util.EnumSet<Day> out = java.util.EnumSet.noneOf(Day.class);
        for (var e : hours.entrySet()) if (e.getValue() >= min) out.add(e.getKey());
        return out;
    }

    int weekdayTotal() {
        int sum = 0;
        for (Day d : java.util.EnumSet.range(Day.MON, Day.FRI)) sum += hours(d);
        return sum;
    }
}`],
],
'enum-state-machines': [
  ['m', 'Why do four boolean flags (`paid`, `shipped`, `cancelled`, `delivered`) model an order lifecycle badly?', ['Booleans are slower than enums', 'Booleans cannot be persisted', 'Java limits a class to three booleans', 'They allow 16 combinations, most of them impossible states'], 3, 'An enum field allows exactly one of the legal states at a time.'],
  ['m', 'In a finite state machine, what is a terminal state?', ['The initial state', 'A state reached by every event', 'A state that throws', 'A state with no outgoing transitions'], 3, 'DELIVERED and CANCELLED accept no further moves.'],
  ['m', 'What is a guard in a state machine?', ['A lock around the context', 'The initial state', 'A logging action', 'An extra condition that must hold for a transition to be allowed'], 3, 'For example: ship only if the address is verified.'],
  ['m', 'Which exception type best signals “cannot cancel a shipped order”?', ['IllegalArgumentException', 'NullPointerException', 'IllegalStateException', 'UnsupportedOperationException'], 2, 'The argument is fine; the object is in the wrong state for the operation.'],
  ['m', 'Where should an order’s current status be stored?', ['In a static field of the Status enum', 'In a mutable field on the enum constant', 'In the transition table', 'In a field of the Order object'], 3, 'Enum constants are shared JVM-wide; each order needs its own status field.'],
  ['m', 'What is the main benefit of an `EnumMap<Status, EnumSet<Status>>` transition table over a switch?', ['It uses less memory than nothing', 'It allows null states', 'It is the only thread-safe option', 'The rules are data: printable, validatable at class load and usable by a UI'], 3, 'A table can be validated, rendered and queried; switch logic cannot without parsing code.'],
  ['m', 'Where must the static block that fills an enum’s transition table appear?', ['Before the constants', 'In the constructor', 'After the constants, so they already exist', 'In main'], 2, 'Constants are created first during static initialisation; a later static block can safely reference them.'],
  ['m', 'Why does `case NEW -> …` in a switch expression over all states help when a new state is added?', ['It runs faster', 'It adds the state automatically', 'It throws at run time', 'The switch no longer compiles until the new state is handled'], 3, 'Switch expressions must be exhaustive, so a missing state is a compile error (as long as there is no default).'],
  ['m', 'In the constant-body version, `LOCKED { Turnstile on(Event e) { … } }`, what must not be stored on `LOCKED`?', ['Its name', 'A reference to UNLOCKED', 'Per-turnstile data such as a coin counter', 'An abstract method'], 2, 'LOCKED is one shared instance; per-object data belongs in the context.'],
  ['m', 'How do you make the check-and-move atomic when several threads share an order?', ['Mark the enum volatile', 'Use EnumSet', 'Use synchronized on moveTo, or an AtomicReference<Status> with compareAndSet', 'It is atomic already'], 2, 'Reading the state, checking and writing must happen as one step.'],
  ['m', 'What is the SQL equivalent of a safe state transition?', ['UPDATE orders SET status = ? WHERE id = ?', 'DELETE then INSERT', 'SELECT … FOR SHARE', 'UPDATE orders SET status = ? WHERE id = ? AND status = ?, then check one row changed'], 3, 'The extra condition makes the update conditional on the expected current state (optimistic check).'],
  ['m', 'What is the enum form of the Strategy pattern?', ['One constant per algorithm, each implementing a common method', 'A switch in every caller', 'A static utility class', 'An abstract class with one subclass'], 0, 'Callers hold a constant and call its method; adding an algorithm is one constant.'],
  ['m', 'When is passing a lambda to the enum constructor (`STANDARD(kg -> 5 + kg)`) preferable to a constant body?', ['When the behaviour is one short formula', 'When the behaviour spans several methods', 'Never: lambdas cannot be stored in enums', 'Only for abstract methods'], 0, 'Lambdas read like a table and avoid one anonymous class per constant.'],
  ['m', 'What problem does the nested strategy enum (`PayrollDay` with `PayType`) solve?', ['Serialization of enums', 'Thread safety', 'Many outer constants sharing few behaviours without a switch that new constants can forget', 'Reflection attacks'], 2, 'Each day must choose its pay type in its constructor call; the compiler enforces it.'],
  ['m', 'Where should actions such as sending an email after a transition run?', ['Inside the enum constant', 'Before the guard is checked', 'In a static initialiser', 'In the context or service, after the move succeeds'], 3, 'Keeping the enum pure makes it easy to test; actions after success mean rejected moves have no side effects.'],
  ['m', 'When is a sealed interface with records a better model than an enum of states?', ['When states carry different data', 'When there are fewer than three states', 'When states have no data', 'Never'], 0, 'Enums suit dataless states; records let each state hold its own fields while switches stay exhaustive.'],
  ['m', 'When is a library such as Spring Statemachine or a workflow engine justified?', ['For any lifecycle with more than two states', 'When the machine needs persistence across restarts, timers, hierarchical states or long-running steps', 'To avoid writing enums', 'For better performance'], 1, 'Most lifecycles are five to ten states that an enum and a table handle completely.'],
  ['m', 'How should a state be persisted in a database?', ['As ordinal()', 'As toString()', 'As name() (or a stable code), read back with valueOf', 'As a serialized Java object'], 2, 'name() is stable under reordering; renaming a constant needs a data migration.'],
  ['m', 'A turnstile in state LOCKED receives PUSH. With `LOCKED { on(e) = e == COIN ? UNLOCKED : LOCKED }`, what is the new state?', ['UNLOCKED', 'LOCKED', 'An exception', 'null'], 1, 'Only COIN unlocks; pushing a locked turnstile leaves it locked.'],
  ['m', 'Why should a rejected transition check before changing any field?', ['To keep failure atomicity: the context stays exactly as it was', 'Because exceptions cannot be thrown after assignment', 'For performance only', 'It does not matter'], 0, 'A half-applied move (history added, state not changed) would corrupt the audit trail.'],
  ['o', `import java.util.*;

enum Light {
    RED, GREEN, YELLOW;
    Light next() {
        return switch (this) {
            case RED -> GREEN;
            case GREEN -> YELLOW;
            case YELLOW -> RED;
        };
    }
}

public class Main {
    public static void main(String[] args) {
        Light l = Light.YELLOW;
        for (int i = 0; i < 4; i++) l = l.next();
        System.out.println(l);
    }
}`, ['RED', 'GREEN', 'YELLOW', 'It does not compile'], 0, 'YELLOW→RED→GREEN→YELLOW→RED after four steps.'],
  ['o', `import java.util.*;

enum Door {
    OPEN   { Door on(String e) { return e.equals("close") ? CLOSED : this; } },
    CLOSED { Door on(String e) { return e.equals("open") ? OPEN : e.equals("lock") ? LOCKED : this; } },
    LOCKED { Door on(String e) { return e.equals("unlock") ? CLOSED : this; } };
    abstract Door on(String e);
}

public class Main {
    public static void main(String[] args) {
        Door d = Door.OPEN;
        for (String e : List.of("lock", "close", "lock", "open", "unlock"))
            d = d.on(e);
        System.out.println(d);
    }
}`, ['OPEN', 'CLOSED', 'LOCKED', 'It throws'], 1, 'lock ignored (OPEN), close → CLOSED, lock → LOCKED, open ignored, unlock → CLOSED.'],
  ['o', `import java.util.*;

enum S {
    A, B, C;
    private static final Map<S, Set<S>> NEXT = new EnumMap<>(S.class);
    static {
        NEXT.put(A, EnumSet.of(B, C));
        NEXT.put(B, EnumSet.of(C));
        NEXT.put(C, EnumSet.noneOf(S.class));
    }
    boolean canMoveTo(S t) { return NEXT.get(this).contains(t); }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(S.A.canMoveTo(S.C) + " " + S.B.canMoveTo(S.A) + " " + S.C.canMoveTo(S.C));
    }
}`, ['true false false', 'true true false', 'false false false', 'true false true'], 0, 'A→C is listed; B→A and C→C are not.'],
  ['o', `import java.util.*;

enum St { NEW, PAID, DONE }

class Job {
    St st = St.NEW;
    List<String> log = new ArrayList<>();
    void move(St to) {
        log.add(st + ">" + to);
        if (to.ordinal() != st.ordinal() + 1) throw new IllegalStateException();
        st = to;
    }
}

public class Main {
    public static void main(String[] args) {
        Job j = new Job();
        try { j.move(St.DONE); } catch (IllegalStateException e) { }
        j.move(St.PAID);
        System.out.println(j.st + " " + j.log);
    }
}`, ['PAID [NEW>PAID]', 'PAID [NEW>DONE, NEW>PAID]', 'DONE [NEW>DONE]', 'NEW [NEW>DONE]'], 1, 'The log is written before the check, so the rejected move still leaves a history entry: a failure-atomicity bug.'],
  ['o', `import java.util.*;
import java.util.function.*;

enum Fee {
    FLAT(a -> 10), PERCENT(a -> a / 20), NONE(a -> 0);
    private final IntUnaryOperator f;
    Fee(IntUnaryOperator f) { this.f = f; }
    int on(int amount) { return f.applyAsInt(amount); }
}

public class Main {
    public static void main(String[] args) {
        int sum = 0;
        for (Fee fee : Fee.values()) sum += fee.on(500);
        System.out.println(sum);
    }
}`, ['10', '25', '35', '510'], 2, '10 + 500/20 (25) + 0 = 35.'],
  ['o', `import java.util.*;

enum Phase {
    SOLID, LIQUID, GAS;
    static Phase after(Phase p, String event) {
        return switch (event) {
            case "melt" -> p == SOLID ? LIQUID : p;
            case "boil" -> p == LIQUID ? GAS : p;
            default -> p;
        };
    }
}

public class Main {
    public static void main(String[] args) {
        Phase p = Phase.SOLID;
        for (String e : new String[] {"boil", "melt", "boil", "melt"}) p = Phase.after(p, e);
        System.out.println(p);
    }
}`, ['SOLID', 'LIQUID', 'GAS', 'It throws'], 2, 'boil ignored on SOLID, melt → LIQUID, boil → GAS, melt ignored.'],
  ['o', `import java.util.*;

enum Day {
    MON(Kind.WORK), SAT(Kind.REST), SUN(Kind.REST);
    final Kind kind;
    Day(Kind k) { kind = k; }
    enum Kind {
        WORK { int rate() { return 1; } },
        REST { int rate() { return 2; } };
        abstract int rate();
    }
}

public class Main {
    public static void main(String[] args) {
        int total = 0;
        for (Day d : Day.values()) total += 8 * d.kind.rate();
        System.out.println(total + " " + Day.SAT.kind);
    }
}`, ['24 REST', '40 REST', '40 SAT', '24 WORK'], 1, '8·1 + 8·2 + 8·2 = 40; the kind of SAT prints as REST.'],
  ['o', `import java.util.*;

enum State { IDLE, RUNNING, STOPPED }

public class Main {
    public static void main(String[] args) {
        Map<State, Integer> visits = new EnumMap<>(State.class);
        State[] path = {State.RUNNING, State.IDLE, State.RUNNING, State.STOPPED};
        for (State s : path) visits.merge(s, 1, Integer::sum);
        System.out.println(visits);
    }
}`, ['{RUNNING=2, IDLE=1, STOPPED=1}', '{IDLE=1, RUNNING=2, STOPPED=1}', '{IDLE=1, RUNNING=1, STOPPED=1}', '{STOPPED=1, RUNNING=2, IDLE=1}'], 1, 'EnumMap prints in declaration order and merge counts the two RUNNING visits.'],
  ['o', `import java.util.*;

enum Mode {
    ON, OFF;
    Mode toggle() { return this == ON ? OFF : ON; }
}

public class Main {
    public static void main(String[] args) {
        Mode a = Mode.ON;
        Mode b = a.toggle();
        a.toggle();
        System.out.println(a + " " + b + " " + (b.toggle() == a));
    }
}`, ['OFF OFF true', 'ON OFF true', 'ON OFF false', 'OFF ON false'], 1, 'toggle returns a constant and changes nothing; a stays ON, and OFF.toggle() is the same ON instance.'],
  ['o', `import java.util.*;

enum Step {
    DRAFT, REVIEW, PUBLISHED;
    Step advance() {
        if (this == PUBLISHED) throw new IllegalStateException("already " + this);
        return values()[ordinal() + 1];
    }
}

public class Main {
    public static void main(String[] args) {
        Step s = Step.DRAFT;
        try {
            while (true) { s = s.advance(); System.out.print(s + " "); }
        } catch (IllegalStateException e) {
            System.out.println("| " + e.getMessage());
        }
    }
}`, ['REVIEW PUBLISHED | already PUBLISHED', 'DRAFT REVIEW PUBLISHED | already PUBLISHED', 'REVIEW | already REVIEW', 'REVIEW PUBLISHED'], 0, 'Two advances succeed, the third is rejected from the terminal state.'],
  ['o', `import java.util.*;

enum Sig { STOP, GO }

public class Main {
    public static void main(String[] args) {
        Set<Sig> seen = EnumSet.noneOf(Sig.class);
        Sig s = Sig.GO;
        for (int i = 0; i < 3; i++) {
            seen.add(s);
            s = (s == Sig.GO) ? Sig.STOP : Sig.GO;
        }
        System.out.println(seen + " " + s);
    }
}`, ['[GO, STOP] GO', '[STOP, GO] STOP', '[STOP, GO] GO', '[GO, STOP] STOP'], 1, 'EnumSet prints in declaration order (STOP is declared first), and three toggles from GO end on STOP.'],
  ['o', `import java.util.*;

enum Ticket {
    OPEN, CLOSED;
    private static int changes = 0;
    Ticket flip() { changes++; return this == OPEN ? CLOSED : OPEN; }
    static int changes() { return changes; }
}

public class Main {
    public static void main(String[] args) {
        Ticket a = Ticket.OPEN.flip();
        Ticket b = Ticket.OPEN.flip().flip();
        System.out.println(a + " " + b + " " + Ticket.changes());
    }
}`, ['CLOSED OPEN 3', 'CLOSED CLOSED 3', 'CLOSED OPEN 1', 'OPEN OPEN 3'], 0, 'The static counter is shared by every caller: 1 + 2 = 3 flips. That is exactly why mutable state on an enum is global state.'],
  ['t', 'How would you model an order lifecycle in Java, and why not with boolean flags or a String?', 'Use one enum field, Status { NEW, PAID, SHIPPED, DELIVERED, CANCELLED }, on the Order. Flags allow 2^n combinations, most of them impossible (shipped but not paid), and every method must check several of them in the right order. A String status accepts typos and case variants and gives no compile-time help.\nWith an enum, the order is in exactly one legal state, switches over it are checked for exhaustiveness, and the transition rules can live in one place: a switch expression, constant-specific methods, or an EnumMap<Status, EnumSet<Status>> table. The Order enforces them in a moveTo method that throws IllegalStateException for illegal moves.'],
  ['t', 'Compare the three ways to encode transitions with an enum.', 'A switch expression inside the enum (next(event)) is the most readable for tiny machines and the compiler checks that every state is covered, but logic grows inline and it is code, not data. Constant-specific methods (LOCKED { on(e) }) put each state’s behaviour in the state itself, the enum form of the State pattern, with an abstract method forcing every state to implement it.\nAn EnumMap<State, EnumSet<State>> (or EnumMap<State, EnumMap<Event, State>>) table stores the diagram as data: it can be validated in a static block, printed, exposed to a UI to enable buttons, and tested by looping over all pairs. Lookups are an array access plus a bit test.'],
  ['t', 'Why must the current state not be stored on the enum constant, and how do you make transitions thread-safe?', 'Each enum constant is a single instance shared by the whole JVM, so a field on PAID or a static field on the enum would be shared by every order: changing one order would change all of them. The enum should describe rules; the context object (Order) holds its own current value.\nWhen several threads can move the same order, the read-check-write must be atomic: make moveTo synchronized, or hold the state in an AtomicReference<Status> and loop on compareAndSet(current, next) after checking canMoveTo. In a database use a conditional UPDATE … WHERE id = ? AND status = ? and verify that exactly one row changed (optimistic concurrency).'],
  ['t', 'What is the strategy-enum pattern and what problem does it solve?', 'It is the PayrollDay example from Effective Java: seven day constants share only two overtime rules. Putting a switch (this) inside PayrollDay works but is fragile: a new constant such as HOLIDAY silently falls into the wrong case. Instead, declare a private nested enum PayType { WEEKDAY, WEEKEND } whose constants implement the rule, and give each day a constructor argument: SAT(PayType.WEEKEND).\nNow each new day must choose its strategy when declared, the rules live in one place, and no switch exists to forget. The general shape: when many constants share a few behaviours, delegate to a strategy enum passed to the constructor.'],
  ['t', 'When would you use enum constant bodies versus lambdas passed to the enum constructor?', 'Constant bodies (PLUS { int apply(…) { … } }) suit behaviour that spans several methods, needs private helpers, or overrides more than one method; each body compiles to an anonymous subclass, and an abstract method makes the compiler check every constant.\nLambdas in the constructor (STANDARD(kg -> 5 + kg)) suit a single short formula: the enum reads like a table of name → rule, no subclass is generated, and the behaviour is held in a final functional-interface field such as IntUnaryOperator. Both are strategies; choose by how much code each constant needs.'],
  ['t', 'Where do guards and side effects belong in an enum-based state machine?', 'The enum should stay pure: it answers whether a move is legal and perhaps what comes next, with no I/O or service dependencies, so it is trivially unit-testable by looping over all pairs. Guards that need data, such as “payment captured” or “address verified”, are evaluated by the context or a service before calling moveTo, or passed in as arguments.\nSide effects such as emails, events or audit rows run after the move succeeds, ideally in the same transaction as the state change (or via an outbox), so a rejected move has no effects and a successful one is never half-applied.'],
  ['t', 'When would you replace an enum state machine with sealed types or a library?', 'Enums are ideal when states carry no data of their own and the set is fixed. When each state needs different fields, for example Connected(socket) versus Retrying(attempt, nextAt), a sealed interface with one record per state models it better, and Java 21 pattern switches over it are still exhaustive.\nA library or workflow engine (Spring Statemachine, Temporal, Camunda) is worth its weight when the machine must survive restarts, has timers and timeouts, hierarchical or parallel states, long-running human steps, or needs a visual model. For a typical five-to-ten-state business lifecycle, an enum plus an EnumMap and a small context class is simpler and easier to test.'],
  ['t', 'How do you test an enum state machine thoroughly?', 'Because the set of states is finite and known, loop over every pair: for each from in values() and each to in values(), assert that canMoveTo matches the expected table, and that the context’s moveTo either succeeds and records history or throws IllegalStateException leaving state and history unchanged.\nAdd tests that the table covers every state (also checked in the static block), that terminal states have no outgoing moves, and that each happy path from the initial state reaches a terminal state. Parameterised tests (JUnit @EnumSource) make this concise, and the loop automatically covers new states when they are added.'],
  ['t', 'Explain the State pattern and how enums implement it.', 'The State pattern moves behaviour that depends on an object’s state out of big conditionals and into state objects with a common interface; the context delegates to its current state and replaces it when the state says so (state = state.on(event)).\nWith enums each constant is a state object: an abstract method on the enum declares the interface and constant-specific bodies implement it per state. This is compact and switch-free, but because constants are shared singletons they cannot hold per-context data; that data stays in the context and is passed in. When states need their own data, use classes or records implementing a sealed interface.'],
  ['t', 'How do you design an ATM or vending machine in an LLD interview using enums?', 'Start with the states and events out loud: VendingState { IDLE, HAS_MONEY, DISPENSING, OUT_OF_STOCK }, events insertCoin, select, dispense, refund. Draw the transitions, mark terminal or error states, and name the guards (enough balance, item in stock).\nThen code a context class (VendingMachine) holding the current state, balance and inventory, with methods per event that ask the state whether the move is legal (constant bodies or a transition table), throw IllegalStateException otherwise, and perform actions after success. Mention thread safety (synchronized methods or a lock), tests over all state/event pairs, and when you would switch to sealed records or a State class hierarchy.'],
  ['c', 'Traffic light', 'Write `enum Light { RED, GREEN, YELLOW }` with `Light next()` (RED → GREEN → YELLOW → RED) and `int seconds()` returning 30, 25 and 5 respectively (use a constructor field). Do not use `ordinal()` arithmetic.', `enum Light {
    RED, GREEN, YELLOW;
    Light next() { return this; }
    int seconds() { return 0; }
}`, `checkEq(Light.GREEN, Light.RED.next(), "red->green");
checkEq(Light.YELLOW, Light.GREEN.next(), "green->yellow");
checkEq(Light.RED, Light.YELLOW.next(), "yellow->red");
checkEq(30, Light.RED.seconds(), "red secs");
checkEq(5, Light.YELLOW.seconds(), "yellow secs");
int total = 0; Light l = Light.RED;
for (int i = 0; i < 3; i++) { total += l.seconds(); l = l.next(); }
checkEq(60, total, "one cycle");`, `enum Light {
    RED(30), GREEN(25), YELLOW(5);

    private final int seconds;
    Light(int seconds) { this.seconds = seconds; }

    int seconds() { return seconds; }

    Light next() {
        return switch (this) {
            case RED -> GREEN;
            case GREEN -> YELLOW;
            case YELLOW -> RED;
        };
    }
}`],
  ['c', 'Ticket workflow', 'Write `enum TStatus { OPEN, IN_PROGRESS, RESOLVED, CLOSED }` and class `Ticket`. Legal moves: OPEN → IN_PROGRESS or CLOSED; IN_PROGRESS → RESOLVED or OPEN; RESOLVED → CLOSED or IN_PROGRESS; CLOSED is terminal. `Ticket` starts OPEN; `void moveTo(TStatus to)` throws `IllegalStateException` for an illegal move and leaves everything unchanged; `TStatus status()`; `java.util.List<TStatus> history()` returns every state the ticket has been in, starting with OPEN.', `enum TStatus { OPEN, IN_PROGRESS, RESOLVED, CLOSED }

class Ticket {
    private TStatus status = TStatus.OPEN;
    private final java.util.List<TStatus> history = new java.util.ArrayList<>();
    void moveTo(TStatus to) { history.add(to); status = to; }
    TStatus status() { return status; }
    java.util.List<TStatus> history() { return history; }
}`, `Ticket t = new Ticket();
t.moveTo(TStatus.IN_PROGRESS);
t.moveTo(TStatus.RESOLVED);
boolean threw = false;
try { t.moveTo(TStatus.OPEN); } catch (IllegalStateException e) { threw = true; }
check(threw, "RESOLVED -> OPEN illegal");
checkEq(TStatus.RESOLVED, t.status(), "unchanged");
t.moveTo(TStatus.CLOSED);
checkEq(List.of(TStatus.OPEN, TStatus.IN_PROGRESS, TStatus.RESOLVED, TStatus.CLOSED), t.history(), "history");
boolean term = false;
try { t.moveTo(TStatus.IN_PROGRESS); } catch (IllegalStateException e) { term = true; }
check(term, "CLOSED is terminal");
checkEq(4, t.history().size(), "no history on reject");`, `enum TStatus {
    OPEN, IN_PROGRESS, RESOLVED, CLOSED;

    private static final java.util.Map<TStatus, java.util.Set<TStatus>> NEXT = new java.util.EnumMap<>(TStatus.class);
    static {
        NEXT.put(OPEN, java.util.EnumSet.of(IN_PROGRESS, CLOSED));
        NEXT.put(IN_PROGRESS, java.util.EnumSet.of(RESOLVED, OPEN));
        NEXT.put(RESOLVED, java.util.EnumSet.of(CLOSED, IN_PROGRESS));
        NEXT.put(CLOSED, java.util.EnumSet.noneOf(TStatus.class));
    }

    boolean canMoveTo(TStatus to) { return NEXT.get(this).contains(to); }
}

class Ticket {
    private TStatus status = TStatus.OPEN;
    private final java.util.List<TStatus> history = new java.util.ArrayList<>(java.util.List.of(TStatus.OPEN));

    void moveTo(TStatus to) {
        if (!status.canMoveTo(to)) throw new IllegalStateException(status + " -> " + to);
        status = to;
        history.add(to);
    }

    TStatus status() { return status; }
    java.util.List<TStatus> history() { return java.util.Collections.unmodifiableList(history); }
}`],
  ['c', 'Discount strategies', 'Write `enum Discount` with constants `NONE`, `TEN_PERCENT`, `FLAT_50` and `BULK` (10 percent off when quantity is at least 10, else nothing). Each takes a lambda in its constructor; expose `long apply(long priceCents, int qty)` returning the total after discount for `qty` items (integer arithmetic, discount rounded down). `FLAT_50` takes 50 cents off the total but never below 0.', `enum Discount {
    NONE, TEN_PERCENT, FLAT_50, BULK;
    long apply(long priceCents, int qty) { return priceCents; }
}`, `checkEq(1000L, Discount.NONE.apply(100, 10), "none");
checkEq(900L, Discount.TEN_PERCENT.apply(100, 10), "ten");
checkEq(250L, Discount.FLAT_50.apply(100, 3), "flat");
checkEq(0L, Discount.FLAT_50.apply(10, 2), "flat floor");
checkEq(900L, Discount.BULK.apply(100, 10), "bulk");
checkEq(900L, Discount.BULK.apply(100, 9), "no bulk");`, `enum Discount {
    NONE((total, qty) -> total),
    TEN_PERCENT((total, qty) -> total - total / 10),
    FLAT_50((total, qty) -> Math.max(0, total - 50)),
    BULK((total, qty) -> qty >= 10 ? total - total / 10 : total);

    private final java.util.function.BiFunction<Long, Integer, Long> rule;
    Discount(java.util.function.BiFunction<Long, Integer, Long> rule) { this.rule = rule; }

    long apply(long priceCents, int qty) { return rule.apply(priceCents * qty, qty); }
}`],
],
'records': [
  ['m', 'In which Java version did records become a final (non-preview) feature?', ['Java 16', 'Java 14', 'Java 15', 'Java 17'], 0, 'Preview in 14 and 15, final in 16 (JEP 395).'],
  ['m', 'Which class does every record implicitly extend?', ['Object directly', 'java.lang.Record', 'java.io.Serializable', 'java.lang.Enum'], 1, 'Records extend java.lang.Record, which is why they cannot extend anything else.'],
  ['m', 'Which member is NOT generated for `record Point(int x, int y)`?', ['A setter setX(int)', 'A canonical constructor', 'The accessor x()', 'equals and hashCode'], 0, 'Record fields are final; there are no setters.'],
  ['m', 'What does `new Point(3, 4).toString()` return?', ['Point@1b6d3586', 'Point[x=3, y=4]', 'Point(x=3, y=4)', '{x=3, y=4}'], 1, 'The generated toString is RecordName[component=value, …].'],
  ['m', 'Inside a compact canonical constructor `Range { … }`, what do the names `lo` and `hi` refer to?', ['The constructor parameters, assigned to the fields after the body runs', 'The fields', 'Static fields', 'Nothing: they are not in scope'], 0, 'The body works on the parameters; javac appends the field assignments.'],
  ['m', 'Which statement is a compile error inside a compact canonical constructor?', ['if (lo > hi) throw new IllegalArgumentException();', 'this.lo = lo;', 'name = name.strip();', 'Objects.requireNonNull(name);'], 1, 'Fields are assigned implicitly at the end; assigning them yourself is rejected.'],
  ['m', 'What must an additional (non-canonical) record constructor do?', ['Assign every field directly', 'Be private', 'Call super(…)', 'Start with a call to this(…) that reaches the canonical constructor'], 3, 'Delegation guarantees every instance passes through the canonical constructor.'],
  ['m', 'Why can a record not declare `private int cache;` as an instance field?', ['Records cannot have private members', 'int is not allowed', 'Records may not declare instance fields beyond their components', 'It can; only static fields are forbidden'], 2, 'A record’s state is exactly its components; static fields are allowed.'],
  ['m', 'Which declaration is legal?', ['record A(int x) extends Base {}', 'abstract record A(int x) {}', 'class B extends A {} for a record A', 'record A(int x) implements Comparable<A> { public int compareTo(A o) { return Integer.compare(x, o.x); } }'], 3, 'Records can implement interfaces; they cannot extend, be abstract or be extended.'],
  ['m', 'What does `new D(0.0).equals(new D(-0.0))` return for `record D(double v)`?', ['true, because 0.0 == -0.0', 'It throws', 'false, because components are compared with Double.compare', 'It depends on the JVM'], 2, 'Primitive components use the wrapper’s compare, which distinguishes 0.0 from -0.0 (and treats NaN as equal to NaN).'],
  ['m', 'Two records `Arr(int[] a)` hold different arrays with the same contents. Are they equal?', ['Yes, arrays are compared element by element', 'Only if the arrays are sorted', 'It does not compile', 'No, array components are compared by reference'], 3, 'Arrays inherit Object.equals; override equals/hashCode/toString with Arrays.* or use a List.'],
  ['m', 'What is the risk of `record Team(String name, List<String> members)` without a compact constructor?', ['None: records are deeply immutable', 'It cannot be created from an ArrayList', 'The record shares the caller’s mutable list, so it can change after construction', 'hashCode is not generated'], 2, 'final fields freeze the reference only; copy with List.copyOf.'],
  ['m', 'What does `List.copyOf(list)` do that makes it ideal in a compact constructor?', ['Returns the same list', 'Returns a synchronised view', 'Sorts the list', 'Returns an unmodifiable copy and rejects null elements'], 3, 'It snapshots the contents; later changes to the original do not affect the record.'],
  ['m', 'What are local records?', ['Records declared inside a method body, implicitly static', 'Records with only local variables', 'Records that cannot be returned', 'Records stored on the stack'], 0, 'Java 16 allows local records, enums and interfaces; they cannot capture local variables.'],
  ['m', 'How do frameworks such as Jackson construct records from JSON?', ['Through setters', 'Through a no-arg constructor and field writes', 'Through the canonical constructor, using component names from reflection', 'They cannot'], 2, 'Class.getRecordComponents() gives names and types in order; Jackson 2.12+ supports records.'],
  ['m', 'Why does Java serialisation make records safer than ordinary classes?', ['Records cannot be serialised', 'Records are encrypted', 'Only primitives are serialised', 'Deserialisation always goes through the canonical constructor, so its validation runs'], 3, 'Ordinary classes are rebuilt without running constructors, a classic hole; records are not.'],
  ['m', 'Why is a record usually a bad choice for a JPA entity?', ['JPA needs a no-arg constructor, mutable fields and subclass proxies', 'Records cannot have an id', 'Records are slower', 'JPA forbids interfaces'], 0, 'Use records for projections and DTOs; keep entities as classes.'],
  ['m', 'How do you “change” the x of an immutable `Point`?', ['p.x = 5', 'p.setX(5)', 'Return a new record from a wither: Point withX(int nx) { return new Point(nx, y); }', 'Use reflection'], 2, 'Withers create a new instance and still pass through the canonical constructor.'],
  ['m', 'Which change to a published record breaks existing callers?', ['Adding a static method', 'Adding a component', 'Adding an instance method', 'Overriding toString'], 1, 'Components define the canonical constructor and deconstruction patterns; adding one changes both.'],
  ['m', 'How are `equals`, `hashCode` and `toString` of a record implemented in the class file?', ['As ordinary generated bytecode loops', 'Through an invokedynamic call bootstrapped by java.lang.runtime.ObjectMethods', 'Inherited unchanged from Object', 'Through reflection at every call'], 1, 'The bootstrap builds the implementation once, keeping class files small.'],
  ['o', `import java.util.*;

record Point(int x, int y) {}

public class Main {
    public static void main(String[] args) {
        Point a = new Point(1, 2), b = new Point(1, 2);
        System.out.println(a.equals(b) + " " + (a == b) + " " + a);
    }
}`, ['true true Point[x=1, y=2]', 'true false Point[x=1, y=2]', 'false false Point@…', 'true false Point(x=1, y=2)'], 1, 'Component-wise equals, distinct objects, generated toString.'],
  ['o', `import java.util.*;

record Name(String value) {
    Name {
        value = value.trim().toUpperCase();
    }
}

public class Main {
    public static void main(String[] args) {
        Name n = new Name("  ada ");
        System.out.println("[" + n.value() + "] " + n.equals(new Name("ADA")));
    }
}`, ['[ADA] true', '[  ada ] false', '[ada] false', '[ADA] false'], 0, 'The compact ctor normalises the parameter before it is assigned, so both records hold "ADA".'],
  ['o', `import java.util.*;

record Range(int lo, int hi) {
    Range {
        if (lo > hi) { int t = lo; lo = hi; hi = t; }
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Range(9, 2));
    }
}`, ['Range[lo=9, hi=2]', 'It throws', 'It does not compile', 'Range[lo=2, hi=9]'], 3, 'Reassigning parameters in a compact ctor changes what gets stored.'],
  ['o', `import java.util.*;

record Bag(List<String> items) {}

public class Main {
    public static void main(String[] args) {
        List<String> src = new ArrayList<>(List.of("a"));
        Bag b = new Bag(src);
        src.add("b");
        b.items().add("c");
        System.out.println(b.items().size() + " " + src.size());
    }
}`, ['1 2', '1 3', '3 3', '2 3'], 2, 'No defensive copy: record and caller share one ArrayList, so both see a, b, c.'],
  ['o', `import java.util.*;

record Bag(List<String> items) {
    Bag { items = List.copyOf(items); }
}

public class Main {
    public static void main(String[] args) {
        List<String> src = new ArrayList<>(List.of("a"));
        Bag b = new Bag(src);
        src.add("b");
        try {
            b.items().add("c");
        } catch (UnsupportedOperationException e) {
            System.out.print("UOE ");
        }
        System.out.println(b.items());
    }
}`, ['[a, b, c]', 'UOE [a]', 'UOE [a, b]', '[a, c]'], 1, 'The copy is taken at construction and is unmodifiable.'],
  ['o', `import java.util.*;

record Key(String city, int year) {}

public class Main {
    public static void main(String[] args) {
        Map<Key, Integer> m = new HashMap<>();
        m.put(new Key("Pune", 2024), 1);
        m.merge(new Key("Pune", 2024), 5, Integer::sum);
        m.put(new Key("pune", 2024), 7);
        System.out.println(m.size() + " " + m.get(new Key("Pune", 2024)));
    }
}`, ['2 6', '3 1', '1 6', '2 5'], 0, 'Equal keys merge (1 + 5); "pune" differs in case, so it is a second key.'],
  ['o', `import java.util.*;

record Box(int[] data) {}

public class Main {
    public static void main(String[] args) {
        int[] a = {1, 2};
        Box x = new Box(a), y = new Box(new int[] {1, 2}), z = new Box(a);
        System.out.println(x.equals(y) + " " + x.equals(z));
    }
}`, ['true true', 'false false', 'true false', 'false true'], 3, 'Array components compare by reference: only x and z share the same array.'],
  ['o', `import java.util.*;

record Money(long cents) {
    Money plus(Money o) { return new Money(cents + o.cents); }
    @Override public String toString() { return cents / 100 + "." + String.format("%02d", cents % 100); }
}

public class Main {
    public static void main(String[] args) {
        Money m = new Money(150);
        Money n = m.plus(new Money(275));
        System.out.println(m + " " + n);
    }
}`, ['150 425', 'Money[cents=150] Money[cents=425]', '1.50 4.25', '4.25 4.25'], 2, 'toString is overridden; plus returns a new record and m is unchanged.'],
  ['o', `import java.util.*;

record Temp(double c) {}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Temp(Double.NaN).equals(new Temp(Double.NaN)) + " " + (Double.NaN == Double.NaN));
    }
}`, ['false false', 'true false', 'true true', 'false true'], 1, 'Records compare double components with Double.compare, where NaN equals NaN; == says false.'],
  ['o', `import java.util.*;

record P(String name, int age) {
    P(String name) { this(name, 18); }
}

public class Main {
    public static void main(String[] args) {
        List<P> ps = new ArrayList<>(List.of(new P("cy", 30), new P("al"), new P("bo", 25)));
        ps.sort(Comparator.comparingInt(P::age));
        System.out.println(ps.get(0).name() + " " + ps.get(2));
    }
}`, ['al P[name=cy, age=30]', 'cy P[name=al, age=18]', 'al P[name=bo, age=25]', 'bo P[name=cy, age=30]'], 0, 'The one-arg ctor delegates with age 18; sorted by age: al (18), bo (25), cy (30).'],
  ['o', `import java.util.*;

public class Main {
    public static void main(String[] args) {
        record Pair(String k, int v) {}
        List<Pair> ps = List.of(new Pair("a", 2), new Pair("b", 1), new Pair("a", 3));
        int sum = 0;
        for (Pair p : ps) if (p.k().equals("a")) sum += p.v();
        System.out.println(sum + " " + ps.get(1));
    }
}`, ['6 Pair[k=b, v=1]', '5 b=1', '3 Pair[k=a, v=3]', '5 Pair[k=b, v=1]'], 3, 'A local record works like any other; a-values sum to 5.'],
  ['o', `import java.util.*;

record Item(String name, int qty) {
    Item {
        Objects.requireNonNull(name, "name");
        if (qty < 0) throw new IllegalArgumentException("qty " + qty);
    }
}

public class Main {
    public static void main(String[] args) {
        String out = "";
        for (int q : new int[] {2, -1, 0}) {
            try {
                out += new Item("pen", q).qty() + ",";
            } catch (IllegalArgumentException e) {
                out += e.getMessage() + ",";
            }
        }
        System.out.println(out);
    }
}`, ['2,0,', '2,-1,0,', '2,qty -1,0,', 'qty -1,'], 2, 'The invalid quantity is rejected by the compact ctor; the loop carries on.'],
  ['t', 'What exactly does the compiler generate for a record, and how does that differ from a Lombok @Data class?', 'For record P(int x, int y) javac generates a final class extending java.lang.Record with private final fields x and y, a canonical constructor, public accessors x() and y(), and equals, hashCode and toString derived from all components (implemented through an invokedynamic bootstrap in java.lang.runtime.ObjectMethods). The record cannot declare other instance fields or extend a class.\nLombok @Data generates getters (getX), setters, equals/hashCode/toString and a required-args constructor for an ordinary, mutable class through an annotation processor. Records are immutable, are part of the language (record patterns, safe serialisation, reflection via getRecordComponents) and need no build plugin; Lombok @Value is the closer analogue but still a regular class.'],
  ['t', 'Explain compact canonical constructors and how they differ from explicit canonical constructors.', 'A compact canonical constructor is written as the record name with no parameter list: Range { … }. Its body sees the constructor parameters, may validate them and may reassign them to normalise values, and the compiler appends this.lo = lo; this.hi = hi; at the end. It may not assign the fields itself or return early.\nAn explicit canonical constructor repeats the full parameter list, Range(int lo, int hi) { … }, and must assign every field itself. Both are “the” canonical constructor, so only one may exist. Compact form is preferred because it cannot forget an assignment and keeps validation short.'],
  ['t', 'Are records immutable? How do you make them deeply immutable?', 'Records are shallowly immutable: their fields are private final and have no setters, so the references cannot change. But a component of a mutable type, such as an ArrayList or an array, can still be modified through the reference by the caller who passed it in or by anyone using the accessor, and the record’s equals and hashCode then change, breaking hash-based collections.\nTo make them deeply immutable, copy mutable components in the compact constructor with List.copyOf, Set.copyOf or Map.copyOf (unmodifiable and null-rejecting), and for arrays clone in the constructor and in an overridden accessor, or avoid array components altogether. Components that are themselves immutable (String, records, java.time) need nothing.'],
  ['t', 'How do records implement equals, and what are the surprising cases?', 'Record equals returns true when the other object is an instance of the same record class and every component is equal: reference components with Objects.equals semantics, primitive components with the wrapper’s compare method. hashCode is derived from the same components, so records work as HashMap keys and Set elements.\nSurprises: double and float components use Double.compare/Float.compare, so 0.0 and -0.0 are not equal while NaN equals NaN; array components compare by reference because arrays do not override equals; and a mutable component makes equality and hash codes change over time. Override equals, hashCode and toString together if you must hold arrays.'],
  ['t', 'What restrictions apply to records and why do they exist?', 'Records are implicitly final, implicitly extend java.lang.Record (so cannot extend anything else), may not declare instance fields beyond their components or instance initialisers, may not declare native methods, and cannot assign their component fields outside the canonical constructor. Every other constructor must delegate to the canonical one with this(…).\nThese rules exist so that a record’s state is exactly what its header says. That is what lets the compiler derive equals, hashCode and toString safely, lets serialisation rebuild a record through its canonical constructor, and lets record patterns deconstruct it into exactly its components and reconstruct an equal value.'],
  ['t', 'When would you choose a regular class instead of a record?', 'Choose a class when the object is mutable or has a lifecycle (entities, sessions), when you want to hide the internal representation behind methods (a record’s components are public API), when you need inheritance from a base class, or when a framework requires a no-arg constructor and settable fields, as JPA/Hibernate do for entities.\nAlso prefer a class (often with a builder) for objects with many optional fields, where a canonical constructor with a dozen parameters becomes unreadable. Records are the default for small, transparent, immutable values: DTOs, keys, events, results and projections.'],
  ['t', 'What are local records and when are they useful?', 'Since Java 16 records (and enums and interfaces) can be declared inside a method body. Local records are implicitly static, so they cannot capture local variables or the enclosing instance, and they are visible only in that method.\nThey are ideal as named tuples in the middle of a computation, especially stream pipelines: map lines to record Score(String who, int pts), sort by Score::pts, then format. Compared with Map.Entry, Object[] or a Pair class they give meaningful names, a readable toString and correct equals/hashCode, without leaking a helper type into the public API.'],
  ['t', 'How do records interact with serialisation and frameworks like Jackson and Spring?', 'A Serializable record is serialised as its component values and deserialised by calling the canonical constructor, never by bypassing constructors as ordinary classes are. Validation in the compact constructor therefore runs on untrusted input, and readObject/writeObject customisations are ignored. This closes many deserialisation attacks.\nJackson (2.12+) detects records and binds JSON properties to constructor parameters by component name, using accessors for output, so records make clean request and response DTOs in Spring MVC. Spring Boot configuration properties can bind to records through constructor binding, and Spring Data supports record projections. JPA entities, however, must stay classes.'],
  ['t', 'Why are records described as “nominal tuples”, and why does that matter for API evolution?', 'A record is a tuple whose type and components have names: Point(int x, int y) is not interchangeable with any other (int, int) pair, unlike anonymous tuples in some languages. That gives type safety and readable code, but the components also become the public contract: accessors, canonical constructor, equals and record patterns all depend on them.\nAdding, removing, renaming or reordering a component breaks source and binary compatibility for callers and for patterns that deconstruct the record. Plan record shapes for stable data, add extra constructors or static factories for convenience, and use a class when the representation is likely to change.'],
  ['t', 'What changed for records between Java 14 and Java 21?', 'Java 14 introduced records as a preview (JEP 359); Java 15 kept them in preview (JEP 384) and added local records, local enums and local interfaces; Java 16 finalised them (JEP 395) and relaxed inner classes so they may declare static members, including records. Reflection gained Class.isRecord() and getRecordComponents().\nJava 21 finalised record patterns (JEP 440) and pattern matching for switch (JEP 441), so records can be deconstructed with instanceof Point(int x, int y) and in switch cases, nested arbitrarily. Combined with sealed interfaces (Java 17) this makes records the data half of algebraic data types in Java.'],
  ['c', 'Validated interval', 'Write `record Interval(int start, int end)` whose compact constructor throws `IllegalArgumentException` when `start > end`. Add `int length()`, `boolean overlaps(Interval o)` (touching ends count as overlapping) and `static Interval point(int p)`.', `record Interval(int start, int end) {
    int length() { return 0; }
    boolean overlaps(Interval o) { return false; }
    static Interval point(int p) { return null; }
}`, `checkEq(5, new Interval(2, 7).length(), "length");
check(new Interval(1, 5).overlaps(new Interval(5, 9)), "touching");
check(!new Interval(1, 4).overlaps(new Interval(5, 9)), "disjoint");
check(new Interval(3, 8).overlaps(new Interval(1, 4)), "overlap left");
checkEq(new Interval(4, 4), Interval.point(4), "point");
boolean threw = false;
try { new Interval(5, 1); } catch (IllegalArgumentException e) { threw = true; }
check(threw, "rejects start > end");`, `record Interval(int start, int end) {
    Interval {
        if (start > end) throw new IllegalArgumentException(start + " > " + end);
    }

    static Interval point(int p) { return new Interval(p, p); }

    int length() { return end - start; }

    boolean overlaps(Interval o) { return start <= o.end && o.start <= end; }
}`],
  ['c', 'Immutable playlist', 'Write `record Playlist(String name, java.util.List<String> songs)`. The compact constructor must reject a blank name with `IllegalArgumentException`, strip the name, and store an unmodifiable copy of `songs`. Add `Playlist with(String song)` returning a new playlist with the song appended, and `int size()`.', `record Playlist(String name, java.util.List<String> songs) {
    Playlist with(String song) { songs.add(song); return this; }
    int size() { return songs.size(); }
}`, `List<String> src = new ArrayList<>(List.of("a", "b"));
Playlist p = new Playlist("  mix ", src);
src.add("zzz");
checkEq("mix", p.name(), "stripped");
checkEq(2, p.size(), "copied");
Playlist q = p.with("c");
checkEq(3, q.size(), "with adds");
checkEq(2, p.size(), "original unchanged");
boolean uoe = false;
try { q.songs().add("x"); } catch (UnsupportedOperationException e) { uoe = true; }
check(uoe, "unmodifiable");
boolean blank = false;
try { new Playlist("  ", List.of()); } catch (IllegalArgumentException e) { blank = true; }
check(blank, "blank name");`, `record Playlist(String name, java.util.List<String> songs) {
    Playlist {
        if (name == null || name.isBlank()) throw new IllegalArgumentException("blank name");
        name = name.strip();
        songs = java.util.List.copyOf(songs);
    }

    Playlist with(String song) {
        java.util.List<String> next = new java.util.ArrayList<>(songs);
        next.add(song);
        return new Playlist(name, next);
    }

    int size() { return songs.size(); }
}`],
  ['c', 'Word frequencies with a local record', 'Write class `Freq` with `static java.util.List<String> top(java.util.List<String> words, int n)` that returns the `n` most frequent words formatted as `"word=count"`, highest count first, ties broken alphabetically. Use a local record inside the method to hold word and count.', `class Freq {
    static java.util.List<String> top(java.util.List<String> words, int n) {
        return new java.util.ArrayList<>();
    }
}`, `checkEq(List.of("b=3", "a=2"), Freq.top(List.of("a", "b", "b", "a", "c", "b"), 2), "top 2");
checkEq(List.of("x=1", "y=1"), Freq.top(List.of("y", "x"), 5), "ties alphabetical");
checkEq(List.of(), Freq.top(List.of(), 3), "empty");`, `class Freq {
    static java.util.List<String> top(java.util.List<String> words, int n) {
        record WordCount(String word, int count) {}
        java.util.Map<String, Integer> counts = new java.util.HashMap<>();
        for (String w : words) counts.merge(w, 1, Integer::sum);
        java.util.List<WordCount> list = new java.util.ArrayList<>();
        for (var e : counts.entrySet()) list.add(new WordCount(e.getKey(), e.getValue()));
        list.sort(java.util.Comparator.comparingInt(WordCount::count).reversed()
            .thenComparing(WordCount::word));
        java.util.List<String> out = new java.util.ArrayList<>();
        for (int i = 0; i < Math.min(n, list.size()); i++)
            out.add(list.get(i).word() + "=" + list.get(i).count());
        return out;
    }
}`],
],
'sealed-types': [
  ['m', 'In which Java version did sealed classes and interfaces become final?', ['Java 17', 'Java 15', 'Java 16', 'Java 21'], 0, 'Previewed in 15 and 16, final in 17 (JEP 409).'],
  ['m', 'What does `sealed interface Shape permits Circle, Square {}` guarantee?', ['Only Circle and Square may directly implement Shape', 'Circle and Square are final', 'Shape cannot have methods', 'Shape can only be used in switch'], 0, 'permits lists the only direct subtypes; the compiler and JVM enforce it.'],
  ['m', 'A permitted subclass `class Circle extends Shape` has no modifier. What happens?', ['It compiles as final', 'It compiles as non-sealed', 'It compiles but cannot be instantiated', 'Compile error: it must be final, sealed or non-sealed'], 3, 'Every permitted class subtype must state how the hierarchy continues.'],
  ['m', 'Why does `record Circle(double r) implements Shape {}` need no extra modifier?', ['Records are implicitly sealed', 'Records cannot implement sealed interfaces', 'Records are non-sealed by default', 'Records are implicitly final'], 3, 'Records and enums are implicitly final, which satisfies the rule.'],
  ['m', 'Where may permitted subtypes of a sealed class live when the code is on the classpath (unnamed module)?', ['Anywhere', 'In the same source file only', 'In a subpackage', 'In the same package as the sealed class'], 3, 'Same package for the unnamed module; same module for named modules.'],
  ['m', 'When may the `permits` clause be omitted?', ['When all permitted subtypes are declared in the same source file', 'Never', 'When the sealed type is an interface', 'When subtypes are records'], 0, 'The compiler infers the list from the compilation unit.'],
  ['m', 'What does `non-sealed` mean on a permitted subclass?', ['The class is final', 'The class cannot be instantiated', 'The class is removed from permits', 'The class reopens the hierarchy: any class may extend it'], 3, 'non-sealed marks a deliberate extension point below a sealed parent.'],
  ['m', 'Why should a switch over a sealed type usually have no `default` arm?', ['default is illegal there', 'default is slower', 'Without default, adding a subtype makes the switch fail to compile, pointing at code to update', 'default disables pattern matching'], 2, 'A default silently handles future subtypes, which is exactly what you want to avoid.'],
  ['m', 'What does a compiled exhaustive switch do if it meets a subtype added after it was compiled (no recompilation)?', ['Returns null', 'Runs the first case', 'Throws MatchException (Java 21+)', 'Silently skips'], 2, 'javac inserts a synthetic default that throws MatchException.'],
  ['m', 'What happens if a class not listed in `permits` tries to extend a sealed class, compiled separately or generated at run time?', ['It works', 'It becomes non-sealed', 'A warning is logged', 'The JVM rejects it at load time with IncompatibleClassChangeError'], 3, 'The PermittedSubclasses attribute is checked by the JVM, not just by javac.'],
  ['m', 'Which reflection methods describe sealing?', ['isFinal() and getSubclasses()', 'getModifiers() only', 'isSealed() and getPermittedSubclasses()', 'isRecord() and getRecordComponents()'], 2, 'Class.isSealed() and Class.getPermittedSubclasses() (Java 17).'],
  ['m', 'In algebraic data type terms, a sealed interface with record subtypes is…', ['a sum (or) of product (and) types', 'a product of sums', 'an enum', 'a tuple'], 0, 'The sealed interface is the choice; each record combines fields.'],
  ['m', 'Why is `sealed interface Result<T> permits Ok, Err` better than one class with nullable `value` and `error` fields?', ['It makes the impossible states “both” and “neither” unrepresentable', 'It uses less memory', 'It is faster to serialise', 'It avoids generics'], 0, 'Each case holds only its own data, and switches must handle both.'],
  ['m', 'According to the expression problem, what is easy with sealed types and switches?', ['Adding a new type', 'Adding a new operation', 'Both equally', 'Neither'], 1, 'A new operation is one new function; a new type means touching every switch.'],
  ['m', 'Which situation favours interfaces with virtual methods over sealed types?', ['An AST for a compiler', 'Protocol messages', 'A plugin system where third parties add new types', 'Payment results'], 2, 'Open, frequently growing type sets suit polymorphism.'],
  ['m', 'A sealed `Vehicle` permits `Car`, `Truck` and `non-sealed Custom`; `class Tuk extends Custom`. Is `switch (v) { case Car c -> 4; case Truck t -> 6; case Custom c -> 3; }` exhaustive?', ['No, Tuk is missing', 'Yes, because every Tuk is a Custom', 'Only with a default', 'It does not compile because Custom is non-sealed'], 1, 'Covering the non-sealed branch covers all its subclasses.'],
  ['m', 'Can a `java.lang.reflect.Proxy` implement a sealed interface?', ['Yes, always', 'No, the proxy class is not a permitted subtype', 'Only in the same package', 'Only with --enable-preview'], 1, 'Dynamic proxies are generated classes that cannot be listed in permits.'],
  ['m', 'Must a permitted subtype directly extend or implement the sealed type?', ['No, any descendant counts', 'Yes, each listed subtype must be a direct subtype', 'Only interfaces must', 'Only records must'], 1, 'Listing a class that does not directly extend the sealed type is a compile error.'],
  ['m', 'For a library author, what does adding a new permitted subtype mean?', ['A safe, compatible change', 'A breaking change: clients’ exhaustive switches stop compiling', 'Nothing until runtime', 'Only a documentation change'], 1, 'Permitted subtypes are part of the public API once clients switch over them.'],
  ['m', 'Which Java version made pattern matching for `switch` final, completing the sealed-types story?', ['Java 17', 'Java 19', 'Java 21', 'Java 25'], 2, 'JEP 441 finalised pattern switch in Java 21 (records patterns, JEP 440, too).'],
  ['o', `import java.util.*;

sealed interface Animal permits Dog, Cat {}
record Dog(String name) implements Animal {}
record Cat(String name, int lives) implements Animal {}

public class Main {
    static String sound(Animal a) {
        return switch (a) {
            case Dog d -> d.name() + " barks";
            case Cat c -> c.name() + " meows x" + c.lives();
        };
    }
    public static void main(String[] args) {
        System.out.println(sound(new Cat("Tom", 9)) + ", " + sound(new Dog("Rex")));
    }
}`, ['Tom barks, Rex meows x9', 'Tom meows x9, Rex barks', 'Cat[name=Tom, lives=9], Dog[name=Rex]', 'It does not compile without default'], 1, 'The switch is exhaustive over the sealed interface, so no default is needed.'],
  ['o', `import java.util.*;

sealed interface E permits Lit, Plus, Times {}
record Lit(int v) implements E {}
record Plus(E a, E b) implements E {}
record Times(E a, E b) implements E {}

public class Main {
    static int eval(E e) {
        return switch (e) {
            case Lit l -> l.v();
            case Plus p -> eval(p.a()) + eval(p.b());
            case Times t -> eval(t.a()) * eval(t.b());
        };
    }
    public static void main(String[] args) {
        E e = new Plus(new Lit(1), new Times(new Lit(2), new Plus(new Lit(3), new Lit(4))));
        System.out.println(eval(e));
    }
}`, ['15', '21', '13', '10'], 0, '2 * (3 + 4) = 14, plus 1 = 15.'],
  ['o', `import java.util.*;

sealed interface Shape permits Sq, Circ {}
record Sq(int s) implements Shape {}
record Circ(int r) implements Shape {}

public class Main {
    public static void main(String[] args) {
        List<Shape> shapes = List.of(new Sq(2), new Circ(1), new Sq(3));
        int squares = 0, sides = 0;
        for (Shape s : shapes) {
            if (s instanceof Sq q) { squares++; sides += q.s(); }
        }
        System.out.println(squares + " " + sides);
    }
}`, ['3 6', '2 6', '1 3', '2 5'], 3, 'Two squares with sides 2 and 3.'],
  ['o', `import java.util.*;

sealed interface Res permits Ok, Fail {}
record Ok(int v) implements Res {}
record Fail(String why) implements Res {}

public class Main {
    static Res div(int a, int b) { return b == 0 ? new Fail("div by zero") : new Ok(a / b); }
    public static void main(String[] args) {
        int sum = 0;
        List<String> errs = new ArrayList<>();
        for (int b : new int[] {2, 0, 5}) {
            switch (div(10, b)) {
                case Ok ok -> sum += ok.v();
                case Fail f -> errs.add(f.why());
            }
        }
        System.out.println(sum + " " + errs);
    }
}`, ['17 []', '5 [div by zero]', '7 [div by zero]', '7 []'], 2, '10/2 + 10/5 = 7; dividing by 0 yields a Fail.'],
  ['o', `import java.util.*;

sealed abstract class Node permits Leaf, Branch {}
final class Leaf extends Node { final int v; Leaf(int v) { this.v = v; } }
final class Branch extends Node { final Node l, r; Branch(Node l, Node r) { this.l = l; this.r = r; } }

public class Main {
    static int depth(Node n) {
        return switch (n) {
            case Leaf l -> 1;
            case Branch b -> 1 + Math.max(depth(b.l), depth(b.r));
        };
    }
    static int sum(Node n) {
        return switch (n) {
            case Leaf l -> l.v;
            case Branch b -> sum(b.l) + sum(b.r);
        };
    }
    public static void main(String[] args) {
        Node t = new Branch(new Leaf(1), new Branch(new Leaf(2), new Leaf(3)));
        System.out.println(depth(t) + " " + sum(t));
    }
}`, ['2 6', '3 6', '3 5', '4 6'], 1, 'Branch → Branch → Leaf gives depth 3; the leaves sum to 6.'],
  ['o', `import java.util.*;

sealed interface V permits A, B, C {}
final class A implements V {}
final class B implements V {}
non-sealed class C implements V {}
class D extends C {}

public class Main {
    static String k(V v) {
        return switch (v) {
            case A a -> "A";
            case B b -> "B";
            case C c -> "C:" + c.getClass().getSimpleName();
        };
    }
    public static void main(String[] args) {
        System.out.println(k(new A()) + " " + k(new D()) + " " + k(new C()));
    }
}`, ['A C:D C:C', 'A D C', 'A C:C C:C', 'It does not compile'], 0, 'D is caught by case C; getClass() still reports the runtime class D.'],
  ['o', `import java.util.*;

sealed interface Shape permits Circle, Square {}
record Circle(double r) implements Shape {}
record Square(double s) implements Shape {}

public class Main {
    public static void main(String[] args) {
        System.out.println(Shape.class.isSealed() + " " + Circle.class.isSealed() + " " + Shape.class.getPermittedSubclasses().length);
    }
}`, ['true true 2', 'false false 0', 'true false 0', 'true false 2'], 3, 'Shape is sealed with two permitted subtypes; the record Circle is final, not sealed.'],
  ['o', `import java.util.*;

sealed interface Msg permits Ping, Text {}
record Ping() implements Msg {}
record Text(String body) implements Msg {}

public class Main {
    static String handle(Msg m) {
        return switch (m) {
            case null -> "null";
            case Ping p -> "pong";
            case Text t -> t.body().toUpperCase();
        };
    }
    public static void main(String[] args) {
        System.out.println(handle(new Text("hi")) + " " + handle(null) + " " + handle(new Ping()));
    }
}`, ['hi null pong', 'HI NPE pong', 'HI null pong', 'It throws NullPointerException'], 2, 'case null (Java 21) handles a null selector explicitly.'],
  ['o', `import java.util.*;

sealed interface Cmd permits Add, Remove {}
record Add(String item) implements Cmd {}
record Remove(String item) implements Cmd {}

public class Main {
    public static void main(String[] args) {
        List<String> cart = new ArrayList<>();
        List<Cmd> cmds = List.of(new Add("pen"), new Add("ink"), new Remove("pen"), new Add("pad"));
        for (Cmd c : cmds) {
            switch (c) {
                case Add a -> cart.add(a.item());
                case Remove r -> cart.remove(r.item());
            }
        }
        System.out.println(cart);
    }
}`, ['[pen, ink, pad]', '[ink, pad]', '[pad, ink]', '[ink]'], 1, 'Commands are replayed in order: add pen, add ink, remove pen, add pad.'],
  ['o', `import java.util.*;

sealed interface Opt<T> permits Some, None {}
record Some<T>(T value) implements Opt<T> {}
record None<T>() implements Opt<T> {}

public class Main {
    static <T> T orElse(Opt<T> o, T fallback) {
        return switch (o) {
            case Some<T> s -> s.value();
            case None<T> n -> fallback;
        };
    }
    public static void main(String[] args) {
        Opt<String> a = new Some<>("x"), b = new None<>();
        System.out.println(orElse(a, "d") + orElse(b, "d") + " " + b);
    }
}`, ['xd None[]', 'xd None', 'dd None[]', 'x None[]'], 0, 'Some returns its value, None the fallback; an empty record prints as None[].'],
  ['o', `import java.util.*;

sealed interface Pay permits Card, Cash {}
record Card(int cents, int feePct) implements Pay {}
record Cash(int cents) implements Pay {}

public class Main {
    static int net(Pay p) {
        return switch (p) {
            case Card c -> c.cents() - c.cents() * c.feePct() / 100;
            case Cash c -> c.cents();
        };
    }
    public static void main(String[] args) {
        int total = 0;
        for (Pay p : List.of(new Card(1000, 2), new Cash(500), new Card(200, 5)))
            total += net(p);
        System.out.println(total);
    }
}`, ['1700', '1690', '1680', '1670'], 3, '980 + 500 + 190 = 1670.'],
  ['o', `import java.util.*;

sealed interface Tok permits Num, Op {}
record Num(int v) implements Tok {}
record Op(char c) implements Tok {}

public class Main {
    public static void main(String[] args) {
        Deque<Integer> st = new ArrayDeque<>();
        List<Tok> rpn = List.of(new Num(3), new Num(4), new Op('+'), new Num(2), new Op('*'));
        for (Tok t : rpn) {
            switch (t) {
                case Num n -> st.push(n.v());
                case Op o -> {
                    int b = st.pop(), a = st.pop();
                    st.push(o.c() == '+' ? a + b : a * b);
                }
            }
        }
        System.out.println(st.pop());
    }
}`, ['11', '10', '14', '24'], 2, 'Reverse Polish: 3 4 + gives 7, then 7 2 * gives 14.'],
  ['t', 'What problem do sealed classes solve that `final` and open classes could not?', 'Before Java 17 a class was either open to any subclass anywhere or final with none. Many domains have a fixed, known set of variants (shapes, payment outcomes, AST nodes) that the author wants to close to outsiders without making every variant the same class. With an open hierarchy, the compiler cannot know all cases, so instanceof chains need a default branch and new subtypes fail only at run time.\nSealed types say “exactly these subtypes”: sealed interface Shape permits Circle, Square, Rect. The compiler can then check that switches are exhaustive, and the JVM enforces the list at class load, so no outsider, proxy or generated class can add a case.'],
  ['t', 'Explain the rules for permitted subtypes.', 'Each permitted subtype must directly extend or implement the sealed type, must be in the same module (or, in the unnamed module, the same package), and must declare exactly one of final, sealed (with its own permits) or non-sealed. Records and enums are implicitly final and so satisfy the rule without a modifier.\nThe permits clause may be omitted when all subtypes are in the same source file; the compiler infers them. The list is stored in the PermittedSubclasses class-file attribute, and the JVM checks it when a subclass is loaded, throwing IncompatibleClassChangeError for any class not listed.'],
  ['t', 'How do sealed types and pattern matching work together to give exhaustive switches?', 'When the switch selector’s static type is sealed, the compiler knows the complete set of permitted subtypes, so a switch with a type pattern for each (case Circle c, case Square s, …) is exhaustive without a default. Missing one is a compile error.\nThis turns the compiler into a to-do list: adding a subtype breaks every switch that must handle it. Since pattern switches were finalised only in Java 21 (JEP 441), Java 17 code can declare sealed hierarchies but needs instanceof chains or defaults to consume them. At run time, a compiled switch meeting an unknown subtype from a newer library throws MatchException; null still needs an explicit case null.'],
  ['t', 'What are algebraic data types, and how do records and sealed interfaces express them?', 'Algebraic data types build data from two operations. A product type combines several values (a rectangle is a width and a height), and Java records are product types. A sum type is a choice between alternatives (a shape is a circle or a square or a rectangle), and sealed interfaces are Java’s sum types, with each alternative a record.\nThe benefit is precision: Result<T> = Ok(value) | Err(error) cannot be both or neither, unlike a class with two nullable fields. Operations are written as functions with exhaustive switches, which is how interpreters, compilers, protocol handlers and event-sourced systems are commonly structured.'],
  ['t', 'Describe the expression problem and how it guides the choice between polymorphism and sealed types.', 'The expression problem is the tension between adding new types and adding new operations. With object-oriented polymorphism each type implements each operation as a method: adding a type is one new class, but adding an operation means editing every class. With sealed types and pattern switches the data types are fixed and each operation is a function with a switch: adding an operation is one function, but adding a type means updating every switch (the compiler lists them).\nPick polymorphism when the set of types grows often or is extended by third parties (plugins, UI widgets). Pick sealed types when the cases are stable but operations keep coming (ASTs, messages, events, results).'],
  ['t', 'What does `non-sealed` do and when would you use it?', 'non-sealed is one of the three modifiers a permitted subtype may take. It reopens the hierarchy below that class: any class, anywhere, may extend it, while the sealed parent’s permitted list stays fixed. For example a library can seal Vehicle to Car, Truck and a non-sealed Custom that users subclass.\nSwitches over the sealed parent remain exhaustive because every subclass of Custom is matched by case Custom c. Use it to document a deliberate extension point rather than leaving the whole hierarchy open, and give that branch behaviour through methods subclasses override, since the switch cannot see its concrete subclasses.'],
  ['t', 'Is adding a permitted subtype a compatible change? Explain for source and binary compatibility.', 'For source compatibility it is breaking whenever clients switch exhaustively over the sealed type: their code stops compiling until they handle the new case. That is intended inside one codebase, but in a library it means the permitted subtypes are part of the public API, just like enum constants.\nFor binary compatibility, an old client compiled against the previous hierarchy still links, but its exhaustive switch hits a compiler-generated default that throws MatchException (Java 21+) when it receives the new subtype. Instanceof chains fall into their final else. Library authors should therefore add subtypes only in major versions or provide a non-sealed “other” branch.'],
  ['t', 'How does the JVM enforce sealing, and why does that matter for frameworks?', 'javac writes a PermittedSubclasses attribute into the sealed type’s class file. When the JVM loads a class whose direct superclass or superinterface is sealed, it verifies that the class is named in that attribute and in the same module (or package), otherwise loading fails with IncompatibleClassChangeError.\nThis means sealing cannot be bypassed by separately compiled code, bytecode generation, or java.lang.reflect.Proxy, which cannot implement sealed interfaces. Frameworks that mock or proxy types (Mockito inline mocks, Spring CGLIB proxies) cannot create new subtypes of sealed classes either, so design injectable services as non-sealed interfaces. Reflection exposes isSealed() and getPermittedSubclasses() for serialisers that need the subtype list.'],
  ['t', 'Why might you return a sealed result type instead of throwing exceptions?', 'Expected outcomes, such as a declined payment, a validation failure or “not found”, are part of normal business flow. Encoding them as sealed interface PaymentResult permits Approved, Declined, Pending makes them visible in the method signature, gives each case exactly its own data, and forces callers to handle every case through an exhaustive switch.\nExceptions are better for unexpected, exceptional failures that most callers cannot handle locally (I/O errors, bugs). Using them for expected outcomes hides control flow in catch blocks and makes it easy to forget a case. Unchecked exceptions in particular are not visible in the signature at all.'],
  ['t', 'Compare an enum, a sealed interface with records, and a class hierarchy for modelling variants.', 'An enum is a fixed set of singleton constants sharing the same fields; ideal when variants differ only in values (Suit, Status) and you want EnumSet/EnumMap. A sealed interface with records is a fixed set of variants each with its own fields and many instances (Circle(r), Rect(w, h)); ideal for data and results, with exhaustive pattern switches and record deconstruction.\nAn open class hierarchy with virtual methods suits variants that grow over time or come from third parties, and objects with mutable state or encapsulated representation. Sealed abstract classes sit between: closed, but able to share state and behaviour in the base class.'],
  ['c', 'Shapes with perimeters', 'Write `sealed interface Shape permits Circle, Rect, Tri` with records `Circle(double r)`, `Rect(double w, double h)` and `Tri(double a, double b, double c)`. Add class `Geo` with `static double perimeter(Shape s)` using an exhaustive switch (no default), and `static double total(java.util.List<Shape> shapes)`.', `sealed interface Shape permits Circle, Rect, Tri {}
record Circle(double r) implements Shape {}
record Rect(double w, double h) implements Shape {}
record Tri(double a, double b, double c) implements Shape {}

class Geo {
    static double perimeter(Shape s) { return 0; }
    static double total(java.util.List<Shape> shapes) { return 0; }
}`, `check(Math.abs(Geo.perimeter(new Circle(1)) - 2 * Math.PI) < 1e-9, "circle");
checkEq(10.0, Geo.perimeter(new Rect(2, 3)), "rect");
checkEq(12.0, Geo.perimeter(new Tri(3, 4, 5)), "tri");
checkEq(22.0, Geo.total(List.of(new Rect(2, 3), new Tri(3, 4, 5))), "total");`, `sealed interface Shape permits Circle, Rect, Tri {}
record Circle(double r) implements Shape {}
record Rect(double w, double h) implements Shape {}
record Tri(double a, double b, double c) implements Shape {}

class Geo {
    static double perimeter(Shape s) {
        return switch (s) {
            case Circle c -> 2 * Math.PI * c.r();
            case Rect r -> 2 * (r.w() + r.h());
            case Tri t -> t.a() + t.b() + t.c();
        };
    }

    static double total(java.util.List<Shape> shapes) {
        double sum = 0;
        for (Shape s : shapes) sum += perimeter(s);
        return sum;
    }
}`],
  ['c', 'Boolean expression evaluator', 'Write `sealed interface BExpr` with nested records `Const(boolean v)`, `Var(String name)`, `Not(BExpr e)`, `And(BExpr l, BExpr r)` and `Or(BExpr l, BExpr r)` (omit `permits`). Add class `Logic` with `static boolean eval(BExpr e, java.util.Map<String, Boolean> env)` (unknown variables throw `IllegalArgumentException`) and `static String show(BExpr e)` producing e.g. `(a & !b)` and `(a | true)`.', `sealed interface BExpr {
    record Const(boolean v) implements BExpr {}
    record Var(String name) implements BExpr {}
    record Not(BExpr e) implements BExpr {}
    record And(BExpr l, BExpr r) implements BExpr {}
    record Or(BExpr l, BExpr r) implements BExpr {}
}

class Logic {
    static boolean eval(BExpr e, java.util.Map<String, Boolean> env) { return false; }
    static String show(BExpr e) { return ""; }
}`, `BExpr e = new BExpr.And(new BExpr.Var("a"), new BExpr.Not(new BExpr.Var("b")));
checkEq("(a & !b)", Logic.show(e), "show and");
check(Logic.eval(e, Map.of("a", true, "b", false)), "true case");
check(!Logic.eval(e, Map.of("a", true, "b", true)), "false case");
BExpr o = new BExpr.Or(new BExpr.Var("a"), new BExpr.Const(true));
checkEq("(a | true)", Logic.show(o), "show or");
check(Logic.eval(o, Map.of("a", false)), "or const");
boolean threw = false;
try { Logic.eval(new BExpr.Var("z"), Map.of()); } catch (IllegalArgumentException ex) { threw = true; }
check(threw, "unknown var");`, `sealed interface BExpr {
    record Const(boolean v) implements BExpr {}
    record Var(String name) implements BExpr {}
    record Not(BExpr e) implements BExpr {}
    record And(BExpr l, BExpr r) implements BExpr {}
    record Or(BExpr l, BExpr r) implements BExpr {}
}

class Logic {
    static boolean eval(BExpr e, java.util.Map<String, Boolean> env) {
        return switch (e) {
            case BExpr.Const c -> c.v();
            case BExpr.Var v -> {
                Boolean b = env.get(v.name());
                if (b == null) throw new IllegalArgumentException("unknown variable " + v.name());
                yield b;
            }
            case BExpr.Not n -> !eval(n.e(), env);
            case BExpr.And a -> eval(a.l(), env) && eval(a.r(), env);
            case BExpr.Or o -> eval(o.l(), env) || eval(o.r(), env);
        };
    }

    static String show(BExpr e) {
        return switch (e) {
            case BExpr.Const c -> String.valueOf(c.v());
            case BExpr.Var v -> v.name();
            case BExpr.Not n -> "!" + show(n.e());
            case BExpr.And a -> "(" + show(a.l()) + " & " + show(a.r()) + ")";
            case BExpr.Or o -> "(" + show(o.l()) + " | " + show(o.r()) + ")";
        };
    }
}`],
  ['c', 'Validation result', 'Write `sealed interface Check permits Valid, Invalid` with `record Valid(String value)` and `record Invalid(java.util.List<String> errors)` (store an unmodifiable copy). Add class `Signup` with `static Check username(String s)`: errors are `"too short"` (fewer than 3 chars), `"no spaces"` (contains a space) and `"lowercase only"` (contains an uppercase letter), in that order; return `Valid` with the input when there are none. Add `static String render(Check c)` returning `"ok: <value>"` or the errors joined by `"; "`.', `sealed interface Check permits Valid, Invalid {}
record Valid(String value) implements Check {}
record Invalid(java.util.List<String> errors) implements Check {}

class Signup {
    static Check username(String s) { return new Valid(s); }
    static String render(Check c) { return ""; }
}`, `checkEq("ok: ann", Signup.render(Signup.username("ann")), "valid");
checkEq("too short; lowercase only", Signup.render(Signup.username("A")), "two errors");
checkEq("no spaces; lowercase only", Signup.render(Signup.username("Bob Ray")), "space and upper");
Check c = Signup.username("x y");
check(c instanceof Invalid, "invalid type");
boolean uoe = false;
try { ((Invalid) c).errors().add("z"); } catch (UnsupportedOperationException e) { uoe = true; }
check(uoe, "errors unmodifiable");`, `sealed interface Check permits Valid, Invalid {}
record Valid(String value) implements Check {}
record Invalid(java.util.List<String> errors) implements Check {
    Invalid { errors = java.util.List.copyOf(errors); }
}

class Signup {
    static Check username(String s) {
        java.util.List<String> errs = new java.util.ArrayList<>();
        if (s.length() < 3) errs.add("too short");
        if (s.contains(" ")) errs.add("no spaces");
        if (!s.equals(s.toLowerCase())) errs.add("lowercase only");
        return errs.isEmpty() ? new Valid(s) : new Invalid(errs);
    }

    static String render(Check c) {
        return switch (c) {
            case Valid v -> "ok: " + v.value();
            case Invalid i -> String.join("; ", i.errors());
        };
    }
}`],
],
'pattern-matching': [
  ['m', 'In which version did type patterns for `instanceof` become final?', ['Java 16', 'Java 14', 'Java 17', 'Java 21'], 0, 'JEP 394, Java 16 (previews in 14 and 15).'],
  ['m', 'Which two features were finalised together in Java 21?', ['Records and sealed types', 'Unnamed variables and primitive patterns', 'Pattern matching for switch and record patterns', 'Text blocks and var'], 2, 'JEP 441 (switch patterns) and JEP 440 (record patterns).'],
  ['m', 'Where is the binding `s` usable in `if (o instanceof String s || s.isEmpty())`?', ['Everywhere in the if', 'Only in the else', 'After the if', 'Nowhere: this does not compile, s is not definitely matched on the right of ||'], 3, 'The right side of || runs exactly when the match failed, so s is not in scope there.'],
  ['m', 'What does `null instanceof String s` evaluate to?', ['false', 'true, with s = null', 'It throws NullPointerException', 'It does not compile'], 0, 'instanceof never matches null, so a type pattern variable is never null.'],
  ['m', 'What is flow scoping?', ['Bindings exist only in loops', 'Variables declared in switch arms leak out', 'A pattern variable is in scope wherever the compiler can prove the match succeeded, e.g. after a negated test that returns', 'Lambdas capture pattern variables'], 2, 'if (!(o instanceof String s)) return; leaves s usable afterwards.'],
  ['m', 'Which selector types does a Java 21 pattern switch accept?', ['Only int, String and enums', 'Only sealed interfaces', 'Only records', 'Any reference type (plus the old primitive selectors)'], 3, 'Pattern switches work on any reference type, e.g. Object.'],
  ['m', 'A pattern switch over `Object` has no `default` and no `case Object o`. What happens?', ['Compile error: the switch is not exhaustive', 'It compiles; unmatched values are skipped', 'It throws at run time only', 'It returns null'], 0, 'Pattern switches must be exhaustive, statements included.'],
  ['m', 'How are cases in a pattern switch chosen?', ['The most specific case wins', 'Randomly', 'Top to bottom: the first case whose pattern and guard match', 'By hash of the type'], 2, 'Order matters, which is why dominance is checked.'],
  ['m', 'What is a `when` clause in a switch case?', ['A loop', 'A timeout', 'An alias for default', 'A guard: a boolean condition that must also hold for the case to match'], 3, 'If the guard is false, matching continues with the next case.'],
  ['m', 'Why does `case Number n -> …; case Integer i -> …;` fail to compile?', ['The Integer case is dominated by the Number case', 'Integer is not a Number', 'Numbers cannot be switched on', 'Guards are required'], 0, 'Every Integer is a Number, so the second case could never run.'],
  ['m', 'How does a pattern switch treat a null selector without `case null`?', ['Runs default', 'Matches the first type pattern', 'Throws NullPointerException', 'Returns null'], 2, 'Only an explicit case null matches null.'],
  ['m', 'What does `case null, default -> …` do?', ['Compile error', 'Matches only null', 'Matches only default values like 0', 'Handles both null and any value not matched by earlier cases'], 3, 'It combines null handling with the default arm.'],
  ['m', 'What does `if (o instanceof Point(int x, int y))` do?', ['Tests that o is a Point and binds x and y from its accessors', 'Calls a constructor', 'Creates a new Point', 'Compares o to Point(0, 0)'], 0, 'Record patterns deconstruct records through their accessors.'],
  ['m', 'With `record Box(Object content)`, does `new Box(null)` match `Box(String s)`?', ['Yes, s is null', 'It throws', 'No: a non-unconditional nested type pattern does not match null', 'It does not compile'], 2, 'Only unconditional nested patterns such as Object o or var v match null components.'],
  ['m', 'Which Java version made unnamed variables and patterns (`_`) final?', ['Java 21', 'Java 23', 'Java 25', 'Java 22'], 3, 'JEP 456 in Java 22, after a preview in Java 21.'],
  ['m', 'Why can `case Square _, Rect _ -> 4` list two patterns in one case?', ['Any patterns can be combined', 'Because they declare no bindings, so no variable would be ambiguous', 'Because Square and Rect are records', 'It cannot'], 1, 'Multiple patterns per case are allowed only when none binds a variable.'],
  ['m', 'What does `d instanceof int i` (preview) test for `double d`?', ['That d is boxed as Integer', 'That d converts to int exactly, without loss', 'That d is positive', 'That d is less than Integer.MAX_VALUE only'], 1, '42.0 matches; 42.5 or 1e20 do not.'],
  ['m', 'What is required to compile and run code with primitive type patterns on JDK 25?', ['Nothing special', '--enable-preview with --release 25 (javac) and --enable-preview (java)', 'A third-party plugin', '--add-opens'], 1, 'It is a preview feature in Java 23–27.'],
  ['m', 'How does javac compile a pattern switch?', ['Into a chain of if/else bytecode only', 'Into an invokedynamic call to SwitchBootstraps.typeSwitch, then a tableswitch on the returned index', 'Into reflection calls', 'Into a HashMap lookup'], 1, 'The bootstrap returns the index of the first matching case.'],
  ['m', 'When does a pattern switch throw `MatchException`?', ['When no case matches an Object selector with default', 'When an exhaustive switch meets a value it was not compiled for (e.g. a new sealed subtype), or an accessor throws during matching', 'On every null', 'When a guard is false'], 1, 'MatchException signals a run-time failure of compiler-checked exhaustiveness or of deconstruction.'],
  ['o', `Object o = 42;
String r;
if (o instanceof Integer i && i > 40) r = "big " + (i + 1);
else r = "other";
System.out.println(r);`, ['big 421', 'big 43', 'other', 'big 42'], 1, 'The binding i is an Integer, so i + 1 is arithmetic: 43.'],
  ['o', `static String f(Object o) {
    if (!(o instanceof String s)) return "not a string";
    return s.repeat(2);
}
System.out.println(f("ab") + " " + f(3));`, ['abab not a string', 'ab not a string', 'not a string not a string', 'It does not compile'], 0, 'Flow scoping: s is in scope after the negated test that returns.'],
  ['o', `static String k(Object o) {
    return switch (o) {
        case Integer i when i < 0 -> "neg";
        case Integer i -> "int";
        case String s -> "str";
        default -> "other";
    };
}
System.out.println(k(-5) + k(5) + k("x") + k(5L));`, ['intintstrother', 'negintstrint', 'negintstrstr', 'negintstrother'], 3, '5L is a Long, which matches only default.'],
  ['o', `static String k(Object o) {
    return switch (o) {
        case null -> "N";
        case String s when s.length() > 2 -> "L";
        case String s -> "S";
        default -> "D";
    };
}
System.out.println(k(null) + k("hey") + k("hi") + k(1));`, ['DLSD', 'NSSD', 'NLSD', 'It throws NullPointerException'], 2, 'case null handles null; the guard separates long and short strings.'],
  ['o', `import java.util.*;

record Point(int x, int y) {}

public class Main {
    public static void main(String[] args) {
        Object o = new Point(2, 5);
        if (o instanceof Point(int x, int y) && y > x) System.out.println(x * y);
        else System.out.println("no");
    }
}`, ['7', '10', 'no', '25'], 1, 'The record pattern binds x = 2 and y = 5; 5 > 2, so 2 * 5.'],
  ['o', `import java.util.*;

record Point(int x, int y) {}
record Seg(Point a, Point b) {}

public class Main {
    static int len(Object o) {
        return switch (o) {
            case Seg(Point(var x1, var y1), Point(var x2, var y2)) when x1 == x2 -> Math.abs(y2 - y1);
            case Seg(Point(var x1, var y1), Point(var x2, var y2)) when y1 == y2 -> Math.abs(x2 - x1);
            default -> -1;
        };
    }
    public static void main(String[] args) {
        System.out.println(len(new Seg(new Point(1, 1), new Point(1, 6))) + " "
            + len(new Seg(new Point(4, 2), new Point(0, 2))) + " "
            + len(new Seg(new Point(0, 0), new Point(1, 1))));
    }
}`, ['5 4 -1', '5 -4 -1', '6 4 -1', '5 4 2'], 0, 'Vertical: |6 - 1| = 5; horizontal: |0 - 4| = 4; diagonal falls to default.'],
  ['o', `import java.util.*;

record Box(Object v) {}

public class Main {
    public static void main(String[] args) {
        Box b = new Box(null);
        System.out.println((b instanceof Box(String s)) + " " + (b instanceof Box(Object o)) + " " + (b instanceof Box(var v)));
    }
}`, ['false false false', 'true true true', 'false false true', 'false true true'], 3, 'Only unconditional nested patterns (Object o, var v) match a null component.'],
  ['o', `import java.util.*;

sealed interface Ex permits N, Add, Mul {}
record N(int v) implements Ex {}
record Add(Ex l, Ex r) implements Ex {}
record Mul(Ex l, Ex r) implements Ex {}

public class Main {
    static Ex simp(Ex e) {
        return switch (e) {
            case Add(N(var a), N(var b)) -> new N(a + b);
            case Mul(var x, N(var one)) when one == 1 -> simp(x);
            case Mul(N(var z), var x) when z == 0 -> new N(0);
            default -> e;
        };
    }
    public static void main(String[] args) {
        System.out.println(simp(new Mul(new Add(new N(2), new N(3)), new N(1))) + " " + simp(new Mul(new N(0), new N(9))));
    }
}`, ['Add[l=N[v=2], r=N[v=3]] N[v=0]', 'N[v=5] Mul[l=N[v=0], r=N[v=9]]', 'N[v=5] N[v=0]', 'N[v=6] N[v=0]'], 2, 'Mul by 1 is dropped and the inner Add is folded to 5; 0 * x becomes 0.'],
  ['o', `Object[] xs = {1, "a", 2.0, 'c', 3};
int ints = 0, others = 0;
for (Object x : xs) {
    switch (x) {
        case Integer i -> ints += i;
        default -> others++;
    }
}
System.out.println(ints + " " + others);`, ['6 2', '4 3', '4 2', '3 3'], 1, 'Integers 1 and 3 sum to 4; "a", 2.0 and \'c\' are counted as others.'],
  ['o', `import java.util.*;

sealed interface Shape permits Circle, Square, Rect {}
record Circle(double r) implements Shape {}
record Square(double s) implements Shape {}
record Rect(double w, double h) implements Shape {}

public class Main {
    static String kind(Shape s) {
        return switch (s) {
            case Circle _ -> "round";
            case Square _, Rect _ -> "angular";
        };
    }
    public static void main(String[] args) {
        System.out.println(kind(new Rect(1, 2)) + " " + kind(new Circle(3)));
    }
}`, ['angular round', 'round angular', 'Rect Circle', 'It does not compile'], 0, 'Unnamed patterns (Java 22) let two patterns share one case.', { jdk: 22 }],
  ['o', `import java.util.*;

record Pair(String k, int v) {}

public class Main {
    public static void main(String[] args) {
        List<Object> items = List.of(new Pair("a", 3), "skip", new Pair("b", 4));
        int sum = 0;
        for (Object o : items)
            if (o instanceof Pair(_, var v)) sum += v;
        System.out.println(sum);
    }
}`, ['3', '4', '0', '7'], 3, 'The unnamed pattern ignores the key; values 3 and 4 are summed.', { jdk: 22 }],
  ['o', `static String sign(Object o) {
    return switch (o) {
        case Integer i when i > 0 -> "+";
        case Integer i when i < 0 -> "-";
        case Integer i -> "0";
        case null, default -> "?";
    };
}
System.out.println(sign(7) + sign(-2) + sign(0) + sign(null) + sign("x"));`, ['+-0?x', '+-???', '+-0??', '+--??'], 2, 'Two guarded cases, then the unguarded fallback for 0; null and the String reach case null, default.'],
  ['t', 'Explain flow scoping of pattern variables with examples.', 'A pattern variable introduced by instanceof is in scope exactly where the compiler can prove the pattern matched. In if (o instanceof String s && s.length() > 3) it is usable on the right of && and in the then-branch. In if (!(o instanceof String s)) return; it is usable after the if, because the method only continues when the match succeeded.\nIt is not in scope on the right of || or in an else branch of a positive test, because there the match failed. Since instanceof never matches null, a binding is never null. This removes casts while keeping the compiler’s guarantee that the variable really has the tested type.'],
  ['t', 'What are the exhaustiveness and dominance rules for pattern switches?', 'A switch that uses patterns or case null must be exhaustive, whether it is a statement or an expression: every possible selector value must match some case. Over Object you need default or case Object o; over a sealed type, one case per permitted subtype suffices with no default. A missing case is a compile error.\nDominance: a case label may not follow an earlier one that matches every value it matches, such as case CharSequence before case String, or an unguarded case Integer before a guarded one. A guarded case never dominates an unguarded case of the same type. The practical order is specific and guarded cases first, general cases last, default at the end.'],
  ['t', 'How do record patterns work, and what are the null rules for nested patterns?', 'A record pattern such as Point(int x, int y) matches if the value is a Point (never null) and then matches each component, obtained through the accessor, against a nested pattern. Patterns nest arbitrarily: Line(Point(var x1, var y1), Point p2). var infers each component’s type, and generic record type arguments can be inferred.\nNested patterns that are unconditional for the component’s type (var v, or Object o for an Object component) also match a null component and bind null. A narrower nested type pattern, such as String s for an Object component, does not match null. So var bindings from record patterns can still be null and need handling.'],
  ['t', 'Why might a pattern switch throw MatchException?', 'MatchException is thrown when a switch that the compiler proved exhaustive meets something it did not account for at run time. The common case is separate compilation: a switch over a sealed interface or enum was compiled when there were three subtypes, and at run time a fourth appears; the compiler-inserted default throws MatchException.\nIt is also thrown when deconstruction itself fails, for example when a record accessor called during a record pattern throws an exception, which is wrapped as the cause. Old-style enum switch expressions before Java 21 used IncompatibleClassChangeError for the separate-compilation case.'],
  ['t', 'What does `case null` change, and why was it added?', 'Historically switch threw NullPointerException immediately for a null selector. Pattern switches keep that default, but Java 21 lets you write case null to handle null explicitly, or case null, default to treat it with the fallback. Only case null matches null; type patterns at the top level and default do not.\nThis keeps null handling local to the switch and visible next to the other outcomes, rather than an if before it. It is opt-in so that code where null is a bug still fails fast. It also lets switches over references replace if/else chains that previously had to check null first.'],
  ['t', 'Where can the unnamed variable `_` be used, and why is it useful?', 'Since Java 22 (JEP 456), _ can replace a variable or pattern that is required by syntax but never read: in patterns (case Circle _, Point(var x, _)), catch parameters (catch (IOException _)), enhanced for loops (for (var _ : list)), lambda parameters ((_, v) -> v), local variables in try-with-resources (try (var _ = scope.open())), and other local declarations.\nIt documents intent, silences unused-variable warnings, and enables several patterns in one case label (case Square _, Rect _ ->), which is legal only because they bind nothing. _ can appear several times in the same scope. It has not been a legal identifier since Java 9, so no existing code breaks.'],
  ['t', 'What are primitive types in patterns, and what is their status?', 'Primitive patterns extend pattern matching to int, long, double, boolean and the other primitives. x instanceof int i tests whether a value converts to int exactly, without loss of information, so 42.0 matches but 42.5 and 2^40 do not; it replaces manual range checks before narrowing casts. switch accepts all primitive selectors, including long, float, double and boolean, with primitive type patterns and guards (case int i when i >= 400 ->). Record patterns can use them for components.\nThey were previewed in Java 23 (JEP 455), 24 (JEP 488) and 25 (JEP 507) and remain a preview feature through Java 27, so they need --enable-preview at compile and run time and may still change.'],
  ['t', 'How are pattern switches compiled, and are they slower than if/else chains?', 'Type patterns in instanceof compile to the classic instanceof plus checkcast. Record patterns add accessor calls and nested tests. A pattern switch compiles to an invokedynamic call bootstrapped by java.lang.runtime.SwitchBootstraps.typeSwitch, given the case labels as static arguments; at run time it returns the index of the first case whose type matches, and the switch dispatches with a tableswitch. If a guard fails, the bootstrap is called again starting from the next index.\nBecause the bootstrap can build an optimised test sequence once at link time, performance is comparable to or better than hand-written instanceof chains. Enum switches with qualified labels use SwitchBootstraps.enumSwitch.'],
  ['t', 'When should you prefer a pattern switch, and when polymorphism?', 'Prefer a pattern switch for data-oriented code: values with a known, stable set of shapes (sealed records, messages, ASTs, JSON nodes) where operations are added over time and live outside the types, and for dispatching on loosely typed input such as Object. The compiler checks exhaustiveness and the code reads as a table of shapes.\nPrefer polymorphism when the behaviour belongs to the type, when new types appear often or come from plugins, and when objects encapsulate state. Replacing every virtual method with an external switch scatters behaviour and makes adding types expensive. Many designs mix both: core behaviour as methods, cross-cutting operations as switches.'],
  ['t', 'Write the modern `equals` for a class `Point` with int fields `x` and `y`, and explain why it is correct.', 'public boolean equals(Object o) { return o instanceof Point p && x == p.x && y == p.y; }. The type pattern performs the type test and cast in one step and binds p only when o is a Point, so the field comparisons after && are safe; for null, instanceof is false and equals correctly returns false.\nFor non-final classes the subclass question remains: instanceof allows a subclass instance to equal a base instance, which can break symmetry if the subclass adds state, so either make the class final (or a record, which generates equals for you) or compare getClass(). hashCode must be overridden consistently, for example Objects.hash(x, y).'],
  ['c', 'Describe anything', 'Write class `Desc` with `static String of(Object o)` using a pattern switch: `null` → `"null"`; an `Integer` that is negative → `"negative"`; any other `Integer` → `"int:" + value`; a `String` that is empty → `"empty"`; any other `String` → `"text:" + length`; a `java.util.List` → `"list of " + size`; anything else → `"object"`.', `class Desc {
    static String of(Object o) {
        if (o instanceof Integer) return "int:" + o;
        return "object";
    }
}`, `checkEq("null", Desc.of(null), "null");
checkEq("negative", Desc.of(-3), "negative");
checkEq("int:7", Desc.of(7), "int");
checkEq("empty", Desc.of(""), "empty");
checkEq("text:3", Desc.of("abc"), "text");
checkEq("list of 2", Desc.of(List.of(1, 2)), "list");
checkEq("object", Desc.of(3.5), "other");`, `class Desc {
    static String of(Object o) {
        return switch (o) {
            case null -> "null";
            case Integer i when i < 0 -> "negative";
            case Integer i -> "int:" + i;
            case String s when s.isEmpty() -> "empty";
            case String s -> "text:" + s.length();
            case java.util.List<?> l -> "list of " + l.size();
            default -> "object";
        };
    }
}`],
  ['c', 'Shape areas with record patterns', 'Given `sealed interface Shape permits Circle, Rect` with `record Point(double x, double y)`, `record Circle(Point center, double r)` and `record Rect(Point topLeft, Point bottomRight)`, write class `Areas` with `static double area(Shape s)` using record patterns to deconstruct each shape (no accessor calls), and `static boolean containsOrigin(Shape s)` (a circle contains the origin when its center is within r of it; a rect when x1 <= 0 <= x2 and y2 <= 0 <= y1, y pointing up).', `sealed interface Shape permits Circle, Rect {}
record Point(double x, double y) {}
record Circle(Point center, double r) implements Shape {}
record Rect(Point topLeft, Point bottomRight) implements Shape {}

class Areas {
    static double area(Shape s) { return 0; }
    static boolean containsOrigin(Shape s) { return false; }
}`, `checkEq(6.0, Areas.area(new Rect(new Point(0, 3), new Point(2, 0))), "rect area");
check(Math.abs(Areas.area(new Circle(new Point(5, 5), 2)) - 4 * Math.PI) < 1e-9, "circle area");
check(Areas.containsOrigin(new Rect(new Point(-1, 1), new Point(1, -1))), "rect contains");
check(!Areas.containsOrigin(new Rect(new Point(1, 3), new Point(2, 1))), "rect not");
check(Areas.containsOrigin(new Circle(new Point(1, 1), 2)), "circle contains");
check(!Areas.containsOrigin(new Circle(new Point(3, 4), 4.9)), "circle not");`, `sealed interface Shape permits Circle, Rect {}
record Point(double x, double y) {}
record Circle(Point center, double r) implements Shape {}
record Rect(Point topLeft, Point bottomRight) implements Shape {}

class Areas {
    static double area(Shape s) {
        return switch (s) {
            case Circle(Point c, double r) -> Math.PI * r * r;
            case Rect(Point(var x1, var y1), Point(var x2, var y2)) -> Math.abs(x2 - x1) * Math.abs(y1 - y2);
        };
    }

    static boolean containsOrigin(Shape s) {
        return switch (s) {
            case Circle(Point(var cx, var cy), double r) -> cx * cx + cy * cy <= r * r;
            case Rect(Point(var x1, var y1), Point(var x2, var y2)) -> x1 <= 0 && 0 <= x2 && y2 <= 0 && 0 <= y1;
        };
    }
}`],
  ['c', 'Safe equals with a type pattern', 'Write a final class `Money` with private final `long cents` and `String currency` (constructor `Money(long cents, String currency)`, null currency throws `NullPointerException`). Implement `equals` using an `instanceof` type pattern (no cast), a consistent `hashCode`, and `String toString()` returning e.g. `"12.50 EUR"` for 1250 cents.', `final class Money {
    private final long cents;
    private final String currency;
    Money(long cents, String currency) { this.cents = cents; this.currency = currency; }
    @Override public String toString() { return cents + " " + currency; }
}`, `Money a = new Money(1250, "EUR"), b = new Money(1250, "EUR"), c = new Money(1250, "USD");
check(a.equals(b), "equal");
check(!a.equals(c), "currency differs");
check(!a.equals(null), "null");
check(!a.equals("12.50 EUR"), "other type");
checkEq(a.hashCode(), b.hashCode(), "hash");
checkEq("12.50 EUR", a.toString(), "toString");
checkEq("0.05 USD", new Money(5, "USD").toString(), "small");
check(new HashSet<>(List.of(a, b, c)).size() == 2, "set");
boolean npe = false;
try { new Money(1, null); } catch (NullPointerException e) { npe = true; }
check(npe, "null currency");`, `final class Money {
    private final long cents;
    private final String currency;

    Money(long cents, String currency) {
        this.cents = cents;
        this.currency = java.util.Objects.requireNonNull(currency, "currency");
    }

    @Override public boolean equals(Object o) {
        return o instanceof Money m && cents == m.cents && currency.equals(m.currency);
    }

    @Override public int hashCode() { return java.util.Objects.hash(cents, currency); }

    @Override public String toString() {
        return cents / 100 + "." + String.format("%02d", cents % 100) + " " + currency;
    }
}`],
],
'wrappers-autoboxing': [
  ['m', 'What does `Integer n = 5;` compile to?', ['Integer n = new Integer(5);', 'Integer n = (Integer) 5;', 'Integer n = Integer.parseInt("5");', 'Integer n = Integer.valueOf(5);'], 3, 'Autoboxing calls valueOf, which may return a cached instance.'],
  ['m', 'What does `int m = n;` compile to when `n` is an `Integer`?', ['int m = n.intValue();', 'int m = Integer.parseInt(n);', 'int m = (int) n.hashCode();', 'int m = n.valueOf();'], 0, 'Unboxing calls intValue(), which throws NPE if n is null.'],
  ['m', 'Which range does `Integer.valueOf` always cache?', ['-128 to 127', '0 to 255', '-1000 to 1000', 'No values'], 0, 'The JLS guarantees identical objects for boxing -128..127; the upper bound can be raised.'],
  ['m', 'Which wrapper class has no `valueOf` cache?', ['Long', 'Character', 'Double', 'Boolean'], 2, 'Float and Double cache nothing; there is no small set of common values.'],
  ['m', 'Which JVM option can raise the upper bound of the Integer cache?', ['-Xmx', '-XX:+UseCompressedOops', '-Djava.cache=true', '-XX:AutoBoxCacheMax=<n>'], 3, 'It sets java.lang.Integer.IntegerCache.high; only Integer is affected.'],
  ['m', 'What is the status of `new Integer(5)`?', ['Deprecated since Java 9 and marked for removal since Java 16', 'Recommended', 'Removed in Java 8', 'Only allowed in static code'], 0, 'Use Integer.valueOf or autoboxing instead.'],
  ['m', 'How should two `Integer` references be compared for equal values when either may be null?', ['a == b', 'a.equals(b)', 'Objects.equals(a, b)', 'a.compareTo(b) == 0'], 2, 'Objects.equals is null-safe and compares values; == compares identity.'],
  ['m', 'What does `Long.valueOf(5).equals(5)` return?', ['true', 'It does not compile', 'false, because the argument boxes to an Integer', 'It throws ClassCastException'], 2, 'Wrapper equals also checks the type; use 5L.'],
  ['m', '`Map<Long, String> m` contains key 42L. What does `m.get(42)` return?', ['The value', 'It does not compile', 'It throws', 'null, because 42 boxes to an Integer key'], 3, 'get takes Object; an Integer is never equal to a Long key.'],
  ['m', 'For `Integer c = 128`, what does `c == 128` evaluate to?', ['true, because comparing with a primitive unboxes c', 'false, references differ', 'It does not compile', 'It depends on the cache'], 0, 'Mixed wrapper/primitive == unboxes and compares values.'],
  ['m', 'Which call throws `NullPointerException` when the key is missing in `Map<String, Integer> m`?', ['Integer v = m.get("k");', 'int v = m.getOrDefault("k", 0);', 'int v = m.get("k");', 'boolean b = m.containsKey("k");'], 2, 'Assigning to int unboxes the null returned by get.'],
  ['m', 'Why does `Integer r = flag ? maybeNull : 0;` throw when `maybeNull` is null?', ['Integer cannot be null', 'flag is evaluated twice', 'It never throws', 'The conditional expression has type int, so maybeNull is unboxed'], 3, 'One primitive branch makes the whole conditional primitive.'],
  ['m', 'What does `Object o = true ? Integer.valueOf(1) : Double.valueOf(2);` hold?', ['Double 1.0', 'Integer 1', 'Double 2.0', 'It does not compile'], 0, 'Both operands are unboxed and promoted to double, then boxed as Double.'],
  ['m', 'Given `f(long)`, `f(Integer)` and `f(int...)`, which does `f(5)` call?', ['f(Integer)', 'f(int...)', 'f(long)', 'Ambiguous'], 2, 'Phase 1 (widening, no boxing) already finds f(long).'],
  ['m', 'On `List<Integer> list = [5, 6, 7]`, what does `list.remove(Integer.valueOf(6))` do?', ['Removes index 6 (throws)', 'Removes index 1 and value 6', 'Nothing', 'Removes the value 6'], 3, 'An Integer argument selects remove(Object).'],
  ['m', 'Why is `Long sum = 0L; for (…) sum += i;` slow?', ['Long arithmetic is slower than int', 'Each += unboxes and allocates a new Long outside the cache', 'The JIT cannot compile loops with Long', 'It is not slow'], 1, 'Prefer primitives for accumulators (Effective Java item 61).'],
  ['m', 'Why is `(a, b) -> a - b` a broken `Comparator<Integer>`?', ['It is too slow', 'The subtraction can overflow and return the wrong sign', 'It boxes twice', 'Comparators must return -1, 0 or 1 only'], 1, 'Integer.MIN_VALUE - 1 wraps to a large positive number. Use Integer.compare.'],
  ['m', 'What does `Boolean.parseBoolean("yes")` return?', ['true', 'false', 'null', 'It throws'], 1, 'Only "true" (ignoring case) parses to true; nothing throws.'],
  ['m', 'Which statement about `Double.equals` is true?', ['It behaves exactly like ==', 'NaN equals NaN, and 0.0 does not equal -0.0', 'It throws for NaN', 'It compares rounded values'], 1, 'Double.equals compares bit patterns (doubleToLongBits), the opposite of == for these cases.'],
  ['m', 'About how much heap does one `Integer` object use on a 64-bit JVM with compressed references?', ['4 bytes', '16 bytes, plus the reference that points to it', '1 byte', '64 bytes'], 1, '12-byte header plus 4-byte int, aligned to 16; an int[] element is just 4.'],
  ['o', `Integer a = 100, b = 100, c = 1000, d = 1000;
System.out.println((a == b) + " " + (c == d) + " " + c.equals(d));`, ['true true true', 'true false true', 'false false true', 'true false false'], 1, '100 is cached, 1000 is not; equals compares values.'],
  ['o', `Integer x = 1000, y = 1000;
System.out.println((x >= y) + " " + (x <= y) + " " + (x == y));`, ['true true false', 'true true true', 'false false false', 'true false false'], 0, 'Relational operators unbox; == compares two distinct objects.'],
  ['o', `Long big = 10L;
System.out.println(big.equals(10) + " " + big.equals(10L) + " " + (big == 10));`, ['true true true', 'false true false', 'true false true', 'false true true'], 3, 'equals(10) receives an Integer; == with a primitive unboxes.'],
  ['o', `Map<String, Integer> m = new HashMap<>();
m.put("a", 1);
String out;
try {
    int v = m.get("b");
    out = "v=" + v;
} catch (NullPointerException e) {
    out = "NPE";
}
System.out.println(out + " " + m.getOrDefault("b", 0));`, ['v=0 0', 'v=null 0', 'NPE 0', 'NPE null'], 2, 'Unboxing the missing value throws; getOrDefault supplies 0.'],
  ['o', `List<Integer> list = new ArrayList<>(List.of(3, 2, 1, 0));
list.remove(1);
list.remove(Integer.valueOf(1));
System.out.println(list);`, ['[2, 0]', '[3, 0]', '[3, 2, 0]', '[3, 1, 0]'], 1, 'remove(1) drops index 1 (the 2); remove(Integer 1) drops the value 1.'],
  ['o', `Object o = false ? Integer.valueOf(7) : Long.valueOf(3);
System.out.println(o + " " + o.getClass().getSimpleName());`, ['3 Long', '3 Integer', '3.0 Double', '7 Integer'], 0, 'Integer and Long are unboxed and promoted to long, then boxed as Long.'],
  ['o', `Integer none = null;
String r;
try {
    Integer v = true ? none : Integer.valueOf(0);
    r = "ok " + v;
} catch (NullPointerException e) {
    r = "NPE";
}
System.out.println(r);`, ['NPE', 'ok 0', 'It does not compile', 'ok null'], 3, 'Both branches are Integer, so the conditional has type Integer and no unboxing happens.'],
  ['o', `static String f(long x) { return "long"; }
static String f(Integer x) { return "Integer"; }
static String f(Object x) { return "Object"; }
System.out.println(f(1) + " " + f(Integer.valueOf(1)) + " " + f(1.5));`, ['Integer Integer Object', 'long long Object', 'long Integer Object', 'long Integer long'], 2, 'int widens to long in phase 1; an Integer matches exactly; 1.5 boxes to Double → Object in phase 2.'],
  ['o', `Integer count = 127;
Integer same = 127;
count++;
same++;
System.out.println((count == same) + " " + count);`, ['true 128', 'false 128', 'true 127', 'false 127'], 1, 'Each ++ boxes 128 into a new object outside the cache.'],
  ['o', `Comparator<Integer> bad = (p, q) -> p - q;
List<Integer> xs = new ArrayList<>(List.of(Integer.MAX_VALUE, -2, Integer.MIN_VALUE));
xs.sort(Comparator.naturalOrder());
System.out.println(xs.get(0) + " " + (bad.compare(Integer.MAX_VALUE, -2) < 0));`, ['-2147483648 true', '-2147483648 false', '-2 true', '2147483647 true'], 0, 'Natural order is correct; MAX - (-2) overflows to negative, so bad claims MAX < -2.'],
  ['o', `Character c = 'a';
Boolean b = Boolean.valueOf("TRUE");
Short s = 10;
System.out.println(Character.toUpperCase(c) + " " + b + " " + (s + s) + " " + (Boolean.valueOf("TRUE") == Boolean.TRUE));`, ['A TRUE 20 true', 'a true 1010 false', 'A true 20 false', 'A true 20 true'], 3, 'valueOf for Boolean returns the shared TRUE constant; Short + Short unboxes to int.'],
  ['o', `System.out.println(Integer.parseInt("-17") + Integer.valueOf("3") + " " + Integer.toBinaryString(6) + " " + Integer.toHexString(255));
try {
    Integer.parseInt(" 5");
} catch (NumberFormatException e) {
    System.out.println("NFE");
}`, ['-173 110 ff\nNFE', '-14 110 FF\n5', '-14 110 ff\nNFE', '-14 6 ff\nNFE'], 2, 'parseInt does not trim, so a leading space throws NumberFormatException.'],
  ['t', 'Explain why `Integer a = 127, b = 127; a == b` is true but the same with 128 is false.', 'Both lines autobox through Integer.valueOf. valueOf returns shared instances from IntegerCache for -128..127 (a range the JLS requires to be cached), so a and b point to the same object and == on references is true. For 128 valueOf creates a new Integer each time, so the two references differ and == is false, although equals is true.\nThe upper bound can be raised with -XX:AutoBoxCacheMax, so code relying on == changes behaviour with a JVM flag. Always compare wrapper values with equals, Objects.equals or by unboxing to primitives; static analysis tools flag == on boxed types.'],
  ['t', 'List the common causes of NullPointerException from unboxing and how to prevent them.', 'Unboxing calls xxxValue() on the reference, so a null wrapper throws NPE. Common sources: Map.get for a missing key assigned to a primitive; nullable wrapper fields (often JPA entities or DTOs from JSON) used in arithmetic or conditions; a Boolean getter returning null used in an if; and the conditional operator mixing a wrapper with a primitive branch, which makes the result primitive and unboxes a null.\nPrevent them with getOrDefault or explicit null checks, primitives for values that always exist, Optional or defaults for values that may not, and same-type branches in ?: . Since Java 14, helpful NPE messages mention intValue() or booleanValue(), pointing straight at the unboxing.'],
  ['t', 'How does overload resolution interact with boxing and varargs? Explain `List.remove(1)`.', 'javac resolves overloads in three phases: phase 1 considers only identity and widening conversions (no boxing, no varargs), phase 2 adds boxing and unboxing, phase 3 adds varargs. The first phase that finds applicable methods wins, then the most specific one is chosen. This preserved the meaning of pre-Java 5 code when boxing was introduced.\nList<Integer> has remove(int index) and remove(Object o). For list.remove(1) the int argument matches remove(int) in phase 1, so it removes the element at index 1, never the value 1. To remove by value pass an object: list.remove(Integer.valueOf(1)). Avoid designing overloads that differ only by int versus Integer or Object.'],
  ['t', 'What does the conditional operator do when its operands are a wrapper and a primitive?', 'The type of cond ? a : b is determined by the operand types. If one is a primitive numeric type and the other its wrapper (or another numeric type), the result is the primitive type after unboxing and binary numeric promotion. So flag ? nullableInteger : 0 has type int, and evaluating it with a null Integer throws NullPointerException even if the target variable is Integer.\nPromotion also changes types: true ? Integer.valueOf(1) : Double.valueOf(2) yields 1.0 as a Double. Make both branches the same reference type, for example Integer.valueOf(0), or use if/else, when nulls or exact types matter.'],
  ['t', 'What are the performance costs of boxing, and how do you avoid them?', 'Each boxed value outside the cache is a separate heap object (about 16 bytes for an Integer plus the reference to it), so boxed accumulators in loops allocate on every iteration and collections of wrappers use several times the memory of primitive arrays, with extra pointer chasing that hurts cache locality. Escape analysis in the JIT can remove some short-lived boxes but is not guaranteed.\nAvoid it by using primitives for counters and sums, int[]/long[] for large numeric data, IntStream/LongStream/DoubleStream (mapToInt, sum, average) instead of Stream<Integer>, primitive functional interfaces (IntUnaryOperator, ToIntFunction), and primitive collection libraries in hot paths. Project Valhalla aims to reduce this cost in future Java versions.'],
  ['t', 'Why does `Long.valueOf(1).equals(1)` return false, and where does this bug show up?', 'Wrapper equals methods check the argument’s type first: Long.equals returns true only if the argument is a Long with the same value. The literal 1 autoboxes to an Integer, so the comparison is false even though the numbers match.\nThe bug appears in map lookups (Map<Long, V>.get(42) silently returns null), in contains and remove on collections of Long, and when comparing ids from different sources (a JPA Long id against an int from a request). Use literals with the right suffix (42L), convert explicitly (Long.valueOf(x)), or compare primitives.'],
  ['t', 'Compare `Integer.parseInt` and `Integer.valueOf(String)`, and describe parsing pitfalls.', 'parseInt returns a primitive int; valueOf(String) returns an Integer, going through the same cache as valueOf(int). Both accept an optional leading + or - and digits in the given radix (10 by default, or parseInt(s, 16)), and both throw NumberFormatException for empty strings, whitespace (they do not trim), decimals like "4.0", and out-of-range values.\nPitfalls: forgetting to trim user input, not handling NumberFormatException, and parsing to int where long is needed. Boolean.parseBoolean is lenient in the other direction: it never throws and returns true only for "true" ignoring case. For unsigned values use Integer.parseUnsignedInt.'],
  ['t', 'When should you use wrapper types instead of primitives?', 'Use wrappers where Java requires objects or where absence is meaningful: type arguments of generics and collections (List<Integer>, Map<String, Long>), nullable columns or optional JSON fields mapped to entity or DTO fields, reflection and APIs taking Object, and values that must be stored in Optional or compared with null.\nUse primitives everywhere else: local variables, counters, loop indices, arithmetic, method parameters and return values that always have a value, and large numeric arrays. Primitives cannot be null, are faster, and avoid identity traps. A frequent rule is “primitive unless you need null or generics”.'],
  ['t', 'How do `equals` and `==` differ for `Double`, and why?', 'For primitive doubles, == follows IEEE 754: NaN is not equal to anything, including itself, and 0.0 == -0.0 is true. Double.equals instead compares the results of doubleToLongBits, so Double.valueOf(Double.NaN).equals(Double.NaN) is true and Double.valueOf(0.0).equals(-0.0) is false.\nThis is deliberate: equals must be reflexive and consistent with hashCode so that Double works as a HashMap key and in sets. Double.compare follows the same ordering (with -0.0 less than 0.0 and NaN greatest). Records with double components use these semantics too.'],
  ['t', 'What is the Integer cache, which wrappers have one, and why should code not depend on it?', 'Integer.valueOf, Short.valueOf, Long.valueOf and Byte.valueOf return shared instances for values from -128 to 127; Character.valueOf caches 0 to 127; Boolean.valueOf returns Boolean.TRUE or FALSE; Float and Double have no cache. The JLS requires boxing to produce identical objects for those small values, and Integer’s upper bound can be raised with -XX:AutoBoxCacheMax.\nCode must not depend on it because identity of wrappers is an implementation detail: == comparisons that pass for small test values fail for real data above 127, or change with a JVM flag. The cache exists for memory and speed, not as a semantic guarantee programmers should use.'],
  ['c', 'Safe stock comparison', 'Write class `Stock` with `static boolean sameQty(java.util.Map<String, Integer> a, java.util.Map<String, Integer> b, String sku)` that returns true when both maps hold equal quantities for `sku` (both missing counts as equal, one missing as not equal), and `static int total(java.util.Map<String, Integer> m, java.util.List<String> skus)` summing quantities, treating missing skus as 0. Values above 127 must work.', `class Stock {
    static boolean sameQty(java.util.Map<String, Integer> a, java.util.Map<String, Integer> b, String sku) {
        return a.get(sku) == b.get(sku);
    }
    static int total(java.util.Map<String, Integer> m, java.util.List<String> skus) {
        int sum = 0;
        for (String s : skus) sum += m.get(s);
        return sum;
    }
}`, `Map<String, Integer> a = new HashMap<>(), b = new HashMap<>();
a.put("x", 300); b.put("x", 300);
a.put("y", 5); b.put("y", 6);
a.put("z", 1);
check(Stock.sameQty(a, b, "x"), "300 equals 300");
check(!Stock.sameQty(a, b, "y"), "5 vs 6");
check(!Stock.sameQty(a, b, "z"), "one missing");
check(Stock.sameQty(a, b, "none"), "both missing");
checkEq(306, Stock.total(a, List.of("x", "y", "z", "none")), "total with missing");`, `class Stock {
    static boolean sameQty(java.util.Map<String, Integer> a, java.util.Map<String, Integer> b, String sku) {
        return java.util.Objects.equals(a.get(sku), b.get(sku));
    }

    static int total(java.util.Map<String, Integer> m, java.util.List<String> skus) {
        int sum = 0;
        for (String s : skus) sum += m.getOrDefault(s, 0);
        return sum;
    }
}`],
  ['c', 'Overflow-safe comparator', 'Write class `Sorts` with `static java.util.Comparator<Integer> byValue()` that orders integers ascending correctly for all values (including `Integer.MIN_VALUE` and `Integer.MAX_VALUE`), with `null` sorting first, and `static java.util.List<Integer> sorted(java.util.List<Integer> in)` returning a new sorted list (the input must stay unchanged).', `class Sorts {
    static java.util.Comparator<Integer> byValue() { return (a, b) -> a - b; }
    static java.util.List<Integer> sorted(java.util.List<Integer> in) { in.sort(byValue()); return in; }
}`, `List<Integer> in = new ArrayList<>(Arrays.asList(5, Integer.MIN_VALUE, null, Integer.MAX_VALUE, -3));
List<Integer> out = Sorts.sorted(in);
checkEq(Arrays.asList(null, Integer.MIN_VALUE, -3, 5, Integer.MAX_VALUE), out, "sorted");
checkEq(5, in.get(0), "input unchanged");
check(Sorts.byValue().compare(Integer.MAX_VALUE, -2) > 0, "no overflow");`, `class Sorts {
    static java.util.Comparator<Integer> byValue() {
        return java.util.Comparator.nullsFirst(Integer::compare);
    }

    static java.util.List<Integer> sorted(java.util.List<Integer> in) {
        java.util.List<Integer> out = new java.util.ArrayList<>(in);
        out.sort(byValue());
        return out;
    }
}`],
  ['c', 'Primitive statistics', 'Write class `Stats` with `static long sum(int[] xs)`, `static double mean(java.util.List<Integer> xs)` (0.0 for an empty list; `null` elements are skipped and not counted) and `static int countAbove(java.util.List<Integer> xs, int limit)` (nulls skipped). Use primitive accumulators, not wrappers, and never unbox a null.', `class Stats {
    static long sum(int[] xs) { Long s = 0L; for (int x : xs) s += x; return s; }
    static double mean(java.util.List<Integer> xs) { int s = 0; for (Integer x : xs) s += x; return s / xs.size(); }
    static int countAbove(java.util.List<Integer> xs, int limit) { int c = 0; for (Integer x : xs) if (x > limit) c++; return c; }
}`, `checkEq(6000000000L, Stats.sum(new int[] {2000000000, 2000000000, 2000000000}), "no int overflow");
checkEq(2.5, Stats.mean(Arrays.asList(1, null, 4)), "mean skips null");
checkEq(0.0, Stats.mean(List.of()), "empty mean");
checkEq(2, Stats.countAbove(Arrays.asList(300, null, 5, 200), 100), "count above");`, `class Stats {
    static long sum(int[] xs) {
        long s = 0;
        for (int x : xs) s += x;
        return s;
    }

    static double mean(java.util.List<Integer> xs) {
        long s = 0;
        int n = 0;
        for (Integer x : xs) {
            if (x == null) continue;
            s += x;
            n++;
        }
        return n == 0 ? 0.0 : (double) s / n;
    }

    static int countAbove(java.util.List<Integer> xs, int limit) {
        int c = 0;
        for (Integer x : xs) if (x != null && x > limit) c++;
        return c;
    }
}`],
],
};
