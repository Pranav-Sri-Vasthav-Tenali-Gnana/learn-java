import { lesson } from '../mk.js';
export default {
'solid': lesson({
  min: 22,
  learn: ['State each of the five principles in one precise sentence', 'Split a class by its reasons to change, not by its number of lines', 'Extend behaviour without editing code that works, and know the price', 'Detect violations of Liskov by contract, not only by compiler errors', 'Cut interfaces for the caller and point dependencies at abstractions', 'Judge when a principle is applied too far'],
  met: ['Reasons to change', 'Files edited', 'Can be tested alone'],
  boxes: [['client', 'Client', 'user', 'uses an abstraction'], ['policy', 'Business rule', 'brain', 'high level'], ['iface', 'Interface', 'layers', 'owned by the rule'], ['detail', 'Detail', 'gear', 'SQL, mail, HTTP']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'S O L I D', c: ['Single responsibility', 'Open/closed', 'Liskov', 'Interface segregation', 'Dependency inversion'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why does a new e-mail text break the payroll?',
      p: ['`class Employee` calculates the salary, saves itself in the database and creates an HTML report. Three departments send change requests. The HR team wants another report, a developer changes a shared helper method `hours()`, and the next salaries are wrong. Nobody had wanted to touch the payroll. The code was correct in every line; its **structure** was the bug.',
        '**SOLID** is a set of five principles about structure, collected by Robert C. Martin around the year 2000; Michael Feathers later found the acronym. They all serve the same aim: a change should be possible in *one* place, without fear for the others. They are not laws. Each has a price, and an interviewer likes to hear both sides.'],
      c: ['key', 'SOLID is about change: which code must I touch, and what can break when I do?'], bad: ['policy', 'detail'], f: [['detail', 'policy', 'bad', 'HTML change breaks salary']], note: 'class Employee { int salary(); void save(); String htmlReport(); private int hours(); }', m: ['3', '1 for everything', 'no'], hub: [['sys', 'solid-principles'], ['py', 'composition-solid']] },
    { tag: 'THEORY', n: 'S', h: 'Single Responsibility: one reason to change',
      p: ['The common version “a class should do only one thing” is too vague; one can always argue about what one thing is. Martin’s wording is better: *a module should have one, and only one, reason to change*, and later: it should be responsible to **one actor**, one group of people who request changes. In `Employee` there were three: finance, HR, and database administration.',
        'So the question is not “how many methods?”, but “**who** calls when this must change?”. `String` has over a hundred methods and one responsibility. A class of 40 lines that reads a CSV file and also calculates tax has two. The opposite of a violation is **cohesion**: the methods use the same fields and change together.'],
      c: ['key', 'Do not ask how much a class does. Ask who could demand a change.'], on: ['policy'], dim: ['detail'], note: 'Finance → SalaryCalculator     HR → EmployeeReport     DBA → EmployeeRepository', m: ['1', '1', 'yes'] },
    { tag: 'SOLUTION', n: 'S in code', h: 'Splitting, and where to stop',
      p: ['`record Employee(String name, int rate, int hours)` holds the data. `SalaryCalculator`, `EmployeeReport` and `EmployeeRepository` each get one job. If callers now have to deal with three classes, an `EmployeeService` coordinates them, a facade. The helper `hours()` is **duplicated** if finance and HR mean different things by it: overtime counts for one and not for the other. Equal text is not always equal knowledge.',
        'The exaggeration is called *class explosion*: `NameValidator`, `NameFormatter` and `NameTrimmer` with one method each. To follow one case of use you open fourteen files. A useful signal for splitting is the constructor. With seven injected dependencies, of which each method uses two, there are probably three classes in it. A signal for joining: two classes that are always changed in the same commit.'],
      c: ['tip', 'Files that always change together belong together. Files that change for different people do not.'], on: ['policy', 'detail'], note: 'new OrderService(repo, mail, pdf, tax, stock, audit, clock)   // each method uses two of the seven', m: ['1 each', '1', 'yes'] },
    { tag: 'THEORY', n: 'O', h: 'Open/Closed: extend without editing',
      p: ['Bertrand Meyer, 1988: *software entities should be open for extension, but closed for modification*. Meyer thought of inheritance; today we mean **abstractions**. If `DiscountService` contains a `switch` over customer types, each new type opens tested code. If it works through a `List<DiscountRule>`, a new rule is a new class, and Spring puts it into the list.',
        'The principle needs a decision about **which direction** is open. A list of rules is open for new rules, but not for a rule that needs two passes. No class can be closed against every change. The practical method: write the simple code first. When the second change of the same kind arrives, introduce the abstraction at precisely this point. Then you know the axis, instead of guessing it.'],
      c: ['key', 'You can be closed only against the kinds of change that you have foreseen. Wait for the second one.'], on: ['client', 'iface'], f: [['client', 'iface', 'good', 'for (rule : rules)']], note: 'interface DiscountRule { int discount(Order o); }   class Pricing { Pricing(List<DiscountRule> rules) … }', m: ['1', '1 new file', 'yes'] },
    { tag: 'TRADE-OFF', n: 'O and sealed', h: 'Does a `switch` over a sealed type violate the principle?',
      p: ['At first sight yes: a new type means editing every `switch`. But the compiler lists all the places, and forgetting one is impossible. For a **closed** set of types with many operations this is the better design, and new *operations* are possible without touching a type. The principle is satisfied, only along the other axis (the expression problem from the Visitor lesson).',
        'The dangerous form is the `switch` with `default` over strings or an enum that is open in reality, in five places. There a new value falls silently into `default`. So distinguish: is it a set that others should extend (plugins, payment methods)? Then an interface. Is it a set that you control completely (states of an order, nodes of a tree)? Then sealed and `switch`.'],
      table: [['', 'Interface + classes', 'Sealed + `switch`'], ['New type', '1 new class', 'edit all switches, compiler helps'], ['New operation', 'edit all classes', '1 new method'], ['Fits', 'plugins, strategies', 'states, messages, trees']],
      c: ['tip', 'Open set: interface. Closed set: sealed type and an exhaustive `switch` without `default`.'], on: ['iface', 'client'], v: 'Java 21', note: 'sealed interface Payment permits Card, Invoice, Wallet {}', m: ['1', 'n, but found by javac', 'yes'] },
    { tag: 'THEORY', n: 'L', h: 'Liskov: a subtype keeps the promises of its supertype',
      p: ['Barbara Liskov, 1987, in simple words: *wherever an object of type T is expected, an object of a subtype S must be usable without the program noticing any wrong behaviour*. Java checks the **signature**. The principle is about the **behaviour**: a method may demand no more than the supertype (preconditions) and may deliver no less (postconditions), and invariants remain.',
        'Compilation says nothing about this. `class ReadOnlyList extends ArrayList` that throws in `add` compiles perfectly and breaks every method that takes a `List` and adds something. The JDK itself has this sin: `List.of(1).add(2)` throws `UnsupportedOperationException`. It is documented as an “optional operation”, which makes it legal but not pretty.'],
      c: ['key', 'Demand no more, deliver no less, keep the invariants. The compiler checks none of these.'], on: ['iface', 'detail'], f: [['detail', 'iface', 'good', 'keeps the contract']], note: 'void fill(List<Integer> l) { l.add(1); }   fill(List.of())  → UnsupportedOperationException', m: ['1', '0', 'yes'] },
    { tag: 'CASE', n: 'Square', h: 'The square that is not a rectangle',
      p: ['Mathematically each square is a rectangle. In code, `class Square extends Rectangle` must override `setWidth` so that the height changes as well. A caller writes `r.setWidth(5); r.setHeight(4); assert r.area() == 20;` and gets 16. The caller relied on something that `Rectangle` had promised implicitly: the two sides are independent.',
        'The lesson: “is a” in language is not enough; what counts is “**behaves like**”. The problem vanishes as soon as the objects are **immutable**: `record Rectangle(int w, int h)` and `record Square(int side)`, both with `area()` through `interface Shape`. Without setters there is no promise to break. Other classics are the penguin with `fly()` and `java.util.Stack extends Vector`, which allows `add(0, x)` at the bottom of the stack.'],
      c: ['warn', 'Mutable subtypes break promises most easily. Immutable records avoid the square problem.'], bad: ['detail'], on: ['client'], o: { mem: { c: ['setWidth(5) → 5 × 5', 'setHeight(4) → 4 × 4', 'area = 16, expected 20'], hl: [2] } }, note: 'Rectangle r = new Square();  r.setWidth(5);  r.setHeight(4);  r.area()  → 16', m: ['1', '0', 'fails for the subtype'] },
    { tag: 'CONCEPT', n: 'L in practice', h: 'How to find Liskov violations',
      p: ['Four signs. A method throws `UnsupportedOperationException` or does nothing. A caller asks `instanceof` for a certain subtype and treats it specially. An override tightens the conditions: the supertype accepts `null` or 0, the subtype throws. An override changes the meaning: `equals` in a subclass that is no longer symmetric is the most famous case.',
        'The best tool is a **contract test**: an abstract test class or a parameterised test with all rules of the interface, executed for every implementation. “`add` then `contains` is true”, “`size` never negative”. Whoever writes a new implementation inherits the tests. Exceptions belong to the contract too: the compiler forbids new checked exceptions in an override, but new unchecked ones slip through.'],
      c: ['tip', 'Write one contract test per interface and run it against every implementation.'], on: ['iface', 'detail'], note: 'for (Stack s : List.of(new ArrayStack(), new LinkedStack())) { s.push(1); check(s.pop() == 1); }', m: ['1', '0', 'one test for all'] },
    { tag: 'THEORY', n: 'I', h: 'Interface Segregation: small interfaces for the caller',
      p: ['*Clients should not be forced to depend on methods they do not use.* An interface `Machine { print(); scan(); fax(); staple(); }` forces the simple printer to implement `fax()`, which it answers with an exception, and so a Liskov violation follows. And whoever only prints depends on the signature of `fax`: if it changes, he must recompile.',
        'The cure is **role interfaces**: `Printer`, `Scanner`. A multifunction device implements both, `class Office implements Printer, Scanner`. Cut from the point of view of the **caller**, not of the implementation: what does this method need? `void export(Iterable<Row> rows)` asks for less than `List<Row>`, so more callers can use it. `AutoCloseable`, `Comparable` and `Runnable` show how small a good interface can be.'],
      c: ['key', 'Cut interfaces by what a caller needs, not by what a class can do.'], on: ['client', 'iface'], f: [['client', 'iface', 'good', 'print() only']], note: 'interface Printer { void print(Doc d); }   interface Scanner { Doc scan(); }   class Office implements Printer, Scanner', m: ['1', '1', 'fake with 1 method'] },
    { tag: 'THEORY', n: 'D', h: 'Dependency Inversion: the rule owns the interface',
      p: ['Two sentences: *high-level modules should not depend on low-level modules; both should depend on abstractions. Abstractions should not depend on details; details should depend on abstractions.* `OrderService` with `new SmtpMailer()` in it cannot be tested without a mail server, and the business rule must be recompiled if the mail library changes.',
        'The step that is overlooked is **who owns the interface**. If `Notifier` lies in the package of the mail library, the arrow still points from the rule to the detail. It has to lie next to `OrderService` and speak its language: `orderShipped(Order o)`, not `send(String to, String subject, String mime)`. Then the mail module depends on the business module. That turned arrow is the “inversion”.'],
      c: ['key', 'The interface belongs to the module that needs it. That is what turns the arrow round.'], on: ['policy', 'iface', 'detail'], f: [['policy', 'iface', 'good', 'uses'], ['detail', 'iface', 'good', 'implements']], note: 'package shop.order;  class OrderService { OrderService(Notifier n) … }   interface Notifier { void orderShipped(Order o); }', m: ['1', '1', 'yes, with a fake'] },
    { tag: 'CONCEPT', n: 'DIP, DI, IoC', h: 'Three abbreviations that are often confused',
      p: ['**DIP** is a principle about the direction of dependencies in the source code. **DI**, dependency injection, is a technique: an object gets its collaborators from outside, best through the constructor. **IoC**, inversion of control, is the general idea that a framework calls your code. The **IoC container** of Spring performs DI, and DI makes DIP comfortable.',
        'They are independent of each other. `new OrderService(new SmtpMailer())` in `main` is DI without a container. A constructor that takes the concrete `SmtpMailer` is DI **without** DIP. And you need no interface for everything: `String`, `ArrayList` or a stable class of your own without side effects may be used directly. DIP is for **volatile** things: databases, clocks, networks, random numbers.'],
      table: [['Term', 'Kind', 'Example'], ['DIP', 'principle', 'rule owns the interface `Notifier`'], ['DI', 'technique', 'constructor parameter'], ['IoC', 'idea', 'framework calls your method'], ['Spring container', 'tool', 'creates and injects beans']],
      c: ['tip', 'Injecting `java.time.Clock` is a small, perfect example of dependency inversion.'], on: ['policy', 'iface'], note: 'new OrderService(repo, Clock.fixed(instant, ZoneOffset.UTC))   // testable time', m: ['1', '1', 'yes'] },
    { tag: 'CASE', n: 'Together', h: 'One refactoring, five principles',
      p: ['The start: `OrderService.checkout` with a `switch` over customer type, a `new MySqlConnection()` and a `new SmtpMailer()`. Step one, **S**: calculating, saving and notifying become separate classes. Step two, **D**: `Orders` and `Notifier` become interfaces in the package of the service and are passed to the constructor.',
        'Step three, **O**: the `switch` becomes a list of `DiscountRule`s. Step four, **I**: `Notifier` has the one method the service needs, not the twelve of the mail library. Step five, **L**: a contract test makes sure that each rule returns between 0 and the price. The code tab contains the result: a test runs without database and mail, and a new discount does not touch `checkout`.'],
      c: ['key', 'The principles support each other: small interfaces make inversion cheap, contracts make extension safe.'], on: ['client', 'policy', 'iface', 'detail'], f: [['client', 'policy', 'good', 'checkout'], ['policy', 'iface', 'good', ''], ['detail', 'iface', 'good', '']], note: 'new Checkout(List.of(loyalty, bulk), orders::add, o -> sent.add(o.id()))', m: ['1 each', '1 new', 'yes'] },
    { tag: 'TRADE-OFF', n: 'Too much', h: 'SOLID taken too far',
      p: ['A program for converting two file formats has 31 classes, 14 interfaces with one implementation each, and a factory for the factories. Every principle is obeyed, and nobody finds the line in which the conversion happens. The principles reduce the cost of **change**, and they pay with the cost of **reading**. If nothing changes, you have only paid.',
        'Other critics are worth knowing. “Single responsibility” gives no measure. Many small classes move the complexity into their connections. And performance-critical code sometimes wants data together that the principles would separate. A sound order is: make it work and readable, write tests, then apply a principle where a real change hurt. YAGNI is the counterweight to O and D.'],
      c: ['warn', 'An interface with one implementation and no test double is usually only one more file.'], bad: ['iface'], on: ['policy'], note: 'Converter → ConverterImpl → AbstractConverterFactory → ConverterFactoryProvider', m: ['31 classes', '5 per change', 'yes, but why?'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Answering well',
      p: ['The weak answer recites five definitions. The strong one gives, for each letter, **a violation, its consequence and the repair**, ideally from one continuous example. For L prepare something else than square and rectangle, for instance `java.sql.Timestamp` and `java.util.Date`: `date.equals(timestamp)` and the reverse may give different results, and the documentation itself advises against treating one as the other.',
        'Popular follow-ups: Difference between DIP and DI? Is `List.of` a violation of Liskov? Which principle does `@Transactional` serve (S: the transaction logic is separated)? Does the Singleton pattern violate SOLID (S, because it manages its own lifetime, and D, because callers depend on a concrete class)? Which is the most important for you, and why?'],
      c: ['tip', 'Per letter: violation, consequence, repair. Forget about reciting.'], on: ['client', 'policy', 'iface', 'detail'], note: 'S: 3 actors   O: switch → list   L: Timestamp vs Date   I: fax()   D: new SmtpMailer()', m: ['1', '1', 'yes'] },
    { tag: 'RECAP', n: 'Rules', h: 'SOLID: the rules to remember',
      p: ['Separate what changes for different people. Extend through abstractions where change really occurs. Keep promises in subtypes. Offer callers narrow interfaces. Let details depend on rules.',
        'If a principle makes code harder to read and no change becomes easier, leave it. They are tools for a purpose.'],
      table: [['Letter', 'One sentence', 'Sign of violation'], ['S', 'one actor, one reason to change', 'unrelated change breaks it'], ['O', 'new behaviour = new code', 'same `switch` in many places'], ['L', 'subtypes keep the contract', '`UnsupportedOperationException`, `instanceof`'], ['I', 'no unused methods for clients', 'empty implementations'], ['D', 'rules own the interfaces', '`new` of a database in a service']],
      c: ['key', 'S and I cut, O and D connect, L keeps the connection honest.'], on: ['client', 'policy', 'iface', 'detail'], note: 'change in one place, without fear for the others', m: ['1', '1', 'yes'] },
  ],
  code: { title: 'JAVA', name: 'CheckoutDemo.java', note: 'The refactored checkout: small roles, injected details, rules as a list, and a contract check.', src: `import java.util.*;

record Order(String id, String customer, int cents, int items) {}

interface DiscountRule { int discount(Order o); }            // O: new rule = new class or lambda
interface Orders       { void save(Order o); }               // D: owned by the business code
interface Notifier     { void orderPlaced(Order o); }        // I: the one method that is needed

class Pricing {                                              // S: only calculates
    private final List<DiscountRule> rules;
    Pricing(List<DiscountRule> rules) { this.rules = List.copyOf(rules); }

    int price(Order o) {
        int best = 0;
        for (DiscountRule r : rules) {
            int d = r.discount(o);
            if (d < 0 || d > o.cents())                      // L: every rule must keep the contract
                throw new IllegalStateException("rule broke the contract: " + d + " for " + o.cents());
            best = Math.max(best, d);
        }
        return o.cents() - best;
    }
}
class Checkout {                                             // S: only coordinates
    private final Pricing pricing; private final Orders orders; private final Notifier notifier;
    Checkout(Pricing p, Orders o, Notifier n) { pricing = p; orders = o; notifier = n; }

    int place(Order o) {
        int toPay = pricing.price(o);
        orders.save(o);
        notifier.orderPlaced(o);
        return toPay;
    }
}

public class CheckoutDemo {
    public static void main(String[] args) {
        DiscountRule loyalty = o -> o.customer().equals("Ana") ? o.cents() / 10 : 0;
        DiscountRule bulk = o -> o.items() >= 10 ? 500 : 0;
        List<Order> saved = new ArrayList<>();               // a database for the test
        Checkout shop = new Checkout(new Pricing(List.of(loyalty, bulk)), saved::add,
                o -> System.out.println("  mail for " + o.id()));

        System.out.println("Ana, 1 item:   " + shop.place(new Order("o1", "Ana", 10_000, 1)));
        System.out.println("Ben, 12 items: " + shop.place(new Order("o2", "Ben", 3_000, 12)));
        System.out.println("saved: " + saved.size());
        try { shop.place(new Order("o3", "Ben", 300, 10)); }
        catch (IllegalStateException e) { System.out.println(e.getMessage() + ", saved: " + saved.size()); }
    }
}
`, out: `  mail for o1
Ana, 1 item:   9000
  mail for o2
Ben, 12 items: 2500
saved: 2
rule broke the contract: 500 for 300, saved: 2` },
  codes: [{ title: 'JAVA', name: 'Liskov.java', note: 'Contracts that compile and still break: the square, the JDK list, Stack, Date and Timestamp.', src: `import java.util.*;

class Rectangle {
    protected int w, h;
    void setWidth(int w)  { this.w = w; }
    void setHeight(int h) { this.h = h; }
    int area() { return w * h; }
}
class Square extends Rectangle {
    @Override void setWidth(int w)  { this.w = this.h = w; }
    @Override void setHeight(int h) { this.w = this.h = h; }
}
interface Shape { int area(); }
record Rect(int w, int h) implements Shape { public int area() { return w * h; } }
record Sq(int side) implements Shape { public int area() { return side * side; } }

public class Liskov {
    static int stretch(Rectangle r) { r.setWidth(5); r.setHeight(4); return r.area(); }

    static String canAdd(List<Integer> l) {
        try { l.add(1); return "ok"; } catch (UnsupportedOperationException e) { return "refused"; }
    }
    public static void main(String[] args) {
        System.out.println("rectangle " + stretch(new Rectangle()) + ", square " + stretch(new Square()));
        System.out.println("immutable: " + new Rect(5, 4).area() + ", " + new Sq(4).area());

        System.out.println("ArrayList " + canAdd(new ArrayList<>()) + ", List.of " + canAdd(List.of())
                + ", Arrays.asList " + canAdd(Arrays.asList(1, 2)));

        Stack<String> stack = new Stack<>();                 // Stack extends Vector
        stack.push("a"); stack.push("b");
        stack.add(0, "smuggled in at the bottom");
        System.out.println("stack size " + stack.size() + ", first: " + stack.firstElement());

        Date date = new Date(1_000);
        java.sql.Timestamp ts = new java.sql.Timestamp(1_000);
        System.out.println("date.equals(ts) " + date.equals(ts) + ", ts.equals(date) " + ts.equals(date));
    }
}
`, out: `rectangle 20, square 16
immutable: 20, 16
ArrayList ok, List.of refused, Arrays.asList refused
stack size 3, first: smuggled in at the bottom
date.equals(ts) true, ts.equals(date) false` }],
  quiz: [['What does Single Responsibility mean precisely?', ['A class has one method', 'A module has one reason to change, one actor', 'A class has fewer than 100 lines'], 1, 'The question is who can demand a change.'], ['Which code violates Liskov although it compiles?', ['A subclass that throws in an inherited method', 'A class without an interface', 'A final class'], 0, 'The caller relies on the contract of the supertype.'], ['Where does the interface belong according to Dependency Inversion?', ['To the library that implements it', 'Into a common utils package', 'To the module that uses it'], 2, 'Only then does the detail depend on the rule.']],
  cheat: ['S: one actor, one reason to change; measure cohesion, not lines.', 'O: extend by new code; choose the axis after the second change.', 'L: demand no more, deliver no less; the compiler does not check it.', 'I: role interfaces cut for the caller.', 'D: the high-level module owns the interface; details implement it.', 'DIP = principle, DI = technique, IoC = idea.', 'Closed set: sealed + `switch`. Open set: interface.', 'Violations in the JDK: `List.of().add`, `Stack extends Vector`, `Timestamp`/`Date`.', 'Counterweight: YAGNI.'],
}),
'design-principles': lesson({
  min: 22,
  learn: ['Apply DRY to knowledge and leave accidental similarity alone', 'Use KISS and YAGNI to argue against speculative code', 'Measure a design by coupling and cohesion', 'Follow Tell-Don’t-Ask and the Law of Demeter without exaggerating them', 'Use the most important items of Effective Java in daily code', 'Fail fast and make illegal states impossible to express'],
  met: ['Places to change', 'Dependencies', 'Bugs found'],
  boxes: [['know', 'Knowledge', 'brain', 'rule, formula, format'], ['a', 'Module A', 'gear', 'uses the rule'], ['b', 'Module B', 'chart', 'uses the rule'], ['caller', 'Caller', 'user', 'should need to know little']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'PRINCIPLES', c: ['DRY', 'KISS', 'YAGNI', 'SoC', 'Demeter', 'Fail fast'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'What makes one of two correct programs better?',
      p: ['Two programs pass the same tests. In one, a changed VAT rate is a single line; in the other it is a search through 14 files, two of which are overlooked. Both are correct today. The difference shows only at the **next change**, and most of the cost of software arises after the first release.',
        'Design principles are experience in short form, about precisely this difference. They are not laws of nature, and they **contradict each other**: whoever removes each repetition (DRY) creates coupling; whoever keeps everything simple (KISS) sometimes repeats himself. The skill is not in knowing the abbreviations but in weighing them in a given case and being able to say why.'],
      c: ['key', 'Principles are arguments about the cost of the next change. They have to be weighed against each other.'], bad: ['a', 'b'], dim: ['know'], note: 'price * 1.19   // in 14 files', m: ['14', '–', '2 overlooked'], hub: [['sys', 'oop-principles']] },
    { tag: 'THEORY', n: 'DRY', h: 'DRY is about knowledge, not about text',
      p: ['Hunt and Thomas, *The Pragmatic Programmer*, 1999: *every piece of knowledge must have a single, unambiguous, authoritative representation within a system*. Knowledge is a tax rate, a password rule, a file format. If it stands in Java, in JavaScript, in SQL and in the documentation, there are four copies, even though no line looks like another.',
        'Repetition of knowledge is dangerous because the copies drift apart. The cure depends on the kind: a constant or method within a program; a `Money` or `EmailAddress` type for a rule on a value; **generation** across borders, for example a client from the OpenAPI file. Tests are an exception. There a little repetition is welcome, for a test must be readable without jumping around.'],
      c: ['key', 'Ask: if this rule changes, how many places must I find?'], on: ['know', 'a', 'b'], f: [['a', 'know', 'good', 'asks'], ['b', 'know', 'good', 'asks']], note: 'record EmailAddress(String value) { EmailAddress { if (!value.contains("@")) throw … } }', m: ['1', '2 → 1', '0'] },
    { tag: 'PROBLEM', n: 'False DRY', h: 'The wrong abstraction is more expensive than a copy',
      p: ['Two methods look the same: `validateCustomer` and `validateSupplier`. They are merged. Then suppliers get a tax number, customers a date of birth, and the common method receives `boolean isSupplier`. After a year it has six flags, and every change for one side endangers the other. The two pieces of text were equal **by coincidence**; the knowledge behind them was different from the start.',
        'Sandi Metz: *duplication is far cheaper than the wrong abstraction*. A handy rule is the **rule of three**: tolerate the second copy, abstract at the third, because only then do you see what is really common. And the way back is allowed: copy the common method into both callers, delete the branches that do not apply, and look at what remains.'],
      c: ['warn', 'A boolean parameter that switches between two callers is the sign of a wrong abstraction.'], bad: ['know'], on: ['a', 'b'], f: [['a', 'know', 'bad', 'isSupplier=false'], ['b', 'know', 'bad', 'isSupplier=true']], note: 'validate(p, true, false, false, true)   // which one was that again?', m: ['1', '6 flags', 'both sides'] },
    { tag: 'THEORY', n: 'KISS & YAGNI', h: 'KISS and YAGNI: do not pay for what might be',
      p: ['**KISS**, *keep it simple*: among two solutions that fulfil the requirement, take the one with fewer parts. Simple does not mean short. A regular expression of 90 characters is short, five `if`s with names are simple. **YAGNI**, *you aren’t gonna need it*, comes from Extreme Programming: do not build a function before it is needed.',
        'Speculative code costs four times: building it, carrying it through each change, understanding it, and the delay of what is needed now. And the guess is usually wrong. YAGNI concerns **functions**, not quality: tests, clear names and small methods are needed from the first day, since they keep later changes cheap. Decisions that are hard to reverse, such as a public API, an ID format or a database schema, deserve thinking ahead.'],
      c: ['key', 'YAGNI is only affordable if the code is easy to change later. Tests make that possible.'], on: ['caller'], dim: ['b'], note: 'interface StorageProviderFactory   // “in case we change the database one day”', m: ['1', '0 unused', '0'] },
    { tag: 'THEORY', n: 'Coupling', h: 'Coupling and cohesion: the two measures behind everything',
      p: ['**Coupling** says how much one module must know about another; **cohesion** how closely the parts of a module belong together. Wanted: low coupling, high cohesion. Larry Constantine described this in the late 1960s, and most later principles are variations of it. The types of coupling differ in strength: a common global variable is worse than a shared data structure, and that is worse than a parameter.',
        'You can measure it. Take the Git history: which files are often changed **in the same commit** although they are in different modules? This hidden coupling appears in no import. For cohesion look at the fields: if half the methods use fields a and b and the other half c and d, two classes live in one house. The package `util` is the extreme case; its content has in common only that nobody knew where to put it.'],
      table: [['Coupling through', 'Strength'], ['global variable, static state', 'very strong'], ['inheritance', 'strong'], ['shared mutable object', 'strong'], ['interface, parameter', 'weak'], ['event', 'very weak, but invisible']],
      c: ['tip', 'Files that always change together but live apart: move them together.'], on: ['a', 'b'], f: [['a', 'b', 'good', 'small interface']], note: 'git log --name-only   → which files always appear together?', m: ['1', 'few', '–'] },
    { tag: 'CONCEPT', n: 'Separation', h: 'Separation of concerns, and where mixing hides',
      p: ['Dijkstra coined the term in 1974: look at one aspect at a time. In Java programs the most frequent mixture is **deciding and doing** in one method: it reads a file, calculates and sends a mail. To test the calculation, you need the file and the mail server.',
        'The pattern *functional core, imperative shell* separates it: a pure function receives data and returns a **decision** as a value, for example `List<Reminder> due(List<Invoice> all, LocalDate today)`. A thin shell loads, calls and sends. The core contains nearly all the logic and is tested without mocks, in milliseconds. Note `today` as a parameter: a hidden `LocalDate.now()` is a concern as well.'],
      c: ['key', 'Separate deciding from doing. The decision becomes a pure function that is easy to test.'], on: ['know', 'caller'], note: 'var due = Reminders.due(repo.all(), LocalDate.now(clock));   due.forEach(mailer::send);', m: ['1', '0 in the core', 'by simple tests'] },
    { tag: 'CONCEPT', n: 'Tell, don’t ask', h: 'Tell, don’t ask',
      p: ['Asking: `if (account.getBalance() >= amount) account.setBalance(account.getBalance() - amount);`. The rule is with the caller, and each caller must know it. Telling: `account.withdraw(amount)`. The object that has the data makes the decision, and nobody can forget it.',
        'It is the core of object orientation, **encapsulation**: not “private fields with getters”, but “the object protects its rules”. The IDE’s button “generate getters and setters” destroys that with one click. There are limits. For display you need to ask, and objects that are pure data (records, DTOs) have nothing to be told. The rule applies when the answer to the question leads to a **change of the same object**.'],
      c: ['key', 'If you ask an object for data in order to change that object, the method belongs into the object.'], on: ['know', 'caller'], bad: [], f: [['caller', 'know', 'good', 'withdraw(50)']], note: 'account.withdraw(50)   ✓     if (account.getBalance() >= 50) account.setBalance(…)   ✗', m: ['1', '1 method', 'at the source'] },
    { tag: 'CONCEPT', n: 'Demeter', h: 'The Law of Demeter: talk to friends, not to strangers',
      p: ['`order.getCustomer().getAddress().getCity().getZip()` ties the caller to four classes and their relations. If the address moves to the contract, this line breaks, and with it all similar ones. The rule (Northeastern University, 1987): a method calls only methods of `this`, its fields, its parameters and objects it has created itself. Better: `order.shippingZip()`.',
        'It is not about counting dots. `list.stream().filter(…).map(…).toList()` has many dots and one type, and a fluent builder too. For **data structures** the rule does not apply either: records nested in each other are meant to be read, and patterns such as `case Order(Customer(Address(var zip)))` do exactly that. Taken to extremes the rule fills classes with dozens of methods that only pass on.'],
      c: ['warn', 'Do not count dots. The question is how many foreign structures the line knows.'], bad: ['caller'], on: ['a'], f: [['caller', 'a', 'bad', 'getCustomer().getAddress()…']], note: 'order.getCustomer().getAddress().getZip()   →   order.shippingZip()', m: ['1', '4 → 1', '–'] },
    { tag: 'CONCEPT', n: 'Fail fast', h: 'Fail fast, and make illegal states impossible',
      p: ['An error should be noticed where it arises. `Objects.requireNonNull(customer, "customer")` in the constructor points to the guilty caller; without it, a `NullPointerException` appears three days later in the nightly job. Validate at the **border** of the system, then trust inside. A `catch (Exception e) {}` is the opposite: it moves the problem to a place where nobody can find it.',
        'Better still than checking is a type that **cannot be wrong**. `record Percent(int value)` with a check in the compact constructor is valid wherever it appears. `transfer(AccountId from, AccountId to, Money amount)` cannot be called with a customer number. An enum has no value “Montag”. The order of preference: the compiler finds it, the constructor finds it, the test finds it, the customer finds it.'],
      c: ['key', 'Parse, don’t validate: turn raw input into a type that is always valid.'], on: ['know', 'caller'], v: 'Java 16', note: 'record Percent(int value) { Percent { if (value < 0 || value > 100) throw new IllegalArgumentException("" + value); } }', m: ['1', '–', 'by the compiler'] },
    { tag: 'CASE', n: 'Effective Java 1', h: 'Effective Java: creating objects and classes',
      p: ['Joshua Bloch’s book (third edition 2018, 90 items) is the source of many interview questions. On creation: **static factories** rather than constructors (item 1), a **builder** for many parameters (2), an enum for singletons (3), dependency injection rather than fixed resources (5), `try`-with-resources (9).',
        'On classes: **minimise accessibility** (15), **minimise mutability** (17), **favour composition over inheritance** (18), design for inheritance or prohibit it (19). Item 18 has the well-known example: an `InstrumentedHashSet` that counts insertions counts each element twice in `addAll`, because `HashSet.addAll` calls `add` internally. A wrapper with a field `Set<E>` does not have the problem. The code tab shows both.'],
      c: ['tip', 'Items 1, 2, 17, 18 and 49 cover the majority of interview questions about this book.'], on: ['know', 'a'], table: [['Item', 'Advice'], ['1', 'static factory methods instead of constructors'], ['2', 'builder for many parameters'], ['15', 'as little access as possible'], ['17', 'immutable if possible'], ['18', 'composition over inheritance']], note: 'class CountingSet<E> { private final Set<E> set; … }   // has-a, not is-a', m: ['1', 'less', 'double count'], hub: [['py', 'composition-solid']] },
    { tag: 'CASE', n: 'Effective Java 2', h: 'Effective Java: methods and daily code',
      p: ['**Obey the contract of `equals` and always override `hashCode`** (10, 11). **Refer to objects by their interfaces** (64): `List<String> l = new ArrayList<>()`. **Check parameters** (49), make **defensive copies** (50): a constructor that stores a passed `List` or `Date` can be changed from outside; `List.copyOf` solves it. **Return empty collections, not null** (54), use `Optional` sparingly and only as a return type (55).',
        '**Prefer enums to `int` constants** (34), **lists to arrays** (28), **exceptions only for exceptional cases** (69), and **optimise judiciously** (67): first measure, then change. Do not use `float` and `double` for money (60). What has changed since 2018: records take over items 10 to 12 for data classes, sealed types and patterns replace a number of visitor and tag constructions.'],
      c: ['key', '`List.copyOf(list)` in the constructor and a record for data already cover several items.'], on: ['a', 'b'], v: 'Java 16', table: [['Item', 'Advice'], ['10, 11', '`equals` with `hashCode`'], ['34', 'enums instead of `int`'], ['50', 'defensive copies'], ['54', 'empty list instead of `null`'], ['60', 'no `double` for money']], note: 'record Team(List<String> names) { Team { names = List.copyOf(names); } }', m: ['1', '–', 'aliasing'] },
    { tag: 'CONCEPT', n: 'Surprise', h: 'Least surprise, and command-query separation',
      p: ['A method should do what its name promises, and **nothing else**. `getUser()` that creates a user if there is none surprises. `isValid()` that changes a field surprises even more, above all in the debugger, which calls it for display. Bertrand Meyer’s **command-query separation**: a method either answers a question or changes something, not both.',
        'Known exceptions are allowed: `Iterator.next()`, `Queue.poll()`, `Map.put()` returning the old value, or `computeIfAbsent`. They exist since an atomic operation needs both. Names help: `find…` may find nothing (returns `Optional`), `get…` throws if it is missing, `create…` creates. If a team follows such a convention throughout, nobody needs to look into the implementation.'],
      c: ['tip', 'A query without side effects can be called twice, logged and reordered. That is worth a lot.'], on: ['caller', 'a'], note: 'Optional<User> findUser(id)  ·  User getUser(id) throws …  ·  User createUser(data)', m: ['1', '–', 'in the review'] },
    { tag: 'TRADE-OFF', n: 'Conflicts', h: 'When principles contradict each other',
      p: ['**DRY against low coupling**: two microservices share a library with common DTOs. Now both have to be released together. Between services a copy is often the better choice. **KISS against O/D from SOLID**: an interface for each class or none at all? **Demeter against simple data**: forwarding methods or a chain of record accessors?',
        'Decide by three questions. How likely is the change, really? How expensive is it if I decide wrongly, can I turn back? Who will read this code? Within a class repetition is cheap to remove, so remove it. Across teams coupling is expensive, so accept repetition. Kent Beck’s order for simple design is a good compass: *passes the tests, reveals intention, no duplication, fewest elements*.'],
      table: [['Situation', 'Prefer'], ['same class, same team', 'DRY'], ['two services, two teams', 'low coupling, a copy'], ['decision easy to reverse', 'YAGNI'], ['public API, schema', 'think ahead']],
      c: ['key', 'Reversible decisions: simple and quick. Irreversible ones: slow and thorough.'], on: ['know', 'a', 'b'], note: 'tests pass → intention clear → no duplication → fewest elements', m: ['depends', 'depends', '–'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Turning abbreviations into arguments',
      p: ['Do not only expand “DRY”. Say: “DRY is about knowledge; I once merged two validations that looked alike, and separated them again later”. For each principle prepare a **counter-example**: when did you deliberately repeat code, when did you build something in advance? People who can only name advantages have not yet paid the price.',
        'In a **code review** task proceed from large to small: does it work, are the borders covered, are the responsibilities separate, are names honest, is there repeated knowledge, and only then style. Favourite questions about Effective Java: why composition over inheritance (the `HashSet` example), how do you make a class immutable (final class, final private fields, no setters, defensive copies), why static factories?'],
      c: ['tip', 'For every principle: one example for it and one against it, from your own work.'], on: ['caller', 'know'], note: 'immutable = final class + private final fields + no setters + defensive copies', m: ['1', '–', '–'], hub: [['sys', 'lld-interview-framework']] },
    { tag: 'RECAP', n: 'Rules', h: 'Design principles: the rules to remember',
      p: ['One place per piece of knowledge, abstraction at the third occurrence. Simple first, nothing in advance, except where turning back is expensive. Low coupling, high cohesion.',
        'The object with the data decides. Errors show up early, best of all in the compiler. Methods do what they are called.'],
      table: [['Principle', 'In one sentence'], ['DRY', 'one representation per piece of knowledge'], ['KISS', 'fewest parts that do the job'], ['YAGNI', 'no function before it is needed'], ['Coupling / cohesion', 'know little of others, belong together inside'], ['Tell, don’t ask', 'the owner of the data decides'], ['Demeter', 'know few foreign structures'], ['Fail fast', 'error at the cause, not at the effect']],
      c: ['key', 'All of them answer the same question: how expensive is the next change?'], on: ['know', 'a', 'b', 'caller'], note: 'next change: one place, few dependencies, found early', m: ['1', 'few', 'early'] },
  ],
  code: { title: 'JAVA', name: 'Composition.java', note: 'Effective Java, item 18: inheritance counts twice, composition counts correctly.', src: `import java.util.*;

class CountingHashSet<E> extends HashSet<E> {                // is-a: depends on the inside of HashSet
    int added;
    @Override public boolean add(E e) { added++; return super.add(e); }
    @Override public boolean addAll(Collection<? extends E> c) {
        added += c.size();
        return super.addAll(c);                              // calls add() for each element!
    }
}

class CountingSet<E> {                                       // has-a: depends on the contract of Set only
    private final Set<E> set;
    private int added;
    CountingSet(Set<E> set) { this.set = set; }
    boolean add(E e) { added++; return set.add(e); }
    boolean addAll(Collection<? extends E> c) { added += c.size(); return set.addAll(c); }
    int added() { return added; }
    Set<E> view() { return Collections.unmodifiableSet(set); }
}

final class Team {                                           // immutable: final, private, copies
    private final List<String> names;
    Team(List<String> names) { this.names = List.copyOf(names); }
    List<String> names() { return names; }
    Team with(String name) {
        List<String> l = new ArrayList<>(names);
        l.add(name);
        return new Team(l);
    }
}

public class Composition {
    public static void main(String[] args) {
        CountingHashSet<String> bad = new CountingHashSet<>();
        bad.addAll(List.of("a", "b", "c"));
        System.out.println("inheritance: " + bad.added + " added, size " + bad.size());

        CountingSet<String> good = new CountingSet<>(new TreeSet<>());   // works with every Set
        good.addAll(List.of("c", "a", "b"));
        System.out.println("composition: " + good.added() + " added, " + good.view());

        List<String> names = new ArrayList<>(List.of("Ana"));
        Team team = new Team(names);
        names.add("intruder");                               // the defensive copy does not care
        Team bigger = team.with("Ben");
        System.out.println(team.names() + " " + bigger.names());
        try { team.names().add("x"); } catch (UnsupportedOperationException e) { System.out.println("no way in"); }
    }
}
`, out: `inheritance: 6 added, size 3
composition: 3 added, [a, b, c]
[Ana] [Ana, Ben]
no way in` },
  codes: [{ title: 'JAVA', name: 'CoreAndShell.java', note: 'Deciding and doing separated: the core is a pure function with the date as a parameter.', src: `import java.time.LocalDate;
import java.util.*;
import java.util.function.*;

record Percent(int value) {                                  // cannot be wrong anywhere
    Percent { if (value < 0 || value > 100) throw new IllegalArgumentException("percent " + value); }
    int of(int cents) { return cents * value / 100; }
}
record Invoice(String id, int cents, LocalDate due, boolean paid) {}
record Reminder(String id, int level, int fee) {}

class Reminders {                                            // functional core: no I/O, no clock
    private static final Percent FEE = new Percent(2);       // one place for the knowledge

    static List<Reminder> due(List<Invoice> all, LocalDate today) {
        List<Reminder> out = new ArrayList<>();
        for (Invoice i : all) {
            if (i.paid() || !i.due().isBefore(today)) continue;
            int level = i.due().plusDays(30).isBefore(today) ? 2 : 1;
            out.add(new Reminder(i.id(), level, level == 1 ? 0 : FEE.of(i.cents())));
        }
        return out;
    }
}

public class CoreAndShell {
    static void run(Supplier<List<Invoice>> load, Supplier<LocalDate> today, Consumer<Reminder> send) {
        Reminders.due(load.get(), today.get()).forEach(send);   // imperative shell: load, decide, do
    }
    public static void main(String[] args) {
        LocalDate day = LocalDate.of(2026, 3, 31);
        run(() -> List.of(
                new Invoice("A", 10_000, day.minusDays(31), false),
                new Invoice("B", 10_000, day.minusDays(30), false),
                new Invoice("C", 10_000, day, false),
                new Invoice("D", 10_000, day.minusDays(90), true)),
            () -> day,
            r -> System.out.println("send " + r));
        try { new Percent(120); } catch (IllegalArgumentException e) { System.out.println("rejected: " + e.getMessage()); }
    }
}
`, out: `send Reminder[id=A, level=2, fee=200]
send Reminder[id=B, level=1, fee=0]
rejected: percent 120` }],
  quiz: [['What must not be repeated according to DRY?', ['Lines of text', 'Pieces of knowledge', 'Method names'], 1, 'Equal text can express different knowledge.'], ['Which line violates Tell-Don’t-Ask?', ['`account.withdraw(50)`', '`if (a.getBalance() >= 50) a.setBalance(a.getBalance() - 50)`', '`list.stream().map(f).toList()`'], 1, 'The rule about the balance belongs into the account.'], ['When is thinking ahead worth more than YAGNI?', ['For decisions that are expensive to reverse', 'For every class', 'Never'], 0, 'Public APIs and database schemas, for example.']],
  cheat: ['DRY: one authoritative place per piece of knowledge; abstract at the third copy.', 'Wrong abstraction costs more than duplication; flags are the symptom.', 'YAGNI for functions, not for tests and quality.', 'Low coupling, high cohesion; look at files that change together.', 'Functional core, imperative shell: decide, then do.', 'Tell, don’t ask. Demeter is not dot counting.', 'Parse, don’t validate: types that are always valid.', 'Effective Java: static factories, builder, immutability, composition, defensive copies, no `double` for money.'],
}),
'code-smells-refactoring': lesson({
  min: 22,
  learn: ['Define refactoring precisely and separate it from adding features', 'Name the most important smells and the move that cures each', 'Work in small steps behind a safety net of characterization tests', 'Carry out Extract Method, Replace Conditional with Polymorphism and Introduce Parameter Object', 'Break dependencies in legacy code so that it can be tested', 'Decide when not to refactor'],
  met: ['Longest method', 'Parameters', 'Tests green'],
  boxes: [['smell', 'Smell', 'bug', 'a hint, not a proof'], ['net', 'Tests', 'shield', 'fix today’s behaviour'], ['move', 'Refactoring', 'gear', 'small named step'], ['clean', 'Result', 'sparkle', 'same behaviour, better form']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'LOOP', c: ['test green', 'one small step', 'test green', 'commit'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Changing code without changing what it does',
      p: ['A method `invoice()` has 180 lines, eight parameters and three levels of `if`. It works. Now a second currency is to be added, and nobody dares to touch it. The tempting solution is to rewrite it over the weekend. On Monday it is prettier, and two special cases that somebody had built in for a good reason in 2019 are missing.',
        '**Refactoring** is the other way. Martin Fowler’s definition: *a change made to the internal structure of software to make it easier to understand and cheaper to modify without changing its observable behavior*. It consists of many tiny steps, each of which leaves the program working. “We are refactoring, the system will be broken for three weeks” is a contradiction in terms.'],
      c: ['key', 'Refactoring = same behaviour, better structure, in steps so small that nothing breaks.'], bad: ['smell'], dim: ['move'], note: 'String invoice(String c, String a, double[] p, int[] q, boolean m, boolean x, String cur, int d) { … 180 lines }', m: ['180', '8', 'no tests'] },
    { tag: 'THEORY', n: 'Two hats', h: 'Theory: two hats, and never both at the same time',
      p: ['Kent Beck’s picture: you wear either the hat “**add a function**” (new tests, no restructuring) or the hat “**refactor**” (no new tests, no new behaviour). You may change hats every ten minutes, but if you do both in one step and a test turns red, you do not know which of the two was wrong.',
        'In practice this means separate commits: first “extract PriceCalculator, no change in behaviour”, then “add currency”. A reviewer can wave the first through and read the second carefully. Beck’s sentence for it: *make the change easy (warning: this may be hard), then make the easy change*. Refactoring thus has a purpose, the next change, and is not a ritual in itself.'],
      c: ['key', 'Make the change easy, then make the easy change. In two commits.'], on: ['net', 'move'], f: [['net', 'move', 'good', 'green'], ['move', 'net', 'good', 'still green']], note: 'commit 1: extract PriceCalculator (no behaviour change)     commit 2: support USD', m: ['180', '8', 'green → green'] },
    { tag: 'THEORY', n: 'Smells 1', h: 'Smells in methods and parameters',
      p: ['A **code smell** (the word comes from Kent Beck) is a surface sign that may point to a deeper problem. It is a reason to look, not a verdict. In methods the most important are: **Long Method**, often with comments as sub-headings; **Long Parameter List**; **Flag Argument**, `print(doc, true)`; **Duplicated Code**; deep nesting.',
        '**Primitive Obsession**: everything is a `String` or `int`, and so `transfer(String from, String to, int amount)` accepts swapped arguments. **Data Clumps**: `street, zip, city` always travel together and want to be an `Address`. **Comments** that explain *what* the next ten lines do are the name of a missing method. Comments that explain *why* are valuable and stay.'],
      table: [['Smell', 'Move'], ['Long Method', 'Extract Method'], ['Long Parameter List', 'Introduce Parameter Object (record)'], ['Flag Argument', 'two methods with names'], ['Primitive Obsession', 'Replace Primitive with Object'], ['Data Clumps', 'Extract Class'], ['Explaining comment', 'Extract Method with that name']],
      c: ['tip', 'A comment used as a heading inside a method is the name of the method you should extract.'], on: ['smell', 'move'], note: '// calculate discount      →   int discount = discountFor(order);', m: ['180 → 12', '8 → 2', 'green'] },
    { tag: 'THEORY', n: 'Smells 2', h: 'Smells between classes',
      p: ['**Large Class** (“God class”) knows and does everything. **Feature Envy**: a method uses the data of another class more than its own; it wants to move there. **Shotgun Surgery**: one change requires small edits in ten classes; the knowledge is scattered. **Divergent Change** is the reverse: one class is changed for ten different reasons.',
        '**Switch Statements** on the same type in several places; **Refused Bequest**, a subclass that does not want half of what it inherits; **Message Chains**, `a.b().c().d()`; **Middle Man**, a class that only forwards; **Speculative Generality**, the hooks for a future that never came; **Dead Code**. The last is the most pleasant: delete it. Git remembers everything.'],
      table: [['Smell', 'Move'], ['Feature Envy', 'Move Method'], ['Shotgun Surgery', 'Move Method / Field together'], ['Divergent Change, Large Class', 'Extract Class'], ['Repeated `switch`', 'Replace Conditional with Polymorphism, or sealed'], ['Refused Bequest', 'Replace Inheritance with Delegation'], ['Middle Man', 'Remove Middle Man'], ['Dead Code', 'delete']],
      c: ['key', 'Shotgun Surgery: one reason, many classes. Divergent Change: one class, many reasons.'], on: ['smell', 'move'], note: 'class Report { int total(Order o) { return o.net() + o.net() * o.rate() / 100; } }   // envies Order', m: ['–', '–', 'green'] },
    { tag: 'SOLUTION', n: 'Safety net', h: 'Before the first step: characterization tests',
      p: ['Without tests, restructuring is gambling. If there are none, write **characterization tests** (Michael Feathers): they do not check what is *right*, but record what the code *does today*. Call the method with many inputs, write the results down as expected values, even the strange ones. If `invoice` returns `"-0.0"` for an empty order, that is now in the test, and it is a separate decision whether to change it.',
        'With many combinations a table or a **golden master** helps: run old and new code with 10 000 random inputs from a fixed seed and compare. The old version remains in the test directory until the change is finished. A coverage tool shows which branches the net does not catch yet. The code tab does exactly this comparison.'],
      c: ['key', 'A characterization test documents the present behaviour, including its bugs.'], on: ['net'], dim: ['move'], note: 'for (seed …) assertEquals(Legacy.price(x), Clean.price(x));   // golden master', m: ['180', '8', '10 000 cases'] },
    { tag: 'SOLUTION', n: 'Extract Method', h: 'Extract Method: the move you will use most',
      p: ['Mark a block that has *one* purpose, let the IDE extract it (IntelliJ: Ctrl+Alt+M), give it a name that says **what** and not **how**. What the block reads becomes parameters, what it calculates becomes the return value. If it would have to return two values, the cut is in the wrong place, or a small record is missing.',
        'The aim is a method that reads like a table of contents, with all lines on the **same level of abstraction**. `total = subtotal(lines) - discount(customer, lines) + shipping(weight)` can be understood without looking further. Do not be afraid of calls: the JIT compiler inlines small methods. The counterpart, **Inline Method**, is just as legitimate when a name says no more than its one-line body.'],
      c: ['tip', 'Let the IDE do it. An automatic refactoring makes no typing errors.'], on: ['move', 'clean'], f: [['move', 'clean', 'good', 'Ctrl+Alt+M']], note: 'int total = subtotal(lines) - discount(customer, lines) + shipping(weight);', m: ['12', '2', 'green'] },
    { tag: 'SOLUTION', n: 'Flatten', h: 'Guard clauses instead of nesting',
      p: ['Four levels of `if` force the reader to remember four conditions. **Replace Nested Conditional with Guard Clauses**: deal with the special cases first and leave the method, `if (order == null) return 0; if (order.isEmpty()) return 0;`. The main path then stands at the left margin, without `else`. The old rule of a “single exit” comes from languages in which resources had to be released by hand; in Java `try`-with-resources does that.',
        '**Decompose Conditional** gives a complicated condition a name: `if (isSummer(date))`. **Split Loop** and **Replace Loop with Pipeline** separate a loop that does three things. **Replace Temp with Query** turns a variable that is reused for different purposes into a method. If a variable is assigned twice with different meanings, first split it into two.'],
      c: ['key', 'Special cases first and out. The normal path needs no indentation.'], on: ['move', 'clean'], note: 'if (lines.isEmpty()) return 0;   if (!customer.active()) throw …;   return subtotal(lines) - …;', m: ['12', '2', 'green'] },
    { tag: 'SOLUTION', n: 'Parameter object', h: 'From eight parameters to two types',
      p: ['`invoice("Ana", "Pune", prices, quantities, true, false, "EUR", 3)`: which boolean was which? **Introduce Parameter Object** groups what belongs together: `Customer(name, city, member)` and `Line(cents, quantity)`. Two parallel arrays become `List<Line>`; the error “arrays of different length” has disappeared, since it can no longer be written down.',
        'Records make this move cheap. The second benefit comes later: the new type attracts **behaviour**. `line.total()` and `customer.discount()` suddenly have a natural home, and Feature Envy dissolves. For the flag, two methods, `invoice` and `expressInvoice`, or an enum `Delivery.EXPRESS`, are readable at the point of call; `true` never is.'],
      c: ['tip', 'New types attract behaviour. Watch which calculations want to move into the record.'], on: ['move', 'clean'], v: 'Java 16', note: 'record Line(int cents, int qty) { int total() { return cents * qty; } }', m: ['12', '8 → 2', 'green'] },
    { tag: 'SOLUTION', n: 'Polymorphism', h: 'Replace Conditional with Polymorphism',
      p: ['The same `switch (type)` in `price`, `label` and `deliveryDays`. Procedure: create an enum or an interface with one method per `switch`; copy each branch into its variant; let the old method delegate; compile and test after **every** branch; finally delete the `switch`. In between, both versions may exist side by side. This is the principle of all larger moves: build the new next to the old, move over, remove the old.',
        'Whether enum, interface with lambdas or sealed interface depends on whether the set is closed. If the `switch` exists in only **one** place, leave it. A `switch` expression without `default` over an enum is readable and is checked by the compiler; polymorphism would only distribute the four lines over four files.'],
      c: ['warn', 'One `switch` in one place is no smell. The repetition of the same `switch` is.'], on: ['smell', 'move', 'clean'], note: 'enum Tariff { STANDARD(400, 3), EXPRESS(900, 1);  … int price(int g)   String label()   int days() }', m: ['3 × 20 → 3 × 1', '2', 'green'], hub: [['sys', 'behavioral-patterns']] },
    { tag: 'PROBLEM', n: 'Legacy', h: 'Code that cannot be tested: finding a seam',
      p: ['Feathers defines legacy code as *code without tests*. Often it cannot be tested, since it does `new MySqlConnection()`, `LocalDate.now()` or `Mailer.send(…)` in the middle. You need a **seam**: a place where the behaviour can be changed without editing the code there. In Java this is usually an overridable method or a parameter.',
        'The careful order: extract the disturbing line into a `protected` method; override it in the test with a subclass (*Extract and Override*); now write characterization tests; then introduce a proper constructor parameter, for example a `Clock`; keep the old constructor with a default so that callers continue to compile: `this(Clock.systemDefaultZone())`. The first step is done **without** tests, so let the IDE do it and change nothing else.'],
      c: ['key', 'First a minimal seam, then tests, then the real restructuring.'], bad: ['smell'], on: ['net'], note: 'protected LocalDate today() { return LocalDate.now(); }   // test overrides it', m: ['180', '8', 'possible now'] },
    { tag: 'CASE', n: 'Strangler', h: 'Large restructuring: Strangler Fig and Branch by Abstraction',
      p: ['A module of 60 000 lines cannot be replaced in one afternoon, and a second team that rewrites it in parallel hunts a moving target. **Strangler Fig**: put a facade in front of the old system, divert one function after another to the new implementation, until the old one is no longer called and can be removed. In between everything is productive.',
        '**Branch by Abstraction** does this inside a code base: introduce an interface, the old code becomes the first implementation, the new one grows beside it, a switch in the configuration selects. Everything takes place on the main branch, without a feature branch of three months. A **parallel run** calls both, returns the old result and logs differences; this gives confidence before the switch.'],
      c: ['tip', 'Never a big bang. At any moment the system must be deliverable.'], on: ['move', 'clean', 'net'], f: [['smell', 'clean', 'good', 'one route at a time']], note: 'facade: if (flags.newPricing(customer)) newPricing.price(o) else legacy.price(o)', m: ['–', '–', 'always'], hub: [['sys', 'cdc-event-sourcing']] },
    { tag: 'CONCEPT', n: 'Tools', h: 'What tools find, and what they do not',
      p: ['SonarQube, PMD, SpotBugs, Checkstyle and Error Prone find long methods, high **cyclomatic complexity** (number of independent paths: 1 + number of branches), duplicated blocks and unused code. **Cognitive complexity** weights nesting more heavily and fits the feeling of a reader better. OpenRewrite performs whole migrations automatically, such as JUnit 4 to 5 or Spring Boot upgrades.',
        'A limit such as “no new method with complexity above 15” in the build is useful because it applies to **new** code. An average for the entire code base is not: people split methods senselessly to improve the number. No tool finds wrong names, misplaced responsibility or a missing concept. The best indicator is a combination: files that are **complex and changed often** are worth the work first.'],
      c: ['tip', 'Hotspots = complexity × frequency of change. An ugly file that nobody touches costs nothing.'], on: ['smell'], note: 'cyclomatic complexity = 1 + if + for + while + case + catch + && + || + ?:', m: ['≤ 30', '≤ 4', 'in the build'] },
    { tag: 'TRADE-OFF', n: 'When not', h: 'When you should leave the code alone',
      p: ['If the code works and does not have to be changed, it may be ugly. If it will be replaced soon, the effort is wasted. If there are no tests and no time to write some, a small careful change is more honest than a restructuring by feel. And if a **rewrite** is really cheaper, for instance for 200 lines with a clear specification, then do it and do not call it refactoring.',
        'A good rhythm is the **boy scout rule**: leave the place a little cleaner than you found it, in each change, without asking for a special project. Three occasions pay off: before a feature (*preparatory*), while understanding (*comprehension*), and right after a test turns green. A ticket “refactoring sprint” is usually a sign that this rhythm was missing for a long time.'],
      c: ['warn', 'Refactoring a file that nobody changes has no return. Follow the hotspots.'], dim: ['smell', 'move'], on: ['net'], note: 'ugly + stable + never touched = leave it', m: ['180', '8', '–'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'The refactoring exercise',
      p: ['Many companies hand you a kata: *Gilded Rose*, *Tennis*, or a method like our `invoice`. They judge the **path** more than the result. Say aloud: “first I look at the tests; there are none, so I record the present behaviour”. Then small steps, run the tests after each, good names, a commit message each. Stopping in the middle with green tests is better than a finished redesign with red ones.',
        'Questions to prepare for: What is refactoring and what is not? Name five smells with their cure. How do you convince a manager (faster changes, less risk; not “cleaner”)? How do you deal with code without tests? What did you find that a tool did not? And one example where you decided against it.'],
      c: ['tip', 'Talk about risk and speed of the next change, not about beauty.'], on: ['smell', 'net', 'move', 'clean'], f: [['smell', 'net', 'good', '1'], ['net', 'move', 'good', '2'], ['move', 'clean', 'good', '3']], note: 'tests → smallest step → tests → name → tests → commit', m: ['180 → 12', '8 → 2', 'always'] },
    { tag: 'RECAP', n: 'Rules', h: 'Smells and refactoring: the rules to remember',
      p: ['A smell is a hint, a refactoring a named small step with the same behaviour. First the net, then the step, then the net again. One hat at a time, separate commits.',
        'New next to old, move over, delete the old. Work where changes happen, and stop when the next change has become easy.'],
      table: [['Smell', 'First move'], ['Long Method', 'Extract Method'], ['Nested conditions', 'guard clauses'], ['Long Parameter List', 'record as parameter object'], ['Repeated `switch`', 'enum, interface or sealed type'], ['Feature Envy', 'Move Method'], ['God class', 'Extract Class'], ['Untestable code', 'seam, then characterization tests']],
      c: ['key', 'Green, small step, green, commit.'], on: ['smell', 'net', 'move', 'clean'], note: 'same behaviour · better structure · always deliverable', m: ['short', 'few', 'always'] },
  ],
  code: { title: 'JAVA', name: 'GoldenMaster.java', noviz: true, note: 'Old and new version side by side, 20 000 random orders from a fixed seed. The pure refactoring shows no difference. The switch to exact cents does: it is a change in behaviour and a decision of its own.', src: `import java.util.*;

class Legacy {                                               // smells: long, nested, flags, parallel arrays
    static long inv(double[] p, int[] q, boolean m, boolean x) {
        double t = 0;
        if (p != null) {
            if (p.length > 0) {
                for (int i = 0; i < p.length; i++) { t = t + p[i] * q[i]; }
                if (m) { if (t > 100) { t = t * 0.9; } else { t = t * 0.95; } }
                if (x) { t = t + 15; } else { if (t < 50) { t = t + 5; } }
            }
        }
        return Math.round(t * 100);
    }
}

record Line(double price, int qty) { double total() { return price * qty; } }
enum Delivery {
    STANDARD { double cost(double goods) { return goods < 50 ? 5 : 0; } },
    EXPRESS  { double cost(double goods) { return 15; } };
    abstract double cost(double goods);
}
class Invoice {                                              // same behaviour, better structure
    static long cents(List<Line> lines, boolean member, Delivery delivery) {
        if (lines.isEmpty()) return 0;                       // guard clause
        double goods = discounted(subtotal(lines), member);
        return Math.round((goods + delivery.cost(goods)) * 100);
    }
    private static double subtotal(List<Line> lines) {
        double sum = 0;
        for (Line l : lines) sum += l.total();
        return sum;
    }
    private static double discounted(double sum, boolean member) {
        if (!member) return sum;
        return sum > 100 ? sum * 0.9 : sum * 0.95;
    }
}
class ExactInvoice {                                         // whole cents: no longer only a refactoring!
    static long cents(List<Line> lines, boolean member, Delivery delivery) {
        if (lines.isEmpty()) return 0;
        long sum = 0;
        for (Line l : lines) sum += Math.round(l.price() * 100) * l.qty();
        long goods = sum * (!member ? 100 : sum > 100_00 ? 90 : 95);       // hundredths of a cent
        return (goods + 50) / 100 + (long) delivery.cost(goods / 10_000.0) * 100;
    }
}

public class GoldenMaster {
    public static void main(String[] args) {
        Random r = new Random(42);
        int refactored = 0, exact = 0;
        long largest = 0;
        for (int k = 0; k < 20_000; k++) {
            int n = r.nextInt(5);                            // 0 lines are a case, too
            double[] p = new double[n]; int[] q = new int[n];
            List<Line> lines = new ArrayList<>();
            for (int i = 0; i < n; i++) {
                p[i] = r.nextInt(1, 6_000) / 100.0; q[i] = r.nextInt(1, 4);
                lines.add(new Line(p[i], q[i]));
            }
            boolean member = r.nextBoolean(), express = r.nextBoolean();
            Delivery d = express ? Delivery.EXPRESS : Delivery.STANDARD;
            long old = Legacy.inv(p, q, member, express);
            if (old != Invoice.cents(lines, member, d)) refactored++;
            long e = ExactInvoice.cents(lines, member, d);
            if (old != e) { exact++; largest = Math.max(largest, Math.abs(old - e)); }
        }
        System.out.println("refactoring: " + refactored + " differences");
        System.out.println("exact cents: " + exact + " differences, largest " + largest + " cent");
    }
}
`, out: `refactoring: 0 differences
exact cents: 98 differences, largest 1 cent` },
  codes: [{ title: 'JAVA', name: 'Seam.java', noviz: true, note: 'Extract and override: a minimal seam first, then the clean constructor parameter.', src: `import java.time.*;

class LegacyGreeter {                                        // step 0: today is hard-wired
    String greet(String name) {
        int h = hour();                                      // step 1: the IDE extracted this line
        return (h < 12 ? "Good morning, " : h < 18 ? "Good afternoon, " : "Good evening, ") + name;
    }
    protected int hour() { return LocalTime.now().getHour(); }
}

class Greeter {                                              // step 3: the dependency is a parameter
    private final Clock clock;
    Greeter() { this(Clock.systemDefaultZone()); }           // old callers still compile
    Greeter(Clock clock) { this.clock = clock; }

    String greet(String name) { return salutation(LocalTime.now(clock)) + ", " + name; }

    private static String salutation(LocalTime t) {
        if (t.isBefore(LocalTime.NOON)) return "Good morning";
        if (t.isBefore(LocalTime.of(18, 0))) return "Good afternoon";
        return "Good evening";
    }
}

public class Seam {
    public static void main(String[] args) {
        int same = 0;
        for (int h = 0; h < 24; h++) {                       // step 2: characterization test through the seam
            final int hour = h;
            String old = new LegacyGreeter() { @Override protected int hour() { return hour; } }.greet("Ana");
            Clock fixed = Clock.fixed(LocalDateTime.of(2026, 1, 5, h, 59).toInstant(ZoneOffset.UTC), ZoneOffset.UTC);
            String now = new Greeter(fixed).greet("Ana");
            if (old.equals(now)) same++;
            if (h == 11 || h == 12 || h == 17 || h == 18) System.out.println(h + ":59 " + now);
        }
        System.out.println(same + " of 24 hours identical");
    }
}
`, out: `11:59 Good morning, Ana
12:59 Good afternoon, Ana
17:59 Good afternoon, Ana
18:59 Good evening, Ana
24 of 24 hours identical` }],
  quiz: [['What is refactoring?', ['A rewrite with new features', 'Better structure with the same observable behaviour', 'Fixing a bug'], 1, 'Behaviour stays, structure changes.'], ['There are no tests. What comes first?', ['Characterization tests of the present behaviour', 'A new architecture', 'Renaming all classes'], 0, 'They record what the code does today.'], ['One change needs small edits in ten classes. Which smell?', ['Feature Envy', 'Divergent Change', 'Shotgun Surgery'], 2, 'The knowledge is scattered and should be moved together.']],
  cheat: ['Refactoring: same observable behaviour, better structure, small steps.', 'Two hats: feature or refactoring, separate commits.', 'Smells: Long Method, Long Parameter List, Flag, Primitive Obsession, Feature Envy, Shotgun Surgery, repeated `switch`.', 'Extract Method, guard clauses, parameter object (record), Move Method, polymorphism or sealed.', 'Legacy: seam → characterization tests → restructuring.', 'Large: Strangler Fig, Branch by Abstraction, parallel run.', 'Priority = complexity × frequency of change.', 'Leave stable ugly code alone.'],
}),
'clean-hexagonal': lesson({
  min: 24,
  learn: ['Compare layered, hexagonal, onion and clean architecture', 'State the dependency rule and check it from the imports', 'Tell driving and driven ports and adapters apart', 'Cut Java packages by feature and use package-private as a border', 'Map between domain, persistence and web models only where it pays', 'Judge when a simple layered application is the better choice'],
  met: ['Domain imports', 'Test duration', 'Mappings'],
  boxes: [['web', 'Web adapter', 'net', 'driving: calls in'], ['app', 'Application', 'gear', 'use cases, ports'], ['dom', 'Domain', 'brain', 'rules, no framework'], ['db', 'DB adapter', 'disk', 'driven: is called']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'PACKAGES', c: ['domain', 'application.port.in', 'application.port.out', 'adapter.in.web', 'adapter.out.db'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Where does the business logic live, and what does it know?',
      p: ['An order may be cancelled until it has been shipped, and after 24 hours a fee is due. Where is this rule in your application? Often a part is in the controller, a part in the service, a part in an SQL `WHERE`, and it can be tested only with a running database. The reason: the most important code **depends on** the least important, on the framework and the table layout.',
        'Architecture on the level of packages answers two questions. **Where** does a piece of code belong? And **who may know whom**? There are several well-known answers: layers (since the 1990s), *hexagonal architecture* (Alistair Cockburn, 2005), *onion* (Jeffrey Palermo, 2008) and *clean architecture* (Robert C. Martin, 2012). The last three share the same core idea.'],
      c: ['key', 'Architecture decides who may import whom. All the rest follows from it.'], bad: ['web', 'db'], dim: ['dom'], note: 'if (order.status != SHIPPED && hours < 24)   // controller? service? SQL?', m: ['Spring, JPA', '8 s', '–'], hub: [['py', 'architecture-patterns']] },
    { tag: 'THEORY', n: 'Layers', h: 'Layered architecture: simple, known and good for a start',
      p: ['`controller → service → repository → database`. Each layer uses only the one below it. That is quickly explained, fits the Spring annotations and is sufficient for many applications. In the **strict** form no layer may be skipped, in the relaxed form the controller may read directly from the repository.',
        'Its weakness lies in the direction: everything depends on the database at the bottom. The JPA entity becomes the common data structure for all layers; a new column appears in the JSON; lazy loading works only as long as the session is open. And the service layer tends towards the **anemic domain model**: entities with only getters and setters, services with all the rules and 2 000 lines.'],
      c: ['warn', 'In classic layers the dependency goes down to the database, and so does the domain.'], on: ['web', 'app', 'db'], f: [['web', 'app', 'warn', 'calls'], ['app', 'db', 'warn', 'depends on']], bad: ['db'], note: 'OrderController → OrderService → OrderRepository → @Entity Order', m: ['JPA', '8 s', '0'] },
    { tag: 'THEORY', n: 'The rule', h: 'The dependency rule: inwards only',
      p: ['Clean architecture draws circles. Inside are the business rules, around them the use cases, then adapters, outside frameworks and drivers. **Source code dependencies point only inwards.** An inner circle knows nothing of an outer one: no class name, no annotation, no data format. “Nothing” can be checked: the `import` lines of the package `domain` contain only `java.*` and `domain.*`.',
        'But the use case must store the order, so the flow of control goes *outwards*. The contradiction is resolved by **dependency inversion** (the D from SOLID): the inner circle defines an interface `OrderStore`, the outer one implements it. Control flows out, the dependency points in. This one trick carries all three architectures.'],
      c: ['key', 'Control may flow outwards, imports may not. The interface belongs to the inner side.'], on: ['app', 'dom'], f: [['web', 'app', 'good', 'imports'], ['app', 'dom', 'good', 'imports'], ['db', 'app', 'good', 'implements']], note: 'application/port/out/OrderStore.java  ←implements—  adapter/out/db/JdbcOrderStore.java', m: ['java.* only', '0.1 s', '–'], hub: [['sys', 'solid-principles']] },
    { tag: 'THEORY', n: 'Hexagonal', h: 'Ports and adapters: a program with two kinds of sockets',
      p: ['Cockburn’s name is actually *Ports and Adapters*; the hexagon only offered space for drawing. A **port** is an interface of the application. An **adapter** connects a technology with it. There are two sides. **Driving** (primary, *in*): somebody calls the application: REST controller, CLI, Kafka listener, test. **Driven** (secondary, *out*): the application calls something: database, mail, payment, clock.',
        'The difference in the code: a driving adapter **uses** an *in* port that the application implements. A driven adapter **implements** an *out* port that the application uses. The goal in Cockburn’s words is an application that can be driven equally by users, programs, tests or batch scripts, and can be developed without its later devices and databases.'],
      table: [['', 'Driving (in)', 'Driven (out)'], ['Example', 'REST, CLI, listener, test', 'DB, mail, payment, clock'], ['Port implemented by', 'the application', 'the adapter'], ['Port called by', 'the adapter', 'the application'], ['In the test', 'the test itself', 'a fake in memory']],
      c: ['key', 'In port: the application implements it. Out port: the adapter implements it.'], on: ['web', 'app', 'db'], f: [['web', 'app', 'good', 'in port'], ['app', 'db', 'good', 'out port']], note: 'interface CancelOrder { Result cancel(OrderId id); }     interface OrderStore { Optional<Order> find(OrderId id); void save(Order o); }', m: ['java.* only', '0.1 s', '–'] },
    { tag: 'CONCEPT', n: 'Names', h: 'Hexagonal, onion, clean: what is really different',
      p: ['**Hexagonal** distinguishes inside and outside and says nothing about the structure of the inside. **Onion** divides the inside into rings: domain model, domain services, application services. **Clean** names four circles, *entities, use cases, interface adapters, frameworks & drivers*, and describes in detail how data cross the borders.',
        'In a Java project the three look almost the same: `domain`, `application`, `adapter`. Do not argue about names. In a review only this counts: does the domain compile without Spring, JPA and Jackson on the class path? If so, the dependency rule is kept, whatever the picture is called.'],
      table: [['', 'Hexagonal', 'Onion', 'Clean'], ['Year', '2005', '2008', '2012'], ['Emphasis', 'ports and adapters', 'rings around the domain', 'use cases, four circles'], ['Common', 'dependencies inwards', 'dependencies inwards', 'dependencies inwards']],
      c: ['tip', 'Test: delete all framework JARs. Does the package `domain` still compile?'], on: ['dom', 'app'], note: 'three pictures, one rule', m: ['java.* only', '0.1 s', '–'] },
    { tag: 'SOLUTION', n: 'Domain', h: 'The domain: rules in objects, not beside them',
      p: ['`Order.cancel(Instant now)` checks the status, calculates the fee and returns the new state or an error. The class has no `@Entity`, no `@JsonProperty`, no setter. A test creates an order and calls the method; 500 such tests run in less than a second.',
        'This is the opposite of the anemic model. The rule stands next to the data and cannot be bypassed. Not everything is a rule, though: a pure CRUD form “edit address” has no domain worth protecting. The effort is worthwhile where there are **states, calculations and conditions**. How to find entities, value objects and aggregates is the subject of domain-driven design in a later module.'],
      c: ['key', 'The domain is plain Java. It receives time, random numbers and data as parameters.'], on: ['dom'], v: 'Java 21', note: 'Order cancel(Instant now) { if (status == SHIPPED) throw new NotCancellable(id); … }', m: ['java.* only', '1 ms', '–'] },
    { tag: 'SOLUTION', n: 'Use case', h: 'The application: one class per use case',
      p: ['`CancelOrderService implements CancelOrder`: load, let the domain decide, save, announce. It contains the **procedure**, not the rules, and is short. The transaction belongs here too, because one use case is one unit of work. One class per use case rather than an `OrderService` with 40 methods: small constructors, small tests, and the directory listing reads like a list of what the application can do.',
        'A strict reading prohibits `@Transactional` and `@Service` in this layer. Many teams allow them, since annotations hardly disturb a test: `new CancelOrderService(fakeStore, clock)` works without Spring. This is a deliberate exception. Whoever wants to avoid it creates the beans in a `@Configuration` class in the outer ring and wraps the transaction around from there.'],
      c: ['tip', 'The use case tells the story, the domain makes the decisions, the adapter does the technology.'], on: ['app', 'dom'], f: [['app', 'dom', 'good', 'cancel(now)']], lib: 'Spring Framework 7.1', note: 'store.find(id).map(o -> o.cancel(clock.instant())).ifPresent(store::save);', m: ['java.* only', '5 ms', '–'] },
    { tag: 'SOLUTION', n: 'Packages', h: 'Packages: first by feature, then by layer',
      p: ['`com.shop.controller`, `com.shop.service`, `com.shop.repository` sort by technique. A change to “orders” touches all packages, and because each class is needed elsewhere, **everything must be `public`**. Java’s best tool for borders, package-private, is then useless.',
        'By feature: `com.shop.order`, `com.shop.payment`, `com.shop.catalog`. In small features all classes lie in one package, and only the use case interface is `public`; the compiler guards the border. Large features get `domain`, `application`, `adapter` inside. The first look at the project shows *what* it does, a shop, and not that it uses Spring. Robert Martin calls this *screaming architecture*.'],
      c: ['key', 'By feature on the outside, by layer on the inside. `public` is the exception.'], on: ['app', 'dom'], note: 'com.shop.order (public: CancelOrder, OrderId)   JdbcOrderStore, OrderController: package-private', m: ['java.* only', '–', '–'] },
    { tag: 'SOLUTION', n: 'Mapping', h: 'Mapping: how many order classes do you need?',
      p: ['In the strict form there are three: `OrderJson` in the web adapter, `Order` in the domain, `OrderRow` or a JPA entity in the DB adapter, with mapping between them. Advantage: the API remains stable when a column is renamed, and the domain needs no empty constructor for JPA. Disadvantage: a new field means changes at five places.',
        'Use graduations. **No mapping**: simple CRUD, one class. **Web separate**: nearly always sensible, since a public API must not depend on the table, and nobody may set `role=ADMIN` through a form. **Everything separate**: with a rich domain. Different use cases in one application may choose differently. MapStruct generates mappers at compile time; by hand, records are short enough in many cases.'],
      table: [['Strategy', 'Classes', 'For'], ['none', '1', 'internal CRUD'], ['web separate', '2', 'the usual case'], ['all separate', '3', 'rich domain, stable API']],
      c: ['warn', 'Never return JPA entities as JSON: each column becomes part of the public API.'], on: ['web', 'dom', 'db'], f: [['web', 'dom', 'data', 'OrderJson → Order'], ['dom', 'db', 'data', 'Order → OrderRow']], note: 'record OrderJson(String id, String status) { static OrderJson of(Order o) { … } }', m: ['java.* only', '–', '0 … 2'] },
    { tag: 'CONCEPT', n: 'Tests', h: 'What you gain: the test pyramid becomes possible',
      p: ['**Domain**: pure unit tests, without mocks, in microseconds. **Use case**: with fakes for the out ports, `Map` instead of database. **Adapter**: each on its own against the real technology: `JdbcOrderStore` with Testcontainers, the controller with `@WebMvcTest`. **Total**: a few tests with the complete application.',
        'The same **contract test** may run against the fake and the real adapter; then you know that the fake does not lie. The port also permits a delayed decision: a team can build all use cases with an in-memory store and choose the database when the access patterns are known. How often a database is really exchanged? Rarely. The fast tests are the benefit on every day.'],
      c: ['key', 'Do not sell it with “we can swap the database”. The benefit is quick tests of the rules.'], on: ['dom', 'app'], f: [['app', 'db', 'good', 'fake or real']], note: 'abstract class OrderStoreContract { abstract OrderStore store(); @Test void saves() { … } }', m: ['java.* only', '500 in 0.3 s', '–'] },
    { tag: 'CONCEPT', n: 'Enforce', h: 'Rules that nobody checks will be broken',
      p: ['Under time pressure somebody imports `JdbcTemplate` in the domain, and after a year the picture on the wall is a fairy tale. So let the build check it. Four levels: **package-private** (compiler), **ArchUnit** (a unit test that reads the class files), **Spring Modulith** (checks modules by feature and their cycles), **separate Maven modules or JPMS modules** (what is not on the class path cannot be imported).',
        'ArchUnit is the cheapest: `noClasses().that().resideInAPackage("..domain..").should().dependOnClassesThat().resideInAPackage("org.springframework..")`. For an old project there is `FreezingArchRule`: existing violations are recorded, new ones fail. The second program in the code tab shows the principle in 40 lines: collect imports, compare with allowed directions, find cycles.'],
      c: ['tip', 'An architecture test takes ten minutes to write and holds for years.'], on: ['dom', 'app', 'web', 'db'], bad: [], note: 'layeredArchitecture().consideringAllDependencies()…whereLayer("Domain").mayNotAccessAnyLayer()', m: ['checked', '1 s', '–'] },
    { tag: 'CASE', n: 'Spring', h: 'Wiring in Spring: the outermost ring',
      p: ['Somebody has to know everything: `main`, the **composition root**. In Spring Boot these are the application class and `@Configuration` classes. They decide which adapter belongs to which port, for example with `@Profile` or `@ConditionalOnProperty`. The rest of the program sees only interfaces.',
        'Spring Data adds a peculiarity: `interface OrderJpaRepository extends JpaRepository<OrderRow, String>` is a *technical* interface and belongs in the adapter, not in the application. The port `OrderStore` has the three methods that your use case needs; the adapter class forwards them to the Spring Data repository and maps. For simple projects the Spring Data interface may serve as the port itself: less code, but Spring in the core.'],
      c: ['tip', 'One place knows all concrete classes: the composition root. Nobody else does `new JdbcOrderStore`.'], on: ['app', 'db', 'web'], lib: 'Spring Boot 4', note: '@Bean CancelOrder cancelOrder(OrderStore store, Clock clock) { return new CancelOrderService(store, clock); }', m: ['java.* only', '–', '1'] },
    { tag: 'TRADE-OFF', n: 'When?', h: 'What it costs, and when layers are enough',
      p: ['More interfaces, more classes, mappers, and new colleagues search for longer. For an administration tool with eight tables and no rules, a hexagon is ceremony: each use case only passes data on. There controller, service and repository, or even the controller with the repository, are right.',
        'Signs that it pays: rules with states and conditions, several entrances (REST *and* messages *and* batch), unreliable external systems that you want to fake, a lifetime of many years. It need not be the entire application: use it for the **core**, layers for the edges. And changing over is possible step by step: first extract the rules into plain classes, then introduce ports where tests hurt.'],
      table: [['Situation', 'Choice'], ['CRUD, few rules', 'layers, by feature'], ['complicated core', 'hexagonal for the core'], ['several entrances', 'in ports'], ['prototype', 'whatever is quickest']],
      c: ['key', 'Architecture is for the complicated part of the application. For the simple part it is ballast.'], dim: ['web', 'db'], on: ['dom'], note: 'interfaces with one implementation and no fake: ask why they exist', m: ['depends', 'depends', 'cost'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Explaining it in five minutes',
      p: ['Draw the domain in the middle, ports as small lines on the border, left the driving, right the driven adapters, and all arrows of the imports inwards. Then go through one example: “POST /orders/7/cancel” → controller → in port → use case → domain decides → out port → JDBC adapter. Say at which point **control and dependency** go in opposite directions.',
        'Typical follow-ups: Where does the transaction belong (use case)? Where validation (format in the web adapter, business rules in the domain)? May the controller read directly from the database (for pure queries yes, this is a small CQRS)? Difference to microservices (architecture *inside* a service; a well-cut monolith is the better start)? When would you not use it?'],
      c: ['tip', 'Close with a disadvantage and a limit. That is what distinguishes experience from a book.'], on: ['web', 'app', 'dom', 'db'], f: [['web', 'app', 'data', '1'], ['app', 'dom', 'data', '2'], ['app', 'db', 'data', '3']], note: 'format → web adapter   ·   rule → domain   ·   transaction → use case', m: ['java.* only', '0.1 s', '1 … 2'], hub: [['sys', 'lld-interview-framework']] },
    { tag: 'RECAP', n: 'Rules', h: 'Clean and hexagonal: the rules to remember',
      p: ['Imports point inwards. The inside defines the interfaces, the outside implements them. The domain is plain Java and decides; the use case coordinates; adapters translate.',
        'Cut by feature, keep classes package-private, let the build check the rules. Choose the amount of structure according to the amount of business logic.'],
      table: [['Package', 'Contains', 'May import'], ['`domain`', 'rules, value objects', '`java.*`'], ['`application`', 'use cases, ports', '`domain`'], ['`adapter.in`', 'controller, listener, CLI', '`application`, `domain`'], ['`adapter.out`', 'JDBC, HTTP clients, mail', '`application`, `domain`'], ['`config`', 'wiring', 'everything']],
      c: ['key', 'If the domain compiles without a framework, you have understood the architecture.'], on: ['web', 'app', 'dom', 'db'], f: [['web', 'app', 'good', ''], ['app', 'dom', 'good', ''], ['db', 'app', 'good', '']], note: 'adapter → application → domain', m: ['java.* only', 'fast', 'where needed'] },
  ],
  code: { title: 'JAVA', name: 'Hexagon.java', note: 'One file, but the comments show the packages. The same application is driven by a “REST” adapter and a CLI.', src: `import java.time.*;
import java.util.*;

// ---- com.shop.order.domain -------------------------------------------------
enum Status { PAID, SHIPPED, CANCELLED }
record Order(String id, int cents, Instant paidAt, Status status) {
    record Cancelled(Order order, int refund) {}

    Cancelled cancel(Instant now) {                          // the rule: plain Java, time is a parameter
        if (status != Status.PAID) throw new IllegalStateException("order is " + status);
        boolean late = Duration.between(paidAt, now).toHours() >= 24;
        return new Cancelled(new Order(id, cents, paidAt, Status.CANCELLED), late ? cents - cents / 10 : cents);
    }
}
// ---- com.shop.order.application (ports and use case) -----------------------
interface CancelOrder { int cancel(String id); }             // port in: implemented here
interface OrderStore { Optional<Order> find(String id); void save(Order o); }   // ports out: implemented outside
interface Refunds { void refund(String orderId, int cents); }

class CancelOrderService implements CancelOrder {
    private final OrderStore store;
    private final Refunds refunds;
    private final Clock clock;
    CancelOrderService(OrderStore store, Refunds refunds, Clock clock) {
        this.store = store; this.refunds = refunds; this.clock = clock;
    }
    public int cancel(String id) {
        Order order = store.find(id).orElseThrow(() -> new NoSuchElementException("no order " + id));
        Order.Cancelled result = order.cancel(clock.instant());   // the domain decides
        store.save(result.order());
        refunds.refund(id, result.refund());
        return result.refund();
    }
}
// ---- com.shop.order.adapter.out --------------------------------------------
class InMemoryOrderStore implements OrderStore {
    private final Map<String, Order> rows = new HashMap<>();
    public Optional<Order> find(String id) { return Optional.ofNullable(rows.get(id)); }
    public void save(Order o) { rows.put(o.id(), o); }
}
// ---- com.shop.order.adapter.in ---------------------------------------------
record OrderController(CancelOrder useCase) {                // translates HTTP <-> use case
    String post(String path) {
        String id = path.split("/")[2];
        try { return "200 {\\"refund\\":" + useCase.cancel(id) + "}"; }
        catch (NoSuchElementException e) { return "404 " + e.getMessage(); }
        catch (IllegalStateException e) { return "409 " + e.getMessage(); }
    }
}
record Cli(CancelOrder useCase) {
    void run(String... args) { System.out.println("cli: refunded " + useCase.cancel(args[1]) + " cents"); }
}
// ---- config: the only place that knows everything --------------------------
public class Hexagon {
    public static void main(String[] args) {
        Instant now = Instant.parse("2026-05-04T12:00:00Z");
        OrderStore store = new InMemoryOrderStore();
        store.save(new Order("7", 5000, now.minus(Duration.ofHours(2)), Status.PAID));
        store.save(new Order("8", 5000, now.minus(Duration.ofHours(24)), Status.PAID));
        CancelOrder useCase = new CancelOrderService(store,
                (id, cents) -> System.out.println("   bank: " + cents + " for order " + id),
                Clock.fixed(now, ZoneOffset.UTC));

        OrderController web = new OrderController(useCase);
        System.out.println(web.post("/orders/7/cancel"));
        System.out.println(web.post("/orders/7/cancel"));    // second time: conflict
        System.out.println(web.post("/orders/9/cancel"));
        new Cli(useCase).run("cancel", "8");                 // another entrance, same rules
    }
}
`, out: `   bank: 5000 for order 7
200 {"refund":5000}
409 order is CANCELLED
404 no order 9
   bank: 4500 for order 8
cli: refunded 4500 cents` },
  codes: [{ title: 'JAVA', name: 'ArchitectureTest.java', noviz: true, note: 'The principle of ArchUnit: compare imports with the allowed directions and look for cycles.', src: `import java.util.*;
import java.util.regex.*;

public class ArchitectureTest {
    static final Map<String, Set<String>> MAY_USE = Map.of(  // layer -> layers it may import
            "domain", Set.of(),
            "application", Set.of("domain"),
            "adapter", Set.of("application", "domain"),
            "config", Set.of("adapter", "application", "domain"));
    static final Pattern IMPORT = Pattern.compile("import ([\\\\w.]+);");

    static String layer(String type) {
        for (String part : type.split("\\\\.")) if (MAY_USE.containsKey(part)) return part;
        return null;
    }

    static List<String> violations(Map<String, String> sources) {
        List<String> out = new ArrayList<>();
        new TreeMap<>(sources).forEach((type, code) -> {
            String from = layer(type);
            Matcher m = IMPORT.matcher(code);
            while (m.find()) {
                String target = m.group(1), to = layer(target);
                boolean framework = to == null && !target.startsWith("java.");
                if (from.equals("domain") && framework) out.add(type + " uses a framework: " + target);
                else if (to != null && !to.equals(from) && !MAY_USE.get(from).contains(to))
                    out.add(type + " (" + from + ") -> " + target + " (" + to + ")");
            }
        });
        return out;
    }

    public static void main(String[] args) {
        Map<String, String> sources = new HashMap<>(Map.of(
                "shop.domain.Order", "import java.time.Instant;",
                "shop.application.CancelOrderService", "import shop.domain.Order; import java.time.Clock;",
                "shop.adapter.out.JdbcOrderStore", "import shop.application.OrderStore; import shop.domain.Order; import org.springframework.jdbc.core.JdbcTemplate;",
                "shop.config.Wiring", "import shop.adapter.out.JdbcOrderStore; import shop.application.CancelOrderService;"));
        System.out.println("clean project: " + violations(sources));

        sources.put("shop.domain.Order", "import java.time.Instant; import jakarta.persistence.Entity;");
        sources.put("shop.application.CancelOrderService", "import shop.domain.Order; import shop.adapter.out.JdbcOrderStore;");
        violations(sources).forEach(v -> System.out.println("VIOLATION " + v));
    }
}
`, out: `clean project: []
VIOLATION shop.application.CancelOrderService (application) -> shop.adapter.out.JdbcOrderStore (adapter)
VIOLATION shop.domain.Order uses a framework: jakarta.persistence.Entity` }, { title: 'JAVA', name: 'WithArchUnit.java', norun: true, note: 'The same as a real test with ArchUnit and JUnit.', src: `@AnalyzeClasses(packages = "com.shop", importOptions = ImportOption.DoNotIncludeTests.class)
class WithArchUnit {

    @ArchTest static final ArchRule domainIsPlainJava =
        noClasses().that().resideInAPackage("..domain..")
            .should().dependOnClassesThat()
            .resideInAnyPackage("org.springframework..", "jakarta.persistence..", "com.fasterxml..");

    @ArchTest static final ArchRule dependenciesPointInwards =
        layeredArchitecture().consideringOnlyDependenciesInLayers()
            .layer("Domain").definedBy("..domain..")
            .layer("Application").definedBy("..application..")
            .layer("Adapter").definedBy("..adapter..")
            .whereLayer("Adapter").mayNotBeAccessedByAnyLayer()
            .whereLayer("Application").mayOnlyBeAccessedByLayers("Adapter");

    @ArchTest static final ArchRule featuresWithoutCycles =
        slices().matching("com.shop.(*)..").should().beFreeOfCycles();
}
` }],
  quiz: [['What does the dependency rule say?', ['Source dependencies point only inwards', 'Each layer calls only the next lower one', 'Every class needs an interface'], 0, 'An inner circle knows nothing about an outer one.'], ['Who implements a driven (out) port such as `OrderStore`?', ['The domain', 'The use case', 'An adapter outside'], 2, 'The application defines and uses it, the adapter implements it.'], ['Where does the transaction border belong?', ['Into the controller', 'Around the use case', 'Into the domain object'], 1, 'One use case is one unit of work.']],
  cheat: ['Layers: controller → service → repository; simple, but everything depends on the database.', 'Dependency rule: imports point inwards; control may flow outwards through an interface.', 'In port: implemented by the application. Out port: implemented by the adapter.', 'Domain = plain Java, use case = procedure and transaction, adapter = translation.', 'Packages by feature, package-private by default.', 'Map web models nearly always, persistence models with a rich domain.', 'ArchUnit, Spring Modulith or build modules enforce the rules.', 'CRUD without rules: layers are enough.'],
}),
};
