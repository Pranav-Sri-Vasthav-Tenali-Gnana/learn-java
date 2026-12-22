import { lesson } from '../mk.js';
export default {
'lld-approach': lesson({
  min: 27, hub: ['sys', 'lld-interview-framework'],
  learn: ['Run a 45-minute design round in six phases', 'Turn a vague request into requirements and a scope', 'Find entities, relationships and the methods that belong to them', 'Choose between enum, interface, strategy, factory and plain class', 'Handle two users at once without overcomplicating', 'Defend a design: coupling, cohesion, extension'],
  met: ['Phase', 'Minutes', 'Result'],
  boxes: [['req', 'Requirements', 'list', 'scope, 5–8 sentences'], ['ent', 'Entities', 'layers', 'nouns, ids, state'], ['rel', 'Relationships', 'link', 'has, uses, is'], ['api', 'Interfaces', 'plug', 'services, strategies'], ['code', 'Code', 'code', 'core flow runs'], ['ext', 'Extend', 'spark', '“what if …”']],
  extra: { mem: { k: 'chips', x: 500, y: 400, w: 880, l: 'PARCEL LOCKERS', c: ['request'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“Design a parcel locker station”',
      p: ['One sentence, 45 minutes, a blank editor. That is the low-level design round (LLD), also called *machine coding* if the program must run at the end. No one asks for servers or load balancers here; that is high-level design. What counts is **classes**: who knows what, who does what, and what happens if the requirements change next week.',
        'Most candidates fail not on knowledge but on order. They write `class Locker` in the first minute and notice in the thirtieth that a parcel can be collected late. This lesson gives you a fixed route with six phases. We walk it with the parcel lockers from start to a running program, and M62 then applies it to more than twenty classic tasks.'],
      c: ['key', 'A fixed route beats inspiration: requirements, entities, relationships, interfaces, code, extensions.'], on: ['req'], note: '“Couriers put parcels into lockers, customers collect them with a code.”', m: ['0', '45', '?'] },
    { tag: 'CONCEPT', n: 'The route', h: 'Six phases and their time budget',
      p: ['**Requirements** (5 min): ask, limit, write down. **Entities** (5 min): the nouns with id and state. **Relationships** (5 min): who has whom, how many; a sketch as a class diagram. **Interfaces** (5 min): service methods with their signatures, and the points that will vary. **Code** (20 min): the main flow first, completely, then the edge cases. **Extensions** (5 min): answer “what if” questions.',
        'The times are a guide, not a law. If the task is explicitly machine coding with 90 minutes, coding gets an hour and tests. Say aloud where you are: “I have the requirements; now I am listing the entities.” The interviewer can then steer you, and that is a help and not a disturbance. The route also works at your desk, only the phases last longer.'],
      table: [['Phase', 'Question', 'Result'], ['Requirements', 'What must it do, what not?', '5–8 sentences'], ['Entities', 'Which things have identity or state?', 'class names, ids, fields'], ['Relationships', 'Who holds whom?', 'class diagram'], ['Interfaces', 'What does the caller call? What varies?', 'signatures, strategies'], ['Code', 'Does the main flow run?', 'program + tests'], ['Extend', 'What changes if …?', 'one new class, not ten edits']],
      c: ['tip', 'Announce every phase. A silent candidate cannot be helped.'], on: ['req', 'ent', 'rel', 'api', 'code', 'ext'], f: [['req', 'ent', 'data', ''], ['ent', 'rel', 'data', '']], note: '5 + 5 + 5 + 5 + 20 + 5 = 45 minutes', m: ['1–6', '45', 'plan'] },
    { tag: 'CASE', n: 'Requirements', h: 'Requirements: ask, then write down',
      p: ['Ask along four lines. **Actors**: courier and customer, also an operator? **Main flows**: deposit, collect; what happens when time runs out? **Rules**: sizes of lockers and parcels, may a small parcel go into a large locker? **Limits**: one station or many, in memory or with a database, several couriers at the same time?',
        'Then you write down sentences that can be tested, and say what is **out of scope**: no payment, no login, no user interface, memory only. Now play the flow once from beginning to end: the courier scans the parcel, the station picks a locker, a code is created, the customer types it in, the door opens, the locker is free again. If a step has no sentence, a requirement is missing.'],
      c: ['key', 'Play the main flow end to end before the first class. Gaps show up immediately.'], on: ['req'], o: { mem: { c: ['3 sizes', 'smallest fitting locker', '6-digit code, once', 'expires after 3 days', 'station full → refuse', 'out: payment, login, UI'], hl: [5] } }, note: 'R4  A code is valid for 3 days. Afterwards the courier takes the parcel back.', m: ['1', '5', '6 sentences'] },
    { tag: 'CASE', n: 'Entities', h: 'Entities: nouns with identity, values without',
      p: ['Underline the nouns: station, locker, parcel, code, courier, customer, size. Then sort. An **entity** has identity and changes: locker 7 stays locker 7, whether empty or full. It gets an **id**, and equality means the same id. A **value** is only its content: a size, a code, an amount of money. It becomes an enum or a record. Everything else disappears: “customer” is only an attribute here, since we store nothing about them.',
        'One noun is often missing in the text: the **event that connects two entities**. Which parcel lies in which locker since when and with which code? That is a `Deposit`, as elsewhere a ticket, booking, loan or order. This class carries the time, the state and the history. Whoever hides these fields in Locker has to clear them when it is emptied, and loses the history.'],
      c: ['tip', 'Look for the hidden noun between two entities: ticket, booking, loan, deposit.'], on: ['ent'], o: { mem: { c: ['Station', 'Locker (id)', 'Parcel (id)', 'Deposit (code, since)', 'Size: enum'], hl: [3] } }, note: 'record Parcel(String id, Size size) {}      record Deposit(String code, Parcel parcel, Locker locker, Instant until) {}', m: ['2', '5', '5 classes'] },
    { tag: 'THEORY', n: 'Behaviour', h: 'Who does it? The one who has the data',
      p: ['A design with data classes on one side and an all-knowing `Manager` on the other is the most frequent weakness: an *anaemic* model. Rule: the method belongs to the class whose fields it needs. Whether a parcel fits is known by the size: `size.fits(other)`. Whether a deposit has expired is known by the deposit: `deposit.isExpired(now)`. The service only coordinates.',
        'The counterpart is the **Law of Demeter**: talk only to your direct neighbours. `station.getLocker(7).getDeposit().getParcel().getId()` ties the caller to three classes; if one changes, the line breaks. Tell instead of ask: `station.collect(code)`. Together this gives **high cohesion** (a class does one thing and has everything for it) and **low coupling** (it knows little of others).'],
      c: ['warn', 'a.getB().getC().doIt() is a hint: the method is in the wrong place.'], on: ['ent', 'rel'], bad: [], note: 'bad:  if (locker.getSize().ordinal() >= parcel.getSize().ordinal() && !locker.isTaken())\\ngood: if (locker.canTake(parcel))', m: ['2', '—', 'methods'] },
    { tag: 'CONCEPT', n: 'Relationships', h: 'Relationships: has, uses, is',
      p: ['For each pair of classes ask: does one **contain** the other and does it die with it (station → lockers, composition)? Does it only **know** it (deposit → parcel, association)? Does it merely **use** it briefly (station → clock, dependency)? Or **is** it a kind of it (inheritance, interface)? And how many: one station has many lockers, a locker has at most one deposit at a time.',
        'In code, direction matters: which side holds the reference? Take the one from which you navigate. The customer comes with a **code**, so there must be a map code → deposit. The courier comes with a parcel, so we need the free lockers by size. In memory you hold the object; as soon as a database is involved, the id of the other side is usually enough (`lockerId`), and the object is loaded when needed.'],
      table: [['Pair', 'Kind', 'In Java'], ['Station – Locker', 'composition 1 : n', '`List<Locker>`, created inside'], ['Station – Deposit', 'composition 1 : n', '`Map<String, Deposit>` by code'], ['Deposit – Locker', 'association n : 1', 'field'], ['Station – LockerChoice', 'uses, exchangeable', 'constructor parameter'], ['Locker – Size', 'value', 'enum field']],
      c: ['key', 'The way you search determines the map. Which key does the caller bring?'], on: ['ent', 'rel'], f: [['ent', 'rel', 'good', '1 : n']], note: 'private final Map<String, Deposit> byCode = new HashMap<>();', m: ['3', '5', 'diagram'] },
    { tag: 'THEORY', n: 'Enum or interface', h: 'Fixed set or open set?',
      p: ['Sizes S, M, L: a **fixed** set, the same behaviour, at most different numbers. That is an enum, with fields and even methods. Vehicle types with their own rules, payment methods, discount kinds: new ones arrive, each with **its own behaviour**. This is an interface with implementations. The test question is: if a new one arrives, do I want to add a class or edit a `switch`?',
        'Between them lies the **sealed interface** with records: a fixed set, but every kind has *different data*, for example `Card(number)` and `Cash()`. The switch over it is checked by the compiler. What you should avoid: a `type` field as a String with if-chains spread over the program. Every new type then requires a search through all files, and that is exactly the violation of the open/closed principle interviewers look for.'],
      table: [['Situation', 'Use'], ['fixed set, same data', 'enum'], ['fixed set, different data', 'sealed interface + records'], ['open set, own behaviour', 'interface + classes'], ['one behaviour, exchangeable', 'strategy (often a lambda)'], ['only a different number', 'a field, no new class']],
      c: ['key', 'Fixed and without behaviour: enum. Open and with behaviour: interface.'], on: ['ent', 'api'], note: 'enum Size { S, M, L; boolean fits(Size parcel) { return compareTo(parcel) >= 0; } }', m: ['3', '—', 'types'] },
    { tag: 'PROBLEM', n: 'Inheritance', h: 'Inheritance: the most frequent design error',
      p: ['“A cooled locker is a locker, so `extends Locker`.” Then comes the locker with payment, then the cooled one *with* payment, and you have four classes for two properties, eight for three. Inheritance fixes the combination at compile time, allows only one parent, and couples the child to the parent’s internals. **Composition** instead: a locker *has* a set of features.',
        'Inherit only if both are true: the subclass can stand in **everywhere** for the parent (Liskov), and you really want to share the implementation. For exchangeability alone an interface suffices; for shared code alone a helper object suffices. A quick test: if the subclass overrides a method with `throw new UnsupportedOperationException()`, it is not a kind of the parent.'],
      c: ['warn', 'n independent properties by inheritance → 2ⁿ classes. By composition → n fields.'], on: ['rel'], bad: ['rel'], o: { mem: { l: 'BY INHERITANCE', c: ['Locker', 'CooledLocker', 'PaidLocker', 'CooledPaidLocker', '…'], hl: [3] } }, note: 'record Locker(int id, Size size, Set<Feature> features) {}      // composition', m: ['3', '—', 'has > is'] },
    { tag: 'CASE', n: 'Interfaces', h: 'Interfaces: service methods and points of variation',
      p: ['First the methods the outside world calls, with parameters, result **and failure**: `String deposit(Parcel p)` returns the code, or throws `StationFullException`; `Parcel collect(String code)` throws if the code is unknown or expired. An `Optional` is just as defensible; what counts is that you decide it and say so. Classic layering is Controller → Service → Repository; without a web and a database, service and map suffice.',
        'Then the points of variation: what will probably change? The **choice of the locker** (smallest fitting, nearest to the ground), the **code**, the **time**. Each becomes an interface with one method that the constructor receives. That makes the class testable: in the test a fixed clock and known codes. Do not do this for everything; an interface with only one implementation and no foreseeable second is ballast.'],
      c: ['key', 'Name what varies, give it an interface, pass it in through the constructor.'], on: ['api'], f: [['api', 'code', 'good', 'inject']], o: { mem: { c: ['deposit(parcel) → code', 'collect(code) → parcel', 'LockerChoice', 'Supplier<String> codes', 'Clock'], hl: [2, 3, 4] } }, note: 'interface LockerChoice { Optional<Locker> pick(Collection<Locker> free, Parcel p); }', m: ['4', '5', 'signatures'] },
    { tag: 'CONCEPT', n: 'Patterns', h: 'Patterns: only where a requirement calls for them',
      p: ['Four patterns cover most tasks. **Strategy**: exchangeable rule (price, allocation, sorting). **Factory**: creation depends on data, for example a strategy by name; combined with a map instead of a switch. **State**: behaviour depends on the state and there are many transitions (vending machine, elevator). **Observer**: others should learn of something without the source knowing them (notification).',
        '**Singleton** is mentioned in many solutions: “there is only one station”. That there is only *one* is a decision of the assembly in `main` or of the Spring container, not of the class. A `getInstance()` hides the dependency and makes tests affect each other. Static helper methods are good for pure calculations; as soon as there will be variants or state, they get in the way, since static methods cannot be overridden.'],
      c: ['warn', 'Do not collect patterns. Say: “The price rule will change, therefore Strategy.”'], on: ['api'], note: 'Map<String, LockerChoice> choices = Map.of("smallest", new SmallestFit(), "lowest", new LowestId());', m: ['4', '—', '0–3 patterns'] },
    { tag: 'SOLUTION', n: 'Code', h: 'Code: the main flow first, from top to bottom',
      p: ['Start with enums and records; they take two minutes. Then the service with the main flow, and immediately a `main` that calls it. After ten minutes something **runs**, and from there on you only extend. Next come the edge cases: station full, wrong code, expired, same parcel twice. Validate at the entrance, throw exceptions with a meaningful message, keep fields `private final`.',
        'Look at the code below: `Station` has two methods to the outside and holds two structures. It contains no sizes, no random numbers and no current time; these it was given. That is why the test needs no waiting for three days: it moves the clock. Write names from the domain (`deposit`, `collect`), not `process` or `handle`.'],
      c: ['tip', 'Something that runs after ten minutes is worth more than ten perfect class shells.'], on: ['api', 'code'], f: [['api', 'code', 'data', 'implement']], note: 'String code = station.deposit(new Parcel("P1", Size.S));   Parcel p = station.collect(code);', m: ['5', '20', 'it runs'] },
    { tag: 'CONCEPT', n: 'Two at once', h: 'Two users at the same time: find the check-then-act',
      p: ['Almost every interviewer asks: “And if two couriers deposit at the same moment?” Find the place where you **check something and then act on it**: is the locker free → take it. Between the two, another thread may do the same. The simplest right answer: make both one atomic step with **one lock** around the service, and say that this suffices for one station.',
        'Then the refinement, if it is asked for: one lock per station, a `ConcurrentHashMap` with `computeIfAbsent`, a queue of free lockers with `poll()`. With several servers a lock in the JVM is no longer enough; then the database decides: an update with a condition (`where status = \'FREE\'`), a version column (optimistic) or `select … for update` (pessimistic). The last lesson of this module goes into the depth of this.'],
      table: [['Where', 'Means', 'When'], ['one JVM, simple', '`synchronized` / `ReentrantLock`', 'default answer'], ['one JVM, many keys', '`ConcurrentHashMap`, lock per key', 'high contention'], ['several servers, rare conflict', 'optimistic: version column', 'retry is cheap'], ['several servers, frequent conflict', 'pessimistic: row lock', 'last seat, stock']],
      c: ['key', 'Mark each check-then-act in your code before you are asked.'], on: ['code'], bad: ['code'], o: { mem: { l: 'RACE', c: ['A: locker 1 free?', 'B: locker 1 free?', 'A takes it', 'B takes it too!'], hl: [3] } }, note: 'synchronized String deposit(Parcel p) { … }', m: ['5', '—', 'one lock'] },
    { tag: 'SOLUTION', n: 'Extensions', h: 'Extensions: the test of the design',
      p: ['Now come the “what if” questions, and they decide the grade. *Choose the locker nearest to the door?* A new `LockerChoice`. *A reminder after two days?* An observer, or a method `expiring(before)` and a job. *A fee for late collection?* A `FeePolicy`. *Many stations?* A `StationRegistry` above it. In the good case you answer: one new class, one line in the assembly, no change in `Station`.',
        'If a question does need a change to the core, say so honestly: “Several parcels in one locker would turn the 1 : 1 into 1 : n; `Deposit` would have to hold a list.” That is no defeat, since no design is open to everything. It is open to the changes that you expected and named. A design prepared for everything is a second mistake: indirection that nobody needs (YAGNI).'],
      c: ['tip', 'Answer in the form: “new class X, registered in Y, unchanged Z”.'], on: ['ext', 'api'], f: [['ext', 'api', 'good', 'new class']], o: { mem: { c: ['LowestId implements LockerChoice', 'FeePolicy', 'StationRegistry', 'Station: unchanged'], hl: [3] } }, note: 'new Station(lockers, new LowestId(), codes, clock)      // only the assembly changes', m: ['6', '5', '+1 class'] },
    { tag: 'INTERVIEW', n: 'What is graded', h: 'What the interviewer writes down',
      p: ['Usually five points: did the candidate **clarify requirements** and limit them? Are the **responsibilities** clear? Can it be **extended** without rewriting? Is the **code** clean and does it run? Can they **explain trade-offs**? Not on the list: the number of patterns, complete getters, Javadoc.',
        'Typical failures: coding immediately; a `Manager` with 400 lines; inheritance for everything; `public` fields and static state; strings instead of enums; `double` for money; no main flow at the end. If time is short, say what you leave out and why. A simple, complete design with one named weakness is better than half a perfect one.'],
      table: [['Question', 'Short answer'], ['Why an interface here?', 'The rule will change; a second implementation is foreseeable'], ['Why no singleton?', '`main` creates exactly one and passes it on'], ['Where is the state?', 'In the entity; the service coordinates'], ['How do you test it?', 'Fixed clock, known codes, no waiting'], ['What if the server restarts?', 'Repository interface; replace the map by a database']],
      c: ['key', 'Give a reason for each decision, and name one alternative.'], on: ['req', 'ent', 'rel', 'api', 'code', 'ext'], note: '“I chose … because … ; the alternative would be … , which I would take if … .”', m: ['1–6', '45', 'reasons'] },
    { tag: 'RECAP', n: 'Rules', h: 'The LLD route on one page',
      p: ['Practise the route with something from everyday life: coffee machine, gym lockers, cinema, bike rental. Fifteen minutes up to the signatures are enough as an exercise; the code follows for every third task.',
        'Next comes the notation for it: class, sequence and state diagrams, and how each line maps to Java.'],
      table: [['Phase', 'Rule'], ['Requirements', 'Testable sentences, name what is out of scope'], ['Entities', 'Id for things, record/enum for values, find the hidden event'], ['Relationships', 'Composition before inheritance; map by the key the caller brings'], ['Interfaces', 'Failure belongs to the signature; inject what varies'], ['Code', 'Main flow runs first; method sits with its data'], ['Concurrency', 'Check-then-act → one atomic step'], ['Extensions', 'New class instead of edits']],
      c: ['key', 'Requirements → entities → relationships → interfaces → code → extensions.'], on: ['req', 'ent', 'rel', 'api', 'code', 'ext'], note: 'learn more: SOLID, Strategy, Factory, State, Observer (modules on design)', m: ['1–6', '45', 'done'] },
  ],
  code: { title: 'JAVA', name: 'LockerStation.java', noviz: true, note: 'The complete core of the design. Choice, codes and clock are passed in, so the test can jump three days ahead.', src: `import java.time.*;
import java.util.*;
import java.util.function.Supplier;

public class LockerStation {
    enum Size { S, M, L; boolean fits(Size parcel) { return compareTo(parcel) >= 0; } }
    record Parcel(String id, Size size) {}
    record Locker(int id, Size size) {}
    record Deposit(String code, Parcel parcel, Locker locker, Instant until) {
        boolean isExpired(Instant now) { return now.isAfter(until); }
    }
    interface LockerChoice { Optional<Locker> pick(Collection<Locker> free, Parcel parcel); }

    static class SmallestFit implements LockerChoice {
        public Optional<Locker> pick(Collection<Locker> free, Parcel p) {
            return free.stream().filter(l -> l.size().fits(p.size()))
                       .min(Comparator.comparing(Locker::size).thenComparing(Locker::id));
        }
    }
    static class StationException extends RuntimeException { StationException(String m) { super(m); } }

    static class Station {
        private final Set<Locker> free;
        private final Map<String, Deposit> byCode = new HashMap<>();
        private final LockerChoice choice;
        private final Supplier<String> codes;
        private final Clock clock;

        Station(Collection<Locker> lockers, LockerChoice choice, Supplier<String> codes, Clock clock) {
            this.free = new LinkedHashSet<>(lockers);
            this.choice = choice;
            this.codes = codes;
            this.clock = clock;
        }
        synchronized String deposit(Parcel p) {
            Locker l = choice.pick(free, p).orElseThrow(() -> new StationException("no locker for " + p));
            Deposit d = new Deposit(codes.get(), p, l, clock.instant().plus(Duration.ofDays(3)));
            if (byCode.putIfAbsent(d.code(), d) != null) throw new StationException("code in use");
            free.remove(l);
            return d.code();
        }
        synchronized Parcel collect(String code) {
            Deposit d = byCode.get(code);
            if (d == null) throw new StationException("unknown code");
            if (d.isExpired(clock.instant())) throw new StationException("expired");
            return release(d);
        }
        synchronized List<Parcel> takeBackExpired() {
            return byCode.values().stream().filter(d -> d.isExpired(clock.instant())).toList()
                         .stream().map(this::release).toList();
        }
        private Parcel release(Deposit d) {
            byCode.remove(d.code());
            free.add(d.locker());
            return d.parcel();
        }
        synchronized int freeLockers() { return free.size(); }
    }
    static class TestClock extends Clock {
        Instant now = Instant.parse("2027-01-01T10:00:00Z");
        public Instant instant() { return now; }
        public ZoneId getZone() { return ZoneOffset.UTC; }
        public Clock withZone(ZoneId z) { return this; }
    }
    public static void main(String[] args) {
        var clock = new TestClock();
        var next = new int[]{100};
        var station = new Station(List.of(new Locker(1, Size.L), new Locker(2, Size.S)),
                                  new SmallestFit(), () -> "C" + next[0]++, clock);
        String a = station.deposit(new Parcel("P1", Size.S));
        String b = station.deposit(new Parcel("P2", Size.M));
        System.out.println(a + " " + b + ", free " + station.freeLockers());
        attempt(() -> station.deposit(new Parcel("P3", Size.S)));
        System.out.println("collected " + station.collect(a));
        attempt(() -> station.collect(a));
        clock.now = clock.now.plus(Duration.ofDays(4));
        attempt(() -> station.collect(b));
        System.out.println("taken back " + station.takeBackExpired() + ", free " + station.freeLockers());
    }
    static void attempt(Runnable r) {
        try { r.run(); } catch (StationException e) { System.out.println("refused: " + e.getMessage()); }
    }
}
`, out: `C100 C101, free 0
refused: no locker for Parcel[id=P3, size=S]
collected Parcel[id=P1, size=S]
refused: unknown code
refused: expired
taken back [Parcel[id=P2, size=M]], free 2` },
  codes: [{ title: 'JAVA', name: 'PriceRules.java', noviz: true, note: 'Extension without editing: rules are strategies, combined and found by name. A new rule is one entry.', src: `import java.util.*;
import java.util.function.UnaryOperator;

public class PriceRules {
    record Rental(String size, int days, boolean member) {}

    interface PriceRule { long cents(Rental r); }

    static PriceRule perDay(Map<String, Long> table) {
        return r -> table.get(r.size()) * r.days();
    }
    static PriceRule memberDiscount(PriceRule base, int percent) {          // decorator
        return r -> r.member() ? base.cents(r) * (100 - percent) / 100 : base.cents(r);
    }
    static PriceRule cap(PriceRule base, long max) { return r -> Math.min(max, base.cents(r)); }

    static class Rules {                                                    // registry instead of switch
        private final Map<String, PriceRule> byName = new TreeMap<>();
        Rules add(String name, PriceRule rule) { byName.put(name, rule); return this; }
        PriceRule get(String name) {
            PriceRule r = byName.get(name);
            if (r == null) throw new IllegalArgumentException("unknown rule " + name + ", known " + byName.keySet());
            return r;
        }
    }
    public static void main(String[] args) {
        PriceRule normal = perDay(Map.of("S", 100L, "L", 250L));
        Rules rules = new Rules()
            .add("normal", normal)
            .add("member", memberDiscount(normal, 20))
            .add("holiday", cap(memberDiscount(normal, 20), 900));
        Rental r = new Rental("L", 6, true);
        for (String n : List.of("normal", "member", "holiday"))
            System.out.println(n + " " + rules.get(n).cents(r));
        try {
            rules.get("free");
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
    }
}
`, out: `normal 1500
member 1200
holiday 900
unknown rule free, known [holiday, member, normal]` }],
  quiz: [['What should come before the first class in an LLD round?', ['The choice of patterns', 'Requirements, scope and one run through the main flow', 'The database schema'], 1, 'Gaps in the flow are missing requirements, and they are cheapest to fix now.'], ['A set of kinds is open and every kind has its own behaviour. What do you use?', ['An enum with a switch', 'A String field `type`', 'An interface with implementations'], 2, 'A new kind is then a new class, without editing existing code.'], ['Where does `isExpired(now)` belong?', ['In the Deposit, which holds the date', 'In a DateUtils class', 'In the Station only'], 0, 'The method belongs to the class with the data it needs.']],
  cheat: ['Requirements → entities → relationships → interfaces → code → extensions.', 'Name what is out of scope and play the main flow end to end.', 'Entity: id and state. Value: record or enum. Find the hidden event (ticket, booking).', 'Method belongs where the data is; no a.getB().getC().', 'Enum for fixed, interface for open sets; sealed for fixed with different data.', 'Composition before inheritance; inherit only for substitutability plus shared code.', 'Inject strategy, clock and id generator through the constructor.', 'Every check-then-act needs one atomic step.'],
}),
'uml-java': lesson({
  min: 24, hub: ['sys', 'uml-modelling'],
  learn: ['Read and draw a class diagram and write the matching Java', 'Tell association, aggregation, composition and dependency apart', 'Show a flow as a sequence diagram', 'Turn a state diagram into an enum with allowed transitions', 'Use activity diagrams for branches and parallel work', 'Pick the smallest diagram that answers the question'],
  met: ['Diagram', 'Shows', 'In Java'],
  boxes: [['cls', 'Class diagram', 'layers', 'structure'], ['seq', 'Sequence diagram', 'arrow', 'who calls whom, when'], ['sta', 'State diagram', 'loop', 'life of one object'], ['act', 'Activity diagram', 'branch', 'steps and decisions']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 880, l: 'NOTATION', c: ['┌ Order ┐'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Five classes on a whiteboard: how do you draw them?',
      p: ['In an interview you sketch your design, in the team you explain it, and in old documentation you find it. If each person uses their own arrows, discussion about the notation begins instead of the design. UML, the *Unified Modeling Language*, is the common notation. The standard knows fourteen kinds of diagrams; in practice you need **four**.',
        'Two show structure or life: the **class diagram** (which classes, how connected) and the **state diagram** (which states an object goes through). Two show flow: the **sequence diagram** (messages between objects over time) and the **activity diagram** (steps with branches). We use a small online shop with orders, and for each symbol you see the Java line that belongs to it.'],
      c: ['key', 'A diagram answers one question. First the question, then the kind of diagram.'], on: ['cls', 'seq', 'sta', 'act'], note: 'structure: class · life: state · conversation: sequence · procedure: activity', m: ['4 of 14', '—', '—'] },
    { tag: 'CONCEPT', n: 'A class', h: 'One box: name, fields, methods',
      p: ['A class is a rectangle with three compartments: name, attributes, operations. The type comes **after** the name, separated by a colon: `total(): Money`. The sign before it is the visibility: `+` public, `-` private, `#` protected, `~` package. Static members are underlined, abstract ones are in italics. Interfaces and enums get a word in guillemets above the name: «interface», «enumeration».',
        'Leave out what does not help the question. Getters, constructors and `toString` do not belong on a whiteboard. Often the name with two or three important methods is enough. In interviews the name alone may suffice at first, and you add methods when you reach the interfaces. A complete diagram with fifty boxes is generated by a tool and read by no one.'],
      table: [['UML', 'Java'], ['`- id: String`', '`private String id;`'], ['`+ pay(m: Money): void`', '`public void pay(Money m)`'], ['`# items: List<Item>`', '`protected List<Item> items;`'], ['`~ next(): int`', '`int next()` (package)'], ['underlined', '`static`'], ['italics', '`abstract`']],
      c: ['tip', 'Type after the name, visibility before it: `- total: long`.'], on: ['cls'], o: { mem: { c: ['Order', '- id: String', '- items: List<Item>', '+ total(): long', '+ pay(): void'], hl: [0] } }, note: '+ public    - private    # protected    ~ package', m: ['class', 'one box', 'class Order'] },
    { tag: 'THEORY', n: 'Has a', h: 'Association, aggregation, composition',
      p: ['A line between two boxes means: objects of one class **know** the other permanently, so in Java a field. An open arrowhead shows the direction in which one can navigate. **Composition** is a filled diamond at the whole: the part belongs to exactly one whole and dies with it, like the lines of an order. **Aggregation** is an empty diamond: the part exists on its own, like players in a team.',
        'The Java compiler does not know the difference; both are fields. You see it in the behaviour: with composition the whole **creates** the part itself or copies it, and never gives it away changeably; when saved and deleted, it goes along (JPA: `cascade` with `orphanRemoval`). With aggregation the part is passed in from outside. In case of doubt draw a simple line: aggregation adds so little that many authors omit it.'],
      c: ['key', 'Filled diamond: the part does not live without the whole. The diamond is at the whole.'], on: ['cls'], o: { mem: { c: ['Order ◆── OrderLine', 'Team ◇── Player', 'Car ◆── Engine', 'Order ──> Customer'], hl: [0] } }, note: 'class Order { private final List<OrderLine> lines = new ArrayList<>();   void add(Product p, int n) { lines.add(new OrderLine(p, n)); } }', m: ['class', 'has', 'field'] },
    { tag: 'CONCEPT', n: 'Is and uses', h: 'Inheritance, implementation, dependency',
      p: ['**Generalisation** (`extends`): solid line with a hollow triangle at the *parent*. **Realisation** (`implements`): dashed line with a hollow triangle at the interface. **Dependency**: dashed line with an open arrow, for everything one uses only temporarily: a parameter, a local variable, a call of a static method, an exception. If the thing is stored in a field, it is an association.',
        'Memory aid: arrows point to the one that is **known**. The child knows the parent, not the other way round; so the triangle is at the parent. Dashed means weaker or “only a promise”. If many arrows meet at a class, changes there are expensive. If arrows run in a circle, you cannot test or replace a part on its own. So a class diagram is also an instrument for seeing coupling.'],
      table: [['Line', 'Name', 'Java'], ['──▷ solid, triangle', 'generalisation', '`extends`'], ['- -▷ dashed, triangle', 'realisation', '`implements`'], ['──> solid, arrow', 'association', 'field'], ['◆── filled diamond', 'composition', 'field, created inside'], ['◇── empty diamond', 'aggregation', 'field, passed in'], ['- -> dashed, arrow', 'dependency', 'parameter, local variable']],
      c: ['warn', 'The triangle is at the parent. Drawing it at the child is the most frequent mistake.'], on: ['cls'], o: { mem: { c: ['CardPayment - -▷ Payment', 'GiftOrder ──▷ Order', 'Order - -> Clock'], hl: [0] } }, note: 'class CardPayment implements Payment { }      long lateFee(Clock clock) { … }     // dependency only', m: ['class', 'is · uses', 'extends …'] },
    { tag: 'CONCEPT', n: 'How many', h: 'Multiplicity: 1, 0..1, *, 1..*',
      p: ['At both ends of a line stands how many objects there may be. Read it from the other side: “one customer has `*` orders” puts the star at Order; “one order belongs to `1` customer” puts the 1 at Customer. In Java, `1` becomes a field that is not null and set in the constructor, `0..1` a field that may be missing (getter with `Optional`), and `*` a collection.',
        '`1..*` is a **rule**, not a type: an order without lines is invalid. The class must check that; a `List` will not do it for you. And `* : *`, such as students and courses, nearly always hides a class of its own: `Enrolment` with date and grade. The previous lesson called it the hidden noun; in the class diagram you find it by the two stars.'],
      table: [['Multiplicity', 'Java'], ['`1`', '`private final Customer customer;` + `requireNonNull`'], ['`0..1`', 'nullable field, getter returns `Optional`'], ['`*`', '`List`, `Set` or `Map`'], ['`1..*`', 'collection + check in the constructor'], ['`* : *`', 'class of its own between the two']],
      c: ['key', 'Two stars on one line: look for the class in between.'], on: ['cls'], o: { mem: { c: ['Customer 1 ── * Order', 'Order 1 ◆── 1..* OrderLine', 'Student * ── * Course → Enrolment'], hl: [2] } }, note: 'if (lines.isEmpty()) throw new IllegalArgumentException("an order needs at least one line");', m: ['class', 'how many', 'List / check'] },
    { tag: 'CASE', n: 'From diagram to code', h: 'Read a diagram and write it down',
      p: ['Take the class diagram of the order: `Customer 1 — * Order`, `Order 1 ◆ 1..* OrderLine`, `OrderLine * → 1 Product`, `Order → 0..1 Payment`, and `Payment` is an interface with two implementations. Go through line by line: each box becomes a type, each line a field at the side that navigates, each multiplicity a type of field plus a check.',
        'Decisions remain that the diagram does not make: is the list ordered, does the price come from Product or is it **copied** into the line (yes: otherwise old invoices change), is the class changeable? Such decisions belong in a note on the diagram or in the code. The first program goes the opposite way: it reads classes by reflection and prints the diagram as text.'],
      c: ['tip', 'Box → type, line → field, number → collection and check.'], on: ['cls'], f: [], note: 'record OrderLine(Product product, int count, long unitPrice) {}     // price at the time of ordering', m: ['class', 'structure', '5 types'] },
    { tag: 'CONCEPT', n: 'Sequence', h: 'Sequence diagram: a conversation over time',
      p: ['At the top the participants stand side by side; each has a dashed **lifeline** downwards; time runs from top to bottom. A solid arrow with a filled head is a synchronous call: the caller waits. A dashed arrow back is the return. A solid arrow with an *open* head is asynchronous: the sender continues at once, as with a message to a queue. The narrow bar on the lifeline shows how long a method is active, thus the call stack.',
        'Frames give structure: `alt` (if/else), `opt` (if without else), `loop`, `par` (at the same time). Use sequence diagrams to explain **one** scenario: “customer pays and the card is declined”. Do not draw all variants in one picture. If one participant sends an arrow to every other and none of them speaks to another, you see a manager that does everything.'],
      table: [['Symbol', 'Meaning', 'Java'], ['──▶ filled', 'synchronous call', '`pay.charge(x)`'], ['- - >', 'return', '`return`'], ['──> open', 'asynchronous', '`executor.submit`, `kafka.send`'], ['bar', 'active', 'frame on the stack'], ['`alt` / `opt`', 'condition', '`if / else`'], ['`loop`', 'repetition', '`for`'], ['`par`', 'parallel', 'several threads']],
      c: ['key', 'One sequence diagram = one scenario, read from top to bottom.'], on: ['seq'], o: { mem: { l: 'LIFELINES', c: ['Controller', 'OrderService', 'Payment', 'OrderRepository'], hl: [1] } }, note: 'Controller → OrderService: pay(id)      OrderService → Payment: charge(500)      Payment ⇠ OrderService: ok', m: ['sequence', 'messages', 'calls'] },
    { tag: 'CASE', n: 'Sequence to code', h: 'From the arrows to method bodies',
      p: ['Every arrow **into** a lifeline is a method of this class, and the arrows going **out** while its bar is active are the lines of its body. So from the diagram “pay” you read directly: `OrderService.pay` calls `find`, then `charge`, and with `alt [ok]` `markPaid` and `save`. The parameters stand on the arrows. If you do not know what a participant returns, you have found a gap in the design.',
        'The diagram also shows what code hides: is a remote call made while a transaction is open? Does the customer wait for the mail? Which step happens if the call before it fails? In an interview you use it after the class diagram for the most difficult flow. Four to five participants are enough; if you need ten, the scenario is too large.'],
      c: ['tip', 'Arrow in = method. Arrows out during the bar = body of the method.'], on: ['seq', 'cls'], f: [['cls', 'seq', 'good', 'methods']], o: { mem: { l: 'pay(id)', c: ['find(id)', 'charge(total)', 'alt ok: markPaid, save', 'else: PaymentDeclined'], hl: [2] } }, note: 'Order o = repo.find(id);   if (payment.charge(o.total())) { o.markPaid(); repo.save(o); } else throw new PaymentDeclined(id);', m: ['sequence', '1 scenario', 'body'] },
    { tag: 'PROBLEM', n: 'States', h: 'Four booleans, sixteen states',
      p: ['`boolean paid, shipped, cancelled, returned` looks harmless and allows 2⁴ = 16 combinations, but only five make sense. An order that is shipped **and** cancelled will be found one day in production. The question “what may happen to an order when?” is answered by neither class nor sequence diagram. For the life of **one** object there is the state diagram.',
        'States are rounded rectangles, the start a filled circle, the end a circle with a ring. The arrows are transitions with the label `event [condition] / action`: `pay [amount ok] / send receipt`. What is *not* drawn is forbidden, and this is precisely the value: you discuss missing arrows. “May one cancel after shipping?” No arrow: no.'],
      c: ['warn', 'Several booleans for one life cycle: replace them by one state.'], on: ['sta'], bad: ['cls'], o: { mem: { l: 'STATES OF AN ORDER', c: ['● → NEW', 'NEW → PAID', 'PAID → SHIPPED', 'SHIPPED → DELIVERED ◉', 'NEW, PAID → CANCELLED ◉'], hl: [4] } }, note: 'pay [amount ok] / send receipt      // event [guard] / action', m: ['state', '5 not 16', '1 field'] },
    { tag: 'SOLUTION', n: 'States in Java', h: 'The state diagram as an enum',
      p: ['The simplest translation: an enum with the **allowed next states** and one method `moveTo` that checks. Each arrow is an entry in the table, everything else throws an exception. The transition belongs into the entity, not into the services, so that nobody can circumvent it. You can test it completely: all pairs of states, 5 × 5 = 25 cases, in one loop.',
        'If the *behaviour* differs by state, not only what is allowed, the **State pattern** pays: an object per state with the methods `insertCoin`, `press`, as in a vending machine. If there are many events, a table `Map<State, Map<Event, State>>` is clearer. In the database the state is stored as text, and the change with a condition: `update … set state = \'PAID\' where id = ? and state = \'NEW\'`. If 0 rows are changed, someone else was faster.'],
      c: ['key', 'Arrow = entry in the table. No entry = exception.'], on: ['sta'], f: [], o: { mem: { l: 'ALLOWED', c: ['NEW: PAID, CANCELLED', 'PAID: SHIPPED, CANCELLED', 'SHIPPED: DELIVERED', 'DELIVERED: –', 'CANCELLED: –'], hl: [0, 1] } }, note: 'void moveTo(State next) { if (!state.next().contains(next)) throw new IllegalStateException(state + " → " + next); state = next; }', m: ['state', '5 arrows', 'enum + check'] },
    { tag: 'CONCEPT', n: 'Activity', h: 'Activity diagram: steps, branches, parallel work',
      p: ['It is a flow chart with more precise rules. Rounded boxes are actions, a diamond is a decision with conditions in square brackets, a thick bar **splits** the flow into parallel branches (fork) or **joins** them again (join). *Swimlanes* show who carries out a step: customer, shop, warehouse. It shows a business process across several classes, before anyone knows the classes.',
        'In Java the diamond becomes `if` or `switch`, the loop back a `while`, and fork/join becomes `CompletableFuture.allOf`, an `invokeAll` or structured concurrency. Everything between the bars may run in any order, so these actions must not depend on each other. Use it for requirements talks and for algorithms with many branches. For a simple list of steps, numbered sentences are better.'],
      table: [['Symbol', 'Java'], ['action', 'method call'], ['diamond `[in stock]` / `[else]`', '`if / else`'], ['arrow back', '`while`'], ['fork bar', '`supplyAsync` × 2'], ['join bar', '`allOf(…).join()`'], ['swimlane', 'class or service']],
      c: ['tip', 'Fork without join: who waits for the result, and who sees the error?'], on: ['act'], o: { mem: { l: 'CHECKOUT', c: ['check stock', '◇ [in stock]', '━ fork: charge | reserve', '━ join', 'confirm'], hl: [2, 3] } }, note: 'CompletableFuture.allOf(charge, reserve).join();', m: ['activity', 'process', 'if · allOf'] },
    { tag: 'SOLUTION', n: 'Diagrams as text', h: 'Diagrams as text: PlantUML and Mermaid',
      p: ['Pictures from drawing tools become outdated because nobody opens the file. **Diagrams as text** lie next to the code in Git, are reviewed in the pull request, and show differences. PlantUML is the most extensive; Mermaid is displayed directly in GitHub, GitLab and many wikis. The arrows are drawn with characters: `<|--` extends, `<|..` implements, `*--` composition, `o--` aggregation, `-->` association, `..>` dependency.',
        'IDEs can generate class diagrams from code, IntelliJ for example, and this is good for getting to know a foreign code base. Do not store generated pictures: they repeat the code. Worth keeping are the diagrams that the code does **not** show: the state diagram of an order, the sequence across three services, the overview of the modules. For architecture the C4 model is often used instead of UML.'],
      table: [['Text', 'Meaning'], ['`Order "1" *-- "1..*" OrderLine`', 'composition'], ['`Payment <|.. CardPayment`', 'implements'], ['`Order --> Customer`', 'association'], ['`OrderService ..> Clock`', 'dependency'], ['`Service ->> Payment: charge`', 'sequence (Mermaid): call'], ['`[*] --> NEW`', 'state: start'], ['`NEW --> PAID : pay`', 'state: transition']],
      c: ['key', 'Keep what the code does not show. Generate the rest when you need it.'], on: ['cls', 'seq', 'sta'], note: 'classDiagram\\n  Payment <|.. CardPayment\\n  Order "1" *-- "1..*" OrderLine', m: ['text', 'in Git', 'reviewed'] },
    { tag: 'INTERVIEW', n: 'Questions', h: 'What is asked about UML',
      p: ['No one tests the whole standard. You are expected to be able to **draw** your design and use the arrows correctly, to explain composition against aggregation with code, and to name the right kind of diagram for a question. Say while drawing what you mean: “filled diamond, because lines do not exist without an order”. If you confuse an arrowhead but explain the relationship correctly, nobody minds.',
        'A frequent task: “Draw the class diagram for a library.” Go in this order: boxes, lines, multiplicities, then two or three methods. Then check: is there a `* : *` without a class in between? Does a line point in a circle? Is there an interface where something varies? Three minutes and at most ten boxes.'],
      table: [['Question', 'Diagram'], ['Which classes are there, how are they connected?', 'class'], ['What happens when the customer pays?', 'sequence'], ['When may an order be cancelled?', 'state'], ['How does the process run, including the warehouse?', 'activity'], ['What does it run on?', 'deployment / C4']],
      c: ['tip', 'Boxes, lines, numbers, methods: in this order.'], on: ['cls', 'seq', 'sta', 'act'], note: '“Filled diamond: the order creates its lines and they are deleted with it.”', m: ['4', '3 min', '≤ 10 boxes'] },
    { tag: 'RECAP', n: 'Rules', h: 'UML and Java on one page',
      p: ['Class diagram for structure, sequence for one scenario, state for one object, activity for a process. Draw little, and what you draw, correctly.',
        'In the next lesson the class diagram gets something it does not show: several threads.'],
      table: [['UML', 'Java'], ['──▷ / - -▷', '`extends` / `implements`'], ['◆ / ◇', 'created inside / passed in'], ['──> / - ->', 'field / parameter'], ['`0..1` / `*` / `1..*`', '`Optional` getter / collection / collection + check'], ['arrow into a lifeline', 'method'], ['state arrow', 'entry in the transition table'], ['fork and join', '`allOf(…).join()`']],
      c: ['key', 'Triangle at the parent, diamond at the whole, arrow to the one that is known.'], on: ['cls', 'seq', 'sta', 'act'], note: 'question → kind of diagram → at most ten boxes', m: ['4', '—', '—'] },
  ],
  code: { title: 'JAVA', name: 'ClassDiagram.java', noviz: true, note: 'Reads its own classes by reflection and prints a Mermaid class diagram: extends, implements, fields, collections.', src: `import java.lang.reflect.*;
import java.util.*;

public class ClassDiagram {
    interface Payment { boolean charge(long cents); }
    static class CardPayment implements Payment { public boolean charge(long c) { return c < 10_000; } }
    static class Customer { private String name; }
    static class Product { private String title; protected long price; }
    static class OrderLine { private Product product; private int count; }
    static class Order {
        private String id;
        private Customer customer;
        private List<OrderLine> lines;
        private Payment payment;
        public long total() { return 0; }
    }
    static class GiftOrder extends Order { private String message; }

    static final List<Class<?>> ALL = List.of(Payment.class, CardPayment.class, Customer.class,
            Product.class, OrderLine.class, Order.class, GiftOrder.class);

    static String sign(int mod) {
        return Modifier.isPublic(mod) ? "+" : Modifier.isPrivate(mod) ? "-" : Modifier.isProtected(mod) ? "#" : "~";
    }
    static void print(Class<?> c) {
        String me = c.getSimpleName();
        if (c.isInterface()) System.out.println("  <<interface>> " + me);
        if (c.getSuperclass() != null && ALL.contains(c.getSuperclass()))
            System.out.println("  " + c.getSuperclass().getSimpleName() + " <|-- " + me);
        for (Class<?> i : c.getInterfaces())
            System.out.println("  " + i.getSimpleName() + " <|.. " + me);
        for (Field f : c.getDeclaredFields()) {
            if (f.isSynthetic()) continue;
            if (ALL.contains(f.getType())) {
                System.out.println("  " + me + " --> " + f.getType().getSimpleName());
            } else if (f.getGenericType() instanceof ParameterizedType p
                       && p.getActualTypeArguments()[0] instanceof Class<?> part && ALL.contains(part)) {
                System.out.println("  " + me + " --> \\"*\\" " + part.getSimpleName());
            } else {
                System.out.println("  " + me + " : " + sign(f.getModifiers()) + f.getName()
                                   + " " + f.getType().getSimpleName());
            }
        }
    }
    public static void main(String[] args) {
        System.out.println("classDiagram");
        ALL.forEach(ClassDiagram::print);
    }
}
`, out: `classDiagram
  <<interface>> Payment
  Payment <|.. CardPayment
  Customer : -name String
  Product : -title String
  Product : #price long
  OrderLine --> Product
  OrderLine : -count int
  Order : -id String
  Order --> Customer
  Order --> "*" OrderLine
  Order --> Payment
  Order <|-- GiftOrder
  GiftOrder : -message String` },
  codes: [{ title: 'JAVA', name: 'OrderStates.java', noviz: true, note: 'The state diagram as an enum. The loop checks all 25 pairs and prints the arrows, so the code draws its own diagram.', src: `import java.util.*;

public class OrderStates {
    enum State {
        NEW, PAID, SHIPPED, DELIVERED, CANCELLED;

        Set<State> next() {
            return switch (this) {
                case NEW -> EnumSet.of(PAID, CANCELLED);
                case PAID -> EnumSet.of(SHIPPED, CANCELLED);
                case SHIPPED -> EnumSet.of(DELIVERED);
                case DELIVERED, CANCELLED -> EnumSet.noneOf(State.class);
            };
        }
        boolean isFinal() { return next().isEmpty(); }
    }
    static class Order {
        private State state = State.NEW;
        private final List<State> history = new ArrayList<>(List.of(State.NEW));

        void moveTo(State s) {
            if (!state.next().contains(s)) throw new IllegalStateException(state + " → " + s + " is not allowed");
            state = s;
            history.add(s);
        }
    }
    public static void main(String[] args) {
        System.out.println("[*] --> NEW");
        int forbidden = 0;
        for (State a : State.values()) {
            for (State b : State.values()) {
                if (a.next().contains(b)) System.out.println(a + " --> " + b);
                else forbidden++;
            }
            if (a.isFinal()) System.out.println(a + " --> [*]");
        }
        System.out.println("forbidden pairs: " + forbidden);

        Order o = new Order();
        o.moveTo(State.PAID);
        o.moveTo(State.SHIPPED);
        try {
            o.moveTo(State.CANCELLED);
        } catch (IllegalStateException e) {
            System.out.println(e.getMessage());
        }
        o.moveTo(State.DELIVERED);
        System.out.println(o.history);
    }
}
`, out: `[*] --> NEW
NEW --> PAID
NEW --> CANCELLED
PAID --> SHIPPED
PAID --> CANCELLED
SHIPPED --> DELIVERED
DELIVERED --> [*]
CANCELLED --> [*]
forbidden pairs: 20
SHIPPED → CANCELLED is not allowed
[NEW, PAID, SHIPPED, DELIVERED]` },
  { title: 'JAVA', name: 'SequenceLog.java', noviz: true, note: 'A dynamic proxy around each participant records the calls: a sequence diagram drawn by the running program.', src: `import java.lang.reflect.*;
import java.util.*;

public class SequenceLog {
    interface Orders { String pay(String id); }
    interface Repo { long find(String id); void save(String id); }
    interface Payment { boolean charge(long cents); }

    static final Deque<String> active = new ArrayDeque<>(List.of("Client"));

    @SuppressWarnings("unchecked")
    static <T> T traced(Class<T> type, T target) {
        String me = type.getSimpleName();
        return (T) Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[]{type}, (p, method, args) -> {
            String caller = active.peek();
            System.out.println("  ".repeat(active.size()) + caller + " ->> " + me + ": "
                    + method.getName() + Arrays.toString(args));
            active.push(me);                                       // the bar begins
            try {
                Object r = method.invoke(target, args);
                active.pop();                                      // the bar ends
                if (method.getReturnType() != void.class)
                    System.out.println("  ".repeat(active.size()) + me + " -->> " + caller + ": " + r);
                return r;
            } catch (InvocationTargetException e) {
                active.pop();
                System.out.println("  ".repeat(active.size()) + me + " --x " + caller + ": "
                        + e.getCause().getMessage());
                throw e.getCause();
            }
        });
    }
    public static void main(String[] args) {
        Repo repo = traced(Repo.class, new Repo() {
            public long find(String id) { return id.equals("o1") ? 500 : 50_000; }
            public void save(String id) { }
        });
        Payment payment = traced(Payment.class, c -> c < 10_000);
        Orders orders = traced(Orders.class, id -> {
            if (!payment.charge(repo.find(id))) throw new IllegalStateException("declined");
            repo.save(id);
            return "paid";
        });
        orders.pay("o1");
        System.out.println();
        try {
            orders.pay("o2");
        } catch (IllegalStateException e) {
            System.out.println("alt [declined]");
        }
    }
}
`, out: `  Client ->> Orders: pay[o1]
    Orders ->> Repo: find[o1]
    Repo -->> Orders: 500
    Orders ->> Payment: charge[500]
    Payment -->> Orders: true
    Orders ->> Repo: save[o1]
  Orders -->> Client: paid

  Client ->> Orders: pay[o2]
    Orders ->> Repo: find[o2]
    Repo -->> Orders: 50000
    Orders ->> Payment: charge[50000]
    Payment -->> Orders: false
  Orders --x Client: declined
alt [declined]` }],
  quiz: [['What does a filled diamond at Order mean on the line to OrderLine?', ['OrderLine inherits from Order', 'Lines belong to exactly one order and do not live without it', 'Order uses OrderLine only as a parameter'], 1, 'Composition: the diamond is at the whole.'], ['Which diagram answers “when may an order still be cancelled”?', ['Class diagram', 'Sequence diagram', 'State diagram'], 2, 'It shows the life of one object; a missing arrow means forbidden.'], ['How is `implements` drawn?', ['Dashed line with a hollow triangle at the interface', 'Solid line with a hollow triangle at the class', 'Dashed line with an open arrow'], 0, 'Solid with a triangle is extends; dashed with an open arrow is a dependency.']],
  cheat: ['Four diagrams: class, sequence, state, activity. First the question, then the kind.', '`+` public, `-` private, `#` protected, `~` package; type after the name.', '──▷ extends, - -▷ implements: triangle at the parent.', '◆ composition (created inside), ◇ aggregation (passed in), - -> dependency (parameter).', '`* : *` → a class of its own in between.', 'Sequence: arrow in = method, arrows out = its body; `alt`, `opt`, `loop`, `par`.', 'State: event [guard] / action; no arrow = forbidden → enum with allowed next states.', 'Keep diagrams as text (Mermaid, PlantUML) next to the code.'],
}),
'lld-concurrency-java': lesson({
  min: 30, hub: ['sys', 'lld-lru-cache'],
  learn: ['State the invariant first, then choose the lock', 'Build a thread-safe LRU cache with loading', 'Build a token-bucket rate limiter per key', 'Build a small thread pool and shut it down properly', 'Build an asynchronous logger and an in-memory pub-sub', 'Test concurrent classes with invariants and latches'],
  met: ['Component', 'Protected by', 'Danger'],
  boxes: [['inv', 'Invariant', 'shield', 'what must always hold'], ['lock', 'Atomic step', 'lock', 'lock, CAS, confinement'], ['queue', 'Queue', 'inbox', 'bounded, back-pressure'], ['life', 'Life cycle', 'power', 'start, stop, drain'], ['fail', 'Errors', 'alert', 'one task must not kill all'], ['test', 'Test', 'check', 'latch, count, clock']],
  extra: { mem: { k: 'chips', x: 500, y: 400, w: 880, l: 'STATE', c: ['shared data'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“And now make it thread-safe”',
      p: ['LRU cache, rate limiter, thread pool, logger, pub-sub: five small components that come up in design rounds again and again. Each has under a hundred lines, and each has a class diagram that anyone can draw. What makes them hard is that **several threads** use them at the same time. A diagram does not show it, and a test with one thread does not either.',
        'The JDK already contains nearly all of them, and in production you take the finished ones: Caffeine, Resilience4j, `ThreadPoolExecutor`, Logback. In the interview you build them, because this shows whether you can name the invariant, choose the lock, and end a component cleanly. We go through all five with the same five questions, so that a sixth will not surprise you.'],
      c: ['key', 'First without threads and correct, then thread-safe. In this order, aloud.'], on: ['inv', 'lock', 'queue', 'life', 'fail', 'test'], note: 'LRU cache · rate limiter · thread pool · logger · pub-sub', m: ['5', '?', '?'] },
    { tag: 'CONCEPT', n: 'Five questions', h: 'Five questions for each component',
      p: ['**What is shared** and which *invariant* must hold (map and order list contain the same keys)? **Which step must be atomic**, so that nobody sees it half done? **What happens when it gets too much**: wait, refuse, discard? **How does it start and stop**, and what happens to work in the queue? **What if foreign code throws** or is slow, such as a task, a loader or a subscriber?',
        'For the second question there are three tools, from simple to specialised: a **lock** around everything, right by default; **atomic operations** such as `compute` of `ConcurrentHashMap` or a CAS loop, if the state is one value per key; **confinement**: only one thread touches the data, and the others send it messages via a queue. Choose the simplest that suffices and say what you would measure before refining.'],
      table: [['Component', 'Invariant', 'Tool'], ['LRU cache', 'size ≤ capacity, order = use', 'one lock'], ['Rate limiter', 'never more than the permitted number', 'atomic update per key'], ['Thread pool', 'each task runs exactly once', 'blocking queue'], ['Logger', 'order per thread, nothing lost at close', 'one writer thread'], ['Pub-sub', 'each subscriber sees the order of the topic', 'one queue per subscriber']],
      c: ['key', 'Name the invariant before the lock. The lock protects the invariant, not a variable.'], on: ['inv', 'lock'], f: [['inv', 'lock', 'good', 'protects']], note: 'shared? · atomic? · too much? · stop? · errors?', m: ['all', '5 questions', '—'] },
    { tag: 'PROBLEM', n: 'LRU cache: trap', h: 'LRU cache: even reading writes',
      p: ['An LRU cache discards the entry unused for the longest time. In Java, a `LinkedHashMap` with `accessOrder = true` does the work. The trap: `get` moves the entry to the end, thus **changes** the list. A `ReadWriteLock` with a read lock around `get` is therefore wrong: two readers relink the list at the same time and destroy it, up to an endless loop.',
        '`ConcurrentHashMap` alone does not help either, since it knows no order of use, and “check the size, then remove” would be check-then-act over two structures. The invariant spans map **and** list, so one lock must cover both. `Collections.synchronizedMap(lru)` is sufficient for single calls, but no longer for “not there → load → store”.'],
      c: ['warn', 'accessOrder = true: get() is a write. A read lock is not enough.'], on: ['inv', 'lock'], bad: ['lock'], o: { mem: { l: 'ORDER OF USE (OLDEST FIRST)', c: ['B', 'C', 'A ← get(A)'], hl: [2] } }, note: 'new LinkedHashMap<>(16, 0.75f, true) { protected boolean removeEldestEntry(Map.Entry<K, V> e) { return size() > capacity; } }', m: ['LRU cache', 'read lock?', 'broken list'] },
    { tag: 'SOLUTION', n: 'LRU cache', h: 'One lock for the map, none during loading',
      p: ['A `ReentrantLock` around `get` and `put`: a few nanoseconds of work, therefore no problem even for many threads. The harder part is **loading** on a miss. If you load inside the lock, one slow database query blocks everyone, even for other keys. If you load outside, a hundred threads ask for the same missing key a hundred times: a *cache stampede*.',
        'The solution is to store not the value but the **promise**: a `CompletableFuture<V>`. Under the lock, the first thread puts in an empty future, and everyone else finds it. Outside the lock the first one loads and completes it; the others wait on `join()`. If loading fails, the future is removed again, so that the next attempt has a chance. For high load one divides into segments by hash, or uses Caffeine, which records accesses in buffers.'],
      c: ['key', 'Keep the lock short: put the promise in under the lock, load outside.'], on: ['lock', 'fail'], f: [], o: { mem: { l: 'MAP', c: ['K7 → Future (loading)', 'T1: loads', 'T2, T3: join()'], hl: [0] } }, note: 'lock: f = map.get(k); if (f == null) map.put(k, mine)      outside: mine.complete(loader.apply(k))', m: ['LRU cache', 'lock + future', 'stampede'] },
    { tag: 'CONCEPT', n: 'Rate limiter', h: 'Rate limiter: the token bucket without a timer',
      p: ['“At most 10 requests per second per user, short bursts allowed.” The **token bucket**: a bucket holds up to `capacity` tokens, refilled at a constant rate; each request takes one, and if none is there, it is refused. You need no timer thread: at each request you calculate how much has flowed in since the last time. The state is two numbers: tokens and time.',
        'Compare the alternatives. The **fixed window** counts per second and is the simplest, but permits double the amount at the border between two windows. The **sliding log** stores every time stamp, is exact and needs memory. The **sliding counter** estimates from two windows. Put the interface `boolean tryAcquire(String key)` in front of them, and the algorithm becomes a strategy.'],
      table: [['Algorithm', 'State per key', 'Weakness'], ['fixed window', 'counter + window', 'double burst at the border'], ['sliding log', 'n time stamps', 'memory'], ['sliding counter', '2 counters', 'approximation'], ['token bucket', 'tokens + time', 'permits bursts (often desired)'], ['leaky bucket', 'queue / level', 'delays']],
      c: ['tip', 'Refill by calculation: tokens = min(capacity, tokens + elapsed × rate).'], on: ['inv'], o: { mem: { l: 'BUCKET, CAPACITY 3, 1 TOKEN / S', c: ['t = 0: 3', '3 requests: 0', 't = 0.5: refused', 't = 1: 1 → ok'], hl: [2] } }, note: 'double now = min(cap, tokens + (nanos - last) * perNano);', m: ['limiter', '2 numbers', 'burst'] },
    { tag: 'SOLUTION', n: 'Limiter, safe', h: 'One bucket per key, atomically updated',
      p: ['Tokens and time must change **together**. With a `ConcurrentHashMap<String, Bucket>` and `compute(key, …)`, the calculation for one key is atomic, while other keys go on. The bucket is an immutable record, so nobody sees half a state. Alternatively one lock per bucket, or a CAS loop on an `AtomicReference<Bucket>`. Two atomic variables side by side are *not* sufficient.',
        'Time comes from `System.nanoTime()`, never from the wall clock, which can jump. Pass it in as a `LongSupplier`, then the test needs no `sleep`. Two more points earn credit: old keys must be **removed**, otherwise the map grows with every IP address. And with several servers each counts for itself; a common limit needs a common store, usually Redis with an atomic script.'],
      c: ['warn', 'Two AtomicLongs for tokens and time are not one atomic state. One record, one compute.'], on: ['lock', 'test'], f: [['lock', 'test', 'data', 'fake clock']], o: { mem: { l: 'ConcurrentHashMap', c: ['asha → Bucket[2, t1]', 'ravi → Bucket[0, t2]', 'old keys → remove'], hl: [2] } }, note: 'buckets.compute(key, (k, b) -> { … return new Bucket(left, now); });', m: ['limiter', 'compute per key', 'map grows'] },
    { tag: 'CONCEPT', n: 'Thread pool', h: 'Thread pool: queue plus workers',
      p: ['A pool is a **blocking queue** and n threads in a loop: `take()`, `run()`, and again. The queue does the synchronisation; you need no lock of your own. The class has `execute(Runnable)`, `shutdown()` and `awaitTermination(…)`. `submit(Callable)` builds on it: wrap the task in a `FutureTask`, put this in the queue and return it.',
        'Three decisions define its quality. **Bounded queue**: an unbounded one hides overload until memory is full. **Refusal** when it is full: throw an exception, let the caller run it (that slows the caller, which is natural back-pressure), or discard. **Errors**: a task that throws must not end the worker, so there is a `try/catch` around `run()`, otherwise the pool shrinks silently until nothing is processed any more.'],
      c: ['key', 'try { task.run(); } catch (Throwable t) { report(t); } inside the loop.'], on: ['queue', 'fail'], f: [['queue', 'fail', 'bad', 'task throws']], o: { mem: { l: 'QUEUE (MAX 100)', c: ['t5', 't4', 't3', '→ W1: t1', '→ W2: t2'], hl: [3, 4] } }, note: 'while (true) { Runnable r = queue.take(); try { r.run(); } catch (Throwable t) { onError.accept(t); } }', m: ['pool', 'BlockingQueue', 'dead worker'] },
    { tag: 'SOLUTION', n: 'Shutdown', h: 'Shutting down: nothing lost, nothing hanging',
      p: ['Shutting down has two meanings. **Orderly**: accept nothing more, finish what is in the queue, then end. **Immediately**: interrupt the workers, and give back what remains. For the orderly kind, a worker waiting in `take()` must be woken up. A proven way is the *poison pill*: one special object per worker is put at the end of the queue; whoever takes it ends. As it stands at the end, everything before it is processed.',
        'The race lies between `execute` and `shutdown`: the caller checks “still open”, then shutdown puts the pills in, then the task lands **behind** them and never runs. Check-then-act again. So both the check and the insertion belong under the same lock. The JDK solves the same race by checking once more after inserting. And the interrupt: whoever catches `InterruptedException` ends or sets the flag again.'],
      c: ['warn', 'Check “open” and insert the task: one atomic step, otherwise a task lands behind the poison pill.'], on: ['life', 'lock', 'queue'], f: [['life', 'queue', 'data', 'poison pill']], o: { mem: { l: 'QUEUE AT SHUTDOWN', c: ['t8', 't9', 'PILL', 'PILL', '✗ t10 refused'], hl: [2, 3] } }, note: 'shutdown(): lock { open = false; for each worker: queue.put(PILL); }', m: ['pool', 'lock + pill', 'lost task'] },
    { tag: 'CASE', n: 'Logger', h: 'Logger: one writer, many producers',
      p: ['Requirements: levels, several targets (console, file), formats, and it must hardly slow down the caller. The structure: `Logger` with a minimum level, `Appender` as an interface (strategy), a formatter in front. The level check comes **first** and costs nothing; expensive texts are passed as a `Supplier<String>`, which is only evaluated if the level is active.',
        'Asynchronous means **confinement**: only one thread writes to the file, so the file needs no lock and the lines do not mix. Callers put immutable events in a bounded queue. If it is full? For `ERROR` wait, for `DEBUG` discard and count how many: “37 messages discarded”. On `close()` the queue must be emptied, otherwise the last lines are missing, precisely those that explain the crash. Record time and thread name at the **caller**, not in the writer thread.'],
      c: ['key', 'One writer thread: no lock on the file, order preserved per caller.'], on: ['queue', 'life'], f: [], o: { mem: { l: 'LOGGER', c: ['T1, T2, T3', '→ queue (bounded)', '→ writer', '→ console, file'], hl: [2] } }, note: 'log.debug(() -> "cart " + expensive());      // not evaluated at level INFO', m: ['logger', 'confinement', 'last lines'] },
    { tag: 'CASE', n: 'Pub-sub', h: 'Pub-sub: the slow subscriber',
      p: ['The simplest version is the observer: `publish` calls every subscriber in turn. Then the slowest determines the speed of the publisher, and an exception from the first deprives the second of its message. Better: **each subscriber has its own bounded queue and its own thread**, or a pool with a guarantee of order. `publish` only puts the message in the queues.',
        'The list of subscribers is read often and changed rarely: `CopyOnWriteArrayList`. One can subscribe during a publish without a `ConcurrentModificationException`. **Order**: if two publishers send at the same time and you insert into the queues without a lock, subscriber A may see 1, 2 and B 2, 1. If all are to see the same order, one lock per topic is needed around the insertion. If a queue is full, decide per subscription: wait, discard the oldest, or disconnect the subscriber.'],
      c: ['tip', 'One queue per subscriber separates the slow from the fast. That is the whole design.'], on: ['queue', 'fail', 'inv'], f: [['queue', 'fail', 'data', 'isolated']], o: { mem: { l: 'TOPIC orders', c: ['mail: [3, 4, 5] slow', 'stock: []', 'audit: [5]'], hl: [0] } }, note: 'synchronized (topic) { for (Subscription s : topic.subs) s.queue.offer(message); }', m: ['pub-sub', 'queue each', 'slow one'] },
    { tag: 'TRADE-OFF', n: 'Which lock', h: 'Coarse, striped, atomic, or confined',
      p: ['**One lock** is easy to prove and mostly fast enough: with 100 ns inside the lock, millions of operations per second are possible. **Striping** divides the data by key into, say, 16 parts with one lock each; statements about the whole, such as the exact size, then become difficult. **Atomic values** are the quickest for a single state, but do not combine: two atomic steps are not one atomic step. **Confinement** avoids sharing altogether and costs a hand-over.',
        'Rules that always apply: never call **foreign code** under a lock (loader, listener, task), since it could block, throw, or take a second lock: deadlock. No I/O under a lock. If you need two locks, always take them in the same order. And prefer the building blocks of `java.util.concurrent` over `wait/notify`. With virtual threads `ReentrantLock` was long preferred to `synchronized`; since JDK 24 (JEP 491) blocking in `synchronized` no longer pins the carrier thread.'],
      table: [['Tool', 'Good for', 'Price'], ['one lock', 'invariant over several structures', 'everyone waits for everyone'], ['striping', 'independent keys', 'no exact overall view'], ['`compute` / CAS', 'one value per key', 'function short, no side effects'], ['confinement + queue', 'files, order', 'hand-over, close needed'], ['copy-on-write', 'read often, change rarely', 'copy per change']],
      c: ['warn', 'Never call foreign code while holding your lock.'], on: ['lock', 'fail'], bad: [], note: 'collect under the lock, call after unlock()', m: ['all', '5 tools', 'deadlock'] },
    { tag: 'CONCEPT', n: 'Testing', h: 'Tests: check invariants, not sequences',
      p: ['You cannot predict the sequence, but you can predict what must hold **at the end**: 8 threads × 10 000 additions = 80 000; the cache never larger than its capacity; exactly 100 permits; the loader called exactly once. Let all threads start at the same time with a `CountDownLatch`, and let them contend for *few* keys, so that they really meet.',
        'Time is passed in as a function, therefore no `Thread.sleep` in the test; for “T2 is waiting now” one uses latches at defined points. Every test has a time limit, since the most frequent error is hanging. A green test proves little: repeat it, and argue about the code in addition. For the finer races there is `jcstress`, a tool of the OpenJDK. In the interview the sentence “I would check the sum and the maximum, with a starting latch” is sufficient.'],
      c: ['key', 'Starting latch, few keys, many rounds, a sum at the end, a time limit.'], on: ['test', 'inv'], f: [['test', 'inv', 'good', 'checks']], note: 'start.countDown();  for (Thread t : ts) t.join(5000);  assertEquals(100, permitted.get());', m: ['all', 'latch + sum', 'green by luck'] },
    { tag: 'INTERVIEW', n: 'Questions', h: 'What is asked after the code',
      p: ['The follow-up questions are similar for all five. Have a sentence ready for each. If you are asked for the finished tool, name it: nobody expects that you would write your own pool in production.',
        'As an exercise build one component per day: first with one thread, then with the five questions, then with a test. In the case studies of the next module you will find them again: the rate limiter in front of an API, pub-sub in the notification service, the lock per seat in ticket booking.'],
      table: [['Question', 'Short answer'], ['Why not a ReadWriteLock for LRU?', 'get changes the order'], ['100 threads miss the same key?', 'store a future, load once'], ['Limit for several servers?', 'Redis with an atomic script, or a share per server'], ['Queue is full?', 'refuse, caller runs, or discard: decide explicitly'], ['Task throws?', 'catch in the worker, report, carry on'], ['How do you end it?', 'accept nothing, empty the queue, wait with a time limit'], ['Finished tools?', 'Caffeine, Resilience4j / Bucket4j, ThreadPoolExecutor, Logback, Flow / Kafka']],
      c: ['tip', 'Mention the finished tool and what it does better than yours.'], on: ['inv', 'lock', 'queue', 'life', 'fail', 'test'], note: '“I would use Caffeine; if I have to build it, then like this …”', m: ['all', '—', '—'] },
    { tag: 'RECAP', n: 'Rules', h: 'Thread-safe components on one page',
      p: ['Every component is an ordinary class plus five answers: invariant, atomic step, overload, end, errors. Write them as a comment above the class, and the review becomes simple.',
        'This completes the foundations of low-level design: approach, notation, concurrency. Now follow the case studies.'],
      table: [['Component', 'Core'], ['LRU cache', '`LinkedHashMap(…, true)` + one lock; future on a miss'], ['Rate limiter', 'token bucket, `compute` per key, `nanoTime` injected'], ['Thread pool', '`BlockingQueue`, loop with try/catch, poison pill'], ['Logger', 'level first, one writer, empty the queue on close'], ['Pub-sub', 'one queue per subscriber, lock per topic for the order']],
      c: ['key', 'Invariant → atomic step → overload → end → errors.'], on: ['inv', 'lock', 'queue', 'life', 'fail', 'test'], note: 'no foreign code and no I/O under a lock', m: ['5', '5 answers', '—'] },
  ],
  code: { title: 'JAVA', name: 'CacheAndLimiter.java', noviz: true, local: 'Uses real parallel threads.', note: 'LRU cache with a single load per key, and a token bucket with an injected clock. Eight threads test the invariants.', src: `import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.ReentrantLock;
import java.util.function.*;

public class CacheAndLimiter {
    static class LruCache<K, V> {
        private final ReentrantLock lock = new ReentrantLock();
        private final Function<K, V> loader;
        private final LinkedHashMap<K, CompletableFuture<V>> map;

        LruCache(int capacity, Function<K, V> loader) {
            this.loader = loader;
            this.map = new LinkedHashMap<>(16, 0.75f, true) {
                @Override protected boolean removeEldestEntry(Map.Entry<K, CompletableFuture<V>> e) {
                    return size() > capacity;
                }
            };
        }
        V get(K key) {
            CompletableFuture<V> mine = null, f;
            lock.lock();
            try {
                f = map.get(key);                                   // changes the order: a write
                if (f == null) map.put(key, f = mine = new CompletableFuture<>());
            } finally { lock.unlock(); }
            if (mine != null) {                                     // I load, outside the lock
                try {
                    mine.complete(loader.apply(key));
                } catch (Throwable e) {                             // otherwise the others wait forever
                    lock.lock();
                    try { map.remove(key, mine); } finally { lock.unlock(); }
                    mine.completeExceptionally(e);
                }
            }
            return f.join();
        }
        List<K> keys() {
            lock.lock();
            try { return new ArrayList<>(map.keySet()); } finally { lock.unlock(); }
        }
    }
    static class TokenBucket {
        private record Bucket(double tokens, long at) {}
        private final Map<String, Bucket> buckets = new ConcurrentHashMap<>();
        private final int capacity;
        private final double perNano;
        private final LongSupplier nanos;

        TokenBucket(int capacity, double perSecond, LongSupplier nanos) {
            this.capacity = capacity;
            this.perNano = perSecond / 1e9;
            this.nanos = nanos;
        }
        boolean tryAcquire(String key) {
            boolean[] ok = {false};
            buckets.compute(key, (k, b) -> {                        // atomic for this key
                long now = nanos.getAsLong();
                double t = b == null ? capacity : Math.min(capacity, b.tokens() + (now - b.at()) * perNano);
                ok[0] = t >= 1;
                return new Bucket(ok[0] ? t - 1 : t, now);
            });
            return ok[0];
        }
    }
    static void inParallel(int threads, Runnable r) throws Exception {
        var start = new CountDownLatch(1);
        var all = new ArrayList<Thread>();
        for (int i = 0; i < threads; i++) all.add(Thread.ofPlatform().start(() -> {
            try { start.await(); } catch (InterruptedException e) { return; }
            r.run();
        }));
        start.countDown();
        for (Thread t : all) t.join();
    }
    public static void main(String[] args) throws Exception {
        var loads = new AtomicInteger();
        var cache = new LruCache<String, Integer>(2, k -> {
            loads.incrementAndGet();
            if (k.isEmpty()) throw new IllegalArgumentException("empty key");
            return k.length();
        });
        inParallel(8, () -> cache.get("hello"));
        System.out.println("8 threads, same key, loads: " + loads.get());
        cache.get("a");
        cache.get("hello");                                         // used again, so "a" is the oldest
        cache.get("b");
        System.out.println("keys " + cache.keys());
        try { cache.get(""); } catch (CompletionException e) { System.out.println(e.getCause().getMessage()); }
        System.out.println("failed key stored? " + cache.keys().contains(""));

        var time = new AtomicLong();
        var limiter = new TokenBucket(100, 10, time::get);
        var allowed = new AtomicInteger();
        inParallel(8, () -> { for (int i = 0; i < 1000; i++) if (limiter.tryAcquire("asha")) allowed.incrementAndGet(); });
        System.out.println("allowed of 8000 at t = 0: " + allowed.get());
        time.addAndGet(500_000_000);                                // half a second later
        int n = 0;
        while (limiter.tryAcquire("asha")) n++;
        System.out.println("after 0.5 s: " + n + ", other user: " + limiter.tryAcquire("ravi"));
    }
}
`, out: `8 threads, same key, loads: 1
keys [hello, b]
empty key
failed key stored? false
allowed of 8000 at t = 0: 100
after 0.5 s: 5, other user: true` },
  codes: [{ title: 'JAVA', name: 'MiniPool.java', noviz: true, local: 'Uses real parallel threads.', note: 'Bounded queue, workers that survive errors, orderly shutdown with poison pills. Limit: tasks must not call `execute` themselves, since with a full queue all workers could wait for each other.', src: `import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

public class MiniPool implements AutoCloseable {
    private static final Runnable PILL = () -> {};
    private final BlockingQueue<Runnable> queue;
    private final List<Thread> workers = new ArrayList<>();
    private final AtomicInteger errors = new AtomicInteger();
    private boolean open = true;                                    // guarded by this

    MiniPool(int threads, int capacity) {
        queue = new ArrayBlockingQueue<>(capacity);
        for (int i = 0; i < threads; i++)
            workers.add(Thread.ofPlatform().name("w" + i).start(this::work));
    }
    private void work() {
        try {
            for (Runnable r; (r = queue.take()) != PILL; ) {
                try {
                    r.run();
                } catch (Throwable t) {                             // the worker must survive
                    errors.incrementAndGet();
                }
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
    synchronized void execute(Runnable r) throws InterruptedException {
        if (!open) throw new RejectedExecutionException("pool is closed");
        queue.put(r);                                               // full: the caller waits
    }
    <T> Future<T> submit(Callable<T> c) throws InterruptedException {
        var f = new FutureTask<>(c);
        execute(f);
        return f;
    }
    @Override public void close() throws InterruptedException {
        synchronized (this) {
            if (open) {
                open = false;
                for (int i = 0; i < workers.size(); i++) queue.put(PILL);
            }
        }
        for (Thread t : workers) t.join();
    }
    public static void main(String[] args) throws Exception {
        var done = new AtomicInteger();
        var pool = new MiniPool(4, 10);
        Future<Integer> answer = pool.submit(() -> 6 * 7);
        Future<Integer> broken = pool.submit(() -> { throw new IllegalStateException("no stock"); });
        for (int i = 0; i < 1000; i++) {
            int n = i;
            pool.execute(() -> {
                if (n % 100 == 0) throw new RuntimeException("task " + n);
                done.incrementAndGet();
            });
        }
        System.out.println("answer " + answer.get());
        try {
            broken.get();
        } catch (ExecutionException e) {
            System.out.println("broken: " + e.getCause().getMessage());
        }
        pool.close();
        System.out.println("done " + done.get() + ", errors " + pool.errors.get());
        try {
            pool.execute(() -> {});
        } catch (RejectedExecutionException e) {
            System.out.println(e.getMessage());
        }
    }
}
`, out: `answer 42
broken: no stock
done 990, errors 10
pool is closed` },
  { title: 'JAVA', name: 'LoggerAndTopic.java', noviz: true, local: 'Uses real parallel threads.', note: 'An asynchronous logger with one writer, and a topic whose slow subscriber stops nobody.', src: `import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.function.*;

public class LoggerAndTopic {
    /** Runs a handler for each item, in order, on its own thread. close() empties the queue first. */
    static class Mailbox<T> implements AutoCloseable {
        private static final Object END = new Object();
        private final BlockingQueue<Object> queue;
        private final AtomicInteger dropped = new AtomicInteger(), failed = new AtomicInteger();
        private final Thread worker;

        @SuppressWarnings("unchecked")
        Mailbox(int capacity, Consumer<T> handler) {
            queue = new ArrayBlockingQueue<>(capacity);
            worker = Thread.ofVirtual().start(() -> {
                try {
                    for (Object o; (o = queue.take()) != END; ) {
                        try { handler.accept((T) o); } catch (RuntimeException e) { failed.incrementAndGet(); }
                    }
                } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            });
        }
        void offer(T item) { if (!queue.offer(item)) dropped.incrementAndGet(); }
        void put(T item) throws InterruptedException { queue.put(item); }
        @Override public void close() throws InterruptedException { queue.put(END); worker.join(); }
    }
    enum Level { DEBUG, INFO, ERROR }

    static class Logger implements AutoCloseable {
        private final Level min;
        private final Mailbox<String> box;
        Logger(Level min, Consumer<String> appender) { this.min = min; box = new Mailbox<>(1000, appender); }
        void log(Level l, Supplier<String> text) throws InterruptedException {
            if (l.compareTo(min) < 0) return;                       // text is not even built
            box.put(l + " [" + Thread.currentThread().getName() + "] " + text.get());
        }
        @Override public void close() throws InterruptedException { box.close(); }
    }
    static class Topic<T> {
        private final List<Mailbox<T>> subs = new CopyOnWriteArrayList<>();
        Mailbox<T> subscribe(int capacity, Consumer<T> handler) {
            var m = new Mailbox<T>(capacity, handler);
            subs.add(m);
            return m;
        }
        synchronized void publish(T msg) { subs.forEach(s -> s.offer(msg)); }   // same order for everyone
    }
    public static void main(String[] args) throws Exception {
        var lines = new ArrayList<String>();                        // only the writer thread touches it
        var built = new AtomicInteger();
        try (var log = new Logger(Level.INFO, lines::add)) {
            log.log(Level.DEBUG, () -> "expensive " + built.incrementAndGet());
            log.log(Level.INFO, () -> "started");
            log.log(Level.ERROR, () -> "disk full");
        }
        lines.forEach(System.out::println);
        System.out.println("debug texts built: " + built.get());

        var topic = new Topic<Integer>();
        var gate = new CountDownLatch(1);
        var taken = new CountDownLatch(1);
        List<Integer> fast = new ArrayList<>(), slow = new ArrayList<>();
        var a = topic.subscribe(100, n -> { if (n == 3) throw new IllegalStateException(); fast.add(n); });
        var b = topic.subscribe(2, n -> {
            taken.countDown();
            try { gate.await(); } catch (InterruptedException e) { return; }
            slow.add(n);
        });
        topic.publish(1);
        taken.await();                                              // the slow one is now busy with 1
        for (int i = 2; i <= 6; i++) topic.publish(i);
        a.close();                                                  // finishes although b still hangs
        System.out.println("fast " + fast + ", failed " + a.failed.get());
        gate.countDown();
        b.close();
        System.out.println("slow " + slow + ", dropped " + b.dropped.get());
    }
}
`, out: `INFO [main] started
ERROR [main] disk full
debug texts built: 0
fast [1, 2, 4, 5, 6], failed 1
slow [1, 2, 3], dropped 3` }],
  quiz: [['Why is a read lock for `get` wrong in an LRU cache?', ['Read locks are slower', '`get` changes the order of use', 'It blocks other readers'], 1, 'With accessOrder the entry is moved to the end: a write to the list.'], ['A task in a self-written pool throws a RuntimeException. What must happen?', ['The worker catches it, reports it and continues', 'The pool ends', 'The queue is emptied'], 0, 'Otherwise the thread dies and the pool shrinks silently.'], ['How do you separate slow from fast subscribers in a pub-sub?', ['A larger common queue', 'A lock for all', 'One queue and one consumer per subscriber'], 2, 'Then a slow one only fills its own queue.']],
  cheat: ['Five questions: invariant, atomic step, overload, end, errors.', 'LRU: `LinkedHashMap(cap, 0.75f, true)` + one lock; get is a write.', 'Miss: put a future in under the lock, load outside, remove it on failure.', 'Token bucket: record (tokens, time) updated with `compute`; inject `nanoTime`.', 'Pool: bounded `BlockingQueue`, try/catch around run, poison pills at the end.', 'Check “open” and insert under the same lock.', 'Logger: level first, `Supplier` text, one writer, empty the queue on close.', 'Pub-sub: one queue per subscriber; never call foreign code under a lock.'],
}),
};
