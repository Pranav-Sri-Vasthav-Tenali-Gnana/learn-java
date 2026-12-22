export default {
'lld-approach': [
  ['m', 'What distinguishes low-level design from high-level design?', ['It is about classes, their responsibilities and collaboration', 'It is about servers, databases and load balancers', 'It is only about performance', 'It needs no requirements'], 0, 'HLD decides on systems and data flow, LLD on the structure of the code.'],
  ['m', 'What is the right first step for “Design a parking lot”?', ['Write class ParkingLot', 'Choose a singleton', 'Draw tables', 'Clarify actors, flows, rules and limits'], 3, 'Without scope you design the wrong thing.'],
  ['m', 'Which of these is an entity rather than a value?', ['An amount of money', 'A size S, M, L', 'A date range', 'A locker with number and state'], 3, 'It has identity and changes while remaining the same thing.'],
  ['m', 'A parcel lies in a locker since a point in time, with a code. Where do time and code belong?', ['In Parcel', 'In Locker', 'In the enum Size', 'In a class of its own, Deposit'], 3, 'The connecting event has its own data and history.'],
  ['m', 'What does the Law of Demeter advise against?', ['Chains such as `order.getCustomer().getAddress().getCity()`', 'Calling methods on `this`', 'Interfaces', 'Private fields'], 0, 'The caller becomes dependent on the inner structure of several classes.'],
  ['m', 'What is an anaemic model?', ['Classes with only fields and getters, all the logic in managers', 'A model with too few classes', 'A model without a database', 'Classes without constructors'], 0, 'Data and the rules for it are torn apart, so invariants are not protected.'],
  ['m', 'When is an enum the right choice?', ['When new kinds are added by plugins', 'When every kind needs its own data', 'When the set is fixed and the behaviour the same', 'Never in LLD'], 2, 'It may still have fields and small methods.'],
  ['m', 'Fixed set of kinds, but each with different fields. What fits best in modern Java?', ['A String type', 'An enum', 'One class with nullable fields', 'A sealed interface with records'], 3, 'A switch over it is checked for completeness by the compiler.'],
  ['m', 'Three independent optional properties are modelled by inheritance. How many combinations may need a class?', ['3', '4', '6', '8'], 3, '2³ combinations; composition needs three fields.'],
  ['m', 'When is inheritance justified?', ['Whenever code is repeated', 'When the subtype can replace the parent everywhere and shares its implementation', 'For every “is a” in the text', 'When there are few classes'], 1, 'Only for substitutability, an interface suffices; only for reuse, composition.'],
  ['m', 'Which is the best place to decide that only one Station exists?', ['A static getInstance() in Station', 'A static field in every class', 'The assembly: main or the container creates one and passes it on', 'A comment'], 2, 'The class stays testable and its dependencies visible.'],
  ['m', 'Why does the service receive a `Clock`?', ['It is faster', 'So tests can set the time', 'Instant.now() is deprecated', 'For time zones only'], 1, 'Expiry after three days can be tested without waiting.'],
  ['m', 'Which pattern fits “the pricing rule changes by season”?', ['Strategy', 'Singleton', 'Iterator', 'Memento'], 0, 'One exchangeable rule behind an interface.'],
  ['m', 'What is a typical disadvantage of `static double price(...)` in LLD?', ['It is slow', 'It cannot have parameters', 'It cannot be overridden or replaced', 'It needs an object'], 2, 'Static methods are not polymorphic. They are fine for pure calculations that do not vary.'],
  ['m', 'The customer brings a code. Which structure should the service hold?', ['List<Deposit>', 'Map from code to Deposit', 'Set<Code>', 'A sorted array of parcels'], 1, 'The key the caller brings determines the map.'],
  ['m', 'Two couriers get the same locker. What kind of error is this?', ['Deadlock', 'Check-then-act without atomicity', 'Memory leak', 'Starvation'], 1, 'Both saw “free” before one of them took it.'],
  ['m', 'The service runs on three servers with one database. Which lock prevents double booking?', ['synchronized on the service', 'A ReentrantLock in each JVM', 'A conditional update or a row lock in the database', 'volatile'], 2, 'Locks in one JVM are not seen by the others.'],
  ['m', 'What does high cohesion mean?', ['The parts of a class serve one common task', 'Classes know a lot about each other', 'All methods are public', 'There are few classes'], 0, 'Low coupling, in contrast, concerns the relations between classes.'],
  ['m', 'What is the best answer to “What if we need another locker selection”?', ['Another if in Station', 'A new implementation of the interface, passed in at assembly', 'A subclass of Station', 'A static flag'], 1, 'The core stays unchanged: open/closed.'],
  ['m', 'When is an interface superfluous?', ['When there are two implementations', 'When tests need a replacement', 'When there is one implementation and no foreseeable second', 'When a rule varies'], 2, 'Unneeded indirection costs readability. It can be extracted later.'],
  ['o', `enum Size { S, M, L; boolean fits(Size p) { return compareTo(p) >= 0; } }
public class Main {
    public static void main(String[] a) {
        System.out.println(Size.M.fits(Size.S) + " " + Size.M.fits(Size.L) + " " + Size.S.fits(Size.S));
    }
}`, ['true false false', 'false true true', 'true false true', 'false false true'], 2, 'Enums are compared by the order of declaration.'],
  ['o', `record Money(long cents) {}
class Account { final int id; Account(int id) { this.id = id; } }
public class Main {
    public static void main(String[] a) {
        System.out.println(new Money(5).equals(new Money(5)) + " " + new Account(5).equals(new Account(5)));
    }
}`, ['true false', 'true true', 'false false', 'false true'], 0, 'A record compares contents; a class without equals compares references.'],
  ['o', `interface Fee { long of(int days); }
public class Main {
    static Fee free(int n, Fee base) { return d -> d <= n ? 0 : base.of(d - n); }
    public static void main(String[] a) {
        Fee f = free(3, d -> d * 50L);
        System.out.println(f.of(3) + " " + f.of(5));
    }
}`, ['150 250', '0 250', '0 50', '0 100'], 3, 'The first three days are free, the remaining two cost 50 each.'],
  ['o', `class Base { static String name() { return "base"; } String who() { return name(); } }
class Sub extends Base { static String name() { return "sub"; } }
public class Main {
    public static void main(String[] a) { System.out.println(new Sub().who()); }
}`, ['sub', 'base', 'Does not compile', 'null'], 1, 'Static methods are hidden, not overridden: Base.who() calls Base.name().'],
  ['o', `sealed interface Pay permits Card, Cash {}
record Card(String no) implements Pay {}
record Cash() implements Pay {}
public class Main {
    static String text(Pay p) {
        return switch (p) {
            case Card(String no) -> "card " + no.substring(no.length() - 2);
            case Cash c -> "cash";
        };
    }
    public static void main(String[] a) { System.out.println(text(new Card("4711")) + ", " + text(new Cash())); }
}`, ['Does not compile: default is missing', 'card 47, cash', 'card 4711, cash', 'card 11, cash'], 3, 'The switch is complete because the interface is sealed.'],
  ['o', `Map<String, java.util.function.LongUnaryOperator> rules = new LinkedHashMap<>();
rules.put("sale", c -> c / 2);
rules.put("tax", c -> c * 118 / 100);
long c = 1000;
for (var r : rules.values()) c = r.applyAsLong(c);
System.out.println(c);`, ['1180', '500', '590', '1090'], 2, 'First half the price, then 18 % on it.'],
  ['o', `import java.util.*;
class Team {
    private final List<String> names;
    Team(List<String> names) { this.names = names; }
    int size() { return names.size(); }
}
public class Main {
    public static void main(String[] a) {
        List<String> l = new ArrayList<>(List.of("Asha"));
        Team t = new Team(l);
        l.add("Ravi");
        System.out.println(t.size());
    }
}`, ['1', '2', '0', 'An exception'], 1, 'Without a defensive copy (List.copyOf) the caller can change the inner state.'],
  ['o', `import java.util.*;
class Bird { String fly() { return "flies"; } }
class Penguin extends Bird { String fly() { throw new UnsupportedOperationException("no"); } }
public class Main {
    public static void main(String[] a) {
        for (Bird b : List.of(new Bird(), new Penguin()))
            try { System.out.print(b.fly() + " "); } catch (UnsupportedOperationException e) { System.out.print(e.getMessage()); }
        System.out.println();
    }
}`, ['flies no', 'flies flies ', 'no no', 'Does not compile'], 0, 'A violation of the Liskov principle: a penguin cannot stand in for every Bird.'],
  ['o', `class Seat {
    private String owner;
    boolean book(String who) { if (owner != null) return false; owner = who; return true; }
    String owner() { return owner; }
}
public class Main {
    public static void main(String[] a) {
        Seat s = new Seat();
        System.out.println(s.book("A") + " " + s.book("B") + " " + s.owner());
    }
}`, ['true true B', 'false true B', 'true true A', 'true false A'], 3, 'The rule is in the entity, so nobody can bypass it.'],
  ['o', `record Range(int from, int to) {
    Range { if (from > to) throw new IllegalArgumentException(from + ">" + to); }
    boolean overlaps(Range o) { return from < o.to && o.from < to; }
}
public class Main {
    public static void main(String[] a) {
        Range r = new Range(9, 11);
        System.out.println(r.overlaps(new Range(11, 12)) + " " + r.overlaps(new Range(10, 15)));
    }
}`, ['true true', 'false true', 'false false', 'true false'], 1, 'Half-open ranges: 9–11 and 11–12 only touch.'],
  ['o', `import java.util.*;
interface Listener { void on(String e); }
class Door {
    private final List<Listener> ls = new ArrayList<>();
    void listen(Listener l) { ls.add(l); }
    void open() { ls.forEach(l -> l.on("open")); }
}
public class Main {
    public static void main(String[] a) {
        Door d = new Door();
        StringBuilder log = new StringBuilder();
        d.listen(e -> log.append("mail:").append(e).append(' '));
        d.listen(e -> log.append("log:").append(e));
        d.open();
        System.out.println(log);
    }
}`, ['mail:open', 'log:open mail:open', 'mail:open log:open', 'open open'], 2, 'Observer: the door knows only the interface; listeners are called in order of registration.'],
  ['o', `class Counter {
    private static int next = 1;
    final int id = next++;
}
public class Main {
    public static void main(String[] a) {
        new Counter();
        new Counter();
        System.out.println(new Counter().id);
    }
}`, ['3', '1', '2', '0'], 0, 'Static state is shared by all instances and also between tests, which is why id generators are better injected.'],
  ['t', 'How do you proceed in an LLD interview? Describe the phases.', 'I follow six phases. First requirements: I ask about actors, main flows, rules and limits, write down five to eight testable sentences and state what is out of scope. Then I play the main flow through once. Second, entities: the nouns with identity get a class and an id, values become records or enums, and I look for the connecting event such as a ticket or booking. Third, relationships with multiplicity and direction.\nFourth, the interfaces: service methods with result and failure, and the points that will vary, each as an interface. Fifth, code: the main flow first so that something runs after ten minutes, then edge cases, validation and concurrency. Sixth, extensions: I show for two or three “what if” questions which class is added and what remains unchanged. In every phase I say what I am doing and give reasons.'],
  ['t', 'How do you find classes and their responsibilities?', 'I start with the nouns of the requirements and sort them: things with identity and state are entities, descriptions are values, some are only attributes, and some lie outside the system. Then I search for the events that connect entities, because they are often not mentioned: loan, booking, ticket, payment.\nFor methods I ask which class has the data needed for a rule. The rule goes there: a deposit knows whether it has expired, an account whether it can be debited. What concerns several entities goes into a service that coordinates but contains few rules itself. As a check I use two questions: can I describe the class in one sentence without “and”? And how many classes must I touch if a requirement changes? If the answer is many, a responsibility is spread too widely.'],
  ['t', 'Enum, interface with implementations, or sealed interface: how do you choose?', 'Two questions decide: is the set of kinds fixed, and do the kinds differ in data or behaviour? A fixed set with the same data is an enum, for example sizes or states; it can have fields and simple methods and works well with switch and EnumMap. If the set is open and each kind has its own behaviour, I use an interface with classes: payment methods, discount rules, notification channels. A new kind is a new class, and existing code stays unchanged.\nIn between is the sealed interface with records: a fixed set with different data for each kind, such as Card with a number and Cash without. The compiler checks that a switch covers all kinds, so adding a kind shows me all places to adapt. What I avoid is a String or int as type with if-chains in many places.'],
  ['t', 'Why “favour composition over inheritance”? When do you inherit nevertheless?', 'Inheritance binds a class to exactly one parent and to its implementation; changes in the parent can break children. Several independent properties lead to an explosion of subclasses, and the choice is fixed at compile time. With composition an object has parts behind interfaces; they can be combined freely, exchanged at runtime, and tested individually. Decorator and Strategy are built on this.\nI inherit if both conditions are met: the subtype can really be used everywhere in place of the parent, so Liskov holds, and there is shared implementation worth having, for example an abstract base class with a template method or a hierarchy of exceptions. If I only want exchangeability, an interface suffices; if I only want reuse, a helper object. A warning sign is an overridden method that throws UnsupportedOperationException.'],
  ['t', 'How do you handle concurrency in an LLD design?', 'First I look for the critical places: every check followed by an action on shared state, such as “is the seat free, then book it”, and compound invariants over several fields. Then I make each an atomic step. In one JVM I begin with one lock around the methods of the service, since this is simple and correct. If contention requires it, I refine: a lock per show or station, ConcurrentHashMap with compute, a concurrent queue of free places.\nWith several server instances JVM locks are not enough. Then the database decides: a unique constraint or an update with a condition on the state, a version column for rare conflicts, or select for update for frequent ones. I also mention a time limit for reservations, so that aborted payments release the seat, and idempotency for repeated requests. And I do not hold a lock during remote calls.'],
  ['t', 'What are coupling and cohesion? Show it with an example.', 'Cohesion describes how closely the parts of a class belong together; coupling how strongly classes depend on each other. The goal is high cohesion and low coupling, because then a change stays in one place.\nExample: an OrderManager that calculates prices, sends mails and writes SQL has low cohesion and is coupled to the price table, the mail server and the database. I divide it: PriceCalculator, OrderRepository and a listener for notifications, each behind an interface, and an OrderService that calls them. Now the mail text can change without touching the price logic, and the service can be tested with simple replacements. Coupling is also lowered by constructor injection, by small interfaces, and by not navigating through foreign objects. It cannot be zero: classes that never work together do not form a system.'],
  ['t', 'Should the central class, for example ParkingLot, be a singleton?', 'That there is only one in the application is right, but I would not build it into the class. The classic singleton with a private constructor and getInstance is global state: dependencies become invisible, tests influence each other, and a second instance, say for a second car park, needs a rebuild. It also does not guarantee uniqueness in a distributed system: behind a load balancer each server has its own.\nInstead I create exactly one object in main and pass it through constructors; in Spring the container does this, since beans are singletons by default. If the interviewer explicitly wants the pattern, I use an enum with one constant or the holder idiom, both thread-safe without double-checked locking, and mention the disadvantages. In any case the shared object must be thread-safe, because many threads use it.'],
  ['t', 'How do you keep a design extensible without over-engineering it?', 'I ask which changes are likely, and prepare exactly those. Usually it is rules: prices, allocation, notification channels, payment. They get an interface with one method, are passed in through the constructor, and may be found through a registry by name. A new variant is then a new class and an entry in the assembly.\nI do not prepare what nobody has mentioned: no interface for each class, no factory for objects with one constructor, no plugin system. That would be additional indirection which has to be read and maintained, and often it is the wrong abstraction. Small classes with clear responsibility and tests are easy to rebuild later. In the interview I name the boundary openly: this design is open to new selection rules, but several parcels per locker would change the core, and I would show where.'],
  ['t', 'Static methods or objects with an interface, for example for a PriceCalculator?', 'A static method is fine if it is a pure function: the result depends only on the parameters, there is no state, and there will be only one version, like Math.max or converting units. It is simple and easy to test.\nA price calculation usually does not stay that way. There will be discounts, seasons, customer groups, perhaps a configuration from the database. A static method cannot be overridden, has no dependencies injected, and every caller is bound to it firmly; for a second variant I would have to change all callers or add parameters and if-branches. So I define an interface PriceRule with one method, implement the variants as classes or lambdas, and pass the rule to the service. In tests I can use a fixed price. The effort is small, but the point of variation is explicit.'],
  ['t', 'What should a service return if something fails: exception, Optional or a result object?', 'It depends on whether the failure is an expected result for the caller. For a search in which nothing found is normal, I return Optional. For a violated rule that the caller usually cannot handle locally, such as an unknown code or a full station, I throw a specific unchecked exception with a meaningful message; a central handler translates it, for example into 404 or 409 in the web layer.\nIf there are several expected outcomes with different data, a sealed result type is good: Booked with a ticket, Rejected with a reason. The compiler then forces the caller to treat all cases. What I avoid is returning null, error codes as magic numbers, or a boolean without a reason. More important than the choice is that failure is part of the signature or documentation and is treated uniformly throughout the design.'],
  ['c', 'Vehicle rental with ids', 'Write `class Rental` with `void add(String bikeId)`, `int rent(String bikeId, String user)` returning a rental number starting at 1, `void giveBack(int number)`, `java.util.List<String> free()` (sorted bike ids) and `java.util.List<String> history(String bikeId)` (users in order). Throw `IllegalStateException` if the bike is unknown or taken, or if the number is unknown or already returned.', `class Rental {
    private final java.util.Map<String, String> userOf = new java.util.TreeMap<>();
    void add(String bikeId) { userOf.put(bikeId, null); }
    int rent(String bikeId, String user) { userOf.put(bikeId, user); return 1; }
    void giveBack(int number) { }
    java.util.List<String> free() { return new java.util.ArrayList<>(userOf.keySet()); }
    java.util.List<String> history(String bikeId) { return java.util.List.of(); }
}`, `Rental r = new Rental();
r.add("b2");
r.add("b1");
checkEq(List.of("b1", "b2"), r.free(), "sorted");
int n = r.rent("b1", "Asha");
checkEq(1, n, "first number");
checkEq(List.of("b2"), r.free(), "b1 is taken");
try { r.rent("b1", "Ravi"); check(false, "taken"); } catch (IllegalStateException expected) { check(true, "taken"); }
try { r.rent("b9", "Ravi"); check(false, "unknown bike"); } catch (IllegalStateException expected) { check(true, "unknown bike"); }
r.giveBack(n);
try { r.giveBack(n); check(false, "returned twice"); } catch (IllegalStateException expected) { check(true, "returned twice"); }
try { r.giveBack(77); check(false, "unknown number"); } catch (IllegalStateException expected) { check(true, "unknown number"); }
checkEq(2, r.rent("b1", "Ravi"), "second number");
checkEq(List.of("Asha", "Ravi"), r.history("b1"), "history is kept");
checkEq(List.of(), r.history("b2"), "never rented");`, `class Rental {
    private record Hire(int number, String bikeId, String user) {}
    private final java.util.Set<String> bikes = new java.util.TreeSet<>();
    private final java.util.Map<Integer, Hire> open = new java.util.HashMap<>();
    private final java.util.List<Hire> all = new java.util.ArrayList<>();

    void add(String bikeId) { bikes.add(bikeId); }

    int rent(String bikeId, String user) {
        if (!free().contains(bikeId)) throw new IllegalStateException("not available: " + bikeId);
        Hire h = new Hire(all.size() + 1, bikeId, user);
        all.add(h);
        open.put(h.number(), h);
        return h.number();
    }
    void giveBack(int number) {
        if (open.remove(number) == null) throw new IllegalStateException("not open: " + number);
    }
    java.util.List<String> free() {
        java.util.Set<String> taken = new java.util.HashSet<>();
        for (Hire h : open.values()) taken.add(h.bikeId());
        return bikes.stream().filter(b -> !taken.contains(b)).toList();
    }
    java.util.List<String> history(String bikeId) {
        return all.stream().filter(h -> h.bikeId().equals(bikeId)).map(Hire::user).toList();
    }
}`],
  ['c', 'Exchangeable allocation', 'Given are `record Slot(int id, int size) {}` and `interface Choice`. Write `class Garage` with constructor `Garage(java.util.List<Slot> slots, Choice choice)`, `int park(int size)` (id of the slot chosen by the strategy among the **free, sufficiently large** slots, −1 if none) and `void leave(int id)`. Also write the strategies `SmallestFit` (smallest size, then smallest id) and `LowestId`.', `record Slot(int id, int size) {}
interface Choice { Slot pick(java.util.List<Slot> candidates); }
class SmallestFit implements Choice {
    public Slot pick(java.util.List<Slot> c) { return c.get(0); }
}
class LowestId implements Choice {
    public Slot pick(java.util.List<Slot> c) { return c.get(0); }
}
class Garage {
    private final java.util.List<Slot> free;
    Garage(java.util.List<Slot> slots, Choice choice) { free = new java.util.ArrayList<>(slots); }
    int park(int size) { return free.isEmpty() ? -1 : free.remove(0).id(); }
    void leave(int id) { }
}`, `List<Slot> slots = List.of(new Slot(3, 5), new Slot(1, 9), new Slot(2, 5));
Garage a = new Garage(slots, new SmallestFit());
checkEq(2, a.park(4), "smallest size, then id");
checkEq(3, a.park(4), "next of the same size");
checkEq(1, a.park(4), "larger slot as reserve");
checkEq(-1, a.park(4), "full");
a.leave(3);
checkEq(-1, a.park(6), "too small");
checkEq(3, a.park(5), "exact size");
Garage b = new Garage(slots, new LowestId());
checkEq(1, b.park(1), "lowest id");
checkEq(2, b.park(1), "then 2");
Garage c = new Garage(slots, l -> l.get(l.size() - 1));
check(c.park(1) > 0, "the strategy is used, a lambda works too");`, `record Slot(int id, int size) {}
interface Choice { Slot pick(java.util.List<Slot> candidates); }
class SmallestFit implements Choice {
    public Slot pick(java.util.List<Slot> c) {
        return java.util.Collections.min(c, java.util.Comparator.comparingInt(Slot::size).thenComparingInt(Slot::id));
    }
}
class LowestId implements Choice {
    public Slot pick(java.util.List<Slot> c) {
        return java.util.Collections.min(c, java.util.Comparator.comparingInt(Slot::id));
    }
}
class Garage {
    private final java.util.Map<Integer, Slot> free = new java.util.LinkedHashMap<>();
    private final java.util.Map<Integer, Slot> taken = new java.util.HashMap<>();
    private final Choice choice;
    Garage(java.util.List<Slot> slots, Choice choice) {
        for (Slot s : slots) free.put(s.id(), s);
        this.choice = choice;
    }
    int park(int size) {
        java.util.List<Slot> fitting = free.values().stream().filter(s -> s.size() >= size).toList();
        if (fitting.isEmpty()) return -1;
        Slot s = choice.pick(fitting);
        free.remove(s.id());
        taken.put(s.id(), s);
        return s.id();
    }
    void leave(int id) {
        Slot s = taken.remove(id);
        if (s != null) free.put(id, s);
    }
}`],
  ['c', 'Rules instead of if-chains', 'Refactor `Checkout`: `long total(long cents, String... codes)` applies discount rules in the given order. Provide `Checkout register(String code, java.util.function.LongUnaryOperator rule)` returning `this`. An unknown code throws `IllegalArgumentException` **before** any rule is applied; a second registration of the same code throws `IllegalStateException`; the total never goes below 0.', `class Checkout {
    Checkout register(String code, java.util.function.LongUnaryOperator rule) { return this; }
    long total(long cents, String... codes) {
        for (String c : codes) {
            if (c.equals("HALF")) cents /= 2;
            else if (c.equals("MINUS5")) cents -= 500;
        }
        return cents;
    }
}`, `Checkout c = new Checkout().register("HALF", x -> x / 2).register("MINUS5", x -> x - 500);
checkEq(4500L, c.total(10000, "HALF", "MINUS5"), "in order");
checkEq(4750L, c.total(10000, "MINUS5", "HALF"), "other order");
checkEq(10000L, c.total(10000), "no code");
checkEq(0L, c.total(300, "MINUS5"), "never negative");
try { c.total(100, "XXX"); check(false, "unknown code"); } catch (IllegalArgumentException expected) { check(true, "unknown code"); }
try { c.register("HALF", x -> x); check(false, "registered twice"); } catch (IllegalStateException expected) { check(true, "registered twice"); }
int[] calls = {0};
c.register("COUNT", x -> { calls[0]++; return x; });
try { c.total(100, "COUNT", "XXX"); check(false, "unknown at the end"); } catch (IllegalArgumentException expected) { check(true, "unknown at the end"); }
checkEq(0, calls[0], "no rule applied before validation");
checkEq(9000L, c.register("TEN", x -> x * 9 / 10).total(10000, "TEN"), "new rule without editing");`, `class Checkout {
    private final java.util.Map<String, java.util.function.LongUnaryOperator> rules = new java.util.HashMap<>();

    Checkout register(String code, java.util.function.LongUnaryOperator rule) {
        if (rules.putIfAbsent(code, rule) != null) throw new IllegalStateException("already registered: " + code);
        return this;
    }
    long total(long cents, String... codes) {
        for (String c : codes)
            if (!rules.containsKey(c)) throw new IllegalArgumentException("unknown code " + c);
        for (String c : codes) cents = Math.max(0, rules.get(c).applyAsLong(cents));
        return cents;
    }
}`],
],
'uml-java': [
  ['m', 'What does `# items: List<Item>` in a class diagram mean in Java?', ['`private List<Item> items`', '`public List<Item> items`', '`static List<Item> items`', '`protected List<Item> items`'], 3, '# is protected, - private, + public, ~ package.'],
  ['m', 'Where is the hollow triangle in the relation `class Car extends Vehicle`?', ['At Car', 'In the middle', 'At Vehicle', 'At both ends'], 2, 'The arrow points to the parent, which the child knows.'],
  ['m', 'How is `implements` drawn?', ['Dashed line, hollow triangle', 'Solid line, hollow triangle', 'Solid line, filled diamond', 'Dashed line, open arrow'], 0, 'Dashed with a triangle is realisation.'],
  ['m', 'A method has a parameter `Clock` which is not stored. What is the relationship?', ['Composition', 'Association', 'Generalisation', 'Dependency'], 3, 'It is used only temporarily.'],
  ['m', 'Which code indicates composition?', ['The constructor receives a finished engine and stores it', 'The car has a static method', 'The engine extends the car', 'The car creates its own engine and never gives it away'], 3, 'The life of the part is controlled by the whole.'],
  ['m', 'How is multiplicity `0..1` best visible in a Java API?', ['A getter with `Optional`', 'A `List` with one element', 'An `int` 0 or 1', 'A checked exception'], 0, 'The type says that the value may be missing.'],
  ['m', 'What does `1..*` demand in addition to a collection?', ['Nothing', 'A sorted list', 'A check that at least one element is present', 'An array'], 2, 'The type List allows an empty list; the rule has to be coded.'],
  ['m', 'Student `*` — `*` Course, with a grade. Where does the grade belong?', ['In Student', 'In Course', 'In both', 'In a class of its own, such as Enrolment'], 3, 'It describes the pair, not one of the two.'],
  ['m', 'What does the vertical axis of a sequence diagram show?', ['Time, from top to bottom', 'The inheritance', 'The importance', 'The number of threads'], 0, 'The participants stand side by side horizontally.'],
  ['m', 'What does a solid arrow with an open head in a sequence diagram mean?', ['Return', 'Creation', 'Inheritance', 'Asynchronous message'], 3, 'The sender does not wait. A filled head is a synchronous call.'],
  ['m', 'Which frame expresses an if without else?', ['alt', 'loop', 'opt', 'par'], 2, 'alt has at least two alternatives.'],
  ['m', 'How do you derive methods from a sequence diagram?', ['Every arrow into a lifeline is a method of that participant', 'Every lifeline is a method', 'Every return is a method', 'Not at all'], 0, 'The outgoing arrows while it is active form the body.'],
  ['m', 'How is a transition in a state diagram labelled?', ['class.method()', 'event [guard] / action', 'action / event [guard]', 'only with a number'], 1, 'For example pay [amount ok] / send receipt.'],
  ['m', 'What does a missing arrow between two states mean?', ['The diagram is wrong', 'The transition is not permitted', 'The transition happens automatically', 'Undefined'], 1, 'That is what the transition check in the code enforces.'],
  ['m', 'Why are four booleans worse than one enum for the life of an order?', ['They need more memory', 'They allow 16 combinations, most of them meaningless', 'Booleans are slow', 'Enums are thread-safe'], 1, 'One field can only be in one state.'],
  ['m', 'What is a fork bar in an activity diagram?', ['A decision', 'The end', 'The beginning of parallel branches', 'A loop'], 2, 'A join bar waits for all of them.'],
  ['m', 'What are swimlanes used for?', ['Showing who carries out which step', 'Showing time', 'Showing inheritance', 'Showing errors'], 0, 'For example customer, shop and warehouse.'],
  ['m', 'What does `Payment <|.. CardPayment` mean in Mermaid or PlantUML?', ['Payment contains CardPayment', 'CardPayment implements Payment', 'Payment extends CardPayment', 'CardPayment calls Payment'], 1, 'Two dots are dashed, the triangle is at Payment.'],
  ['m', 'Which diagrams are most worth keeping in the repository?', ['Generated class diagrams with all getters', 'Those that show what the code does not directly show, such as states and flows across services', 'None', 'Screenshots of a drawing tool'], 1, 'Structure can be generated from code at any time.'],
  ['m', 'What may a circle of arrows between three classes in a class diagram indicate?', ['A good design', 'A syntax error', 'Mutual dependency: none can be tested or replaced alone', 'Inheritance'], 2, 'Often an interface or an event breaks the cycle.'],
  ['o', `enum S {
    NEW, PAID, DONE;
    boolean canGo(S t) { return t.ordinal() == ordinal() + 1; }
}
public class Main {
    public static void main(String[] a) {
        System.out.println(S.NEW.canGo(S.PAID) + " " + S.NEW.canGo(S.DONE) + " " + S.DONE.canGo(S.NEW));
    }
}`, ['true true false', 'true false true', 'true false false', 'false false false'], 2, 'Only the next state in order is permitted.'],
  ['o', `class Engine { static int made = 0; Engine() { made++; } }
class Car { private final Engine e = new Engine(); }
public class Main {
    public static void main(String[] a) {
        new Car();
        new Car();
        System.out.println(Engine.made);
    }
}`, ['2', '1', '0', '4'], 0, 'Composition: every car creates its own engine.'],
  ['o', `import java.util.*;
class Team {
    private final List<String> players;
    Team(List<String> p) { players = p; }
    int size() { return players.size(); }
}
public class Main {
    public static void main(String[] a) {
        List<String> pool = new ArrayList<>(List.of("x", "y"));
        Team t1 = new Team(pool), t2 = new Team(pool);
        pool.remove("x");
        System.out.println(t1.size() + " " + t2.size());
    }
}`, ['2 2', '2 1', '1 2', '1 1'], 3, 'Aggregation with a shared part: both see the change.'],
  ['o', `interface P { default String who() { return "P"; } }
class A implements P {}
class B extends A { public String who() { return "B<" + super.who(); } }
public class Main {
    public static void main(String[] a) {
        System.out.println(new B().who() + " " + new A().who());
    }
}`, ['B<A P', 'B<P P', 'B P', 'Does not compile'], 1, 'A inherits the default method; super.who() finds it.'],
  ['o', `class Animal {}
class Dog extends Animal {}
public class Main {
    public static void main(String[] a) {
        System.out.println(Dog.class.getSuperclass().getSimpleName() + " " + Animal.class.getSuperclass().getSimpleName()
            + " " + Runnable.class.getSuperclass());
    }
}`, ['Animal null null', 'Dog Animal Object', 'Animal Object null', 'Animal Object Object'], 2, 'Interfaces have no superclass, so getSuperclass returns null.'],
  ['o', `import java.util.*;
class Order {
    private final List<String> lines;
    Order(List<String> l) {
        if (l.isEmpty()) throw new IllegalArgumentException("1..*");
        lines = List.copyOf(l);
    }
    int n() { return lines.size(); }
}
public class Main {
    public static void main(String[] a) {
        List<String> l = new ArrayList<>(List.of("tea"));
        Order o = new Order(l);
        l.clear();
        System.out.print(o.n() + " ");
        try { new Order(l); } catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }
    }
}`, ['1 1..*', '0 1..*', '1 ', '0 '], 0, 'The copy protects the part, and the constructor enforces the multiplicity.'],
  ['o', `import java.util.concurrent.*;
public class Main {
    public static void main(String[] a) {
        var charge = CompletableFuture.supplyAsync(() -> 2);
        var reserve = CompletableFuture.supplyAsync(() -> 3);
        System.out.println(charge.thenCombine(reserve, (x, y) -> x * 10 + y).join());
    }
}`, ['32', '5', '23 or 32', '23'], 3, 'Fork and join: the order of completion does not affect the combination.'],
  ['o', `import java.util.*;
enum L { RED, GREEN, YELLOW }
public class Main {
    public static void main(String[] a) {
        Map<L, L> next = new EnumMap<>(Map.of(L.YELLOW, L.RED, L.RED, L.GREEN, L.GREEN, L.YELLOW));
        L s = L.RED;
        for (int i = 0; i < 4; i++) s = next.get(s);
        System.out.println(s + " " + next.keySet());
    }
}`, ['GREEN [RED, GREEN, YELLOW]', 'RED [YELLOW, RED, GREEN]', 'GREEN [YELLOW, RED, GREEN]', 'YELLOW [RED, GREEN, YELLOW]'], 0, 'RED → GREEN → YELLOW → RED → GREEN; an EnumMap iterates in declaration order.'],
  ['o', `class Doc {
    private boolean open = true;
    void close() { if (!open) throw new IllegalStateException("closed"); open = false; }
}
public class Main {
    public static void main(String[] a) {
        Doc d = new Doc();
        d.close();
        try { d.close(); System.out.println("ok"); } catch (IllegalStateException e) { System.out.println(e.getMessage()); }
    }
}`, ['ok', 'closed', 'true', 'Nothing'], 1, 'The transition closed → closed is not permitted here.'],
  ['o', `abstract class Shape { abstract double area(); public String toString() { return getClass().getSimpleName() + " " + area(); } }
class Sq extends Shape { double s; Sq(double s) { this.s = s; } double area() { return s * s; } }
public class Main {
    public static void main(String[] a) {
        Shape s = new Sq(3);
        System.out.println(s);
    }
}`, ['Shape 9.0', 'Sq 0.0', 'Sq 9.0', 'Shape 0.0'], 2, 'The abstract parent calls the operation of the subtype.'],
  ['o', `import java.util.*;
class Customer { final List<Order> orders = new ArrayList<>(); }
class Order { final Customer c; Order(Customer c) { this.c = c; c.orders.add(this); } }
public class Main {
    public static void main(String[] a) {
        Customer x = new Customer();
        new Order(x);
        Order o = new Order(x);
        System.out.println(o.c.orders.size() + " " + (x.orders.get(1).c == x));
    }
}`, ['1 true', '2 false', '1 false', '2 true'], 3, 'A bidirectional association; the constructor keeps both sides consistent.'],
  ['o', `import java.lang.reflect.*;
class T { private int a; protected int b; int c; public static int d; }
public class Main {
    public static void main(String[] x) throws Exception {
        for (String n : new String[]{"a", "b", "c", "d"}) {
            int m = T.class.getDeclaredField(n).getModifiers();
            System.out.print(m == 0 ? "~" : Modifier.isPrivate(m) ? "-" : Modifier.isProtected(m) ? "#" : "+");
        }
        System.out.println();
    }
}`, ['+#~-', '-#~+', '-~#+', '-#+~'], 1, 'Package visibility has no modifier bit.'],
  ['t', 'Explain association, aggregation, composition and dependency with Java examples.', 'An association means that objects of one class know those of another for a longer time; in Java it is a field, for example Order with a field customer. Aggregation is an association between a whole and parts that exist independently: a team has players, who are passed to it from outside and remain if the team is dissolved. The symbol is an empty diamond at the whole.\nComposition is stricter: the part belongs to exactly one whole and lives no longer than it. The order creates its lines itself, does not hand them out changeably, and they are deleted with it, in JPA with cascade and orphanRemoval. The symbol is a filled diamond. A dependency is the weakest: the class uses the other only for a short time, as a parameter, a local variable or a static call, drawn as a dashed arrow. Java has no syntax for the difference between aggregation and composition; it shows in who creates and controls the part.'],
  ['t', 'Which UML diagrams do you use in practice and for what?', 'Four. A class diagram for the structure of a component: types, relationships, multiplicities, a few important methods. I use it in design discussions and interviews with at most about ten boxes. A sequence diagram for one difficult scenario across objects or services, such as payment with failure; it shows order, synchronous and asynchronous calls and who waits for whom.\nA state diagram for objects with a life cycle, such as orders, tickets or connections; it makes forbidden transitions visible and can be translated directly into a table or enum. An activity diagram for business processes with branches, parallel steps and several participants, mostly when clarifying requirements. For an overview of systems and their deployment I use C4-style boxes rather than UML. I write diagrams as text with Mermaid or PlantUML in the repository, so that they are changed together with the code.'],
  ['t', 'How do you translate a class diagram into Java?', 'Each box becomes a class, record, interface or enum. Then I go line by line: a solid line with a triangle is extends, a dashed one implements. An association becomes a field on the side from which one navigates; if there are arrows in both directions, both sides hold a reference, and one method must keep them consistent.\nThe multiplicity determines the type: 1 is a final field checked with requireNonNull, 0..1 a field whose getter returns Optional, * a List, Set or Map depending on order, uniqueness and access. 1..* needs a check in the constructor in addition. For a filled diamond the whole creates the parts itself or copies them. For * to * I look for a class in between that carries the data of the pair. Finally I decide what the diagram does not say: immutability, order, equality, and which values such as prices must be copied at the time.'],
  ['t', 'What is a state diagram and how do you implement it?', 'It shows the states of one object and the permitted transitions between them, with event, optional condition in square brackets and optional action. A filled circle is the start, a circle with a ring the end. What is not drawn is not permitted.\nIn Java I represent the states as an enum and the transitions as a table: each state knows the set of its successors. One method in the entity checks the transition, changes the state and throws an exception otherwise. So the rule lies in one place, and a test can check all pairs. If behaviour also differs by state, I use the State pattern with one class per state. When saving I guard against concurrent changes with an update that has the old state as a condition, or with a version column. For long processes with timers and compensation a workflow engine or a state-machine library may pay.'],
  ['t', 'Describe the elements of a sequence diagram using a payment.', 'At the top are the participants: controller, order service, payment provider, repository, each with a lifeline; time runs downwards. The controller sends pay(id) as a solid arrow with a filled head, a synchronous call, and the activation bar on the service begins. The service calls find on the repository and receives the order through a dashed return arrow. Then it calls charge at the provider.\nAn alt frame has two parts: with [accepted] the service calls markPaid and save, and sends an event to the mail service with an open arrowhead, because it does not wait for it; with [declined] it reports an error to the controller. From this I read directly: each incoming arrow is a method, the outgoing ones during the bar are its body. I also see problems, for example that a remote call lies within a transaction, or that it is unclear what happens if save fails after a successful charge.'],
  ['t', 'Why is one state field better than several booleans? Name consequences for code and database.', 'With n booleans there are 2ⁿ combinations, although only a few are meaningful. Every method must check whether the combination is valid, and sooner or later an order appears that is shipped and cancelled at the same time. With one field of an enum type this is impossible by construction: invalid states cannot be represented.\nIn code, conditions become a readable switch that the compiler checks for completeness, and transitions are checked in one method. In the database one column is sufficient, with a check constraint if desired, and changes can be made with a condition: update … set state = PAID where id = ? and state = NEW, which also solves races. I store the name and not the ordinal, because the order of the constants may change. If a second, truly independent aspect exists, for example payment and shipping run separately, I use two fields with their own state diagrams.'],
  ['t', 'What is multiplicity and which design errors does it reveal?', 'Multiplicity states at the end of an association how many objects of this side belong to one object of the other: 1, 0..1, *, 1..* or a range. It forces questions to be asked: can an order exist without a customer? Can a seat have several bookings? The answers become constraints in the constructor and in the database, such as not null and unique.\nIt reveals typical errors. Two stars on one line usually hide a class: between student and course lies enrolment with date and grade. A 1 on both sides raises the question whether they are not one class, or whether one of them is optional. A star without any limit asks for the size: if a customer has a hundred thousand orders, the list does not belong in the object, but is queried by page from a repository. And 0..1 shows places at which null could occur, so I use Optional in the getter.'],
  ['t', 'How do you keep diagrams up to date, and which do you not draw at all?', 'I write them as text, in Mermaid or PlantUML, next to the code in Git. Then a change to the state machine also contains the change to the diagram, and both are reviewed in the pull request. GitHub and GitLab display Mermaid directly. Some can be generated from code, for example the state table by a test that also fails if diagram and code differ.\nI do not store what the code already shows: complete class diagrams with all fields and getters. They become outdated at once, and the IDE generates them in seconds if I want to understand a foreign code base. Worth keeping are the views the code does not directly offer: life cycles, flows across several services, and the overview of the building blocks. I also keep the number small, because five current diagrams are more valuable than fifty of which nobody knows whether they are still right.'],
  ['t', 'When do you use an activity diagram instead of a sequence diagram?', 'A sequence diagram shows who sends which message to whom in one concrete scenario; the participants, thus the objects or services, are the centre. An activity diagram shows the flow of work itself: steps, decisions, loops, parallel branches, regardless of which class carries them out. Swimlanes can assign the responsible person or system.\nSo at the beginning, while clarifying requirements with the department, I use the activity diagram: an order is checked, if it is in stock, payment and reservation run in parallel, then both are joined and it is confirmed. All branches are visible in one picture. Later, for the design, I choose the most difficult path and draw it as a sequence diagram with the real classes. In Java the decision becomes if or switch, fork and join become for example CompletableFuture.allOf, and I immediately ask what happens if one parallel branch fails.'],
  ['t', 'How does a class diagram help you see coupling problems?', 'Each arrow is a dependency: the class at the start must know the one at the end, and a change there can affect it. So I look at the shape. If many arrows enter one class, it must be stable, which is good for interfaces and bad for a class that changes often. If many go out from one, it is probably a manager with too many tasks.\nCycles are the clearest warning: if A knows B, B knows C and C knows A, none can be compiled, tested or replaced alone. I break them by an interface that belongs to the side using it, dependency inversion, by an event, or by moving the common part to a third class. Arrows from the domain to technical classes, for example from Order to a JDBC class, show a violated direction between layers. Such rules can also be checked automatically with ArchUnit, so that the diagram remains true.'],
  ['c', 'State machine from a table', 'Write `class Machine` with constructor `Machine(String start)`, `Machine allow(String from, String event, String to)` returning `this`, `String fire(String event)` (new state; `IllegalStateException` if not permitted, the state then stays), `String state()` and `java.util.Set<String> events()` (permitted events now, sorted). A second `allow` for the same state and event throws `IllegalArgumentException`.', `class Machine {
    private String state;
    Machine(String start) { state = start; }
    Machine allow(String from, String event, String to) { return this; }
    String fire(String event) { return state; }
    String state() { return state; }
    java.util.Set<String> events() { return java.util.Set.of(); }
}`, `Machine m = new Machine("NEW")
    .allow("NEW", "pay", "PAID").allow("NEW", "cancel", "CANCELLED")
    .allow("PAID", "ship", "SHIPPED").allow("PAID", "cancel", "CANCELLED");
checkEq("NEW", m.state(), "start");
checkEq("[cancel, pay]", m.events().toString(), "sorted events");
try { m.fire("ship"); check(false, "not permitted in NEW"); } catch (IllegalStateException expected) { check(true, "not permitted in NEW"); }
checkEq("NEW", m.state(), "state unchanged after an error");
checkEq("PAID", m.fire("pay"), "transition");
checkEq("SHIPPED", m.fire("ship"), "second transition");
checkEq("[]", m.events().toString(), "end state");
try { m.fire("cancel"); check(false, "too late"); } catch (IllegalStateException expected) { check(true, "too late"); }
try { m.allow("NEW", "pay", "DONE"); check(false, "ambiguous"); } catch (IllegalArgumentException expected) { check(true, "ambiguous"); }
checkEq("X", new Machine("X").allow("X", "again", "X").fire("again"), "self transition");`, `class Machine {
    private final java.util.Map<String, java.util.TreeMap<String, String>> table = new java.util.HashMap<>();
    private String state;

    Machine(String start) { state = start; }

    Machine allow(String from, String event, String to) {
        if (table.computeIfAbsent(from, k -> new java.util.TreeMap<>()).putIfAbsent(event, to) != null)
            throw new IllegalArgumentException("already defined: " + from + ", " + event);
        return this;
    }
    String fire(String event) {
        String next = row().get(event);
        if (next == null) throw new IllegalStateException(event + " not permitted in " + state);
        return state = next;
    }
    String state() { return state; }
    java.util.Set<String> events() { return row().keySet(); }
    private java.util.TreeMap<String, String> row() { return table.getOrDefault(state, new java.util.TreeMap<>()); }
}`],
  ['c', 'From diagram to class', 'Implement: `Order 1 ◆— 1..* Line`, `Order → 0..1 Coupon`. Given `record Line(String product, int count, long unitPrice)` and `record Coupon(int percent)`. `class Order` has the constructor `Order(java.util.List<Line> lines)` (empty → `IllegalArgumentException`; independent of the passed list), `void apply(Coupon c)` (a second one → `IllegalStateException`), `java.util.Optional<Coupon> coupon()`, `java.util.List<Line> lines()` (unmodifiable) and `long total()` (percentage rounded down in favour of the customer: price × (100 − percent) / 100).', `record Line(String product, int count, long unitPrice) {}
record Coupon(int percent) {}
class Order {
    private final java.util.List<Line> lines;
    private Coupon coupon;
    Order(java.util.List<Line> lines) { this.lines = lines; }
    void apply(Coupon c) { coupon = c; }
    java.util.Optional<Coupon> coupon() { return java.util.Optional.empty(); }
    java.util.List<Line> lines() { return lines; }
    long total() { return 0; }
}`, `List<Line> in = new ArrayList<>(List.of(new Line("tea", 2, 150), new Line("cup", 1, 499)));
Order o = new Order(in);
in.clear();
checkEq(2, o.lines().size(), "own copy");
checkEq(799L, o.total(), "sum");
checkEq(Optional.empty(), o.coupon(), "0..1: none");
o.apply(new Coupon(10));
checkEq(719L, o.total(), "10 % rounded down");
checkEq(Optional.of(new Coupon(10)), o.coupon(), "0..1: one");
try { o.apply(new Coupon(20)); check(false, "second coupon"); } catch (IllegalStateException expected) { check(true, "second coupon"); }
try { new Order(List.of()); check(false, "1..* is violated"); } catch (IllegalArgumentException expected) { check(true, "1..* is violated"); }
try { o.lines().add(new Line("x", 1, 1)); check(false, "parts are not given away"); } catch (UnsupportedOperationException expected) { check(true, "parts are not given away"); }`, `record Line(String product, int count, long unitPrice) {}
record Coupon(int percent) {}
class Order {
    private final java.util.List<Line> lines;
    private Coupon coupon;

    Order(java.util.List<Line> lines) {
        if (lines.isEmpty()) throw new IllegalArgumentException("an order needs at least one line");
        this.lines = java.util.List.copyOf(lines);
    }
    void apply(Coupon c) {
        if (coupon != null) throw new IllegalStateException("only one coupon");
        coupon = java.util.Objects.requireNonNull(c);
    }
    java.util.Optional<Coupon> coupon() { return java.util.Optional.ofNullable(coupon); }
    java.util.List<Line> lines() { return lines; }
    long total() {
        long sum = lines.stream().mapToLong(l -> l.count() * l.unitPrice()).sum();
        return coupon == null ? sum : sum * (100 - coupon.percent()) / 100;
    }
}`],
  ['c', 'Bidirectional association', 'Implement `Team 0..1 — * Player` in both directions: `class Team` with `Team(String name)`, `void add(Player p)`, `void remove(Player p)`, `java.util.List<Player> players()` (unmodifiable view or copy); `class Player` with `Player(String name)` and `java.util.Optional<Team> team()`. A player has at most one team: `add` moves them away from the old one. Both sides are always consistent; adding twice has no effect.', `class Team {
    private final java.util.List<Player> players = new java.util.ArrayList<>();
    Team(String name) { }
    void add(Player p) { players.add(p); }
    void remove(Player p) { players.remove(p); }
    java.util.List<Player> players() { return players; }
}
class Player {
    Team team;
    Player(String name) { }
    java.util.Optional<Team> team() { return java.util.Optional.ofNullable(team); }
}`, `Team red = new Team("red"), blue = new Team("blue");
Player a = new Player("Asha"), r = new Player("Ravi");
checkEq(Optional.empty(), a.team(), "no team at first");
red.add(a);
red.add(r);
checkEq(List.of(a, r), red.players(), "both in red");
checkEq(red, a.team().orElse(null), "other direction");
red.add(a);
checkEq(2, red.players().size(), "adding twice has no effect");
blue.add(a);
checkEq(List.of(r), red.players(), "left the old team");
checkEq(blue, a.team().orElse(null), "now blue");
red.remove(a);
checkEq(blue, a.team().orElse(null), "red cannot remove a blue player");
blue.remove(a);
checkEq(Optional.empty(), a.team(), "removed on both sides");
checkEq(0, blue.players().size(), "blue is empty");`, `class Team {
    private final String name;
    private final java.util.List<Player> players = new java.util.ArrayList<>();

    Team(String name) { this.name = name; }

    void add(Player p) {
        if (p.team == this) return;
        if (p.team != null) p.team.remove(p);
        players.add(p);
        p.team = this;
    }
    void remove(Player p) {
        if (p.team != this) return;
        players.remove(p);
        p.team = null;
    }
    java.util.List<Player> players() { return java.util.List.copyOf(players); }
    @Override public String toString() { return name; }
}
class Player {
    private final String name;
    Team team;                               // maintained by Team only

    Player(String name) { this.name = name; }
    java.util.Optional<Team> team() { return java.util.Optional.ofNullable(team); }
    @Override public String toString() { return name; }
}`],
],
'lld-concurrency-java': [
  ['m', 'What should you state before choosing a lock?', ['The number of threads', 'The name of the class', 'The size of the heap', 'The invariant that must always hold'], 3, 'The lock protects an invariant, possibly over several fields.'],
  ['m', 'Why does `get` on a `LinkedHashMap` with accessOrder need an exclusive lock?', ['It relinks the entry in the order list', 'It copies the map', 'It may return null', 'It is not public'], 0, 'Two concurrent gets would damage the linked list.'],
  ['m', 'A hundred threads ask for the same missing key at once and all query the database. What is this called?', ['Deadlock', 'Livelock', 'Priority inversion', 'Cache stampede'], 3, 'A future stored under the lock lets one load and the others wait.'],
  ['m', 'Why is the loader called outside the lock?', ['Because lambdas cannot be locked', 'Because it returns a value', 'For the order of entries', 'So that a slow load does not block all other keys'], 3, 'Under the lock, one slow query would stop the whole cache.'],
  ['m', 'What does a token bucket need per key?', ['Number of tokens and time of the last update', 'A list of all requests', 'A timer thread', 'A queue'], 0, 'The refill is calculated from the time that has passed.'],
  ['m', 'What is the weakness of a fixed-window limiter?', ['Up to twice the limit at the border of two windows', 'High memory use', 'It needs a timer per user', 'It never refuses'], 0, 'The end of one window and the start of the next can both be used fully.'],
  ['m', 'Tokens and time are stored in two AtomicLongs. What is wrong?', ['Atomics are too slow', 'AtomicLong cannot hold nanoseconds', 'Two atomic updates are not one atomic update', 'Nothing'], 2, 'Another thread can see the new time with the old number.'],
  ['m', 'Why `System.nanoTime()` rather than `currentTimeMillis()` in a limiter?', ['It returns the date', 'It is an int', 'It works across servers', 'It is monotonic and does not jump with clock changes'], 3, 'The wall clock can be set back or forward.'],
  ['m', 'What is a poison pill?', ['An exception that ends all threads', 'A special element in the queue that tells a consumer to end', 'A task with an endless loop', 'An interrupt'], 1, 'At the end of the queue it lets everything before it be processed.'],
  ['m', 'A worker loop does `while (true) queue.take().run();` without a catch. What happens on a RuntimeException in a task?', ['The task is repeated', 'The queue is closed', 'The worker thread ends, and the pool shrinks', 'Nothing'], 2, 'The JDK’s pool replaces such threads; your own must catch.'],
  ['m', 'What is the danger of an unbounded task queue?', ['Overload stays hidden until memory runs out', 'Tasks run twice', 'Order is lost', 'Threads end'], 0, 'With a bound you notice early and can refuse.'],
  ['m', 'Which policy makes the caller slow down automatically when the pool is full?', ['DiscardPolicy', 'AbortPolicy', 'DiscardOldestPolicy', 'CallerRunsPolicy'], 3, 'The caller runs the task and cannot submit new ones during that time.'],
  ['m', 'Check “open?” and insert into the queue are two separate steps. What can happen?', ['A deadlock', 'The task lands behind the poison pill and never runs', 'The task runs twice', 'The queue is sorted'], 1, 'shutdown may run between the two.'],
  ['m', 'Why does an asynchronous logger use exactly one writer thread per file?', ['Files can only be opened once', 'So lines do not mix and the file needs no lock', 'To save heap', 'For the levels'], 1, 'Confinement: only one thread touches the resource.'],
  ['m', 'Where should the time stamp of a log event be taken?', ['In the writer thread', 'At close', 'At the caller when the event is created', 'It is irrelevant'], 2, 'The writer may process the event much later.'],
  ['m', 'Why is `log.debug(() -> "x" + slow())` better than `log.debug("x" + slow())`?', ['The text is only built if the level is active', 'It is shorter', 'It is asynchronous', 'It avoids null'], 0, 'With the second form the argument is always evaluated.'],
  ['m', 'Which collection fits a subscriber list that is read very often and changed rarely?', ['ArrayList', 'LinkedList', 'CopyOnWriteArrayList', 'ArrayBlockingQueue'], 2, 'Iteration works on a snapshot, without a lock.'],
  ['m', 'What should you never do while holding your lock?', ['Read a field', 'Call foreign code such as listeners or loaders', 'Increment a counter', 'Return a value'], 1, 'It may block, throw, or take other locks.'],
  ['m', 'How do you test a rate limiter without `Thread.sleep`?', ['Not at all', 'With a very high limit', 'With a clock passed in as a function', 'With more threads'], 2, 'The test then moves the time itself.'],
  ['m', 'What does a `CountDownLatch` do at the start of a concurrency test?', ['It counts errors', 'It releases all threads at the same time', 'It limits memory', 'It sorts the threads'], 1, 'Otherwise the first thread may be finished before the last begins.'],
  ['o', `Map<String, Integer> lru = new LinkedHashMap<>(16, 0.75f, true) {
    protected boolean removeEldestEntry(Map.Entry<String, Integer> e) { return size() > 2; }
};
lru.put("a", 1);
lru.put("b", 2);
lru.get("a");
lru.put("c", 3);
System.out.println(lru.keySet());`, ['[a, c]', '[b, c]', '[a, b, c]', '[c, a]'], 0, 'After get("a") the entry b is the oldest and is removed.'],
  ['o', `import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
public class Main {
    public static void main(String[] a) throws Exception {
        AtomicInteger n = new AtomicInteger();
        try (var ex = Executors.newFixedThreadPool(4)) {
            for (int i = 0; i < 1000; i++) ex.execute(n::incrementAndGet);
        }
        System.out.println(n);
    }
}`, ['A number below 1000', '0', '4', '1000'], 3, 'close() waits for all tasks, and the increment is atomic.'],
  ['o', `var q = new java.util.concurrent.ArrayBlockingQueue<Integer>(2);
System.out.print(q.offer(1) + " " + q.offer(2) + " " + q.offer(3) + " ");
System.out.println(q.poll() + " " + q);`, ['true true true 1 [2, 3]', 'true true false 1 [2]', 'true true false 2 [1]', 'An IllegalStateException'], 1, 'offer returns false when full; add would throw, put would wait.'],
  ['o', `import java.util.concurrent.*;
public class Main {
    public static void main(String[] a) throws Exception {
        var f = new FutureTask<Integer>(() -> { throw new IllegalStateException("x"); });
        f.run();
        System.out.print("ran ");
        try { f.get(); } catch (ExecutionException e) { System.out.println(e.getCause().getMessage()); }
    }
}`, ['An IllegalStateException at run()', 'ran null', 'ran x', 'x'], 2, 'FutureTask catches the exception and hands it over at get().'],
  ['o', `double tokens = 0;
long last = 0;
int cap = 5, ok = 0;
for (long t : new long[]{1, 2, 10, 10}) {
    tokens = Math.min(cap, tokens + (t - last) * 0.5);
    last = t;
    if (tokens >= 1) { tokens--; ok++; }
}
System.out.println(ok + " " + tokens);`, ['4 1.0', '3 2.0', '3 3.0', '2 2.5'], 1, 't=1: 0.5 no; t=2: 1.0 yes → 0; t=10: 4 yes → 3; t=10: yes → 2.'],
  ['o', `var m = new java.util.concurrent.ConcurrentHashMap<String, Integer>();
for (String s : "a b a c a".split(" ")) m.merge(s, 1, Integer::sum);
m.computeIfPresent("b", (k, v) -> null);
m.compute("d", (k, v) -> v == null ? 10 : v + 1);
System.out.println(m.get("a") + " " + m.containsKey("b") + " " + m.get("d"));`, ['3 false 10', '3 true 10', '1 false 1', '3 false 11'], 0, 'If the function returns null, the entry is removed.'],
  ['o', `import java.util.*;
import java.util.concurrent.*;
public class Main {
    public static void main(String[] a) {
        List<Integer> l = new CopyOnWriteArrayList<>(List.of(1, 2));
        int seen = 0;
        for (int x : l) { l.add(x + 10); seen++; }
        System.out.println(seen + " " + l);
    }
}`, ['A ConcurrentModificationException', '4 [1, 2, 11, 12]', 'It never ends', '2 [1, 2, 11, 12]'], 3, 'The iterator works on the snapshot from the beginning.'],
  ['o', `import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
public class Main {
    public static void main(String[] a) throws Exception {
        BlockingQueue<Integer> q = new LinkedBlockingQueue<>();
        AtomicInteger sum = new AtomicInteger();
        Thread w = Thread.ofPlatform().start(() -> {
            try { for (int x; (x = q.take()) != -1; ) sum.addAndGet(x); } catch (InterruptedException e) { }
        });
        for (int x : new int[]{1, 2, 3, -1, 4}) q.put(x);
        w.join();
        System.out.println(sum + " " + q);
    }
}`, ['10 []', '6 [4]', '6 [-1, 4]', '9 []'], 1, 'The pill −1 ends the consumer; the item behind it is never processed.'],
  ['o', `import java.util.concurrent.*;
public class Main {
    public static void main(String[] a) {
        var ex = new ThreadPoolExecutor(1, 1, 0, TimeUnit.SECONDS, new ArrayBlockingQueue<>(1),
                                        new ThreadPoolExecutor.CallerRunsPolicy());
        var gate = new CountDownLatch(1);
        ex.execute(() -> { try { gate.await(); } catch (InterruptedException e) { } });
        ex.execute(() -> {});
        ex.execute(() -> System.out.println(Thread.currentThread().getName()));
        gate.countDown();
        ex.close();
    }
}`, ['pool-1-thread-1', 'pool-1-thread-2', 'main', 'A RejectedExecutionException'], 2, 'One runs, one waits; the third is refused and executed by the caller.'],
  ['o', `import java.util.concurrent.*;
public class Main {
    public static void main(String[] a) {
        var f = new CompletableFuture<String>();
        System.out.print(f.complete("one") + " " + f.complete("two") + " ");
        System.out.println(f.join());
    }
}`, ['true true two', 'true false two', 'false true one', 'true false one'], 3, 'Only the first completion counts, which makes it suitable as a promise.'],
  ['o', `import java.util.function.*;
public class Main {
    static int built = 0;
    static String text() { built++; return "t"; }
    static void debug(boolean on, String s) { }
    static void debug(boolean on, Supplier<String> s) { if (on) s.get(); }
    public static void main(String[] a) {
        debug(false, text());
        debug(false, () -> text());
        debug(true, () -> text());
        System.out.println(built);
    }
}`, ['2', '1', '3', '0'], 0, 'The String argument is always built; the supplier only when active.'],
  ['o', `import java.util.concurrent.*;
public class Main {
    public static void main(String[] a) throws Exception {
        Semaphore s = new Semaphore(2);
        System.out.print(s.tryAcquire() + " " + s.tryAcquire() + " " + s.tryAcquire() + " ");
        s.release();
        s.release();
        s.release();
        System.out.println(s.availablePermits());
    }
}`, ['true true false 2', 'true true true 3', 'true true false 3', 'true false false 1'], 2, 'release adds a permit without checking whether one was acquired before.'],
  ['t', 'Design a thread-safe LRU cache with loading. Which decisions do you make?', 'The invariant: at most capacity entries, and the order corresponds to the last use. I take a LinkedHashMap with access order and override removeEldestEntry. Since get also changes the order, I need an exclusive lock for reading too; a read lock would be wrong. One ReentrantLock is sufficient, as the critical section only takes nanoseconds.\nWhen a key is missing, I do not load under the lock, because a slow query would block all keys. And I prevent several threads from loading the same key: under the lock I put a CompletableFuture into the map; whoever created it loads outside and completes it, and the others wait on it. If loading fails, I remove the future and pass on the error. For very high load I would divide the cache into segments, at the cost of an exact global order. In production I would use Caffeine, which has a better eviction policy, expiry and statistics.'],
  ['t', 'Design a rate limiter library. Which algorithms, and how is it thread-safe?', 'I define an interface with tryAcquire(key) and put the algorithm behind it as a strategy. Fixed window is the simplest but permits twice the amount at the border; the sliding log is exact but stores every request; the token bucket needs only two numbers per key and permits controlled bursts, so it is my default.\nThe bucket is an immutable record with tokens and time. At each request I calculate the refill from the elapsed time, limited by the capacity, and take one token if available. This step must be atomic for each key, so I use compute on a ConcurrentHashMap; different keys hardly disturb each other. I take time from nanoTime and pass it in as a function, so tests are deterministic. Buckets not used for a long time are removed, since a full bucket is equal to a new one. For several servers the state goes to Redis with an atomic Lua script, and I have to decide what applies if Redis is down.'],
  ['t', 'How would you build a thread pool yourself?', 'A bounded BlockingQueue and n worker threads that take a task in a loop and run it. The queue takes care of waiting and handing over. execute inserts; submit wraps a Callable in a FutureTask, inserts this and returns it as a Future. Around run there is a try/catch for Throwable, otherwise a failing task would end the worker.\nIf the queue is full, I need a policy: throw, let the caller run it, or wait. For an orderly end I set closed and put one poison pill per worker at the end of the queue; everything before is still processed, then awaitTermination joins the threads. Checking closed and inserting must be under the same lock, otherwise a task can land behind the pills. shutdownNow interrupts the workers and returns what is left. Compared with ThreadPoolExecutor, mine lacks core and maximum size, keep-alive, hooks and statistics, so in production I use the JDK’s, or virtual threads for blocking tasks.'],
  ['t', 'Design an asynchronous logging framework.', 'Entities: a LogEvent as an immutable record with time, level, logger name, thread and message; Logger with a minimum level; Appender as an interface for console, file, network; Formatter as a strategy. The logger first checks the level, so that inactive messages cost nearly nothing, and it accepts a Supplier for expensive texts.\nThe event is created at the caller, since time and thread name are only right there, and is placed in a bounded queue. One thread per appender takes the events and writes them, in batches if possible. Thus the file needs no lock, and the order per caller is preserved. If the queue is full, I decide by level: errors wait, debug messages are discarded and counted. An exception in one appender must not affect the others or the application. On close I accept nothing new, empty the queue, flush and close the file; a shutdown hook calls it. A hard crash can still lose the last events, so critical audit data should be written synchronously.'],
  ['t', 'Design an in-memory pub-sub system. How do you deal with slow subscribers?', 'There is a broker with topics by name, in a ConcurrentHashMap with computeIfAbsent. Each topic has a list of subscriptions, a CopyOnWriteArrayList, because it is iterated often and changed seldom. Each subscription has its own bounded queue and its own consumer, for example a virtual thread. publish only inserts into the queues and does not call any foreign code, so neither a slow nor a failing subscriber can affect the others.\nIf a queue is full, a policy per subscription applies: block the publisher, discard the oldest or newest, or end the subscription. If all subscribers must see the same order, the insertion into all queues is done under a lock per topic. Unsubscribing ends the consumer, optionally after emptying the queue. The guarantee is at most once; for at least once I would keep a log per topic with an offset per subscriber and confirmation, like Kafka, and subscribers would then have to be idempotent.'],
  ['t', 'How do you choose between one lock, striping, atomic variables and confinement?', 'I begin with the invariant. If it spans several fields or structures, one lock around all of them is the simplest correct solution, and mostly fast enough because the critical sections are short. If a measurement shows contention, and the data are independent by key, I divide: ConcurrentHashMap with compute, or an array of locks by hash. The price is that statements about the whole, such as the exact size, are no longer simple.\nIf the whole state is a single value, atomic variables or a compare-and-set loop on an immutable object fit. Two atomics do not replace a lock when they have to match. Confinement is ideal for resources such as files or for strict order: one thread owns the data, the others send messages through a queue; this costs a hand-over and a clean end. In every variant I keep foreign code and I/O outside locks and fix the order when several locks are needed.'],
  ['t', 'Why must foreign code not be called under a lock? Give an example and a remedy.', 'Foreign code is everything I do not control: listeners, loaders, tasks, overridden methods. Under my lock it can take a long time, and all others wait. It can throw, leaving my state half changed. And it can itself take a lock: thread 1 holds my lock and wants the listener’s lock, while thread 2 holds the listener’s lock and calls my method. That is a deadlock which neither class shows on its own. It can also call back into my object, since the lock is reentrant, and change the list over which I am iterating.\nThe remedy: do under the lock only what concerns the state, take a copy or decide what is to be done, release the lock and only then call. For listeners a CopyOnWriteArrayList suffices, for loading a future in the map, for messages a queue. The consequence is that a listener may still be called shortly after it was removed; this should be documented.'],
  ['t', 'How do you test thread-safe classes?', 'First ordinary tests with one thread, as most errors are logic errors. Then stress tests against invariants: several threads start simultaneously through a CountDownLatch, work on few keys so that they meet, and afterwards I check sums and limits: exactly 100 permits, loader called once, no task lost or executed twice, size never above capacity. Errors in threads must be collected, because an exception in a thread does not make the test fail by itself.\nI avoid sleep. Time is injected, and certain interleavings are produced with latches: thread 1 stops in the loader, then thread 2 asks for another key and must not wait. Every test has a time limit, since deadlocks show as hanging. A successful run proves nothing, so I repeat it often and review the code on the basis of the invariant. For lock-free code there is jcstress, which runs small tests billions of times and lists the results observed.'],
  ['t', 'What does an orderly shutdown of a component with a queue look like? Which races are there?', 'There are three phases. First: accept nothing more; new calls get an exception. Second: process what is already there; a poison pill at the end of the queue wakes waiting consumers and marks the end. Third: wait for the threads with a time limit, and afterwards interrupt and report what remained. The method should be callable several times, and implement AutoCloseable, so that try-with-resources works.\nThe most important race is between accepting and closing: a producer checks that the component is open, then close inserts the pill, and then the producer inserts its element, which nobody will process. So checking and inserting belong in one critical section. The second danger: close is called by a worker itself and then waits for itself. The third: the queue is full and the consumer has died, so inserting the pill blocks forever; an insertion with a time limit helps. When catching InterruptedException, I end the loop and set the flag again.'],
  ['t', 'What changes if your thread-safe component runs on several servers?', 'All JVM means then only work within one process: synchronized, ConcurrentHashMap, atomics. Each instance has its own state. For a cache this may be acceptable if values may be somewhat stale; I give them an expiry time or distribute invalidations by a message. A rate limiter with a limit of 100 would permit 300 on three servers; so either each one receives a third, which is inaccurate if load is distributed unevenly, or the counter is in Redis and is changed there by an atomic script.\nFor unique actions such as booking a seat, the database decides: unique constraint, conditional update or row lock. Work distribution goes through a broker rather than an in-memory queue, so that tasks survive a restart; delivery is then at least once, and handlers must be idempotent. The interface of my component can remain the same, and this is the value of a good design: only the implementation behind it is exchanged. But each call can now fail or be slow, so I need time limits and a decision for failure.'],
  ['c', 'Token bucket with injected time', 'Write `class Limiter` with constructor `Limiter(int capacity, long nanosPerToken, java.util.function.LongSupplier nanos)` and `boolean tryAcquire(String key)`. Each key has its own bucket, full at the start; one token flows in every `nanosPerToken`, at most up to `capacity`. **Partial progress must not be lost** (three times a third gives one token). Use integer arithmetic; the update per key must be atomic.', `class Limiter {
    private final int capacity;
    private final java.util.Map<String, Integer> used = new java.util.concurrent.ConcurrentHashMap<>();
    Limiter(int capacity, long nanosPerToken, java.util.function.LongSupplier nanos) { this.capacity = capacity; }
    boolean tryAcquire(String key) {
        return used.merge(key, 1, Integer::sum) <= capacity;       // never refills
    }
}`, `long[] t = {5_000};
Limiter l = new Limiter(2, 300, () -> t[0]);
check(l.tryAcquire("a") && l.tryAcquire("a"), "full at the start");
check(!l.tryAcquire("a"), "empty");
check(l.tryAcquire("b"), "own bucket per key");
t[0] += 100; check(!l.tryAcquire("a"), "a third");
t[0] += 100; check(!l.tryAcquire("a"), "two thirds");
t[0] += 100; check(l.tryAcquire("a"), "three thirds are one token");
check(!l.tryAcquire("a"), "only one");
t[0] += 1_000_000;
int n = 0;
while (n < 10 && l.tryAcquire("a")) n++;
checkEq(2, n, "never more than the capacity");
t[0] += 450; check(l.tryAcquire("a"), "one and a half");
t[0] += 150; check(l.tryAcquire("a"), "the half was kept");
check(!l.tryAcquire("a"), "empty again");`, `class Limiter {
    /** credit in nanoseconds: one token costs nanosPerToken */
    private record Bucket(long credit, long at) {}
    private final java.util.concurrent.ConcurrentHashMap<String, Bucket> buckets = new java.util.concurrent.ConcurrentHashMap<>();
    private final long max, cost;
    private final java.util.function.LongSupplier nanos;

    Limiter(int capacity, long nanosPerToken, java.util.function.LongSupplier nanos) {
        this.max = capacity * nanosPerToken;
        this.cost = nanosPerToken;
        this.nanos = nanos;
    }
    boolean tryAcquire(String key) {
        boolean[] ok = {false};
        buckets.compute(key, (k, b) -> {
            long now = nanos.getAsLong();
            long credit = b == null ? max : Math.min(max, b.credit() + (now - b.at()));
            ok[0] = credit >= cost;
            return new Bucket(ok[0] ? credit - cost : credit, now);
        });
        return ok[0];
    }
}`],
  ['c', 'Load once', 'Write `class Once<K, V>` with constructor `Once(java.util.function.Function<K, V> loader)` and `V get(K key)`: each key is loaded **at most once**, even if many threads ask at the same time; loading one key must not block another. If the loader throws a RuntimeException, `get` throws this same exception, and the next `get` tries again.', `class Once<K, V> {
    private final java.util.Map<K, V> map = new java.util.HashMap<>();
    private final java.util.function.Function<K, V> loader;
    Once(java.util.function.Function<K, V> loader) { this.loader = loader; }
    V get(K key) {
        V v = map.get(key);
        if (v == null) { v = loader.apply(key); map.put(key, v); }
        return v;
    }
}`, `var loads = new java.util.concurrent.atomic.AtomicInteger();
var inA = new java.util.concurrent.CountDownLatch(1);
var goA = new java.util.concurrent.CountDownLatch(1);
var once = new Once<String, Integer>(k -> {
    int n = loads.incrementAndGet();
    if (k.equals("A")) {
        inA.countDown();
        try { goA.await(); } catch (InterruptedException e) { throw new IllegalStateException(e); }
    }
    if (k.equals("bad") && n < 4) throw new IllegalArgumentException("load " + n);
    return k.length();
});
var results = new java.util.concurrent.ConcurrentLinkedQueue<Integer>();
var ts = new ArrayList<Thread>();
for (int i = 0; i < 8; i++) ts.add(Thread.ofPlatform().daemon().start(() -> results.add(once.get("A"))));
check(inA.await(5, java.util.concurrent.TimeUnit.SECONDS), "loader started");
Thread other = Thread.ofPlatform().daemon().start(() -> once.get("other"));
other.join(5000);
check(!other.isAlive(), "another key is not blocked");
Thread.sleep(100);
goA.countDown();
for (Thread t : ts) t.join(5000);
checkEq(8, results.size(), "all threads got a value");
checkEq(2, loads.get(), "A and other loaded once each");
String msg = "";
try { once.get("bad"); } catch (IllegalArgumentException e) { msg = e.getMessage(); }
checkEq("load 3", msg, "the original exception");
checkEq(3, once.get("bad"), "tried again after an error");
once.get("bad");
checkEq(4, loads.get(), "then stored");`, `class Once<K, V> {
    private final java.util.concurrent.ConcurrentHashMap<K, java.util.concurrent.CompletableFuture<V>> map =
            new java.util.concurrent.ConcurrentHashMap<>();
    private final java.util.function.Function<K, V> loader;
    Once(java.util.function.Function<K, V> loader) { this.loader = loader; }

    V get(K key) {
        var mine = new java.util.concurrent.CompletableFuture<V>();
        var f = map.putIfAbsent(key, mine);
        if (f == null) {
            f = mine;
            try {
                mine.complete(loader.apply(key));
            } catch (Throwable e) {
                map.remove(key, mine);
                mine.completeExceptionally(e);
            }
        }
        try {
            return f.join();
        } catch (java.util.concurrent.CompletionException e) {
            if (e.getCause() instanceof RuntimeException r) throw r;
            throw e;
        }
    }
}`, { local: 'it needs real threads' }],
  ['c', 'Worker with an orderly end', 'Write `class Worker implements AutoCloseable` with constructor `Worker(java.util.function.Consumer<String> handler)` and **one** thread that processes the items in order. `void send(String item)` (after `close` → `IllegalStateException`), `int failed()` (number of items for which the handler threw a RuntimeException; the worker continues), `void close()`: processes everything already sent, ends the thread and returns only then. Calling `close` twice is permitted.', `class Worker implements AutoCloseable {
    private final java.util.concurrent.BlockingQueue<String> queue = new java.util.concurrent.LinkedBlockingQueue<>();
    private final Thread thread;
    Worker(java.util.function.Consumer<String> handler) {
        thread = Thread.ofPlatform().daemon().start(() -> {
            try { while (true) handler.accept(queue.take()); } catch (InterruptedException e) { }
        });
    }
    void send(String item) { queue.add(item); }
    int failed() { return 0; }
    public void close() { thread.interrupt(); }
}`, `var seen = java.util.Collections.synchronizedList(new ArrayList<String>());
var names = java.util.concurrent.ConcurrentHashMap.<String>newKeySet();
Worker w = new Worker(s -> {
    names.add(Thread.currentThread().toString());
    if (s.startsWith("bad")) throw new IllegalArgumentException(s);
    seen.add(s);
});
var want = new ArrayList<String>();
for (int i = 0; i < 500; i++) { w.send("m" + i); want.add("m" + i); if (i % 100 == 0) w.send("bad" + i); }
var closer = Thread.ofPlatform().daemon().start(w::close);
closer.join(5000);
check(!closer.isAlive(), "close returns");
checkEq(want, new ArrayList<>(seen), "everything processed, in order");
checkEq(5, w.failed(), "errors counted");
checkEq(1, names.size(), "one thread");
boolean refused = false;
try { w.send("late"); } catch (IllegalStateException e) { refused = true; }
check(refused, "send after close is refused");
var again = Thread.ofPlatform().daemon().start(w::close);
again.join(5000);
check(!again.isAlive(), "closing twice is permitted");`, `class Worker implements AutoCloseable {
    private static final Object END = new Object();
    private final java.util.concurrent.BlockingQueue<Object> queue = new java.util.concurrent.LinkedBlockingQueue<>();
    private final java.util.concurrent.atomic.AtomicInteger failed = new java.util.concurrent.atomic.AtomicInteger();
    private final Thread thread;
    private boolean open = true;                         // guarded by this

    Worker(java.util.function.Consumer<String> handler) {
        thread = Thread.ofPlatform().daemon().start(() -> {
            try {
                for (Object o; (o = queue.take()) != END; ) {
                    try { handler.accept((String) o); } catch (RuntimeException e) { failed.incrementAndGet(); }
                }
            } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        });
    }
    synchronized void send(String item) {
        if (!open) throw new IllegalStateException("closed");
        queue.add(item);
    }
    int failed() { return failed.get(); }

    @Override public void close() {
        synchronized (this) {
            if (open) { open = false; queue.add(END); }
        }
        try { thread.join(); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }
}`, { local: 'it needs real threads' }],
],
};
