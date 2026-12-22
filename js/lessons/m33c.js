import { lesson } from '../mk.js';
export default {
'dp-chain': lesson({
  min: 20,
  learn: ['State the intent of Chain of Responsibility and name its roles', 'Write the classic linked form and the modern list and function forms', 'Tell a “first match wins” chain from a pipeline where everyone takes part', 'Choose the order of handlers and guard the end of the chain', 'Recognise the pattern in servlet filters, Spring Security, logging and class loaders', 'Tell it apart from Decorator, Command and Composite'],
  met: ['Handlers known to sender', 'Handlers asked', 'Classes edited'],
  boxes: [['sender', 'Sender', 'user', 'knows the first link'], ['h1', 'Handler 1', 'filter', 'handle or pass on'], ['h2', 'Handler 2', 'filter', 'handle or pass on'], ['end', 'End of chain', 'shield', 'the default']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'REQUEST', c: ['Expense[1200] → team lead? no', '→ manager? yes, approved'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Who handles this request, if the sender should not know?',
      p: ['An expense of 80 euros may be approved by a team lead, 1 200 euros needs the manager, 20 000 euros the director. The first version is one method: `if (amount <= 100) … else if (amount <= 5000) … else …`. Then come travel rules, holiday substitutes and a second country. The method knows every role in the company, and each new rule opens it again.',
        '**Chain of Responsibility** cuts the `if` ladder into objects. Every handler knows one rule and the next handler. The request enters at the first and travels until somebody takes it. The sender holds one reference and does not learn who answered. You have used this pattern each time an HTTP request passed through servlet filters.'],
      c: ['key', 'Give several objects the chance to handle a request, and pass it along until one does.'], bad: ['sender'], dim: ['h1', 'h2', 'end'], note: 'if (amount <= 100) lead(); else if (amount <= 5000) manager(); else if …', m: ['all', '—', '1, every time'], hub: [['py', 'dp-chain-of-responsibility'], ['sys', 'behavioral-patterns']] },
    { tag: 'THEORY', n: 'Roles', h: 'Theory: handler, concrete handlers, client',
      p: ['The book’s definition: *avoid coupling the sender of a request to its receiver by giving more than one object a chance to handle the request*. The **Handler** declares `handle(request)` and holds the link to its **successor**. **Concrete handlers** decide between two things: do the work, or forward. The **client** builds the chain and starts the request at its head.',
        'The gain is freedom at three points. The *set* of handlers can change without touching the sender. Their *order* is data and no longer the text of an `if`. And each handler can be tested alone with a fake successor. The price: nobody guarantees that the request is handled at all, so the end of the chain needs a decision of its own.'],
      c: ['key', 'A handler knows its own rule and its successor, never the whole chain.'], on: ['sender', 'h1', 'h2'], f: [['sender', 'h1', 'good', 'handle()'], ['h1', 'h2', 'good', 'next']], note: 'abstract class Handler { private Handler next; abstract void handle(Request r); }', m: ['1', '1…n', '0'] },
    { tag: 'SOLUTION', n: 'Linked form', h: 'The classic form: an abstract class with a next field',
      p: ['`abstract class Approver { private Approver next; Approver then(Approver n) { next = n; return n; } final String approve(int amount) { if (canApprove(amount)) return name(); return next == null ? "rejected" : next.approve(amount); } }`. The base class owns the forwarding; a subclass supplies only `canApprove`. That is Template Method in the service of the chain.',
        'Make the walking method `final`. In the book’s version each subclass calls `super.handle(request)` itself in order to pass the request on, and a forgotten call silently cuts the chain. Note also what `then` returns: the **argument**, so that `lead.then(manager).then(director)` links one after another. Keep the reference to `lead`, because the expression ends at the director.'],
      c: ['warn', '`lead.then(manager).then(director)` evaluates to the last handler. Start requests at `lead`.'], on: ['h1', 'h2'], f: [['h1', 'h2', 'good', 'next']], o: { mem: { c: ['lead { limit 100, next → manager }', 'manager { limit 5000, next → director }', 'director { limit 50000, next → null }'], hl: [0] } }, note: 'Approver lead = new Approver("lead", 100);  lead.then(manager).then(director);', m: ['1', '1…3', '0'] },
    { tag: 'SOLUTION', n: 'List form', h: 'The form you should write today: a list and a loop',
      p: ['Links inside the handlers have a disadvantage: the handler objects are mutable and belong to exactly one chain. If the handlers are kept apart from the order, everything becomes simpler: `interface Rule { Optional<String> tryHandle(Request r); }` and `for (Rule rule : rules) { var result = rule.tryHandle(r); if (result.isPresent()) return result.get(); }`.',
        'Now a rule is stateless, can be shared by several chains and is often a lambda. The chain is an immutable `List<Rule>`, which can be printed, sorted and injected by Spring. There is no recursion, so a chain of 10 000 rules cannot overflow the stack. As a stream it reads `rules.stream().map(r -> r.tryHandle(req)).flatMap(Optional::stream).findFirst()`; it is lazy and stops at the first hit.'],
      c: ['tip', '`Optional` as return type says “not mine” more clearly than `null` or a boolean flag.'], on: ['h1', 'h2', 'end'], v: 'Java 9', note: 'rules.stream().map(r -> r.tryHandle(req)).flatMap(Optional::stream).findFirst()', m: ['1 list', '1…n', '0'] },
    { tag: 'CONCEPT', n: 'Two flavours', h: 'First match wins, or everybody takes part',
      p: ['Two behaviours share the name. In the **pure** chain exactly one handler acts and the walk ends: approval, routing, finding a converter. In the **pipeline** each handler does its part and passes the request on: logging, authentication, compression. A handler of a pipeline ends the walk only in the exceptional case, such as a missing token.',
        'Say which one you are building, for the errors differ. In a pure chain the danger is a request that no one takes. In a pipeline it is a handler that forgets to call the next one, so the page stays blank with status 200 and nothing in the log. A mixed form, in which a handler sometimes acts *and* forwards, is legal but needs a comment.'],
      table: [['', 'Pure chain', 'Pipeline'], ['Who acts', 'one handler', 'all, until one stops'], ['Ends by', 'handling', 'not calling next'], ['Typical bug', 'nobody handles it', 'next() forgotten'], ['Example', 'converter lookup', 'servlet filters']],
      c: ['key', 'Pure chain: stop when handled. Pipeline: go on unless somebody objects.'], on: ['h1', 'h2'], note: 'pure: return result   ·   pipeline: chain.doFilter(req, res)', m: ['1', '1 or all', '0'] },
    { tag: 'SOLUTION', n: 'Around', h: 'Passing “the rest of the chain” as an argument',
      p: ['Servlet filters do not hold a successor. They get it: `doFilter(request, response, chain)`. Code before `chain.doFilter(…)` runs on the way in, code after it on the way out, and leaving the call out ends the walk. With one signature a filter can measure time, open and close a resource, catch exceptions from further inside or replace the response.',
        'In plain Java it takes two interfaces: `interface Next { String go(String req); }` and `interface Filter { String apply(String req, Next next); }`. The chain is folded from the **back**: start with the target and wrap it with the last filter, then with the one before it. The first filter in the list becomes the outermost. The second code tab does precisely this.'],
      c: ['key', 'Before next = way in; after next = way out; no next = short circuit.'], on: ['sender', 'h1', 'h2', 'end'], f: [['h1', 'h2', 'good', 'next.go()'], ['h2', 'end', 'good', 'next.go()']], o: { mem: { c: ['log: before', 'auth: before', 'target', 'auth: after', 'log: after'], hl: [2] } }, note: 'Filter timing = (req, next) -> { long t = nanoTime(); try { return next.go(req); } finally { … } };', m: ['1', 'all', '0'], hub: [['fast', 'middleware']] },
    { tag: 'PROBLEM', n: 'End of chain', h: 'What happens when nobody feels responsible?',
      p: ['The book mentions it as a drawback: receipt is not guaranteed. In the simplest code the request falls off the end, the method returns `null` or does nothing, and an expense of 90 000 euros disappears without a trace. Someone asks after three weeks. A silent end is the most expensive bug this pattern has to offer.',
        'Decide it openly. Three honest ends exist: a **default handler** that takes everything (“send to the finance team”), an **exception** that names the request (`throw new UnhandledRequestException(req)`), or a **typed result** such as `Optional.empty()` which the caller must deal with. Write one unit test with a request that no rule matches; it is the test that reviewers miss most.'],
      c: ['warn', 'A chain without a defined end loses requests silently.'], bad: ['end'], on: ['h1', 'h2'], f: [['h2', 'end', 'bad', 'null?']], note: '.findFirst().orElseThrow(() -> new IllegalStateException("no rule for " + req))', m: ['1', 'all', '0'] },
    { tag: 'CONCEPT', n: 'Order', h: 'The order is part of the program',
      p: ['Special rules must come before general ones: a handler for `Exception` placed before the one for `IOException` makes the second unreachable, just as with `catch` blocks, except that the compiler does not warn you here. In a pipeline the order decides what is protected: authentication before the cache, or the cache will serve private pages to strangers.',
        'So state the order in **one place**. A `List.of(new Auth(), new Cache(), new Compress())` can be read at a glance. In Spring, a `List<Rule>` is injected in the order of `@Order` or `Ordered`: **lower value first**, and beans without a value come last. Leave gaps (100, 200, 300), and print the final list at start-up, so that nobody needs to guess.'],
      c: ['tip', 'Spring sorts an injected `List<Rule>` by `@Order`: the lowest number comes first.'], on: ['h1', 'h2'], note: '@Order(100) class Auth …   @Order(200) class Cache …   →  List<Filter> [Auth, Cache]', m: ['1', '1…n', '0'] },
    { tag: 'CASE', n: 'JDK', h: 'Chains in the JDK: loggers, class loaders, catch blocks',
      p: ['`java.util.logging.Logger` is a pipeline along names: a record logged at `shop.cart` goes to that logger’s handlers, then to those of its parent `shop`, and up to the root, until a logger has `setUseParentHandlers(false)`. This explains why a message suddenly appears twice: a handler was added to the child *and* the root logger still prints.',
        'Class loaders ask in the other direction: `loadClass` first lets the **parent** try, and only if it fails looks in its own place. Exceptions form a chain through the call stack: each frame may catch or let it pass, and the thread’s `UncaughtExceptionHandler` is the default at the end. Older AWT used to pass events up the containers in the same way.'],
      c: ['key', 'Duplicate log lines are a chain effect: child and parent handlers both print.'], on: ['h1', 'h2', 'end'], o: { mem: { c: ['shop.cart → its handlers', 'shop → its handlers', 'root → ConsoleHandler'], hl: [0] } }, note: 'Logger.getLogger("shop.cart").setUseParentHandlers(false);   // cut the chain here', m: ['1', 'up to the root', '0'] },
    { tag: 'CASE', n: 'Spring', h: 'Spring Security is a chain of chains',
      p: ['The container calls one filter, `DelegatingFilterProxy`, which delegates to the bean `FilterChainProxy`. That one holds several `SecurityFilterChain`s and picks the **first whose matcher fits**: a pure chain. The selected chain contains a dozen filters that run one after another: a pipeline. Both flavours are in one product, and a too general matcher at the top hides all chains below it.',
        'Next stop: `ProviderManager` asks its list of `AuthenticationProvider`s, each says by `supports(…)` if it feels responsible, and then may delegate to a parent manager. Spring MVC goes through `HandlerExceptionResolver`s and `HttpMessageConverter`s until one fits. AOP’s `MethodInvocation.proceed()` is the “rest of the chain” object again.'],
      c: ['key', '`FilterChainProxy` uses the first matching chain only; inside it, every filter runs.'], on: ['sender', 'h1', 'h2'], note: 'http.securityMatcher("/api/**")   // @Order(1): before the general chain', m: ['1', '1 chain, 12+ filters', '0'] },
    { tag: 'TRADE-OFF', n: 'Vs others', h: 'Chain, Decorator, Command, Composite',
      p: ['A pipeline and a **Decorator** look almost the same in code: objects of one type, each with a reference to the next. The difference is the permission to stop. A decorator adds something and always calls the wrapped object, since it is still that object to its client. A chain link may decide that the walk ends here.',
        '**Command** turns the request itself into an object; the chain is about who receives it, so the two go well together. In a **Composite** tree the parent pointers often form a natural chain: a click on a button goes up to the panel and the window. And if exactly one key decides, such as a message type, use neither: a `Map<Type, Handler>` finds the handler in one step.'],
      table: [['Pattern', 'Question it answers'], ['Chain', 'who takes this request?'], ['Decorator', 'what is added around this call?'], ['Command', 'how do I store and pass a request?'], ['`Map` lookup', 'which handler has this key?']],
      c: ['tip', 'If a key decides, use a `Map`. A chain is for conditions that must be tried in turn.'], on: ['h1', 'h2'], note: 'Map<Type, Handler> byType   vs   List<Handler> tried in order', m: ['1', '1 vs n', '0'] },
    { tag: 'TRADE-OFF', n: 'Costs', h: 'What a chain costs, and when it hurts',
      p: ['Speed is seldom the problem: twenty virtual calls cost well under a microsecond. **Debugging** is. “Why did my request end here?” cannot be read from the sender, and the stack trace of a filter chain repeats `doFilter` thirty times. Log the name of the handler that took or stopped the request, at least at debug level.',
        'Other smells: handlers that talk to each other through a map of untyped attributes, handlers that only work right after a certain other one, and handlers with state in fields. A servlet filter is a **single instance used by all request threads**, so a field like `private long start` mixes up the times of different users. Keep per-request data in local variables.'],
      c: ['warn', 'Handlers are shared between threads. Per-request state belongs in local variables.'], bad: ['h1'], on: ['h2'], note: 'log.debug("{} handled by {}", request.id(), handler.name());', m: ['1', '1…n', '0'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Presenting the pattern, and the coding follow-ups',
      p: ['Good order for an answer: the problem (an `if` ladder that knows every receiver), the roles, one sentence about both flavours, then servlet filters or Spring Security as the example. After that mention the weak spot yourself: no guarantee that a request is handled, and your chosen end of the chain.',
        'Frequent tasks: an ATM that pays out with 50, 20 and 10 notes (each handler takes what it can and passes the **remainder**), log levels, a discount engine, and “write a mini servlet filter chain”. For the last one know the index version: a chain object with `int pos` calls `filters.get(pos++)` and in the end the servlet. That object is created **per request**, since it has a position.'],
      c: ['tip', 'Offer the list form first and mention the linked form as the version from the book.'], on: ['sender', 'h1', 'h2', 'end'], note: 'void doFilter(req) { if (pos < filters.size()) filters.get(pos++).doFilter(req, this); else servlet.service(req); }', m: ['1', '1…n', '0'] },
    { tag: 'RECAP', n: 'Rules', h: 'Chain of Responsibility: the rules to remember',
      p: ['One rule per handler, the order in one visible place, an explicit end. Prefer a list of stateless functions over linked mutable objects. Pass “the rest of the chain” as a parameter when handlers must act before and after the target.',
        'Use the pattern when the set of handlers changes or is configured, or when conditions must be tried in turn. Three fixed cases that never change are easier to read as a `switch`.'],
      table: [['Question', 'Answer'], ['Intent', 'decouple sender and receiver'], ['Pure chain', 'the first match handles it, stop'], ['Pipeline', 'all act, `next` continues'], ['Modern form', '`List<Rule>` + `Optional`'], ['Must have', 'a defined end'], ['JDK / Spring', 'loggers, class loaders, filters, `ProviderManager`'], ['Alternative', '`Map` when a key decides']],
      c: ['key', 'Every link knows one rule; the list knows the order; the end is never silent.'], on: ['sender', 'h1', 'h2', 'end'], note: 'List<Rule> rules = List.of(lead, manager, director, financeTeam);', m: ['1', '1…n', '0'] },
  ],
  code: { title: 'JAVA', name: 'Approvals.java', note: 'The same rules as a linked chain and as a list of functions.', src: `import java.util.*;

abstract class Approver {
    private Approver next;
    Approver then(Approver n) { next = n; return n; }      // returns the NEW link

    final String approve(int amount) {                     // final: nobody can cut the chain by accident
        if (canApprove(amount)) return getClass().getSimpleName() + " approves " + amount;
        System.out.println("  " + getClass().getSimpleName() + " passes on " + amount);
        return next == null ? "REJECTED " + amount : next.approve(amount);
    }
    protected abstract boolean canApprove(int amount);
}
class Lead extends Approver { protected boolean canApprove(int a) { return a <= 100; } }
class Manager extends Approver { protected boolean canApprove(int a) { return a <= 5_000; } }
class Director extends Approver { protected boolean canApprove(int a) { return a <= 50_000; } }

interface Rule { Optional<String> tryHandle(int amount); }

public class Approvals {
    static Rule upTo(String who, int limit) {
        return a -> a <= limit ? Optional.of(who + " approves " + a) : Optional.empty();
    }
    static String run(List<Rule> rules, int amount) {
        return rules.stream().map(r -> r.tryHandle(amount)).flatMap(Optional::stream)
                .findFirst().orElse("sent to finance: " + amount);
    }
    public static void main(String[] args) {
        Approver head = new Lead();
        head.then(new Manager()).then(new Director());
        for (int amount : new int[]{80, 1_200, 90_000}) System.out.println(head.approve(amount));

        System.out.println("--- list form");
        List<Rule> rules = List.of(upTo("lead", 100), upTo("manager", 5_000), upTo("director", 50_000));
        for (int amount : new int[]{80, 20_000, 90_000}) System.out.println(run(rules, amount));
    }
}
`, out: `Lead approves 80
  Lead passes on 1200
Manager approves 1200
  Lead passes on 90000
  Manager passes on 90000
  Director passes on 90000
REJECTED 90000
--- list form
lead approves 80
director approves 20000
sent to finance: 90000` },
  codes: [{ title: 'JAVA', name: 'Filters.java', note: 'A mini filter chain: before, after and short circuit. The list is folded from the back.', src: `import java.util.*;

interface Next { String go(String request); }
interface Filter { String apply(String request, Next next); }

public class Filters {
    static Next chain(List<Filter> filters, Next target) {
        Next next = target;
        for (int i = filters.size() - 1; i >= 0; i--) {    // last filter wraps the target first
            Filter f = filters.get(i);
            Next rest = next;
            next = req -> f.apply(req, rest);
        }
        return next;
    }
    public static void main(String[] args) {
        Filter log = (req, next) -> {
            System.out.println("> " + req);
            String res = next.go(req);
            System.out.println("< " + res);
            return res;
        };
        Filter auth = (req, next) -> req.contains("token") ? next.go(req) : "401";   // short circuit
        Filter upper = (req, next) -> next.go(req).toUpperCase();                     // on the way out

        Next app = chain(List.of(log, auth, upper), req -> "200 page for " + req);
        app.go("/cart?token=7");
        app.go("/cart");
    }
}
`, out: `> /cart?token=7
< 200 PAGE FOR /CART?TOKEN=7
> /cart
< 401` }],
  quiz: [['What ends a servlet filter chain early?', ['Throwing away the request object', 'Not calling `chain.doFilter`', 'Calling `chain.stop()`'], 1, 'The rest of the chain only runs if the filter calls it.'], ['A request matches no handler. What is the best design?', ['Return null', 'Ignore it', 'A default handler, an exception or a typed empty result'], 2, 'The end of the chain must be an explicit decision.'], ['When is a `Map<Type, Handler>` better than a chain?', ['When one key alone decides which handler is right', 'When conditions overlap', 'When all handlers must run'], 0, 'A lookup needs no trying in turn.']],
  cheat: ['Intent: give several handlers a chance; the sender does not know who answers.', 'Pure chain = first match wins. Pipeline = all act until one stops.', 'Modern: `List<Rule>`, `Optional` result, `flatMap(Optional::stream).findFirst()`.', 'Around form: `apply(req, next)`; fold from the back; first filter is outermost.', 'Always define the end: default handler, exception or `Optional.empty()`.', 'Order in one place; Spring `@Order`: lowest value first.', 'Seen in: servlet filters, `FilterChainProxy`, `ProviderManager`, JUL loggers, class loaders.', 'Handlers are shared by threads: no per-request fields.'],
}),
'dp-command': lesson({
  min: 20,
  learn: ['State the intent of Command and name invoker, command and receiver', 'Write commands as classes, records and lambdas and choose between them', 'Implement undo and redo with two stacks', 'Build macros, queues and logs from commands', 'Separate command data from its handler, as command buses do', 'Find the pattern in `Runnable`, executors, Swing actions and messaging'],
  met: ['Invoker knows', 'Undo steps', 'Redo steps'],
  boxes: [['client', 'Client', 'user', 'creates the command'], ['invoker', 'Invoker', 'play', 'button, queue, scheduler'], ['command', 'Command', 'doc', 'execute(), undo()'], ['receiver', 'Receiver', 'gear', 'does the real work']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'HISTORY', c: ['undo: [ ]', 'redo: [ ]', 'text: ""'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How do you undo a method call?',
      p: ['A text editor has a button, a menu entry and a shortcut for “insert”. All three call `document.insert(pos, text)`. Then the customer asks for undo, for macros and for a log of all changes. A method call cannot do any of that: once it has returned it is gone. You cannot store it, repeat it, send it or ask what its opposite would be.',
        '**Command** turns the call into an object. The object knows the receiver, the method and the arguments, and has one method, `execute()`. Objects can be put into a list, and so undo becomes “take the last one and reverse it”, a macro becomes “a list of them”, and a job queue becomes “somebody else runs them later”.'],
      c: ['key', 'A command is a method call turned into an object: it can be stored, queued, logged and undone.'], bad: ['client'], dim: ['command'], f: [['client', 'receiver', 'bad', 'insert() … gone']], note: 'document.insert(3, "abc");   // executed, returned, forgotten', m: ['the receiver', '0', '0'], hub: [['py', 'dp-command'], ['sys', 'behavioral-patterns']] },
    { tag: 'THEORY', n: 'Roles', h: 'Theory: client, invoker, command, receiver',
      p: ['The definition: *encapsulate a request as an object, thereby letting you parameterize clients with different requests, queue or log requests, and support undoable operations*. The **receiver** knows how the work is done (`Document`). The **command** binds a receiver to an action and its arguments. The **invoker** (button, queue, scheduler) calls `execute()` at some time. The **client** creates the command and gives it to the invoker.',
        'The important line runs between invoker and receiver: they do not know each other. A `Button` that holds a `Command` works for saving, printing and switching on a lamp. Creation and execution are also separated in **time**: the arguments are fixed now, the call happens later, perhaps on another thread or another machine.'],
      c: ['key', 'The invoker decides when, the command knows what, the receiver knows how.'], on: ['client', 'invoker', 'command', 'receiver'], f: [['client', 'invoker', 'good', 'gives command'], ['invoker', 'command', 'good', 'execute()'], ['command', 'receiver', 'good', 'insert()']], note: 'interface Command { void execute(); }   ·   class Button { private Command onClick; }', m: ['only Command', '0', '0'] },
    { tag: 'SOLUTION', n: 'Classic form', h: 'A command class: receiver and arguments as final fields',
      p: ['`final class Insert implements Command { private final Document doc; private final int pos; private final String text; … public void execute() { doc.insert(pos, text); } }`. The constructor takes everything that the call will need. `execute()` has no parameters, and that is the point: an invoker that had to supply arguments would have to know the receiver’s world.',
        'Keep commands thin. The logic of inserting belongs in `Document`, where it can be tested and used without commands. A command with 80 lines of business rules has become a second receiver. The opposite, a command without a receiver that does everything itself, is allowed for small things, and lambdas are often like that.'],
      c: ['tip', '`execute()` takes no arguments. Whatever is needed is fixed when the command is created.'], on: ['command', 'receiver'], f: [['command', 'receiver', 'good', 'doc.insert(3, "abc")']], note: 'Command c = new Insert(doc, 3, "abc");   // nothing has happened yet', m: ['only Command', '0', '0'] },
    { tag: 'CONCEPT', n: 'Lambdas', h: 'In Java, `Runnable` is the smallest command',
      p: ['If a command only has to be executed, you need no interface of your own: `button.onClick(() -> doc.save())`. The lambda captures the receiver, and `Runnable`, `Callable<V>` or `Consumer<T>` is the command type. Whoever writes a `SaveCommand` class for this has copied the 1994 book without need, since C++ and Smalltalk examples had no lambdas.',
        'A class or record pays off as soon as the command needs **more than one operation or an identity**: `undo()`, a name for the menu, equality for tests, a log entry, serialisation. A lambda offers none of these; its `toString()` is something like `Main$$Lambda/0x…`. A record gives a readable form, `Insert[pos=3, text=abc]`, for nothing.'],
      c: ['key', 'Only run it: lambda. Undo, log, compare or send it: record or class.'], on: ['invoker', 'command'], v: 'Java 8', table: [['Need', 'Form'], ['run later', '`Runnable` / lambda'], ['run and get a result', '`Callable<V>`'], ['undo', 'class with `execute` and `undo`'], ['log, compare, send', 'record with data only']], note: 'Runnable save = doc::save;   executor.submit(save);', m: ['only Runnable', '0', '0'] },
    { tag: 'SOLUTION', n: 'Undo', h: 'Undo: every command knows its opposite',
      p: ['Add `void undo()` to the interface. For `Insert` the opposite is “delete `text.length()` characters at `pos`”. For `Delete` it is harder: which text was there? The command must **save during `execute()`** what it needs for the way back: `removed = doc.delete(pos, len)`. The state for undo thus lives in the command, and a command with such state must not be executed twice at the same time.',
        'There are two techniques. The **inverse operation** is small and quick, but not all actions have one: “sort lines” or “round to two digits” lose information. Then you save a **snapshot** of the affected part before executing, which is the Memento pattern. Real editors mix both. And some things cannot be undone at all: a sent mail needs a compensating action, not `undo()`.'],
      c: ['warn', 'Save the data for undo inside `execute()`, not in the constructor: the document may change in between.'], on: ['command', 'receiver'], o: { mem: { c: ['Delete { pos 0, len 5, removed = null }', 'execute() → removed = "Hello"', 'undo() → insert(0, "Hello")'], hl: [1] } }, note: 'execute: removed = doc.delete(pos, len);   undo: doc.insert(pos, removed);', m: ['only Command', '1', '0'] },
    { tag: 'SOLUTION', n: 'Two stacks', h: 'The history: one stack for undo, one for redo',
      p: ['`run(c)`: call `c.execute()`, push `c` on the undo stack, **clear the redo stack**. `undo()`: pop from undo, call `c.undo()`, push on redo. `redo()`: pop from redo, call `c.execute()`, push on undo. That is the complete algorithm, and interviewers ask for it regularly. `ArrayDeque` is the right class; `java.util.Stack` is synchronized and outdated.',
        'Why clear redo? After “undo, then type something new” the undone commands belong to a past that no longer exists. Their positions refer to a different text, and redoing them would damage the document. Push only **after** a successful `execute()`: if it throws, the command must not be in the history. Limit the size, for instance to 1 000 entries, with `removeLast()`.'],
      c: ['key', 'A new command clears the redo stack. Forgetting this is the classic bug.'], on: ['invoker', 'command'], o: { mem: { c: ['run A, run B → undo [B, A]  redo []', 'undo → undo [A]  redo [B]', 'run C → undo [C, A]  redo []'], hl: [2] } }, note: 'void run(Command c) { c.execute(); undo.push(c); redo.clear(); }', m: ['only Command', '2', '0'] },
    { tag: 'CONCEPT', n: 'Macros', h: 'A macro is a command made of commands',
      p: ['`record Macro(List<Command> parts) implements Command` executes its parts in order and undoes them in **reverse order**. It is a Composite: the invoker does not see whether it holds one command or fifty, and the history has a single entry, so one Ctrl+Z reverses the entire “format document”.',
        'The interesting case is an error in part three. A good macro behaves like a small transaction: it undoes parts two and one in reverse and then rethrows the exception, leaving the document as before. Without this the macro is not in the history (it threw), yet half of it has taken effect, and no undo can repair that.'],
      c: ['warn', 'If a part fails, undo the completed parts in reverse and rethrow.'], on: ['command'], o: { mem: { c: ['Macro[A, B, C].execute(): A, B, C', 'undo(): C⁻¹, B⁻¹, A⁻¹'], hl: [1] } }, note: 'for (Command c : parts.reversed()) c.undo();   // List.reversed(): Java 21', m: ['only Command', '1 (for 3)', '0'], v: 'Java 21' },
    { tag: 'CONCEPT', n: 'Queues', h: 'Queues, threads and schedulers run commands later',
      p: ['`ExecutorService` is an invoker: `submit(task)` puts a command in a `BlockingQueue`, and worker threads take it out and call `run()`. The client does not wait, and the number of threads is a matter of configuration. `ScheduledExecutorService`, `CompletableFuture.runAsync` and `Swing.invokeLater` all follow this scheme: creation here, execution there.',
        'Later execution means that captured state may have changed. A lambda `() -> print(cart)` prints the cart as it is **then**, because it captures the reference. If the state at the time of creation is meant, copy it: `List.copyOf(cart.items())`. Local variables must be effectively final for just this reason, though that protects the variable and not the object it points to.'],
      c: ['warn', 'A queued command sees the object as it is at execution time. Copy what must stay fixed.'], on: ['client', 'invoker', 'command'], f: [['client', 'invoker', 'good', 'submit()'], ['invoker', 'command', 'good', 'later: run()']], note: 'var items = List.copyOf(cart.items());  pool.submit(() -> print(items));', m: ['only Runnable', '0', '0'] },
    { tag: 'BRIDGE', n: 'Command + handler', h: 'Commands as pure data, with handlers on the other side',
      p: ['In business applications the command is split in two: `record PlaceOrder(String customerId, List<Line> lines) {}` holds only **data**, and `class PlaceOrderHandler { OrderId handle(PlaceOrder c) }` does the work with injected repositories. A **command bus** finds the handler by class: `handlers.get(c.getClass()).handle(c)`. The record can be validated, logged, sent as JSON and compared in tests.',
        'Around the bus you can add transactions, metrics and permission checks in one place, usually as a pipeline. This is the C in **CQRS**. Distinguish the naming: a command is an order in the imperative (`PlaceOrder`) with one handler, and it may be refused. An **event** is a fact in the past tense (`OrderPlaced`) with any number of listeners.'],
      c: ['key', 'Command: imperative, one handler, may be refused. Event: past tense, many listeners, already happened.'], on: ['command', 'invoker', 'receiver'], v: 'Java 16', note: 'bus.dispatch(new PlaceOrder("c7", lines));   →   PlaceOrderHandler.handle(…)', m: ['a type → handler map', '0', '0'], hub: [['kafka', 'event-driven'], ['kafka', 'event-sourcing-cqrs']] },
    { tag: 'CASE', n: 'JDK & Spring', h: 'Commands in the JDK and in Spring',
      p: ['`Runnable` and `Callable` are commands, `FutureTask` is a command with a result and a state. Swing’s `Action` extends a listener with a name, an icon and an `enabled` flag, so that a menu entry and a toolbar button share one object. `javax.swing.undo.UndoManager` is a ready-made history for `UndoableEdit`s.',
        'Spring’s `JdbcTemplate.execute(ConnectionCallback)` and `TransactionTemplate.execute(status -> …)` take your code as a command and run it inside a prepared environment. Spring Batch’s `Tasklet`, a Quartz `Job`, and the `CommandLineRunner` beans that Boot calls after start-up are commands too. The name in the class often gives it away: job, task, action, callback.'],
      c: ['tip', 'Job, task, action, callback: most classes with these names are commands.'], on: ['invoker', 'command'], note: 'transactionTemplate.execute(status -> { repo.save(a); repo.save(b); return null; });', m: ['only the interface', '0', '0'] },
    { tag: 'PROBLEM', n: 'Pitfalls', h: 'Where commands go wrong in practice',
      p: ['**Retries.** A queue may deliver a command twice after a network error. `AddMoney(50)` executed twice is a loss; `execute()` must therefore be idempotent, or the command has an id that the receiver remembers. **Serialisation.** A command that is sent must not hold a receiver, a connection or a lambda. Send data, and look up the receiver on the other side.',
        '**Memory.** An undo history that stores a full copy of a 10 MB image per step fills the heap after a few hundred clicks. **Lost exceptions.** `executor.submit(cmd)` hides an exception in the `Future`; if nobody calls `get()`, no one learns of it. Use `execute`, or handle the error inside the command.'],
      c: ['warn', 'Commands that travel through a queue need an id, because they can arrive twice.'], bad: ['invoker', 'receiver'], note: 'if (!processed.add(cmd.id())) return;   // already done', m: ['only Command', '∞?', '0'] },
    { tag: 'TRADE-OFF', n: 'Vs others', h: 'Command, Strategy, Memento, Observer',
      p: ['Command and **Strategy** are both “an object with one method” and may even both be lambdas. A strategy is one of several ways to do **the same** job, and it gets its input as parameters: `sort(list, comparator)`. A command is **what** to do, complete with its arguments. You choose a strategy; you execute, store and undo a command.',
        '**Memento** stores state, Command stores an action. For undo you can use either: keep the old state or keep the inverse operation. **Observer** informs many about something that has happened, and an observer’s reaction can be to create a command. In a **chain of responsibility** the thing that is passed along is often a command.'],
      table: [['Pattern', 'The object holds'], ['Command', 'an action with its arguments'], ['Strategy', 'an algorithm, arguments come later'], ['Memento', 'an old state'], ['Event', 'a fact that has happened']],
      c: ['key', 'Strategy = how, arguments at the call. Command = what, arguments inside.'], on: ['command'], note: 'Comparator<T> (strategy: compare(a, b))   ·   Runnable (command: run())', m: ['—', '—', '—'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'The usual tasks: remote control, editor, bank account',
      p: ['Three tasks come up again and again: a remote control with slots and an undo button, a text editor with undo and redo, and account transactions with rollback. Start with the interface, `execute()` and `undo()`, then the history with two deques, and mention without being asked that a new command clears redo.',
        'Good extra points: a **null object** command (`() -> {}`) for empty slots instead of null checks, macros with rollback, a limited history, and commands as records for the audit log. Then the question “is that not too many classes?” Yes, for simple callbacks: one lambda replaces each class, and the pattern stays the same.'],
      c: ['tip', 'Use a no-op command for empty slots; it removes every null check from the invoker.'], on: ['client', 'invoker', 'command', 'receiver'], note: 'Arrays.fill(slots, NOOP);   // slots[i].execute() is always safe', m: ['only Command', '2', '1'] },
    { tag: 'RECAP', n: 'Rules', h: 'Command: the rules to remember',
      p: ['Put receiver and arguments into the object, keep `execute()` without parameters and leave the real logic in the receiver. Take a lambda when the action only has to run, a record or a class when it needs undo, a log entry or a journey over the network.',
        'For undo save the needed data in `execute()`, keep two stacks, clear redo on each new command. For queues, make commands idempotent and free of live references.'],
      table: [['Question', 'Answer'], ['Intent', 'a request as an object'], ['Roles', 'client, invoker, command, receiver'], ['Simple form', '`Runnable`, `Callable`'], ['Undo', 'inverse operation or saved state'], ['History', 'two `ArrayDeque`s, new command clears redo'], ['Macro', 'list of commands, undo in reverse'], ['Bus', 'record + handler, one handler per command']],
      c: ['key', 'The invoker decides when; the command remembers what; the receiver knows how.'], on: ['client', 'invoker', 'command', 'receiver'], note: 'run: execute, push undo, clear redo   ·   undo: pop, undo, push redo   ·   redo: pop, execute, push undo', m: ['only Command', '2', '0'] },
  ],
  code: { title: 'JAVA', name: 'Editor.java', note: 'Undo and redo with two stacks, and a macro that rolls back when a part fails.', src: `import java.util.*;

class Document {                                            // the receiver
    private final StringBuilder text = new StringBuilder();
    void insert(int pos, String s) { text.insert(pos, s); }
    String delete(int pos, int len) {
        String removed = text.substring(pos, pos + len);
        text.delete(pos, pos + len);
        return removed;
    }
    @Override public String toString() { return "'" + text + "'"; }
}

interface Command { void execute(); void undo(); }

record Insert(Document doc, int pos, String s) implements Command {
    public void execute() { doc.insert(pos, s); }
    public void undo() { doc.delete(pos, s.length()); }
}
final class Delete implements Command {
    private final Document doc; private final int pos, len;
    private String removed;                                 // needed for the way back
    Delete(Document doc, int pos, int len) { this.doc = doc; this.pos = pos; this.len = len; }
    public void execute() { removed = doc.delete(pos, len); }
    public void undo() { doc.insert(pos, removed); }
}
record Macro(List<Command> parts) implements Command {
    public void execute() {
        Deque<Command> done = new ArrayDeque<>();
        try {
            for (Command c : parts) { c.execute(); done.push(c); }
        } catch (RuntimeException e) {
            done.forEach(Command::undo);                    // last one first
            throw e;
        }
    }
    public void undo() { for (Command c : parts.reversed()) c.undo(); }
}

class History {                                             // the invoker
    private final Deque<Command> undo = new ArrayDeque<>(), redo = new ArrayDeque<>();
    void run(Command c) { c.execute(); undo.push(c); redo.clear(); }
    boolean undo() {
        if (undo.isEmpty()) return false;
        Command c = undo.pop(); c.undo(); redo.push(c); return true;
    }
    boolean redo() {
        if (redo.isEmpty()) return false;
        Command c = redo.pop(); c.execute(); undo.push(c); return true;
    }
}

public class Editor {
    public static void main(String[] args) {
        Document doc = new Document();
        History h = new History();
        h.run(new Insert(doc, 0, "Hello"));
        h.run(new Insert(doc, 5, " World"));
        h.run(new Delete(doc, 0, 6));
        System.out.println("3 commands   " + doc);
        h.undo(); h.undo();
        System.out.println("undo x2      " + doc);
        h.redo();
        System.out.println("redo         " + doc);
        h.undo();
        h.run(new Insert(doc, 5, "!"));
        System.out.println("new command  " + doc + "  redo possible: " + h.redo());

        h.run(new Macro(List.of(new Insert(doc, 0, "<b>"), new Insert(doc, 9, "</b>"))));
        System.out.println("macro        " + doc);
        h.undo();
        System.out.println("one undo     " + doc);
        try {
            h.run(new Macro(List.of(new Insert(doc, 0, "??"), new Delete(doc, 0, 99))));
        } catch (StringIndexOutOfBoundsException e) {
            System.out.println("macro failed " + doc + "  (rolled back)");
        }
    }
}
`, out: `3 commands   'World'
undo x2      'Hello'
redo         'Hello World'
new command  'Hello!'  redo possible: false
macro        '<b>Hello!</b>'
one undo     'Hello!'
macro failed 'Hello!'  (rolled back)` },
  codes: [{ title: 'JAVA', name: 'CommandBus.java', note: 'Commands as records with one handler per type, plus duplicate protection by id.', src: `import java.util.*;
import java.util.function.*;

sealed interface Cmd permits Deposit, Withdraw { String id(); }
record Deposit(String id, String account, int cents) implements Cmd {}
record Withdraw(String id, String account, int cents) implements Cmd {}

class Bus {
    private final Map<Class<?>, Consumer<Cmd>> handlers = new HashMap<>();
    private final Set<String> processed = new HashSet<>();
    private final List<String> log = new ArrayList<>();

    <C extends Cmd> void register(Class<C> type, Consumer<C> handler) {
        if (handlers.putIfAbsent(type, c -> handler.accept(type.cast(c))) != null)
            throw new IllegalStateException("second handler for " + type.getSimpleName());
    }
    void dispatch(Cmd c) {
        if (processed.contains(c.id())) { log.add("DUPLICATE " + c.id()); return; }
        Consumer<Cmd> h = handlers.get(c.getClass());
        if (h == null) throw new IllegalStateException("no handler for " + c);
        try { h.accept(c); processed.add(c.id()); log.add("OK " + c); }
        catch (IllegalArgumentException e) { log.add("REFUSED " + c.id() + ": " + e.getMessage()); }
    }
    List<String> log() { return log; }
}

public class CommandBus {
    public static void main(String[] args) {
        Map<String, Integer> balance = new TreeMap<>();
        Bus bus = new Bus();
        bus.register(Deposit.class, d -> balance.merge(d.account(), d.cents(), Integer::sum));
        bus.register(Withdraw.class, w -> {
            int now = balance.getOrDefault(w.account(), 0);
            if (now < w.cents()) throw new IllegalArgumentException("only " + now + " cents");
            balance.put(w.account(), now - w.cents());
        });
        bus.dispatch(new Deposit("c1", "ana", 5_000));
        bus.dispatch(new Deposit("c1", "ana", 5_000));      // delivered twice by the queue
        bus.dispatch(new Withdraw("c2", "ana", 9_000));
        bus.dispatch(new Withdraw("c3", "ana", 1_500));
        bus.log().forEach(System.out::println);
        System.out.println(balance);
        try { bus.register(Deposit.class, d -> {}); }
        catch (IllegalStateException e) { System.out.println(e.getMessage()); }
    }
}
`, out: `OK Deposit[id=c1, account=ana, cents=5000]
DUPLICATE c1
REFUSED c2: only 5000 cents
OK Withdraw[id=c3, account=ana, cents=1500]
{ana=3500}
second handler for Deposit` }],
  quiz: [['What must happen to the redo stack when a new command is run?', ['It is kept', 'It is cleared', 'It is appended to undo'], 1, 'The undone commands refer to a state that no longer exists.'], ['When is a lambda not enough as a command?', ['When it must run on another thread', 'When it has a receiver', 'When it needs undo, a log entry or serialisation as data'], 2, 'Then a record or class with data and methods is needed.'], ['How does a macro undo its parts?', ['In reverse order', 'In the same order', 'All at the same time'], 0, 'The last change must be reversed first.']],
  cheat: ['Intent: turn a request into an object (store, queue, log, undo).', 'Invoker = when, command = what, receiver = how; `execute()` has no arguments.', 'Just run it → `Runnable`/lambda. Undo, log, send → class or record.', 'Undo data is saved in `execute()`; inverse operation or snapshot.', 'History: two `ArrayDeque`s; new command clears redo; push after success.', 'Macro: composite, undo in reverse, roll back if a part fails.', 'Command bus: record + exactly one handler; events have many listeners.', 'Queued commands: idempotent id, copied data, no live references.'],
}),
'dp-interpreter': lesson({
  min: 20,
  learn: ['State the intent of Interpreter and name its roles', 'Write a small grammar and map each rule to a class', 'Build the syntax tree with sealed interfaces and records', 'Write a recursive descent parser with correct precedence', 'Use a context for variables and report errors with a position', 'Know when to use SpEL, regex or ANTLR and how to keep user rules safe'],
  met: ['Grammar rules', 'Node types', 'Rebuild to change a rule'],
  boxes: [['text', 'Rule text', 'doc', '"price * 2 > 10"'], ['parser', 'Parser', 'filter', 'text → tree'], ['tree', 'Expression tree', 'graph', 'one class per rule'], ['ctx', 'Context', 'db', 'values of variables']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'TREE', c: ['Add', 'Num[1]', 'Mul', 'Num[2]', 'Var[x]'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How can users write rules that your program understands?',
      p: ['Marketing wants discounts such as `total > 100 and country = "DE"`. Next week the rule is another one. If each rule is a Java `if`, every change needs a developer, a build and a release. The rules are all built from the same few pieces, comparisons joined by *and* and *or*, but the code knows nothing about these pieces.',
        '**Interpreter** makes the small language explicit. Each kind of phrase becomes a class: a number, a variable, an addition, a comparison. A sentence becomes a tree of such objects, and to evaluate the sentence the tree is asked for its value. It is the rarest of the 23 patterns in daily work, and you use its results constantly: regular expressions, SQL, SpEL, cron expressions.'],
      c: ['key', 'Represent a grammar as classes and a sentence as a tree of objects that can evaluate itself.'], bad: ['text'], dim: ['parser', 'tree', 'ctx'], note: 'if (total > 100 && country.equals("DE")) …   // next week: another release', m: ['0', '0', 'yes'], hub: [['py', 'dp-interpreter'], ['sys', 'behavioral-patterns']] },
    { tag: 'THEORY', n: 'Roles', h: 'Theory: abstract expression, terminal, nonterminal, context',
      p: ['The definition: *given a language, define a representation for its grammar along with an interpreter that uses the representation to interpret sentences in the language*. The **abstract expression** declares `interpret(Context)`. A **terminal** expression has no children: a number or a variable. A **nonterminal** expression has children and combines their results: addition, *and*, *not*.',
        'The **context** holds everything outside the tree, chiefly the values of the variables. The tree itself is immutable, so the same tree can be evaluated a million times with different contexts, also by several threads. The shape is a Composite; Interpreter adds the meaning. How the tree comes into being, the parsing, is not part of the pattern in the book, but in practice you need it.'],
      c: ['key', 'Terminals are leaves with a value; nonterminals combine the results of their children.'], on: ['tree', 'ctx'], f: [['ctx', 'tree', 'good', 'interpret(ctx)']], note: 'interface Expr { int eval(Map<String, Integer> ctx); }', m: ['—', '2 kinds', 'no'] },
    { tag: 'CONCEPT', n: 'Grammar', h: 'First write down the grammar, five lines are enough',
      p: ['A grammar in EBNF for arithmetic: `expr = term { ("+" | "-") term }`, `term = factor { ("*" | "/") factor }`, `factor = number | name | "(" expr ")"`. Braces mean “any number of times”, the bar means “or”. In three rules it says what is allowed and **what binds more tightly**: multiplication lies deeper than addition and so is grouped first.',
        'Read `1 + 2 * x` with it: an `expr` made of the term `1` and the term `2 * x`. If both operators stood in the same rule, the result would be `(1 + 2) * x`. Precedence is therefore not a trick in the code but a property of the grammar. Start here, even for a tiny language; most errors in home-made rule engines come from never having written these lines.'],
      c: ['tip', 'One grammar level per precedence level; the tightest operators sit deepest.'], on: ['text', 'parser'], table: [['Rule', 'Meaning'], ['`expr = term { ("+"|"-") term }`', 'lowest precedence'], ['`term = factor { ("*"|"/") factor }`', 'binds tighter'], ['`factor = number | name | "(" expr ")"`', 'leaves and brackets']], note: '1 + 2 * x   →   expr(term(1), "+", term(2 * x))', m: ['3', '0', 'no'] },
    { tag: 'SOLUTION', n: 'Classic form', h: 'The classic form: every node evaluates itself',
      p: ['`record Num(int value) implements Expr { public int eval(Ctx c) { return value; } }`, `record Var(String name) … { return c.get(name); }`, `record Add(Expr left, Expr right) … { return left.eval(c) + right.eval(c); }`. Each class is a few lines long, and `eval` of the root goes down recursively to the leaves and brings the results back up.',
        'A new kind of expression, say `Max`, is a new class, and nothing else is touched. A new **operation** on all expressions, such as printing or simplifying, means one more method in every class. This is the well-known expression problem: object-oriented code makes new types easy and new operations costly. Which of the two happens more often in your case decides the form.'],
      c: ['key', 'Methods in the nodes: new node types are easy, new operations touch every class.'], on: ['tree', 'ctx'], o: { mem: { c: ['Add.eval → 1 + 6 = 7', 'Num[1] → 1', 'Mul.eval → 2 * 3 = 6', 'Num[2] → 2', 'Var[x] → 3'], hl: [0] } }, note: 'new Add(new Num(1), new Mul(new Num(2), new Var("x"))).eval(Map.of("x", 3)) → 7', m: ['3', '5', 'no'] },
    { tag: 'SOLUTION', n: 'Sealed form', h: 'The modern form: sealed interface, records and switch',
      p: ['`sealed interface Expr permits Num, Var, Add, Mul {}` with four records that hold only data. The evaluation is a method outside: `switch (e) { case Num(int v) -> v; case Var(String n) -> lookup(n); case Add(Expr l, Expr r) -> eval(l) + eval(r); case Mul(Expr l, Expr r) -> eval(l) * eval(r); }`. Record patterns take the nodes apart.',
        'Now new operations are easy: `print(e)`, `simplify(e)`, `variables(e)` are one method each. If you add a node type, the compiler reports **every** switch that lacks the case, as long as you wrote no `default`. In older Java this freedom needed the Visitor pattern. For small languages in Java 21 the sealed form is the one to choose.'],
      c: ['key', 'No `default` in the switch: then a new node type gives compile errors at each forgotten place.'], on: ['tree'], v: 'Java 21', note: 'case Add(Expr l, Expr r) -> eval(l, ctx) + eval(r, ctx);', m: ['3', '4', 'no'] },
    { tag: 'SOLUTION', n: 'Parser', h: 'From text to tree: recursive descent',
      p: ['A recursive descent parser has **one method per grammar rule**. `expr()` calls `term()`, then as long as a `+` or `-` follows, takes it and calls `term()` again. `factor()` reads a number, a name, or an opening bracket followed by `expr()` and a closing bracket. The code mirrors the grammar line for line, about forty lines for a calculator.',
        'The loop makes operators **left-associative**: `10 - 3 - 2` becomes `Sub(Sub(10, 3), 2)` = 5. If instead `expr()` called itself on the right side, you would get `10 - (3 - 2)` = 9, a favourite trap. In the end check that the input is used up; otherwise `1 + 2 )` or `1 2` silently counts as `1`.'],
      c: ['warn', 'Use a loop for left-associative operators; right recursion turns 10 - 3 - 2 into 9.'], on: ['text', 'parser', 'tree'], f: [['text', 'parser', 'good', 'tokens'], ['parser', 'tree', 'good', 'builds']], note: 'Expr e = term(); while (peek("+") || peek("-")) e = next().equals("+") ? new Add(e, term()) : new Sub(e, term());', m: ['3', '5', 'no'] },
    { tag: 'CONCEPT', n: 'Context', h: 'Variables, missing values and types',
      p: ['A rule refers to `total` and `country`; the values come from the context at evaluation. What if a name is missing? `Map.get` returns `null`, and unboxing it gives a `NullPointerException` without a hint for the author of the rule. Better: `throw new RuleException("unknown variable: totl")`. You can also collect all variables from the tree and check them when the rule is **saved**, not when a customer is paying.',
        'As soon as there are numbers, text and booleans, `"DE" + 5 > true` has to be judged. Either check the types once after parsing (static) or at each operation (dynamic). For small rule languages a separate interface per type is a neat way: `NumExpr` and `BoolExpr`, where `And` only accepts `BoolExpr`, so an ill-typed tree cannot even be built.'],
      c: ['tip', 'Check names and types when a rule is saved; the author can still correct it then.'], on: ['tree', 'ctx'], bad: [], note: 'Set<String> unknown = variables(tree) − allowedNames;   // on save', m: ['3', '5', 'no'] },
    { tag: 'CONCEPT', n: 'Short circuit', h: 'and, or: do not evaluate more than necessary',
      p: ['`And.eval` as `left.eval(c) & right.eval(c)` always evaluates both sides. `total != 0 and sum / total > 5` would then divide by zero although the author has guarded against it. Write `left.eval(c) && right.eval(c)` and the interpreter inherits Java’s short circuit. The **host language’s semantics leak** into yours, so choose them consciously.',
        'The same holds for integer division, overflow, comparing `BigDecimal` by `equals`, and for empty text. What is `10 / 4` in your rule language, 2 or 2.5? Marketing expects 2.5. Money should be `BigDecimal` from the first day. Write these decisions as tests: they are the specification of the language, and there is no other.'],
      c: ['warn', 'Your language inherits Java’s int division and overflow unless you decide otherwise.'], on: ['tree'], note: 'case And(Expr l, Expr r) -> bool(l) && bool(r);   // right side only if needed', m: ['3', '6', 'no'] },
    { tag: 'CASE', n: 'JDK', h: 'Interpreters in the JDK: regex, formatters',
      p: ['`Pattern.compile("a(b|c)*d")` parses the text and builds a graph of internal `Node` objects, each with a `match` method; `Matcher` holds the state for one input, so it is the context. This explains two rules you know: compile a pattern once and reuse it, since the parsing is the expensive part, and never share a `Matcher` between threads, whereas `Pattern` is immutable.',
        '`DateTimeFormatter.ofPattern("dd.MM.yyyy")` turns the pattern into a list of printer-parsers that is applied to each date. `MessageFormat` and `String.format` interpret small languages too. All of them split the job into **parse once, evaluate often**, and you should offer the same: a `Rule.compile(text)` that returns an immutable object.'],
      c: ['key', 'Parse once, evaluate often: `Pattern` is the tree, `Matcher` is the context.'], on: ['parser', 'tree', 'ctx'], note: 'static final Pattern ZIP = Pattern.compile("\\\\d{5}");   // tree built once', m: ['—', 'internal', 'no'] },
    { tag: 'CASE', n: 'Spring', h: 'SpEL: a complete interpreter in Spring',
      p: ['`new SpelExpressionParser().parseExpression("total > 100 and country == \'DE\'")` gives an `Expression`, whose `getValue(context, Boolean.class)` walks a tree of `SpelNode`s. You meet it in `@PreAuthorize("hasRole(\'ADMIN\')")`, `@Cacheable(key = "#id")`, `@Value("#{…}")` and `@EventListener(condition = …)`. It can also compile frequently used expressions to bytecode.',
        'SpEL is powerful, and there lies the danger: with a `StandardEvaluationContext` an expression may call `T(java.lang.Runtime).getRuntime().exec(…)`. Text from **users** must never be evaluated that way; several well-known security holes were exactly this. Use `SimpleEvaluationContext.forReadOnlyDataBinding().build()`, which has no type references, constructors or bean access, or a small language of your own.'],
      c: ['warn', 'Never evaluate user text with `StandardEvaluationContext`: it can run any Java code.'], on: ['parser', 'tree', 'ctx'], note: 'SimpleEvaluationContext.forReadOnlyDataBinding().build()   // properties only', m: ['—', 'SpelNode', 'no'] },
    { tag: 'PROBLEM', n: 'User input', h: 'A rule from a user is untrusted input',
      p: ['Your own language is safer because it can only do what you have written: no file access, no loops. Still, three attacks remain. **Depth**: ten thousand opening brackets make the recursive parser overflow the stack, so limit length and nesting. **Cost**: with loops or powers a short text can run for hours. **Regex**: `(a+)+b` on a long text takes exponential time (ReDoS).',
        'And make errors useful: “expected `)` at position 14” instead of `StringIndexOutOfBoundsException`. Give each token its start position and carry it along. The author of a rule is not a programmer; the quality of the error message decides if the feature is used or if every rule lands on your desk again.'],
      c: ['warn', 'Limit text length and nesting depth before parsing, and report errors with their position.'], bad: ['text'], on: ['parser'], note: 'if (++depth > 100) throw new ParseException("nested too deeply", pos);', m: ['3', '5', 'no'] },
    { tag: 'TRADE-OFF', n: 'When not', h: 'The right size: enum, library, Interpreter, ANTLR',
      p: ['Often you do not need a language. If the users choose from fixed conditions, store **data**: a list of `field, operator, value` rows with a form in front. That is an interpreter as well, but without a parser. If a known language fits, take it: SpEL, regex, JSONPath, SQL, FEEL. A new language needs documentation, editor support and training, and remains yours for ever.',
        'The pattern suits **small, stable grammars**: below roughly ten to fifteen rules. Beyond that the number of classes grows and precedence, error handling and speed become real topics. Then use a parser generator such as ANTLR, which generates the parser from the grammar and gives you a tree plus visitors. Performance is a further limit: walking a tree is far slower than compiled code.'],
      table: [['Situation', 'Choice'], ['fixed conditions', 'rows of data + form'], ['known language fits', 'SpEL, regex, JSONPath'], ['small own language', 'Interpreter'], ['large grammar', 'ANTLR'], ['many decision tables', 'rule engine (Drools, DMN)']],
      c: ['key', 'Before inventing a language, check if a form with field, operator and value is enough.'], on: ['tree'], note: 'record Condition(String field, Op op, String value) {}   // no parser at all', m: ['< 15', '< 15', 'no'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'What is asked: evaluate an expression',
      p: ['The pattern itself is seldom asked for; its little brother is a classic: “evaluate `3 + 2 * (4 - 1)`” (Basic Calculator I–III) and “evaluate Reverse Polish notation”. For RPN a single stack is enough: push numbers, and for an operator pop **the right operand first**, then the left one. For infix use recursive descent or two stacks (shunting yard).',
        'If asked about the pattern: define it, name regex and SpEL as examples, and show the relatives. The tree is a **Composite**, additional operations are a **Visitor** or a switch on a sealed type, leaves such as `Num(0)` can be shared as **Flyweights**. End with when you would not use it; that shows more experience than the class diagram.'],
      c: ['tip', 'In RPN the first pop is the right operand: for `8 2 -` compute 8 - 2, not 2 - 8.'], on: ['parser', 'tree'], note: 'int b = stack.pop(), a = stack.pop(); stack.push(a - b);', m: ['3', '5', '—'] },
    { tag: 'RECAP', n: 'Rules', h: 'Interpreter: the rules to remember',
      p: ['Write the grammar first, one level per precedence. Represent it with a sealed interface and records, parse with one method per rule, and evaluate with a switch or with methods in the nodes. Keep the tree immutable and the variables in a context.',
        'Compile once, evaluate often. Treat rules from users as untrusted: limit size and depth, check names early, give positions in errors. If the grammar grows beyond a page, move to a generator or an existing language.'],
      table: [['Question', 'Answer'], ['Intent', 'grammar as classes, sentence as tree'], ['Leaf / inner node', 'terminal / nonterminal'], ['Java 21 form', 'sealed + records + `switch`'], ['Parser', 'recursive descent, loop for left association'], ['JDK / Spring', '`Pattern`, `DateTimeFormatter`, SpEL'], ['Danger', 'user text with `StandardEvaluationContext`'], ['Limit', 'about 10–15 rules, then ANTLR']],
      c: ['key', 'Grammar → classes, sentence → tree, meaning → a recursive walk with a context.'], on: ['text', 'parser', 'tree', 'ctx'], note: 'Rule r = Rule.compile(text);   r.test(ctx1);   r.test(ctx2);', m: ['3', '5', 'no'] },
  ],
  code: { title: 'JAVA', name: 'Calc.java', noviz: true, note: 'Grammar, parser, sealed tree and two operations on it.', src: `import java.util.*;

sealed interface Expr permits Num, Var, Bin {}
record Num(int value) implements Expr {}
record Var(String name) implements Expr {}
record Bin(char op, Expr left, Expr right) implements Expr {}

class Parser {      // expr = term {+|- term}   term = factor {*|/ factor}   factor = num | name | ( expr )
    private final String s; private int pos;
    Parser(String text) { s = text.replace(" ", ""); }

    static Expr parse(String text) {
        Parser p = new Parser(text);
        Expr e = p.expr();
        if (p.pos < p.s.length()) throw p.error("unexpected '" + p.s.charAt(p.pos) + "'");
        return e;
    }
    private Expr expr() {
        Expr e = term();
        while (at('+') || at('-')) e = new Bin(s.charAt(pos++), e, term());
        return e;
    }
    private Expr term() {
        Expr e = factor();
        while (at('*') || at('/')) e = new Bin(s.charAt(pos++), e, factor());
        return e;
    }
    private Expr factor() {
        if (at('(')) {
            pos++;
            Expr e = expr();
            if (!at(')')) throw error("expected ')'");
            pos++;
            return e;
        }
        int start = pos;
        while (pos < s.length() && Character.isLetterOrDigit(s.charAt(pos))) pos++;
        if (start == pos) throw error("expected a value");
        String word = s.substring(start, pos);
        return Character.isDigit(word.charAt(0)) ? new Num(Integer.parseInt(word)) : new Var(word);
    }
    private boolean at(char c) { return pos < s.length() && s.charAt(pos) == c; }
    private IllegalArgumentException error(String m) { return new IllegalArgumentException(m + " at " + pos); }
}

public class Calc {
    static int eval(Expr e, Map<String, Integer> ctx) {
        return switch (e) {
            case Num(int v) -> v;
            case Var(String n) -> {
                Integer v = ctx.get(n);
                if (v == null) throw new IllegalArgumentException("unknown variable " + n);
                yield v;
            }
            case Bin(char op, Expr l, Expr r) -> {
                int a = eval(l, ctx), b = eval(r, ctx);
                yield switch (op) { case '+' -> a + b; case '-' -> a - b; case '*' -> a * b; default -> a / b; };
            }
        };
    }
    static String show(Expr e) {
        return switch (e) {
            case Num(int v) -> "" + v;
            case Var(String n) -> n;
            case Bin(char op, Expr l, Expr r) -> "(" + show(l) + op + show(r) + ")";
        };
    }
    public static void main(String[] args) {
        Expr rule = Parser.parse("1 + 2 * x");
        System.out.println(rule);
        System.out.println(show(rule) + " x=3 -> " + eval(rule, Map.of("x", 3)));
        System.out.println(show(rule) + " x=9 -> " + eval(rule, Map.of("x", 9)));

        Expr left = Parser.parse("10-3-2");
        System.out.println(show(left) + " = " + eval(left, Map.of()));
        for (String bad : List.of("2*(3+4", "2+", "1)")) {
            try { Parser.parse(bad); }
            catch (IllegalArgumentException e) { System.out.println(bad + " : " + e.getMessage()); }
        }
        try { eval(rule, Map.of()); }
        catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }
    }
}
`, out: `Bin[op=+, left=Num[value=1], right=Bin[op=*, left=Num[value=2], right=Var[name=x]]]
(1+(2*x)) x=3 -> 7
(1+(2*x)) x=9 -> 19
((10-3)-2) = 5
2*(3+4 : expected ')' at 6
2+ : expected a value at 2
1) : unexpected ')' at 1
unknown variable x` },
  codes: [{ title: 'JAVA', name: 'DiscountRules.java', note: 'The classic form: nodes with a method, typed so that wrong combinations do not compile.', src: `import java.util.*;

record Order(int total, String country, boolean member) {}      // the context

interface Rule {
    boolean test(Order o);
    default Rule and(Rule r) { return new And(this, r); }
    default Rule or(Rule r) { return new Or(this, r); }
}
record TotalOver(int limit) implements Rule {                   // terminal
    public boolean test(Order o) { return o.total() > limit; }
    @Override public String toString() { return "total > " + limit; }
}
record In(String country) implements Rule {                     // terminal
    public boolean test(Order o) { return country.equals(o.country()); }
    @Override public String toString() { return "country = " + country; }
}
record Member() implements Rule {                               // terminal
    public boolean test(Order o) { return o.member(); }
    @Override public String toString() { return "member"; }
}
record And(Rule left, Rule right) implements Rule {             // nonterminal
    public boolean test(Order o) { return left.test(o) && right.test(o); }
    @Override public String toString() { return "(" + left + " and " + right + ")"; }
}
record Or(Rule left, Rule right) implements Rule {              // nonterminal
    public boolean test(Order o) { return left.test(o) || right.test(o); }
    @Override public String toString() { return "(" + left + " or " + right + ")"; }
}

public class DiscountRules {
    static Rule parse(String text) {                            // or binds weaker than and
        Rule any = null;
        for (String part : text.split(" or ")) {
            Rule all = null;
            for (String atom : part.split(" and ")) {
                Rule r = atom(atom.trim());
                all = all == null ? r : all.and(r);
            }
            any = any == null ? all : any.or(all);
        }
        return any;
    }
    static Rule atom(String s) {
        String[] w = s.split(" ");
        return switch (w[0]) {
            case "member" -> new Member();
            case "total" -> new TotalOver(Integer.parseInt(w[2]));
            case "country" -> new In(w[2]);
            default -> throw new IllegalArgumentException("unknown field " + w[0]);
        };
    }
    public static void main(String[] args) {
        Rule rule = parse("total > 100 and country = DE or member");
        System.out.println(rule);
        for (Order o : List.of(new Order(150, "DE", false), new Order(150, "FR", false), new Order(5, "FR", true)))
            System.out.println(rule.test(o) + "  " + o);
        System.out.println(new TotalOver(5).equals(new TotalOver(5)));
        try { parse("totl > 5"); }
        catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }
    }
}
`, out: `((total > 100 and country = DE) or member)
true  Order[total=150, country=DE, member=false]
false  Order[total=150, country=FR, member=false]
true  Order[total=5, country=FR, member=true]
true
unknown field totl` }],
  quiz: [['What is a terminal expression?', ['The root of the tree', 'A leaf without child expressions, such as a number', 'The last token of the text'], 1, 'Nonterminals combine the results of their children.'], ['Why does the grammar put `*` deeper than `+`?', ['So that it is grouped first and binds more tightly', 'Because it is slower', 'Only for readability'], 0, 'Precedence is a property of the grammar levels.'], ['Which context should evaluate SpEL text coming from users?', ['StandardEvaluationContext', 'Any, SpEL is safe', 'A restricted SimpleEvaluationContext'], 2, 'The standard context allows type references and thereby any code.']],
  cheat: ['Intent: grammar as classes, a sentence as a tree that is evaluated with a context.', 'Terminal = leaf (Num, Var); nonterminal = combines children (Add, And).', 'Java 21: `sealed interface` + records + `switch` without `default`.', 'Recursive descent: one method per rule; loop for left association; check the end of input.', 'Compile once, evaluate often: `Pattern` (tree) and `Matcher` (context).', 'SpEL with user text: `SimpleEvaluationContext`, never the standard one.', 'Limit length and depth; errors with position; check names on save.', 'More than 10–15 rules → ANTLR; fixed conditions → rows of data.'],
}),
'dp-iterator': lesson({
  min: 20,
  learn: ['State the intent of Iterator and its contract in Java', 'Write a correct iterator for your own structure and make it work with for-each', 'Look ahead by one element for filters and unknown ends', 'Walk trees and paged APIs lazily', 'Explain fail-fast, weakly consistent and snapshot iterators', 'Choose between internal and external iteration, streams and spliterators'],
  met: ['Elements in memory', 'Iterators active', 'Structure exposed'],
  boxes: [['client', 'Client', 'user', 'for (T t : …)'], ['iterable', 'Iterable', 'folder', 'iterator()'], ['iterator', 'Iterator', 'play', 'hasNext(), next()'], ['data', 'Structure', 'db', 'array, tree, pages']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'CURSOR', c: ['a', 'b', 'c', 'cursor = 0'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How do you visit all elements without knowing how they are stored?',
      p: ['A ring buffer keeps its data in an array, but the first element may be in the middle. A tree has nodes with children. A REST client delivers pages of 100. If each caller goes through these itself, it needs `head`, `size`, `(head + i) % capacity`, child pointers or page tokens. The internals are then known everywhere, and the class can never change them again.',
        '**Iterator** takes the walk out of the caller’s hands and puts it in a small object that knows the current position. The caller asks two questions: *is there another one?* and *give me the next one*. In Java this pattern is a part of the language: each `for (String s : list)` creates an iterator.'],
      c: ['key', 'An iterator gives access to the elements one after another without showing the structure.'], bad: ['client'], dim: ['iterator'], f: [['client', 'data', 'bad', '(head + i) % capacity']], note: 'for (int i = 0; i < rb.size; i++) use(rb.array[(rb.head + i) % rb.array.length]);', m: ['all', '0', 'yes'], hub: [['py', 'dp-iterator'], ['sys', 'behavioral-patterns']] },
    { tag: 'THEORY', n: 'Roles', h: 'Theory: aggregate and iterator, Iterable and Iterator',
      p: ['The definition: *provide a way to access the elements of an aggregate object sequentially without exposing its underlying representation*. Java has both roles ready-made: `Iterable<T>` is the **aggregate**, with one abstract method `iterator()`. `Iterator<T>` is the **cursor** with `hasNext()` and `next()`, and the two default methods `remove()` and `forEachRemaining()`.',
        'Why two types? The structure exists once, but several walks can be under way at the same time, each with its own position. Two nested for-each loops over the same list work only because each gets a **new** iterator. A class that returned `this` from `iterator()` and kept the cursor in itself would break at the second loop.'],
      c: ['key', '`Iterable` is the thing, `Iterator` is one walk through it. Each call of `iterator()` must return a new one.'], on: ['iterable', 'iterator'], f: [['client', 'iterable', 'good', 'iterator()'], ['iterable', 'iterator', 'good', 'new'], ['iterator', 'data', 'good', 'reads']], note: 'interface Iterable<T> { Iterator<T> iterator(); }   interface Iterator<T> { boolean hasNext(); T next(); }', m: ['all', '1 per loop', 'no'] },
    { tag: 'CONCEPT', n: 'for-each', h: 'What the compiler makes of for-each',
      p: ['`for (String s : names) print(s);` becomes `for (Iterator<String> it = names.iterator(); it.hasNext(); ) { String s = it.next(); print(s); }`. It needs nothing but `Iterable`; your own class works at once when it implements this interface. For **arrays** the compiler generates an index loop instead, without an iterator.',
        'From this follow the limits of for-each: you have no access to the iterator, so no `remove()`, no index and no second sequence in parallel. If you need one of them, write the loop with the iterator yourself. An `Iterable` has a single abstract method, therefore a lambda is enough: `Iterable<Integer> it = () -> stream.iterator();`, though this one can only be walked once.'],
      c: ['tip', 'Any class that implements `Iterable<T>` works in a for-each loop.'], on: ['client', 'iterable', 'iterator'], v: 'Java 5', note: 'for (Iterator<String> it = names.iterator(); it.hasNext(); ) { String s = it.next(); … }', m: ['all', '1', 'no'] },
    { tag: 'SOLUTION', n: 'Own iterator', h: 'A correct iterator: the contract in four rules',
      p: ['Inside `RingBuffer<T>`: `return new Iterator<T>() { private int i = 0; public boolean hasNext() { return i < size; } public T next() { if (!hasNext()) throw new NoSuchElementException(); return items[(head + i++) % items.length]; } };`. The anonymous class reads the fields of the enclosing buffer and has its own `i`.',
        'The contract: **(1)** `hasNext()` changes nothing, even if it is called five times. **(2)** `next()` works without a preceding `hasNext()`. **(3)** At the end `next()` throws `NoSuchElementException`, not `null` and not `ArrayIndexOutOfBoundsException`. **(4)** `remove()` either works or throws `UnsupportedOperationException`, which is the default. Interviewers test precisely the first three.'],
      c: ['warn', '`hasNext()` must be free of visible effects, and `next()` must not rely on it having been called.'], on: ['iterator', 'data'], o: { mem: { c: ['items [d, _, b, c]', 'head = 2, size = 3', 'i=0 → b', 'i=1 → c', 'i=2 → d'], hl: [2] } }, note: 'if (!hasNext()) throw new NoSuchElementException();', m: ['all', '1 per loop', 'no'] },
    { tag: 'SOLUTION', n: 'Look-ahead', h: 'Filters and unknown ends: fetch one element ahead',
      p: ['A filtering iterator cannot answer `hasNext()` by a comparison. Whether another even number follows is only known when one has been found. So it **looks ahead**: a field `nextItem` holds the found element, and a method `advance()` searches the following one. `hasNext()` asks if something is stored, `next()` hands it out and searches again.',
        'Two variants: search in the constructor and after every `next()` (eager by one), or only when `hasNext()` or `next()` asks (lazy). The lazy form matters if fetching is expensive or blocks. If `null` is a legal element, use a separate `boolean ready` in place of `nextItem != null`. The “peeking iterator” from interviews is the same idea with a public `peek()`.'],
      c: ['key', 'If the end is only known after searching, buffer one element.'], on: ['iterator'], o: { mem: { c: ['source: 1 3 4 7 8', 'buffer = 4', 'next() → 4, buffer = 8'], hl: [1] } }, note: 'public boolean hasNext() { while (!ready && src.hasNext()) { T t = src.next(); if (p.test(t)) { item = t; ready = true; } } return ready; }', m: ['1', '2 (wrapped)', 'no'] },
    { tag: 'SOLUTION', n: 'Trees', h: 'Walking a tree without recursion: the stack becomes state',
      p: ['Recursion is the natural way through a tree, yet an iterator has to **pause** after each element and continue later. So the call stack turns into a field. In-order for a binary tree: push all left children of the root; `next()` pops a node, then pushes the left path of its right child. Each node is pushed and popped once: O(1) on average, O(h) memory.',
        'This is LeetCode 173, *BST Iterator*, and also how `TreeMap` does it in principle, although that uses parent pointers in place of the stack. With a `Deque` as stack you get depth-first, with a queue breadth-first, and the client sees no difference. A structure can offer several walks: `tree.inOrder()` and `tree.levels()` each return an `Iterable`.'],
      c: ['tip', 'Recursion that must be able to pause: put its stack into a field of the iterator.'], on: ['iterator', 'data'], o: { mem: { c: ['stack: [2, 4]', 'next() → 2, push left path of 3', 'stack: [3, 4]'], hl: [0] } }, note: 'Node n = stack.pop(); pushLeft(n.right); return n.value;', m: ['O(height)', '1', 'no'] },
    { tag: 'CASE', n: 'Lazy pages', h: 'Pages, files, rows: the source is larger than the memory',
      p: ['An iterator does not need a collection behind it. A `PagedIterator` holds the current page; if it is used up and there is a next token, `hasNext()` loads the following page. The caller writes a simple loop over 50 000 orders, and at any moment only 100 are in memory. If the caller stops after ten, only one request was sent.',
        'JDBC’s `ResultSet` works like this, with `next()` meaning “move and tell if there is one”. `Files.lines(path)` and `BufferedReader.lines()` are lazy as well. They hold **resources**, which Iterator knows nothing about, since it has no `close()`. Provide an `AutoCloseable`, or a `Stream` with `onClose`, and use try-with-resources.'],
      c: ['warn', '`Iterator` has no `close()`. If a file or connection is behind it, make the class `AutoCloseable`.'], on: ['client', 'iterator', 'data'], note: 'try (Stream<String> lines = Files.lines(path)) { lines.filter(…).limit(10).forEach(…); }', m: ['1 page', '1', 'no'], hub: [['py', 'iterator-protocol'], ['sql', 'jdbc']] },
    { tag: 'PROBLEM', n: 'Changes', h: 'What if the collection changes during the walk?',
      p: ['`for (String s : list) if (s.isEmpty()) list.remove(s);` normally throws `ConcurrentModificationException`, with a **single** thread. `ArrayList` counts its structural changes in `modCount`; the iterator remembers the value and compares at each `next()`. This is **fail-fast**, and only best effort: if you remove the second-last element, `hasNext()` returns `false` and the last one is skipped without an error.',
        'The right ways: `it.remove()`, which updates the expected count, or `list.removeIf(String::isEmpty)`, which is shorter and O(n). Concurrent collections decide differently. `CopyOnWriteArrayList` iterates over a **snapshot**. `ConcurrentHashMap` is **weakly consistent**: never an exception, and changes may or may not be seen.'],
      table: [['Kind', 'Example', 'On change'], ['fail-fast', '`ArrayList`, `HashMap`', 'exception (best effort)'], ['snapshot', '`CopyOnWriteArrayList`', 'not visible'], ['weakly consistent', '`ConcurrentHashMap`', 'maybe visible']],
      c: ['warn', 'Remove through the iterator or with `removeIf`, never through the list inside for-each.'], bad: ['data'], on: ['iterator'], note: 'names.removeIf(String::isEmpty);', m: ['all', '1', 'no'] },
    { tag: 'CONCEPT', n: 'Internal', h: 'External and internal iteration',
      p: ['With an iterator the **client** controls the pace: it can stop, run two sequences side by side (merging sorted lists) or continue tomorrow. That is external iteration. With `list.forEach(x -> …)` or a stream, the **collection** controls it and calls your code. That is internal iteration: shorter, and the library may parallelise it or fuse several steps.',
        'Internal iteration cannot be left with `break`, a `return` in the lambda only ends that call, and checked exceptions do not fit. Streams help with `limit`, `takeWhile` and `findFirst`. A rule of thumb: transform and collect with a stream; loops with several exits, two sources or changes to variables with an iterator or for-each.'],
      c: ['key', 'External: the client pulls. Internal: the collection pushes.'], on: ['client', 'iterable'], v: 'Java 8', note: 'while (a.hasNext() && b.hasNext()) { … }   // two sources in step: external only', m: ['all', '1', 'no'] },
    { tag: 'BRIDGE', n: 'Streams', h: 'From Iterator to Stream and Spliterator',
      p: ['Behind each stream is a `Spliterator`: an iterator that can also **split**, so that several threads work on parts, and that reports characteristics such as `SIZED`, `SORTED`, `ORDERED`. `tryAdvance(action)` unites `hasNext` and `next` in one call. `Iterable` has a default `spliterator()`, which works but splits poorly and knows no size.',
        'So your own `Iterable` becomes a stream with `StreamSupport.stream(it.spliterator(), false)`. The way back is `stream.iterator()`. For generated sequences you often need no class at all: `Stream.iterate(1, x -> x * 2)` or `Stream.iterate(page, Page::hasNext, Page::next)`. Java has no `yield` for generators; an iterator with fields, or `mapMulti` and gatherers in streams, take that place.'],
      c: ['tip', '`StreamSupport.stream(iterable.spliterator(), false)` turns any `Iterable` into a stream.'], on: ['iterable', 'iterator'], v: 'Java 8', note: 'Stream.iterate(1, x -> x < 1000, x -> x * 2)   // three arguments: Java 9', m: ['1', '1', 'no'], hub: [['py', 'generators-deep']] },
    { tag: 'CONCEPT', n: 'Encapsulation', h: 'Return an iterable, not your list',
      p: ['A getter `List<Line> getLines()` that returns the internal list gives everyone the right to `clear()` it. If the class implements `Iterable<Line>` instead, callers can walk and nothing more. But notice that `return lines.iterator()` passes on the iterator of the `ArrayList`, whose `remove()` **works**: a caller can delete elements of your object through it.',
        'Safe variants: `List.copyOf(lines).iterator()` or `Collections.unmodifiableList(lines).iterator()`. In most business code `List.copyOf(lines)` as return value is the friendliest choice, since callers also want `size()` and `get()`. Implement `Iterable` yourself if the class really is a collection, or if the elements are produced lazily.'],
      c: ['warn', '`return list.iterator()` leaks `remove()`. Wrap the list in an unmodifiable view first.'], bad: ['client'], on: ['iterable'], note: 'public Iterator<Line> iterator() { return Collections.unmodifiableList(lines).iterator(); }', m: ['all', '1', 'no'] },
    { tag: 'TRADE-OFF', n: 'Vs others', h: 'Iterator and its relatives',
      p: ['**Composite** gives the tree, Iterator walks it. **Visitor** also goes through a structure, but the emphasis is on doing something different for each *type* of node; Iterator delivers elements of one type and leaves the action to the caller. A **Factory Method** is in play as well: `iterator()` is the hook through which each collection creates its fitting iterator.',
        'A filter or mapping iterator that wraps another is a **Decorator**, and a chain of them is a lazy pipeline, which is what streams are. In reactive programming the direction is reversed: `Iterator` pulls elements, an `Observer` or a `Flow.Subscriber` has them pushed, with `request(n)` to slow down the source.'],
      table: [['Pattern', 'Direction or purpose'], ['Iterator', 'client pulls the next element'], ['Observer / Flow', 'source pushes elements'], ['Visitor', 'operation per node type'], ['Decorator', 'filter or map wraps an iterator']],
      c: ['key', 'Iterator pulls, Observer pushes; `Flow` pushes on request.'], on: ['iterator'], note: 'pull: T next()   ·   push: void onNext(T item)', m: ['—', '—', '—'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Popular tasks and how they are checked',
      p: ['The list: peeking iterator, flatten a list of lists, zigzag over two lists, BST iterator, merge k sorted iterators (with a `PriorityQueue`), and “write a range that works in for-each”. For all of them the same tests are used: `hasNext()` twice in a row, `next()` without `hasNext()`, empty input, empty **inner** lists, and `next()` past the end.',
        'The typical error in *flatten* is `if` where `while` is required: `[[1], [], [], [2]]` has two empty lists one after another, so you must skip in a loop. Questions on theory are: why `Iterable` and `Iterator` are separate, what fail-fast means, `Iterator` against `ListIterator` (both directions, `set`, `add`) and the old `Enumeration`, which has no `remove`.'],
      c: ['tip', 'Skip empty inner lists with `while`, not `if`.'], on: ['client', 'iterator'], note: 'while (!inner.hasNext() && outer.hasNext()) inner = outer.next().iterator();', m: ['O(1)…O(k)', '1', 'no'] },
    { tag: 'RECAP', n: 'Rules', h: 'Iterator: the rules to remember',
      p: ['Implement `Iterable`, return a fresh iterator each time, keep the cursor in the iterator. `hasNext()` has no visible effect, `next()` throws `NoSuchElementException` at the end. Look one element ahead when the end is only found by searching.',
        'Before writing your own, check if `list.iterator()`, `Stream.iterate` or a stream pipeline is enough. Write one for real structures, for trees, and for sources that are loaded in pieces.'],
      table: [['Question', 'Answer'], ['Intent', 'sequential access, structure hidden'], ['Java types', '`Iterable` (thing), `Iterator` (walk)'], ['End', '`NoSuchElementException`'], ['Unknown end', 'buffer one element'], ['Tree', 'explicit stack'], ['Change during walk', '`it.remove()`, `removeIf`'], ['With resources', '`AutoCloseable` or `Stream`']],
      c: ['key', 'One structure, many walks, each with its own cursor.'], on: ['client', 'iterable', 'iterator', 'data'], note: 'for (T t : ring) …   for (T t : tree.inOrder()) …   for (Order o : client.allOrders()) …', m: ['1 page … all', '1 per loop', 'no'] },
  ],
  code: { title: 'JAVA', name: 'Rings.java', note: 'A ring buffer with a correct iterator, and a tree iterator with an explicit stack.', src: `import java.util.*;
import java.util.stream.*;

class RingBuffer<T> implements Iterable<T> {
    private final Object[] items; private int head, size;
    RingBuffer(int capacity) { items = new Object[capacity]; }
    void add(T t) {
        items[(head + size) % items.length] = t;
        if (size < items.length) size++; else head = (head + 1) % items.length;   // overwrite the oldest
    }
    @Override public Iterator<T> iterator() {
        return new Iterator<T>() {                       // a new cursor for every walk
            private int i = 0;
            public boolean hasNext() { return i < size; }
            @SuppressWarnings("unchecked") public T next() {
                if (!hasNext()) throw new NoSuchElementException();
                return (T) items[(head + i++) % items.length];
            }
        };
    }
}

class Tree implements Iterable<Integer> {
    private static class Node { int v; Node left, right; Node(int v) { this.v = v; } }
    private Node root;
    Tree add(int v) { root = add(root, v); return this; }
    private Node add(Node n, int v) {
        if (n == null) return new Node(v);
        if (v < n.v) n.left = add(n.left, v); else n.right = add(n.right, v);
        return n;
    }
    @Override public Iterator<Integer> iterator() {
        Deque<Node> stack = new ArrayDeque<>();          // the paused recursion
        pushLeft(stack, root);
        return new Iterator<Integer>() {
            public boolean hasNext() { return !stack.isEmpty(); }
            public Integer next() {
                if (stack.isEmpty()) throw new NoSuchElementException();
                Node n = stack.pop();
                pushLeft(stack, n.right);
                return n.v;
            }
        };
    }
    private static void pushLeft(Deque<Node> stack, Node n) { for (; n != null; n = n.left) stack.push(n); }
}

public class Rings {
    public static void main(String[] args) {
        RingBuffer<String> ring = new RingBuffer<>(3);
        for (String s : List.of("a", "b", "c", "d")) ring.add(s);
        for (String x : ring) {                          // nested loops: two independent cursors
            StringBuilder row = new StringBuilder(x + ":");
            for (String y : ring) row.append(' ').append(x).append(y);
            System.out.println(row);
        }
        Iterator<String> it = ring.iterator();
        it.hasNext(); it.hasNext();                      // asking twice moves nothing
        System.out.println(it.next() + it.next() + it.next() + " more: " + it.hasNext());
        try { it.next(); } catch (NoSuchElementException e) { System.out.println("NoSuchElementException"); }
        try { it.remove(); } catch (UnsupportedOperationException e) { System.out.println("remove unsupported"); }

        Tree tree = new Tree().add(4).add(2).add(6).add(1).add(3);
        for (int v : tree) System.out.print(v + " ");
        System.out.println();
        System.out.println(StreamSupport.stream(tree.spliterator(), false).filter(v -> v % 2 == 0).toList());
    }
}
`, out: `b: bb bc bd
c: cb cc cd
d: db dc dd
bcd more: false
NoSuchElementException
remove unsupported
1 2 3 4 6 
[2, 4, 6]` },
  codes: [{ title: 'JAVA', name: 'Pages.java', note: 'A lazy iterator over a paged source, and a filter iterator with look-ahead.', src: `import java.util.*;
import java.util.function.*;

record Page(List<Integer> items, String next) {}         // next == null: last page

class PagedIterator implements Iterator<Integer> {
    private final Function<String, Page> loader;
    private Iterator<Integer> current = Collections.emptyIterator();
    private String token = "p1";
    PagedIterator(Function<String, Page> loader) { this.loader = loader; }

    public boolean hasNext() {
        while (!current.hasNext() && token != null) {    // while: a page can be empty
            Page p = loader.apply(token);
            current = p.items().iterator();
            token = p.next();
        }
        return current.hasNext();
    }
    public Integer next() {
        if (!hasNext()) throw new NoSuchElementException();
        return current.next();
    }
}

class FilterIterator<T> implements Iterator<T> {
    private final Iterator<T> src; private final Predicate<T> test;
    private T item; private boolean ready;
    FilterIterator(Iterator<T> src, Predicate<T> test) { this.src = src; this.test = test; }
    public boolean hasNext() {
        while (!ready && src.hasNext()) {
            T t = src.next();
            if (test.test(t)) { item = t; ready = true; }
        }
        return ready;
    }
    public T next() {
        if (!hasNext()) throw new NoSuchElementException();
        ready = false;
        return item;
    }
}

public class Pages {
    public static void main(String[] args) {
        Map<String, Page> server = Map.of(
            "p1", new Page(List.of(1, 2, 3), "p2"),
            "p2", new Page(List.of(), "p3"),
            "p3", new Page(List.of(4, 5, 6), "p4"),
            "p4", new Page(List.of(7, 8), null));
        Function<String, Page> loader = t -> { System.out.println("  load " + t); return server.get(t); };

        Iterator<Integer> even = new FilterIterator<>(new PagedIterator(loader), n -> n % 2 == 0);
        System.out.println(even.next());
        System.out.println(even.next());
        System.out.println(even.next());
        System.out.println("stop here: page 4 was never requested");
        System.out.println("go on: " + even.hasNext() + " " + even.next() + " " + even.hasNext());

        List<String> names = new ArrayList<>(List.of("ana", "", "bo", ""));
        try { for (String s : names) if (s.isEmpty()) names.remove(s); }
        catch (ConcurrentModificationException e) { System.out.println("CME, list is now " + names); }
        names.removeIf(String::isEmpty);
        System.out.println(names);
    }
}
`, out: `  load p1
2
  load p2
  load p3
4
6
stop here: page 4 was never requested
  load p4
go on: true 8 false
CME, list is now [ana, bo, ]
[ana, bo]` }],
  quiz: [['Why are `Iterable` and `Iterator` two types?', ['For historical reasons only', 'One structure can have several walks at once, each with its own position', 'Because interfaces may have one method only'], 1, 'Nested for-each loops rely on it.'], ['What must `next()` do at the end?', ['Return null', 'Start again', 'Throw NoSuchElementException'], 2, 'That is the contract of Iterator.'], ['When does an iterator need to look ahead?', ['When it filters and the end is only found by searching', 'Always', 'When the source is an array'], 0, 'hasNext can answer only after the next match has been found.']],
  cheat: ['Intent: sequential access without exposing the structure.', '`Iterable` = thing, `Iterator` = one walk; new iterator per call.', 'Contract: `hasNext()` harmless, `next()` works alone, end → `NoSuchElementException`.', 'Filter / unknown end: buffer one element (`ready` flag, `while` loop).', 'Tree: explicit stack; BFS: queue. Pages: load in `hasNext()`.', 'Fail-fast (`modCount`), snapshot (`CopyOnWrite…`), weakly consistent (CHM).', 'Change while walking: `it.remove()` or `removeIf`.', '`StreamSupport.stream(iterable.spliterator(), false)`; no `close()` in Iterator.'],
}),
'dp-mediator': lesson({
  min: 20,
  learn: ['State the intent of Mediator and name its roles', 'Turn a web of n × (n − 1) references into a star', 'Write a mediator with typed methods and one with typed events', 'Avoid update loops, god mediators and deadlocks', 'Recognise mediators in Spring, in executors and in saga orchestrators', 'Tell Mediator apart from Observer and Facade'],
  met: ['Links for 5 parts', 'Classes a part knows', 'Place of the rules'],
  boxes: [['a', 'Colleague A', 'user', 'knows the mediator'], ['med', 'Mediator', 'route', 'holds the rules'], ['b', 'Colleague B', 'user', 'knows the mediator'], ['c', 'Colleague C', 'user', 'knows the mediator']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'RULES', c: ['A changed → update B', 'B empty → disable C'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'What if every object has to know every other one?',
      p: ['A booking form: if the user picks a country, the list of cities changes; if the trip is one-way, the return date is disabled; if anything is missing, the button is grey. In the first version the country box calls the city box, which calls the button, which asks the date field. With five parts there are up to 5 × 4 = 20 directed references, and none of the parts can be used in another form.',
        '**Mediator** puts one object in the middle. The parts report to it what has happened to them, and it decides what follows for the others. The web becomes a star. The common picture is the airport tower: pilots do not negotiate the runway with each other, they talk to the tower.'],
      c: ['key', 'Objects do not call each other; they talk to a mediator that knows the rules of cooperation.'], bad: ['a', 'b', 'c'], dim: ['med'], f: [['a', 'b', 'bad', 'calls'], ['b', 'c', 'bad', 'calls']], note: 'cityBox.reload(country); button.setEnabled(dateField.isValid() && cityBox.hasValue());   // inside countryBox', m: ['up to 20', 'all others', 'everywhere'], hub: [['py', 'dp-mediator'], ['sys', 'behavioral-patterns']] },
    { tag: 'THEORY', n: 'Roles', h: 'Theory: mediator, concrete mediator, colleagues',
      p: ['The definition: *define an object that encapsulates how a set of objects interact; it promotes loose coupling by keeping objects from referring to each other explicitly*. The **mediator** interface is what the parts see. The **concrete mediator** knows the parts and holds the rules. The **colleagues** do their own work and know only the mediator interface.',
        'Communication goes in both directions, which is the mark of this pattern: a colleague tells the mediator “my value has changed”, and the mediator calls methods on other colleagues. What was hidden in twenty places, namely *how the parts work together*, is now a class with a name that can be read and tested.'],
      c: ['key', 'The interaction itself becomes an object.'], on: ['a', 'med', 'b', 'c'], f: [['a', 'med', 'good', 'changed(this)'], ['med', 'b', 'good', 'update'], ['med', 'c', 'good', 'enable']], note: 'interface FormMediator { void changed(Field source); }', m: ['5 (star)', '1', 'mediator'] },
    { tag: 'CONCEPT', n: 'The numbers', h: 'n × (n − 1) links against n',
      p: ['With 5 parts a full web has 20 directed links, with 10 parts 90, with 20 parts 380. In a star it is n: 5, 10, 20. More important than the number is the effect of a change. If a new part joins the web, all the affected parts must be edited. If it joins the star, a rule is added in **one** place.',
        'The complexity does not vanish, though: it **moves** into the mediator. The rules have to be somewhere. The gain is that they are together, and the parts are free of them. If your parts hardly interact, because three of them have two relations, direct references are simpler, and a mediator would only be an additional stop.'],
      table: [['Parts', 'Web', 'Star'], ['3', '6', '3'], ['5', '20', '5'], ['10', '90', '10'], ['20', '380', '20']],
      c: ['tip', 'A mediator does not remove complexity, it gathers it in one readable place.'], on: ['med'], note: 'web: n·(n−1)   ·   star: n', m: ['20 → 5', '1', 'mediator'] },
    { tag: 'SOLUTION', n: 'Chat room', h: 'The smallest example: a chat room',
      p: ['`class ChatRoom { private final Map<String, User> users = new LinkedHashMap<>(); void join(User u) {…} void send(String from, String to, String text) {…} }`. A `User` has a reference to the room and calls `room.send(name, "bo", "hi")`. It does not know the other users, not even whether “bo” is online.',
        'In the middle there is now a good place for all that concerns *everybody*: is the sender blocked, is the message too long, is it to be logged, who gets broadcasts? None of the users have to know these rules. In a web each user would need to implement them, and one of them would forget the block list.'],
      c: ['key', 'Rules that concern several parties (block lists, limits, logs) belong in the mediator.'], on: ['a', 'med', 'b'], f: [['a', 'med', 'good', 'send("bo", …)'], ['med', 'b', 'good', 'receive(…)']], o: { mem: { c: ['ana.send("bo", "hi")', 'room: is bo here? is ana blocked?', 'bo.receive("ana", "hi")'], hl: [1] } }, note: 'room.send("ana", "bo", "hi");', m: ['3', '1', 'ChatRoom'] },
    { tag: 'SOLUTION', n: 'Dialog', h: 'The example from the book: a dialog with dependent fields',
      p: ['Each field calls `mediator.changed(this)` after its value has changed. The dialog implements `FormMediator` and holds the fields: `if (source == country) city.setOptions(citiesOf(country.value())); submit.setEnabled(country.isSet() && city.isSet());`. The fields know nothing of countries or buttons and thus can be reused in any form.',
        'Better than a chain of `if (source == …)` are **named methods** such as `countrySelected(String code)`, or small typed events. The compiler then checks the data, and the reader sees at once what can happen. A single method `notify(Object sender, String event)`, as many tutorials show it, moves all errors to run time.'],
      c: ['warn', '`notify(Object sender, String event)` is untyped. Prefer named methods or sealed event types.'], on: ['a', 'med', 'b', 'c'], f: [['a', 'med', 'good', 'countrySelected'], ['med', 'b', 'good', 'setOptions'], ['med', 'c', 'good', 'setEnabled']], note: 'void countrySelected(String code) { city.setOptions(citiesOf(code)); refreshSubmit(); }', m: ['4', '1', 'dialog class'] },
    { tag: 'SOLUTION', n: 'Typed events', h: 'Sealed events instead of strings',
      p: ['`sealed interface FormEvent permits CountryChosen, CityChosen, TripTypeChanged {}` and in the mediator one method `on(FormEvent e)` with `switch (e) { case CountryChosen(String code) -> …; case CityChosen(String name) -> …; case TripTypeChanged(boolean oneWay) -> …; }`. The list of the events is the complete list of what can happen in this form.',
        'If someone adds an event, the compiler shows that the mediator does not deal with it yet. Colleagues no longer need a mediator interface of their own; a `Consumer<FormEvent>` is enough: `new CountryBox(this::on)`. In a test you pass `events::add` and check what the box reports, with no mediator at all.'],
      c: ['tip', 'A colleague that only gets a `Consumer<Event>` can be tested with `list::add`.'], on: ['a', 'med'], v: 'Java 21', f: [['a', 'med', 'good', 'CountryChosen("DE")']], note: 'new CountryBox(mediator::on)   ·   test: new CountryBox(events::add)', m: ['4', '0 (a Consumer)', 'one switch'] },
    { tag: 'PROBLEM', n: 'Loops', h: 'The endless echo: a change triggers a change triggers …',
      p: ['A currency converter: if euros change, the mediator sets dollars; the dollar field reports a change, so the mediator sets euros, and so on until the `StackOverflowError`. Or, more unpleasant, the values wander by a cent because of rounding at each round. Every mediator with fields that depend on each other has this problem.',
        'Three remedies. A setter reports only if the value is **really different**: `if (Objects.equals(value, v)) return;`. Or the fields have two ways in: `userInput(v)` reports, `show(v)` does not. This is the cleanest. Or the mediator sets a flag `updating` in a `try/finally` and ignores reports in the meantime. The flag works but hides real changes as well, so it is the last choice.'],
      c: ['warn', 'Separate “the user changed it” from “the mediator set it”, otherwise updates run in circles.'], bad: ['a', 'med', 'b'], f: [['a', 'med', 'bad', 'changed'], ['med', 'b', 'bad', 'set → changed']], o: { mem: { c: ['eur=10 → usd=11', 'usd changed → eur=10', 'eur changed → …'], hl: [2] } }, note: 'void userInput(V v) { value = v; report.accept(v); }   void show(V v) { value = v; }', m: ['2', '1', 'mediator'] },
    { tag: 'CASE', n: 'Spring', h: 'Mediators in Spring and in the JDK',
      p: ['`DispatcherServlet` coordinates handler mappings, adapters, exception resolvers and view resolvers; none of these know the others. `ApplicationEventMulticaster` stands between publishers and listeners, and because the listeners are not known to the publisher this is a blend with Observer. A Swing or Android controller that ties the widgets together is the original example.',
        'In the JDK an `ExecutorService` stands between those who submit tasks and the worker threads, and `Phaser` or `CyclicBarrier` coordinate threads that do not know each other. The .NET library MediatR has made the name popular for something narrower: a **command bus** that finds one handler per request. In interviews say which one you mean.'],
      c: ['key', '`DispatcherServlet` coordinates mappings, adapters and resolvers that do not know each other.'], on: ['a', 'med', 'b', 'c'], note: 'DispatcherServlet: HandlerMapping → HandlerAdapter → HandlerExceptionResolver → ViewResolver', m: ['star', '1', 'framework'] },
    { tag: 'BRIDGE', n: 'Orchestration', h: 'The same idea between services: the orchestrator',
      p: ['Order, payment, stock and shipping are four services. In **choreography** each listens to events of the others: no centre, but nobody can tell you the state of order 4711, and the process is spread over four repositories. In **orchestration** a saga orchestrator sends commands, waits for replies and triggers compensations. That is a mediator with persistent state.',
        'The considerations are the same as in memory. The process can be read in one place, the services stay ignorant of each other, but the orchestrator may become a bottleneck or attract business rules that belong in the services. Short processes with two or three steps manage well with events; long ones with compensation, deadlines and people involved want an orchestrator.'],
      c: ['key', 'Orchestration = mediator between services. Choreography = observers without a centre.'], on: ['med', 'a', 'b', 'c'], f: [['med', 'a', 'good', 'ReserveStock'], ['med', 'b', 'good', 'ChargeCard'], ['med', 'c', 'good', 'Ship']], note: 'on(PaymentFailed e) → send(new ReleaseStock(e.orderId()));', m: ['4', '1', 'orchestrator'], hub: [['kafka', 'sagas'], ['sys', 'sagas-outbox']] },
    { tag: 'PROBLEM', n: 'God object', h: 'When the mediator knows and does everything',
      p: ['The typical decline: each new rule lands in the mediator, after two years it has 3 000 lines, and all colleagues are mere data holders. The coupling is back, only in another form: everything depends on one class that everyone edits. The book itself names this as the main disadvantage of the pattern.',
        'Countermeasures: **one mediator per interaction**, for example one per dialog or per process, and not one for the whole application. What concerns only one part stays in that part: whether a date is valid is known by the date field. The mediator contains sentences like “when A, then B”, not calculations. If a rule needs more than three lines, call a domain class.'],
      c: ['warn', 'A mediator contains “when this, then that”, not business calculations.'], bad: ['med'], dim: ['a', 'b', 'c'], note: 'BookingMediator, PaymentMediator …   not: ApplicationMediator', m: ['star', '1', '3 000 lines'] },
    { tag: 'CONCEPT', n: 'Threads', h: 'Mediator and threads: do not call out while holding a lock',
      p: ['A chat server with one thread per user calls the mediator in parallel. `synchronized` on all methods makes the map safe, but if `send` calls `user.receive(…)` while holding the lock, a slow receiver blocks the entire room. Should `receive` take a lock of its own and call back into the room, two threads can wait for each other forever.',
        'The standard remedy: under the lock only determine **who** is to be informed (copy the list), then release the lock and call. `ConcurrentHashMap` or `CopyOnWriteArrayList` does the copying for you. Alternatively give the mediator a queue and a single thread, as every UI event loop does: then rules run one after another and need no locks at all.'],
      c: ['warn', 'Never call a colleague while holding the mediator’s lock: copy the receivers, unlock, call.'], bad: ['med'], on: ['a', 'b'], note: 'List<User> targets; synchronized (this) { targets = List.copyOf(users.values()); } targets.forEach(u -> u.receive(m));', m: ['star', '1', '1 thread or copy'] },
    { tag: 'TRADE-OFF', n: 'Vs others', h: 'Mediator, Observer, Facade',
      p: ['**Observer** distributes a message: one subject, many listeners, and the subject does not care what they do. **Mediator** contains the logic of the cooperation: it knows *which* colleague must do *what*. The two are often combined, in that colleagues are observed by the mediator. The test question: is there a rule in the centre, or just a list of receivers?',
        '**Facade** also stands before several classes, but in one direction only. The client calls the facade, the facade calls the subsystem, and the subsystem does not know that a facade exists. With a mediator the colleagues know it and report to it. And a **message broker** such as Kafka only transports; it is not a mediator in the sense of the pattern, as it has no rules about the content.'],
      table: [['', 'Mediator', 'Observer', 'Facade'], ['Direction', 'both ways', 'subject → listeners', 'client → subsystem'], ['Parts know the centre', 'yes', 'listeners register', 'no'], ['Centre holds', 'cooperation rules', 'a list', 'a simple entry']],
      c: ['key', 'Rules in the centre: Mediator. Only a list of receivers: Observer. One-way entry: Facade.'], on: ['med'], note: 'does the subsystem know the centre?  yes → Mediator   no → Facade', m: ['—', '—', '—'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Chat room, tower, and the follow-up questions',
      p: ['You will usually be asked for a chat room or an airport tower. Sketch the web first with its n × (n − 1) links, then the star, then the code with an interface, so that colleagues can be tested with a fake. For the tower: planes request the runway, the tower grants it to one and keeps the rest in a queue; when the plane reports “runway clear”, the next one gets it.',
        'Follow-ups: *difference to Observer and Facade?* *How do you prevent the god class?* *What if the mediator fails?* In one process it fails together with everything else; between services it must be replicated and must store its state. *How do colleagues get to the mediator?* Through the constructor, or they register; a static singleton would spoil the tests.'],
      c: ['tip', 'Pass the mediator into the constructor; do not fetch it from a static singleton.'], on: ['a', 'med', 'b', 'c'], note: 'interface Tower { boolean requestLanding(Plane p); void runwayClear(Plane p); }', m: ['star', '1', 'tower'] },
    { tag: 'RECAP', n: 'Rules', h: 'Mediator: the rules to remember',
      p: ['Use a mediator if several objects depend on one another in many ways and the rules of their cooperation change. Colleagues know only an interface or a `Consumer` of typed events, the mediator knows the colleagues. Separate user input from updates by the mediator, and call nobody while holding a lock.',
        'One mediator per interaction, and small. If only one object informs others, Observer is enough; if you merely want an easy entry, Facade.'],
      table: [['Question', 'Answer'], ['Intent', 'encapsulate how objects interact'], ['Effect', 'n × (n − 1) links → n'], ['Events', 'named methods or sealed types'], ['Danger', 'god object, update loops'], ['Spring / JDK', '`DispatcherServlet`, `ExecutorService`'], ['Between services', 'saga orchestrator'], ['Vs Facade', 'colleagues know the mediator']],
      c: ['key', 'Parts say what happened; the mediator says what follows.'], on: ['a', 'med', 'b', 'c'], note: 'colleague → mediator: “this happened”   ·   mediator → colleague: “do that”', m: ['5', '1', 'mediator'] },
  ],
  code: { title: 'JAVA', name: 'BookingForm.java', note: 'A form whose fields do not know each other. Sealed events, and no echo.', src: `import java.util.*;
import java.util.function.*;

sealed interface FormEvent permits CountryChosen, CityChosen, OneWay {}
record CountryChosen(String code) implements FormEvent {}
record CityChosen(String name) implements FormEvent {}
record OneWay(boolean on) implements FormEvent {}

class Choice {                                              // colleague: knows only a Consumer
    private final Function<String, FormEvent> event; private final Consumer<FormEvent> report;
    private List<String> options = List.of(); private String value;
    Choice(Function<String, FormEvent> event, Consumer<FormEvent> report) { this.event = event; this.report = report; }
    void userPicks(String v) {                              // reports
        if (!options.contains(v)) throw new IllegalArgumentException(v + " not in " + options);
        value = v;
        report.accept(event.apply(v));
    }
    void show(List<String> newOptions) { options = newOptions; value = null; }   // does not report
    String value() { return value; }
    List<String> options() { return options; }
}
class Button { boolean enabled; }

class BookingMediator {
    private static final Map<String, List<String>> CITIES =
            Map.of("DE", List.of("Berlin", "Bonn"), "IN", List.of("Pune", "Delhi"));
    final Choice country = new Choice(CountryChosen::new, this::on);
    final Choice city = new Choice(CityChosen::new, this::on);
    final Button submit = new Button();
    boolean returnDateEnabled = true;

    BookingMediator() { country.show(List.of("DE", "IN")); }

    void on(FormEvent e) {                                  // all rules of the form
        switch (e) {
            case CountryChosen(String code) -> city.show(CITIES.get(code));
            case CityChosen(String name) -> { }
            case OneWay(boolean on) -> returnDateEnabled = !on;
        }
        submit.enabled = country.value() != null && city.value() != null;
    }
}

public class BookingForm {
    static void print(String step, BookingMediator m) {
        System.out.printf("%-12s country=%s city=%s options=%s return=%s submit=%s%n", step, m.country.value(),
                m.city.value(), m.city.options(), m.returnDateEnabled, m.submit.enabled);
    }
    public static void main(String[] args) {
        BookingMediator m = new BookingMediator();
        print("start", m);
        m.country.userPicks("DE"); print("DE", m);
        m.city.userPicks("Bonn");  print("Bonn", m);
        m.country.userPicks("IN"); print("IN", m);          // the old city is gone, submit is off again
        m.on(new OneWay(true));    print("one way", m);
        try { m.city.userPicks("Bonn"); }
        catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }

        List<FormEvent> seen = new ArrayList<>();           // a colleague tested without the mediator
        Choice alone = new Choice(CityChosen::new, seen::add);
        alone.show(List.of("Rome"));
        alone.userPicks("Rome");
        System.out.println(seen);
    }
}
`, out: `start        country=null city=null options=[] return=true submit=false
DE           country=DE city=null options=[Berlin, Bonn] return=true submit=false
Bonn         country=DE city=Bonn options=[Berlin, Bonn] return=true submit=true
IN           country=IN city=null options=[Pune, Delhi] return=true submit=false
one way      country=IN city=null options=[Pune, Delhi] return=false submit=false
Bonn not in [Pune, Delhi]
[CityChosen[name=Rome]]` },
  codes: [{ title: 'JAVA', name: 'Airport.java', note: 'The tower: planes never talk to each other, and the waiting rule lives in one place.', src: `import java.util.*;

interface Tower { void requestLanding(Plane p); void runwayClear(Plane p); }

class Plane {
    final String id; final boolean emergency; private final Tower tower;
    Plane(String id, boolean emergency, Tower tower) { this.id = id; this.emergency = emergency; this.tower = tower; }
    void approach() { System.out.println(id + ": request landing"); tower.requestLanding(this); }
    void land() { System.out.println(id + ": landing"); }
    void hold(int position) { System.out.println(id + ": holding, position " + position); }
    void taxiOff() { System.out.println(id + ": runway clear"); tower.runwayClear(this); }
}

class OneRunwayTower implements Tower {
    private final Deque<Plane> waiting = new ArrayDeque<>();
    private Plane onRunway;

    public void requestLanding(Plane p) {
        if (onRunway == null) { onRunway = p; p.land(); return; }
        if (p.emergency) waiting.addFirst(p); else waiting.addLast(p);     // the rule, in one place
        p.hold(p.emergency ? 1 : waiting.size());
    }
    public void runwayClear(Plane p) {
        if (p != onRunway) throw new IllegalStateException(p.id + " is not on the runway");
        onRunway = waiting.pollFirst();
        if (onRunway != null) onRunway.land();
    }
}

public class Airport {
    public static void main(String[] args) {
        Tower tower = new OneRunwayTower();
        Plane a = new Plane("LH1", false, tower), b = new Plane("AI2", false, tower), c = new Plane("BA3", true, tower);
        a.approach();
        b.approach();
        c.approach();
        a.taxiOff();
        c.taxiOff();
        try { a.taxiOff(); }
        catch (IllegalStateException e) { System.out.println("refused: " + e.getMessage()); }
        b.taxiOff();
    }
}
`, out: `LH1: request landing
LH1: landing
AI2: request landing
AI2: holding, position 1
BA3: request landing
BA3: holding, position 1
LH1: runway clear
BA3: landing
BA3: runway clear
AI2: landing
LH1: runway clear
refused: LH1 is not on the runway
AI2: runway clear` }],
  quiz: [['What does a colleague know in this pattern?', ['All other colleagues', 'Only the mediator (or an event consumer)', 'Nothing, not even the mediator'], 1, 'The mediator is the only link.'], ['How does Mediator differ from Facade?', ['Colleagues know the mediator and report to it', 'A facade holds more rules', 'There is no difference'], 0, 'A facade works in one direction and the subsystem does not know it.'], ['Two fields update each other in an endless loop. What is the cleanest remedy?', ['A longer stack', 'Catching the error', 'Separate user input (reports) from updates by the mediator (silent)'], 2, 'Then an update by the mediator triggers no new report.']],
  cheat: ['Intent: encapsulate how a set of objects interact.', 'Web n × (n − 1) links → star with n; complexity moves, it does not vanish.', 'Colleague reports “what happened”, mediator decides “what follows”.', 'Typed: named methods or sealed events, not `notify(Object, String)`.', 'No echo: `userInput()` reports, `show()` is silent.', 'One mediator per interaction; no calculations inside (god object).', 'Threads: copy receivers under the lock, call outside, or a single event loop.', 'Mediator = rules, Observer = list of receivers, Facade = one-way entry; saga orchestrator = mediator between services.'],
}),
'dp-memento': lesson({
  min: 20,
  learn: ['State the intent of Memento and name originator, memento and caretaker', 'Keep the snapshot opaque with nested classes or a narrow interface', 'Avoid the shallow-copy bug in snapshots', 'Limit memory with immutable state, deltas and a bounded history', 'Restore safely after an error and persist snapshots with a version', 'Compare Memento with Command, Prototype and event sourcing'],
  met: ['Snapshots', 'Caretaker sees', 'Memory per step'],
  boxes: [['orig', 'Originator', 'doc', 'save(), restore(m)'], ['mem2', 'Memento', 'lock', 'opaque snapshot'], ['care', 'Caretaker', 'folder', 'keeps, never opens'], ['client', 'Client', 'user', 'edit, undo']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'STATE', c: ['editor: "Hello", cursor 5', 'history: [ ]'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How do you save an object’s state without opening the object?',
      p: ['A drawing program needs undo. The first idea: the history class reads all fields of the drawing with getters, stores them, and later writes them back with setters. For this the drawing needs a public setter for *everything*, including things that nobody outside should touch. Each new field has to be added in the history too, and if it is forgotten, undo restores half of a state.',
        '**Memento** turns it round. The object creates its own snapshot and can restore itself from it. The history stores the snapshot like a sealed envelope: it knows when it was made and its order in the stack, but not what is inside. Encapsulation is preserved, and the knowledge of the fields stays in one class.'],
      c: ['key', 'The object writes its own snapshot; whoever keeps it cannot look inside.'], bad: ['care'], dim: ['mem2'], f: [['care', 'orig', 'bad', 'getX, setX, …']], note: 'history.save(d.getShapes(), d.getZoom(), d.getSelection() /* , forgotten: layer */);', m: ['1', 'everything', 'all fields'], hub: [['py', 'dp-memento'], ['sys', 'behavioral-patterns']] },
    { tag: 'THEORY', n: 'Roles', h: 'Theory: originator, memento, caretaker',
      p: ['The definition: *without violating encapsulation, capture and externalize an object’s internal state so that the object can be restored to this state later*. The **originator** (editor, game, account) has `save()` and `restore(memento)`. The **memento** is an immutable value with the saved state. The **caretaker** (history, checkpoint manager) keeps mementos and decides when to save and when to go back.',
        'The memento has two faces. For the originator it has a **wide** interface: all the saved fields. For everyone else it is **narrow**: at most a time and a label for the list. In C++ this is done with `friend`; in Java with a nested class whose members are private, for the outer class may read them and other classes may not.'],
      c: ['key', 'Wide interface for the originator, narrow one for the caretaker.'], on: ['orig', 'mem2', 'care'], f: [['orig', 'mem2', 'good', 'save()'], ['mem2', 'care', 'good', 'stored'], ['care', 'orig', 'good', 'restore(m)']], note: 'Memento m = editor.save();  …  editor.restore(m);', m: ['1…n', 'time, label', 'the state'] },
    { tag: 'SOLUTION', n: 'Nested class', h: 'The Java form: a nested class with private members',
      p: ['`final class Editor { private String text = ""; private int cursor; static final class Snapshot { private final String text; private final int cursor; private Snapshot(String t, int c) {…} } Snapshot save() { return new Snapshot(text, cursor); } void restore(Snapshot s) { text = s.text; cursor = s.cursor; } }`. The enclosing class may access private members of its nested class; no other can.',
        'The caretaker can declare variables of type `Editor.Snapshot`, put them on a stack and return them. It can neither read `text` nor create a snapshot itself, since the constructor is private. Use `static`, otherwise each snapshot holds a hidden reference to its editor. And `final` fields: a snapshot that can still change is not a snapshot.'],
      c: ['tip', '`static final class` with a private constructor and private final fields: opaque for all others.'], on: ['orig', 'mem2'], o: { mem: { c: ['Snapshot#1 { text "Hello", cursor 5 }', 'history: [Snapshot#1]', 'history: s.text → compile error'], hl: [2] } }, note: 'Deque<Editor.Snapshot> history = new ArrayDeque<>();   // stores, cannot read', m: ['1…n', 'nothing', '2 fields'] },
    { tag: 'CONCEPT', n: 'Records', h: 'Records, and the narrow interface',
      p: ['A record is a natural snapshot: immutable, short, with `equals` for tests. Its accessors are public, however, and a private nested record cannot appear usefully in the signature of a public method. The solution is a narrow interface: `interface Snapshot { Instant takenAt(); }` is public, `private record State(String text, int cursor, Instant takenAt) implements Snapshot` stays hidden, and `restore(Snapshot s)` takes it apart with `if (s instanceof State(var t, var c, var at))`.',
        'Many projects do not need the secrecy. If the state consists of harmless values, a public record `EditorState` is fine, and you gain easy tests, JSON and debugging output. Ask what could go wrong if someone reads the snapshot. With passwords, prices or invariants the answer differs from that for a cursor position.'],
      c: ['tip', 'Public narrow interface + private record = opaque memento with little code.'], on: ['mem2'], v: 'Java 21', note: 'public interface Snapshot { Instant takenAt(); }   private record State(…) implements Snapshot {}', m: ['1…n', 'takenAt', '3 fields'] },
    { tag: 'PROBLEM', n: 'Shallow copy', h: 'The classic bug: the snapshot shares the live list',
      p: ['`new Snapshot(items)` saves the **reference** to the list. The user adds an item, and the snapshot “changes” too, as it is the same list. Undo then does nothing, and no exception reports it. The same mistake happens on the way back: after `items = s.items` the editor works on the snapshot’s list and destroys it with the next edit, so that a second undo to the same point fails.',
        'Copy in **both** directions: `List.copyOf(items)` when saving, `new ArrayList<>(s.items)` when restoring. This is enough if the elements are immutable. With mutable elements (`Shape` with setters) you must copy these as well, that is a deep copy, or better: make the elements records. Test: save, change, restore, change again, restore again.'],
      c: ['warn', 'Copy when saving and when restoring. One of the two is forgotten in most first versions.'], bad: ['mem2'], on: ['orig'], o: { mem: { c: ['snapshot.items ──┐', 'editor.items ──→ ArrayList#1 [a, b, c]', 'undo → still [a, b, c]'], hl: [2] } }, note: 'save: List.copyOf(items)   ·   restore: items = new ArrayList<>(s.items);', m: ['1', 'nothing', 'a reference (bug)'] },
    { tag: 'SOLUTION', n: 'History', h: 'The caretaker: undo and redo with snapshots',
      p: ['With snapshots, the usual form is to save **before** each change: `undo.push(editor.save()); redo.clear(); editor.type("x");`. `undo()` then needs three steps: push the **current** state on redo, pop from undo, restore. Whoever forgets the first step has no redo, because the newest state was never saved anywhere.',
        'An alternative is one list of states with an index: `states = [s0, s1, s2]`, `pos = 2`. Undo is `restore(states.get(--pos))`, redo is `restore(states.get(++pos))`, and a new change deletes everything after `pos`. This is easier to get right and is what browsers do with their history. In both cases a new change removes the redo part.'],
      c: ['key', 'Before restoring for an undo, save the present state for redo.'], on: ['care', 'orig'], f: [['care', 'orig', 'good', 'restore(s1)']], o: { mem: { c: ['s0 ""', 's1 "Hello"', 's2 "Hello World"', 'pos = 1'], hl: [1] } }, note: 'boolean undo() { if (pos == 0) return false; editor.restore(states.get(--pos)); return true; }', m: ['3', 'an index', 'the state'] },
    { tag: 'CONCEPT', n: 'Memory', h: 'What do a thousand snapshots cost?',
      p: ['A document of 1 MB with a snapshot per keystroke: after 1 000 characters 1 GB. Four remedies. **Limit** the history (`removeLast()` beyond 100 entries). **Group** changes: a snapshot per word or per pause, as real editors do. **Deltas**: store only the changed region, which leads to Command. Or write old snapshots compressed to disk.',
        'The most elegant is **immutable state with sharing**. If the document is a list of immutable paragraphs, a snapshot copies only the list of references, say 8 kB for 2 000 paragraphs, and all unchanged paragraphs are shared by all versions. Persistent data structures go further and copy just O(log n) nodes per change. Then `save()` is nothing more than keeping a reference.'],
      table: [['Technique', 'Cost per step'], ['full copy', 'whole state'], ['immutable parts, shared', 'references only'], ['delta / command', 'the change'], ['grouping', 'fewer steps']],
      c: ['key', 'With an immutable state, a snapshot is just a reference to the old version.'], on: ['mem2', 'care'], o: { mem: { c: ['v1 → [P1, P2, P3]', 'v2 → [P1, P2b, P3]', 'P1 and P3 exist once'], hl: [2] } }, note: 'record Doc(List<Paragraph> paragraphs) {}   // every edit returns a new Doc', m: ['1 000', 'nothing', 'refs, not 1 MB'] },
    { tag: 'SOLUTION', n: 'Rollback', h: 'All or nothing in memory: snapshot, try, restore',
      p: ['Undo is not the only use. An operation in several steps that may fail in the middle would leave the object half changed. `var before = account.save(); try { step1(); step2(); step3(); } catch (RuntimeException e) { account.restore(before); throw e; }` gives **atomicity in memory**. In *Effective Java* this is one of the ways to failure atomicity.',
        'Usually cheaper: work on a copy and swap it in at the end, or check everything first and then change. And be aware of the limits: a mail that has been sent or a row in the database is not brought back by a memento. For the database there is the transaction, which has **savepoints**, themselves a kind of memento.'],
      c: ['warn', 'A memento restores memory, not the outside world: mails and payments remain.'], on: ['orig', 'mem2'], f: [['mem2', 'orig', 'good', 'restore']], note: 'Savepoint sp = con.setSavepoint(); try { … } catch (SQLException e) { con.rollback(sp); }', m: ['1', 'nothing', 'the state'], hub: [['sql', 'jdbc']] },
    { tag: 'CASE', n: 'JDK & Spring', h: 'Mementos in the JDK, Spring and tools',
      p: ['Every serialised object is a memento on disk: `writeObject` saves the private state without getters. `javax.swing.undo.StateEdit` stores the state before and after an edit. JDBC’s `Savepoint` and Spring’s `TransactionStatus.createSavepoint()` are opaque tokens: you get one, keep it and give it back, without seeing what is inside.',
        'Spring Batch writes an `ExecutionContext` after each chunk, so that a job of a million rows continues at row 640 000 after a crash. Spring Web Flow and JSF store the state of a view to restore it on *Back*. Outside Java: virtual machine snapshots, saved games, `git stash`. As soon as you hear “checkpoint”, “snapshot” or “savepoint”, think of this pattern.'],
      c: ['key', 'A `Savepoint` is a perfect memento: an opaque token that only the connection understands.'], on: ['orig', 'mem2', 'care'], note: 'executionContext.putLong("row", 640_000);   // Spring Batch: restart from here', m: ['1 per chunk', 'a token', 'position'] },
    { tag: 'CONCEPT', n: 'Persisting', h: 'Snapshots on disk: versions, checks, secrets',
      p: ['If a snapshot outlives the program, it becomes a **file format**. The class will change, the old files remain. Write a version number into it and keep a converter for old versions. Prefer JSON or another open format to Java serialisation, which ties the file to class names and opens a security hole when reading foreign data.',
        'Check when restoring, as with any input: is the cursor within the text, is the balance consistent? A saved game that the player has edited is untrusted. And think about what is in it: a snapshot of a session with a token or a card number in a log directory is a data leak. Leave out what can be recomputed or must not be stored, such as caches and connections.'],
      c: ['warn', 'A stored snapshot is a file format: give it a version and validate it when reading.'], on: ['mem2'], bad: [], note: '{ "version": 2, "text": "Hello", "cursor": 5 }', m: ['files', 'JSON', 'size of the state'] },
    { tag: 'BRIDGE', n: 'Event sourcing', h: 'Memento and event sourcing: snapshots speed up the replay',
      p: ['Event sourcing stores **what has happened** instead of the state: `Deposited(50)`, `Withdrawn(20)`. The current state is computed by replaying all events. After 100 000 events that takes too long, so a snapshot is written now and then, for instance every 500 events, and loading means: latest snapshot plus the events after it.',
        'This shows the relation of the two approaches to undo. State (Memento) and changes (Command, events) are two sides of the same thing: from the old state and the changes you get every later state. Databases do it in the same way with checkpoint and write-ahead log. Snapshots here are only an accelerator and can be deleted and rebuilt at any time.'],
      c: ['key', 'State = snapshot + all later events. The events are the truth, the snapshot is a cache.'], on: ['mem2', 'care'], o: { mem: { c: ['snapshot @500: balance 1 200', 'event 501: +50', 'event 502: −20', '→ 1 230'], hl: [3] } }, note: 'load: latest snapshot (version 500) + events 501…', m: ['every 500', 'version', 'state + events'], hub: [['kafka', 'event-sourcing-cqrs'], ['sys', 'cdc-event-sourcing']] },
    { tag: 'TRADE-OFF', n: 'Vs others', h: 'Memento, Command, Prototype, State',
      p: ['**Command** stores how to reverse an action: small entries, but each action needs a correct inverse. **Memento** stores the previous state: always correct, but larger. The combination is common: a command holds a memento for actions with no inverse. **Prototype** also copies an object, yet the result is a second full object to work with, while a memento can do nothing except be handed back.',
        '**State** sounds similar and is something different: there objects represent behaviour in a phase, such as *open* or *closed*. **Iterator** can use a memento to remember its position, as page tokens of an API do. The token is opaque to the client, and only the server understands it: a memento over HTTP.'],
      table: [['', 'Memento', 'Command'], ['Stores', 'old state', 'action + inverse'], ['Size', 'state', 'change'], ['Correctness', 'by itself', 'each inverse must be right'], ['Also gives', 'checkpoints', 'log, macros, redo']],
      c: ['key', 'Small state or no inverse: Memento. Large state with simple inverses: Command.'], on: ['mem2'], note: 'undo: restore(old)   vs   undo: command.inverse()', m: ['—', '—', '—'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'What is asked, and how to score with it',
      p: ['Usual tasks: an editor with undo, a game with save points, “configuration with rollback”. Begin with the three roles, then write the nested static class with private fields, and mention immediately that lists are copied when saving *and* when restoring. Many candidates have a public `getState()` in the memento; then ask yourself aloud who may call it.',
        'Follow-ups: *how much memory?* Limit, group, share immutable parts. *Command or Memento?* The table from the last step. *Is it thread-safe?* Creating a snapshot must see a consistent state, so save under the same lock as the changes, or hold the state as one immutable object in an `AtomicReference`, where a snapshot is a single `get()`.'],
      c: ['tip', 'State in one immutable object: `save()` is a read and `restore()` is an assignment.'], on: ['orig', 'mem2', 'care'], note: 'AtomicReference<State> state;   State save() { return state.get(); }   void restore(State s) { state.set(s); }', m: ['1…n', 'nothing', 'a reference'] },
    { tag: 'RECAP', n: 'Rules', h: 'Memento: the rules to remember',
      p: ['The object saves and restores itself; the caretaker stores without looking inside. Snapshots are immutable and copy every mutable part in both directions. For redo save the current state before going back, and delete the redo part at each new change.',
        'Keep an eye on the memory: limit, group, share. If the state is one immutable record, the pattern shrinks to keeping old references, and that is the version to aim for in new code.'],
      table: [['Question', 'Answer'], ['Intent', 'save and restore state without breaking encapsulation'], ['Roles', 'originator, memento, caretaker'], ['Java form', 'static nested class, private fields; or private record'], ['Main bug', 'shared mutable list'], ['Memory', 'limit, group, share immutable parts'], ['JDK / Spring', '`Savepoint`, serialisation, `ExecutionContext`'], ['Alternative', 'Command with inverse']],
      c: ['key', 'Immutable, opaque, copied both ways, and limited in number.'], on: ['orig', 'mem2', 'care', 'client'], note: 'before = editor.save(); … editor.restore(before);', m: ['≤ 100', 'nothing', 'shared parts'] },
  ],
  code: { title: 'JAVA', name: 'EditorHistory.java', note: 'An opaque snapshot, undo and redo by index, and the shallow-copy bug next to the right version.', src: `import java.util.*;

final class Editor {                                        // the originator
    private final List<String> lines = new ArrayList<>();
    private int cursor;

    void addLine(String s) { lines.add(s); cursor = lines.size(); }
    void clear() { lines.clear(); cursor = 0; }

    static final class Snapshot {                           // opaque: everything private
        private final List<String> lines; private final int cursor;
        private Snapshot(List<String> lines, int cursor) { this.lines = lines; this.cursor = cursor; }
    }
    Snapshot save() { return new Snapshot(List.copyOf(lines), cursor); }       // copy out
    Snapshot saveBroken() { return new Snapshot(lines, cursor); }              // BUG: shares the live list
    void restore(Snapshot s) {
        List<String> copy = new ArrayList<>(s.lines);                          // copy in
        lines.clear();
        lines.addAll(copy);
        cursor = s.cursor;
    }
    @Override public String toString() { return lines + " cursor " + cursor; }
}

final class History {                                       // the caretaker: never looks inside
    private final Editor editor; private final List<Editor.Snapshot> states = new ArrayList<>();
    private final int max; private int pos;
    History(Editor e, int max) { editor = e; this.max = max; states.add(e.save()); }

    void change(Runnable edit) {
        edit.run();
        states.subList(pos + 1, states.size()).clear();     // the redo part is gone
        states.add(editor.save());
        if (states.size() > max) states.remove(0);
        pos = states.size() - 1;
    }
    boolean undo() { if (pos == 0) return false; editor.restore(states.get(--pos)); return true; }
    boolean redo() { if (pos == states.size() - 1) return false; editor.restore(states.get(++pos)); return true; }
    int size() { return states.size(); }
}

public class EditorHistory {
    public static void main(String[] args) {
        Editor ed = new Editor();
        History h = new History(ed, 4);
        h.change(() -> ed.addLine("one"));
        h.change(() -> ed.addLine("two"));
        h.change(ed::clear);
        System.out.println("cleared  " + ed);
        h.undo(); System.out.println("undo     " + ed);
        h.undo(); System.out.println("undo     " + ed);
        h.redo(); System.out.println("redo     " + ed);
        h.change(() -> ed.addLine("three"));
        System.out.println("change   " + ed + "  redo possible: " + h.redo());
        h.change(() -> ed.addLine("four"));
        int steps = 0;
        while (h.undo()) steps++;
        System.out.println("oldest   " + ed + "  after " + steps + " undos, " + h.size() + " states kept");

        Editor e2 = new Editor();
        e2.addLine("a");
        Editor.Snapshot good = e2.save(), broken = e2.saveBroken();
        e2.addLine("b");
        e2.restore(broken); System.out.println("broken   " + e2);
        e2.restore(good);   System.out.println("good     " + e2);
    }
}
`, out: `cleared  [] cursor 0
undo     [one, two] cursor 2
undo     [one] cursor 1
redo     [one, two] cursor 2
change   [one, two, three] cursor 3  redo possible: false
oldest   [one] cursor 1  after 3 undos, 4 states kept
broken   [a, b] cursor 1
good     [a] cursor 1` },
  codes: [{ title: 'JAVA', name: 'Rollback.java', note: 'State as one immutable record: a snapshot is a reference, a private record stays opaque behind an interface.', src: `import java.util.*;

final class Account {
    interface Snapshot { int version(); }                   // the narrow face
    private record State(int cents, List<String> log, int version) implements Snapshot {
        State with(int delta, String text) {
            List<String> l = new ArrayList<>(log);
            l.add(text);
            return new State(cents + delta, List.copyOf(l), version + 1);
        }
    }
    private State state = new State(0, List.of(), 0);

    Snapshot save() { return state; }                       // nothing to copy
    void restore(Snapshot s) {
        if (!(s instanceof State old)) throw new IllegalArgumentException("not my snapshot");
        state = old;
    }
    void deposit(int c) { state = state.with(c, "+" + c); }
    void withdraw(int c) {
        if (c > state.cents()) throw new IllegalStateException("only " + state.cents());
        state = state.with(-c, "-" + c);
    }
    void atomically(Runnable steps) {                       // all or nothing, in memory
        Snapshot before = save();
        try { steps.run(); }
        catch (RuntimeException e) { restore(before); throw e; }
    }
    @Override public String toString() { return state.cents() + " " + state.log() + " v" + state.version(); }
}

public class Rollback {
    public static void main(String[] args) {
        Account a = new Account();
        a.deposit(100);
        a.atomically(() -> { a.withdraw(30); a.deposit(5); });
        System.out.println(a);
        try {
            a.atomically(() -> { a.withdraw(50); a.deposit(1); a.withdraw(500); });
        } catch (IllegalStateException e) { System.out.println("failed: " + e.getMessage()); }
        System.out.println(a);

        Account.Snapshot s = a.save();
        System.out.println("caretaker sees only version " + s.version());
        a.withdraw(75);
        System.out.println(a);
        a.restore(s);
        System.out.println(a);
        try { a.restore(() -> 99); }                        // somebody else's object
        catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }
    }
}
`, out: `75 [+100, -30, +5] v3
failed: only 26
75 [+100, -30, +5] v3
caretaker sees only version 3
0 [+100, -30, +5, -75] v4
75 [+100, -30, +5] v3
not my snapshot` }],
  quiz: [['Who may read the contents of a memento?', ['The caretaker', 'Only the originator', 'Everyone'], 1, 'For all others it is an opaque token.'], ['Undo does nothing, although a snapshot was taken. What is the likely cause?', ['The snapshot shares the live mutable list', 'The stack is too small', 'The memento is final'], 0, 'Copy when saving and when restoring.'], ['When is a snapshot practically free?', ['When it is serialised', 'When the caretaker is a singleton', 'When the state is one immutable object'], 2, 'Then keeping the old reference is enough.']],
  cheat: ['Intent: save and restore an object’s state without breaking encapsulation.', 'Originator saves/restores itself; caretaker stores, never opens.', 'Java: `static final class Snapshot` with private members, or private record + narrow interface.', 'Copy on save **and** on restore (`List.copyOf` / `new ArrayList<>`).', 'Undo with redo: list + index, or save the present state before restoring.', 'Memory: limit, group, deltas, share immutable parts.', 'JDK/Spring: `Savepoint`, serialisation, `StateEdit`, Batch `ExecutionContext`.', 'Command = change + inverse; Memento = old state; event sourcing uses both.'],
}),
};
