export default {
'dp-chain': [
  ['m', 'What is the intent of Chain of Responsibility?', ['Decouple the sender from the receiver by letting several objects try to handle a request', 'Execute several requests in one transaction', 'Notify all dependents of a change', 'Add behaviour to an object at run time'], 0, 'The request travels until somebody takes it.'],
  ['m', 'What does the sender of a request know?', ['All handlers', 'The handler that will finally act', 'The number of handlers', 'Only the entry of the chain'], 3, 'That is the decoupling the pattern is made for.'],
  ['m', 'What does a classic handler hold besides its own rule?', ['A list of all requests', 'A reference to its successor', 'A reference to the sender', 'The result of the previous handler'], 1, 'With it the handler can forward what it does not take.'],
  ['m', 'What distinguishes a pipeline from a pure chain?', ['A pipeline has no order', 'A pipeline needs inheritance', 'In a pipeline normally every handler takes part', 'A pure chain runs in parallel'], 2, 'In a pure chain one handler acts and the walk ends.'],
  ['m', 'Which bug is typical of a pipeline?', ['Two handlers match', 'A handler forgets to call the next one', 'The map has no entry', 'The sender knows too much'], 1, 'The rest is skipped silently, often with an empty response.'],
  ['m', 'Which bug is typical of a pure chain?', ['The target is called twice', 'Handlers run in parallel', 'The chain cannot be extended', 'No handler takes the request and nobody notices'], 3, 'Receipt is not guaranteed, so define the end.'],
  ['m', '`then(n)` returns `n`. What is the value of `a.then(b).then(c)`?', ['`a`', '`b`', '`c`', '`null`'], 2, 'Keep a separate reference to the head, otherwise you start at the end.'],
  ['m', 'Why make the walking method of the base class `final`?', ['So that subclasses cannot forget or break the forwarding', 'For speed only', 'Because abstract classes require it', 'So that it can be static'], 0, 'Subclasses supply only the condition and the action.'],
  ['m', 'What is an advantage of a `List<Rule>` over linked handlers?', ['Rules can be private', 'It needs no interface', 'It always runs faster', 'Rules stay stateless and reusable, and the order is visible in one place'], 3, 'The links are no longer stored inside the handlers.'],
  ['m', 'What does `rules.stream().map(r -> r.tryHandle(x)).flatMap(Optional::stream).findFirst()` do?', ['It runs all rules and takes the first result', 'It asks rules one by one and stops at the first result', 'It runs the rules in random order', 'It throws if no rule matches'], 1, 'Streams are lazy: later rules are not evaluated after a hit.'],
  ['m', 'In a servlet filter, when does the code **after** `chain.doFilter(…)` run?', ['Before the servlet', 'Never', 'On the way out, after the rest of the chain has returned', 'In another thread'], 2, 'The call returns like any other method call.'],
  ['m', 'You fold filters `[A, B, C]` around a target, starting with the last. Which is the outermost?', ['A', 'B', 'C', 'The target'], 0, 'C wraps the target, B wraps that, and A comes last and so lies outside.'],
  ['m', 'How does Spring order an injected `List<Filter>` with `@Order`?', ['Highest value first', 'By class name', 'In random order', 'Lowest value first'], 3, 'Beans without an order value come last.'],
  ['m', 'How does Spring Security’s `FilterChainProxy` choose among several `SecurityFilterChain`s?', ['It runs all of them', 'It uses the first one whose matcher fits the request', 'It uses the longest', 'It uses the last one defined'], 1, 'A general matcher placed first hides the others.'],
  ['m', 'A log message of `java.util.logging` appears twice. What is a likely reason?', ['The logger is a singleton', 'The level is too low', 'A handler on the child logger and the root handler both print', 'The JVM repeats lost messages'], 2, 'Records go up to the parents unless useParentHandlers is false.'],
  ['m', 'Which order does the standard class loader delegation use?', ['The parent is asked first, then the loader itself', 'The loader itself first, then the parent', 'All at the same time', 'Alphabetical'], 0, 'loadClass delegates upwards before it calls findClass.'],
  ['m', 'What separates a Decorator from a link in a chain?', ['A decorator has another interface', 'A decorator has no field', 'A chain link must not have a field', 'A chain link may stop the call, a decorator is expected to forward it'], 3, 'The code is similar, the permission to stop is the difference.'],
  ['m', 'Messages have a type field, and exactly one handler exists per type. What fits best?', ['A chain with 40 links', 'A map from type to handler', 'A decorator', 'A memento'], 1, 'A key lookup needs one step and makes missing types obvious.'],
  ['m', 'A servlet filter stores the start time in an instance field. What goes wrong?', ['Nothing', 'The field is garbage collected', 'Threads overwrite each other’s value, as one filter instance serves all requests', 'The filter cannot be registered'], 2, 'Use a local variable inside doFilter.'],
  ['m', 'Why is the `FilterChain` object of a container created per request?', ['It remembers the position in the list', 'To save memory', 'Because filters are created per request too', 'The specification forbids sharing any object'], 0, 'The filters themselves are shared, the position must not be.'],
  ['o', `List<Predicate<Integer>> rules = List.of(n -> n < 10, n -> n < 100, n -> n < 1000);
int asked = 0;
for (Predicate<Integer> r : rules) {
    asked++;
    if (r.test(50)) break;
}
System.out.println(asked);`, ['1', '2', '3', '0'], 1, 'The second rule matches and ends the walk.'],
  ['o', `List<Function<Integer, Optional<String>>> rules = List.of(
    n -> n > 0 ? Optional.of("positive") : Optional.empty(),
    n -> n > 100 ? Optional.of("large") : Optional.empty());
System.out.println(rules.stream().map(r -> r.apply(500)).flatMap(Optional::stream).findFirst().orElse("none"));`, ['large', 'none', 'positivelarge', 'positive'], 3, 'The general rule comes first, so the special one is never reached.'],
  ['o', `List<Function<Integer, Optional<String>>> rules = List.of(
    n -> { System.out.print("A"); return Optional.empty(); },
    n -> { System.out.print("B"); return Optional.of("!"); },
    n -> { System.out.print("C"); return Optional.of("?"); });
System.out.println(rules.stream().map(r -> r.apply(1)).flatMap(Optional::stream).findFirst().get());`, ['AB!', 'ABC!', 'ABC?', 'B!'], 0, 'The stream is lazy, so C is not asked.'],
  ['o', `class H {
    final String name; H next;
    H(String n) { name = n; }
    H then(H n) { next = n; return n; }
    String walk() { return name + (next == null ? "" : next.walk()); }
}
public class Main {
    public static void main(String[] args) {
        H chain = new H("a").then(new H("b")).then(new H("c"));
        System.out.println(chain.walk());
    }
}`, ['abc', 'c', 'cba', 'a'], 1, 'then returns its argument, so the variable points to the last link.'],
  ['o', `class H {
    final String name; H next;
    H(String n) { name = n; }
    H then(H n) { next = n; return this; }
    String walk() { return name + (next == null ? "" : next.walk()); }
}
public class Main {
    public static void main(String[] args) {
        H chain = new H("a").then(new H("b")).then(new H("c"));
        System.out.println(chain.walk());
    }
}`, ['abc', 'c', 'ac', 'ab'], 2, 'Here then returns this: the second call replaces b by c.'],
  ['o', `interface Next { String go(String r); }
interface Filter { String apply(String r, Next n); }
public class Main {
    public static void main(String[] args) {
        Filter a = (r, n) -> "a(" + n.go(r) + ")";
        Filter b = (r, n) -> "b(" + n.go(r) + ")";
        Next inner = r -> b.apply(r, x -> x + "!");
        System.out.println(a.apply("hi", inner));
    }
}`, ['b(a(hi!))', 'a(b(hi)!)', 'hi!', 'a(b(hi!))'], 3, 'a is outermost and wraps the result of b, which wraps the target.'],
  ['o', `interface Next { void go(); }
interface Filter { void apply(Next n); }
public class Main {
    public static void main(String[] args) {
        Filter outer = n -> { System.out.print("1"); n.go(); System.out.print("4"); };
        Filter stop = n -> System.out.print("2");
        outer.apply(() -> stop.apply(() -> System.out.print("3")));
        System.out.println();
    }
}`, ['124', '1234', '12', '1324'], 0, 'stop never calls next, but the outer filter still finishes its own work.'],
  ['o', `UnaryOperator<String> trim = String::trim;
Function<String, String> chain = trim.andThen(String::toUpperCase).andThen(s -> s + "!").compose(s -> s + " x ");
System.out.println("[" + chain.apply(" a ") + "]");`, ['[A!]', '[A  X!]', '[a  x!]', '[ A  X !]'], 1, 'compose runs first and gives " a  x ", then trim, upper case and the suffix follow.'],
  ['o', `int amount = 180;
StringBuilder sb = new StringBuilder();
for (int note : new int[]{50, 20, 10}) {
    int n = amount / note;
    amount %= note;
    if (n > 0) sb.append(n).append("x").append(note).append(" ");
}
System.out.println(sb.toString().trim());`, ['3x50 3x10', '18x10', '3x50 1x20 1x10', '3x50 2x20'], 2, 'Each handler takes what it can and passes the remainder: 180, 30, 10.'],
  ['o', `class Base {
    Base next;
    void handle(String s) { if (next != null) next.handle(s); }
}
class Print extends Base {
    final String tag;
    Print(String t) { tag = t; }
    void handle(String s) { System.out.print(tag + s + " "); if (!tag.equals("B")) super.handle(s); }
}
public class Main {
    public static void main(String[] args) {
        Base a = new Print("A"), b = new Print("B"), c = new Print("C");
        a.next = b; b.next = c;
        a.handle("1");
        System.out.println();
    }
}`, ['A1 ', 'A1 B1 C1 ', 'A1 C1 ', 'A1 B1 '], 3, 'B does not call super.handle and thereby cuts the chain.'],
  ['o', `Map<String, Integer> order = new LinkedHashMap<>();
order.put("cache", 200);
order.put("log", 300);
order.put("auth", 100);
System.out.println(order.entrySet().stream().sorted(Map.Entry.comparingByValue()).map(Map.Entry::getKey).toList());`, ['[auth, cache, log]', '[cache, log, auth]', '[log, cache, auth]', '[auth, log, cache]'], 0, 'Lowest order value first, as with @Order.'],
  ['o', `List<Predicate<String>> checks = new ArrayList<>();
checks.add(s -> !s.isBlank());
checks.add(s -> s.length() < 5);
Predicate<String> all = checks.stream().reduce(s -> true, Predicate::and);
checks.add(s -> false);
System.out.println(all.test("java") + " " + all.test("kotlin"));`, ['false false', 'true true', 'true false', 'false true'], 2, 'The chain was folded before the third check was added, so that check is not part of it.'],
  ['t', 'Explain Chain of Responsibility and the problem it solves.', 'A request can be handled by one of several receivers, and the sender should not have to know which. Without the pattern the sender contains an if ladder naming every receiver, and every new rule changes that code. With the pattern each receiver is a handler with the same interface: it handles the request if its rule matches, otherwise it passes the request to the next.\nAn expense approval is the usual example: team lead up to 100, manager up to 5 000, director beyond. The sender only knows the head of the chain. Handlers can be added, removed or reordered in the configuration. The weak point is that nobody guarantees handling, so I always define the end: a default handler or an exception.'],
  ['t', 'What is the difference between a pure chain and a pipeline?', 'In a pure chain at most one handler acts. The request is offered in turn and the first match ends the walk; looking for a suitable message converter works like this. In a pipeline every handler contributes, for example logging, authentication and compression, and passes the request on. The walk ends early only when a handler refuses, such as with a 401.\nThe difference matters because the failure modes are opposite. In the pure chain the request may fall off the end unhandled. In the pipeline a handler may forget to call next, and everything behind it is skipped silently. Servlet filters are a pipeline, the choice of a SecurityFilterChain by Spring Security is a pure chain.'],
  ['t', 'How would you implement the pattern in modern Java?', 'I separate the rules from their order. A rule is a functional interface such as Optional<Result> tryHandle(Request r), the chain is an immutable List<Rule>, and the engine is a loop or a lazy stream: map, flatMap(Optional::stream), findFirst. Rules are stateless, often lambdas, and can be used in several chains.\nThe book’s form with a next field in an abstract class works, but handlers become mutable, belong to one chain only, and a forgotten super call cuts it. If handlers need code before and after the target, I pass the rest of the chain as a parameter, like the servlet API: apply(request, next). With Spring the list is injected and sorted by @Order.'],
  ['t', 'How do servlet filters implement the pattern?', 'Each filter has the method doFilter(request, response, chain). The container builds a FilterChain object for the request which knows the matching filters and the current position. When a filter calls chain.doFilter, the chain invokes the next filter, and after the last one the servlet. Code before the call runs on the way in, code after it on the way out.\nA filter that does not call the chain ends processing, for instance after sending a 401. A filter can also pass on a wrapped request or response. Filters are singletons used by many threads, so request data must not be stored in fields; the chain object on the other hand has a position and is therefore created per request.'],
  ['t', 'Where does Spring Security use chains?', 'On several levels. The container calls DelegatingFilterProxy, which delegates to the bean FilterChainProxy. That holds a list of SecurityFilterChains and takes the first whose matcher fits the request, which is a pure chain. Inside the selected chain about a dozen filters run in a fixed order, a pipeline: context, CSRF, authentication, exception translation, authorization.\nThe authentication itself is another chain: ProviderManager asks its AuthenticationProviders, which declare with supports whether they understand the token, and may finally ask a parent manager. The practical consequence is that order matters: a chain for /api/** needs a lower @Order value than the general one, otherwise it is never reached.'],
  ['t', 'What happens at the end of the chain, and how do you design it?', 'By default nothing: the request falls off the end, and depending on the code the caller gets null or no reaction. That is the worst variant, because nobody notices the lost request. I choose one of three explicit ends. A default handler takes everything that is left, for example it forwards to a person. An exception containing the request is right if an unhandled request is a programming or configuration error.\nThe third is a typed result such as Optional.empty, if the caller can react sensibly. Whichever I take, there is a unit test with a request that matches no rule, and the case is logged with the names of the handlers which were asked.'],
  ['t', 'Compare Chain of Responsibility with Decorator.', 'Structurally they are close: both link objects of the same type, each with a reference to the next. The intent differs. A decorator adds a responsibility to one component and is supposed to forward the call, because for the client it is still that component. Removing the call would break the contract.\nA link in a chain decides whether it handles the request or passes it on, so ending the walk is its normal right. Decorators are also stacked around one particular core object, while a pure chain has no core at all. A middleware pipeline lies in between: it surrounds a target like decorators, but may stop like a chain. I name it by whether short circuiting is part of the design.'],
  ['t', 'When would you not use the pattern?', 'When one key determines the handler, I use a Map from key to handler: constant time, no order problem, and a missing entry is easy to detect at start-up. When there are three fixed cases which hardly ever change, a switch, perhaps on a sealed type, is shorter and the compiler checks completeness.\nI also avoid it when handlers depend on each other, for instance if the second only works with attributes the first has put into a map. Then it is really one algorithm and should be written as a sequence of explicit steps. And if every receiver must be informed and none may stop the others, that is Observer.'],
  ['t', 'How do you test and debug a chain?', 'Every handler gets its own unit test with a fake next: does it act on its condition, does it pass on otherwise, does it pass the right request? For the chain as a whole I test the order with a few requests, above all a boundary value, a request that matches two rules, and one that matches none.\nFor debugging I log which handler took or stopped the request, because the sender’s code does not show it. At start-up I print the final order, particularly if Spring assembles the list. In Spring Security the debug log level prints the filter list for each request, and that is usually the fastest way to find out why a request ended with 403.'],
  ['t', 'Design a cash dispenser with this pattern.', 'Each denomination is a handler: 50, 20, 10. A handler receives an amount, calculates amount / note, limits it by the notes in stock, records them and passes the remainder on. It is a chain where a handler can do part of the work and forward the rest. At the end stands a check: if the remainder is not zero, the withdrawal is refused.\nThe important point is that nothing may be paid out before the end is reached, so handlers only build a plan, and the plan is executed in a second step. I would also mention that greedy distribution can fail with limited stock: 60 with one 50 and three 20 notes gives 50 and a remainder of 10, although 3 × 20 works. Then a search with backtracking is needed.'],
  ['c', 'Rule chain with an end', 'Write `class RuleChain<T, R>` with `RuleChain<T, R> add(Function<T, Optional<R>> rule)` (returns `this`) and `R handle(T request)`. Rules are asked in the order they were added; the first present result is returned and later rules are **not** called. If no rule matches, throw `IllegalStateException("unhandled: " + request)`.',
    `import java.util.*;
import java.util.function.*;

class RuleChain<T, R> {
    RuleChain<T, R> add(Function<T, Optional<R>> rule) { return this; }
    R handle(T request) { return null; }
}`,
    `List<String> asked = new ArrayList<>();
RuleChain<Integer, String> c = new RuleChain<Integer, String>()
    .add(n -> { asked.add("lead"); return n <= 100 ? Optional.of("lead") : Optional.empty(); })
    .add(n -> { asked.add("manager"); return n <= 5000 ? Optional.of("manager") : Optional.empty(); });
checkEq("lead", c.handle(100), "boundary");
checkEq(List.of("lead"), asked, "later rules not asked");
checkEq("manager", c.handle(101), "second rule");
String msg = null;
try { c.handle(9000); } catch (IllegalStateException e) { msg = e.getMessage(); }
checkEq("unhandled: 9000", msg, "explicit end");`,
    `import java.util.*;
import java.util.function.*;

class RuleChain<T, R> {
    private final List<Function<T, Optional<R>>> rules = new ArrayList<>();

    RuleChain<T, R> add(Function<T, Optional<R>> rule) {
        rules.add(rule);
        return this;
    }

    R handle(T request) {
        for (Function<T, Optional<R>> rule : rules) {
            Optional<R> result = rule.apply(request);
            if (result.isPresent()) return result.get();
        }
        throw new IllegalStateException("unhandled: " + request);
    }
}`],
  ['c', 'Mini servlet filter chain', 'Given `interface Filter { String apply(String req, Function<String, String> next); }`, write `class Pipeline` with constructor `Pipeline(List<Filter> filters, Function<String, String> target)` and `String run(String req)`. The first filter in the list is the **outermost**. A filter that does not call `next` ends the walk. `run` must work any number of times, and later changes to the passed list have no effect.',
    `import java.util.*;
import java.util.function.*;

interface Filter { String apply(String req, Function<String, String> next); }
class Pipeline {
    Pipeline(List<Filter> filters, Function<String, String> target) {}
    String run(String req) { return req; }
}`,
    `List<Filter> fs = new ArrayList<>();
fs.add((r, n) -> "a(" + n.apply(r + "1") + ")");
fs.add((r, n) -> r.startsWith("x") ? "stop" : n.apply(r));
fs.add((r, n) -> "b(" + n.apply(r + "2") + ")");
int[] calls = {0};
Pipeline p = new Pipeline(fs, r -> { calls[0]++; return "<" + r + ">"; });
fs.clear();
checkEq("a(b(<q12>))", p.run("q"), "order in and out");
checkEq("a(b(<q12>))", p.run("q"), "second run");
checkEq(2, calls[0], "target called once per run");
checkEq("a(stop)", p.run("x"), "short circuit");
checkEq(2, calls[0], "target not reached");
checkEq("t:z", new Pipeline(List.of(), r -> "t:" + r).run("z"), "no filters");`,
    `import java.util.*;
import java.util.function.*;

interface Filter { String apply(String req, Function<String, String> next); }

class Pipeline {
    private final Function<String, String> head;

    Pipeline(List<Filter> filters, Function<String, String> target) {
        Function<String, String> next = target;
        for (int i = filters.size() - 1; i >= 0; i--) {
            Filter f = filters.get(i);
            Function<String, String> rest = next;
            next = req -> f.apply(req, rest);
        }
        head = next;
    }

    String run(String req) { return head.apply(req); }
}`],
  ['c', 'Cash dispenser', 'Write `class NoteHandler` with constructor `NoteHandler(int note, int stock)`, `NoteHandler then(NoteHandler next)` (returns `next`) and `Map<Integer, Integer> withdraw(int amount)`. Each handler takes as many notes as possible (limited by its stock) and passes the remainder on. The result maps note → count in chain order, without zero counts. If a remainder is left at the end, throw `IllegalArgumentException("cannot pay " + rest)` and leave **every stock unchanged**.',
    `import java.util.*;

class NoteHandler {
    NoteHandler(int note, int stock) {}
    NoteHandler then(NoteHandler next) { return next; }
    Map<Integer, Integer> withdraw(int amount) { return new LinkedHashMap<>(); }
}`,
    `NoteHandler h = new NoteHandler(50, 2);
h.then(new NoteHandler(20, 5)).then(new NoteHandler(10, 1));
String msg = null;
try { h.withdraw(65); } catch (IllegalArgumentException e) { msg = e.getMessage(); }
checkEq("cannot pay 5", msg, "remainder");
checkEq("{50=2, 20=3, 10=1}", h.withdraw(170).toString(), "stock was unchanged after the failure, limited 50s");
checkEq("{20=2}", h.withdraw(40).toString(), "50 is empty now");
msg = null;
try { h.withdraw(10); } catch (IllegalArgumentException e) { msg = e.getMessage(); }
checkEq("cannot pay 10", msg, "all stock used");`,
    `import java.util.*;

class NoteHandler {
    private final int note;
    private int stock;
    private NoteHandler next;
    NoteHandler(int note, int stock) { this.note = note; this.stock = stock; }

    NoteHandler then(NoteHandler next) { this.next = next; return next; }

    Map<Integer, Integer> withdraw(int amount) {
        Map<Integer, Integer> plan = new LinkedHashMap<>();
        pay(amount, plan);
        return plan;
    }

    private void pay(int amount, Map<Integer, Integer> plan) {
        int n = Math.min(amount / note, stock);
        int rest = amount - n * note;
        if (n > 0) plan.put(note, n);
        if (next != null) next.pay(rest, plan);
        else if (rest > 0) throw new IllegalArgumentException("cannot pay " + rest);
        stock -= n;          // only reached when the rest of the chain succeeded
    }
}`],
],
'dp-command': [
  ['m', 'What is the intent of Command?', ['Encapsulate a request as an object', 'Define a family of algorithms', 'Give access to elements in sequence', 'Restore an object to an earlier state'], 0, 'As an object the request can be stored, queued, logged and undone.'],
  ['m', 'Which role decides **when** the action runs?', ['Receiver', 'Command', 'Invoker', 'The document'], 2, 'A button, queue or scheduler calls execute().'],
  ['m', 'Which role knows **how** the work is done?', ['Invoker', 'Receiver', 'Client', 'History'], 1, 'The command only forwards to it.'],
  ['m', 'Why does `execute()` normally have no parameters?', ['Interfaces cannot have parameters', 'It is faster', 'For garbage collection', 'The invoker should not need to know what the action requires'], 3, 'Arguments are fixed when the command is created.'],
  ['m', 'Which JDK type is the simplest command?', ['`Runnable`', '`Comparator`', '`Iterator`', '`Optional`'], 0, 'One method without arguments, run by whoever holds the object.'],
  ['m', 'When should a record or class replace a lambda command?', ['Whenever a thread pool is used', 'When it captures a variable', 'When it must be undone, logged, compared or sent', 'Never'], 2, 'A lambda has no readable form, no equality and only one method.'],
  ['m', 'A `Delete` command must be undoable. What does it have to store?', ['Nothing', 'The removed text, saved during execute()', 'The whole history', 'The invoker'], 1, 'Position and length alone do not bring back the characters.'],
  ['m', 'Why save the undo data in `execute()` and not in the constructor?', ['Constructors cannot call methods', 'It saves memory', 'Fields must be final', 'The receiver may change between creation and execution'], 3, 'Only at execution time is it known what is being replaced.'],
  ['m', 'After an undo the user types something new. What happens to redo?', ['It is cleared', 'It is executed first', 'It is moved to undo', 'It stays available'], 0, 'The old future refers to a text that no longer exists.'],
  ['m', 'When should a command be pushed on the undo stack?', ['Before execute()', 'In its constructor', 'After execute() has succeeded', 'When undo is called'], 2, 'A command that threw must not be undone later.'],
  ['m', 'Which class is recommended for the undo stack?', ['`java.util.Stack`', '`ArrayDeque`', '`TreeSet`', '`Vector`'], 1, 'Stack is an old synchronized Vector subclass.'],
  ['m', 'How does a macro command undo its parts?', ['In the same order', 'Only the last one', 'In random order', 'In reverse order'], 3, 'Later changes build on earlier ones, so they go first.'],
  ['m', 'Which second pattern is a macro command an example of?', ['Composite', 'Singleton', 'Adapter', 'Flyweight'], 0, 'A command consisting of commands, treated like a single one.'],
  ['m', 'Part 3 of a macro throws. What should the macro do?', ['Go on with part 4', 'Return normally', 'Undo parts 2 and 1, then rethrow', 'Undo part 3 only'], 2, 'Otherwise half of the change remains and is not in the history.'],
  ['m', 'What is the difference between a command and an event message?', ['There is none', 'A command asks one handler to act, an event reports a fact to any number of listeners', 'Events are synchronous', 'A command has no data'], 1, 'PlaceOrder may be refused, OrderPlaced has already happened.'],
  ['m', 'What does a command bus do?', ['It stores commands in a database', 'It creates threads', 'It undoes commands', 'It finds the handler for a command’s type and calls it'], 3, 'Validation, transactions and metrics can be added around it.'],
  ['m', 'How do Command and Strategy differ?', ['A strategy is a way of doing one job and gets arguments per call; a command is an action with its arguments inside', 'A strategy can be undone', 'A command returns a value', 'Only a strategy can be a lambda'], 0, 'How, against what.'],
  ['m', 'A queue may deliver a command twice. What protects you?', ['A larger queue', 'More threads', 'An id that the receiver remembers, or an idempotent operation', '`synchronized`'], 2, 'The second delivery is recognised and skipped.'],
  ['m', '`executor.submit(cmd)` and the command throws. What happens by default?', ['The JVM stops', 'The exception is kept in the Future and is seen only by calling get()', 'The caller gets it immediately', 'The command is repeated'], 1, 'If nobody asks the Future, the error is lost.'],
  ['m', 'What is a good content for an empty slot of a remote control?', ['`null`', 'An exception', 'A copy of the last command', 'A command that does nothing'], 3, 'A null object removes the null checks in the invoker.'],
  ['o', `List<Runnable> queue = new ArrayList<>();
queue.add(() -> System.out.print("a"));
queue.add(() -> System.out.print("b"));
System.out.print("start ");
queue.forEach(Runnable::run);
System.out.println();`, ['ab start ', 'start ab', 'start ', 'ab'], 1, 'Creating a command does not run it.'],
  ['o', `List<String> cart = new ArrayList<>(List.of("pen"));
Supplier<String> live = () -> cart.toString();
List<String> copy = List.copyOf(cart);
Supplier<String> fixed = () -> copy.toString();
cart.add("ink");
System.out.println(live.get() + " " + fixed.get());`, ['[pen] [pen]', '[pen, ink] [pen, ink]', '[pen] [pen, ink]', '[pen, ink] [pen]'], 3, 'The lambda captures the reference; only the copy stays as it was.'],
  ['o', `Deque<String> undo = new ArrayDeque<>(), redo = new ArrayDeque<>();
undo.push("A"); undo.push("B"); undo.push("C");
redo.push(undo.pop());
redo.push(undo.pop());
undo.push(redo.pop());
System.out.println(undo + " " + redo);`, ['[B, A] [C]', '[A, B] [C]', '[C, A] [B]', '[A, C] [B]'], 0, 'Undo takes C and B, redo brings back B. ArrayDeque prints the top first.'],
  ['o', `Deque<String> undo = new ArrayDeque<>(), redo = new ArrayDeque<>();
for (String c : List.of("A", "B")) { undo.push(c); redo.clear(); }
redo.push(undo.pop());
undo.push("C"); redo.clear();
System.out.println(undo + " " + redo.isEmpty());`, ['[C, B, A] true', '[C, A] false', '[C, A] true', '[A, C] true'], 2, 'The new command C clears the redo stack that held B.'],
  ['o', `StringBuilder doc = new StringBuilder("abc");
Deque<Runnable> undo = new ArrayDeque<>();
doc.append("d"); undo.push(() -> doc.deleteCharAt(doc.length() - 1));
doc.reverse(); undo.push(doc::reverse);
while (!undo.isEmpty()) undo.pop().run();
System.out.println(doc);`, ['bcd', 'abc', 'dcb', 'abcd'], 1, 'Undone in reverse order: reverse back, then remove d.'],
  ['o', `StringBuilder doc = new StringBuilder("abc");
Deque<Runnable> undo = new ArrayDeque<>();
doc.append("d"); undo.add(() -> doc.deleteCharAt(doc.length() - 1));
doc.reverse(); undo.add(doc::reverse);
while (!undo.isEmpty()) undo.poll().run();
System.out.println(doc);`, ['abc', 'abcd', 'cba', 'bcd'], 3, 'add and poll make it a queue: a is deleted from dcba, then dcb is reversed.'],
  ['o', `interface Command { void execute(); }
class Light {
    boolean on;
    void toggle() { on = !on; }
}
public class Main {
    public static void main(String[] args) {
        Light l = new Light();
        Command c = l::toggle;
        c.execute(); c.execute(); c.execute();
        System.out.println(l.on);
    }
}`, ['true', 'false', 'null', 'compile error'], 0, 'Three toggles starting from false give true.'],
  ['o', `record Add(int n) {}
public class Main {
    public static void main(String[] args) {
        Runnable a = () -> {}, b = () -> {};
        System.out.println(new Add(5).equals(new Add(5)) + " " + a.equals(b) + " " + new Add(5));
    }
}`, ['true true Add[n=5]', 'false false Add[n=5]', 'true false Add[n=5]', 'true false Add(5)'], 2, 'Records compare by value and print their data; two lambda expressions give different objects.'],
  ['o', `import java.util.*;
interface Command { void run(); void undo(); }
class Set implements Command {
    static int value = 1;
    private final int to; private final int old = value;
    Set(int to) { this.to = to; }
    public void run() { value = to; }
    public void undo() { value = old; }
}
public class Main {
    public static void main(String[] args) {
        Command a = new Set(5), b = new Set(9);
        a.run(); b.run();
        b.undo();
        System.out.println(Set.value);
    }
}`, ['5', '9', '0', '1'], 3, 'The old value was saved at construction, when it was still 1. It belongs in run().'],
  ['o', `Map<String, Runnable> menu = new HashMap<>();
menu.put("save", () -> System.out.print("saved "));
Runnable noop = () -> {};
for (String k : List.of("save", "print", "save")) menu.getOrDefault(k, noop).run();
System.out.println("end");`, ['saved end', 'saved saved end', 'NullPointerException', 'end'], 1, 'The no-op command covers the missing entry.'],
  ['o', `Set<String> done = new HashSet<>();
int balance = 0;
for (String id : List.of("c1", "c2", "c1", "c3", "c2")) {
    if (!done.add(id)) continue;
    balance += 10;
}
System.out.println(balance);`, ['50', '20', '30', '10'], 2, 'Set.add returns false for ids that were already processed.'],
  ['o', `List<Integer> log = new ArrayList<>();
List<Runnable> parts = List.of(() -> log.add(1), () -> log.add(2), () -> { throw new IllegalStateException(); }, () -> log.add(4));
int done = 0;
try {
    for (Runnable r : parts) { r.run(); done++; }
} catch (IllegalStateException e) {
    for (int i = done - 1; i >= 0; i--) log.add(-(i + 1));
}
System.out.println(log);`, ['[1, 2, -2, -1]', '[1, 2, -1, -2]', '[1, 2, 4]', '[1, 2, -3, -2, -1]'], 0, 'Only the two completed parts are undone, the last one first.'],
  ['t', 'Explain Command and its roles with an example.', 'Command turns a request into an object. In a text editor the receiver is the document, which can insert and delete. A command such as Insert holds the document, the position and the text, and has execute(). The invoker is the button, the shortcut or the history: it calls execute() without knowing what it means. The client, for example the set-up code of the window, creates the command and hands it over.\nBecause the request is an object it can be kept. The history puts executed commands on a stack and gets undo, a macro is a list of commands, a queue runs them later on another thread, and a log writes them down. Without the pattern the call would be over once it has returned.'],
  ['t', 'How do you implement undo and redo?', 'With two stacks. run(command) executes it, pushes it on the undo stack and clears the redo stack. undo() pops the top command, calls its undo method and pushes it on redo. redo() pops from redo, executes and pushes it on undo again. I use ArrayDeque and limit the size, so the history does not grow forever.\nEach command must be able to reverse itself. Insert deletes the inserted text again; Delete stores the removed text when it is executed. If there is no inverse, as with sorting, the command saves the previous state, a memento. Two details are important: a new command clears redo because the undone future no longer fits, and a command is pushed only after execute has succeeded.'],
  ['t', 'Are lambdas commands? When do you still need classes?', 'Yes. A lambda of type Runnable that captures its receiver is a complete command: it has receiver, action and arguments and is run by someone else. For click handlers, executor tasks and callbacks I would not write a class, since it would only add names without information.\nA class or record is needed if the command must do more than run. Undo requires a second method and usually saved data. An audit log needs a readable form, and tests want equality; both come free with a record. If the command is sent over a queue, it has to be plain data, whereas a lambda is tied to the code and to live objects. So the question is always whether the request itself must be inspected, reversed or transported.'],
  ['t', 'What is a command bus, and how does it relate to CQRS?', 'With a command bus the command is only data, for instance record PlaceOrder(customerId, lines). For every command type there is exactly one handler class that has the dependencies and does the work. The bus maps the type to the handler and calls it. Around this call I can place validation, a transaction, metrics and permission checks once for all commands.\nCQRS separates writing from reading. Commands change state and go through the domain model, queries read, often from a separate optimised model. The bus is a convenient form for the command side but not required; a service method with a command record as parameter is enough in small applications. The cost of a bus is indirection: the IDE does not lead from the call to the handler directly.'],
  ['t', 'What is the difference between a command and an event?', 'A command is an instruction and is named in the imperative: ReserveStock. It has one intended receiver and that receiver may refuse, for example because there is not enough stock. The sender is interested in the result. An event is a fact and is named in the past tense: StockReserved. It has already happened, cannot be refused, and may have any number of listeners, including none.\nThis changes the coupling. With commands the sender knows what should happen next, which suits orchestration. With events the sender only reports, and the listeners decide, which suits choreography. In Kafka systems I keep them in separate topics, since an event may be read by everybody while a command must be processed by one consumer group.'],
  ['t', 'How does an ExecutorService use the Command pattern?', 'The tasks are commands: Runnable or Callable objects whose arguments are already fixed. submit puts them into a BlockingQueue, the worker threads are the invoker and call run or call when they are free. The client does not know which thread runs the task or when, and the executor does not know what the task does.\nFutureTask wraps the command and adds a state, a result and cancellation. Two consequences follow from deferred execution. The task sees captured objects as they are at run time, so I copy what must remain fixed. And an exception thrown in a submitted task lands in the Future; if no one calls get, it goes unnoticed, so I handle errors in the task or evaluate the Future.'],
  ['t', 'What can go wrong with undo in real applications?', 'First, some actions have no inverse. Sorting, rounding or overwriting lose information, so the previous state has to be saved, and full snapshots of large documents fill the memory. I store only the affected part or limit the history. Second, side effects outside the program cannot be undone: a mail that has been sent or a payment needs a compensating action such as a refund.\nThird, with several users the last command in my history may not be the last change in the document, so its positions no longer fit. Collaborative editors solve this with operational transformation or CRDTs. And fourth, if execute fails halfway the command must clean up itself, because it is not in the history and nobody will call undo for it.'],
  ['t', 'Compare undo by Command with undo by Memento.', 'With Command I store what was done and how to reverse it. An entry is small, for example position and text, and the history also serves as a log with meaningful names. The disadvantage is that each operation needs a correct inverse, and a single mistake there corrupts the state of all earlier steps.\nWith Memento I store what the state was. Undo is trivial and always correct, whatever the operation did, but each entry costs as much memory as the state, unless it is immutable and shares unchanged parts. In practice I combine them: commands for the structure of the history, and inside a command a small memento for those operations which have no inverse.'],
  ['t', 'How do you make commands safe for a message queue?', 'Most queues deliver at least once, so a command can arrive twice. I give each command a unique id, generated by the sender, and the receiver stores processed ids in the same transaction as the change. A repeated id is skipped. If possible I make the operation idempotent by itself, for example set the status to paid rather than add an amount.\nThe command contains only data, ids and values, but no entities, connections or lambdas, and has a version so that old messages can still be read after a release. The receiver validates it again, as the state may have changed since it was sent. Commands that keep failing go to a dead-letter queue after a few attempts, otherwise they block the ones behind them.'],
  ['t', 'Design a remote control with an undo button.', 'The remote has slots, each with a command for on and off. Command has execute and undo. LightOn holds a Light and calls light.on(), its undo calls light.off(). For devices with levels, such as a fan, the command saves the previous speed in execute and restores it in undo. Empty slots contain a no-op command, so that the remote needs no null checks.\nPressing a button calls execute and pushes the command on a deque; the undo button pops and calls undo. A party mode is a macro with a list of commands, undone in reverse order. The remote does not know any device class, so a new device needs new commands and one line of configuration, and no change in the remote.'],
  ['c', 'Undo and redo history', 'Given `interface Command { void execute(); void undo(); }`, write `class History` with constructor `History(int max)`, `void run(Command c)`, `boolean undo()`, `boolean redo()`. A new command clears redo. A command whose `execute` throws is not recorded (the exception goes to the caller, redo stays). Only the last `max` commands can be undone. `undo`/`redo` return `false` if there is nothing to do.',
    `interface Command { void execute(); void undo(); }
class History {
    History(int max) {}
    void run(Command c) { c.execute(); }
    boolean undo() { return false; }
    boolean redo() { return false; }
}`,
    `StringBuilder sb = new StringBuilder();
java.util.function.Function<String, Command> add = s -> new Command() {
    public void execute() { sb.append(s); }
    public void undo() { sb.setLength(sb.length() - s.length()); }
};
History h = new History(3);
check(!h.undo() && !h.redo(), "empty history");
h.run(add.apply("a")); h.run(add.apply("b"));
check(h.undo(), "undo works");
checkEq("a", sb.toString(), "b undone");
Command bad = new Command() { public void execute() { throw new IllegalStateException(); } public void undo() { sb.append("X"); } };
boolean threw = false;
try { h.run(bad); } catch (IllegalStateException e) { threw = true; }
check(threw, "exception reaches the caller");
check(h.redo(), "failed command does not clear redo");
checkEq("ab", sb.toString(), "redone");
h.undo();
h.run(add.apply("c"));
check(!h.redo(), "new command clears redo");
h.run(add.apply("d")); h.run(add.apply("e"));
int n = 0;
while (h.undo()) n++;
checkEq(3, n, "limit");
checkEq("a", sb.toString(), "oldest command dropped");`,
    `import java.util.*;

interface Command { void execute(); void undo(); }

class History {
    private final Deque<Command> undo = new ArrayDeque<>(), redo = new ArrayDeque<>();
    private final int max;
    History(int max) { this.max = max; }

    void run(Command c) {
        c.execute();
        undo.push(c);
        redo.clear();
        if (undo.size() > max) undo.removeLast();
    }
    boolean undo() {
        if (undo.isEmpty()) return false;
        Command c = undo.pop();
        c.undo();
        redo.push(c);
        return true;
    }
    boolean redo() {
        if (redo.isEmpty()) return false;
        Command c = redo.pop();
        c.execute();
        undo.push(c);
        return true;
    }
}`],
  ['c', 'Macro with rollback', 'Given `interface Command { void execute(); void undo(); }`, write `class Macro implements Command` with constructor `Macro(List<Command> parts)`. `execute` runs the parts in order; if one throws a `RuntimeException`, the completed parts are undone in reverse order and the exception is rethrown. `undo` reverses all parts, last first. A macro may contain macros.',
    `import java.util.*;

interface Command { void execute(); void undo(); }
class Macro implements Command {
    Macro(List<Command> parts) {}
    public void execute() {}
    public void undo() {}
}`,
    `StringBuilder log = new StringBuilder();
java.util.function.Function<String, Command> cmd = s -> new Command() {
    public void execute() { if (s.equals("!")) throw new IllegalStateException("bad part"); log.append(s); }
    public void undo() { log.append(s.toUpperCase()); }
};
Macro ok = new Macro(List.of(cmd.apply("a"), new Macro(List.of(cmd.apply("b"), cmd.apply("c"))), cmd.apply("d")));
ok.execute();
checkEq("abcd", log.toString(), "in order");
ok.undo();
checkEq("abcdDCBA", log.toString(), "reverse, nested too");
log.setLength(0);
String msg = null;
try { new Macro(List.of(cmd.apply("x"), cmd.apply("y"), cmd.apply("!"), cmd.apply("z"))).execute(); }
catch (IllegalStateException e) { msg = e.getMessage(); }
checkEq("bad part", msg, "rethrown");
checkEq("xyYX", log.toString(), "completed parts rolled back");`,
    `import java.util.*;

interface Command { void execute(); void undo(); }

class Macro implements Command {
    private final List<Command> parts;
    Macro(List<Command> parts) { this.parts = List.copyOf(parts); }

    public void execute() {
        Deque<Command> done = new ArrayDeque<>();
        try {
            for (Command c : parts) {
                c.execute();
                done.push(c);
            }
        } catch (RuntimeException e) {
            done.forEach(Command::undo);
            throw e;
        }
    }
    public void undo() {
        for (int i = parts.size() - 1; i >= 0; i--) parts.get(i).undo();
    }
}`],
  ['c', 'Command bus', 'Write `class CommandBus` with `<C> CommandBus register(Class<C> type, Function<C, Object> handler)` (returns `this`; a second handler for a type → `IllegalStateException("duplicate handler: " + simpleName)`) and `Object dispatch(Object command)` which calls the handler of the command’s exact class and returns its result (no handler → `IllegalStateException("no handler: " + simpleName)`).',
    `import java.util.function.*;

class CommandBus {
    <C> CommandBus register(Class<C> type, Function<C, Object> handler) { return this; }
    Object dispatch(Object command) { return null; }
}`,
    `CommandBus bus = new CommandBus()
    .register(String.class, s -> s.length())
    .register(Integer.class, i -> i * 2);
checkEq(5, bus.dispatch("hello"), "string handler");
checkEq(42, bus.dispatch(21), "integer handler");
String msg = null;
try { bus.dispatch(1.5); } catch (IllegalStateException e) { msg = e.getMessage(); }
checkEq("no handler: Double", msg, "missing handler");
msg = null;
try { bus.register(String.class, s -> 0); } catch (IllegalStateException e) { msg = e.getMessage(); }
checkEq("duplicate handler: String", msg, "one handler per command");
checkEq(2, bus.dispatch("ok"), "first handler still active");`,
    `import java.util.*;
import java.util.function.*;

class CommandBus {
    private final Map<Class<?>, Function<Object, Object>> handlers = new HashMap<>();

    <C> CommandBus register(Class<C> type, Function<C, Object> handler) {
        if (handlers.containsKey(type)) throw new IllegalStateException("duplicate handler: " + type.getSimpleName());
        handlers.put(type, c -> handler.apply(type.cast(c)));
        return this;
    }
    Object dispatch(Object command) {
        Function<Object, Object> h = handlers.get(command.getClass());
        if (h == null) throw new IllegalStateException("no handler: " + command.getClass().getSimpleName());
        return h.apply(command);
    }
}`],
],
'dp-interpreter': [
  ['m', 'What is the intent of Interpreter?', ['Represent a grammar as classes and evaluate sentences built from them', 'Translate between two interfaces', 'Run code on a remote machine', 'Create objects step by step'], 0, 'A sentence of the language becomes a tree of objects.'],
  ['m', 'What is a terminal expression?', ['The root node', 'An expression that ends the program', 'A leaf without child expressions', 'A closing bracket'], 2, 'Numbers and variables are typical terminals.'],
  ['m', 'What does a nonterminal expression do?', ['It only holds text', 'It evaluates its children and combines their results', 'It reads the input', 'It stores variables'], 1, 'Add, And and Not are nonterminals.'],
  ['m', 'What belongs in the context?', ['The parser', 'The grammar', 'The class names', 'The values from outside the tree, such as variables'], 3, 'The tree stays immutable and can be reused with other contexts.'],
  ['m', 'Which pattern gives the expression tree its structure?', ['Composite', 'Bridge', 'Singleton', 'Mediator'], 0, 'Leaves and inner nodes share one interface.'],
  ['m', 'How does a grammar express that `*` binds tighter than `+`?', ['By the order of tokens', 'By a comment', 'By putting `*` in a deeper rule', 'It cannot'], 2, 'term is part of expr, therefore products are grouped first.'],
  ['m', 'What characterises a recursive descent parser?', ['It uses only regular expressions', 'It has one method per grammar rule', 'It reads the text backwards', 'It needs a generator'], 1, 'The methods call each other as the rules refer to each other.'],
  ['m', 'A parser reads `10 - 3 - 2` by right recursion. What is the result?', ['5', '15', '-5', '9'], 3, 'It computes 10 - (3 - 2). A loop gives the correct left association, 5.'],
  ['m', 'Why must the parser check that all input has been consumed?', ['Otherwise `1 + 2 )` would be accepted silently', 'To free memory', 'Because strings are immutable', 'It need not'], 0, 'Trailing characters are usually a mistake of the author.'],
  ['m', 'What is the advantage of a sealed `Expr` with a `switch` without `default`?', ['It is shorter to type', 'Nodes can be created outside the package', 'A new node type causes compile errors at every incomplete switch', 'It allows null'], 2, 'Exhaustiveness is checked by the compiler.'],
  ['m', 'Methods inside the node classes make what easy?', ['New operations', 'New node types', 'Parsing', 'Serialisation'], 1, 'A new type is one class; a new operation touches all classes.'],
  ['m', 'Which JDK class holds a compiled small language?', ['`StringBuilder`', '`Scanner`', '`Locale`', '`java.util.regex.Pattern`'], 3, 'It parses the regex once into a node graph.'],
  ['m', 'Why may a `Pattern` be shared between threads, but not a `Matcher`?', ['The pattern is immutable, the matcher holds the state of one match', 'The matcher is final', 'The pattern is synchronized', 'Both may be shared'], 0, 'Tree and context are separated.'],
  ['m', 'Where does Spring evaluate SpEL?', ['In `application.properties` keys', 'In SQL scripts', 'In `@PreAuthorize`, `@Cacheable(key = …)` and `#{…}`', 'In class names'], 2, '`#{…}` is SpEL, while a dollar placeholder is property lookup.'],
  ['m', 'Why is `StandardEvaluationContext` dangerous for user text?', ['It is slow', 'It allows type references and method calls, so any Java code can be run', 'It ignores variables', 'It logs passwords'], 1, 'Use SimpleEvaluationContext or a small language of your own.'],
  ['m', 'A user sends a rule with 50 000 opening brackets. What can happen in a naive parser?', ['Nothing', 'A deadlock', 'A wrong result', 'A StackOverflowError from the recursion'], 3, 'Limit the length and nesting depth.'],
  ['m', 'When is the pattern a poor choice?', ['For large grammars with dozens of rules', 'For small stable grammars', 'For boolean filters', 'For arithmetic'], 0, 'Use a parser generator such as ANTLR then.'],
  ['m', 'Users choose only field, operator and value in a form. What do you need?', ['ANTLR', 'A new language', 'Rows of data that are evaluated, without a parser', 'SpEL with full access'], 2, 'The structure comes from the form, so nothing has to be parsed.'],
  ['m', 'When should unknown variables in a rule be reported?', ['Never', 'When the rule is saved', 'At the first customer order', 'At the next release'], 1, 'The author is present then and can correct the name.'],
  ['m', 'Evaluating the RPN `8 2 -`: which is the first popped value?', ['The left operand', 'The operator', 'The result', 'The right operand'], 3, 'The stack returns 2 first, so compute 8 - 2.'],
  ['o', `Deque<Integer> st = new ArrayDeque<>();
for (String t : "8 2 - 3 *".split(" ")) {
    if (Character.isDigit(t.charAt(0))) { st.push(Integer.parseInt(t)); continue; }
    int b = st.pop(), a = st.pop();
    st.push(t.equals("-") ? a - b : a * b);
}
System.out.println(st.pop());`, ['-18', '18', '2', '24'], 1, '8 - 2 = 6, then 6 * 3 = 18.'],
  ['o', `Deque<Integer> st = new ArrayDeque<>();
for (String t : "8 2 /".split(" ")) {
    if (Character.isDigit(t.charAt(0))) { st.push(Integer.parseInt(t)); continue; }
    int a = st.pop(), b = st.pop();
    st.push(a / b);
}
System.out.println(st.pop());`, ['4', '16', '0', '0.25'], 2, 'The operands are swapped: 2 / 8 is 0 in integer division.'],
  ['o', `interface Expr { int eval(); }
record Num(int v) implements Expr { public int eval() { return v; } }
record Sub(Expr l, Expr r) implements Expr { public int eval() { return l.eval() - r.eval(); } }
public class Main {
    public static void main(String[] args) {
        Expr a = new Sub(new Sub(new Num(10), new Num(3)), new Num(2));
        Expr b = new Sub(new Num(10), new Sub(new Num(3), new Num(2)));
        System.out.println(a.eval() + " " + b.eval());
    }
}`, ['5 9', '9 5', '5 5', '9 9'], 0, 'The shape of the tree decides: (10-3)-2 and 10-(3-2).'],
  ['o', `sealed interface E permits N, Add {}
record N(int v) implements E {}
record Add(E l, E r) implements E {}
public class Main {
    static int depth(E e) {
        return switch (e) {
            case N n -> 1;
            case Add(E l, E r) -> 1 + Math.max(depth(l), depth(r));
        };
    }
    public static void main(String[] args) {
        System.out.println(depth(new Add(new N(1), new Add(new N(2), new Add(new N(3), new N(4))))));
    }
}`, ['3', '7', '2', '4'], 3, 'Three nested Add nodes and a leaf at the bottom.'],
  ['o', `sealed interface E permits N, Mul {}
record N(int v) implements E {}
record Mul(E l, E r) implements E {}
public class Main {
    static E simplify(E e) {
        if (e instanceof Mul(E l, E r)) {
            E a = simplify(l), b = simplify(r);
            if (a.equals(new N(0)) || b.equals(new N(0))) return new N(0);
            if (a.equals(new N(1))) return b;
            return new Mul(a, b);
        }
        return e;
    }
    public static void main(String[] args) {
        System.out.println(simplify(new Mul(new N(1), new Mul(new N(1), new N(7)))));
    }
}`, ['Mul[l=N[v=1], r=N[v=7]]', '7', 'N[v=7]', 'N[v=0]'], 2, 'Both factors 1 disappear, from the inside to the outside.'],
  ['o', `Map<String, Integer> ctx = Map.of("x", 4);
Function<Map<String, Integer>, Integer> x = c -> c.get("x");
Function<Map<String, Integer>, Integer> two = c -> 2;
Function<Map<String, Integer>, Integer> mul = c -> x.apply(c) * two.apply(c);
System.out.println(mul.apply(ctx) + " " + mul.apply(Map.of("x", 5)));`, ['8 8', '8 10', '10 10', '6 7'], 1, 'The same expression with two contexts.'],
  ['o', `Predicate<Integer> notZero = n -> n != 0;
Predicate<Integer> big = n -> 100 / n > 5;
System.out.println(notZero.and(big).test(0) + " " + notZero.and(big).test(10));`, ['ArithmeticException', 'true true', 'false false', 'false true'], 3, 'Predicate.and uses a short circuit, so the division by zero is not evaluated.'],
  ['o', `String rule = "a or b and c";
List<String> groups = new ArrayList<>();
for (String part : rule.split(" or ")) groups.add("(" + part.replace(" and ", "&") + ")");
System.out.println(String.join("|", groups));`, ['(a)|(b&c)', '(a|b)&(c)', '(a)|(b)|(c)', '(a or b&c)'], 0, 'Splitting at “or” first makes it the weakest operator.'],
  ['o', `import java.util.*;
interface Expr { boolean test(Set<String> roles); }
record Has(String r) implements Expr { public boolean test(Set<String> s) { return s.contains(r); } }
record Not(Expr e) implements Expr { public boolean test(Set<String> s) { return !e.test(s); } }
record And(Expr a, Expr b) implements Expr { public boolean test(Set<String> s) { return a.test(s) && b.test(s); } }
public class Main {
    public static void main(String[] args) {
        Expr e = new And(new Has("user"), new Not(new Has("blocked")));
        System.out.println(e.test(Set.of("user")) + " " + e.test(Set.of("user", "blocked")) + " " + e.test(Set.of()));
    }
}`, ['true true false', 'false true false', 'true false false', 'true false true'], 2, 'user and not blocked: only the first set fits.'],
  ['o', `String s = "12+7";
int pos = 0, value = 0;
while (pos < s.length() && Character.isDigit(s.charAt(pos))) value = value * 10 + (s.charAt(pos++) - '0');
System.out.println(value + " " + s.charAt(pos) + " " + pos);`, ['1 2 1', '12 + 2', '12 7 3', '99 + 2'], 1, 'The scanner reads both digits and stops at the operator.'],
  ['o', `List<String> tokens = new ArrayList<>();
var m = java.util.regex.Pattern.compile("\\\\d+|[a-z]+|[-+*/()]").matcher("(ab+12)*3");
while (m.find()) tokens.add(m.group());
System.out.println(tokens.size() + " " + tokens.get(1) + tokens.get(3));`, ['9 a1', '7 ab+', '6 ab12', '7 ab12'], 3, 'The tokens are ( ab + 12 ) * 3; index 3 is 12.'],
  ['o', `var ops = Map.<Character, IntBinaryOperator>of('+', (a, b) -> a + b, '*', (a, b) -> a * b);
int acc = 2;
for (String t : List.of("+3", "*4", "+1")) acc = ops.get(t.charAt(0)).applyAsInt(acc, t.charAt(1) - '0');
System.out.println(acc);`, ['21', '15', '24', '16'], 0, 'No precedence here, from left to right: (2 + 3) * 4 + 1 = 21.'],
  ['t', 'Explain Interpreter with an example.', 'Interpreter is for a small language whose sentences have to be evaluated again and again. Each rule of the grammar becomes a class with a common interface, for instance eval(context). Numbers and variables are terminal expressions, the leaves. Addition or a logical and are nonterminal expressions; they evaluate their children and combine the results. A sentence such as 1 + 2 * x is a tree with Add at the root.\nThe context provides what is not in the text, such as the value of x. The tree is immutable, so it can be evaluated often with different contexts. In practice a parser is added which builds the tree from text. Regular expressions and Spring’s expression language work according to this scheme.'],
  ['t', 'How do you implement operator precedence and associativity in a recursive descent parser?', 'Precedence comes from the levels of the grammar. The rule expr handles plus and minus and consists of terms, term handles multiplication and division and consists of factors, and factor is a number, a name or an expression in brackets. Since expr can only combine finished terms, products are grouped before sums.\nAssociativity comes from the form of the method. For left-associative operators I use a loop: parse a term, and while a minus follows, wrap what I have as the left child and parse the next term as the right. So 10 - 3 - 2 gives 5. A right-recursive call would give 9; it is right for operators like power or assignment. In the end I check that no input is left.'],
  ['t', 'Compare methods in the nodes with a sealed hierarchy and switch.', 'With methods in the nodes, each class implements eval, print and so on. A new node type is one new class and existing code remains untouched. A new operation, however, needs a method in every class. With a sealed interface, records and pattern matching, the nodes are pure data and an operation is one method with a switch. New operations are then easy, and a new node type requires changing every switch.\nThe compiler helps in the second case: without a default branch it lists all switches which are not exhaustive. In a small language the node types are usually stable and operations are added, such as evaluate, print, simplify or collect variables. Therefore I take the sealed form in Java 21; earlier I would have used Visitor.'],
  ['t', 'Where does the JDK use the idea of Interpreter?', 'The best example is java.util.regex. Pattern.compile parses the expression and builds a graph of nodes, each able to match a piece of input. The Pattern is immutable and may be shared. The Matcher is the context: it holds the input, the current position and the groups, so it belongs to one thread.\nDateTimeFormatter.ofPattern parses a pattern into a chain of printer-parsers, and String.format and MessageFormat interpret format strings. The common principle is to compile once and evaluate often. This is why Pattern and DateTimeFormatter objects belong in static final fields, whereas String.matches in a loop parses the regex again on each call.'],
  ['t', 'What are the risks of evaluating SpEL expressions from users?', 'SpEL can do much more than compare values. With a StandardEvaluationContext an expression can reference types with T(…), call constructors and static methods, and with a bean resolver use beans. A user who may enter text can thus start processes or read files. That is remote code execution, and several published vulnerabilities had this cause.\nIf user text must be evaluated, I use SimpleEvaluationContext for read-only data binding, which only allows access to properties of the root object. I also limit the length and validate the names beforehand. Better still is a small language of my own or a form with field, operator and value, because then only what I have explicitly programmed is possible.'],
  ['t', 'When would you choose something other than Interpreter?', 'First I ask whether a language is necessary at all. If the users only combine fixed conditions, a table with field, operator and value and a form is enough. If an existing language fits, such as SpEL, JSONPath or a regular expression, I use it, since documentation and tools exist already.\nWith a large grammar the pattern becomes unwieldy: one class per rule, and error recovery and speed have to be solved by hand. Then I would write the grammar for ANTLR and let it generate the parser. For hundreds of business rules which influence each other a rule engine or DMN decision tables are the better tool. The pattern remains for small, stable grammars of perhaps up to fifteen rules.'],
  ['t', 'How do you give good error messages in a rule language?', 'I separate reading into tokens and parsing, and every token knows its start position in the original text. When the parser expects something else, it throws an exception with the position, what it expected and what it found: expected a closing bracket at position 14, found end of text. The user interface can mark this place.\nAfter parsing I run semantic checks over the tree: are all variables known, do the types fit, does a comparison have the same type on both sides? For unknown names I suggest a similar one. All that happens when the rule is saved, while the author is still there. At evaluation time the remaining errors, such as division by zero, are reported together with the name of the rule.'],
  ['t', 'How would you make the evaluation of rules fast?', 'The largest gain is to parse only once. A Rule.compile(text) returns an immutable tree that I keep in a cache by text or rule id. Second, I simplify the tree after parsing: fold constant parts, remove and true, and order the cheap and selective conditions first, if the conditions have no side effects.\nIf that is not enough, the tree can be turned into composed lambdas, which saves the type switch at each node, or into bytecode, as SpEL does in compiler mode for frequently used expressions. Before doing so I would measure, because usually loading the data for the context costs a thousand times more than walking a tree with ten nodes.'],
  ['t', 'How is Interpreter related to Composite, Visitor and Flyweight?', 'The tree of expressions is a Composite: leaves and inner nodes have the same interface, and an inner node delegates to its children. Interpreter gives this structure a particular meaning, that of a sentence in a grammar, and adds the context.\nIf many operations are needed on the tree, they are moved out of the nodes into a Visitor, or in modern Java into a switch over a sealed type. Flyweight comes in when the same terminals occur very often: the node for the variable x or the number 0 is immutable and can be shared by all trees. An iterator over the nodes is helpful to collect all variables, for example.'],
  ['t', 'Solve “evaluate Reverse Polish notation” and explain the traps.', 'I go through the tokens with one stack. A number is pushed. For an operator I pop two values, compute and push the result. At the end exactly one value must be left; more or fewer means that the expression was malformed. Time and memory are O(n).\nThe first trap is the order: the first popped value is the right operand, so for minus and division I need a = second pop and b = first pop, and compute a - b. The second is recognising numbers, as -5 begins with the same character as the minus operator; I compare the whole token with the operators. Others are integer division, which truncates towards zero in Java, and overflow. RPN needs no brackets and no precedence, since the order of the tokens already encodes the tree.'],
  ['c', 'RPN calculator', 'Write `class Rpn` with `static long eval(String text)`. Tokens are separated by one or more blanks; operators are `+ - * /` (integer division), numbers may be negative. Malformed input (empty, too few operands, values left over, unknown token) → `IllegalArgumentException`.',
    `class Rpn {
    static long eval(String text) { return 0; }
}`,
    `checkEq(14L, Rpn.eval("5 1 2 + 4 * + 3 -"), "classic example");
checkEq(6L, Rpn.eval("8 2 -"), "operand order");
checkEq(-3L, Rpn.eval("7 -2  /"), "negative number, two blanks");
checkEq(42L, Rpn.eval("42"), "single number");
for (String bad : List.of("", "1 +", "1 2", "1 2 ^", "+")) {
    boolean threw = false;
    try { Rpn.eval(bad); } catch (IllegalArgumentException e) { threw = true; }
    check(threw, "must be refused: '" + bad + "'");
}`,
    `import java.util.*;

class Rpn {
    static long eval(String text) {
        Deque<Long> st = new ArrayDeque<>();
        for (String t : text.trim().split("\\\\s+")) {
            if (t.length() == 1 && "+-*/".contains(t)) {
                if (st.size() < 2) throw new IllegalArgumentException("operand missing for " + t);
                long b = st.pop(), a = st.pop();
                st.push(switch (t) { case "+" -> a + b; case "-" -> a - b; case "*" -> a * b; default -> a / b; });
            } else {
                st.push(Long.parseLong(t));     // NumberFormatException is an IllegalArgumentException
            }
        }
        if (st.size() != 1) throw new IllegalArgumentException("values left over");
        return st.pop();
    }
}`],
  ['c', 'Infix calculator with variables', 'Write `class Calc` with `static int eval(String text, Map<String, Integer> vars)`. Support `+ - * /`, brackets, non-negative integers, names of letters and blanks anywhere between tokens. Usual precedence, left-associative. Unknown variable → `IllegalArgumentException("unknown: " + name)`; any syntax error → `IllegalArgumentException`.',
    `import java.util.*;

class Calc {
    static int eval(String text, Map<String, Integer> vars) { return 0; }
}`,
    `checkEq(7, Calc.eval("1 + 2 * 3", Map.of()), "precedence");
checkEq(9, Calc.eval("(1+2)*3", Map.of()), "brackets");
checkEq(5, Calc.eval("10 - 3 - 2", Map.of()), "left-associative");
checkEq(20, Calc.eval("100 / 10 * 2", Map.of()), "left-associative / and *");
checkEq(26, Calc.eval("2 * (width + 3) ", Map.of("width", 10)), "variable");
String msg = null;
try { Calc.eval("a + 1", Map.of()); } catch (IllegalArgumentException e) { msg = e.getMessage(); }
checkEq("unknown: a", msg, "unknown variable");
for (String bad : List.of("1 +", "(1", "1)", "", "1 2", "*3")) {
    boolean threw = false;
    try { Calc.eval(bad, Map.of()); } catch (IllegalArgumentException e) { threw = true; }
    check(threw, "syntax error expected: '" + bad + "'");
}`,
    `import java.util.*;

class Calc {
    private final String s;
    private final Map<String, Integer> vars;
    private int pos;
    private Calc(String s, Map<String, Integer> vars) { this.s = s; this.vars = vars; }

    static int eval(String text, Map<String, Integer> vars) {
        Calc c = new Calc(text, vars);
        int v = c.expr();
        if (c.peek() != 0) throw new IllegalArgumentException("unexpected " + c.peek() + " at " + c.pos);
        return v;
    }
    private int expr() {
        int v = term();
        while (peek() == '+' || peek() == '-') v = s.charAt(pos++) == '+' ? v + term() : v - term();
        return v;
    }
    private int term() {
        int v = factor();
        while (peek() == '*' || peek() == '/') v = s.charAt(pos++) == '*' ? v * factor() : v / factor();
        return v;
    }
    private int factor() {
        char c = peek();
        int start = pos;
        if (c == '(') {
            pos++;
            int v = expr();
            if (peek() != ')') throw new IllegalArgumentException("expected ) at " + pos);
            pos++;
            return v;
        }
        if (Character.isDigit(c)) {
            while (pos < s.length() && Character.isDigit(s.charAt(pos))) pos++;
            return Integer.parseInt(s.substring(start, pos));
        }
        if (Character.isLetter(c)) {
            while (pos < s.length() && Character.isLetter(s.charAt(pos))) pos++;
            String name = s.substring(start, pos);
            Integer v = vars.get(name);
            if (v == null) throw new IllegalArgumentException("unknown: " + name);
            return v;
        }
        throw new IllegalArgumentException("value expected at " + pos);
    }
    private char peek() {                       // skips blanks, 0 = end of text
        while (pos < s.length() && s.charAt(pos) == ' ') pos++;
        return pos < s.length() ? s.charAt(pos) : 0;
    }
}`],
  ['c', 'Boolean rules', 'Given the sealed hierarchy `Expr` (`Has(String tag)`, `Not(Expr e)`, `And(Expr l, Expr r)`, `Or(Expr l, Expr r)`), write `class Rules` with `static boolean test(Expr e, Set<String> tags)`, `static Set<String> tags(Expr e)` (all mentioned tags, sorted) and `static String show(Expr e)`: tag name, `!x`, `(a & b)`, `(a | b)`.',
    `import java.util.*;

sealed interface Expr permits Has, Not, And, Or {}
record Has(String tag) implements Expr {}
record Not(Expr e) implements Expr {}
record And(Expr l, Expr r) implements Expr {}
record Or(Expr l, Expr r) implements Expr {}
class Rules {
    static boolean test(Expr e, Set<String> tags) { return false; }
    static Set<String> tags(Expr e) { return new TreeSet<>(); }
    static String show(Expr e) { return ""; }
}`,
    `Expr e = new Or(new And(new Has("java"), new Not(new Has("junior"))), new Has("lead"));
checkEq("((java & !junior) | lead)", Rules.show(e), "show");
checkEq("[java, junior, lead]", Rules.tags(e).toString(), "tags sorted");
check(Rules.test(e, Set.of("java")), "java, not junior");
check(!Rules.test(e, Set.of("java", "junior")), "junior excluded");
check(Rules.test(e, Set.of("junior", "lead")), "or branch");
check(!Rules.test(e, Set.of()), "empty set");
check(Rules.test(new Not(new Not(new Has("a"))), Set.of("a")), "double negation");`,
    `import java.util.*;

sealed interface Expr permits Has, Not, And, Or {}
record Has(String tag) implements Expr {}
record Not(Expr e) implements Expr {}
record And(Expr l, Expr r) implements Expr {}
record Or(Expr l, Expr r) implements Expr {}

class Rules {
    static boolean test(Expr e, Set<String> tags) {
        return switch (e) {
            case Has(String t) -> tags.contains(t);
            case Not(Expr x) -> !test(x, tags);
            case And(Expr l, Expr r) -> test(l, tags) && test(r, tags);
            case Or(Expr l, Expr r) -> test(l, tags) || test(r, tags);
        };
    }
    static Set<String> tags(Expr e) {
        Set<String> out = new TreeSet<>();
        collect(e, out);
        return out;
    }
    private static void collect(Expr e, Set<String> out) {
        switch (e) {
            case Has(String t) -> out.add(t);
            case Not(Expr x) -> collect(x, out);
            case And(Expr l, Expr r) -> { collect(l, out); collect(r, out); }
            case Or(Expr l, Expr r) -> { collect(l, out); collect(r, out); }
        }
    }
    static String show(Expr e) {
        return switch (e) {
            case Has(String t) -> t;
            case Not(Expr x) -> "!" + show(x);
            case And(Expr l, Expr r) -> "(" + show(l) + " & " + show(r) + ")";
            case Or(Expr l, Expr r) -> "(" + show(l) + " | " + show(r) + ")";
        };
    }
}`],
],
'dp-iterator': [
  ['m', 'What is the intent of Iterator?', ['Access elements one after another without exposing the structure', 'Sort a collection', 'Share objects to save memory', 'Create collections'], 0, 'The walk is moved from the client into a separate object.'],
  ['m', 'Which interface must a class implement to be used in for-each?', ['`Iterator`', '`Collection`', '`Iterable`', '`Enumeration`'], 2, 'for-each calls iterator() on it. An Iterator itself cannot be used there.'],
  ['m', 'Why must `iterator()` return a new object each time?', ['For the garbage collector', 'Because every walk needs its own position', 'Because iterators are immutable', 'It must return `this`'], 1, 'Otherwise nested or repeated loops would disturb each other.'],
  ['m', 'What does `next()` do when no element is left?', ['Returns `null`', 'Returns the last element', 'Returns `Optional.empty()`', 'Throws `NoSuchElementException`'], 3, 'The Iterator contract requires it.'],
  ['m', 'A client calls `hasNext()` three times and then `next()`. Which element does it get?', ['The one it would also get without these calls', 'The third', 'The fourth', 'An exception'], 0, 'hasNext must not change the visible position.'],
  ['m', 'What does the default implementation of `Iterator.remove()` do?', ['Removes the last element', 'Nothing', 'Throws `UnsupportedOperationException`', 'Throws `IllegalStateException`'], 2, 'It is a default method since Java 8.'],
  ['m', 'What does the compiler generate for for-each over an **array**?', ['An iterator', 'A loop with an index', 'A stream', 'A recursive call'], 1, 'Arrays do not implement Iterable.'],
  ['m', 'A filter iterator is asked `hasNext()`. What must it do?', ['Return `src.hasNext()`', 'Always return true', 'Count the source', 'Search for the next match and buffer it'], 3, 'The source may have more elements though none of them matches.'],
  ['m', 'What does an in-order iterator over a binary tree use in place of recursion?', ['An explicit stack', 'A hash set', 'A second tree', 'Threads'], 0, 'The paused recursion becomes a field of the iterator.'],
  ['m', 'What are the costs of a BST iterator with a stack?', ['O(n) per next, O(1) memory', 'O(log n) per next, O(n) memory', 'O(1) per next on average, O(h) memory', 'O(h) always, O(1) memory'], 2, 'Each node is pushed and popped exactly once.'],
  ['m', 'What does “fail-fast” mean?', ['The iterator is quick', 'The iterator throws a ConcurrentModificationException when it notices a structural change', 'The iterator locks the list', 'The list becomes immutable'], 1, 'It is best effort and not a guarantee.'],
  ['m', 'Which iterator works on a snapshot?', ['That of `ArrayList`', 'That of `HashMap`', 'That of `ConcurrentHashMap`', 'That of `CopyOnWriteArrayList`'], 3, 'It keeps the array that was current when it was created.'],
  ['m', 'How are the iterators of `ConcurrentHashMap` described?', ['Weakly consistent', 'Fail-fast', 'Snapshot', 'Synchronized'], 0, 'They never throw a CME; later changes may or may not appear.'],
  ['m', 'What is the simplest correct way to remove all blank strings from a list?', ['for-each with list.remove', 'An index loop upwards with remove(i)', '`list.removeIf(String::isBlank)`', '`list.stream().forEach(list::remove)`'], 2, 'removeIf is O(n) and has no index or CME trap.'],
  ['m', 'What is internal iteration?', ['A loop in a private method', 'The collection calls your function for each element', 'A nested loop', 'A loop with an index'], 1, 'forEach and streams work like this; the client no longer controls the pace.'],
  ['m', 'What does a `Spliterator` add to an iterator?', ['A close method', 'Backward movement', 'Random access', 'It can split off a part, for parallel processing'], 3, 'It also reports characteristics such as SIZED and SORTED.'],
  ['m', 'How do you turn any `Iterable` into a stream?', ['`StreamSupport.stream(it.spliterator(), false)`', '`it.stream()`', '`Stream.of(it)`', '`it.toStream()`'], 0, 'Only Collection has a stream() method; Stream.of(it) has one element.'],
  ['m', 'A class returns `lines.iterator()` of its internal `ArrayList`. What is the danger?', ['None', 'A memory leak', 'Callers can delete elements by `remove()`', 'The iterator is shared'], 2, 'Return the iterator of an unmodifiable view instead.'],
  ['m', 'An iterator reads from an open file. What is missing in the interface `Iterator`?', ['`size()`', '`close()`', '`reset()`', '`peek()`'], 1, 'Make the class AutoCloseable or use a Stream with try-with-resources.'],
  ['m', 'What distinguishes `ListIterator` from `Iterator`?', ['It is faster', 'It works on sets', 'It is thread-safe', 'It moves in both directions and offers `set` and `add`'], 3, 'It is available for lists only.'],
  ['o', `Iterator<String> it = List.of("a", "b", "c").iterator();
it.hasNext(); it.hasNext();
it.next();
System.out.println(it.next() + it.hasNext());`, ['ctrue', 'btrue', 'atrue', 'bfalse'], 1, 'hasNext does not move; the second next returns b and c is left.'],
  ['o', `List<String> l = new ArrayList<>(List.of("a", "b", "c"));
try {
    for (String s : l) if (s.equals("a")) l.remove(s);
    System.out.println(l);
} catch (ConcurrentModificationException e) {
    System.out.println("CME " + l);
}`, ['[b, c]', '[a, b, c]', 'CME [a, b, c]', 'CME [b, c]'], 3, 'The removal succeeds; the following next() notices the changed modCount.'],
  ['o', `List<String> l = new ArrayList<>(List.of("a", "b", "c"));
try {
    for (String s : l) if (s.equals("b")) l.remove(s);
    System.out.println(l);
} catch (ConcurrentModificationException e) {
    System.out.println("CME " + l);
}`, ['[a, c]', 'CME [a, c]', '[a, b, c]', 'CME [a, b, c]'], 0, 'After removing the second-last element cursor equals size, so hasNext is false and nothing is checked.'],
  ['o', `List<Integer> l = new ArrayList<>(List.of(1, 2, 2, 3));
for (int i = 0; i < l.size(); i++) if (l.get(i) == 2) l.remove(i);
System.out.println(l);`, ['[1, 3]', '[1, 2, 2, 3]', '[1, 2, 3]', 'IndexOutOfBoundsException'], 2, 'After remove(1) the second 2 moves to index 1 and is skipped.'],
  ['o', `List<Integer> l = new ArrayList<>(List.of(1, 2, 3, 4));
Iterator<Integer> it = l.iterator();
while (it.hasNext()) if (it.next() % 2 == 1) it.remove();
System.out.println(l);`, ['[1, 3]', '[2, 4]', '[1, 2, 3, 4]', 'ConcurrentModificationException'], 1, 'Removing through the iterator keeps it consistent.'],
  ['o', `var l = new java.util.concurrent.CopyOnWriteArrayList<>(List.of(1, 2));
int seen = 0;
for (int x : l) { seen++; l.add(x + 10); }
System.out.println(seen + " " + l);`, ['4 [1, 2, 11, 12]', '2 [1, 2]', 'ConcurrentModificationException', '2 [1, 2, 11, 12]'], 3, 'The loop goes over the snapshot with two elements.'],
  ['o', `import java.util.*;
class Range implements Iterable<Integer>, Iterator<Integer> {
    private int i = 0; private final int n;
    Range(int n) { this.n = n; }
    public Iterator<Integer> iterator() { return this; }
    public boolean hasNext() { return i < n; }
    public Integer next() { return i++; }
}
public class Main {
    public static void main(String[] args) {
        Range r = new Range(3);
        int count = 0;
        for (int a : r) for (int b : r) count++;
        System.out.println(count);
    }
}`, ['2', '9', '3', '0'], 0, 'Both loops share one cursor: the outer takes 0, the inner 1 and 2, then all is used up.'],
  ['o', `Iterable<Integer> it = () -> List.of(1, 2, 3).iterator();
int sum = 0;
for (int a : it) for (int b : it) sum += a * b;
System.out.println(sum);`, ['14', '6', '36', '12'], 2, 'The lambda creates a new iterator each time: (1+2+3) * (1+2+3).'],
  ['o', `Iterable<Integer> it = Stream.of(1, 2, 3)::iterator;
int n = 0;
try {
    for (int x : it) n++;
    for (int x : it) n++;
} catch (IllegalStateException e) { n += 100; }
System.out.println(n);`, ['6', '103', '3', '100'], 1, 'A stream can be used only once, the second iterator() call throws.'],
  ['o', `List<List<Integer>> nested = List.of(List.of(), List.of(1), List.of(), List.of(), List.of(2, 3));
Iterator<List<Integer>> outer = nested.iterator();
Iterator<Integer> inner = Collections.emptyIterator();
StringBuilder sb = new StringBuilder();
while (true) {
    if (!inner.hasNext() && outer.hasNext()) inner = outer.next().iterator();
    if (!inner.hasNext()) break;
    sb.append(inner.next());
}
System.out.println("[" + sb + "]");`, ['[123]', '[1]', '[23]', '[]'], 3, 'The very first inner list is empty; with if instead of while the walk ends at once.'],
  ['o', `Iterator<Integer> it = Stream.iterate(1, x -> x * 3).iterator();
int sum = 0;
while (sum < 20) sum += it.next();
System.out.println(sum + " " + it.next());`, ['40 81', '13 27', '40 27', '20 81'], 0, '1 + 3 + 9 = 13, plus 27 = 40; the lazy endless sequence then goes on with 81.'],
  ['o', `ListIterator<String> it = new ArrayList<>(List.of("a", "b", "c")).listIterator();
it.next(); it.next();
System.out.println(it.previous() + it.next() + it.next() + it.hasNext());`, ['abcfalse', 'bcctrue', 'bbcfalse', 'bbctrue'], 2, 'The cursor lies between elements: previous returns b, the following next returns b again, then c.'],
  ['t', 'Explain Iterator and why the pattern is useful.', 'An iterator is an object that represents one walk through a structure. It knows the current position and offers hasNext and next. The client does not know if an array, a tree or a remote service is behind it, so the class can change its internal structure without breaking callers.\nSince the position is in the iterator and not in the structure, several walks can run at the same time, as in nested loops, and one structure can offer several orders, for instance depth-first and breadth-first. The elements can also be produced lazily, one page at a time. In Java the pattern is built in: every class implementing Iterable can be used in a for-each loop.'],
  ['t', 'What are the rules for a correct Iterator implementation?', 'hasNext must not have a visible effect: called several times it gives the same answer and no element is lost. next must work without a preceding hasNext, therefore next calls hasNext itself or checks the bounds. At the end next throws NoSuchElementException, not null and not an IndexOutOfBoundsException. remove may be left at the default, which throws UnsupportedOperationException.\nFor Iterable the rule is that each call of iterator returns a new, independent iterator. If the end can only be determined by searching, as in a filter, the iterator buffers the next element with a ready flag, so that null elements also work. I test an empty source, one element, double hasNext and next beyond the end.'],
  ['t', 'What happens if a collection is modified during iteration?', 'It depends on the collection. ArrayList, HashMap and most of java.util are fail-fast: they count structural changes in modCount, the iterator remembers the value and next throws ConcurrentModificationException if it is different. No second thread is needed. It is best effort only: removing the second-last element of an ArrayList ends the loop silently, without looking at the last element.\nCopyOnWriteArrayList iterates over a snapshot, so changes are not seen. ConcurrentHashMap is weakly consistent: no exception, each element at most once, and later changes may or may not be visible. To remove while iterating I use iterator.remove or, better, removeIf.'],
  ['t', 'Compare external and internal iteration.', 'In external iteration the client drives: it calls next when it wants the next element. It may stop at any time, walk through two sequences together as when merging sorted lists, or store the iterator and continue later. The cost is more code and the details of the loop.\nIn internal iteration, forEach or a stream, the collection drives and calls my function. The code states what should happen, and the library can optimise, evaluate lazily or in parallel. On the other hand there is no break, a return only leaves the lambda, local variables must be effectively final, and checked exceptions are awkward. I use streams for transforming and collecting, and loops when the control flow matters.'],
  ['t', 'How would you write an iterator for a paged REST API?', 'The iterator holds the iterator of the current page, the token of the next page and a loader function. hasNext runs a loop: while the current page is exhausted and a token exists, load the next page. It is a loop and not an if, because a page can be empty although more follow. next checks hasNext and returns the next element of the page.\nThe caller gets a simple loop, at most one page is in memory, and pages are only requested when needed. Things to decide are errors in the middle, where I retry the single page a few times, changes on the server during the walk, for which cursor tokens are better than offsets, and limits on requests. If I want filters and limits I wrap it as a stream using StreamSupport.'],
  ['t', 'How does the in-order iterator of a binary search tree work?', 'In-order means left subtree, node, right subtree. Recursively it is easy, but an iterator must pause after every node. So I keep the nodes that are still to be returned on an explicit stack. The constructor pushes the root and all left descendants. next pops the top node, which is the smallest one not yet visited, pushes its right child with all left descendants of that, and returns the value.\nEach node is pushed and popped once, therefore next costs O(1) on average, although a single call can take O(h). The memory is O(h), the height. hasNext is just the check whether the stack is empty. TreeMap needs no stack, as its entries have parent pointers and it can compute the successor.'],
  ['t', 'What is a Spliterator, and what is it for?', 'A Spliterator is the iterator behind streams. tryAdvance passes the next element to an action and returns whether there was one, so it unites hasNext and next. trySplit hands over a part of the elements to a second Spliterator, which allows several threads to work in parallel. estimateSize and characteristics such as SIZED, SORTED, DISTINCT and ORDERED tell the stream what it may optimise, for example toArray can allocate the exact size.\nI rarely write one myself. Iterable has a default spliterator that wraps the iterator, but splits poorly and does not know the size. With StreamSupport.stream I get a stream from my own Iterable this way. A custom one is worth it for large data structures that shall be processed in parallel.'],
  ['t', 'Why can returning `list.iterator()` or the list itself be a problem?', 'The object loses control of its state. A caller with the internal list can add, clear or sort it, without any check by the class. Returning only an iterator looks harmless, but the iterator of an ArrayList supports remove, so an order line can still be deleted behind the back of the order, and the total no longer fits.\nI return List.copyOf(lines) if a snapshot is meant or Collections.unmodifiableList(lines) for a live, read-only view, or the iterator of one of these. The difference is relevant: with the live view a caller may get a ConcurrentModificationException if the order changes while it is iterating. The elements themselves should be immutable as well, for example records.'],
  ['t', 'How are Iterator, Observer and Flow related?', 'They differ in who has control. With Iterator the consumer pulls: it calls next and waits for the element. With Observer the source pushes: it calls the consumer whenever something is there. Pulling is simple and has natural back pressure, since the source does nothing if nobody asks, but the caller blocks while waiting for slow data. Pushing suits events that arrive at unknown times, but a fast source can flood a slow consumer.\nReactive streams, in the JDK java.util.concurrent.Flow, combine both: elements are pushed by onNext, but only as many as the subscriber has requested by request(n). The end and errors, which an iterator signals through hasNext and exceptions, are messages there: onComplete and onError.'],
  ['t', 'Solve “merge k sorted iterators” and discuss the complexity.', 'I put one entry per iterator in a PriorityQueue: the current value together with its iterator, ordered by value. next takes the smallest entry, asks that iterator for its following element, puts it back if there is one, and returns the value. hasNext is true as long as the queue is not empty.\nWith n elements altogether each is inserted and removed once in a heap of at most k entries, that is O(n log k) time and O(k) memory. The solution is lazy, so it also works with files or endless sequences. Traps are empty iterators at the start, which must not be put in the queue, and comparing by subtraction, which may overflow; Integer.compare or a Comparator is right. External sorting uses this step to merge sorted runs from disk.'],
  ['c', 'Peeking iterator', 'Write `class PeekingIterator<T> implements Iterator<T>` with constructor `PeekingIterator(Iterator<T> source)`, `T peek()` (shows the next element without moving), `hasNext()` and `next()`. `peek` and `next` throw `NoSuchElementException` at the end. `null` elements are allowed, and the constructor must not read from the source.',
    `import java.util.*;

class PeekingIterator<T> implements Iterator<T> {
    PeekingIterator(Iterator<T> source) {}
    T peek() { return null; }
    public boolean hasNext() { return false; }
    public T next() { return null; }
}`,
    `int[] reads = {0};
Iterator<Integer> src = new Iterator<>() {
    int i = 0;
    public boolean hasNext() { return i < 3; }
    public Integer next() { if (i >= 3) throw new NoSuchElementException(); reads[0]++; return ++i; }
};
PeekingIterator<Integer> p = new PeekingIterator<>(src);
checkEq(0, reads[0], "constructor is lazy");
checkEq(1, p.peek(), "peek");
checkEq(1, p.peek(), "peek again");
checkEq(1, p.next(), "next after peek");
checkEq(2, p.next(), "next without peek");
check(p.hasNext(), "one left");
checkEq(3, p.peek(), "peek last");
check(p.hasNext(), "peeked element still counts");
checkEq(3, p.next(), "last");
check(!p.hasNext(), "end");
int thrown = 0;
try { p.peek(); } catch (NoSuchElementException e) { thrown++; }
try { p.next(); } catch (NoSuchElementException e) { thrown++; }
checkEq(2, thrown, "exceptions at the end");
PeekingIterator<String> n = new PeekingIterator<>(Arrays.asList(null, "x").iterator());
check(n.peek() == null && n.next() == null, "null element");
checkEq("x", n.next(), "after null");`,
    `import java.util.*;

class PeekingIterator<T> implements Iterator<T> {
    private final Iterator<T> source;
    private T item;
    private boolean ready;
    PeekingIterator(Iterator<T> source) { this.source = source; }

    T peek() {
        if (!ready) {
            item = source.next();       // throws NoSuchElementException at the end
            ready = true;
        }
        return item;
    }
    public boolean hasNext() { return ready || source.hasNext(); }
    public T next() {
        T t = peek();
        ready = false;
        item = null;
        return t;
    }
}`],
  ['c', 'Flatten nested lists', 'Write `class Flatten<T> implements Iterable<T>` with constructor `Flatten(List<List<T>> lists)`. It delivers all elements of the inner lists in order, skips empty ones, throws `NoSuchElementException` at the end, and can be iterated several times (also nested).',
    `import java.util.*;

class Flatten<T> implements Iterable<T> {
    Flatten(List<List<T>> lists) {}
    public Iterator<T> iterator() { return Collections.emptyIterator(); }
}`,
    `Flatten<Integer> f = new Flatten<>(List.of(List.of(), List.of(1, 2), List.of(), List.of(), List.of(3), List.of()));
List<Integer> got = new ArrayList<>();
for (int x : f) got.add(x);
checkEq(List.of(1, 2, 3), got, "elements in order");
int pairs = 0;
for (int a : f) for (int b : f) pairs++;
checkEq(9, pairs, "independent iterators");
Iterator<Integer> it = f.iterator();
checkEq(1, it.next(), "next without hasNext");
it.hasNext(); it.hasNext();
checkEq(2, it.next(), "hasNext has no effect");
checkEq(3, it.next(), "third");
check(!it.hasNext(), "trailing empty list");
boolean threw = false;
try { it.next(); } catch (NoSuchElementException e) { threw = true; }
check(threw, "exception at the end");
check(!new Flatten<String>(List.of()).iterator().hasNext(), "no lists");`,
    `import java.util.*;

class Flatten<T> implements Iterable<T> {
    private final List<List<T>> lists;
    Flatten(List<List<T>> lists) { this.lists = lists; }

    public Iterator<T> iterator() {
        return new Iterator<T>() {
            private final Iterator<List<T>> outer = lists.iterator();
            private Iterator<T> inner = Collections.emptyIterator();

            public boolean hasNext() {
                while (!inner.hasNext() && outer.hasNext()) inner = outer.next().iterator();
                return inner.hasNext();
            }
            public T next() {
                if (!hasNext()) throw new NoSuchElementException();
                return inner.next();
            }
        };
    }
}`],
  ['c', 'Merge sorted iterators', 'Write `class Merge` with `static <T extends Comparable<T>> Iterator<T> merge(List<Iterator<T>> sources)`. All sources are sorted; the result is sorted and **lazy** (sources may be endless). Empty sources are allowed; equal elements are all kept. At the end `next()` throws `NoSuchElementException`.',
    `import java.util.*;

class Merge {
    static <T extends Comparable<T>> Iterator<T> merge(List<Iterator<T>> sources) {
        return Collections.emptyIterator();
    }
}`,
    `Iterator<Integer> m = Merge.merge(List.of(List.of(1, 4, 9).iterator(), Collections.<Integer>emptyIterator(), List.of(2, 4).iterator()));
List<Integer> got = new ArrayList<>();
while (m.hasNext()) got.add(m.next());
checkEq(List.of(1, 2, 4, 4, 9), got, "sorted, duplicates kept");
boolean threw = false;
try { m.next(); } catch (NoSuchElementException e) { threw = true; }
check(threw, "exception at the end");
Iterator<Integer> endless = Merge.merge(List.of(Stream.iterate(1, x -> x + 2).iterator(), Stream.iterate(0, x -> x + 2).iterator()));
int sum = 0;
for (int i = 0; i < 100; i++) sum += endless.next();
checkEq(4950, sum, "works with endless sources");`,
    `import java.util.*;

class Merge {
    private record Head<T extends Comparable<T>>(T value, Iterator<T> rest) implements Comparable<Head<T>> {
        public int compareTo(Head<T> o) { return value.compareTo(o.value); }
    }

    static <T extends Comparable<T>> Iterator<T> merge(List<Iterator<T>> sources) {
        PriorityQueue<Head<T>> heads = new PriorityQueue<>();
        for (Iterator<T> s : sources) if (s.hasNext()) heads.add(new Head<>(s.next(), s));
        return new Iterator<T>() {
            public boolean hasNext() { return !heads.isEmpty(); }
            public T next() {
                if (heads.isEmpty()) throw new NoSuchElementException();
                Head<T> h = heads.poll();
                if (h.rest().hasNext()) heads.add(new Head<>(h.rest().next(), h.rest()));
                return h.value();
            }
        };
    }
}`],
],
'dp-mediator': [
  ['m', 'What is the intent of Mediator?', ['Encapsulate how a set of objects interact in one object', 'Convert one interface into another', 'Store the state of an object', 'Create families of objects'], 0, 'The parts then no longer refer to each other.'],
  ['m', 'What does a colleague know?', ['All other colleagues', 'The rules of cooperation', 'Only the mediator or a consumer of its events', 'The database'], 2, 'Therefore it can be reused in another context.'],
  ['m', 'How many directed links are possible among 10 objects that know each other directly?', ['10', '90', '100', '20'], 1, 'n × (n − 1) = 10 × 9. With a mediator it is 10.'],
  ['m', 'What happens to the complexity of the interactions?', ['It disappears', 'It doubles', 'It moves into the colleagues', 'It is gathered in the mediator'], 3, 'The rules must be somewhere, but now they are in one place.'],
  ['m', 'What is the main risk of the pattern?', ['The mediator grows into a god object', 'Too many threads', 'Memory leaks in colleagues', 'It cannot be tested'], 0, 'Use one mediator per interaction and leave local rules in the parts.'],
  ['m', 'How does Mediator differ from Observer?', ['A mediator has no methods', 'An observer is always asynchronous', 'A mediator contains the rules of cooperation, a subject only informs its list of listeners', 'There is no difference'], 2, 'Rules in the centre against distribution only.'],
  ['m', 'How does Mediator differ from Facade?', ['A facade is bigger', 'The colleagues know the mediator, a subsystem does not know its facade', 'A facade needs an interface', 'A mediator has only one colleague'], 1, 'Communication goes both ways in a Mediator.'],
  ['m', 'Why is `notify(Object sender, String event)` a weak design?', ['It is too long', 'Strings are slow', 'Object cannot be passed', 'Typos and wrong data are only found at run time'], 3, 'Named methods or sealed event types are checked by the compiler.'],
  ['m', 'What is the benefit of a sealed event type in the mediator?', ['The switch is checked for completeness', 'Events can be sent over the network', 'Fewer objects', 'It allows inheritance everywhere'], 0, 'A new event leads to a compile error until it is handled.'],
  ['m', 'Euro and dollar fields update each other without end. What is the cleanest solution?', ['Catch the StackOverflowError', 'Increase the stack', 'Separate user input, which reports, from updates by the mediator, which do not', 'Use two mediators'], 2, 'The echo has no source any more.'],
  ['m', 'How should a colleague get its mediator?', ['From a static singleton', 'Through the constructor', 'By reflection', 'It creates it itself'], 1, 'Then a test can pass in a fake.'],
  ['m', 'Which Spring class coordinates handler mappings, adapters and view resolvers?', ['`JdbcTemplate`', '`BeanFactoryPostProcessor`', '`RestClient`', '`DispatcherServlet`'], 3, 'The strategies do not know each other, the servlet connects them.'],
  ['m', 'What corresponds to a mediator between microservices?', ['A saga orchestrator', 'Choreography with events', 'A load balancer', 'A shared database'], 0, 'It sends commands, waits for replies and starts compensations.'],
  ['m', 'What is a disadvantage of choreography compared to orchestration?', ['It needs a central service', 'It is synchronous', 'The process as a whole is not visible in any one place', 'Services know the orchestrator'], 2, 'The state of one order is spread over several services.'],
  ['m', 'A synchronized chat room calls `user.receive()` inside the lock. What can happen?', ['Nothing', 'A slow user blocks the whole room, a deadlock is possible', 'Messages are duplicated', 'The compiler refuses it'], 1, 'Copy the receivers under the lock and call them outside.'],
  ['m', 'Where does the rule “the date must not be in the past” belong?', ['In the mediator', 'In the button', 'In every field', 'In the date field itself'], 3, 'It concerns only this one part.'],
  ['m', 'Which rule belongs in the mediator?', ['If the country changes, reload the cities', 'How a date is formatted', 'How a button is drawn', 'How a string is trimmed'], 0, 'It connects two parts that do not know each other.'],
  ['m', 'When is a mediator **not** worthwhile?', ['When rules change often', 'With ten dependent fields', 'When three objects have two simple relations', 'When colleagues are to be reused'], 2, 'Direct references are easier to read there.'],
  ['m', 'Is a Kafka broker a mediator in the sense of the pattern?', ['Yes, always', 'Not really: it transports messages but knows no rules of cooperation', 'Only with one partition', 'Yes, because it is in the middle'], 1, 'The logic is in producers and consumers.'],
  ['m', 'How do you test a colleague that gets a `Consumer<Event>`?', ['Only together with the whole form', 'Not at all', 'With reflection', 'Pass in `list::add` and check the list'], 3, 'No mediator is needed.'],
  ['o', `for (int n : new int[]{3, 5, 10}) System.out.print(n * (n - 1) + "/" + n + " ");
System.out.println();`, ['3/3 5/5 10/10 ', '6/3 20/5 90/10 ', '9/3 25/5 100/10 ', '3/3 10/5 45/10 '], 1, 'Directed links in a web against links in a star.'],
  ['o', `import java.util.*;
class Room {
    private final Map<String, StringBuilder> inbox = new TreeMap<>();
    void join(String n) { inbox.put(n, new StringBuilder()); }
    void broadcast(String from, String text) {
        inbox.forEach((n, box) -> { if (!n.equals(from)) box.append(text); });
    }
    public String toString() { return inbox.toString(); }
}
public class Main {
    public static void main(String[] args) {
        Room r = new Room();
        r.join("ana"); r.join("bo");
        r.broadcast("ana", "x");
        r.join("cy");
        r.broadcast("bo", "y");
        System.out.println(r);
    }
}`, ['{ana=xy, bo=x, cy=y}', '{ana=y, bo=xy, cy=y}', '{ana=y, bo=x, cy=xy}', '{ana=y, bo=x, cy=y}'], 3, 'The sender is left out, and cy joined after the first message.'],
  ['o', `class Field {
    int value, updates; Field other;
    void set(int v) {
        if (v == value) return;
        value = v; updates++;
        if (other != null) other.set(v);
    }
}
public class Main {
    public static void main(String[] args) {
        Field a = new Field(), b = new Field();
        a.other = b; b.other = a;
        a.set(5);
        System.out.println(a.updates + " " + b.updates);
    }
}`, ['1 1', '2 1', '1 0', 'StackOverflowError'], 0, 'The check for an equal value ends the echo after one round.'],
  ['o', `int[] depth = {0};
Consumer<Integer>[] f = new Consumer[2];
f[0] = v -> { if (++depth[0] < 6) f[1].accept(v); };
f[1] = v -> { if (++depth[0] < 6) f[0].accept(v); };
f[0].accept(1);
System.out.println(depth[0]);`, ['1', '2', '6', '5'], 2, 'The two call each other in turn until the counter stops them at 6.'],
  ['o', `sealed interface Ev permits On, Off, Set {}
record On() implements Ev {}
record Off() implements Ev {}
record Set(int v) implements Ev {}
class Med {
    boolean power; int level = 3;
    void on(Ev e) {
        switch (e) {
            case On o -> power = true;
            case Off o -> { power = false; level = 0; }
            case Set(int v) -> { if (power) level = v; }
        }
    }
}
public class Main {
    public static void main(String[] args) {
        Med m = new Med();
        for (Ev e : new Ev[]{new Set(9), new On(), new Set(5), new Off(), new Set(7)}) m.on(e);
        System.out.println(m.power + " " + m.level);
    }
}`, ['false 7', 'false 0', 'true 5', 'false 5'], 1, 'Set only works while the power is on; Off resets the level.'],
  ['o', `Deque<String> waiting = new ArrayDeque<>();
waiting.addLast("A"); waiting.addLast("B");
waiting.addFirst("SOS");
waiting.addLast("C");
System.out.println(waiting.pollFirst() + waiting.pollFirst() + waiting.size());`, ['AB2', 'CSOS2', 'ASOS2', 'SOSA2'], 3, 'The emergency goes to the front, the others stay in order.'],
  ['o', `Map<String, List<Consumer<String>>> routes = new HashMap<>();
StringBuilder log = new StringBuilder();
routes.computeIfAbsent("paid", k -> new ArrayList<>()).add(o -> log.append("ship ").append(o).append(";"));
routes.computeIfAbsent("paid", k -> new ArrayList<>()).add(o -> log.append("mail ").append(o).append(";"));
for (String t : List.of("paid", "opened")) routes.getOrDefault(t, List.of()).forEach(c -> c.accept("7"));
System.out.println(log);`, ['ship 7;mail 7;', 'mail 7;', 'ship 7;mail 7;ship 7;mail 7;', 'NullPointerException'], 0, 'Both rules for “paid” run; the unknown topic has an empty list.'],
  ['o', `List<String> users = new ArrayList<>(List.of("a", "b", "c"));
StringBuilder sb = new StringBuilder();
for (String u : List.copyOf(users)) {
    if (u.equals("a")) users.remove("b");
    sb.append(u);
}
System.out.println(sb + " " + users.size());`, ['ac 2', 'ConcurrentModificationException', 'abc 2', 'abc 3'], 2, 'The loop runs over the copy, so b still gets the message although it has left.'],
  ['o', `List<String> events = new ArrayList<>();
Consumer<String> report = events::add;
UnaryOperator<String> userPicks = v -> { report.accept("picked " + v); return v; };
UnaryOperator<String> show = v -> v;
String a = userPicks.apply("DE");
String b = show.apply("Bonn");
System.out.println(events.size() + " " + a + b);`, ['2 DEBonn', '1 DEBonn', '0 DEBonn', '1 picked DEBonn'], 1, 'Only the user’s input is reported.'],
  ['o', `interface Med { void changed(String who); }
class Part {
    final String n; final Med m; int v;
    Part(String n, Med m) { this.n = n; this.m = m; }
    void user(int x) { v = x; m.changed(n); }
}
public class Main {
    static Part a, b, sum;
    public static void main(String[] args) {
        Med m = who -> { if (!who.equals("sum")) sum.v = a.v + b.v; };
        a = new Part("a", m); b = new Part("b", m); sum = new Part("sum", m);
        a.user(4); b.user(3); sum.user(100); a.user(1);
        System.out.println(sum.v);
    }
}`, ['7', '100', '101', '4'], 3, 'The last change of a makes the mediator compute 1 + 3 again.'],
  ['o', `Set<String> blocked = Set.of("spam");
BiFunction<String, String, String> send = (from, text) ->
    blocked.contains(from) ? "refused" : text.length() > 5 ? text.substring(0, 5) : text;
System.out.println(send.apply("ana", "hello world") + " " + send.apply("spam", "hi"));`, ['hello refused', 'hello world refused', 'hello hi', 'refused refused'], 0, 'Both central rules are applied: limit and block list.'],
  ['o', `Map<String, Boolean> votes = new TreeMap<>();
Consumer<String> done = who -> {
    votes.put(who, true);
    if (votes.size() == 3) System.out.print("all ");
};
for (String w : List.of("a", "b", "a", "c", "b")) done.accept(w);
System.out.println(votes.size());`, ['3', 'all 3', 'all all 3', 'all 5'], 2, 'After c three have reported; the repeated b triggers the rule a second time.'],
  ['t', 'Explain Mediator with an example and name the roles.', 'In a booking form the list of cities depends on the country, the return date on the type of trip and the button on all fields. If the fields call each other, each knows several others, and none can be reused. A mediator, here the form object, holds all fields. Each field is a colleague that reports only “I have changed” to the mediator, and the mediator decides that the cities have to be loaded and the button disabled.\nThe roles are the mediator interface, which colleagues see, the concrete mediator with the rules, and the colleagues. The possible n × (n − 1) links become n. The interaction, previously scattered, is now a class that can be read, tested and exchanged.'],
  ['t', 'What are the drawbacks of Mediator, and how do you deal with them?', 'The complexity does not disappear but moves into the mediator. If every rule ends up there, a god class arises which all developers edit and which knows every part. I therefore use one mediator per interaction, such as per dialog or process, keep rules that concern a single part in that part, and call domain classes for calculations. The mediator should contain only sentences of the form “when this happens, do that”.\nThe second drawback is indirection: from the colleague’s code one cannot see what happens next. Typed events with clear names help, and a log of events in the mediator. Third, updates can run in circles, so I separate user input, which reports, from setting by the mediator, which does not.'],
  ['t', 'Compare Mediator and Observer.', 'With Observer, a subject keeps a list of listeners and informs them about changes. It knows nothing of what they do, and there is no rule about cooperation; each listener decides for itself. With Mediator there is a central object that knows the participants and contains the logic of who has to do what.\nThey are often combined. The colleagues can be observed by the mediator, so the reporting is Observer and the reaction is Mediator. In architecture the pair appears as choreography and orchestration. I choose Observer when independent reactions are added and the source must not know them, and Mediator when the reactions depend on each other, have an order or need a common state.'],
  ['t', 'Compare Mediator and Facade.', 'Both place one object in front of several. Facade simplifies access from outside: a client calls one method and the facade calls the classes of the subsystem in the right order. The direction is one-way, and the subsystem’s classes do not know that the facade exists; they can also be used without it.\nMediator organises the cooperation among the parts themselves. The colleagues know the mediator and report to it, and it calls other colleagues in response, so communication goes both ways. A practical test is to remove the central object: without the facade the subsystem works as before but is less convenient; without the mediator the parts no longer work together at all.'],
  ['t', 'How do you avoid infinite update loops in a mediator?', 'The loop arises if the mediator sets a field, the field reports this as a change, and the mediator reacts again. The cleanest solution has two different methods in the colleague: one for input by the user, which stores and reports, and one for the mediator, which only stores and displays. Then an update by the mediator can never produce a new event.\nIf the widget is given and always reports, the setter or the mediator compares the old and new value and stops if they are equal. With rounding, such as currency conversion, equality may never be reached, so I would not rely on it alone. A flag “updating” in try/finally is the emergency solution; it also swallows real changes which come in during the update.'],
  ['t', 'Where do you find mediators in Spring and distributed systems?', 'The DispatcherServlet is a good example: it asks handler mappings for the handler, has it called by an adapter, passes exceptions to resolvers and results to converters or view resolvers. These parts do not know each other. The event multicaster stands between publishers and listeners, although it holds hardly any rules and so is closer to Observer.\nBetween services the saga orchestrator is a mediator with persistent state. It sends commands to stock, payment and shipping, evaluates the replies and starts compensations in case of errors. The services do not know each other. The alternative, choreography, does without a centre, with the drawback that the overall process is not visible in any one place.'],
  ['t', 'How do you make a chat-room mediator thread-safe?', 'The list of users is shared by several threads, so access must be protected. The obvious synchronized on every method has a trap: if send calls the receivers inside the lock, a slow receiver blocks everyone, and if a receiver holds its own lock and calls the room, a deadlock is possible. So I determine the receivers under the lock, copy them, and call them after releasing it. With ConcurrentHashMap or CopyOnWriteArrayList the copying is built in.\nIf the order of messages matters, I prefer an event loop: all requests go into a queue and one thread processes them. Rules then need no locks and every user sees the same order. Slow receivers get their own outgoing queue with a limit, so that they cannot hold up the loop.'],
  ['t', 'Design an air traffic control tower.', 'The interface Tower has requestLanding(plane) and runwayClear(plane). A plane knows only the tower. The tower stores which plane occupies the runway and a queue of waiting planes. On a request it either grants the runway or puts the plane in the queue and informs it about its position. When a plane reports that the runway is clear, the first in the queue is called to land.\nEmergencies go to the front, and with several of them I would use a priority queue by urgency and time of arrival. The tower checks that only the plane on the runway may report clear. Further runways become a set of free runways. None of these rule changes affects the class Plane, and that is the purpose of the pattern. Without the tower each plane would need to know the state of all others.'],
  ['t', 'How do you design the communication between colleagues and mediator in modern Java?', 'I avoid a general method notify(Object sender, String event), as typos and wrong payloads are only noticed at run time. Either the mediator interface has named methods such as countrySelected(String code), or there is a sealed interface for events with a record per event. The mediator then has a single method with a switch, without default, and the compiler reports events that are not dealt with.\nThe colleague does not need to know the mediator’s type; a Consumer of the event type passed into the constructor is sufficient. In production that is mediator::on, in a test it is list::add. So the colleague is testable on its own, and the direction of the dependency is clear: the mediator knows the colleagues, they only know their events.'],
  ['t', 'When would you use direct references instead of a mediator?', 'If only a few objects have a few, stable relations. A field that enables one button can call it directly or offer a listener; an extra class would only add a detour. A one-way relation without rules is also not a case for Mediator, since Observer or a callback is enough.\nI introduce a mediator when I notice certain signs: several classes refer to each other in circles, a change of a rule requires edits in many of them, or a class cannot be reused or tested because it drags in all the others. The step can be made gradually: first extract the rules of one interaction into a class, let the parts report to it, and then remove the direct references one by one.'],
  ['c', 'Chat room', 'Write `class ChatRoom` with `void join(String name, Consumer<String> inbox)` (name taken → `IllegalArgumentException`), `void leave(String name)`, `void block(String receiver, String sender)`, `boolean send(String from, String to, String text)` and `int broadcast(String from, String text)`. Delivered text is `from: text`. `send` returns `false` if the receiver is absent or has blocked the sender. `broadcast` goes to all except the sender and those who blocked them, and returns the number of receivers. A receiver may call `leave` while it receives a broadcast.',
    `import java.util.function.*;

class ChatRoom {
    void join(String name, Consumer<String> inbox) {}
    void leave(String name) {}
    void block(String receiver, String sender) {}
    boolean send(String from, String to, String text) { return false; }
    int broadcast(String from, String text) { return 0; }
}`,
    `ChatRoom r = new ChatRoom();
List<String> ana = new ArrayList<>(), bo = new ArrayList<>(), cy = new ArrayList<>();
r.join("ana", ana::add); r.join("bo", bo::add);
r.join("cy", m -> { cy.add(m); r.leave("cy"); });
check(r.send("ana", "bo", "hi"), "delivered");
checkEq(List.of("ana: hi"), bo, "text");
check(!r.send("ana", "zoe", "hi"), "absent");
checkEq(2, r.broadcast("ana", "all"), "two receivers");
checkEq(0, ana.size(), "not to the sender");
checkEq(List.of("ana: all"), cy, "cy got it");
checkEq(1, r.broadcast("ana", "again"), "cy has left during the broadcast");
r.block("bo", "ana");
check(!r.send("ana", "bo", "x"), "blocked");
checkEq(0, r.broadcast("ana", "x"), "blocked in broadcast");
check(r.send("bo", "ana", "yo"), "other direction still works");
boolean threw = false;
try { r.join("bo", s -> {}); } catch (IllegalArgumentException e) { threw = true; }
check(threw, "name taken");`,
    `import java.util.*;
import java.util.function.*;

class ChatRoom {
    private final Map<String, Consumer<String>> users = new LinkedHashMap<>();
    private final Map<String, Set<String>> blocked = new HashMap<>();

    void join(String name, Consumer<String> inbox) {
        if (users.putIfAbsent(name, inbox) != null) throw new IllegalArgumentException("name taken: " + name);
    }
    void leave(String name) { users.remove(name); }
    void block(String receiver, String sender) {
        blocked.computeIfAbsent(receiver, k -> new HashSet<>()).add(sender);
    }
    boolean send(String from, String to, String text) {
        Consumer<String> inbox = users.get(to);
        if (inbox == null || blocked.getOrDefault(to, Set.of()).contains(from)) return false;
        inbox.accept(from + ": " + text);
        return true;
    }
    int broadcast(String from, String text) {
        int n = 0;
        for (String to : List.copyOf(users.keySet()))
            if (!to.equals(from) && send(from, to, text)) n++;
        return n;
    }
}`],
  ['c', 'Currency converter without echo', 'Write `class Field` with `void userInput(int v)` (stores and reports), `void show(int v)` (stores only) and `int value()`; and `class Converter` with final fields `eur` and `usd` of type `Field`, constructor `Converter(int percent)` and `int updates()`. If the user enters euros, dollars become `eur * percent / 100`; if the user enters dollars, euros become `usd * 100 / percent`. `updates()` counts how often the converter has reacted. `Field` gets a `Consumer<Integer>` in its constructor.',
    `import java.util.function.*;

class Field {
    Field(Consumer<Integer> report) {}
    void userInput(int v) {}
    void show(int v) {}
    int value() { return 0; }
}
class Converter {
    final Field eur = new Field(v -> {}), usd = new Field(v -> {});
    Converter(int percent) {}
    int updates() { return 0; }
}`,
    `Converter c = new Converter(110);
c.eur.userInput(200);
checkEq(220, c.usd.value(), "eur to usd");
checkEq(200, c.eur.value(), "eur unchanged");
checkEq(1, c.updates(), "no echo");
c.usd.userInput(100);
checkEq(90, c.eur.value(), "usd to eur, rounded down");
checkEq(100, c.usd.value(), "the user’s value does not wander");
checkEq(2, c.updates(), "one reaction per input");
List<Integer> seen = new ArrayList<>();
Field f = new Field(seen::add);
f.show(5); f.userInput(6);
checkEq(List.of(6), seen, "only user input is reported");`,
    `import java.util.function.*;

class Field {
    private final Consumer<Integer> report;
    private int value;
    Field(Consumer<Integer> report) { this.report = report; }
    void userInput(int v) { value = v; report.accept(v); }
    void show(int v) { value = v; }
    int value() { return value; }
}

class Converter {
    final Field eur, usd;
    private int updates;

    Converter(int percent) {
        eur = new Field(v -> { updates++; showUsd(v * percent / 100); });
        usd = new Field(v -> { updates++; showEur(v * 100 / percent); });
    }
    private void showUsd(int v) { usd.show(v); }
    private void showEur(int v) { eur.show(v); }
    int updates() { return updates; }
}`],
  ['c', 'Order orchestrator', 'A mediator between three services. Given `interface Service { boolean call(String action, String orderId); }`, write `class Orchestrator` with constructor `Orchestrator(Service stock, Service payment, Service shipping)` and `String place(String orderId)`. Order: stock `reserve`, payment `charge`, shipping `ship`. If a call returns `false`, compensate the completed steps in reverse (`refund` on payment, `release` on stock) and return `FAILED:` + the failed action; otherwise `DONE`.',
    `interface Service { boolean call(String action, String orderId); }
class Orchestrator {
    Orchestrator(Service stock, Service payment, Service shipping) {}
    String place(String orderId) { return ""; }
}`,
    `List<String> log = new ArrayList<>();
Set<String> failing = new HashSet<>();
Service s = (a, id) -> { log.add(a + id); return !failing.contains(a); };
Orchestrator o = new Orchestrator(s, s, s);
checkEq("DONE", o.place("1"), "all good");
checkEq(List.of("reserve1", "charge1", "ship1"), log, "order of calls");
log.clear(); failing.add("ship");
checkEq("FAILED:ship", o.place("2"), "shipping fails");
checkEq(List.of("reserve2", "charge2", "ship2", "refund2", "release2"), log, "compensation in reverse");
log.clear(); failing.add("charge");
checkEq("FAILED:charge", o.place("3"), "payment fails");
checkEq(List.of("reserve3", "charge3", "release3"), log, "only the reservation is released");
log.clear(); failing.add("reserve");
checkEq("FAILED:reserve", o.place("4"), "stock fails");
checkEq(List.of("reserve4"), log, "nothing to compensate");`,
    `import java.util.*;

interface Service { boolean call(String action, String orderId); }

class Orchestrator {
    private record Step(Service service, String action, String compensation) {}
    private final List<Step> steps;

    Orchestrator(Service stock, Service payment, Service shipping) {
        steps = List.of(new Step(stock, "reserve", "release"),
                new Step(payment, "charge", "refund"),
                new Step(shipping, "ship", "cancel"));
    }

    String place(String orderId) {
        Deque<Step> done = new ArrayDeque<>();
        for (Step s : steps) {
            if (!s.service().call(s.action(), orderId)) {
                done.forEach(d -> d.service().call(d.compensation(), orderId));
                return "FAILED:" + s.action();
            }
            done.push(s);
        }
        return "DONE";
    }
}`],
],
'dp-memento': [
  ['m', 'What is the intent of Memento?', ['Capture an object’s state so that it can be restored later, without breaking encapsulation', 'Encapsulate a request as an object', 'Share small objects', 'Traverse a collection'], 0, 'The object writes and reads its own snapshot.'],
  ['m', 'Which role creates the memento?', ['Caretaker', 'Client', 'Originator', 'Iterator'], 2, 'Only the originator knows which fields belong to its state.'],
  ['m', 'What may the caretaker do with a memento?', ['Change its fields', 'Store it and give it back', 'Create new ones itself', 'Read the private state'], 1, 'For the caretaker it is an opaque token.'],
  ['m', 'What is meant by the “narrow interface” of a memento?', ['It has few fields', 'It is an interface with one implementation', 'It is for the originator', 'What others see of it: at most a label or a time'], 3, 'The wide interface is reserved for the originator.'],
  ['m', 'Why does a nested class with private fields work as a memento in Java?', ['The enclosing class may access private members of its nested class, others may not', 'Nested classes are always immutable', 'Private fields are copied automatically', 'Nested classes are serialised'], 0, 'This plays the role of friend in C++.'],
  ['m', 'Why should the nested snapshot class be `static`?', ['So that there is only one', 'So that the fields are shared', 'So that it holds no hidden reference to the originator', 'So that it can be serialised only once'], 2, 'An inner class would keep the whole editor alive.'],
  ['m', '`new Snapshot(items)` stores the live `ArrayList`. What happens?', ['A compile error', 'Later changes appear in the snapshot, undo has no effect', 'The list is copied', 'An exception on restore'], 1, 'Both refer to the same list.'],
  ['m', 'Why copy again when **restoring** a list from the snapshot?', ['For speed', 'Because List.copyOf returns null', 'It is unnecessary in all cases', 'Otherwise the originator would edit the snapshot’s list or get an immutable one'], 3, 'The snapshot must remain usable for a second restore.'],
  ['m', 'When is `List.copyOf(items)` a sufficient snapshot of a list?', ['When the elements are immutable', 'Always', 'Never', 'When the list is short'], 0, 'With mutable elements a deep copy is needed.'],
  ['m', 'Snapshots are taken before each change. What must `undo()` do first to allow a redo?', ['Clear the undo stack', 'Nothing', 'Save the present state on the redo stack', 'Execute the command again'], 2, 'The newest state has not been saved anywhere else.'],
  ['m', 'States are kept in a list with an index. What happens with a new change after two undos?', ['It is inserted at the start', 'All states after the index are deleted, then the new one is appended', 'It is refused', 'The list is sorted'], 1, 'The old future no longer applies.'],
  ['m', 'How do immutable parts reduce the memory for snapshots?', ['They are compressed', 'They are stored on disk', 'The garbage collector ignores them', 'Unchanged parts are shared by all versions'], 3, 'Only references and changed parts are new.'],
  ['m', 'Which JDBC type is a memento?', ['`Savepoint`', '`ResultSet`', '`DataSource`', '`PreparedStatement`'], 0, 'An opaque token to which the connection can roll back.'],
  ['m', 'An operation has sent a mail and then fails. What does restoring a memento achieve?', ['The mail is recalled', 'Nothing at all', 'Only the state in memory is restored', 'The database is rolled back'], 2, 'External effects need compensation.'],
  ['m', 'What does Spring Batch store in the `ExecutionContext`?', ['The source code', 'The progress, so that a job can be restarted', 'All rows read', 'Log messages'], 1, 'It is a checkpoint after each chunk.'],
  ['m', 'What should a snapshot written to disk contain in addition to the state?', ['The caretaker', 'A thread id', 'The class file', 'A format version'], 3, 'The class changes over time, old files remain.'],
  ['m', 'What role do snapshots play in event sourcing?', ['They shorten the replay and can be rebuilt from the events', 'They replace the events', 'They are the only truth', 'They are not allowed'], 0, 'State = latest snapshot + later events.'],
  ['m', 'When is Command better than Memento for undo?', ['When actions have no inverse', 'When the state is tiny', 'When the state is large and the actions have simple inverses', 'Never'], 2, 'Then only the small change is stored.'],
  ['m', 'How does Memento differ from Prototype?', ['Prototype stores no fields', 'A clone is a full working object, a memento is only kept and handed back', 'Memento needs Cloneable', 'There is no difference'], 1, 'Both copy state, the purpose differs.'],
  ['m', 'The whole state is one immutable record in a field. What is `save()`?', ['A deep copy', 'A serialisation', 'A loop over all fields', 'Returning the reference'], 3, 'A later change replaces the reference and leaves the old record as it is.'],
  ['o', `List<String> live = new ArrayList<>(List.of("a"));
List<String> shared = live;
List<String> copy = List.copyOf(live);
live.add("b");
System.out.println(shared.size() + " " + copy.size());`, ['1 1', '2 1', '2 2', '1 2'], 1, 'shared is the same list, the copy stays as it was.'],
  ['o', `int[] state = {1, 2, 3};
int[] snapshot = state.clone();
state[0] = 9;
int[] restored = snapshot;
restored[1] = 7;
System.out.println(Arrays.toString(snapshot));`, ['[1, 2, 3]', '[9, 2, 3]', '[9, 7, 3]', '[1, 7, 3]'], 3, 'Without a copy on restore, working on the state destroys the snapshot.'],
  ['o', `int[][] grid = {{1, 2}, {3, 4}};
int[][] snap = grid.clone();
grid[0][0] = 9;
grid[1] = new int[]{5, 6};
System.out.println(Arrays.deepToString(snap));`, ['[[9, 2], [3, 4]]', '[[1, 2], [3, 4]]', '[[9, 2], [5, 6]]', '[[1, 2], [5, 6]]'], 0, 'clone copies the outer array only: the rows are shared, the replaced row is not.'],
  ['o', `Deque<String> undo = new ArrayDeque<>();
String text = "";
for (String s : List.of("a", "b", "c")) {
    undo.push(text);
    text += s;
}
undo.pop();
text = undo.pop();
System.out.println("[" + text + "] " + undo.size());`, ['[ab] 1', '[] 0', '[a] 1', '[a] 2'], 2, 'The stack held "", "a", "ab". The second pop returns "a", and "" remains.'],
  ['o', `List<String> states = new ArrayList<>(List.of("s0", "s1", "s2", "s3"));
int pos = 3;
pos--; pos--;
states.subList(pos + 1, states.size()).clear();
states.add("n");
pos = states.size() - 1;
System.out.println(states + " " + pos);`, ['[s0, s1, s2, s3, n] 4', '[s0, s1, n] 2', '[s0, n] 1', '[s0, s1, s2, n] 3'], 1, 'After two undos s2 and s3 are dropped by the new change.'],
  ['o', `class Counter {
    private int n;
    static final class Snap { private final int n; private Snap(int n) { this.n = n; } }
    void inc() { n++; }
    Snap save() { return new Snap(n); }
    void restore(Snap s) { n = s.n; }
    int value() { return n; }
}
public class Main {
    public static void main(String[] args) {
        Counter c = new Counter();
        c.inc();
        Counter.Snap s = c.save();
        c.inc(); c.inc();
        c.restore(s);
        c.inc();
        c.restore(s);
        System.out.println(c.value());
    }
}`, ['3', '2', '0', '1'], 3, 'The snapshot is immutable and can be used for restoring any number of times.'],
  ['o', `import java.util.*;
record State(String text, List<String> tags) {}
public class Main {
    public static void main(String[] args) {
        List<String> tags = new ArrayList<>(List.of("x"));
        State s = new State("hi", tags);
        tags.add("y");
        System.out.println(s);
    }
}`, ['State[text=hi, tags=[x, y]]', 'State[text=hi, tags=[x]]', 'State[text=hi, tags=[]]', 'UnsupportedOperationException'], 0, 'A record is only shallowly immutable. A compact constructor with List.copyOf helps.'],
  ['o', `import java.util.*;
record State(List<String> tags) {
    State { tags = List.copyOf(tags); }
}
public class Main {
    public static void main(String[] args) {
        List<String> tags = new ArrayList<>(List.of("x"));
        State s = new State(tags);
        tags.add("y");
        try { s.tags().add("z"); } catch (UnsupportedOperationException e) { System.out.print("refused "); }
        System.out.println(s.tags());
    }
}`, ['[x, z]', 'refused [x, y]', 'refused [x]', '[x]'], 2, 'The compact constructor copies, and the copy is immutable.'],
  ['o', `int balance = 100;
int before = balance;
try {
    balance -= 30;
    balance -= 20;
    if (balance < 60) throw new IllegalStateException();
    before = balance;
} catch (IllegalStateException e) {
    balance = before;
}
System.out.println(balance);`, ['50', '100', '70', '60'], 1, 'The snapshot restores the state before both steps.'],
  ['o', `Deque<Integer> history = new ArrayDeque<>();
for (int i = 1; i <= 6; i++) {
    history.push(i);
    if (history.size() > 3) history.removeLast();
}
System.out.println(history);`, ['[1, 2, 3]', '[4, 5, 6]', '[6, 5, 4, 3]', '[6, 5, 4]'], 3, 'push adds at the front, removeLast drops the oldest.'],
  ['o', `int snapshot = 120, version = 3;
int[] events = {100, -30, 50, 10, -5, 20};
int state = snapshot;
for (int i = version; i < events.length; i++) state += events[i];
System.out.println(state);`, ['145', '265', '120', '140'], 0, 'The snapshot covers the first three events (100 - 30 + 50), then 10, -5 and 20 follow.'],
  ['o', `StringBuilder sb = new StringBuilder("v1");
String s1 = sb.toString();
StringBuilder s2 = sb;
sb.append("+");
System.out.println(s1 + " " + s2);`, ['v1 v1', 'v1+ v1+', 'v1 v1+', 'v1+ v1'], 2, 'toString creates an immutable copy, s2 is the same builder.'],
  ['t', 'Explain Memento and its three roles.', 'Memento stores the state of an object so that it can be brought back later, without exposing its fields. The originator is the object itself, for example an editor. It has save, which returns a snapshot, and restore, which takes one back. The memento is this snapshot, immutable and opaque to everybody else. The caretaker, for example the history, decides when to save, keeps the snapshots in order and hands them back for undo.\nThe point is where the knowledge lies. If the history read all fields by getters and wrote them by setters, the class would have to be opened completely, and each new field would have to be added in two places. With Memento only the originator knows what belongs to its state.'],
  ['t', 'How do you implement an opaque memento in Java?', 'I use a static nested class in the originator with private final fields and a private constructor. The outer class may access the private members of its nested class, so save can create it and restore can read it. Other classes can hold a variable of this type but can neither read nor construct one. It is static, because an inner class would keep a hidden reference to the editor.\nThe modern alternative is a public, narrow interface, for example Snapshot with a method takenAt, and a private record implementing it. restore checks with pattern matching whether the object is its own type and rejects everything else. If secrecy is unimportant I simply take a public immutable record, as tests and JSON are easier then.'],
  ['t', 'Which bugs do you expect with mutable state in snapshots?', 'The main one is aliasing. If the snapshot stores the reference to the live list, every later change is visible in the snapshot too, and undo appears to do nothing. So I copy when saving, with List.copyOf. The second place is restoring: if the originator takes over the list from the snapshot, it edits the snapshot from then on, or fails with UnsupportedOperationException because the copy is immutable. So I copy there as well.\nA copy of the list is still shallow. If the elements can be changed, they are shared by both; then a deep copy is needed, or better, immutable elements. My test is save, change, restore, change, restore again, and compare both results. Records do not solve this alone, since their components may be mutable.'],
  ['t', 'How do you keep the memory consumption of an undo history under control?', 'First I limit the number of steps, for example 100, and drop the oldest. Second I group changes: one snapshot per word or per pause in typing instead of per character, and that also matches what users expect of undo. Third I reduce the size of a single snapshot, either by saving only the changed part or by storing the inverse operation, so Command.\nThe best solution is structural sharing. If the state consists of immutable parts, a new version contains the changed part and references to all the others. A thousand versions of a document with 2 000 paragraphs then need a thousand lists of references but each paragraph only once. With large binary data such as images I store tiles, or move older versions compressed to disk.'],
  ['t', 'Compare Memento and Command for undo.', 'Memento stores the old state. Undo is a simple restore and is correct for any operation, including those without an inverse such as sorting or applying a filter. The price is memory, as each step holds the state or at least the changed part. Command stores the action with its inverse. Entries are small, have a readable name for the menu, and can be logged, repeated and combined into macros. But every action needs a correct inverse, and an error there corrupts all previous steps.\nI choose Memento for a small or immutable state and Command for large documents with simple edits. In practice they are combined: the history consists of commands, and a command which has no inverse keeps a memento of the region it changes.'],
  ['t', 'How do you use the idea of Memento for error handling?', 'If an operation consists of several steps and one fails, the object should be as before; Effective Java calls this failure atomicity. I take a snapshot, run the steps in try, and in catch I restore the snapshot and rethrow the exception. With an immutable state object the snapshot is just the old reference.\nOften there are simpler ways: check all conditions before the first change, or compute the new state on the side and assign it at the end, which is the same idea without restoring. The limit is the outside world. Sent mails, calls to other services and database rows are not undone. For the database I use transactions, if required with savepoints, and for remote calls compensating actions as in a saga.'],
  ['t', 'Where do you find Memento in the JDK and in Spring?', 'JDBC has Savepoint: the connection issues it, I keep it and hand it back with rollback(savepoint), and I never learn what it contains. Spring uses it for nested transactions. Java serialisation stores the private state of an object without getters, so the byte stream is a memento, though I would no longer use it for persistence. Swing has StateEdit, which holds the state before and after an edit.\nSpring Batch stores an ExecutionContext after each chunk with, for example, the current line, so that a failed job can be continued. In web APIs an opaque page token is a memento as well: the server encodes its position, the client only sends it back. And saved games, git stash and snapshots of virtual machines follow the same principle.'],
  ['t', 'What do you consider when snapshots are stored permanently?', 'Then the snapshot is a file format. Classes change, files remain, so I write a version number and provide a migration from each old version, tested with real old files. I prefer JSON or a similar open format to Java serialisation, because that ties the data to class names and is dangerous with foreign input.\nWhen reading, I validate as with every external input, since a file may be damaged or manipulated: are the ranges right, do the sums fit? I write to a temporary file first and then rename it, so that a crash cannot destroy the last good snapshot. Finally I decide what must not be in there, such as passwords and tokens, and what need not be, such as caches, which can be computed again.'],
  ['t', 'How are Memento and event sourcing connected?', 'Event sourcing stores all changes as events, and the state is the result of replaying them. That gives a complete history and any past state, but loading an entity with a hundred thousand events is slow. Therefore a snapshot with the version number is stored from time to time. Loading reads the latest snapshot and applies only the events after it.\nThis snapshot is a memento: an externally stored state from which the entity can be restored. In contrast to undo by snapshots it is not the truth, only an accelerator. It may be deleted at any time, for instance when the structure of the state changes, and is built again from the events. Databases use the same combination of checkpoint and write-ahead log.'],
  ['t', 'How do you take a consistent snapshot of an object used by several threads?', 'A snapshot that reads one field after another can mix old and new values if another thread writes in between, for instance the new balance with the old list of bookings. So saving and changing must use the same lock, and the lock is held for the entire copy, which can block writers with a large state.\nBetter is one immutable state object in a volatile field or an AtomicReference. A change computes a new object and replaces the reference by compareAndSet or updateAndGet, and a snapshot is a single read, always consistent and without a lock. Restoring sets the old reference again. One must decide whether changes made in the meantime may be lost; with a version number and compareAndSet a restore can be refused in that case.'],
  ['c', 'Editor with opaque snapshots', 'Write `class Editor` with `void type(String s)` (inserts at the cursor and moves it), `void move(int pos)` (limited to 0…length), `String text()`, `int cursor()`, a nested **static** class `Snapshot`, `Snapshot save()` and `void restore(Snapshot s)`. All fields and constructors of `Snapshot` must be private, and the fields final.',
    `class Editor {
    static class Snapshot {}
    void type(String s) {}
    void move(int pos) {}
    String text() { return ""; }
    int cursor() { return 0; }
    Snapshot save() { return new Snapshot(); }
    void restore(Snapshot s) {}
}`,
    `Editor e = new Editor();
e.type("Hello"); e.move(0); e.type(">> ");
checkEq(">> Hello", e.text(), "insert at the cursor");
checkEq(3, e.cursor(), "cursor after insert");
Editor.Snapshot s = e.save();
e.move(99); e.type("!");
checkEq(">> Hello!", e.text(), "cursor limited to the end");
e.move(-5);
checkEq(0, e.cursor(), "cursor limited to 0");
e.restore(s);
checkEq(">> Hello", e.text(), "text restored");
checkEq(3, e.cursor(), "cursor restored");
e.type("x"); e.restore(s);
checkEq(">> Hello", e.text(), "snapshot usable twice");
var fields = Editor.Snapshot.class.getDeclaredFields();
check(fields.length > 0, "snapshot has state");
for (var f : fields) {
    check(java.lang.reflect.Modifier.isPrivate(f.getModifiers()), f.getName() + " is private");
    check(java.lang.reflect.Modifier.isFinal(f.getModifiers()), f.getName() + " is final");
}
for (var c : Editor.Snapshot.class.getDeclaredConstructors())
    check(java.lang.reflect.Modifier.isPrivate(c.getModifiers()), "constructor is private");`,
    `class Editor {
    private final StringBuilder text = new StringBuilder();
    private int cursor;

    static final class Snapshot {
        private final String text;
        private final int cursor;
        private Snapshot(String text, int cursor) { this.text = text; this.cursor = cursor; }
    }

    void type(String s) { text.insert(cursor, s); cursor += s.length(); }
    void move(int pos) { cursor = Math.max(0, Math.min(pos, text.length())); }
    String text() { return text.toString(); }
    int cursor() { return cursor; }
    Snapshot save() { return new Snapshot(text.toString(), cursor); }
    void restore(Snapshot s) {
        text.setLength(0);
        text.append(s.text);
        cursor = s.cursor;
    }
}`],
  ['c', 'Generic snapshot history', 'Write `class Timeline<S>` for immutable states with constructor `Timeline(S initial, int max)` (`max` ≥ 1 states are kept), `S current()`, `void push(S next)` (deletes the redo part, drops the oldest state beyond `max`), `boolean undo()` and `boolean redo()` (return `false` if impossible). Pushing a state **equal** to the current one changes nothing, not even redo.',
    `class Timeline<S> {
    Timeline(S initial, int max) {}
    S current() { return null; }
    void push(S next) {}
    boolean undo() { return false; }
    boolean redo() { return false; }
}`,
    `Timeline<String> t = new Timeline<>("", 3);
check(!t.undo() && !t.redo(), "nothing to do at the start");
t.push("a"); t.push("ab");
checkEq("ab", t.current(), "current");
check(t.undo(), "undo");
checkEq("a", t.current(), "after undo");
t.push("a");
check(t.redo(), "equal state keeps redo");
checkEq("ab", t.current(), "after redo");
t.undo(); t.push("ax");
check(!t.redo(), "redo part deleted");
t.push("axy"); t.push("axyz");
int n = 0;
while (t.undo()) n++;
checkEq(2, n, "three states kept");
checkEq("ax", t.current(), "oldest kept state");
check(t.redo() && t.redo() && !t.redo(), "all redone");
checkEq("axyz", t.current(), "newest");`,
    `import java.util.*;

class Timeline<S> {
    private final List<S> states = new ArrayList<>();
    private final int max;
    private int pos;
    Timeline(S initial, int max) { states.add(initial); this.max = max; }

    S current() { return states.get(pos); }

    void push(S next) {
        if (Objects.equals(next, current())) return;
        states.subList(pos + 1, states.size()).clear();
        states.add(next);
        if (states.size() > max) states.remove(0);
        pos = states.size() - 1;
    }
    boolean undo() {
        if (pos == 0) return false;
        pos--;
        return true;
    }
    boolean redo() {
        if (pos == states.size() - 1) return false;
        pos++;
        return true;
    }
}`],
  ['c', 'All or nothing', 'Write `class Inventory` with `void add(String item, int n)`, `void remove(String item, int n)` (not enough → `IllegalStateException`; at 0 the item disappears), `Map<String, Integer> view()` (sorted, immutable copy) and `void atomically(Consumer<Inventory> steps)`: if `steps` throws a `RuntimeException`, the state from before is restored and the exception rethrown. Calls may be **nested**: an inner failure that is caught outside only undoes the inner steps.',
    `import java.util.*;
import java.util.function.*;

class Inventory {
    void add(String item, int n) {}
    void remove(String item, int n) {}
    Map<String, Integer> view() { return Map.of(); }
    void atomically(Consumer<Inventory> steps) { steps.accept(this); }
}`,
    `Inventory inv = new Inventory();
inv.add("pen", 5); inv.add("ink", 1);
inv.atomically(i -> { i.remove("pen", 2); i.remove("ink", 1); });
checkEq("{pen=3}", inv.view().toString(), "success is kept, 0 disappears");
boolean threw = false;
try { inv.atomically(i -> { i.add("cap", 1); i.remove("pen", 3); i.remove("ink", 1); }); }
catch (IllegalStateException e) { threw = true; }
check(threw, "exception rethrown");
checkEq("{pen=3}", inv.view().toString(), "rolled back");
inv.atomically(i -> {
    i.add("cap", 2);
    try { i.atomically(j -> { j.remove("cap", 1); j.remove("pen", 9); }); }
    catch (IllegalStateException e) { i.add("note", 1); }
});
checkEq("{cap=2, note=1, pen=3}", inv.view().toString(), "nested rollback");
Map<String, Integer> v = inv.view();
inv.add("pen", 1);
checkEq(3, v.get("pen"), "view is a copy");`,
    `import java.util.*;
import java.util.function.*;

class Inventory {
    private Map<String, Integer> stock = new TreeMap<>();

    void add(String item, int n) { stock.merge(item, n, Integer::sum); }

    void remove(String item, int n) {
        int have = stock.getOrDefault(item, 0);
        if (have < n) throw new IllegalStateException("only " + have + " of " + item);
        if (have == n) stock.remove(item); else stock.put(item, have - n);
    }

    Map<String, Integer> view() { return Collections.unmodifiableMap(new TreeMap<>(stock)); }

    void atomically(Consumer<Inventory> steps) {
        Map<String, Integer> before = new TreeMap<>(stock);
        try {
            steps.accept(this);
        } catch (RuntimeException e) {
            stock = before;
            throw e;
        }
    }
}`],
],
};
