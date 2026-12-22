export default {
'solid': [
  ['m', 'What is the precise meaning of the Single Responsibility Principle?', ['A module should have one reason to change, that is, serve one actor', 'A class should have one method', 'A method should have one parameter', 'A package should have one class'], 0, 'Changes for different people should not meet in one class.'],
  ['m', 'Which question helps to find a violation of S?', ['How many lines does the class have?', 'Who could demand a change to this class?', 'Is the class final?', 'How fast is it?'], 1, 'Several groups of requesters mean several responsibilities.'],
  ['m', '`String` has more than a hundred methods. Does it violate S?', ['Yes, clearly', 'Yes, because it is final', 'No, all of them serve one subject: immutable text', 'No, because it is in java.lang'], 2, 'The number of methods is no measure for responsibility.'],
  ['m', 'What does “closed for modification” mean?', ['The source is secret', 'The class is final', 'Fields are private', 'New behaviour does not require editing tested code'], 3, 'It is added through new implementations of an abstraction.'],
  ['m', 'When is the best time to introduce an extension point?', ['When the second change of the same kind arrives', 'Before the first line of code', 'Never', 'When the class has 50 lines'], 0, 'Then the axis of change is known and not guessed.'],
  ['m', 'What does the Liskov Substitution Principle demand of an override?', ['It must call super', 'It must not demand more or deliver less than the supertype promises', 'It must be faster', 'It must be final'], 1, 'Preconditions may be weakened, postconditions strengthened, not the reverse.'],
  ['m', 'Who checks Liskov’s principle?', ['The compiler', 'The JVM at class loading', 'Nobody automatically; contract tests help', 'The garbage collector'], 2, 'The compiler checks signatures only.'],
  ['m', 'Why is a mutable `Square extends Rectangle` a problem?', ['Squares need more memory', 'Java forbids it', 'Constructors are not inherited', 'Callers rely on width and height being independent'], 3, 'setWidth also changes the height.'],
  ['m', 'What removes the square problem most simply?', ['Immutable types with a common interface', 'A final setter', 'A static method', 'More comments'], 0, 'Without setters there is no broken promise.'],
  ['m', 'Which inheritance in the JDK is a well-known design mistake?', ['`ArrayList extends AbstractList`', '`Stack extends Vector`', '`Integer extends Number`', '`IOException extends Exception`'], 1, 'Elements can be inserted anywhere in the stack.'],
  ['m', 'What does Interface Segregation say?', ['Every class needs an interface', 'Interfaces must have one method', 'Clients should not depend on methods they do not use', 'Interfaces belong in their own package'], 2, 'Several role interfaces instead of one fat one.'],
  ['m', 'From whose point of view should an interface be cut?', ['The implementing class', 'The database', 'The build tool', 'The caller'], 3, 'What does the using code need?'],
  ['m', 'What is inverted in Dependency Inversion?', ['The source code dependency between rule and detail', 'The order of method calls', 'The order of constructors', 'The class loader hierarchy'], 0, 'The detail depends on an interface that belongs to the rule.'],
  ['m', 'Which package should contain `interface Notifier`, used by `OrderService`, implemented by `SmtpNotifier`?', ['The package of SmtpNotifier', 'The package of OrderService', 'A package util', 'The package of the mail library'], 1, 'Otherwise the business code still depends on the mail module.'],
  ['m', 'What is dependency injection?', ['A principle about packages', 'Another name for inheritance', 'A technique: collaborators are passed in from outside', 'A Spring annotation'], 2, 'It works without a container as well.'],
  ['m', '`OrderService(SmtpMailer m)` takes a concrete class. What does it use?', ['DIP without DI', 'Both', 'Neither', 'DI without DIP'], 3, 'It is injected, but the dependency still points to the detail.'],
  ['m', 'Which dependency should you hide behind an abstraction first?', ['The clock, the database, the network', '`String`', '`ArrayList`', '`Math`'], 0, 'Volatile or uncontrollable things make tests difficult.'],
  ['m', 'Is an exhaustive `switch` over a sealed type bad design?', ['Always', 'No, for a closed set of types with many operations it is a good choice', 'Only with records', 'Yes, because of S'], 1, 'The compiler shows every place when a type is added.'],
  ['m', 'Which principles does the classic Singleton violate?', ['L and I', 'O only', 'S and D', 'None'], 2, 'It manages its own lifetime, and callers depend on the concrete class.'],
  ['m', 'What is the counterweight to too much O and D?', ['DRY', 'MVC', 'ACID', 'YAGNI'], 3, 'Do not build extension points nobody needs.'],
  ['o', `class Rect { int w, h; void w(int x) { w = x; } void h(int x) { h = x; } int area() { return w * h; } }
class Sq extends Rect { void w(int x) { w = h = x; } void h(int x) { w = h = x; } }
public class Main {
    static int f(Rect r) { r.w(2); r.h(6); return r.area(); }
    public static void main(String[] args) { System.out.println(f(new Rect()) + " " + f(new Sq())); }
}`, ['12 12', '12 36', '36 36', '12 4'], 1, 'The last call sets both sides of the square to 6.'],
  ['o', `List<Integer> ls = Arrays.asList(1, 2);
StringBuilder sb = new StringBuilder();
for (List<Integer> l : List.of(new ArrayList<>(ls), ls, List.copyOf(ls))) {
    try { l.set(0, 9); sb.append("s"); } catch (UnsupportedOperationException e) { sb.append("-"); }
    try { l.add(3); sb.append("a"); } catch (UnsupportedOperationException e) { sb.append("-"); }
    sb.append(" ");
}
System.out.println(sb.toString().trim());`, ['sa sa --', 'sa -- --', 'sa s- --', 'sa -a s-'], 2, 'Three implementations of List with three different sets of optional operations.'],
  ['o', `interface Rule { int off(int cents); }
public class Main {
    public static void main(String[] args) {
        java.util.List<Rule> rules = new java.util.ArrayList<>(java.util.List.of(c -> c / 10, c -> 300));
        rules.add(c -> c > 5000 ? 900 : 0);
        for (int c : new int[]{2000, 8000})
            System.out.print(c - rules.stream().mapToInt(r -> r.off(c)).max().orElse(0) + " ");
        System.out.println();
    }
}`, ['1700 7200', '1800 7100', '2000 7100', '1700 7100'], 3, '2000 − 300; 8000 − 900. The new rule did not change the loop.'],
  ['o', `class A { Number f(Integer x) { return x; } }
class B extends A {
    @Override Integer f(Integer x) { return x + 1; }
    Number f(Object x) { return -1; }
}
public class Main {
    public static void main(String[] args) {
        A a = new B();
        System.out.println(a.f(5) + " " + new B().f("s") + " " + new B().f(5));
    }
}`, ['6 -1 6', '5 -1 6', '6 -1 -1', '-1 -1 -1'], 0, 'A narrower return type is allowed (delivers more). The Object parameter makes an overload, not an override.'],
  ['o', `java.util.Date d = new java.util.Date(5);
java.sql.Timestamp t = new java.sql.Timestamp(5);
System.out.println(d.equals(t) + " " + t.equals(d));`, ['true true', 'true false', 'false true', 'false false'], 1, 'Symmetry is broken: Timestamp.equals wants a Timestamp.'],
  ['o', `interface Clock { long now(); }
class Session {
    private final Clock clock; private final long start;
    Session(Clock c) { clock = c; start = c.now(); }
    boolean expired() { return clock.now() - start >= 30; }
}
public class Main {
    public static void main(String[] args) {
        long[] time = {100};
        Session s = new Session(() -> time[0]);
        time[0] = 129; boolean a = s.expired();
        time[0] = 130; boolean b = s.expired();
        System.out.println(a + " " + b);
    }
}`, ['false false', 'true true', 'false true', 'true false'], 2, 'With an injected clock the limit can be tested without waiting.'],
  ['o', `interface Printer { default String print() { return "p"; } }
interface Scanner { default String scan() { return "s"; } }
class Simple implements Printer {}
class Office implements Printer, Scanner { public String print() { return "P"; } }
public class Main {
    static String use(Object o) {
        String r = "";
        if (o instanceof Printer p) r += p.print();
        if (o instanceof Scanner s) r += s.scan();
        return r;
    }
    public static void main(String[] args) { System.out.println(use(new Simple()) + " " + use(new Office()) + " " + use("x") + "|"); }
}`, ['p Ps x|', 'ps Ps |', 'p P |', 'p Ps |'], 3, 'Role interfaces: each class implements the roles it really has.'],
  ['o', `class Base { protected int limit() { return 10; } boolean ok(int x) { return x <= limit(); } }
class Strict extends Base { @Override protected int limit() { return 5; } }
public class Main {
    static int accepted(Base b) { int n = 0; for (int i = 1; i <= 10; i++) if (b.ok(i)) n++; return n; }
    public static void main(String[] args) { System.out.println(accepted(new Base()) + " " + accepted(new Strict())); }
}`, ['10 5', '10 10', '5 5', '9 4'], 0, 'The subtype demands more than its supertype: a strengthened precondition.'],
  ['o', `Stack<Integer> s = new Stack<>();
s.push(1); s.push(2);
s.add(0, 7);
s.remove(Integer.valueOf(2));
System.out.println(s.pop() + " " + s.pop());`, ['2 1', '1 7', '7 1', '1 2'], 1, 'Vector methods work in the middle of the stack: the invariant is not protected.'],
  ['o', `import java.util.*;
import java.util.function.*;
class Service {
    private final Supplier<String> repo; private final Consumer<String> mail;
    Service(Supplier<String> r, Consumer<String> m) { repo = r; mail = m; }
    void run() { mail.accept(repo.get().toUpperCase()); }
}
public class Main {
    public static void main(String[] args) {
        List<String> sent = new ArrayList<>();
        new Service(() -> "ana", sent::add).run();
        new Service(() -> "bo", sent::add).run();
        System.out.println(sent);
    }
}`, ['[ana, bo]', '[]', '[ANA, BO]', '[BO]'], 2, 'Injected details are replaced by a list and lambdas in the test.'],
  ['o', `sealed interface Pay permits Card, Cash {}
record Card(int fee) implements Pay {}
record Cash() implements Pay {}
public class Main {
    static int cost(Pay p, int c) { return switch (p) { case Card(int f) -> c + f; case Cash x -> c - c % 5; }; }
    public static void main(String[] args) { System.out.println(cost(new Card(3), 12) + " " + cost(new Cash(), 12)); }
}`, ['15 12', '12 10', '3 2', '15 10'], 3, 'Closed set: the switch without default is checked for completeness.'],
  ['o', `Set<Number> seen = new HashSet<>();
seen.add(1); seen.add(1L); seen.add(1.0); seen.add(1);
Number a = 1, b = 1L;
System.out.println(seen.size() + " " + a.equals(b) + " " + (a.intValue() == b.intValue()));`, ['3 false true', '1 true true', '4 false true', '3 true true'], 0, 'The contract of equals for wrapper types includes the class.'],
  ['t', 'Explain the Single Responsibility Principle with an example.', 'A class should have only one reason to change, more precisely, it should be responsible to one group of people. An Employee class that calculates salaries, writes itself to the database and creates an HTML report serves finance, administrators and HR. If HR wants another report and a shared helper is changed for that, the salary may become wrong.\nI separate the data, the calculation, the report and the storage. Each class then changes for one reason and can be tested alone. The number of lines or methods is not the measure: String has many methods and one responsibility. The sign I look for is methods that use different fields and change in different commits.'],
  ['t', 'What does the Open/Closed Principle mean in practice, and what is its limit?', 'New behaviour should be possible by adding code, without editing code that is tested and in use. In practice there is an abstraction at the point of variation, for instance a list of DiscountRule objects. A new rule is a new class, and the service that loops over the list remains untouched. In Spring the list is filled automatically.\nThe limit is that a design can be closed only against kinds of change that were foreseen. Extension points for everything make the code hard to read. Therefore I write the simple version first and introduce the abstraction when the second change of the same kind arrives. For closed sets of types, a sealed interface with exhaustive switches is often better.'],
  ['t', 'Give an example of a Liskov violation other than square and rectangle.', 'java.sql.Timestamp extends java.util.Date but its equals accepts only Timestamps. So date.equals(timestamp) can be true while timestamp.equals(date) is false. Code that works with Date, for example a comparison or a set, behaves differently as soon as a Timestamp is passed. The documentation itself recommends not to treat a Timestamp as a Date.\nA second example is a repository subclass that throws UnsupportedOperationException in delete, although the base type promises that it works. The caller must then know the concrete type, and instanceof checks appear. The compiler finds none of this, only a contract test that runs against every implementation does.'],
  ['t', 'How do DIP, DI and IoC differ?', 'The Dependency Inversion Principle is about the direction of source code dependencies: high-level rules define the interfaces they need, and technical details implement them. Dependency injection is a technique by which an object receives its collaborators from outside, usually in the constructor, and does not create them itself. Inversion of control is the general idea that a framework controls the flow and calls my code.\nA container such as Spring is a tool that performs injection. One can have DI without DIP, when a concrete class is injected, and DIP without a container, when main wires the objects by hand. DIP decides about the architecture, DI only about the wiring.'],
  ['t', 'What is a fat interface, and how do you repair it?', 'It is an interface with methods for several kinds of clients, such as Machine with print, scan, fax and staple. Implementations that can only print need dummy methods, which throw or do nothing, and that breaks Liskov’s principle too. Clients that only print depend on methods they never call and are affected by their changes.\nI look at which methods each client uses and create a role interface for each group. A class that can do more implements several of them. For the transition the old interface can extend the new ones, so that existing code continues to compile. A side benefit is testing: a role with one method can be replaced by a lambda.'],
  ['t', 'Is `List.of(1, 2)` a violation of Liskov, since `add` throws an exception?', 'Formally the documentation of List marks add, set and remove as optional operations which may throw UnsupportedOperationException. So the contract of the supertype contains this possibility, and the immutable list keeps it. In this strict sense it is not a violation.\nIn practice the effect is the same: a method that takes a List and adds something works with some implementations and fails with others, and the type does not reveal it. The designers chose this compromise to avoid many more interfaces. In my own code I would use a read-only type or an Iterable as parameter, and document that a method modifies the list that is passed.'],
  ['t', 'When does SOLID harm a code base?', 'When it is applied without a change to prepare for. Then you find interfaces with one implementation, factories that create one class, and logic spread over so many small classes that nobody can follow a case from beginning to end. The principles lower the price of changes and raise the price of reading; without changes only the second remains.\nI apply them where something has hurt: a class that always causes conflicts, a test that needs a database, a switch that has been forgotten in one place. For small tools and stable parts a simple method is enough. YAGNI and KISS are the counterweight, and a refactoring with tests makes it possible to add the structure later.'],
  ['t', 'How do the principles make testing easier?', 'Dependency inversion lets me replace the database, the clock or the mail server by simple fakes, because the class depends on small interfaces of its own. Interface segregation keeps these fakes tiny, often a lambda. Single responsibility means that a test needs only the setup for one subject and not three.\nOpen/closed allows me to test every rule by itself and the combining code with artificial rules. Liskov gives contract tests, a common set that runs for each implementation, so a new one is covered at once. In reverse, a test that is hard to write is the best detector: a long setup or static mocks usually point to a violated principle.'],
  ['t', 'Refactor a service with a `switch` over customer types, `new MySqlConnection()` and `new SmtpMailer()`. What are your steps?', 'First I write tests for the current behaviour, if necessary with a real test database. Then I extract calculating, storing and notifying into separate methods and afterwards classes. For storing and notifying I define interfaces next to the service, in its language, for example save(order) and orderPlaced(order), and pass them to the constructor.\nNext the switch becomes a list of rules or a map from type to rule, if new types are to be expected; if the set is closed, an enum method or a sealed type is enough. In the end the service coordinates and can be tested with lambdas. Every step is small, compiles and leaves the tests green, so that I can stop at any time.'],
  ['t', 'Which of the five principles is most important to you?', 'For me it is dependency inversion, since it determines the architecture. If business rules own their interfaces and databases, web frameworks and mail are details on the outside, then the core can be tested in milliseconds, and technical decisions can be changed later. Hexagonal architecture is this principle applied to the entire system.\nBut it does not work alone. Without small interfaces the abstractions are copies of a library, and without contracts that are kept, each implementation is a surprise. In daily work I use single responsibility most often, as the question who will ask for a change to this class is easy to pose in every review.'],
  ['c', 'Open for new rules', 'Write `class Pricing` with constructor `Pricing(List<IntUnaryOperator> rules)` (each rule: price in cents → discount in cents) and `int price(int cents)`: the price minus the **sum** of all discounts, never below 0. All rules get the original price. A rule that returns a negative value or more than the price breaks its contract → `IllegalStateException`. Later changes to the list that was passed must have no effect.',
    `import java.util.*;
import java.util.function.*;

class Pricing {
    private final List<IntUnaryOperator> rules;
    Pricing(List<IntUnaryOperator> rules) { this.rules = rules; }
    int price(int cents) {
        for (IntUnaryOperator r : rules) cents -= r.applyAsInt(cents);
        return cents;
    }
}`,
    `List<IntUnaryOperator> rules = new ArrayList<>(List.of(c -> c / 10, c -> c >= 1000 ? 200 : 0));
Pricing p = new Pricing(rules);
checkEq(700, p.price(1000), "sum of discounts on the original price");
checkEq(450, p.price(500), "second rule gives nothing");
rules.add(c -> c);
checkEq(700, p.price(1000), "defensive copy");
checkEq(0, new Pricing(List.of(c -> c, c -> c)).price(80), "not below zero");
checkEq(80, new Pricing(List.of()).price(80), "no rules");
int broken = 0;
for (IntUnaryOperator bad : List.<IntUnaryOperator>of(c -> -1, c -> c + 1))
    try { new Pricing(List.of(bad)).price(100); } catch (IllegalStateException e) { broken++; }
checkEq(2, broken, "contract is checked");`,
    `import java.util.*;
import java.util.function.*;

class Pricing {
    private final List<IntUnaryOperator> rules;

    Pricing(List<IntUnaryOperator> rules) { this.rules = List.copyOf(rules); }

    int price(int cents) {
        long sum = 0;
        for (IntUnaryOperator r : rules) {
            int d = r.applyAsInt(cents);
            if (d < 0 || d > cents) throw new IllegalStateException("discount " + d + " for price " + cents);
            sum += d;
        }
        return (int) Math.max(0, cents - sum);
    }
}`],
  ['c', 'Invert the dependencies', 'Write `class PasswordReset` that uses only interfaces of its own (part of your solution): `interface Users { boolean exists(String mail); }`, `interface Mailer { void send(String mail, String code); }`, `interface Codes { String next(); }`, `interface Time { long millis(); }`. Constructor `PasswordReset(Users, Mailer, Codes, Time)`. `void request(String mail)`: known address → send a new code (it replaces the old one); an unknown address must be ignored silently. `boolean confirm(String mail, String code)`: true exactly once, and only within 10 minutes (600 000 ms, limit included).',
    `import java.util.*;

interface Users { boolean exists(String mail); }
interface Mailer { void send(String mail, String code); }
interface Codes { String next(); }
interface Time { long millis(); }
class PasswordReset {
    PasswordReset(Users u, Mailer m, Codes c, Time t) {}
    void request(String mail) { System.out.println("smtp to " + mail); }
    boolean confirm(String mail, String code) { return true; }
}`,
    `long[] now = {1_000};
int[] n = {0};
List<String> sent = new ArrayList<>();
PasswordReset r = new PasswordReset(Set.of("ana@x", "bo@x")::contains, (m, c) -> sent.add(m + ":" + c), () -> "c" + ++n[0], () -> now[0]);
r.request("eve@x");
checkEq(List.of(), sent, "unknown address: no mail, no exception");
r.request("ana@x");
checkEq(List.of("ana@x:c1"), sent, "mail with code");
check(!r.confirm("ana@x", "wrong"), "wrong code");
check(!r.confirm("bo@x", "c1"), "code of another user");
check(r.confirm("ana@x", "c1"), "right code");
check(!r.confirm("ana@x", "c1"), "only once");
r.request("ana@x"); r.request("ana@x");
check(!r.confirm("ana@x", "c2"), "replaced code");
now[0] += 600_000;
check(r.confirm("ana@x", "c3"), "exactly ten minutes");
r.request("bo@x");
now[0] += 600_001;
check(!r.confirm("bo@x", "c4"), "too late");`,
    `import java.util.*;

interface Users { boolean exists(String mail); }
interface Mailer { void send(String mail, String code); }
interface Codes { String next(); }
interface Time { long millis(); }

class PasswordReset {
    private static final long VALID_MS = 600_000;
    private record Pending(String code, long since) {}

    private final Users users;
    private final Mailer mailer;
    private final Codes codes;
    private final Time time;
    private final Map<String, Pending> pending = new HashMap<>();

    PasswordReset(Users u, Mailer m, Codes c, Time t) { users = u; mailer = m; codes = c; time = t; }

    void request(String mail) {
        if (!users.exists(mail)) return;       // do not reveal which addresses exist
        String code = codes.next();
        pending.put(mail, new Pending(code, time.millis()));
        mailer.send(mail, code);
    }

    boolean confirm(String mail, String code) {
        Pending p = pending.get(mail);
        if (p == null || !p.code().equals(code) || time.millis() - p.since() > VALID_MS) return false;
        pending.remove(mail);
        return true;
    }
}`],
  ['c', 'Contract test', 'Write `class StackContract` with `static List<String> violations(Supplier<IntStack> factory)` for the given `interface IntStack { void push(int x); int pop(); boolean isEmpty(); }`. Each rule is checked with a **new** stack; the result contains the names of the broken rules in this order: `"new is empty"`, `"push makes non-empty"`, `"lifo"` (push 1, 2, 3 → pop 3, 2, 1), `"empty after pops"`, `"pop on empty throws"` (`NoSuchElementException`, nothing else). An unexpected `RuntimeException` counts as a violation of the rule and must not end the check.',
    `import java.util.*;
import java.util.function.*;

interface IntStack { void push(int x); int pop(); boolean isEmpty(); }
class StackContract {
    static List<String> violations(Supplier<IntStack> factory) { return List.of(); }
}`,
    `class Good implements IntStack {
    final ArrayDeque<Integer> d = new ArrayDeque<>();
    public void push(int x) { d.push(x); }
    public int pop() { return d.pop(); }
    public boolean isEmpty() { return d.isEmpty(); }
}
class Queue extends Good { public int pop() { return d.removeLast(); } }
class Zero extends Good { public int pop() { return d.isEmpty() ? 0 : d.pop(); } }
class Broken extends Good { public void push(int x) { throw new IllegalStateException(); } }
class Full extends Good { public boolean isEmpty() { return false; } public int pop() { if (d.isEmpty()) throw new IllegalStateException(); return d.pop(); } }
checkEq(List.of(), StackContract.violations(Good::new), "correct implementation");
checkEq(List.of("lifo"), StackContract.violations(Queue::new), "fifo");
checkEq(List.of("pop on empty throws"), StackContract.violations(Zero::new), "returns 0");
checkEq(List.of("push makes non-empty", "lifo", "empty after pops"), StackContract.violations(Broken::new), "exceptions are violations");
checkEq(List.of("new is empty", "empty after pops", "pop on empty throws"), StackContract.violations(Full::new), "wrong exception type");`,
    `import java.util.*;
import java.util.function.*;

interface IntStack { void push(int x); int pop(); boolean isEmpty(); }

class StackContract {
    static List<String> violations(Supplier<IntStack> factory) {
        Map<String, Predicate<IntStack>> rules = new LinkedHashMap<>();
        rules.put("new is empty", IntStack::isEmpty);
        rules.put("push makes non-empty", s -> { s.push(1); return !s.isEmpty(); });
        rules.put("lifo", s -> { fill(s); return s.pop() == 3 && s.pop() == 2 && s.pop() == 1; });
        rules.put("empty after pops", s -> { fill(s); s.pop(); s.pop(); s.pop(); return s.isEmpty(); });
        rules.put("pop on empty throws", s -> {
            try { s.pop(); return false; } catch (NoSuchElementException e) { return true; }
        });
        List<String> broken = new ArrayList<>();
        rules.forEach((name, rule) -> {
            boolean ok;
            try { ok = rule.test(factory.get()); } catch (RuntimeException e) { ok = false; }
            if (!ok) broken.add(name);
        });
        return broken;
    }
    private static void fill(IntStack s) { s.push(1); s.push(2); s.push(3); }
}`],
],
'design-principles': [
  ['m', 'What does DRY demand?', ['One authoritative representation per piece of knowledge', 'No two equal lines', 'One class per file', 'No loops'], 0, 'It is about knowledge and not about characters.'],
  ['m', 'Two methods look alike but change for different reasons. What should you do?', ['Merge them with a flag', 'Leave them separate', 'Delete one', 'Make both static'], 1, 'The similarity is a coincidence; merging would couple the reasons.'],
  ['m', 'What is a typical symptom of a wrong abstraction?', ['Short names', 'A final class', 'Boolean parameters that switch between callers', 'A private constructor'], 2, 'Each flag stands for a difference that does not belong in there.'],
  ['m', 'What does the rule of three say?', ['Three parameters per method', 'Three layers per application', 'Three tests per class', 'Abstract only at the third occurrence'], 3, 'By then you can see what is really common.'],
  ['m', 'What does YAGNI warn against?', ['Building functions before they are needed', 'Writing tests', 'Using libraries', 'Long variable names'], 0, 'You aren’t gonna need it.'],
  ['m', 'For which decision is thinking ahead most justified?', ['The name of a local variable', 'The format of a public API', 'The order of private methods', 'A log message'], 1, 'It is expensive to reverse.'],
  ['m', 'Which combination is wanted?', ['High coupling, high cohesion', 'High coupling, low cohesion', 'Low coupling, high cohesion', 'Low coupling, low cohesion'], 2, 'Know little of others, belong together inside.'],
  ['m', 'Which form of coupling is the strongest?', ['A parameter of a primitive type', 'A small interface', 'An event', 'Shared global mutable state'], 3, 'Everybody can change it at any time.'],
  ['m', 'How do you find hidden coupling that no import shows?', ['Look for files that are often changed in the same commit', 'Count the lines', 'Measure the start-up time', 'Read the manifest'], 0, 'The version history knows it.'],
  ['m', 'What is the “functional core” of a program?', ['Its main method', 'Pure functions that take decisions without I/O', 'All lambdas', 'The database'], 1, 'The shell around it loads and stores.'],
  ['m', 'Which call follows Tell-Don’t-Ask?', ['`if (cart.getItems().size() < 10) cart.getItems().add(x)`', '`cart.setItems(newList)`', '`cart.add(x)`', '`cart.getItems().add(x)`'], 2, 'The cart itself protects its limit.'],
  ['m', 'Which line violates the Law of Demeter?', ['`list.stream().map(f).toList()`', '`sb.append(1).append(2)`', '`this.repo.save(x)`', '`order.getCustomer().getAddress().getZip()`'], 3, 'It knows the structure of three foreign classes.'],
  ['m', 'What does “parse, don’t validate” recommend?', ['Turn input into a type that can only hold valid values', 'Never check input', 'Use regular expressions', 'Validate in every method again'], 0, 'After the border nobody has to check again.'],
  ['m', 'What does command-query separation say?', ['SQL and Java should be separated', 'A method either changes something or answers a question', 'Commands need two threads', 'Queries must be static'], 1, 'Queries can then be called without fear.'],
  ['m', 'Why does an `InstrumentedHashSet extends HashSet` count twice in `addAll`?', ['HashSet has two tables', 'The hash is computed twice', '`HashSet.addAll` calls the overridden `add`', 'addAll is static'], 2, 'The subclass depends on an undocumented detail of the superclass.'],
  ['m', 'What does Effective Java recommend for a constructor with a `List` parameter in an immutable class?', ['Store the reference', 'Make the list static', 'Use an array', 'Make a defensive copy, e.g. `List.copyOf`'], 3, 'Otherwise the caller can change the object from outside.'],
  ['m', 'What should a method return when there are no results?', ['An empty collection', '`null`', 'An exception', 'A list with null'], 0, 'Callers need no special case.'],
  ['m', 'Why is `double` unsuitable for money?', ['It is too slow', 'Many decimal fractions cannot be represented exactly', 'It has no sign', 'It cannot be printed'], 1, 'Use BigDecimal or whole cents.'],
  ['m', 'Two microservices of different teams need the same small DTO. What is often better?', ['A common database table', 'A shared library for everything', 'Each has its own copy', 'A static global object'], 2, 'A shared library would force common releases.'],
  ['m', 'What is **not** a condition for an immutable class?', ['Private final fields', 'No setters', 'Defensive copies of mutable parts', 'A synchronized constructor'], 3, 'Immutable objects need no synchronisation.'],
  ['o', `import java.util.*;
class S extends HashSet<Integer> {
    int n;
    @Override public boolean add(Integer i) { n++; return super.add(i); }
    @Override public boolean addAll(Collection<? extends Integer> c) { n += c.size(); return super.addAll(c); }
}
public class Main {
    public static void main(String[] args) {
        S s = new S();
        s.addAll(List.of(1, 2, 3, 4));
        System.out.println(s.n + " " + s.size());
    }
}`, ['4 4', '8 4', '8 8', '4 8'], 1, 'Four counted in addAll and four in add, which addAll calls.'],
  ['o', `import java.util.*;
record Team(List<String> names) {}
record Safe(List<String> names) { Safe { names = List.copyOf(names); } }
public class Main {
    public static void main(String[] args) {
        List<String> l = new ArrayList<>(List.of("a"));
        Team t = new Team(l); Safe s = new Safe(l);
        l.add("b");
        System.out.println(t.names().size() + " " + s.names().size());
    }
}`, ['1 1', '2 2', '2 1', '1 2'], 2, 'A record alone is only shallowly immutable.'],
  ['o', `System.out.println((0.1 + 0.2 == 0.3) + " " + new java.math.BigDecimal("0.1").add(new java.math.BigDecimal("0.2"))
    + " " + (10 + 20) / 100.0);`, ['true 0.3 0.3', 'false 0.30 0.3', 'true 0.30 0.3', 'false 0.3 0.3'], 3, 'double cannot represent 0.1 exactly; BigDecimal from strings can.'],
  ['o', `class Account {
    private int cents = 100;
    int getCents() { return cents; }
    void setCents(int c) { cents = c; }
    boolean withdraw(int c) { if (c > cents) return false; cents -= c; return true; }
}
public class Main {
    public static void main(String[] args) {
        Account a = new Account(), b = new Account();
        for (int c : new int[]{70, 70}) { a.setCents(a.getCents() - c); b.withdraw(c); }
        System.out.println(a.getCents() + " " + b.getCents());
    }
}`, ['-40 30', '30 30', '-40 -40', '-40 100'], 0, 'The caller with get and set has forgotten the rule; withdraw cannot forget it.'],
  ['o', `record Percent(int v) {
    Percent { if (v < 0 || v > 100) throw new IllegalArgumentException("bad " + v); }
}
public class Main {
    public static void main(String[] args) {
        int ok = 0; String last = "";
        for (int v : new int[]{0, 100, 101, -1, 50})
            try { new Percent(v); ok++; } catch (IllegalArgumentException e) { last = e.getMessage(); }
        System.out.println(ok + " " + last);
    }
}`, ['5 ', '3 bad -1', '2 bad 101', '3 bad 101'], 1, '0, 100 and 50 are valid; the last rejected value is −1.'],
  ['o', `List<String> log = new ArrayList<>();
Supplier<Integer> query = () -> { log.add("q"); return log.size(); };
System.out.println(query.get() + " " + query.get() + " " + query.get().equals(query.get()));`, ['1 1 true', '1 2 true', '1 2 false', '2 2 false'], 2, 'A “query” with a side effect gives another answer each time.'],
  ['o', `Object o = null;
try { Objects.requireNonNull(o, "customer"); }
catch (NullPointerException e) { System.out.print(e.getMessage() + " "); }
System.out.println(Objects.requireNonNullElse(null, "none") + " " + Objects.toString(o, "-"));`, ['null none -', 'customer null -', 'customer none null', 'customer none -'], 3, 'The message names the guilty parameter; the other two supply defaults.'],
  ['o', `class Cfg {
    static int calls;
    static int rate() { calls++; return 19; }
    static int gross(int net) { return net + net * rate() / 100; }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(Cfg.gross(200) + " " + Cfg.gross(50) + " " + Cfg.calls);
    }
}`, ['238 59 2', '238 60 2', '219 69 2', '238 59 1'], 0, '50 * 19 / 100 = 9 in whole numbers; the rate is in a single place.'],
  ['o', `static List<String> find(boolean any) { return any ? List.of("x") : List.of(); }
int n = 0;
for (String s : find(false)) n++;
for (String s : find(true)) n++;
System.out.println(n + " " + find(false).isEmpty());`, ['2 true', '1 true', 'NullPointerException', '1 false'], 1, 'An empty list needs no special treatment in the loop.'],
  ['o', `record Address(String zip) {}
record Customer(Address address) {}
record Order(Customer customer) { String zip() { return customer.address().zip(); } }
public class Main {
    public static void main(String[] args) {
        Object o = new Order(new Customer(new Address("500081")));
        String viaPattern = o instanceof Order(Customer(Address(String z))) ? z.substring(0, 3) : "?";
        System.out.println(viaPattern + " " + ((Order) o).zip().length());
    }
}`, ['500081 6', '? 6', '500 6', '500 3'], 2, 'Nested data may be read by pattern; a method hides the structure from callers.'],
  ['o', `import java.util.Date;
class Period { final Date start; Period(Date s) { start = new Date(s.getTime()); } Date start() { return start; } }
public class Main {
    public static void main(String[] args) {
        Date d = new Date(1000);
        Period p = new Period(d);
        d.setTime(5);
        long a = p.start().getTime();
        p.start().setTime(7);
        System.out.println(a + " " + p.start().getTime());
    }
}`, ['5 7', '1000 1000', '5 5', '1000 7'], 3, 'The copy protects the way in, but the accessor hands out the mutable object.'],
  ['o', `Map<String, Integer> rates = Map.of("DE", 19, "FR", 20);
int sum = 0;
for (String c : List.of("DE", "FR", "XX")) {
    Integer r = rates.get(c);
    sum += r == null ? 1000 : r;
}
System.out.println(sum + " " + rates.getOrDefault("XX", 0));`, ['1039 0', '39 0', '1039 null', 'NullPointerException'], 0, 'The missing key must be treated explicitly.'],
  ['t', 'What does DRY mean, and when do you accept duplication?', 'DRY says that every piece of knowledge should have a single authoritative representation. Knowledge is a rule, a formula, a format, not a sequence of characters. If the VAT rate occurs in ten files, one will be forgotten when it changes. I move it to a constant, a method or a type, or generate the other copies from one source.\nI accept duplication if two pieces only look alike and change for different reasons, between services of different teams, where a shared library would couple the releases, and in tests, where readability counts more. As a rule of thumb I wait for the third occurrence, since a wrong abstraction is harder to remove than a copy.'],
  ['t', 'Explain coupling and cohesion with examples from Java.', 'Coupling is the degree to which one class depends on the details of another. A class that reads public fields or static mutable state of another is tightly coupled; one that receives a small interface in its constructor is loosely coupled. Inheritance is a strong coupling, because the subclass depends on how the superclass works inside.\nCohesion is the degree to which the parts of a class belong together. If all methods use the same fields for one purpose, it is high. A class Utils with date, string and tax methods has low cohesion. The aim is low coupling with high cohesion, since a change then stays in one place. The Git history shows where that fails.'],
  ['t', 'Why does Effective Java prefer composition to inheritance?', 'Inheritance breaks encapsulation: the subclass depends on implementation details of the superclass, even undocumented ones. The example is a HashSet that counts insertions. It overrides add and addAll, but HashSet.addAll calls add internally, so everything is counted twice. If the superclass changes this in a later version, the subclass changes its behaviour as well.\nWith composition the class has a private field of type Set and forwards calls. It depends only on the documented contract, works with every Set implementation, and offers only the methods that I want. Inheritance is right for a real is-a relation, when the superclass was designed for it, or within a package that I control.'],
  ['t', 'How do you make a class immutable, and what are the benefits?', 'The class is final, or its constructors are private with static factories, so that no subclass can add mutable state. All fields are private and final, there are no setters, and mutable parts such as lists are copied on the way in and not handed out directly, for example with List.copyOf. Methods that change something return a new object. A record gives most of this, except the copies.\nImmutable objects are thread-safe without locks, can be shared, cached and used as map keys, and they can never be in an invalid state after construction. The price is additional objects, which is usually irrelevant; for many small steps one uses a mutable builder.'],
  ['t', 'What is the difference between KISS and YAGNI?', 'KISS is about the way in which something is solved: among several solutions for the present requirement I take the one with the fewest concepts. YAGNI is about what is built: nothing that is not required now. A plug-in system for a program with one format violates YAGNI; a clever stream chain that nobody can read violates KISS.\nBoth have limits. YAGNI is not an excuse for missing tests or bad names, because these are what make later changes cheap. And for decisions that can hardly be reversed, such as the schema of a table with millions of rows or a public API, I think about foreseeable requirements, even if I do not implement them yet.'],
  ['t', 'What do “tell, don’t ask” and the Law of Demeter have in common?', 'Both keep knowledge where it belongs. Tell-Don’t-Ask says that a caller should not fetch data from an object, decide, and write the result back, but tell the object what to do. account.withdraw(50) keeps the rule about the limit within Account. The Law of Demeter says that a method should talk only to its direct collaborators, not to the parts of the parts.\nIn both cases the caller knows less about the structure of others, and changes stay local. Both can be exaggerated. For pure data such as records and DTOs reading nested values is normal, and a fluent API with many dots is no violation, because it always returns the same abstraction.'],
  ['t', 'What does failing fast mean, and how do you implement it in Java?', 'A program should report an error where it arises and not go on with invalid data. Otherwise the exception occurs far away from the cause, or wrong data are stored. In constructors and public methods I check parameters with Objects.requireNonNull or an IllegalArgumentException with a message that contains the value. Configuration is checked at start-up, in Spring with validated configuration properties.\nEven better are types that make the error impossible: a record Percent that checks its range, an enum rather than a string, separate types for customer and order numbers. At the outer border of the system, on the other hand, I collect all validation errors and report them together, because a user wants to see them all.'],
  ['t', 'Principles contradict each other. Give an example and your decision.', 'Two services need the same address DTO. DRY suggests a shared library; low coupling suggests a copy in each service. With the library, each change to the DTO means that both services have to be updated and possibly released together, although they belong to different teams. I choose the copy, and test the contract between them instead.\nWithin one service I would decide the other way round, since a change there is made in one commit and the compiler finds all places. My questions are: how likely is the change, how expensive is a wrong decision, and who has to coordinate? Reversible decisions I make quickly and simply, irreversible ones with more care.'],
  ['t', 'Which items of Effective Java influence your daily work most?', 'I name a few and give the reason. Minimise mutability: records and final fields by default, because this removes whole classes of errors. Composition over inheritance: wrappers and injected collaborators. Refer to objects by their interfaces, return empty collections rather than null, and use Optional only as a return type. Defensive copies in constructors.\nAlso static factory methods, since they have names and may return cached or hidden types, and try-with-resources. Some items have become easier since the last edition: records generate equals, hashCode and toString, sealed interfaces with pattern matching replace tagged classes. The reasoning in the book is still valid, even where the syntax has changed.'],
  ['t', 'How do you proceed in a code review with regard to design?', 'From large to small. First I ask whether the change solves the problem and whether it is at the right place in the architecture. Then the structure: does a class have several reasons to change, is there repeated knowledge, do dependencies point in the right direction, is there something that nobody needs yet? After that robustness: edge cases, errors, concurrency, tests.\nStyle comes last and should be checked by tools. I formulate concretely and with a reason, for example this rule now exists in two places, if the limit changes we will forget one. I distinguish between must and suggestion, and praise good solutions. The aim is that the next change will be cheap, not that the code looks like mine.'],
  ['c', 'Composition instead of inheritance', 'Write `class Bounded<E>` (no subclass of a collection) with constructor `Bounded(int max)` (`max < 1` → `IllegalArgumentException`), `boolean add(E e)` (false if full or already contained), `int addAll(Collection<? extends E> c)` (number of elements really added), `int rejected()` (number of all refused elements so far) and `List<E> items()` (insertion order; a snapshot that callers cannot modify and that does not change later). `null` → `NullPointerException`.',
    `import java.util.*;

class Bounded<E> extends LinkedHashSet<E> {
    private final int max;
    private int rejected;
    Bounded(int max) { this.max = max; }
    @Override public boolean add(E e) { if (size() >= max) { rejected++; return false; } return super.add(e); }
    int rejected() { return rejected; }
    List<E> items() { return new ArrayList<>(this); }
}`,
    `Bounded<String> b = new Bounded<>(3);
check(b.add("x") && b.add("a") && !b.add("x"), "duplicate refused");
checkEq(1, b.rejected(), "counted");
List<String> before = b.items();
checkEq(1, b.addAll(List.of("a", "m", "n")), "one of three fits");
checkEq(3, b.rejected(), "duplicate + full");
checkEq(List.of("x", "a", "m"), b.items(), "insertion order");
checkEq(List.of("x", "a"), before, "snapshot");
boolean ro = false, npe = false, ill = false;
try { b.items().add("z"); } catch (UnsupportedOperationException e) { ro = true; }
try { b.add(null); } catch (NullPointerException e) { npe = true; }
try { new Bounded<String>(0); } catch (IllegalArgumentException e) { ill = true; }
check(ro && npe && ill, "read-only, null and max are checked");
check(!((Object) b instanceof Collection), "composition, not inheritance");`,
    `import java.util.*;

class Bounded<E> {
    private final Set<E> set = new LinkedHashSet<>();
    private final int max;
    private int rejected;

    Bounded(int max) {
        if (max < 1) throw new IllegalArgumentException("max " + max);
        this.max = max;
    }
    boolean add(E e) {
        Objects.requireNonNull(e);
        if (set.size() < max && set.add(e)) return true;
        rejected++;
        return false;
    }
    int addAll(Collection<? extends E> c) {
        int added = 0;
        for (E e : c) if (add(e)) added++;
        return added;
    }
    int rejected() { return rejected; }
    List<E> items() { return List.copyOf(set); }
}`],
  ['c', 'A type that is always valid', 'Write `record Money(long cents, String currency)`: currency exactly three capital letters A–Z, otherwise `IllegalArgumentException`; negative amounts are allowed. `static Money parse(String s)` reads `"12.50 EUR"`, `"-0.05 USD"` or `"7 EUR"` (a point, zero or exactly two decimals, one blank), everything else → `IllegalArgumentException`. `Money plus(Money o)` (different currency → `IllegalArgumentException`, overflow → `ArithmeticException`). `List<Money> split(int n)`: n parts whose sum is exact, larger parts first (amount ≥ 0, `n ≥ 1`). `toString()` gives the format of `parse` with two decimals.',
    `import java.util.*;

record Money(long cents, String currency) {
    static Money parse(String s) {
        String[] p = s.split(" ");
        return new Money((long) (Double.parseDouble(p[0]) * 100), p[1]);
    }
    Money plus(Money o) { return new Money(cents + o.cents, currency); }
    List<Money> split(int n) { return Collections.nCopies(n, new Money(cents / n, currency)); }
}`,
    `checkEq(new Money(1250, "EUR"), Money.parse("12.50 EUR"), "decimals");
checkEq(new Money(-5, "USD"), Money.parse("-0.05 USD"), "small negative amount");
checkEq(new Money(700, "EUR"), Money.parse("7 EUR"), "no decimals");
checkEq(new Money(1999, "EUR"), Money.parse("19.99 EUR"), "no rounding error");
int bad = 0;
for (String s : List.of("12.5 EUR", "12,50 EUR", "EUR", "1.00 eur", "1.00  EUR", "", "1.00 EURO", "x EUR"))
    try { Money.parse(s); } catch (IllegalArgumentException e) { bad++; }
checkEq(8, bad, "rejected inputs");
checkEq("-0.05 USD", Money.parse("-0.05 USD").toString(), "toString negative");
checkEq("12.50 EUR", new Money(1250, "EUR").toString(), "toString");
checkEq(new Money(300, "EUR"), new Money(100, "EUR").plus(new Money(200, "EUR")), "plus");
int refused = 0;
try { new Money(1, "EUR").plus(new Money(1, "USD")); } catch (IllegalArgumentException e) { refused++; }
try { new Money(Long.MAX_VALUE, "EUR").plus(new Money(1, "EUR")); } catch (ArithmeticException e) { refused++; }
try { new Money(1, "E1R"); } catch (IllegalArgumentException e) { refused++; }
checkEq(3, refused, "currency, overflow, constructor");
checkEq(List.of(34L, 33L, 33L), new Money(100, "EUR").split(3).stream().map(Money::cents).toList(), "nothing is lost");`,
    `import java.util.*;
import java.util.regex.*;

record Money(long cents, String currency) {
    private static final Pattern FORMAT = Pattern.compile("(-?)(\\\\d{1,16})(?:\\\\.(\\\\d{2}))? ([A-Z]{3})");

    Money {
        if (!currency.matches("[A-Z]{3}")) throw new IllegalArgumentException("currency " + currency);
    }

    static Money parse(String s) {
        Matcher m = FORMAT.matcher(s);
        if (!m.matches()) throw new IllegalArgumentException("not an amount: " + s);
        long cents = Long.parseLong(m.group(2)) * 100 + (m.group(3) == null ? 0 : Long.parseLong(m.group(3)));
        return new Money(m.group(1).isEmpty() ? cents : -cents, m.group(4));
    }

    Money plus(Money o) {
        if (!currency.equals(o.currency)) throw new IllegalArgumentException(currency + " + " + o.currency);
        return new Money(Math.addExact(cents, o.cents), currency);
    }

    List<Money> split(int n) {
        if (n < 1 || cents < 0) throw new IllegalArgumentException("cannot split");
        List<Money> parts = new ArrayList<>();
        for (int i = 0; i < n; i++) parts.add(new Money(cents / n + (i < cents % n ? 1 : 0), currency));
        return parts;
    }

    @Override public String toString() {
        long abs = Math.abs(cents);
        return (cents < 0 ? "-" : "") + abs / 100 + "." + (abs % 100 < 10 ? "0" : "") + abs % 100 + " " + currency;
    }
}`],
  ['c', 'Separate deciding from doing', 'Given `record Stock(String sku, int onHand, int minimum, int packSize)` and `record Purchase(String sku, int packs)`. Write `class Restock` with the pure function `static List<Purchase> plan(List<Stock> all, Map<String, Integer> alreadyOrdered)` (order only if `onHand + ordered < minimum`; as many whole packs as are needed to reach the minimum; order of the input) and the shell `static int run(Supplier<List<Stock>> load, Map<String, Integer> alreadyOrdered, Consumer<Purchase> send)`: loads once, sends each purchase, returns the number of purchases. If `send` throws a `RuntimeException`, go on with the next one and do not count the failed one.',
    `import java.util.*;
import java.util.function.*;

record Stock(String sku, int onHand, int minimum, int packSize) {}
record Purchase(String sku, int packs) {}
class Restock {
    static List<Purchase> plan(List<Stock> all, Map<String, Integer> alreadyOrdered) { return List.of(); }
    static int run(Supplier<List<Stock>> load, Map<String, Integer> alreadyOrdered, Consumer<Purchase> send) {
        for (Stock s : load.get()) if (s.onHand() < s.minimum()) send.accept(new Purchase(s.sku(), 1));
        return load.get().size();
    }
}`,
    `List<Stock> all = List.of(new Stock("pen", 3, 20, 10), new Stock("ink", 5, 5, 2), new Stock("cup", 0, 9, 4), new Stock("map", 1, 6, 5));
checkEq(List.of(new Purchase("pen", 2), new Purchase("cup", 3), new Purchase("map", 1)), Restock.plan(all, Map.of()), "whole packs, rounded up");
checkEq(List.of(new Purchase("pen", 1), new Purchase("map", 1)), Restock.plan(all, Map.of("pen", 7, "cup", 9)), "ordered goods count");
int[] loads = {0};
List<String> sent = new ArrayList<>();
int n = Restock.run(() -> { loads[0]++; return all; }, Map.of(), p -> {
    if (p.sku().equals("pen")) throw new IllegalStateException("supplier offline");
    sent.add(p.sku());
});
checkEq(2, n, "failed one is not counted");
checkEq(List.of("cup", "map"), sent, "the others are sent");
checkEq(1, loads[0], "loaded once");`,
    `import java.util.*;
import java.util.function.*;

record Stock(String sku, int onHand, int minimum, int packSize) {}
record Purchase(String sku, int packs) {}

class Restock {
    static List<Purchase> plan(List<Stock> all, Map<String, Integer> alreadyOrdered) {
        List<Purchase> out = new ArrayList<>();
        for (Stock s : all) {
            int missing = s.minimum() - s.onHand() - alreadyOrdered.getOrDefault(s.sku(), 0);
            if (missing > 0) out.add(new Purchase(s.sku(), Math.ceilDiv(missing, s.packSize())));
        }
        return out;
    }

    static int run(Supplier<List<Stock>> load, Map<String, Integer> alreadyOrdered, Consumer<Purchase> send) {
        int ok = 0;
        for (Purchase p : plan(load.get(), alreadyOrdered)) {
            try {
                send.accept(p);
                ok++;
            } catch (RuntimeException e) {
                System.err.println("not sent: " + p);
            }
        }
        return ok;
    }
}`],
],
'code-smells-refactoring': [
  ['m', 'What is refactoring by definition?', ['Changing the structure without changing the observable behaviour', 'Rewriting a module from scratch', 'Fixing errors in production', 'Making a program faster'], 0, 'Each small step leaves the program working.'],
  ['m', 'What does the picture of the two hats say?', ['Two people must review', 'Either add behaviour or restructure, never both in one step', 'Use two branches', 'Write two tests per method'], 1, 'Otherwise you do not know what turned the test red.'],
  ['m', 'What is a code smell?', ['A compile error', 'A failed test', 'A sign that may point to a deeper problem', 'A security hole'], 2, 'It is a reason to look, not a verdict.'],
  ['m', 'Which smell does `transfer(String from, String to, int amount)` show?', ['Feature Envy', 'Dead Code', 'Middle Man', 'Primitive Obsession'], 3, 'Two swapped strings are not noticed by the compiler.'],
  ['m', '`print(doc, true)`: what is the smell and the cure?', ['Flag argument; two methods with names or an enum', 'Long method; extract', 'Data clump; extract class', 'Dead code; delete'], 0, 'At the point of call nobody knows what true means.'],
  ['m', 'A method of `Report` uses five getters of `Order` and nothing of its own. Which smell?', ['Divergent Change', 'Feature Envy', 'Refused Bequest', 'Shotgun Surgery'], 1, 'It wants to move to Order.'],
  ['m', 'What is the difference between Shotgun Surgery and Divergent Change?', ['There is none', 'Shotgun Surgery concerns tests only', 'One reason hits many classes; one class is hit by many reasons', 'Divergent Change means a merge conflict'], 2, 'The first needs joining, the second splitting.'],
  ['m', 'What does a characterization test check?', ['The wishes of the customer', 'The speed', 'The style', 'What the code does today, right or wrong'], 3, 'It protects the present behaviour during the restructuring.'],
  ['m', 'What is a seam in the sense of Michael Feathers?', ['A place where behaviour can be changed without editing the code there', 'A gap in the test coverage', 'A merge commit', 'The border between two servers'], 0, 'An overridable method or a parameter, for example.'],
  ['m', 'Which move cures a comment that serves as a heading within a long method?', ['Inline Method', 'Extract Method with this name', 'Delete the comment', 'Move Field'], 1, 'The comment is the name of the missing method.'],
  ['m', 'What are guard clauses?', ['Locks around a method', 'Checks in the database', 'Special cases handled at the beginning with an early return', 'Annotations for null'], 2, 'The main path remains without nesting.'],
  ['m', 'When is a `switch` over a type a smell?', ['Always', 'Never', 'When it uses arrows', 'When the same `switch` occurs in several places'], 3, 'A single exhaustive switch is fine.'],
  ['m', 'What is the Strangler Fig approach?', ['Replacing a system function by function behind a facade', 'Deleting old code at once', 'Freezing all features', 'A pattern for thread pools'], 0, 'The old system is used less and less until it can be removed.'],
  ['m', 'What is Branch by Abstraction?', ['A Git branch of several months', 'Old and new implementation behind one interface on the main branch, selected by a switch', 'An abstract class with branches', 'A test strategy'], 1, 'There is no long-lived branch to merge.'],
  ['m', 'What is the cyclomatic complexity of a method with two `if`s and one `for`?', ['2', '3', '4', '6'], 2, 'One plus the number of branches.'],
  ['m', 'Which file should be improved first?', ['The ugliest', 'The oldest', 'The longest', 'The one that is complex and often changed'], 3, 'There each improvement pays off with the next change.'],
  ['m', 'What is the smell Refused Bequest?', ['A subclass does not want much of what it inherits', 'A method without a caller', 'Too many parameters', 'A class without fields'], 0, 'Often delegation is better than inheritance there.'],
  ['m', 'What does Introduce Parameter Object do with `street, zip, city`?', ['It makes them static', 'It groups them in a type such as `Address`', 'It stores them in a map', 'It removes them'], 1, 'The new type can then attract behaviour.'],
  ['m', 'What should you do with code that has not been called for two years?', ['Comment it out', 'Mark it with TODO', 'Delete it, the version control keeps it', 'Move it to util'], 2, 'Dead code costs reading time in every change.'],
  ['m', 'What is a good first step for a method that calls `LocalDate.now()` in the middle?', ['Rewrite it', 'Change the system time', 'Delete the line', 'Extract the call into an overridable method or pass a Clock'], 3, 'Then the test can determine the date.'],
  ['o', `static int nested(int age, boolean member) {
    int r;
    if (age >= 0) { if (age < 18) { r = 5; } else { if (member) { r = 8; } else { r = 10; } } } else { r = -1; }
    return r;
}
static int guarded(int age, boolean member) {
    if (age < 0) return -1;
    if (age < 18) return 5;
    return member ? 8 : 10;
}
int same = 0;
for (int a = -1; a < 20; a++) for (boolean m : new boolean[]{true, false}) if (nested(a, m) == guarded(a, m)) same++;
System.out.println(same + " " + guarded(18, true));`, ['40 8', '42 8', '42 5', '21 8'], 1, '21 ages times 2: the guard clauses behave identically.'],
  ['o', `double a = 1.005 * 100;
System.out.println(Math.round(a) + " " + new java.math.BigDecimal("1.005").movePointRight(2).setScale(0, java.math.RoundingMode.HALF_UP));`, ['101 101', '101 100', '100 101', '100 100'], 2, 'A move from double to exact numbers is a change in behaviour: a golden master would report it.'],
  ['o', `class Old { protected int hour() { return 99; } String part() { return hour() < 12 ? "am" : "pm"; } }
public class Main {
    public static void main(String[] args) {
        StringBuilder sb = new StringBuilder();
        for (int h : new int[]{0, 11, 12})
            sb.append(new Old() { protected int hour() { return h; } }.part()).append(" ");
        System.out.println(sb.toString().trim() + " " + new Old().part());
    }
}`, ['pm pm pm pm', 'am am am pm', 'am pm pm pm', 'am am pm pm'], 3, 'The overridden method is the seam through which the test sets the hour.'],
  ['o', `List<Integer> in = List.of(4, 7, 10);
int sum = 0, max = 0; List<Integer> even = new ArrayList<>();
for (int x : in) { sum += x; if (x > max) max = x; if (x % 2 == 0) even.add(x); }
boolean same = sum == in.stream().mapToInt(x -> x).sum()
    && max == in.stream().mapToInt(x -> x).max().orElse(0)
    && even.equals(in.stream().filter(x -> x % 2 == 0).toList());
System.out.println(same + " " + sum + " " + max + " " + even);`, ['true 21 10 [4, 10]', 'false 21 10 [4, 10]', 'true 21 7 [4, 10]', 'true 14 10 [4, 10]'], 0, 'Split Loop and Replace Loop with Pipeline keep the behaviour.'],
  ['o', `List<Integer> none = List.of();
int max = 0;
for (int x : none) if (x > max) max = x;
OptionalInt viaStream = none.stream().mapToInt(x -> x).max();
int neg = 0;
for (int x : List.of(-5, -2)) if (x > neg) neg = x;
System.out.println(max + " " + viaStream.isPresent() + " " + neg + " " + List.of(-5, -2).stream().mapToInt(x -> x).max().getAsInt());`, ['0 true -2 -2', '0 false 0 -2', '0 false -2 -2', '0 true 0 -2'], 1, 'The old loop has a bug with negative numbers. Correcting it is a change in behaviour, not a refactoring.'],
  ['o', `enum T {
    STD(4, 3), EXP(9, 1);
    final int price, days;
    T(int p, int d) { price = p; days = d; }
}
public class Main {
    static int oldPrice(String t) { switch (t) { case "STD": return 4; case "EXP": return 9; default: return 0; } }
    static int oldDays(String t) { switch (t) { case "STD": return 3; default: return 1; } }
    public static void main(String[] args) {
        boolean ok = true;
        for (T t : T.values()) ok &= t.price == oldPrice(t.name()) && t.days == oldDays(t.name());
        System.out.println(ok + " " + oldPrice("XXX") + " " + oldDays("XXX"));
    }
}`, ['false 0 1', 'true 4 3', 'true 0 1', 'true 0 0'], 2, 'For unknown types both old methods answered silently; with an enum this can no longer happen.'],
  ['o', `record Line(int cents, int qty) { int total() { return cents * qty; } }
public class Main {
    static int old(int[] c, int[] q) { int t = 0; for (int i = 0; i < c.length; i++) t += c[i] * q[i]; return t; }
    public static void main(String[] args) {
        System.out.print(java.util.stream.Stream.of(new Line(5, 2), new Line(3, 1)).mapToInt(Line::total).sum() + " ");
        try { System.out.println(old(new int[]{5, 3}, new int[]{2})); }
        catch (ArrayIndexOutOfBoundsException e) { System.out.println("lengths differ"); }
    }
}`, ['13 13', '16 lengths differ', '13 10', '13 lengths differ'], 3, 'With a list of lines the error cannot be written any more.'],
  ['o', `static String slow(int n) { String s = ""; for (int i = 0; i < n; i++) s += i % 10; return s; }
static String fast(int n) { StringBuilder sb = new StringBuilder(); for (int i = 0; i < n; i++) sb.append(i % 10); return sb.toString(); }
Random r = new Random(1);
int diff = 0;
for (int k = 0; k < 200; k++) { int n = r.nextInt(50); if (!slow(n).equals(fast(n))) diff++; }
System.out.println(diff + " " + fast(12));`, ['0 012345678901', '200 012345678901', '0 0123456789', '0 01234567891011'], 0, 'Comparing old and new with random inputs is a golden master.'],
  ['o', `class Customer { boolean member = true; int years = 3; }
public class Main {
    static boolean eligible(Customer c, int total) { return isLoyal(c) && isLarge(total); }
    static boolean isLoyal(Customer c) { return c.member && c.years >= 2; }
    static boolean isLarge(int total) { return total > 100 || total == 42; }
    public static void main(String[] args) {
        Customer c = new Customer(), n = new Customer();
        n.years = 1;
        System.out.println(eligible(c, 100) + " " + eligible(c, 42) + " " + eligible(n, 500));
    }
}`, ['true true false', 'false true false', 'false false false', 'false true true'], 1, 'Decompose Conditional: names for conditions, and the odd special case 42 is preserved.'],
  ['o', `int calls = 0;
int[] c = {0};
IntSupplier price = () -> { c[0]++; return 10; };
int temp = price.getAsInt();
int a = temp + temp;
int b = price.getAsInt() + price.getAsInt();
System.out.println((a == b) + " " + c[0]);`, ['true 2', 'false 3', 'true 3', 'true 4'], 2, 'Replacing a variable by a query is safe only if the query has no side effects.'],
  ['o', `class Shape { String type; int a, b; Shape(String t, int a, int b) { type = t; this.a = a; this.b = b; }
    int area() { return switch (type) { case "sq" -> a * a; case "re" -> a * b; default -> 0; }; } }
sealed interface S permits Sq, Re {}
record Sq(int a) implements S {}
record Re(int a, int b) implements S {}
public class Main {
    static int area(S s) { return switch (s) { case Sq(int a) -> a * a; case Re(int a, int b) -> a * b; }; }
    public static void main(String[] args) {
        System.out.println(new Shape("sq", 3, 7).area() + " " + area(new Sq(3)) + " " + new Shape("squ", 3, 0).area());
    }
}`, ['21 9 9', '9 9 9', '21 9 0', '9 9 0'], 3, 'The type code accepts a typing error silently and has a meaningless field b; the sealed version does not.'],
  ['o', `static int f(int x) {
    try { if (x > 0) return x; } finally { System.out.print("f" + x + " "); }
    return -1;
}
System.out.println(f(1) + f(0));`, ['f1 f0 0', 'f1 0', 'f0 f1 0', 'f1 f0 1'], 0, 'finally runs with an early return too, so guard clauses are safe with resources.'],
  ['t', 'What is refactoring, and how does it differ from a rewrite?', 'Refactoring changes the internal structure of code so that it becomes easier to understand and change, while its observable behaviour stays the same. It is done in small, named steps such as Extract Method or Move Field, and after each step the program compiles and the tests are green. One can stop at any time and deliver.\nA rewrite replaces code by new code. During that time there are two versions, knowledge about special cases is lost, and the benefit comes only at the end. It can be right for a small component with a clear specification. For large systems I would rather replace parts step by step behind a facade, the strangler fig approach.'],
  ['t', 'Name five code smells and the refactoring you would use.', 'A long method: I extract parts with meaningful names until it reads like a table of contents. A long parameter list: I group values that belong together in a record. Primitive obsession: an own type for money, e-mail or customer number, which validates itself. Feature envy: a method that mostly uses data of another class moves there.\nThe same switch over a type in several places: I move the branches into an enum or an interface, or use a sealed type with exhaustive switches. Shotgun surgery, where one change touches many classes, I cure by moving the scattered knowledge together. In each case I first ask whether the smell causes real trouble, for it is only a hint.'],
  ['t', 'How do you refactor code that has no tests?', 'I start with characterization tests: I call the code with many inputs and record the results as expected values, including strange ones. For many combinations I keep a copy of the old version and compare old and new with random inputs from a fixed seed. Coverage shows which branches are still missing.\nIf the code cannot be tested because it uses the database or the current time, I need a seam. With an automatic refactoring of the IDE I extract the call into a protected method and override it in the test, or I introduce a constructor parameter with a default. Only when the net is there do I start restructuring, in small steps with a commit each. Suspected bugs I report separately.'],
  ['t', 'Why should refactoring and new features be in separate commits?', 'If one commit both restructures and changes behaviour, a reviewer cannot see what is new in five hundred changed lines, and if a test fails it is unclear which part is guilty. Separate commits say: here nothing changes, please check only the form; and here is the new behaviour in twenty lines.\nIt also helps later: git bisect finds the guilty commit exactly, and a feature can be reverted without losing the better structure. The order is usually preparatory refactoring first, then the feature. Kent Beck says: make the change easy, then make the easy change. Whether both go into one pull request depends on the size, but the commits stay separate.'],
  ['t', 'How do you explain to a manager that refactoring is necessary?', 'I do not talk about beauty but about time and risk. For example: in the last quarter five of eight errors came from the invoice module, and a change there takes four days and not one, because the rules are in three places. If we join them, which takes three days, the next two planned features become cheaper by more than that.\nI propose small portions together with features that need this area anyway, so nobody has to approve a project without visible benefit. The data come from the version history: files that are often changed and complex. For areas that nobody touches I recommend doing nothing, which makes the proposal credible.'],
  ['t', 'Explain Replace Conditional with Polymorphism, and when you would not do it.', 'If the same distinction by type occurs in several methods, I create a type for each variant with one method per distinction. I copy one branch at a time into its variant, let the old code delegate, and run the tests. In the end the switch disappears and a new variant is added in a single place. An enum with fields or lambdas is often enough.\nI do not do it if there is only one switch with short branches, because then the logic is easier to read on one screen. With a closed set of types and many operations a sealed interface with an exhaustive switch is better, since the operations stay together and the compiler reports missing cases.'],
  ['t', 'What are cyclomatic and cognitive complexity, and how do you use them?', 'Cyclomatic complexity counts the independent paths through a method: one plus the number of branches, that is if, loops, cases, catch and the operators and/or. It is also a lower estimate for the number of tests. Cognitive complexity tries to measure how hard a method is to understand; it adds a penalty for nesting and counts a switch only once.\nI use them as an alarm, not as a goal. A limit in the build for new code prevents extremes. As a target for the entire code base they lead to methods that are split without sense. More interesting is the combination with the frequency of change, since a complex file that is changed weekly is the best candidate.'],
  ['t', 'How would you replace a large legacy module while the system stays in production?', 'I put an interface in front of the module, so that all callers go through one place. The old code is the first implementation. The new one is built beside it, function by function, and a configuration switch determines who gets which, first internal users, then a small percentage, then everybody. All of this happens on the main branch, so there is no large merge.\nFor critical calculations I run both in parallel for a while, return the old result and log differences. When a function runs only on the new code, I delete the old part immediately. Data need a plan of their own: either both use the same tables, or changes are synchronised during the transition.'],
  ['t', 'What is primitive obsession, and what do you gain by types of your own?', 'It is the habit of representing concepts of the domain by strings and numbers: an e-mail is a String, an amount a double, an id a long. Then the validation is repeated or forgotten, arguments can be swapped without a compiler error, and rules such as rounding have no home.\nA record such as EmailAddress or Money validates in its constructor, so each instance is valid. Methods with the parameters CustomerId and OrderId cannot be called the wrong way round. Behaviour finds its place, for instance plus and split in Money. The costs are small: some allocation, which the JIT compiler often removes, and a mapping for JSON and the database, for which there are converters.'],
  ['t', 'When is refactoring a bad idea?', 'When the code works, is stable and nobody has to change it, for then there is no return for the risk. When it will be switched off soon. When there is no safety net and no time to create one, shortly before a release. And when I do not yet understand what the code does; then I first write tests and read.\nAlso if the aim is only my taste: names and structure that a team is used to have a value. I watch the size too: if a restructuring cannot be divided into steps that can be delivered, I look for another way. A good test is the question which concrete change will become easier by it. If I have no answer, I leave it.'],
  ['c', 'Clean up a legacy method', 'Rewrite `Legacy.ship(int g, String t, boolean m)` as `class Shipping` with `enum Tariff { STANDARD, EXPRESS, PICKUP }` (nested) and `static int cost(int grams, Tariff tariff, boolean member)`. The behaviour must be **identical** for all known tariffs, including its peculiarities; the old names were `"S"`, `"E"`, `"P"`. In addition: negative weight → `IllegalArgumentException` (the only intended change).\n`int c; if (t.equals("S")) { if (g > 1000) { c = 700; if (g > 5000) { c = c + (g - 5000) / 1000 * 50; } } else { c = 400; } if (m) { c = c / 2; } } else { if (t.equals("E")) { c = 900; if (g > 1000) { c = c * 2; } if (m && g <= 1000) { c = c - 100; } } else { c = 0; } } return c;`',
    `class Shipping {
    enum Tariff { STANDARD, EXPRESS, PICKUP }
    static int cost(int grams, Tariff tariff, boolean member) {
        int c = switch (tariff) { case STANDARD -> 400; case EXPRESS -> 900; case PICKUP -> 0; };
        return member ? c / 2 : c;
    }
}`,
    `class L { static int ship(int g, String t, boolean m) {
    int c; if (t.equals("S")) { if (g > 1000) { c = 700; if (g > 5000) { c = c + (g - 5000) / 1000 * 50; } } else { c = 400; } if (m) { c = c / 2; } } else { if (t.equals("E")) { c = 900; if (g > 1000) { c = c * 2; } if (m && g <= 1000) { c = c - 100; } } else { c = 0; } } return c; } }
String first = null;
Shipping.Tariff[] ts = {Shipping.Tariff.STANDARD, Shipping.Tariff.EXPRESS, Shipping.Tariff.PICKUP};
String[] names = {"S", "E", "P"};
for (int g = 0; g <= 9000 && first == null; g += (g % 1000 <= 1 || g % 1000 == 999) ? 1 : 37) for (int i = 0; i < 3; i++) for (boolean m : new boolean[]{true, false})
    if (L.ship(g, names[i], m) != Shipping.cost(g, ts[i], m) && first == null)
        first = g + " g " + names[i] + " member=" + m + ": old " + L.ship(g, names[i], m) + " new " + Shipping.cost(g, ts[i], m);
checkEq(null, first, "golden master");
for (int g : new int[]{1000, 1001, 5000, 5001, 5999, 6000, 12345}) checkEq(L.ship(g, "S", true), Shipping.cost(g, ts[0], true), "border " + g);
boolean ill = false;
try { Shipping.cost(-1, ts[2], false); } catch (IllegalArgumentException e) { ill = true; }
check(ill, "negative weight");`,
    `class Shipping {
    enum Tariff { STANDARD, EXPRESS, PICKUP }

    static int cost(int grams, Tariff tariff, boolean member) {
        if (grams < 0) throw new IllegalArgumentException("grams " + grams);
        return switch (tariff) {
            case STANDARD -> member ? standard(grams) / 2 : standard(grams);
            case EXPRESS -> express(grams, member);
            case PICKUP -> 0;
        };
    }

    private static int standard(int grams) {
        if (grams <= 1000) return 400;
        int extraKilos = Math.max(0, grams - 5000) / 1000;
        return 700 + extraKilos * 50;
    }

    private static int express(int grams, boolean member) {
        if (grams > 1000) return 1800;          // members get no reduction for heavy parcels
        return member ? 800 : 900;
    }
}`],
  ['c', 'Golden master tool', 'Write `class Golden` with `static <I, O> Optional<String> firstDifference(Function<Random, I> generator, Function<I, O> oldVersion, Function<I, O> newVersion, long seed, int runs)`. For each run create an input with one common `Random(seed)` and compare the results with `Objects.equals`. A `RuntimeException` counts as a result, written as `"throws " + simple class name`. On the first difference return `"input=I old=O new=N"`, otherwise an empty Optional. Both versions are called **exactly once** per input.',
    `import java.util.*;
import java.util.function.*;

class Golden {
    static <I, O> Optional<String> firstDifference(Function<Random, I> generator, Function<I, O> oldVersion,
                                                   Function<I, O> newVersion, long seed, int runs) {
        return Optional.empty();
    }
}`,
    `Function<Random, Integer> gen = r -> r.nextInt(100) - 50;
int[] calls = {0, 0};
checkEq(Optional.empty(), Golden.firstDifference(gen, x -> { calls[0]++; return x + x; }, x -> { calls[1]++; return 2 * x; }, 7, 500), "equal versions");
checkEq("500/500", calls[0] + "/" + calls[1], "one call each");
String d = Golden.<Integer, Integer>firstDifference(gen, x -> x < 0 ? -x : x, x -> x, 7, 500).orElse("");
Random r = new Random(7); int in; do { in = r.nextInt(100) - 50; } while (in >= 0);
checkEq("input=" + in + " old=" + -in + " new=" + in, d, "first difference, same seed");
checkEq(Optional.empty(), Golden.<Integer, Integer>firstDifference(x -> 0, x -> 1 / x, x -> 5 / x, 1, 3), "same exception type");
checkEq(Optional.of("input=0 old=throws ArithmeticException new=0"), Golden.<Integer, Integer>firstDifference(x -> 0, x -> 1 / x, x -> 0, 1, 3), "exception is a result");
checkEq(Optional.empty(), Golden.<Integer, String>firstDifference(x -> 1, x -> null, x -> null, 1, 2), "null results");`,
    `import java.util.*;
import java.util.function.*;

class Golden {
    static <I, O> Optional<String> firstDifference(Function<Random, I> generator, Function<I, O> oldVersion,
                                                   Function<I, O> newVersion, long seed, int runs) {
        Random random = new Random(seed);
        for (int i = 0; i < runs; i++) {
            I input = generator.apply(random);
            Object was = result(oldVersion, input), is = result(newVersion, input);
            if (!Objects.equals(was, is))
                return Optional.of("input=" + input + " old=" + was + " new=" + is);
        }
        return Optional.empty();
    }

    private static <I, O> Object result(Function<I, O> f, I input) {
        try {
            return f.apply(input);
        } catch (RuntimeException e) {
            return "throws " + e.getClass().getSimpleName();
        }
    }
}`],
  ['c', 'Hotspots from the history', 'Write `class Hotspots` with `static List<String> top(List<List<String>> commits, Map<String, Integer> complexity, int n)`: score = number of commits that contain the file × its complexity (files without complexity were deleted: ignore them); highest score first, ties by name; files with score 0 are left out. And `static Map<String, Integer> changedTogether(List<List<String>> commits, int min)`: for each pair of different files the number of common commits, only pairs with at least `min`, key `"a + b"` in alphabetical order, map sorted by key. A file listed twice in a commit counts once.',
    `import java.util.*;

class Hotspots {
    static List<String> top(List<List<String>> commits, Map<String, Integer> complexity, int n) {
        return complexity.keySet().stream().limit(n).toList();
    }
    static Map<String, Integer> changedTogether(List<List<String>> commits, int min) { return new TreeMap<>(); }
}`,
    `List<List<String>> commits = List.of(
    List.of("Order", "Mail"), List.of("Order", "Price", "Order"), List.of("Price", "Order", "Mail"),
    List.of("Util"), List.of("Old", "Order"), List.of());
Map<String, Integer> cx = Map.of("Order", 10, "Price", 20, "Mail", 3, "Util", 6, "Never", 99);
checkEq(List.of("Order", "Price", "Mail"), Hotspots.top(commits, cx, 3), "score 40, 40, then tie 6/6 by name");
checkEq(List.of("Order", "Price", "Mail", "Util"), Hotspots.top(commits, cx, 10), "never changed and deleted files are missing");
checkEq("{Mail + Order=2, Order + Price=2}", Hotspots.changedTogether(commits, 2).toString(), "pairs");
checkEq(4, Hotspots.changedTogether(commits, 1).size(), "all pairs");`,
    `import java.util.*;
import java.util.stream.*;

class Hotspots {
    static List<String> top(List<List<String>> commits, Map<String, Integer> complexity, int n) {
        Map<String, Integer> score = new HashMap<>();
        for (List<String> commit : commits)
            for (String file : new HashSet<>(commit))
                if (complexity.containsKey(file)) score.merge(file, complexity.get(file), Integer::sum);
        return score.entrySet().stream()
                .filter(e -> e.getValue() > 0)
                .sorted(Map.Entry.<String, Integer>comparingByValue().reversed().thenComparing(Map.Entry.comparingByKey()))
                .limit(n).map(Map.Entry::getKey).toList();
    }

    static Map<String, Integer> changedTogether(List<List<String>> commits, int min) {
        Map<String, Integer> pairs = new TreeMap<>();
        for (List<String> commit : commits) {
            List<String> files = List.copyOf(new TreeSet<>(commit));
            for (int i = 0; i < files.size(); i++)
                for (int j = i + 1; j < files.size(); j++)
                    pairs.merge(files.get(i) + " + " + files.get(j), 1, Integer::sum);
        }
        pairs.values().removeIf(count -> count < min);
        return pairs;
    }
}`],
],
'clean-hexagonal': [
  ['m', 'What does the dependency rule of clean architecture say?', ['Source code dependencies point only inwards', 'Each class has one dependency', 'The database is the centre', 'Controllers may call only repositories'], 0, 'Inner circles know nothing about outer ones.'],
  ['m', 'How can a use case store data without knowing the database adapter?', ['By reflection', 'It defines an interface that the adapter implements', 'By a static method', 'By inheritance from the adapter'], 1, 'This is dependency inversion.'],
  ['m', 'What is a driving (primary) adapter?', ['The JDBC driver', 'The mail server', 'Something that calls the application, such as a REST controller', 'The garbage collector'], 2, 'Tests and CLIs are driving adapters as well.'],
  ['m', 'What is a driven (secondary) adapter?', ['A Kafka listener', 'A controller', 'A command line', 'Something the application calls, such as a JDBC store'], 3, 'It implements an out port.'],
  ['m', 'Who implements an in port such as `CancelOrder`?', ['The application (use case)', 'The controller', 'The database adapter', 'The domain entity'], 0, 'The driving adapter only calls it.'],
  ['m', 'What is an anemic domain model?', ['A model with too many rules', 'Entities with only getters and setters, all rules are in services', 'A model without a database', 'A model with records'], 1, 'The rule can then be bypassed or repeated.'],
  ['m', 'Which import is allowed in the package `domain`?', ['`jakarta.persistence.Entity`', '`org.springframework.stereotype.Service`', '`java.time.Instant`', '`com.fasterxml.jackson.annotation.JsonProperty`'], 2, 'The domain is plain Java.'],
  ['m', 'Where does the transaction border usually belong?', ['To the controller', 'To each repository method', 'To the domain object', 'To the use case'], 3, 'A use case is one unit of work.'],
  ['m', 'What is the advantage of packages by feature?', ['Most classes can be package-private', 'The program starts faster', 'There are fewer classes', 'Spring requires it'], 0, 'By layer, nearly everything must be public.'],
  ['m', 'Why should a REST API not return JPA entities directly?', ['JSON does not know classes', 'Each column would become part of the public API', 'Entities are always immutable', 'It is prohibited by HTTP'], 1, 'Lazy loading in the serializer is a further problem.'],
  ['m', 'Which tool checks architectural rules as a unit test?', ['JMH', 'Mockito', 'ArchUnit', 'Liquibase'], 2, 'It reads the class files and checks dependencies.'],
  ['m', 'What does `FreezingArchRule` do?', ['It locks the source code', 'It stops the build for ever', 'It makes classes final', 'It records existing violations and reports only new ones'], 3, 'So rules can be introduced in an old project.'],
  ['m', 'What is the composition root?', ['The place where concrete classes are created and wired', 'The base class of all entities', 'The root of the source tree', 'The main table'], 0, 'In Spring these are configuration classes and the application class.'],
  ['m', 'What do hexagonal, onion and clean architecture have in common?', ['Exactly six layers', 'Dependencies point towards the domain', 'They need microservices', 'They need Spring'], 1, 'The names of the rings differ, the rule does not.'],
  ['m', 'For which application is a hexagon most likely too much?', ['Insurance rates with many rules', 'A payment core with several entrances', 'An internal form for eight tables without rules', 'A planning system with states'], 2, 'Each use case would only pass data on.'],
  ['m', 'What is the everyday benefit of ports for driven adapters?', ['Less code', 'Faster SQL', 'Smaller JARs', 'Quick tests of the use cases with fakes'], 3, 'The database is seldom exchanged, tests run daily.'],
  ['m', 'Where does the check “quantity is a number” of a JSON request belong?', ['Into the web adapter', 'Into the domain', 'Into the DB adapter', 'Into the config'], 0, 'Format at the border, business rules inside.'],
  ['m', 'Where should `interface OrderJpaRepository extends JpaRepository<OrderRow, String>` be in a strict hexagon?', ['In the domain', 'In the DB adapter', 'In the in port', 'In the web adapter'], 1, 'It is a technical interface; the port is an interface of your own.'],
  ['m', 'What is a contract test for a port?', ['A legal text', 'A test of the network', 'The same tests run against the fake and the real adapter', 'A test of the controller only'], 2, 'So you know that the fake behaves like the original.'],
  ['m', 'What is *screaming architecture*?', ['Many log messages', 'An alarm in monitoring', 'Capital letters in packages', 'The package structure shows the purpose of the application'], 3, 'order, payment, catalog and not controller, service, repository.'],
  ['o', `interface Store { void save(String s); }
class UseCase { final Store store; UseCase(Store s) { store = s; } void run(String x) { store.save(x.toUpperCase()); } }
public class Main {
    public static void main(String[] args) {
        java.util.List<String> fake = new java.util.ArrayList<>();
        UseCase u = new UseCase(fake::add);
        u.run("a"); u.run("b");
        System.out.println(fake + " " + (u.store instanceof java.util.List));
    }
}`, ['[A, B] true', '[A, B] false', '[a, b] false', '[] false'], 1, 'A method reference is sufficient as a fake adapter; the store itself is a lambda object and no List.'],
  ['o', `static String layer(String t) {
    for (String l : List.of("domain", "application", "adapter")) if (t.contains("." + l + ".")) return l;
    return "?";
}
List<String> order = List.of("domain", "application", "adapter");
String[][] uses = {{"s.adapter.web.C", "s.application.P"}, {"s.domain.O", "s.adapter.db.R"}, {"s.application.U", "s.domain.O"}, {"s.adapter.db.R", "s.domain.O"}};
int bad = 0;
for (String[] u : uses) if (order.indexOf(layer(u[0])) < order.indexOf(layer(u[1]))) bad++;
System.out.println(bad);`, ['0', '2', '1', '3'], 2, 'Only the domain class that imports the adapter points outwards.'],
  ['o', `record Order(String status) {
    Order cancel() { if (status.equals("SHIPPED")) throw new IllegalStateException("shipped"); return new Order("CANCELLED"); }
}
public class Main {
    static String web(Order o) {
        try { return "200 " + o.cancel().status(); } catch (IllegalStateException e) { return "409 " + e.getMessage(); }
    }
    public static void main(String[] args) {
        System.out.println(web(new Order("PAID")) + ", " + web(new Order("SHIPPED")));
    }
}`, ['200 PAID, 409 shipped', '200 CANCELLED, 200 SHIPPED', '200 CANCELLED, 500 shipped', '200 CANCELLED, 409 shipped'], 3, 'The domain decides, the adapter translates the exception into a status.'],
  ['o', `record Row(String id, int cents, String internalNote) {}
record Json(String id, String price) { static Json of(Row r) { return new Json(r.id(), r.cents() / 100 + "." + r.cents() % 100); } }
public class Main {
    public static void main(String[] args) {
        System.out.println(Json.of(new Row("7", 1250, "bad customer")));
    }
}`, ['Json[id=7, price=12.50]', 'Json[id=7, price=1250]', 'Row[id=7, cents=1250, internalNote=bad customer]', 'Json[id=7, price=12.5, internalNote=bad customer]'], 0, 'The mapping keeps internal columns out of the API.'],
  ['o', `Map<String, List<String>> deps = Map.of("order", List.of("payment"), "payment", List.of("customer"), "customer", List.of("order"), "catalog", List.of());
String at = "order";
Set<String> seen = new LinkedHashSet<>();
while (seen.add(at)) at = deps.get(at).isEmpty() ? at : deps.get(at).get(0);
System.out.println(seen + " " + at);`, ['[order, payment] order', '[order, payment, customer] order', '[order, payment, customer] customer', '[order] payment'], 1, 'The walk returns to order: a cycle between three features.'],
  ['o', `interface Port { int next(); }
class Service { private final Port p; Service(Port p) { this.p = p; } String id() { return "O-" + p.next(); } }
public class Main {
    public static void main(String[] args) {
        int[] n = {41};
        Service s = new Service(() -> ++n[0]);
        System.out.println(s.id() + " " + s.id() + " " + n[0]);
    }
}`, ['O-41 O-42 42', 'O-42 O-42 42', 'O-42 O-43 43', 'O-41 O-42 43'], 2, 'Even the number generator is a driven port and predictable in the test.'],
  ['o', `class Core {
    static int calls = 0;
    static int fee(int hours) { calls++; return hours >= 24 ? 10 : 0; }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(web("23") + " " + web("24") + " " + web("x") + " " + Core.calls);
    }
    static String web(String h) {
        try { return "200:" + Core.fee(Integer.parseInt(h)); } catch (NumberFormatException e) { return "400"; }
    }
}`, ['200:0 200:10 400 3', '200:10 200:10 400 2', '200:0 200:0 400 2', '200:0 200:10 400 2'], 3, 'A wrong format is refused at the border and never reaches the core.'],
  ['o', `import java.util.*;
class Fake { final Map<String, String> m = new HashMap<>(); void save(String k, String v) { m.put(k, v); } String find(String k) { return m.get(k); } }
class Upper extends Fake { @Override void save(String k, String v) { super.save(k, v.toUpperCase()); } }
public class Main {
    static boolean contract(Fake s) { s.save("k", "v"); s.save("k", "w"); return "w".equals(s.find("k")) && s.find("?") == null; }
    public static void main(String[] args) { System.out.println(contract(new Fake()) + " " + contract(new Upper())); }
}`, ['true false', 'true true', 'false false', 'false true'], 0, 'The common contract test reveals that one adapter behaves differently.'],
  ['o', `import java.util.*;
class Entity { private String s = "NEW"; String getS() { return s; } void setS(String x) { s = x; } }
class Rich {
    private String s = "NEW";
    boolean ship() { if (!s.equals("PAID")) return false; s = "SHIPPED"; return true; }
    void pay() { if (s.equals("NEW")) s = "PAID"; }
    String s() { return s; }
}
public class Main {
    public static void main(String[] args) {
        Entity e = new Entity(); e.setS("SHIPPED");
        Rich r = new Rich(); boolean first = r.ship(); r.pay(); r.ship();
        System.out.println(e.getS() + " " + first + " " + r.s());
    }
}`, ['NEW false SHIPPED', 'SHIPPED false SHIPPED', 'SHIPPED true SHIPPED', 'SHIPPED false PAID'], 1, 'With setters an unpaid order can be shipped; the rich object refuses the first attempt.'],
  ['o', `List<String> imports = List.of("java.time.Instant", "jakarta.persistence.Entity", "shop.domain.Money", "org.slf4j.Logger", "javax.sql.DataSource");
System.out.println(imports.stream().filter(i -> !i.startsWith("java.") && !i.startsWith("shop.domain.")).count());`, ['2', '4', '3', '1'], 2, 'jakarta, org.slf4j and javax.sql do not belong to the allowed list.'],
  ['o', `List<String> log = new ArrayList<>();
Runnable domain = () -> log.add("rule");
Runnable useCase = () -> { log.add("load"); domain.run(); log.add("save"); };
Runnable tx = () -> { log.add("begin"); useCase.run(); log.add("commit"); };
Runnable web = () -> { log.add("parse"); tx.run(); log.add("json"); };
web.run();
System.out.println(log.indexOf("rule") + " " + log.size() + " " + log.get(5));`, ['2 7 commit', '3 6 commit', '3 7 save', '3 7 commit'], 3, 'parse, begin, load, rule, save, commit, json: the transaction encloses exactly the use case.'],
  ['o', `sealed interface Result permits Ok, Missing, Conflict {}
record Ok(int refund) implements Result {}
record Missing() implements Result {}
record Conflict(String why) implements Result {}
public class Main {
    static int http(Result r) { return switch (r) { case Ok o -> 200; case Missing m -> 404; case Conflict c -> 409; }; }
    static int exit(Result r) { return r instanceof Ok ? 0 : 1; }
    public static void main(String[] args) {
        Result r = new Conflict("shipped");
        System.out.println(http(r) + " " + exit(r) + " " + http(new Ok(5)));
    }
}`, ['409 1 200', '404 1 200', '409 0 200', '409 1 5'], 0, 'One result, two driving adapters, each translates in its own way.'],
  ['t', 'Explain hexagonal architecture with an example.', 'The application with its business rules is in the middle and knows no technology. It offers in ports, interfaces such as CancelOrder, and defines out ports, interfaces for what it needs, such as OrderStore. Adapters connect them with technology: a REST controller calls the in port, a JDBC class implements the out port.\nWhen a request arrives, the controller translates it and calls the use case. This loads the order through the port, the order itself decides whether it may be cancelled, and the result is stored through the port again. All source dependencies point inwards. In a test I call the in port directly and use a map as the store, so that the rules are tested in milliseconds.'],
  ['t', 'What is the difference between layered and hexagonal architecture?', 'In classic layers the dependencies go from top to bottom: the controller knows the service, the service the repository, and the repository the database. Therefore the business logic depends on the persistence, usually visible in JPA entities that are used everywhere. In hexagonal architecture there is no top and bottom but inside and outside, and the dependency between logic and database is inverted: the logic defines an interface, the persistence implements it.\nThe consequences are an independent domain and easy tests, at the price of additional interfaces and mappings. Layers are simpler, well known and enough for applications with few rules. One can also start with layers and invert the dependencies later where it pays.'],
  ['t', 'Which rule of yours would you check automatically, and how?', 'First, that the domain package depends only on java packages and itself. Second, that nothing depends on adapters except the configuration. Third, that there are no cycles between the feature packages. With ArchUnit these are three short unit tests which read the class files and give the exact line of a violation.\nThe first line of defence is the compiler: classes are package-private unless they are needed outside. For stronger borders I use separate build modules, because what is not on the class path cannot be imported. In an existing project I would freeze the present violations, so that only new ones break the build, and reduce the old ones step by step.'],
  ['t', 'Package by layer or package by feature?', 'By feature, as a rule. With packages such as controller, service and repository a change to one function touches all of them, and nearly every class must be public, so that anybody can use anything. With packages such as order and payment, what changes together is together, and only the few classes that others need are public. The structure shows what the application does.\nWithin a large feature I divide by layer: domain, application, adapter. For a small feature one package is enough. Features should talk to each other only through public use cases or events, not through each other’s tables. This makes it possible to extract a feature as a service later, if there should be a reason.'],
  ['t', 'Do you need separate classes for web, domain and database?', 'It depends on the use case. A separate class for the web is almost always right, because the API has other clients and another life cycle than the table, and because nobody should be able to set internal fields through JSON. A separation of domain and persistence pays with a rich domain model that should not be restricted by JPA, for example with immutable objects.\nFor simple data maintenance I accept one class for domain and persistence. The cost of separation is mapping: a new field has to be added in several places, and forgotten mappings are a source of errors, against which a test helps. Records with a static factory method or MapStruct keep the effort small.'],
  ['t', 'Where do validation, transactions and error handling belong in this architecture?', 'Validation has two parts. The format, such as a missing field or an invalid number, is checked by the web adapter, which answers 400. Business rules, such as shipped orders cannot be cancelled, are checked by the domain, because they apply to every entrance. The transaction encloses the use case, since loading, deciding and saving form one unit.\nErrors are expressed inside in the language of the domain, as an exception or a sealed result type. Each driving adapter translates them: the controller into 404 or 409, a CLI into an exit code, a listener into retry or dead letter. Technical exceptions of the database are translated by the driven adapter, so that no SQLException reaches the core.'],
  ['t', 'What are the disadvantages of clean architecture?', 'It means more code: interfaces with a single implementation, mappers, more files per function. New team members need an introduction, and jumping through the code takes longer. If the application has hardly any rules, the use cases merely pass on data and the structure has no counter-value. A strict interpretation also prohibits useful features of the frameworks, such as dirty checking in JPA.\nThere is also the danger of following the form and not the purpose, for instance when the port mirrors the JPA repository method by method. I therefore apply it to the part with complicated rules, use simple layers elsewhere, and ask for each interface what it protects or which test it makes possible.'],
  ['t', 'How would you bring an existing Spring application step by step to this structure?', 'I start with the rules that cause the most trouble. From a large service I extract calculations and decisions into plain classes without Spring and write tests for them. That already brings most of the benefit. Next I introduce ports where tests hurt, for external systems and the clock, and then for the persistence of this feature.\nThen I move the classes of the feature into a common package and make as much as possible package-private. An ArchUnit rule protects what has been achieved. All of this happens in small commits along with normal features, without a project of its own. Features without rules I leave as they are, since a uniform picture is not a value in itself.'],
  ['t', 'May a controller read directly from the database?', 'For changes no, since the rules in the domain would be bypassed. For pure queries it can be sensible. A list with columns from four tables does not need a rich domain model; loading aggregates and throwing away most of it is slow. A query service which reads directly into a record for display is simpler and faster. This is a mild form of CQRS: separate paths for writing and reading.\nI would still not write SQL in the controller but in a class of the read side, so that it can be tested and found. Permissions must be checked on this path as well. The team should decide the rule once and document it, so that it does not become an excuse for everything.'],
  ['t', 'How does architecture inside a service relate to microservices?', 'They are different levels. Hexagonal architecture arranges the code within one deployable unit; microservices divide a system into several units with separate data and deployment. A badly structured monolith does not become better by being divided; the calls only become slower and less reliable.\nI prefer to begin with a modular monolith: packages by feature, communication by public use cases or events, no access to foreign tables, rules checked by ArchUnit or Spring Modulith. If later one part has to be scaled or deployed separately, or belongs to another team, the border already exists. The port is then implemented by an HTTP or messaging adapter, and the core hardly changes.'],
  ['c', 'A use case with ports', 'Given (in the starter) are the ports `Accounts`, `Audit` and the record `Account`. Write the domain logic `Account.withdraw(int cents)` (≤ 0 → `IllegalArgumentException`; more than the balance → `IllegalStateException("insufficient")`; returns a new account), `Account.deposit(int cents)` (≤ 0 → `IllegalArgumentException`) and the use case `Transfer.transfer(String from, String to, int cents)`: load both (`NoSuchElementException("no account " + id)`, `from` first), same account → `IllegalArgumentException`, both rules, save `from` and then `to`, finally `audit.record("from->to:cents")`. If anything fails, **nothing** has been saved or recorded.',
    `import java.util.*;

record Account(String id, int balance) {
    Account withdraw(int cents) { return new Account(id, balance - cents); }
    Account deposit(int cents) { return new Account(id, balance + cents); }
}
interface Accounts { Optional<Account> find(String id); void save(Account a); }
interface Audit { void record(String line); }
class Transfer {
    private final Accounts accounts;
    private final Audit audit;
    Transfer(Accounts accounts, Audit audit) { this.accounts = accounts; this.audit = audit; }
    void transfer(String from, String to, int cents) {
        accounts.save(accounts.find(from).get().withdraw(cents));
        accounts.save(accounts.find(to).get().deposit(cents));
    }
}`,
    `Map<String, Account> db = new HashMap<>();
List<String> log = new ArrayList<>();
db.put("a", new Account("a", 100)); db.put("b", new Account("b", 0));
Transfer t = new Transfer(new Accounts() {
    public Optional<Account> find(String id) { return Optional.ofNullable(db.get(id)); }
    public void save(Account a) { log.add("save " + a.id()); db.put(a.id(), a); }
}, line -> log.add(line));
t.transfer("a", "b", 100);
checkEq(List.of("save a", "save b", "a->b:100"), log, "order");
checkEq(0, db.get("a").balance(), "whole balance may be used");
checkEq(100, db.get("b").balance(), "arrived");
log.clear();
List<String> errors = new ArrayList<>();
Object[][] bad = {{"a", "b", 1}, {"b", "zz", 1}, {"xx", "zz", 1}, {"b", "b", 1}, {"b", "a", 0}, {"b", "a", -5}};
for (Object[] x : bad) try { t.transfer((String) x[0], (String) x[1], (Integer) x[2]); errors.add("none"); }
    catch (RuntimeException e) { errors.add(e.getClass().getSimpleName() + (e instanceof NoSuchElementException || e instanceof IllegalStateException ? " " + e.getMessage() : "")); }
checkEq(List.of("IllegalStateException insufficient", "NoSuchElementException no account zz", "NoSuchElementException no account xx",
    "IllegalArgumentException", "IllegalArgumentException", "IllegalArgumentException"), errors, "errors");
check(log.isEmpty(), "nothing saved after an error: " + log);`,
    `import java.util.*;

record Account(String id, int balance) {
    Account withdraw(int cents) {
        requirePositive(cents);
        if (cents > balance) throw new IllegalStateException("insufficient");
        return new Account(id, balance - cents);
    }
    Account deposit(int cents) {
        requirePositive(cents);
        return new Account(id, Math.addExact(balance, cents));
    }
    private static void requirePositive(int cents) {
        if (cents <= 0) throw new IllegalArgumentException("amount " + cents);
    }
}
interface Accounts { Optional<Account> find(String id); void save(Account a); }
interface Audit { void record(String line); }

class Transfer {
    private final Accounts accounts;
    private final Audit audit;
    Transfer(Accounts accounts, Audit audit) { this.accounts = accounts; this.audit = audit; }

    void transfer(String from, String to, int cents) {
        Account source = load(from), target = load(to);
        if (from.equals(to)) throw new IllegalArgumentException("same account");
        Account sourceAfter = source.withdraw(cents);      // decide everything first ...
        Account targetAfter = target.deposit(cents);
        accounts.save(sourceAfter);                        // ... then act
        accounts.save(targetAfter);
        audit.record(from + "->" + to + ":" + cents);
    }

    private Account load(String id) {
        return accounts.find(id).orElseThrow(() -> new NoSuchElementException("no account " + id));
    }
}`],
  ['c', 'Check the dependency rule', 'Write `class ArchRules` with `static List<String> violations(Map<String, List<String>> imports)`: keys are fully qualified class names, values their imports. The layer is the **first** package part named `domain`, `application`, `adapter` or `config`. Allowed: the same layer; application → domain; adapter → application, domain; config → everything. Imports without a layer are external: in `domain` only those starting with `java.` are allowed, elsewhere all are. Classes without a layer are not checked. Result `"A -> B"`, sorted. The class name itself (last part) is not a package part.',
    `import java.util.*;

class ArchRules {
    static List<String> violations(Map<String, List<String>> imports) {
        List<String> out = new ArrayList<>();
        imports.forEach((c, list) -> list.forEach(i -> {
            if (c.contains("domain") && i.contains("adapter")) out.add(c + " -> " + i);
        }));
        return out;
    }
}`,
    `checkEq(List.of(), ArchRules.violations(Map.of(
    "shop.domain.Order", List.of("java.util.List", "shop.domain.Money"),
    "shop.application.Cancel", List.of("shop.domain.Order", "org.springframework.stereotype.Service"),
    "shop.adapter.web.C", List.of("shop.application.Cancel", "shop.domain.Order", "shop.adapter.db.R"),
    "shop.config.Wiring", List.of("shop.adapter.db.R", "shop.application.Cancel"),
    "shop.Main", List.of("shop.config.Wiring", "shop.adapter.db.R"))), "clean project");
checkEq(List.of(
    "shop.adapter.db.R -> shop.config.Wiring",
    "shop.application.Cancel -> shop.adapter.db.R",
    "shop.domain.Order -> jakarta.persistence.Entity",
    "shop.domain.Order -> javax.sql.DataSource",
    "shop.domain.Order -> shop.application.Cancel"), ArchRules.violations(Map.of(
    "shop.domain.Order", List.of("shop.application.Cancel", "jakarta.persistence.Entity", "java.sql.Date", "javax.sql.DataSource"),
    "shop.application.Cancel", List.of("shop.adapter.db.R"),
    "shop.adapter.db.R", List.of("shop.config.Wiring"))), "violations");
checkEq(List.of("shop.domain.adapter.X -> org.lib.domain"), ArchRules.violations(Map.of(
    "shop.domain.adapter.X", List.of("org.lib.domain", "shop.domain.Y"))), "first package part counts, class name does not");`,
    `import java.util.*;

class ArchRules {
    private static final Map<String, Set<String>> ALLOWED = Map.of(
            "domain", Set.of("domain"),
            "application", Set.of("application", "domain"),
            "adapter", Set.of("adapter", "application", "domain"),
            "config", Set.of("config", "adapter", "application", "domain"));

    static List<String> violations(Map<String, List<String>> imports) {
        List<String> out = new ArrayList<>();
        imports.forEach((type, targets) -> {
            String from = layer(type);
            if (from == null) return;
            for (String target : targets)
                if (!allowed(from, target)) out.add(type + " -> " + target);
        });
        Collections.sort(out);
        return out;
    }

    private static boolean allowed(String from, String target) {
        String to = layer(target);
        if (to == null) return !from.equals("domain") || target.startsWith("java.");
        return ALLOWED.get(from).contains(to);
    }

    private static String layer(String type) {
        String[] parts = type.split("\\\\.");
        for (int i = 0; i < parts.length - 1; i++) if (ALLOWED.containsKey(parts[i])) return parts[i];
        return null;
    }
}`],
  ['c', 'Two entrances, one core', 'Given are the port `Quotes` and the sealed type `Result`. Write two driving adapters. `HttpAdapter.get(String path)`: `/quotes/{sku}?qty={n}` → `"200 {\\"total\\":T}"`, unknown → `"404"`, limit exceeded → `"422 MAX"` with the maximum; wrong path, missing or non-numeric qty or qty < 1 → `"400"` **without** calling the core. `CliAdapter.run(String... args)`: `quote SKU N` → `"T"` with exit code 0, unknown → 3, too many → 4 (output `"max MAX"`), wrong call → 2 (`"usage: quote SKU QTY"`, core not called); returns `new Exit(code, output)`, unknown with output `"unknown"`. SKUs consist of lower-case letters and digits.',
    `import java.util.*;

sealed interface Result permits Total, Unknown, TooMany {}
record Total(int cents) implements Result {}
record Unknown() implements Result {}
record TooMany(int max) implements Result {}
interface Quotes { Result quote(String sku, int qty); }
record Exit(int code, String output) {}

record HttpAdapter(Quotes quotes) {
    String get(String path) { return "200 {\\"total\\":0}"; }
}
record CliAdapter(Quotes quotes) {
    Exit run(String... args) { return new Exit(0, "0"); }
}`,
    `List<String> calls = new ArrayList<>();
Quotes core = (sku, qty) -> { calls.add(sku + qty); return !sku.equals("pen1") ? new Unknown() : qty > 10 ? new TooMany(10) : new Total(qty * 120); };
HttpAdapter http = new HttpAdapter(core);
CliAdapter cli = new CliAdapter(core);
checkEq("200 {\\"total\\":360}", http.get("/quotes/pen1?qty=3"), "http ok");
checkEq("404", http.get("/quotes/ink?qty=3"), "http unknown");
checkEq("422 10", http.get("/quotes/pen1?qty=11"), "http limit");
checkEq(new Exit(0, "360"), cli.run("quote", "pen1", "3"), "cli ok");
checkEq(new Exit(3, "unknown"), cli.run("quote", "ink", "1"), "cli unknown");
checkEq(new Exit(4, "max 10"), cli.run("quote", "pen1", "99"), "cli limit");
checkEq(6, calls.size(), "one call each");
for (String p : List.of("/quotes/pen1", "/quotes/pen1?qty=", "/quotes/pen1?qty=x", "/quotes/pen1?qty=0", "/quotes/pen1?qty=-1", "/quotes/?qty=1", "/orders/pen1?qty=1", "/quotes/a/b?qty=1", "/quotes/pen1?qty=99999999999"))
    checkEq("400", http.get(p), p);
for (String[] a : new String[][]{{}, {"quote"}, {"quote", "pen1"}, {"quote", "pen1", "x"}, {"quote", "pen1", "0"}, {"buy", "pen1", "1"}, {"quote", "pen1", "1", "2"}})
    checkEq(new Exit(2, "usage: quote SKU QTY"), cli.run(a), "cli " + String.join(" ", a));
checkEq(6, calls.size(), "core is not called for a wrong format");`,
    `import java.util.*;
import java.util.regex.*;

sealed interface Result permits Total, Unknown, TooMany {}
record Total(int cents) implements Result {}
record Unknown() implements Result {}
record TooMany(int max) implements Result {}
interface Quotes { Result quote(String sku, int qty); }
record Exit(int code, String output) {}

class Quantity {
    static OptionalInt parse(String s) {
        try {
            int n = Integer.parseInt(s);
            return n < 1 ? OptionalInt.empty() : OptionalInt.of(n);
        } catch (NumberFormatException e) {
            return OptionalInt.empty();
        }
    }
}

record HttpAdapter(Quotes quotes) {
    private static final Pattern PATH = Pattern.compile("/quotes/([a-z0-9]+)\\\\?qty=(.*)");

    String get(String path) {
        Matcher m = PATH.matcher(path);
        if (!m.matches()) return "400";
        OptionalInt qty = Quantity.parse(m.group(2));
        if (qty.isEmpty()) return "400";
        return switch (quotes.quote(m.group(1), qty.getAsInt())) {
            case Total t -> "200 {\\"total\\":" + t.cents() + "}";
            case Unknown u -> "404";
            case TooMany t -> "422 " + t.max();
        };
    }
}

record CliAdapter(Quotes quotes) {
    Exit run(String... args) {
        OptionalInt qty = args.length == 3 && args[0].equals("quote") ? Quantity.parse(args[2]) : OptionalInt.empty();
        if (qty.isEmpty()) return new Exit(2, "usage: quote SKU QTY");
        return switch (quotes.quote(args[1], qty.getAsInt())) {
            case Total t -> new Exit(0, "" + t.cents());
            case Unknown u -> new Exit(3, "unknown");
            case TooMany t -> new Exit(4, "max " + t.max());
        };
    }
}`],
],
};
