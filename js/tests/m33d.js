export default {
'dp-observer': [
  ['m', 'What is the intent of Observer?', ['Define a one-to-many dependency so that dependents are informed of a change', 'Hide a subsystem behind one class', 'Turn a request into an object', 'Create families of objects'], 0, 'The subject notifies every registered dependent.'],
  ['m', 'What does the subject know about its observers?', ['Their concrete classes', 'Only that they implement the listener interface', 'Their internal state', 'The order in which they were compiled'], 1, 'This small interface is the only coupling left.'],
  ['m', 'Why does `unsubscribe(p -> show(p))` often remove nothing?', ['Lambdas are always null', 'Lists cannot contain lambdas', 'The lambda expression yields another object than the one that was registered', 'remove() works only with an index'], 2, 'Lambdas have no useful equals; keep the reference or a handle.'],
  ['m', 'What is a good return type for `subscribe`?', ['`void`', '`int` with the number of listeners', 'The listener list', 'A handle such as `Runnable` or `AutoCloseable` that removes the listener'], 3, 'The caller can end the subscription without keeping the lambda.'],
  ['m', 'What does **push** mean here?', ['The event carries the data', 'Observers poll the subject', 'Observers are kept on a stack', 'The subject waits for confirmation'], 0, 'With pull the observer fetches the state itself.'],
  ['m', 'What is the danger of the pull style with asynchronous delivery?', ['It uses more memory', 'The observer may read a newer state than the one that caused the event', 'It needs inheritance', 'The compiler rejects it'], 1, 'An immutable event freezes the state of that moment.'],
  ['m', 'Which list allows a listener to remove itself during the notification?', ['`ArrayList`', '`LinkedList`', '`CopyOnWriteArrayList`', '`Vector`'], 2, 'Its iterator works on a snapshot of the array.'],
  ['m', 'Why is `CopyOnWriteArrayList` cheap enough for listeners?', ['It never copies', 'It is stored on the stack', 'It sorts the listeners', 'Listeners are changed rarely and iterated often'], 3, 'Only writes copy the array.'],
  ['m', 'What is a lapsed listener?', ['An observer that is no longer needed but still referenced by the subject', 'A listener without a method', 'A listener that is called too early', 'An observer in another JVM'], 0, 'It cannot be collected and still reacts to events.'],
  ['m', 'The second of five listeners throws in a plain loop. What happens?', ['All others are still called', 'Listeners three to five are not called and the exception reaches the caller of the setter', 'The JVM removes the listener', 'The state change is rolled back'], 1, 'The notification is just a loop of method calls.'],
  ['m', 'Why should a subject not notify while it holds a lock?', ['Locks make lambdas slower', 'It is a compile error', 'The foreign code may take another lock and cause a deadlock', 'The list would be sorted'], 2, 'Copy the list under the lock and notify outside.'],
  ['m', 'Since which Java version is `java.util.Observable` deprecated?', ['5', '8', '17', '9'], 3, 'The documentation points to java.beans and Flow.'],
  ['m', 'Which design problem does `Observable` have?', ['It is a class, so the subject loses its only superclass', 'It is an interface without methods', 'It supports one observer only', 'It is final'], 0, 'Java has single inheritance; a helper object would be better.'],
  ['m', 'What happens if `setChanged()` is not called before `notifyObservers()`?', ['An exception is thrown', 'Nobody is notified', 'All are notified twice', 'The program does not compile'], 1, 'The changed flag guards the notification.'],
  ['m', 'When does `PropertyChangeSupport.firePropertyChange(name, old, now)` send no event?', ['When there is more than one listener', 'When the name is new', 'When old and new are equal and not null', 'When it is called twice'], 2, 'This avoids needless rounds.'],
  ['m', 'What does back-pressure mean in `Flow`?', ['The publisher compresses events', 'Events are delivered in reverse', 'Errors are sent back', 'The subscriber limits how many items it receives with `request(n)`'], 3, 'A slow consumer is thereby protected.'],
  ['m', 'How does an `@EventListener` run in Spring by default?', ['Synchronously in the thread of the publisher', 'In a pool of ten threads', 'After the commit', 'In a separate JVM'], 0, 'publishEvent returns after the listeners are finished.'],
  ['m', 'Which annotation delays a listener until the transaction has committed?', ['`@Async`', '`@TransactionalEventListener`', '`@Order`', '`@Scheduled`'], 1, 'Its default phase is AFTER_COMMIT.'],
  ['m', 'How does publish/subscribe with a broker differ from Observer?', ['There is only one receiver', 'It is always synchronous', 'An intermediary holds the subscriptions; both sides need not run at the same time', 'It works only in one process'], 2, 'In Observer the subject itself holds the list.'],
  ['m', 'What is the simplest protection against update loops?', ['A longer stack', 'More threads', 'A static list', 'Notify only if the value has really changed'], 3, 'The loop ends as soon as nothing changes any more.'],
  ['o', `List<Consumer<Integer>> ls = new ArrayList<>();
int[] sum = {0};
ls.add(x -> sum[0] += x);
ls.add(x -> sum[0] *= 2);
for (int v : new int[]{1, 2}) ls.forEach(l -> l.accept(v));
System.out.println(sum[0]);`, ['6', '8', '3', '12'], 1, '(0 + 1) * 2 = 2, then (2 + 2) * 2 = 8.'],
  ['o', `Runnable a = () -> System.out.print("A");
Runnable b = () -> System.out.print("B");
List<Runnable> ls = new ArrayList<>(List.of(a, b, a));
ls.remove(a);
ls.forEach(Runnable::run);
System.out.println();`, ['B', 'AB', 'BA', 'ABA'], 2, 'remove takes away the first equal element only.'],
  ['o', `List<Runnable> ls = new java.util.concurrent.CopyOnWriteArrayList<>();
ls.add(() -> { System.out.print("x"); if (ls.size() < 3) ls.add(() -> System.out.print("y")); });
for (Runnable r : ls) r.run();
System.out.print("|");
for (Runnable r : ls) r.run();
System.out.println();`, ['xy|xyy', 'x|xyy', 'xy|xy', 'x|xy'], 3, 'The iterator sees a snapshot, so a listener added in a round is called only in the next one.'],
  ['o', `class Price {
    int value = 10;
    java.util.List<Runnable> ls = new java.util.ArrayList<>();
    void set(int v) { if (v == value) return; value = v; ls.forEach(Runnable::run); }
}
public class Main {
    public static void main(String[] args) {
        Price p = new Price();
        int[] n = {0};
        p.ls.add(() -> n[0]++);
        p.set(10); p.set(11); p.set(11); p.set(10);
        System.out.println(n[0]);
    }
}`, ['2', '4', '3', '1'], 0, 'Only 10 → 11 and 11 → 10 are real changes.'],
  ['o', `class A {
    int v; A other;
    void set(int x) { if (x == v) return; v = x; System.out.print(x + " "); if (other != null) other.set(x + 1 > 3 ? 3 : x + 1); }
}
public class Main {
    public static void main(String[] args) {
        A a = new A(), b = new A();
        a.other = b; b.other = a;
        a.set(1);
        System.out.println("| " + a.v + " " + b.v);
    }
}`, ['1 2 3 | 3 2', '1 2 3 3 | 3 3', '1 2 | 1 2', '1 2 3 3 3 | 3 3'], 1, 'a=1, b=2, a=3, b=3, then a.set(3) finds no change and the loop ends.'],
  ['o', `List<String> log = new ArrayList<>();
List<Consumer<String>> ls = List.of(
    e -> log.add("1" + e),
    e -> { throw new IllegalStateException("2"); },
    e -> log.add("3" + e));
try { ls.forEach(l -> l.accept("e")); } catch (IllegalStateException x) { log.add("x" + x.getMessage()); }
System.out.println(log);`, ['[1e, x2, 3e]', '[1e, 3e]', '[1e, x2]', '[x2]'], 2, 'The exception ends forEach; the third listener is not called.'],
  ['o', `List<String> log = new ArrayList<>();
List<Consumer<String>> ls = List.of(
    e -> log.add("1" + e),
    e -> { throw new IllegalStateException("2"); },
    e -> log.add("3" + e));
for (var l : ls) {
    try { l.accept("e"); } catch (IllegalStateException x) { log.add("x" + x.getMessage()); }
}
System.out.println(log);`, ['[1e, x2]', '[1e, 3e]', '[x2]', '[1e, x2, 3e]'], 3, 'try/catch inside the loop isolates the failing listener.'],
  ['o', `import java.beans.*;
public class Main {
    public static void main(String[] args) {
        PropertyChangeSupport pcs = new PropertyChangeSupport(new Object());
        pcs.addPropertyChangeListener(e -> System.out.print(e.getOldValue() + ">" + e.getNewValue() + " "));
        pcs.firePropertyChange("p", 1, 2);
        pcs.firePropertyChange("p", 2, 2);
        pcs.firePropertyChange("p", null, null);
        System.out.println();
    }
}`, ['1>2 null>null', '1>2', '1>2 2>2 null>null', '1>2 2>2'], 0, 'Equal values send nothing, but null and null counts as unknown and is sent.'],
  ['o', `record Changed(int old, int now) {}
public class Main {
    static int value = 1;
    public static void main(String[] args) {
        java.util.List<Runnable> queue = new java.util.ArrayList<>();
        for (int v : new int[]{5, 9}) {
            Changed e = new Changed(value, v);
            value = v;
            queue.add(() -> System.out.print(e.now() + "/" + value + " "));
        }
        queue.forEach(Runnable::run);
        System.out.println();
    }
}`, ['5/5 9/9', '9/9 9/9', '5/9 9/9', '5/9 9/5'], 2, 'The event keeps its value, the pulled state is already the newest.'],
  ['o', `import java.util.*;
class Temp extends Observable {
    void set(int t, boolean mark) { if (mark) setChanged(); notifyObservers(t); }
}
public class Main {
    public static void main(String[] args) {
        Temp t = new Temp();
        t.addObserver((o, arg) -> System.out.print(arg + " "));
        t.set(1, false);
        t.set(2, true);
        t.set(3, false);
        System.out.println(t.countObservers());
    }
}`, ['1 2 3 1', '2 1', '2 3 1', '1'], 1, 'Without setChanged nothing is sent, and the flag is cleared after each notification.'],
  ['o', `import java.util.*;
import java.util.function.*;
interface Ev {}
record Placed(int id) implements Ev {}
record Paid(int id) implements Ev {}
public class Main {
    public static void main(String[] args) {
        Map<Class<?>, Consumer<Object>> bus = new LinkedHashMap<>();
        bus.put(Ev.class, e -> System.out.print("ev "));
        bus.put(Placed.class, e -> System.out.print("placed "));
        for (Object e : List.of(new Placed(1), new Paid(1))) {
            Consumer<Object> c = bus.get(e.getClass());
            System.out.print(c == null ? "none " : "");
            if (c != null) c.accept(e);
        }
        System.out.println();
    }
}`, ['ev placed ev', 'placed ev', 'ev placed none', 'placed none'], 3, 'A lookup by getClass() never finds listeners of an interface.'],
  ['o', `import java.util.*;
class Sub implements AutoCloseable {
    static final List<String> LIVE = new ArrayList<>();
    final String n;
    Sub(String n) { this.n = n; LIVE.add(n); }
    public void close() { LIVE.remove(n); }
}
public class Main {
    public static void main(String[] args) {
        Sub a = new Sub("a");
        try (Sub b = new Sub("b"); Sub c = new Sub("c")) { System.out.print(Sub.LIVE.size() + " "); }
        System.out.println(Sub.LIVE);
    }
}`, ['3 [a]', '3 [a, b, c]', '2 []', '2 [a]'], 0, 'try-with-resources ends the two subscriptions, a stays registered: a leak if forgotten.'],
  ['t', 'Explain the Observer pattern and the problem it solves.', 'An object changes, and other objects must react. If the source calls them directly, it depends on every one of them and must be edited for each new one. If they poll, most requests are wasted and the news arrives late. Observer lets the interested objects register at the subject, which keeps a list of a small listener interface and calls each entry after a change.\nThe subject no longer knows concrete classes, and listeners can come and go at run time. The cost is hidden control flow: from the setter you cannot see what will happen, so names, logging and a clear event type become important.'],
  ['t', 'Push or pull: how do you decide?', 'With push the event contains the data, for example a record PriceChanged(symbol, oldPrice, newPrice). The listener does not depend on the subject and sees exactly the state that belongs to the event. With pull the listener only learns that something changed and queries the subject.\nI use push with an immutable record as default, because it stays correct if delivery is asynchronous. Pull makes sense when the state is large and each listener needs another part of it. Then I accept that several quick changes may collapse into one, and that the listener reads the latest value rather than the one of the event.'],
  ['t', 'What is the lapsed listener problem and how do you prevent it?', 'The subject references its listeners strongly. If the subject lives as long as the application and a listener belongs to a short-lived object such as a dialog or a session, that object stays reachable after its useful life. Memory grows, and dead objects still react to events, which often shows up first as strange double reactions.\nI prevent it with a clear end of the subscription: subscribe returns a handle, and the owner closes it in close(), in @PreDestroy or by try-with-resources. Weak references are a last resort, since a lambda held by nobody else may be collected at once. In a heap dump I look for a listener collection that keeps growing.'],
  ['t', 'How do you make a subject thread-safe?', 'There are two shared things: the listener list and the state. For the list I use CopyOnWriteArrayList, as registration is rare and iteration frequent; iterators see a snapshot and never throw ConcurrentModificationException. The state change is guarded by a lock or an atomic variable.\nThe important rule is to notify outside the lock. Listeners are foreign code, they may block or take other locks, and calling them inside mine invites deadlocks. So I change the state and build the event under the lock, then notify without it. The consequence is that two threads may deliver their events in swapped order; if order matters, I queue events to one delivery thread.'],
  ['t', 'Why was `java.util.Observable` deprecated, and what do you use instead?', 'It is a class, so every subject had to spend its only superclass on it. The argument of update is an Object that each observer casts. One must remember to call the protected method setChanged, otherwise nothing is sent. The order of notifications is unspecified, and the event tells only that something changed. It has been deprecated since Java 9.\nInside a class I use a list of Consumer or a small typed listener interface. For beans there is PropertyChangeSupport, used by composition. For streams of data between threads there is Flow with SubmissionPublisher or Reactor, and in a Spring application ApplicationEventPublisher.'],
  ['t', 'One of your listeners throws an exception. What should the subject do?', 'That is a decision about the meaning of the listener. If it is a side effect like statistics or a mail, a failure must not affect the others or the caller: I catch per listener, log with the event and continue. If the listener is part of the operation, for example it checks a rule in the same transaction, the exception should go through so that everything is rolled back.\nA third way is to call all, collect the failures and throw one exception with the rest as suppressed. What I avoid is the accidental behaviour of a plain loop, where the position in the list decides who gets informed, and empty catch blocks.'],
  ['t', 'Compare Observer, Mediator and publish/subscribe.', 'In Observer the subject holds the list of its listeners and calls them itself; information flows in one direction, and the subject does not care about the reaction. A Mediator knows the participants and contains the rules of their interplay: many objects talk to one coordinator, which decides who has to do what.\nPublish/subscribe puts a broker or bus between both sides. Publisher and subscriber know only the topic or event type, may live in different processes and need not run at the same time. In return there are new topics: delivery guarantees, duplicates, order and the format of messages. Spring’s ApplicationEventPublisher is a small bus inside one process.'],
  ['t', 'What does the `Flow` API add to Observer?', 'Flow standardises reactive streams in the JDK since version 9: Publisher, Subscriber, Subscription and Processor. A subscriber has onSubscribe, onNext, onError and onComplete, so the end and a failure are part of the protocol, which the classic pattern does not know.\nThe main addition is back-pressure. The subscriber calls subscription.request(n) and the publisher may send at most n items. A slow consumer is thus not flooded, and no unlimited queue grows in between. SubmissionPublisher is the JDK implementation; it delivers asynchronously and blocks the submitter if a subscriber’s buffer is full. For operators such as map or merge one uses Reactor or RxJava.'],
  ['t', 'How do events work in a Spring application, and what is the trap with transactions?', 'A bean calls ApplicationEventPublisher.publishEvent with any object, and every @EventListener method with a matching parameter type is called. By default this is synchronous: same thread, same transaction, and an exception in the listener reaches the publisher and can roll the transaction back.\nThe trap is side effects before the commit. If a listener sends the confirmation mail and the transaction then fails, the customer has a mail for an order that does not exist. @TransactionalEventListener runs after the commit by default. The other side is that a crash between commit and listener loses the event; if that is not acceptable, one needs an outbox table.'],
  ['t', 'When would you not use Observer?', 'When there is exactly one receiver and the caller depends on its result. Reserving stock during an order is a step of the operation and should be a visible method call that returns or throws. An event would hide a necessary step, and the reader would have to search for it.\nI also avoid long cascades in which events trigger further events, as nobody can predict the order any more, and loops become possible. If the interplay has rules, they belong in one place, a service or a mediator. Good events are facts in the past tense, such as OrderPlaced, and the publisher would be content if nobody listened.'],
  ['c', 'Subject with subscriptions', 'Write `class Topic<E>` with `Runnable subscribe(Consumer<? super E> l)` and `int publish(E event)`. `publish` calls the listeners in the order of registration and returns how many were called **without** throwing; a `RuntimeException` of one listener must not stop the others. Running the returned handle removes exactly this subscription (running it twice is harmless, even if the same object was subscribed twice). A listener may remove itself during `publish`.',
    `import java.util.*;
import java.util.function.*;

class Topic<E> {
    private final List<Consumer<? super E>> listeners = new ArrayList<>();
    Runnable subscribe(Consumer<? super E> l) { listeners.add(l); return () -> listeners.remove(l); }
    int publish(E event) {
        for (Consumer<? super E> l : listeners) l.accept(event);
        return listeners.size();
    }
}`,
    `Topic<String> t = new Topic<>();
List<String> log = new ArrayList<>();
Consumer<String> twice = e -> log.add("t" + e);
Runnable first = t.subscribe(twice);
t.subscribe(e -> { throw new IllegalStateException(); });
t.subscribe(twice);
Runnable[] once = new Runnable[1];
once[0] = t.subscribe(e -> { log.add("once"); once[0].run(); });
t.subscribe(e -> log.add("last"));
checkEq(4, t.publish("1"), "one of five listeners throws");
checkEq(List.of("t1", "t1", "once", "last"), log, "order, isolation and self-removal");
first.run(); first.run();
log.clear();
checkEq(2, t.publish("2"), "handle removed one subscription only");
checkEq(List.of("t2", "last"), log, "second subscription of the same object is still there");`,
    `import java.util.*;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.function.*;

class Topic<E> {
    private static final class Slot<E> {          // identity equals: one slot per subscription
        final Consumer<? super E> listener;
        Slot(Consumer<? super E> l) { listener = l; }
    }
    private final List<Slot<E>> slots = new CopyOnWriteArrayList<>();

    Runnable subscribe(Consumer<? super E> l) {
        Slot<E> slot = new Slot<>(l);
        slots.add(slot);
        return () -> slots.remove(slot);
    }

    int publish(E event) {
        int ok = 0;
        for (Slot<E> s : slots) {
            try { s.listener.accept(event); ok++; }
            catch (RuntimeException e) { /* isolated: the return value reports it */ }
        }
        return ok;
    }
}`],
  ['c', 'Event bus by type', 'Write `class Bus` with `<E> void on(Class<E> type, Consumer<? super E> handler)` and `int publish(Object event)`. A handler is called if the event is an instance of its type (subclasses and implementations included), in the order of registration. `publish` returns the number of handlers called. If none was called and the event is not already a `DeadEvent`, publish `new DeadEvent(event)` once and return 0. `record DeadEvent(Object event)` belongs to your solution.',
    `import java.util.*;
import java.util.function.*;

record DeadEvent(Object event) {}
class Bus {
    private final Map<Class<?>, Consumer<Object>> map = new HashMap<>();
    @SuppressWarnings("unchecked")
    <E> void on(Class<E> type, Consumer<? super E> handler) { map.put(type, (Consumer<Object>) handler); }
    int publish(Object event) {
        Consumer<Object> c = map.get(event.getClass());
        if (c == null) return 0;
        c.accept(event);
        return 1;
    }
}`,
    `Bus bus = new Bus();
List<String> log = new ArrayList<>();
bus.on(Number.class, n -> log.add("num " + n.intValue()));
bus.on(Integer.class, n -> log.add("int " + (n + 1)));
bus.on(Integer.class, n -> log.add("again"));
checkEq(3, bus.publish(5), "all matching handlers");
checkEq(List.of("num 5", "int 6", "again"), log, "supertypes and order");
log.clear();
checkEq(1, bus.publish(2.5), "only Number fits a Double");
checkEq(0, bus.publish("nobody"), "no handler, no dead letter handler");
bus.on(DeadEvent.class, d -> log.add("dead " + d.event()));
checkEq(0, bus.publish("lost"), "still 0 for the caller");
checkEq(List.of("num 2", "dead lost"), log, "dead event delivered once");`,
    `import java.util.*;
import java.util.function.*;

record DeadEvent(Object event) {}

class Bus {
    private record Entry<E>(Class<E> type, Consumer<? super E> handler) {
        boolean offer(Object event) {
            if (!type.isInstance(event)) return false;
            handler.accept(type.cast(event));
            return true;
        }
    }
    private final List<Entry<?>> entries = new ArrayList<>();

    <E> void on(Class<E> type, Consumer<? super E> handler) { entries.add(new Entry<>(type, handler)); }

    int publish(Object event) {
        int called = 0;
        for (Entry<?> e : List.copyOf(entries)) if (e.offer(event)) called++;
        if (called == 0 && !(event instanceof DeadEvent)) publish(new DeadEvent(event));
        return called;
    }
}`],
  ['c', 'Observable value', 'Write `class Cell` with constructor `Cell(int value)`, `int get()`, `void set(int v)` and `void onChange(IntBinaryOperator l)` that calls `l.applyAsInt(old, now)` (result ignored) after a **real** change. Add `static Cell sum(Cell a, Cell b)`: a cell that always holds the sum of the two and informs its own listeners when it changes. An event with an unchanged sum must not be passed on.',
    `import java.util.*;
import java.util.function.*;

class Cell {
    private int value;
    Cell(int value) { this.value = value; }
    int get() { return value; }
    void set(int v) { value = v; }
    void onChange(IntBinaryOperator l) {}
    static Cell sum(Cell a, Cell b) { return new Cell(a.get() + b.get()); }
}`,
    `Cell a = new Cell(1), b = new Cell(2);
Cell s = Cell.sum(a, b);
Cell total = Cell.sum(s, new Cell(100));
List<String> log = new ArrayList<>();
s.onChange((o, n) -> { log.add(o + ">" + n); return 0; });
checkEq(3, s.get(), "initial sum");
a.set(5);
checkEq(7, s.get(), "sum follows");
checkEq(107, total.get(), "chained cells follow");
a.set(5);
checkEq(List.of("3>7"), log, "no event without a change");
b.set(0);
checkEq(List.of("3>7", "7>5"), log, "old and new value");
Cell x = new Cell(1);
Cell zero = Cell.sum(x, x);
x.set(4);
checkEq(8, zero.get(), "same cell on both sides");`,
    `import java.util.*;
import java.util.function.*;

class Cell {
    private int value;
    private final List<IntBinaryOperator> listeners = new ArrayList<>();

    Cell(int value) { this.value = value; }
    int get() { return value; }

    void set(int v) {
        if (v == value) return;
        int old = value;
        value = v;
        for (IntBinaryOperator l : List.copyOf(listeners)) l.applyAsInt(old, v);
    }
    void onChange(IntBinaryOperator l) { listeners.add(l); }

    static Cell sum(Cell a, Cell b) {
        Cell s = new Cell(a.get() + b.get());
        IntBinaryOperator update = (o, n) -> { s.set(a.get() + b.get()); return 0; };
        a.onChange(update);
        b.onChange(update);
        return s;
    }
}`],
],
'dp-state': [
  ['m', 'What is the intent of State?', ['An object changes its behaviour when its internal state changes', 'An object is copied before each change', 'Several objects share one state', 'An algorithm is chosen by the client'], 0, 'It looks as if the object had changed its class.'],
  ['m', 'What is a transition technically?', ['The context replaces its state object by another one', 'A new class is loaded', 'The context is copied', 'An exception is thrown'], 0, 'One assignment to the field that holds the delegate.'],
  ['m', 'Four booleans describe an order. How many combinations exist?', ['4', '8', '16', '32'], 2, '2 to the power of 4; most of them make no sense.'],
  ['m', 'What do the default methods of a state interface best do?', ['Nothing', 'Return null', 'Log and go on', 'Throw an IllegalStateException'], 3, 'A forgotten case is then refused loudly.'],
  ['m', 'Why should state methods return the next state?', ['They need no write access to the context and are easy to test', 'Because void is not allowed', 'It avoids an interface', 'To save memory'], 0, 'The assignment then stands in one place in the context.'],
  ['m', 'Which form suits fixed states without data of their own?', ['Sealed records', 'An enum with methods', 'Anonymous classes', 'Subclasses of the context'], 1, 'Names, valueOf and EnumMap come for free.'],
  ['m', 'Which form suits states that carry different data?', ['An enum', 'Three booleans', 'Sealed records', 'An int constant'], 2, 'A tracking number then exists only in Shipped.'],
  ['m', 'Why does `enum S { NEW(PAID), PAID(null); S(S next) {} }` not compile?', ['Enums cannot have constructors', 'null is not allowed', 'The constructor must be public', 'Illegal forward reference to PAID'], 3, 'A method body may refer to later constants, a constructor argument may not.'],
  ['m', 'What is a guard in a state machine?', ['A condition for a transition', 'A final state', 'A thread lock', 'The initial state'], 0, 'The transition takes place only if the condition holds.'],
  ['m', 'What is a final state?', ['The state in which the object was created', 'A state from which no transition leads away', 'A state declared with final', 'A state without a name'], 1, 'SHIPPED in our order example.'],
  ['m', 'What is the main difference from Strategy?', ['Strategy has no interface', 'State has only one implementation', 'The client selects a strategy; a state is changed by the machine itself', 'Strategy uses inheritance'], 2, 'The class diagrams are practically the same.'],
  ['m', 'Which of these is Strategy and not State?', ['A thread that has terminated', 'A closed connection', 'A paused player', 'A comparator passed to a sort method'], 3, 'The caller picks the way of comparing.'],
  ['m', 'What does `IllegalStateException` express?', ['The call came at the wrong moment', 'The argument has the wrong value', 'The JVM is damaged', 'A checked error of the operating system'], 0, 'For a wrong value there is IllegalArgumentException.'],
  ['m', 'What happens on a second `start()` of a `Thread`?', ['It runs again', 'IllegalThreadStateException', 'Nothing', 'It blocks'], 1, 'start is allowed only in the state NEW.'],
  ['m', 'What is wrong with a public `setStatus`?', ['It is slow', 'It cannot be tested', 'Everyone can bypass the transition rules', 'Enums have no setters'], 2, 'Offer events such as ship() instead.'],
  ['m', 'Two threads want to leave PAID at the same time. Which solution is right within one JVM?', ['A volatile field', 'An if before the assignment', 'A longer timeout', '`compareAndSet(PAID, next)` on an AtomicReference'], 3, 'Only one of the two succeeds; volatile alone does not join check and write.'],
  ['m', 'Which SQL protects the transition across several servers?', ['`update … set status = ? where id = ? and status = ?`', '`select status …` followed by `update … where id = ?`', '`delete` and `insert`', '`select count(*)`'], 0, 'Zero changed rows mean that somebody else was faster.'],
  ['m', 'Why is `EnumType.ORDINAL` dangerous for a state column?', ['It needs more space', 'Inserting a constant changes the meaning of existing rows', 'It is not supported by H2', 'It stores the name twice'], 1, 'Store the name with EnumType.STRING.'],
  ['m', 'How many test cases does the full table of 5 states and 4 events have?', ['9', '5', '20', '4'], 2, 'Each cell, including the forbidden ones.'],
  ['m', 'When is the pattern not worth it?', ['With ten states', 'When states have data', 'When several methods depend on the state', 'With two states and one place that distinguishes them'], 3, 'A simple if or switch is clearer there.'],
  ['o', `enum S {
    A { S next() { return B; } }, B { S next() { return C; } }, C { S next() { return A; } };
    abstract S next();
}
public class Main {
    public static void main(String[] args) {
        S s = S.A;
        for (int i = 0; i < 5; i++) s = s.next();
        System.out.println(s);
    }
}`, ['A', 'C', 'B', 'E'], 1, 'Five steps in a circle of three: 5 mod 3 = 2, so A → C.'],
  ['o', `enum S {
    ON { void show() { System.out.print("on "); } }, OFF;
    void show() { System.out.print("off "); }
}
public class Main {
    public static void main(String[] args) {
        S.ON.show(); S.OFF.show();
        System.out.println((S.ON.getClass() == S.OFF.getClass()) + " " + (S.ON.getDeclaringClass() == S.class));
    }
}`, ['on off true true', 'on on false true', 'on off false true', 'on off false false'], 2, 'A constant with a body is a subclass; getDeclaringClass still gives the enum.'],
  ['o', `Iterator<Integer> it = new ArrayList<>(List.of(1, 2)).iterator();
try {
    it.next();
    it.remove();
    it.remove();
    System.out.println("ok");
} catch (IllegalStateException e) {
    System.out.println("state");
}`, ['ok', '1', 'nothing', 'state'], 3, 'remove is allowed only once after each next.'],
  ['o', `interface St { St press(); }
class On implements St { public St press() { System.out.print("off "); return new Off(); } }
class Off implements St { public St press() { System.out.print("on "); return new On(); } }
public class Main {
    public static void main(String[] args) {
        St s = new Off();
        s.press();
        s.press();
        s = s.press();
        s.press();
        System.out.println();
    }
}`, ['on on on off', 'on off on off', 'on on off on', 'on off off on'], 0, 'The first two results are thrown away, so s stays Off until the third call.'],
  ['o', `var status = new java.util.concurrent.atomic.AtomicReference<>("PAID");
boolean ship = status.compareAndSet("PAID", "SHIPPED");
boolean cancel = status.compareAndSet("PAID", "CANCELLED");
System.out.println(ship + " " + cancel + " " + status.get());`, ['true true CANCELLED', 'true false SHIPPED', 'false true CANCELLED', 'true false PAID'], 1, 'The second call no longer finds PAID.'],
  ['o', `Map<String, Map<String, String>> table = Map.of(
    "NEW", Map.of("pay", "PAID"),
    "PAID", Map.of("ship", "SHIPPED"));
String s = "NEW";
for (String e : List.of("ship", "pay", "pay", "ship"))
    s = table.getOrDefault(s, Map.of()).getOrDefault(e, s);
System.out.println(s);`, ['NEW', 'PAID', 'SHIPPED', 'null'], 2, 'Unknown events are ignored here: ship is ignored, pay works, pay is ignored, ship works.'],
  ['o', `sealed interface D permits Open, Closed {}
record Open(int width) implements D {}
record Closed() implements D {}
public class Main {
    static D next(D d) {
        return switch (d) {
            case Open(int w) when w > 1 -> new Open(w - 1);
            case Open o -> new Closed();
            case Closed c -> new Open(3);
        };
    }
    public static void main(String[] args) {
        D d = new Closed();
        for (int i = 0; i < 4; i++) d = next(d);
        System.out.println(d);
    }
}`, ['Open[width=1]', 'Open[width=3]', 'Open[width=0]', 'Closed[]'], 3, 'Closed → Open 3 → Open 2 → Open 1 → Closed.'],
  ['o', `interface State { default String ship() { throw new IllegalStateException("ship in " + name()); } String name(); }
record New() implements State { public String name() { return "NEW"; } }
record Paid() implements State { public String name() { return "PAID"; } public String ship() { return "SHIPPED"; } }
public class Main {
    public static void main(String[] args) {
        for (State s : new State[]{new Paid(), new New()}) {
            try { System.out.print(s.ship() + " "); } catch (IllegalStateException e) { System.out.print(e.getMessage()); }
        }
        System.out.println();
    }
}`, ['SHIPPED ship in NEW', 'SHIPPED SHIPPED', 'ship in PAID ship in NEW', 'ship in NEW SHIPPED'], 0, 'New inherits the refusing default.'],
  ['o', `java.util.stream.Stream<Integer> s = java.util.stream.Stream.of(1, 2, 3);
System.out.print(s.count() + " ");
try { System.out.println(s.count()); } catch (IllegalStateException e) { System.out.println("consumed"); }`, ['3 3', '3 consumed', '3 0', 'consumed consumed'], 1, 'A stream is a small state machine: after the terminal operation it is used up.'],
  ['o', `enum L { RED(30), GREEN(20), YELLOW(3);
    final int sec; L(int s) { sec = s; }
    L next() { return values()[(ordinal() + 1) % values().length]; }
}
public class Main {
    public static void main(String[] args) {
        L l = L.GREEN; int t = 0;
        while (t < 50) { t += l.sec; l = l.next(); }
        System.out.println(l + " " + t);
    }
}`, ['RED 53', 'YELLOW 53', 'GREEN 53', 'GREEN 50'], 2, '20 + 3 + 30 = 53; after RED comes GREEN.'],
  ['o', `class Door {
    Runnable push = this::open;
    int n;
    void open() { n++; push = this::close; }
    void close() { n += 10; push = this::open; }
}
public class Main {
    public static void main(String[] args) {
        Door d = new Door();
        Runnable old = d.push;
        d.push.run(); d.push.run(); d.push.run();
        old.run();
        System.out.println(d.n);
    }
}`, ['22', '13', '31', '4'], 1, '1 + 10 + 1 through the current state; the old reference still means open and adds 1.'],
  ['o', `import java.util.*;
enum St { NEW, PAID, DONE;
    Set<St> next() {
        return switch (this) {
            case NEW -> EnumSet.of(PAID);
            case PAID -> EnumSet.of(DONE, NEW);
            case DONE -> EnumSet.noneOf(St.class);
        };
    }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(St.PAID.next() + " " + St.DONE.next().isEmpty());
    }
}`, ['[DONE, NEW] true', '[PAID] true', '[NEW, DONE] false', '[NEW, DONE] true'], 3, 'An EnumSet iterates in the order of declaration.'],
  ['t', 'Explain the State pattern with an example.', 'An order reacts differently to pay, ship and cancel depending on its situation. With flags or a switch in each method, the rules for one state are scattered over the whole class, and a new state changes all methods. The State pattern gives each state its own object with all events as methods. The context keeps the current state object and delegates every call to it.\nA transition replaces that object, so the same call afterwards does something else. Default methods in the interface refuse everything, and a concrete state overrides only what is allowed. A new state is a new class, and an illegal event ends in a clear IllegalStateException.'],
  ['t', 'How do State and Strategy differ?', 'Structurally they are twins: a context delegates to an interface with several implementations. The difference is the reason for the exchange. A strategy is chosen by the client or the configuration, usually once, and the strategies do not know each other. All of them solve the same task, such as sorting or calculating a price.\nA state changes from inside as a result of events, typically often. States know their successors or a table does, and the same method can do completely different things, including refusing. The client usually does not know that state objects exist. A comparator is a strategy; the phases of a TCP connection are states.'],
  ['t', 'Where should the transitions be defined?', 'There are three places. In the state classes: each method returns the successor. Then a new state hardly touches old code, but the overall machine is spread over many files, and the states depend on each other. In the context or in one function with a switch over state and event: the machine is visible on one page and the compiler can check completeness with sealed types.\nThe third is a table as data, for example a map from state and event to the next state. It suits many states with little behaviour, can be printed and validated, and is what state machine libraries do. In every variant one private method performs the assignment, so that logging and entry actions cannot be forgotten.'],
  ['t', 'Which implementation do you choose in modern Java?', 'It depends on what the states contain. Fixed states without data become an enum, with constant-specific methods or a method that returns the allowed successors. It is short, has names for logs and the database and works with EnumMap.\nIf the states have different data, I take a sealed interface with records, for example Shipped with a tracking number, and a pure function next(state, event). Illegal combinations cannot be expressed then, and tests simply compare records. Classic classes are right when a state has a lot of behaviour or when others must be able to add states. For dozens of states I would use a table or a library.'],
  ['t', 'How do you handle events that are not allowed in the current state?', 'First I decide for each cell of the table, together with the domain experts. An event may be an error, it may be a harmless repetition that should be ignored, such as a payment message sent twice, or it may have its own meaning. This decision belongs into the code and the tests and must not arise from a missing case.\nTechnically the default is refusal: IllegalStateException with the state and the event in the message. In a web API I map it to 409 Conflict. The user interface asks the machine which events are possible, so that the button is not shown at all; the check on the server still stays.'],
  ['t', 'Two requests want to change the same order at the same time. What can happen, and what do you do?', 'Both read PAID, both consider their transition allowed and both write. The result is a shipped and refunded order. The check and the change are two steps, and the other thread gets in between.\nThey must become atomic. Within one JVM I use a lock or compareAndSet on an AtomicReference. With several instances the database decides: update … set status = new where id = ? and status = old, and if no row was changed the event lost the race. With JPA a @Version column gives an OptimisticLockException. Only the winner may then execute external actions such as a refund, ideally with an idempotency key.'],
  ['t', 'How do you persist a state machine?', 'I store the name of the state in a column, never the ordinal, because an inserted constant would shift the meaning of old rows. State objects are created from the name by a small factory; with sealed records the additional data are stored in columns or as JSON.\nIn many domains I also write each transition into a history table with from, to, time and user, since the question who cancelled this always comes. New states are a compatible change if old servers can still read the data during the roll-out, so I deploy the code that understands the state first and write it later.'],
  ['t', 'How do you test a state machine?', 'I test the table. A parameterised test runs over all combinations of state and event and compares the result with the expected next state or with a refusal. For four states and three events that is twelve cases, and none is forgotten, because the test iterates over values() and fails for a combination without an expectation.\nIn addition I check properties: each state can be reached from the start, each non-final state has a way out, and final states refuse everything. Then come a few complete paths, such as new, paid, shipped, that also check the side effects. If the transition is a pure function, all this works without mocks.'],
  ['t', 'Name examples of state machines in the JDK and in frameworks.', 'Thread has the enum Thread.State with NEW, RUNNABLE, BLOCKED, WAITING, TIMED_WAITING and TERMINATED, and start is legal only in NEW. An Iterator allows remove only after next. A Stream is consumed after its terminal operation, a Scanner may be closed. An ExecutorService goes from running through shutdown to terminated. They report misuse with an IllegalStateException or a subclass.\nJPA entities are transient, managed, detached or removed, and persist or merge behave accordingly. A circuit breaker is closed, open or half open. In Spring there is Spring Statemachine, and workflow engines store long-running machines in a database.'],
  ['t', 'Design a vending machine with this pattern.', 'I start with the events insert(coin), select(product) and refund() and the states Idle, HasMoney, and SoldOut. The table shows the interesting cells: select in Idle is refused with a message, insert in HasMoney adds to the amount, refund in Idle does nothing, insert in SoldOut returns the coin at once.\nThe context holds the stock and the amount, the states decide. select in HasMoney checks price and stock, gives out the product and the change, and returns Idle or, if that was the last item, SoldOut. If the hardware can fail while dispensing, I add a state Dispensing, so that a crash in between can be recognised after a restart. A lock per machine serialises the events.'],
  ['c', 'Vending machine', 'Write `class Vending` with constructor `Vending(int price, int stock)`, `void insert(int coins)`, `int select()` (gives out one item, returns the change), `int refund()` (returns the inserted money, 0 if there is none) and `String state()`: `"IDLE"`, `"HAS_MONEY"` or `"SOLD_OUT"`. Illegal calls throw `IllegalStateException`: `insert` when sold out, `select` when idle or sold out, `select` with too little money (the money stays inside).',
    `class Vending {
    private int price, stock, money;
    Vending(int price, int stock) { this.price = price; this.stock = stock; }
    void insert(int coins) { money += coins; }
    int select() { stock--; return money - price; }
    int refund() { return money; }
    String state() { return money > 0 ? "HAS_MONEY" : "IDLE"; }
}`,
    `java.util.function.Predicate<Runnable> refused = r -> { try { r.run(); return false; } catch (IllegalStateException e) { return true; } };
Vending v = new Vending(3, 2);
checkEq("IDLE", v.state(), "start");
check(refused.test(v::select), "select without money");
v.insert(2);
check(refused.test(v::select), "too little money");
checkEq("HAS_MONEY", v.state(), "money is kept");
v.insert(2);
checkEq(1, v.select(), "change");
checkEq("IDLE", v.state(), "back to idle");
checkEq(0, v.refund(), "nothing to refund");
v.insert(5);
checkEq(5, v.refund(), "refund");
checkEq(0, v.refund(), "only once");
v.insert(3);
checkEq(0, v.select(), "exact amount");
checkEq("SOLD_OUT", v.state(), "last item");
check(refused.test(() -> v.insert(1)), "no money when sold out");
check(refused.test(v::select), "nothing to select");
checkEq("SOLD_OUT", new Vending(1, 0).state(), "empty from the start");`,
    `class Vending {
    private interface State {
        default State insert(int c) { throw new IllegalStateException("insert when " + name()); }
        default State select() { throw new IllegalStateException("select when " + name()); }
        String name();
    }
    private final class Idle implements State {
        public State insert(int c) { money += c; return new HasMoney(); }
        public String name() { return "IDLE"; }
    }
    private final class HasMoney implements State {
        public State insert(int c) { money += c; return this; }
        public State select() {
            if (money < price) throw new IllegalStateException("need " + (price - money) + " more");
            stock--;
            change = money - price;
            money = 0;
            return start();
        }
        public String name() { return "HAS_MONEY"; }
    }
    private final class SoldOut implements State {
        public String name() { return "SOLD_OUT"; }
    }

    private final int price;
    private int stock, money, change;
    private State state;

    Vending(int price, int stock) { this.price = price; this.stock = stock; state = start(); }

    private State start() { return stock > 0 ? new Idle() : new SoldOut(); }

    void insert(int coins) { state = state.insert(coins); }
    int select() { state = state.select(); return change; }
    int refund() {
        int back = money;
        money = 0;
        state = start();
        return back;
    }
    String state() { return state.name(); }
}`],
  ['c', 'Transition table', 'Write `class Machine<S, E>` with constructor `Machine(S start)`, `Machine<S, E> on(S from, E event, S to)` (returns `this`; a second target for the same `from`/`event` → `IllegalArgumentException`), `S fire(E event)` (moves and returns the new state; no transition → `IllegalStateException`, state unchanged), `S state()` and `Set<S> unreachable(Collection<S> all)`: all states that cannot be reached from the **start** state.',
    `import java.util.*;

class Machine<S, E> {
    private S state;
    Machine(S start) { state = start; }
    Machine<S, E> on(S from, E event, S to) { return this; }
    S fire(E event) { return state; }
    S state() { return state; }
    Set<S> unreachable(Collection<S> all) { return new HashSet<>(all); }
}`,
    `Machine<String, Character> m = new Machine<String, Character>("new")
    .on("new", 'p', "paid").on("paid", 's', "shipped").on("paid", 'c', "cancelled")
    .on("new", 'c', "cancelled").on("returned", 'c', "archived");
boolean dup = false;
try { m.on("new", 'p', "shipped"); } catch (IllegalArgumentException e) { dup = true; }
check(dup, "ambiguous transition");
boolean ill = false;
try { m.fire('s'); } catch (IllegalStateException e) { ill = true; }
check(ill, "ship in new");
checkEq("new", m.state(), "unchanged after a refusal");
checkEq("paid", m.fire('p'), "pay");
checkEq("shipped", m.fire('s'), "ship");
checkEq(Set.of("returned", "archived"), m.unreachable(List.of("new", "paid", "shipped", "cancelled", "returned", "archived")), "counted from the start, not from the current state");`,
    `import java.util.*;

class Machine<S, E> {
    private final Map<S, Map<E, S>> table = new HashMap<>();
    private final S start;
    private S state;

    Machine(S start) { this.start = start; state = start; }

    Machine<S, E> on(S from, E event, S to) {
        if (table.computeIfAbsent(from, k -> new HashMap<>()).putIfAbsent(event, to) != null)
            throw new IllegalArgumentException("already defined: " + from + " / " + event);
        return this;
    }

    S fire(E event) {
        S next = table.getOrDefault(state, Map.of()).get(event);
        if (next == null) throw new IllegalStateException(event + " in " + state);
        return state = next;
    }

    S state() { return state; }

    Set<S> unreachable(Collection<S> all) {
        Set<S> seen = new HashSet<>(Set.of(start));
        Deque<S> todo = new ArrayDeque<>(seen);
        while (!todo.isEmpty())
            for (S next : table.getOrDefault(todo.pop(), Map.of()).values())
                if (seen.add(next)) todo.push(next);
        Set<S> rest = new HashSet<>(all);
        rest.removeAll(seen);
        return rest;
    }
}`],
  ['c', 'Circuit breaker', 'Write `class Breaker` with constructor `Breaker(int limit)` and `String call(Supplier<String> action)`. **CLOSED**: run the action; after `limit` failures (`RuntimeException`) **in a row** the breaker opens. **OPEN**: do not run the action, return `"open"`. `void timeout()` moves OPEN to **HALF_OPEN**: the next call is a trial; success closes, failure opens again. A failed action gives `"failed"`. `String state()` returns the name.',
    `import java.util.function.*;

class Breaker {
    private int failures;
    private final int limit;
    Breaker(int limit) { this.limit = limit; }
    String call(Supplier<String> action) {
        try { return action.get(); } catch (RuntimeException e) { failures++; return "failed"; }
    }
    void timeout() {}
    String state() { return failures >= limit ? "OPEN" : "CLOSED"; }
}`,
    `Supplier<String> bad = () -> { throw new RuntimeException("x"); };
int[] calls = {0};
Supplier<String> ok = () -> { calls[0]++; return "ok"; };
Breaker b = new Breaker(2);
b.call(bad);
checkEq("ok", b.call(ok), "closed runs");
b.call(bad);
checkEq("CLOSED", b.state(), "a success resets the counter");
checkEq("failed", b.call(bad), "second in a row");
checkEq("OPEN", b.state(), "opens at the limit");
checkEq("open", b.call(ok), "refuses quickly");
checkEq(1, calls[0], "action not run while open");
b.timeout();
checkEq("HALF_OPEN", b.state(), "trial phase");
b.call(bad);
checkEq("OPEN", b.state(), "one failure is enough in half open");
b.timeout();
checkEq("ok", b.call(ok), "trial succeeds");
b.timeout();
checkEq("CLOSED", b.state(), "timeout has no effect when closed");
b.call(bad);
checkEq("CLOSED", b.state(), "counter starts at zero again");`,
    `import java.util.function.*;

class Breaker {
    private enum St { CLOSED, OPEN, HALF_OPEN }
    private final int limit;
    private St state = St.CLOSED;
    private int failures;

    Breaker(int limit) { this.limit = limit; }

    String call(Supplier<String> action) {
        if (state == St.OPEN) return "open";
        try {
            String result = action.get();
            failures = 0;
            state = St.CLOSED;
            return result;
        } catch (RuntimeException e) {
            failures++;
            if (state == St.HALF_OPEN || failures >= limit) state = St.OPEN;
            return "failed";
        }
    }
    void timeout() { if (state == St.OPEN) state = St.HALF_OPEN; }
    String state() { return state.name(); }
}`],
],
'dp-strategy': [
  ['m', 'What is the intent of Strategy?', ['Encapsulate interchangeable algorithms behind one interface', 'Restrict a class to one instance', 'Traverse a collection', 'Save and restore state'], 0, 'The algorithm varies independently of the code that uses it.'],
  ['m', 'Which design rule stands behind the pattern?', ['Inheritance over interfaces', 'Composition over inheritance', 'Speed over clarity', 'Static over dynamic'], 1, 'The context has a strategy instead of being a subclass per variant.'],
  ['m', 'What is the context in `Collections.sort(list, cmp)`?', ['The comparator', 'The list elements', 'The sort algorithm that calls the comparator', 'The class Person'], 2, 'It delegates the question of which element is smaller.'],
  ['m', 'What does a strategy interface need so that a lambda can implement it?', ['The annotation @FunctionalInterface', 'A generic type', 'A static method', 'Exactly one abstract method'], 3, 'The annotation only lets the compiler check this.'],
  ['m', 'What speaks for an own interface `Shipping` instead of `IntUnaryOperator`?', ['The name expresses the concept and prevents mix-ups', 'Lambdas are impossible otherwise', 'It is faster', 'JDK interfaces are deprecated'], 0, 'Any int function would fit an IntUnaryOperator.'],
  ['m', 'Where should the selection of the strategy stand?', ['In every method of the context', 'In one place, such as a registry', 'In each strategy', 'In the superclass'], 1, 'Otherwise the if ladder returns in several places.'],
  ['m', '`Map<String, Shipping> m` has no entry for the key. What does `m.get(key)` return?', ['The first entry', 'An empty Optional', '`null`', 'It throws NoSuchElementException'], 2, 'Check immediately and throw an exception with the known keys.'],
  ['m', 'What is an advantage of the strategy enum?', ['Other modules can add constants', 'Constants can be injected', 'It can be extended by inheritance', 'A constant without a rule does not compile'], 3, 'The family is closed and complete.'],
  ['m', 'When is an enum a poor carrier for strategies?', ['When a variant needs injected services or others must add variants', 'When there are three variants', 'When the rules are short', 'When names are needed'], 0, 'Then use an interface with beans.'],
  ['m', 'What does Spring inject into a parameter `Map<String, Shipping>`?', ['Only the primary bean', 'All beans of the type with their names as keys', 'All properties with the prefix shipping', 'An error, maps are not supported'], 1, 'A List<Shipping> is possible too and is sorted by @Order.'],
  ['m', 'Where does data that differs with every call belong?', ['In a field of the strategy', 'In a static variable', 'In the parameters of the method', 'In the class name'], 2, 'Strategies are shared between calls and threads.'],
  ['m', 'What belongs in the constructor of a strategy?', ['The current customer', 'The result', 'The context’s lock', 'Its fixed configuration, such as the percentage'], 3, 'It does not change from call to call.'],
  ['m', 'What is the Null Object in this pattern?', ['A strategy that does nothing, used instead of `null`', 'The value null itself', 'An empty map', 'An abstract class'], 0, 'The context needs no null check then.'],
  ['m', 'The context tests `shipping instanceof Pickup`. What is the cure?', ['A cast', 'A method such as `needsAddress()` in the interface', 'A second context', 'Reflection'], 1, 'The strategy itself should answer the question.'],
  ['m', 'How does Template Method differ from Strategy?', ['It has no abstract parts', 'It is chosen at run time', 'It varies steps by inheritance instead of composition', 'It needs a map'], 2, 'The frame is in the superclass and fixed at compile time.'],
  ['m', 'How does Decorator differ from Strategy?', ['It has another interface than the object', 'It works only with streams', 'It is always static', 'It adds something around the call instead of replacing the core'], 3, 'Skin versus guts.'],
  ['m', 'Which JDK type is a strategy for overload?', ['`RejectedExecutionHandler`', '`Runnable`', '`Iterator`', '`StringBuilder`'], 0, 'Abort, caller runs, discard, discard oldest.'],
  ['m', 'What does `ten.then(five)` have as its type if both are discounts?', ['`void`', 'A discount again', 'A list of discounts', '`Optional`'], 1, 'A combination can be used wherever a single strategy can.'],
  ['m', 'Two variants differ only in a number. What fits best?', ['Two classes', 'Two enums', 'A parameter or a table', 'A visitor'], 2, 'Different data do not need different algorithms.'],
  ['m', 'What is a contract test for strategies?', ['A test of the constructor', 'A test against production', 'A test without assertions', 'One shared test that runs against every implementation'], 3, 'It checks the rules that the interface cannot express.'],
  ['o', `IntUnaryOperator ten = c -> c - c * 10 / 100;
IntUnaryOperator five = c -> c - 5;
System.out.println(ten.andThen(five).applyAsInt(100) + " " + ten.compose(five).applyAsInt(100));`, ['85 85', '85 86', '86 85', '85 90'], 1, 'andThen: 90 − 5 = 85. compose: 95 − 9 (integer division of 950/100) = 86.'],
  ['o', `Map<String, IntBinaryOperator> ops = Map.of("+", (a, b) -> a + b, "-", (a, b) -> a - b, "max", Math::max);
int r = 10;
for (String op : List.of("+", "max", "-")) r = ops.get(op).applyAsInt(r, 12);
System.out.println(r);`, ['12', '22', '10', '0'], 2, '10 + 12 = 22, max(22, 12) = 22, 22 − 12 = 10.'],
  ['o', `List<String> w = new ArrayList<>(List.of("pear", "fig", "apple", "kiwi"));
w.sort(Comparator.comparing(String::length).thenComparing(Comparator.reverseOrder()));
System.out.println(w);`, ['[fig, kiwi, pear, apple]', '[apple, pear, kiwi, fig]', '[apple, fig, kiwi, pear]', '[fig, pear, kiwi, apple]'], 3, 'By length first; pear and kiwi have the same length and are ordered in reverse.'],
  ['o', `List<UnaryOperator<String>> steps = List.of(String::trim, String::toUpperCase, s -> s + "!");
UnaryOperator<String> all = steps.stream().reduce(UnaryOperator.identity(), (f, g) -> x -> g.apply(f.apply(x)));
System.out.println(all.apply(" hi "));`, ['HI!', ' HI !', 'hi!', '!HI'], 0, 'The reduction builds one function that runs the steps in order.'],
  ['o', `enum Op {
    PLUS("+") { int apply(int a, int b) { return a + b; } },
    TIMES("*") { int apply(int a, int b) { return a * b; } };
    final String sign;
    Op(String s) { sign = s; }
    abstract int apply(int a, int b);
}
public class Main {
    public static void main(String[] args) {
        for (Op o : Op.values()) System.out.print(3 + o.sign + 4 + "=" + o.apply(3, 4) + " ");
        System.out.println();
    }
}`, ['7=7 12=12', '3+4=7 3*4=12', 'PLUS=7 TIMES=12', '3+4=12 3*4=7'], 1, 'Each constant brings its own method body.'],
  ['o', `import java.util.function.*;
class Counter implements IntUnaryOperator {
    private int sum;
    public int applyAsInt(int x) { sum += x; return sum; }
}
public class Main {
    static int total(int[] xs, IntUnaryOperator f) { int t = 0; for (int x : xs) t += f.applyAsInt(x); return t; }
    public static void main(String[] args) {
        Counter shared = new Counter();
        System.out.println(total(new int[]{1, 2}, shared) + " " + total(new int[]{1, 2}, shared));
    }
}`, ['4 4', '3 3', '4 10', '4 7'], 2, 'First 1 + 3 = 4, then the kept sum gives 4 + 6 = 10: state in a shared strategy.'],
  ['o', `int rate = 10;
IntUnaryOperator discount = c -> c - c * rate / 100;
Supplier<IntUnaryOperator> factory = () -> c -> c - 1;
System.out.println(discount.applyAsInt(200) + factory.get().applyAsInt(200));`, ['180199', '200', '398', '379'], 3, '180 + 199 is an int addition.'],
  ['o', `Function<Integer, Function<Integer, Integer>> atLeast = limit -> c -> c >= limit ? c - 10 : c;
System.out.println(atLeast.apply(50).apply(50) + " " + atLeast.apply(50).apply(49));`, ['40 49', '40 39', '50 49', '50 39'], 0, 'The outer function configures the strategy, the inner one applies it.'],
  ['o', `Map<String, Supplier<List<Integer>>> kinds = new TreeMap<>();
kinds.put("array", ArrayList::new);
kinds.put("linked", LinkedList::new);
List<Integer> a = kinds.get("array").get(), b = kinds.get("array").get();
a.add(1);
System.out.println(b.size() + " " + kinds.get("linked").get().getClass().getSimpleName() + " " + kinds.get("tree"));`, ['1 LinkedList null', '0 LinkedList null', '0 ArrayList null', '1 LinkedList []'], 1, 'Each get() creates a new list; an unknown key yields null.'],
  ['o', `interface Tax { int of(int net); Tax NONE = n -> 0; }
class Bill {
    private Tax tax = Tax.NONE;
    Bill with(Tax t) { tax = t; return this; }
    int gross(int net) { return net + tax.of(net); }
}
public class Main {
    public static void main(String[] args) {
        Bill b = new Bill();
        System.out.println(b.gross(100) + " " + b.with(n -> n / 5).gross(100) + " " + b.gross(50));
    }
}`, ['100 120 50', 'null 120 60', '100 120 60', '120 120 60'], 2, 'The strategy is exchanged at run time and stays set afterwards.'],
  ['o', `Comparator<Integer> bad = (a, b) -> a - b;
Comparator<Integer> good = Integer::compare;
System.out.println((bad.compare(Integer.MIN_VALUE, 1) < 0) + " " + (good.compare(Integer.MIN_VALUE, 1) < 0));`, ['true true', 'true false', 'false false', 'false true'], 3, 'The subtraction overflows to a positive number and breaks the contract.'],
  ['o', `List<IntUnaryOperator> offers = List.of(c -> c - 7, c -> c * 9 / 10, c -> c > 100 ? c - 30 : c);
IntUnaryOperator best = c -> offers.stream().mapToInt(o -> o.applyAsInt(c)).min().orElse(c);
System.out.println(best.applyAsInt(50) + " " + best.applyAsInt(100) + " " + best.applyAsInt(200));`, ['43 90 170', '45 90 170', '43 93 170', '43 90 180'], 0, 'For 50 the fixed amount wins, for 100 the percentage, for 200 the large discount.'],
  ['t', 'Explain the Strategy pattern with an example from the JDK.', 'Strategy puts variants of an algorithm behind a common interface, so that the code using it does not know which variant it has. The best known example is sorting: List.sort contains the sorting algorithm and asks a Comparator which of two elements comes first. The method is the context, the comparator is the strategy, and the caller chooses it.\nWithout this division each order would need its own sort method. Since Java 8 the strategy is typically a lambda or a method reference, and comparators can be combined with thenComparing and reversed. Another example is the RejectedExecutionHandler of a thread pool.'],
  ['t', 'How have lambdas changed the pattern?', 'In the book each strategy is a class. If the interface has a single method, a lambda does the same in one line, and an existing method can be passed as a method reference. Many strategies no longer need a file, and functions that return lambdas, such as percent(10), replace small parametrised classes.\nThe idea stays the same: a context depends on an interface and the behaviour comes from outside. I still write a class if the variant has several methods, needs injected collaborators, is long, or should have a readable name in stack traces and logs. For domain concepts I define a named interface rather than using a bare Function.'],
  ['t', 'A method contains a long if ladder over a payment type. How do you refactor it?', 'First I make sure that tests cover each branch. Then I extract every branch into a method with the same signature, introduce an interface for it, and put the methods as references into a map from type to strategy. The ladder is replaced by a lookup. In the last step I treat the unknown type: an exception that names the key and the known ones.\nIf the variants need services, they become Spring beans that implement the interface with a method key(), and the context builds the map from the injected list. A new payment type is then a new class. I would not do all this for a single switch with three short cases, only when the distinction occurs in several places or the branches are long.'],
  ['t', 'Compare Strategy and Template Method.', 'Both separate what is common from what varies. Template Method uses inheritance: a superclass contains the algorithm as a final method and calls abstract steps that subclasses supply. The variant is fixed when the object is created, a class can have only one superclass, and the subclass depends on the internals of the frame.\nStrategy uses composition: the varying part is an object that the context receives. It can be exchanged at run time, combined and replaced by a fake in tests. In return the strategy gets only what is handed over. Today I prefer Strategy and pass steps as functions; Template Method is still useful in frameworks where many steps share protected state.'],
  ['t', 'How do you select a strategy in a Spring application?', 'Every variant is a bean that implements the interface. The context takes a Map<String, Shipping> in its constructor, and Spring fills it with all beans of the type and their names as keys. Or it takes a List<Shipping> and builds a map with a key method of the interface, which I prefer because the key is then checked by the compiler, for example as an enum.\nWith toMap a duplicate key fails at start-up, and a comparison with values() detects a missing one. For a selection by environment, not by request, I use profiles or @ConditionalOnProperty, so that only one bean exists. What I avoid is applicationContext.getBean(name) in the business code.'],
  ['t', 'What are the disadvantages of the pattern?', 'More types and an additional step of indirection: a reader who wants to know what happens must first find out which strategy is active. The client has to know the variants in order to choose, so some knowledge moves to it or to a registry. And the interface must suit all variants, therefore it tends to collect parameters that most of them ignore.\nThe pattern is excessive if the variants differ only in numbers, which belong into data, or if there is one place with a short switch. Shared strategies must not hold state per call. These costs are fine if the variants are long, tested separately or need to grow without changes to existing code.'],
  ['t', 'How do you test strategies and their context?', 'Each strategy gets its own unit tests with its special cases and borders, for example the weight at which the price jumps. That is easy, because it is a small function without a context. In addition I write one contract test that is executed for every implementation, such as the cost is never negative and never decreases with the weight, as a parameterised test over all beans or enum values.\nThe context is tested with a trivial strategy, a lambda like grams -> 42. Then the test shows that the context uses the result correctly and does not depend on real tariffs. Finally there is a test for the selection: known keys, unknown key, and completeness against the enum.'],
  ['t', 'What is a strategy enum, and when would you use it?', 'It is an enum whose constants carry their algorithm, either as a constant-specific method body or as a lambda passed to the constructor. A call such as Tariff.valueOf(name).cost(grams) selects and executes. The compiler guarantees that no constant lacks a rule, whereas a switch in a distant class can be forgotten when a constant is added.\nI use it for small closed families such as arithmetic operators, rounding modes or tariffs with simple formulas. It is not suited if variants need injected services, if other modules should add variants, or if tests need a fake. In that case the enum can remain as the key of a map to real implementation objects.'],
  ['t', 'How can strategies be combined?', 'If the combination has the same type as its parts, the context does not notice it. Two discounts one after another are a function that applies the second to the result of the first, and a list of them can be folded with reduce and the identity as the start value. The best of several is a function that evaluates all and takes the minimum. A condition can be a wrapper: atLeast(limit, discount).\nThis yields a small language of building blocks instead of a class for each campaign. One must watch the order, since ten percent and then five euros gives another result than the reverse, and rounding at each step. I also give important combinations a name for logs and the invoice.'],
  ['t', 'Which principles of SOLID does the pattern support?', 'Above all open/closed: a new variant is a new class or lambda, and the context stays as it is. Dependency inversion as well, because the context depends on an abstraction that it defines, and the details implement it. Single responsibility profits since each algorithm has its own reason to change and leaves the context.\nLiskov is the condition for success: every strategy must obey the contract of the interface, or the context starts to ask instanceof. Interface segregation appears when the interface has collected methods that only some variants need; then it should be split. A good example for all of them is PasswordEncoder in Spring Security.'],
  ['c', 'Tariff registry', 'Write `class Tariffs` with `Tariffs add(String key, IntUnaryOperator cost)` (returns `this`; keys are not case-sensitive; a duplicate key → `IllegalArgumentException`), `int cost(String key, int grams)` (unknown or `null` key → `IllegalArgumentException` with the message `unknown tariff: KEY, known: [a, b]`, keys in lower case and sorted) and `String cheapest(int grams)` (key of the cheapest tariff, for equal costs the alphabetically first).',
    `import java.util.*;
import java.util.function.*;

class Tariffs {
    private final Map<String, IntUnaryOperator> map = new HashMap<>();
    Tariffs add(String key, IntUnaryOperator cost) { map.put(key, cost); return this; }
    int cost(String key, int grams) { return map.get(key).applyAsInt(grams); }
    String cheapest(int grams) { return map.keySet().iterator().next(); }
}`,
    `Tariffs t = new Tariffs().add("Standard", g -> g <= 1000 ? 400 : 700).add("express", g -> 300 + g).add("bulk", g -> 700);
checkEq(400, t.cost("STANDARD", 1000), "case does not matter");
checkEq(301, t.cost("Express", 1), "lambda is used");
String msg = null;
try { t.cost("Drone", 1); } catch (IllegalArgumentException e) { msg = e.getMessage(); }
checkEq("unknown tariff: Drone, known: [bulk, express, standard]", msg, "helpful message");
msg = null;
try { t.cost(null, 1); } catch (IllegalArgumentException e) { msg = e.getMessage(); }
checkEq("unknown tariff: null, known: [bulk, express, standard]", msg, "null key");
boolean dup = false;
try { t.add("BULK", g -> 1); } catch (IllegalArgumentException e) { dup = true; }
check(dup, "duplicate");
checkEq(700, t.cost("bulk", 5), "old rule kept");
checkEq("express", t.cheapest(50), "cheapest for 50 g");
checkEq("bulk", t.cheapest(5000), "tie: alphabetical");`,
    `import java.util.*;
import java.util.function.*;

class Tariffs {
    private final Map<String, IntUnaryOperator> map = new TreeMap<>();

    Tariffs add(String key, IntUnaryOperator cost) {
        if (map.putIfAbsent(key.toLowerCase(Locale.ROOT), cost) != null)
            throw new IllegalArgumentException("duplicate tariff: " + key);
        return this;
    }

    int cost(String key, int grams) {
        IntUnaryOperator op = key == null ? null : map.get(key.toLowerCase(Locale.ROOT));
        if (op == null) throw new IllegalArgumentException("unknown tariff: " + key + ", known: " + map.keySet());
        return op.applyAsInt(grams);
    }

    String cheapest(int grams) {          // TreeMap order + min keeps the first of equal costs
        return map.keySet().stream().min(Comparator.comparingInt(k -> map.get(k).applyAsInt(grams))).orElseThrow();
    }
}`],
  ['c', 'Discount building blocks', 'Write `class Discounts` with static methods that all return `IntUnaryOperator` (cents → cents): `percent(int p)` (rounds the discount down), `minus(int cents)` (never below 0), `atLeast(int limit, IntUnaryOperator d)`, `best(IntUnaryOperator... all)` (lowest price; without arguments the price itself) and `inOrder(IntUnaryOperator... all)` (one after another).',
    `import java.util.function.*;

class Discounts {
    static IntUnaryOperator percent(int p) { return c -> c; }
    static IntUnaryOperator minus(int cents) { return c -> c - cents; }
    static IntUnaryOperator atLeast(int limit, IntUnaryOperator d) { return d; }
    static IntUnaryOperator best(IntUnaryOperator... all) { return all[0]; }
    static IntUnaryOperator inOrder(IntUnaryOperator... all) { return all[0]; }
}`,
    `checkEq(90, Discounts.percent(10).applyAsInt(99), "99 - 9 (rounded down)");
checkEq(0, Discounts.minus(500).applyAsInt(300), "not negative");
IntUnaryOperator big = Discounts.atLeast(5000, Discounts.minus(700));
checkEq(4999, big.applyAsInt(4999), "below the limit");
checkEq(4300, big.applyAsInt(5000), "limit included");
checkEq(4300, Discounts.best(Discounts.percent(10), big).applyAsInt(5000), "best");
checkEq(77, Discounts.best().applyAsInt(77), "no offers");
checkEq(850, Discounts.inOrder(Discounts.percent(10), Discounts.minus(50)).applyAsInt(1000), "percent first");
checkEq(855, Discounts.inOrder(Discounts.minus(50), Discounts.percent(10)).applyAsInt(1000), "minus first");
checkEq(5, Discounts.inOrder().applyAsInt(5), "empty chain");`,
    `import java.util.*;
import java.util.function.*;

class Discounts {
    static IntUnaryOperator percent(int p) { return c -> c - c * p / 100; }

    static IntUnaryOperator minus(int cents) { return c -> Math.max(0, c - cents); }

    static IntUnaryOperator atLeast(int limit, IntUnaryOperator d) {
        return c -> c >= limit ? d.applyAsInt(c) : c;
    }

    static IntUnaryOperator best(IntUnaryOperator... all) {
        return c -> Arrays.stream(all).mapToInt(d -> d.applyAsInt(c)).min().orElse(c);
    }

    static IntUnaryOperator inOrder(IntUnaryOperator... all) {
        return Arrays.stream(all).reduce(IntUnaryOperator.identity(), IntUnaryOperator::andThen);
    }
}`],
  ['c', 'Text formatter with rules', 'Write `class Formatter` with constructor `Formatter(Map<Class<?>, Function<Object, String>> rules, Function<Object, String> fallback)` and `String format(Object o)`. Use the rule for the exact class of `o`; otherwise the rule of its nearest **superclass** that has one; otherwise the fallback. `null` gives `"-"`. Add `String formatAll(List<?> list)`, which joins the results with `", "`.',
    `import java.util.*;
import java.util.function.*;

class Formatter {
    private final Map<Class<?>, Function<Object, String>> rules;
    private final Function<Object, String> fallback;
    Formatter(Map<Class<?>, Function<Object, String>> rules, Function<Object, String> fallback) {
        this.rules = rules; this.fallback = fallback;
    }
    String format(Object o) { return rules.get(o.getClass()).apply(o); }
    String formatAll(List<?> list) { return list.toString(); }
}`,
    `Formatter f = new Formatter(Map.of(
    Integer.class, o -> "#" + o,
    Number.class, o -> "n" + o,
    String.class, o -> "'" + o + "'"), o -> "?" + o);
checkEq("#5", f.format(5), "exact class");
checkEq("n5", f.format(5L), "superclass Number");
checkEq("'a'", f.format("a"), "string");
checkEq("?true", f.format(true), "fallback");
checkEq("-", f.format(null), "null");
checkEq("#1, 'x', -, n2.5", f.formatAll(Arrays.asList(1, "x", null, 2.5)), "list");
Formatter g = new Formatter(Map.of(Object.class, o -> "obj"), o -> "never");
checkEq("obj", g.format('c'), "Object is a superclass too");`,
    `import java.util.*;
import java.util.function.*;
import java.util.stream.*;

class Formatter {
    private final Map<Class<?>, Function<Object, String>> rules;
    private final Function<Object, String> fallback;

    Formatter(Map<Class<?>, Function<Object, String>> rules, Function<Object, String> fallback) {
        this.rules = Map.copyOf(rules);
        this.fallback = fallback;
    }

    String format(Object o) {
        if (o == null) return "-";
        for (Class<?> c = o.getClass(); c != null; c = c.getSuperclass()) {
            Function<Object, String> rule = rules.get(c);
            if (rule != null) return rule.apply(o);
        }
        return fallback.apply(o);
    }

    String formatAll(List<?> list) {
        return list.stream().map(this::format).collect(Collectors.joining(", "));
    }
}`],
],
'dp-template-method': [
  ['m', 'What is the intent of Template Method?', ['Define the skeleton of an algorithm and leave some steps to subclasses', 'Exchange a whole algorithm at run time', 'Create objects from a prototype', 'Wrap an object with extra behaviour'], 0, 'The structure is fixed, single steps vary.'],
  ['m', 'Which modifier fits the template method itself?', ['`abstract`', '`final`', '`private`', '`static`'], 1, 'No subclass can then change the order.'],
  ['m', 'Which modifiers fit an obligatory step?', ['`public static`', '`private final`', '`protected abstract`', '`public final`'], 2, 'Subclasses must supply it, callers do not see it.'],
  ['m', 'What is a hook?', ['A step without any implementation', 'The constructor of the frame', 'A static helper', 'A step with a default that a subclass may override'], 3, 'Often the default body is empty.'],
  ['m', 'What does the Hollywood principle say?', ['The framework calls your code, not the reverse', 'Always start with the user interface', 'Classes should be famous', 'Never use inheritance'], 0, 'Don’t call us, we’ll call you.'],
  ['m', 'A superclass constructor calls an overridden method that uses a field of the subclass. What value does `private List<String> l = new ArrayList<>()` have there?', ['An empty list', '`null`', 'An immutable list', 'It does not compile'], 1, 'Field initialisers of the subclass run only after super().'],
  ['m', 'Which `javac` lint option warns about overridable calls in constructors since Java 21?', ['`-Xlint:rawtypes`', '`-Xlint:serial`', '`-Xlint:this-escape`', '`-Xlint:cast`'], 2, 'It reports that this may be used before it is fully constructed.'],
  ['m', 'A hook’s Javadoc says “overriders must call super”. What is better?', ['Make it public', 'Make it static', 'Add a second constructor', 'Do the obligatory part in the frame and offer an empty hook'], 3, 'Then nothing can be forgotten.'],
  ['m', 'Which two methods must a read-only subclass of `AbstractList` implement?', ['`get` and `size`', '`add` and `remove`', '`iterator` and `equals`', '`contains` and `indexOf`'], 0, 'Everything else is built upon them.'],
  ['m', 'What does `AbstractList.add` do unless it is overridden?', ['It appends the element', 'It throws UnsupportedOperationException', 'It returns false', 'It copies the list'], 1, 'Modifying methods are optional hooks.'],
  ['m', 'Which method is the template method of `HttpServlet`?', ['`doGet`', '`init`', '`service`', '`destroy`'], 2, 'It distributes requests to doGet, doPost and the others.'],
  ['m', 'What is the default answer of `doPost` in `HttpServlet` for HTTP/1.1?', ['200', '404', '500', '405'], 3, 'The method is not supported unless the servlet overrides it.'],
  ['m', 'How does `JdbcTemplate` implement the idea?', ['With callbacks such as RowMapper instead of subclasses', 'With an abstract class that you extend', 'With code generation', 'With annotations only'], 0, 'The frame handles resources, the callback the row.'],
  ['m', 'What is the main technical difference from Strategy?', ['Strategy needs more memory', 'Template Method uses inheritance, Strategy composition', 'Strategy cannot use lambdas', 'Template Method works at run time only'], 1, 'Inheritance fixes the variant when the object is created.'],
  ['m', 'Format (3 kinds) and target (4 kinds) vary independently. How many concrete classes does pure inheritance need?', ['7', '4', '12', '3'], 2, 'Three times four; composition needs 3 + 4 parts.'],
  ['m', 'What can an interface with default methods **not** offer for a template?', ['An abstract step', 'A default step', 'Several supertypes', 'A `final` frame'], 3, 'Default methods can always be overridden.'],
  ['m', 'What does overriding `LinkedHashMap.removeEldestEntry` give you?', ['A size-limited cache', 'A sorted map', 'A thread-safe map', 'A multimap'], 0, 'If it returns true after a put, the eldest entry is removed.'],
  ['m', 'What replaced the superclass `TestCase` in JUnit 4 and later?', ['Interfaces', 'Annotations such as `@BeforeEach`', 'XML files', 'Static imports'], 1, 'The runner now holds the frame.'],
  ['m', 'Which sign shows that a frame does not fit a subclass?', ['The subclass is final', 'The frame has two abstract steps', 'A hook exists only for this one subclass', 'The steps have parameters'], 2, 'The superclass then knows its children.'],
  ['m', 'Why pass values to steps as parameters instead of protected fields?', ['Fields are slower', 'Protected fields are not inherited', 'Parameters are always immutable', 'Steps can be tested alone and depend less on the frame'], 3, 'A protected field is part of the contract with all subclasses.'],
  ['o', `abstract class Drink {
    final void make() { System.out.print("boil "); brew(); if (sugar()) System.out.print("sugar "); System.out.print("| "); }
    protected abstract void brew();
    protected boolean sugar() { return true; }
}
public class Main {
    public static void main(String[] args) {
        new Drink() { protected void brew() { System.out.print("tea "); } protected boolean sugar() { return false; } }.make();
        new Drink() { protected void brew() { System.out.print("coffee "); } }.make();
        System.out.println();
    }
}`, ['boil tea sugar | boil coffee sugar |', 'boil tea | boil coffee sugar |', 'tea boil | coffee boil sugar |', 'boil tea | boil coffee |'], 1, 'The first class overrides the hook, the second keeps the default.'],
  ['o', `class Base {
    Base() { init(); }
    void init() { System.out.print("base "); }
}
class Sub extends Base {
    int x = 5;
    void init() { System.out.print("x=" + x + " "); x = 8; }
}
public class Main {
    public static void main(String[] args) { System.out.println(new Sub().x); }
}`, ['base 5', 'x=5 8', 'x=0 5', 'x=0 8'], 2, 'init sees the default 0; afterwards the initialiser sets x to 5.'],
  ['o', `class Base {
    Base() { init(); }
    void init() {}
}
class Sub extends Base {
    int a;
    int b = 0;
    void init() { a = 1; b = 1; }
}
public class Main {
    public static void main(String[] args) { Sub s = new Sub(); System.out.println(s.a + " " + s.b); }
}`, ['0 0', '1 1', '0 1', '1 0'], 3, 'Only b has an initialiser, which overwrites the value set by init.'],
  ['o', `List<Integer> squares = new AbstractList<>() {
    public Integer get(int i) { return i * i; }
    public int size() { return 5; }
};
System.out.println(squares.contains(9) + " " + squares.indexOf(16) + " " + squares.subList(1, 3));`, ['true 4 [1, 4]', 'false -1 [1, 4]', 'true 4 [1, 4, 9]', 'true 16 [0, 1]'], 0, 'Everything is built on get and size.'],
  ['o', `List<Integer> l = new AbstractList<>() {
    public Integer get(int i) { return i; }
    public int size() { return 2; }
};
try { l.add(5); System.out.println(l); } catch (UnsupportedOperationException e) { System.out.println("unsupported " + l); }`, ['[0, 1, 5]', 'unsupported [0, 1]', '[0, 1]', 'unsupported []'], 1, 'add is an optional operation with a refusing default.'],
  ['o', `Map<Integer, String> m = new LinkedHashMap<>() {
    protected boolean removeEldestEntry(Map.Entry<Integer, String> e) { return size() > 2; }
};
for (int i = 1; i <= 4; i++) m.put(i, "v" + i);
m.put(3, "new");
System.out.println(m);`, ['{4=v4, 3=new}', '{1=v1, 2=v2}', '{3=new, 4=v4}', '{2=v2, 3=new, 4=v4}'], 2, 'Insertion order: overwriting key 3 does not move it.'],
  ['o', `abstract class Job {
    final String run() {
        StringBuilder sb = new StringBuilder("[");
        try { sb.append(step()); }
        catch (RuntimeException e) { sb.append("!").append(e.getMessage()); }
        finally { sb.append("]"); }
        return sb.toString();
    }
    abstract String step();
}
public class Main {
    public static void main(String[] args) {
        Job ok = new Job() { String step() { return "ok"; } };
        Job bad = new Job() { String step() { throw new IllegalStateException("no"); } };
        System.out.println(ok.run() + bad.run());
    }
}`, ['[ok][no]', '[ok]', '[ok][!no', '[ok][!no]'], 3, 'The frame handles the error and closes the bracket in every case.'],
  ['o', `abstract class A {
    final void run() { one(); two(); }
    private void one() { System.out.print("A1 "); }
    void two() { System.out.print("A2 "); }
}
class B extends A {
    void one() { System.out.print("B1 "); }
    void two() { System.out.print("B2 "); }
}
public class Main {
    public static void main(String[] args) { new B().run(); System.out.println(); }
}`, ['A1 B2 ', 'B1 B2 ', 'A1 A2 ', 'B1 A2 '], 0, 'A private method cannot be overridden; B.one is a new, unrelated method.'],
  ['o', `interface Greeter {
    String name();
    default String greet() { return "Hi " + name(); }
}
class Loud implements Greeter {
    public String name() { return "Ana"; }
    public String greet() { return Greeter.super.greet().toUpperCase() + "!"; }
}
public class Main {
    public static void main(String[] args) {
        Greeter g = () -> "Bo";
        System.out.println(g.greet() + " " + new Loud().greet());
    }
}`, ['Hi Bo Hi Ana', 'Hi Bo HI ANA!', 'HI BO! HI ANA!', 'Bo HI ANA!'], 1, 'The lambda supplies name; Loud overrides the frame, which cannot be final here.'],
  ['o', `import java.util.function.*;
class Around {
    static <T> T timed(StringBuilder log, Supplier<T> body) {
        log.append("<");
        try { return body.get(); } finally { log.append(">"); }
    }
}
public class Main {
    public static void main(String[] args) {
        StringBuilder log = new StringBuilder();
        int r = Around.timed(log, () -> { log.append("x"); return Around.timed(log, () -> 21) * 2; });
        System.out.println(log + " " + r);
    }
}`, ['<x> 42', '<<x>> 42', '<x<>> 42', '<x<>> 21'], 2, 'The inner frame is executed completely inside the outer one.'],
  ['o', `abstract class Report {
    final String build() { return head() + body() + foot(); }
    String head() { return "<"; }
    abstract String body();
    String foot() { return ">"; }
}
class Sales extends Report { String body() { return "sales"; } }
class Signed extends Sales { String foot() { return "/sig" + super.foot(); } }
public class Main {
    public static void main(String[] args) { System.out.println(new Signed().build() + new Sales().build()); }
}`, ['<sales><sales>', '<sales/sig><sales/sig>', '</sig>sales<sales>', '<sales/sig><sales>'], 3, 'Signed changes one hook, the frame and the body stay the same.'],
  ['o', `import java.util.*;
class Counting extends ArrayList<Integer> {
    int added;
    @Override public boolean add(Integer i) { added++; return super.add(i); }
    @Override public boolean addAll(Collection<? extends Integer> c) { added += c.size(); return super.addAll(c); }
}
public class Main {
    public static void main(String[] args) {
        Counting c = new Counting();
        c.add(1);
        c.addAll(List.of(2, 3));
        System.out.println(c.added + " " + c.size());
    }
}`, ['3 3', '5 3', '1 3', '3 2'], 0, 'ArrayList.addAll does not call add. With HashSet it would give a double count: an undocumented self-call.'],
  ['t', 'Explain Template Method with an example.', 'Several imports have the same course: open, read, convert, save, close. Only reading and converting depend on the format. In the pattern an abstract class contains this course as a final method, the template method, and calls abstract protected methods for the varying steps. A CSV and an XML subclass implement only these steps.\nThe order, the error handling and the closing exist once, so a correction applies to all formats. In addition there may be hooks, methods with an empty default that a subclass can override if needed. The JDK uses this for AbstractList: with get and size implemented you receive a complete read-only list.'],
  ['t', 'When do you prefer Strategy or callbacks to Template Method?', 'As soon as the varying step is a function without shared state. Then I pass it as a lambda to a method that contains the frame, such as inTransaction(work). The caller needs no class, no superclass is used up, and two varying steps can be combined freely, whereas inheritance would require a class for every combination.\nI keep the superclass if there are several related steps that work on common protected state, if hooks with defaults are important, or if a framework prescribes it. Testing is an argument as well: a callback can be tested alone, a subclass only together with its frame.'],
  ['t', 'Why must a constructor not call an overridable method?', 'The constructor of the superclass runs before the field initialisers and the constructor body of the subclass. If it calls a method that the subclass has overridden, this method works on an object that is only half built: reference fields are null, numbers are 0, and even final fields can be seen without their value. The result is a NullPointerException, or a value that the initialiser overwrites later.\nTherefore construction and execution are separated: the constructor only stores its arguments, and a final method such as start calls the steps. If something must happen after construction, a static factory method can create the object and then call it. The compiler option this-escape helps to find such cases.'],
  ['t', 'What is the fragile base class problem?', 'A change in a superclass that looks harmless breaks subclasses, because these depend on details of the implementation. Examples: the frame starts to call its own public method, which a subclass has overridden, so something is counted twice; a new protected method accidentally has the name of an existing one in a subclass; a hook is called earlier than before.\nTo limit this, I make everything private or final that is not meant to be overridden, document for each step when and how often it is called, keep the hierarchy at two levels and make the concrete classes final. If a class was not designed for inheritance, it should prohibit it, and variation is done by composition.'],
  ['t', 'Where does the JDK or the Servlet API use Template Method?', 'In the collections there are AbstractList, AbstractMap and AbstractSet, which build a whole interface upon two or three primitive methods. InputStream implements the block-wise read with the abstract read of one byte. ThreadPoolExecutor offers the hooks beforeExecute and afterExecute, and LinkedHashMap has removeEldestEntry, with which one writes an LRU cache in one line.\nIn the Servlet API, HttpServlet.service examines the HTTP method and calls doGet, doPost and so on. A servlet overrides the methods it supports; the others answer 405. The container calls, my class is called, which is the Hollywood principle.'],
  ['t', 'Why are Spring’s classes called `JdbcTemplate` or `TransactionTemplate`?', 'They contain the fixed course of a technical operation and leave one step to the user, hence template. JdbcTemplate gets the connection, creates the statement, executes it, iterates over the result, translates SQLExceptions and closes everything. The user supplies the SQL and a RowMapper. TransactionTemplate opens a transaction, runs the callback, and commits or rolls back.\nIn contrast to the pattern in the book there is no inheritance: the varying step is an interface with one method, today a lambda. So it is a mixture of Template Method in its intent and Strategy in its technique, often called template with callback.'],
  ['t', 'What is the difference between an abstract step and a hook, and how do you design hooks?', 'An abstract step is obligatory: without it the algorithm cannot work, and the compiler enforces it. A hook has a sensible default, often nothing or a boolean, and is offered for special wishes. The distinction tells the implementer what he has to think about.\nI name hooks after the moment, such as beforeSave or afterCommit, or after the question, such as shouldSkip. The default must be correct without knowledge of the subclass. I avoid hooks that need a call of super, by letting the frame do its own part in a private method. And I add a hook only when a real subclass needs it, since every hook is a promise for the future.'],
  ['t', 'Can an interface with default methods replace the abstract class?', 'For small templates yes. The interface has one abstract method and default methods that use it, as in Comparator with reversed and thenComparing. The implementing class keeps its superclass, may implement several such interfaces, and lambdas are possible.\nThree things do not work. A default method cannot be final, so the order of the steps can be overridden. There are no instance fields, so no shared state like a counter or an open resource. And all steps are public, thus visible to every caller. If the order must be guaranteed or steps should stay internal, the abstract class remains the right choice, or a final class that receives the steps as functions.'],
  ['t', 'How do you test a class hierarchy with a template method?', 'I test the frame once with a tiny subclass written in the test that records the calls. It checks the order, the behaviour if a step throws, and that the resource is closed in this case too. Then the concrete subclasses need tests only for their steps, for instance parse with good and bad lines, which works well if the steps have parameters and return values.\nIf I notice that I have to set up the entire frame to check one conversion, that is a hint about the design: the step should be a function or object of its own. With the callback form these tests are trivial, because the step is an ordinary method.'],
  ['t', 'Refactor two almost identical classes. How do you proceed?', 'First tests for both, so that I notice changes. Then I make the methods as similar as possible: same names, same order, differences extracted into small methods with the same signature. After that the common method is textually identical in both classes, and the differences are visible as a list of methods.\nNow I decide. If there are one or two differences without shared state, I move the common method into one class and pass the differences as functions. If there are several related differences, I create an abstract superclass, pull the common method up, make it final and declare the others abstract. Before that I ask whether both classes really change for the same reason, because a coincidental similarity should not be joined.'],
  ['c', 'Report frame', 'Write `abstract class Report` with `final String build(List<Integer> values)`: the title in the first line, then one line per value from `line(int)`, then the footer if it is not empty; lines joined with `\\n`. Steps: `protected abstract String title()`, hook `protected String line(int v)` (default: the number), hook `protected String footer(int sum)` (default `""`), hook `protected boolean include(int v)` (default true; the sum counts included values only).',
    `import java.util.*;

abstract class Report {
    final String build(List<Integer> values) { return title(); }
    protected abstract String title();
    protected String line(int v) { return "" + v; }
    protected String footer(int sum) { return ""; }
    protected boolean include(int v) { return true; }
}`,
    `Report plain = new Report() { protected String title() { return "Plain"; } };
checkEq("Plain\\n1\\n2", plain.build(List.of(1, 2)), "defaults");
checkEq("Plain", plain.build(List.of()), "no values, no footer");
Report fancy = new Report() {
    protected String title() { return "Positive"; }
    protected String line(int v) { return "- " + v; }
    protected boolean include(int v) { return v > 0; }
    protected String footer(int sum) { return "sum " + sum; }
};
checkEq("Positive\\n- 5\\n- 7\\nsum 12", fancy.build(List.of(5, -3, 7)), "hooks");
checkEq("Positive\\nsum 0", fancy.build(List.of(-1)), "all excluded");
check(java.lang.reflect.Modifier.isFinal(Report.class.getDeclaredMethod("build", List.class).getModifiers()), "build is final");`,
    `import java.util.*;

abstract class Report {
    final String build(List<Integer> values) {
        List<String> out = new ArrayList<>();
        out.add(title());
        int sum = 0;
        for (int v : values) {
            if (!include(v)) continue;
            out.add(line(v));
            sum += v;
        }
        String foot = footer(sum);
        if (!foot.isEmpty()) out.add(foot);
        return String.join("\\n", out);
    }
    protected abstract String title();
    protected String line(int v) { return "" + v; }
    protected String footer(int sum) { return ""; }
    protected boolean include(int v) { return true; }
}`],
  ['c', 'Execute around with retry', 'Write `class Retry` with `static <T> T call(int maxAttempts, Supplier<T> work, Consumer<RuntimeException> onFailure)`. Run `work`; on a `RuntimeException` call `onFailure` with it and try again, at most `maxAttempts` runs in total. If the last attempt fails too, throw **its** exception, with the earlier ones attached as suppressed (in order). `maxAttempts < 1` → `IllegalArgumentException`.',
    `import java.util.function.*;

class Retry {
    static <T> T call(int maxAttempts, Supplier<T> work, Consumer<RuntimeException> onFailure) {
        return work.get();
    }
}`,
    `int[] n = {0};
List<String> log = new ArrayList<>();
String r = Retry.call(3, () -> { if (++n[0] < 3) throw new IllegalStateException("e" + n[0]); return "ok" + n[0]; }, e -> log.add(e.getMessage()));
checkEq("ok3", r, "third attempt succeeds");
checkEq(List.of("e1", "e2"), log, "failures reported");
n[0] = 0;
RuntimeException last = null;
try { Retry.call(3, () -> { throw new IllegalStateException("f" + ++n[0]); }, e -> {}); } catch (RuntimeException e) { last = e; }
checkEq("f3", last.getMessage(), "last exception");
checkEq(3, n[0], "no fourth attempt");
checkEq(List.of("f1", "f2"), Arrays.stream(last.getSuppressed()).map(Throwable::getMessage).toList(), "earlier ones suppressed");
boolean ill = false;
try { Retry.call(0, () -> 1, e -> {}); } catch (IllegalArgumentException e) { ill = true; }
check(ill, "zero attempts");
checkEq(null, Retry.<String>call(2, () -> null, e -> {}), "null is a valid result");
RuntimeException same = new RuntimeException("same");
try { Retry.call(2, () -> { throw same; }, e -> {}); } catch (RuntimeException e) { checkEq(same, e, "the same instance twice must not break it"); }`,
    `import java.util.*;
import java.util.function.*;

class Retry {
    static <T> T call(int maxAttempts, Supplier<T> work, Consumer<RuntimeException> onFailure) {
        if (maxAttempts < 1) throw new IllegalArgumentException("maxAttempts: " + maxAttempts);
        List<RuntimeException> earlier = new ArrayList<>();
        for (int attempt = 1; ; attempt++) {
            try {
                return work.get();
            } catch (RuntimeException e) {
                onFailure.accept(e);
                if (attempt == maxAttempts) {
                    for (RuntimeException x : earlier) if (x != e) e.addSuppressed(x);   // self-suppression is illegal
                    throw e;
                }
                earlier.add(e);
            }
        }
    }
}`],
  ['c', 'A list from two methods', 'Write `final class Range extends AbstractList<Integer>` with constructor `Range(int from, int to, int step)`: the numbers `from, from + step, …` that are **less than** `to` (`step > 0`, otherwise `IllegalArgumentException`; empty if `from >= to`). Store no elements. `get` outside the range → `IndexOutOfBoundsException`. Override `contains(Object)` so that it needs no loop.',
    `import java.util.*;

final class Range extends AbstractList<Integer> {
    Range(int from, int to, int step) {}
    @Override public Integer get(int i) { return i; }
    @Override public int size() { return 0; }
}`,
    `Range r = new Range(2, 11, 3);
checkEq(List.of(2, 5, 8), r, "equals works in both directions");
checkEq(3, new Range(2, 10, 3).size(), "10 excluded, size rounds up");
checkEq(4, new Range(2, 12, 3).size(), "11 included");
checkEq(0, new Range(5, 5, 1).size(), "empty");
checkEq(0, new Range(9, 5, 1).size(), "from after to");
check(r.contains(8) && !r.contains(9) && !r.contains(11) && !r.contains("8") && !r.contains(null) && !r.contains(-1), "contains");
check(new Range(0, Integer.MAX_VALUE, 1).contains(2_000_000_000), "large range, no loop");
checkEq(15, r.stream().mapToInt(Integer::intValue).sum(), "stream");
int bad = 0;
for (int i : new int[]{-1, 3}) try { r.get(i); } catch (IndexOutOfBoundsException e) { bad++; }
checkEq(2, bad, "bounds");
boolean ill = false;
try { new Range(1, 2, 0); } catch (IllegalArgumentException e) { ill = true; }
check(ill, "step 0");`,
    `import java.util.*;

final class Range extends AbstractList<Integer> {
    private final int from, step, size;

    Range(int from, int to, int step) {
        if (step <= 0) throw new IllegalArgumentException("step: " + step);
        this.from = from;
        this.step = step;
        long span = (long) to - from;
        this.size = span <= 0 ? 0 : (int) Math.min(Integer.MAX_VALUE, (span + step - 1) / step);
    }

    @Override public Integer get(int i) {
        Objects.checkIndex(i, size);
        return from + i * step;
    }

    @Override public int size() { return size; }

    @Override public boolean contains(Object o) {
        if (!(o instanceof Integer x)) return false;
        long diff = (long) x - from;
        return diff >= 0 && diff % step == 0 && diff / step < size;
    }
}`],
],
'dp-visitor': [
  ['m', 'What is the intent of Visitor?', ['Add operations to a set of classes without changing these classes', 'Visit web pages in order', 'Limit the number of instances', 'Notify objects of a change'], 0, 'An operation becomes a class with one method per element type.'],
  ['m', 'What does `accept` in `Add` do?', ['It evaluates the sum', 'It calls `v.visitAdd(this)`', 'It checks a permission', 'It copies the node'], 1, 'The node only tells the visitor what it is.'],
  ['m', 'How does Java select among overloaded methods?', ['By the run-time type of the argument', 'By the number of calls', 'By the declared type of the argument at compile time', 'By the return type'], 2, 'Only the receiver is resolved at run time.'],
  ['m', 'What does double dispatch mean?', ['Every method is called twice', 'Two threads work together', 'A method has two parameters', 'The executed code depends on the run-time types of two objects'], 3, 'Here the element and the visitor.'],
  ['m', 'Why must every element class write its own `accept`?', ['Only there does `this` have the static type of the element', 'Interfaces have no methods', 'For better speed', 'Because accept is private'], 0, 'In a superclass, this would be an Expr again.'],
  ['m', 'What must change for a new **operation**?', ['All elements', 'Nothing existing, one visitor class is added', 'The interface Expr', 'All visitors'], 1, 'This is the strength of the pattern.'],
  ['m', 'What must change for a new **element type**?', ['Nothing', 'Only the client', 'The visitor interface and every visitor', 'Only the superclass'], 2, 'This is its weakness.'],
  ['m', 'What is the expression problem about?', ['Regular expressions', 'Lambda syntax', 'Operator precedence', 'Adding both new types and new operations without editing existing code'], 3, 'Classes make types cheap, visitors make operations cheap.'],
  ['m', 'What replaces Visitor for your own closed types in Java 21?', ['A sealed interface with an exhaustive `switch`', 'An abstract class with fields', 'Reflection', 'A map from class to name'], 0, 'The compiler checks that each type is handled.'],
  ['m', 'Why should such a `switch` have no `default`?', ['default is slower', 'Otherwise the compiler no longer reports a missing new type', 'default is not allowed with patterns', 'It would be executed first'], 1, 'A default hides forgotten cases.'],
  ['m', 'What is the advantage of `Visitor<R>` with a return value over a `void` visitor?', ['It is needed for records', 'It saves accept', 'The visitor needs no state for the result and can be reused', 'It works without interfaces'], 2, 'Nobody must reset a field before the next walk.'],
  ['m', 'A visitor collects names in a field. What is the rule?', ['Make the field static', 'Share it among all threads', 'Never read it', 'Create a new visitor for each walk'], 3, 'Otherwise the results of two walks are mixed.'],
  ['m', 'When must the visitor itself control the walk to the children?', ['When the results of the children are needed or a branch may be skipped', 'When the tree is a list', 'Always', 'When there is only one type'], 0, 'For evaluation and printing it determines the order.'],
  ['m', 'What does `FileVisitResult.SKIP_SUBTREE` do in `preVisitDirectory`?', ['It ends the whole walk', 'It does not enter this directory', 'It skips one file', 'It deletes the directory'], 1, 'The walk continues with the next sibling.'],
  ['m', 'Where do you delete a directory in a `FileVisitor` that removes a tree?', ['In `preVisitDirectory`', 'In `visitFile`', 'In `postVisitDirectory`', 'In `visitFileFailed`'], 2, 'Only then is it empty.'],
  ['m', 'What does the JDK’s Class-File API (Java 24) use instead of ASM’s visitors?', ['Reflection', 'Annotations', 'XML', 'Sealed types with pattern matching'], 3, 'JEP 484 gives the reasons for this choice.'],
  ['m', 'Which pattern usually builds the structure that a visitor walks through?', ['Composite', 'Singleton', 'Adapter', 'Command'], 0, 'Tree of parts and wholes.'],
  ['m', 'The object graph has cycles. What does the visitor need?', ['A bigger heap', 'A set of nodes already visited, by identity', 'Nothing', 'A second accept method'], 1, 'Otherwise it never ends.'],
  ['m', '`area()` belongs to the core of `Shape`. How should you write it?', ['As a visitor', 'With reflection', 'As an ordinary polymorphic method', 'As a static map'], 2, 'Visitor and switch are for operations foreign to the type.'],
  ['m', 'Why do published visitor interfaces often have `default` methods?', ['For speed', 'Because abstract methods are forbidden there', 'To allow lambdas', 'So that a new element type does not break the visitors of users'], 3, 'The price is that the compiler no longer reports missing cases.'],
  ['o', `class A {}
class B extends A {}
public class Main {
    static String f(A a) { return "A"; }
    static String f(B b) { return "B"; }
    public static void main(String[] args) {
        A x = new B();
        System.out.println(f(x) + f((B) x) + f(new B()));
    }
}`, ['BBB', 'ABB', 'AAB', 'ABA'], 1, 'The static type decides: A, B, B.'],
  ['o', `interface V { String num(); String txt(); }
interface N { String accept(V v); }
class Num implements N { public String accept(V v) { return v.num(); } }
class Txt implements N { public String accept(V v) { return v.txt(); } }
class Json implements V { public String num() { return "1"; } public String txt() { return "q"; } }
class Xml implements V { public String num() { return "<n>"; } public String txt() { return "<t>"; } }
public class Main {
    public static void main(String[] args) {
        N[] ns = {new Txt(), new Num()};
        for (V v : new V[]{new Xml(), new Json()}) for (N n : ns) System.out.print(n.accept(v));
        System.out.println();
    }
}`, ['<n><t>1q', 'q1<t><n>', '<t><n>q1', '<t>q<n>1'], 2, 'Outer loop: the visitor, inner loop: the nodes txt, num.'],
  ['o', `class Base {
    String accept(V v) { return v.visit(this); }
}
class Leaf extends Base {}
class V {
    String visit(Base b) { return "base"; }
    String visit(Leaf l) { return "leaf"; }
}
public class Main {
    public static void main(String[] args) { System.out.println(new Leaf().accept(new V())); }
}`, ['leaf', 'null', 'It prints both', 'base'], 3, 'accept is inherited, so this has the static type Base: the reason why every element needs its own accept.'],
  ['o', `sealed interface E permits N, A, M {}
record N(int v) implements E {}
record A(E l, E r) implements E {}
record M(E l, E r) implements E {}
public class Main {
    static int ops(E e) {
        return switch (e) {
            case N n -> 0;
            case A(E l, E r) -> 1 + ops(l) + ops(r);
            case M(E l, E r) -> 10 + ops(l) + ops(r);
        };
    }
    public static void main(String[] args) {
        System.out.println(ops(new A(new M(new N(1), new N(2)), new A(new N(3), new N(4)))));
    }
}`, ['12', '3', '21', '11'], 0, 'Two additions and one multiplication: 1 + 10 + 1.'],
  ['o', `sealed interface E permits N, A {}
record N(int v) implements E {}
record A(E l, E r) implements E {}
public class Main {
    static String show(E e) {
        return switch (e) {
            case A(N(var a), N(var b)) when a == b -> "2*" + a;
            case A(E l, E r) -> show(l) + "+" + show(r);
            case N(var v) -> "" + v;
        };
    }
    public static void main(String[] args) {
        System.out.println(show(new A(new A(new N(4), new N(4)), new A(new N(1), new N(2)))));
    }
}`, ['4+4+1+2', '2*4+1+2', '2*4+2*1', '8+3'], 1, 'The nested pattern with a guard fits only the first inner sum.'],
  ['o', `class Count {
    int n;
    void visit(Object o) {
        if (o instanceof java.util.List<?> l) l.forEach(this::visit); else n++;
    }
}
public class Main {
    public static void main(String[] args) {
        Count c = new Count();
        c.visit(java.util.List.of(1, java.util.List.of(2, 3), java.util.List.of()));
        System.out.print(c.n + " ");
        c.visit(java.util.List.of(4));
        System.out.println(c.n);
    }
}`, ['3 1', '4 5', '3 4', '5 6'], 2, 'The field is not reset, so the second walk counts on.'],
  ['o', `Object[] items = {1, "two", 3.0, 'c', null};
StringBuilder sb = new StringBuilder();
for (Object o : items) sb.append(switch (o) {
    case null -> "0";
    case Integer i when i > 5 -> "I";
    case Integer i -> "i";
    case String s -> "s";
    case Number n -> "n";
    default -> "?";
});
System.out.println(sb);`, ['Isn?0', 'iss?0', 'isnn0', 'isn?0'], 3, '1 is not greater than 5, 3.0 is another Number, a Character falls to default.'],
  ['o', `interface Item { int accept(Prices p); }
record Book(int cents) implements Item { public int accept(Prices p) { return p.book(this); } }
record Fruit(int perKg, int grams) implements Item { public int accept(Prices p) { return p.fruit(this); } }
interface Prices { int book(Book b); int fruit(Fruit f); }
public class Main {
    public static void main(String[] args) {
        Prices sale = new Prices() {
            public int book(Book b) { return b.cents() > 1000 ? b.cents() - 200 : b.cents(); }
            public int fruit(Fruit f) { return f.perKg() * f.grams() / 1000; }
        };
        int sum = 0;
        for (Item i : new Item[]{new Book(1500), new Book(900), new Fruit(400, 250)}) sum += i.accept(sale);
        System.out.println(sum);
    }
}`, ['2300', '2500', '2100', '2400'], 0, '1300 + 900 + 100.'],
  ['o', `class Node {
    final String name; final java.util.List<Node> kids = new java.util.ArrayList<>();
    Node(String n, Node... k) { name = n; kids.addAll(java.util.List.of(k)); }
    void accept(java.util.function.Consumer<Node> v) { kids.forEach(k -> k.accept(v)); v.accept(this); }
}
public class Main {
    public static void main(String[] args) {
        Node shared = new Node("s");
        Node root = new Node("r", new Node("a", shared), new Node("b", shared));
        StringBuilder sb = new StringBuilder();
        root.accept(n -> sb.append(n.name));
        System.out.println(sb);
    }
}`, ['rasbs', 'sasbr', 'sabr', 'rabs'], 1, 'Children first; the shared node is visited twice, since this is no longer a tree.'],
  ['o', `Map<Class<?>, Function<Object, String>> visitor = new HashMap<>();
visitor.put(Integer.class, o -> "int" + o);
visitor.put(Number.class, o -> "num" + o);
StringBuilder sb = new StringBuilder();
for (Object o : List.of(1, 2L)) {
    Function<Object, String> f = visitor.get(o.getClass());
    sb.append(f == null ? "none" : f.apply(o)).append(" ");
}
System.out.println(sb.toString().trim());`, ['int1 num2', 'num1 num2', 'int1 none', 'int1 long2'], 2, 'The map knows exact classes only; Long is not found under Number.'],
  ['o', `interface V<R> { R leaf(int v); R pair(T l, T r); }
interface T { <R> R accept(V<R> v); }
record L(int v) implements T { public <R> R accept(V<R> x) { return x.leaf(v); } }
record P(T l, T r) implements T { public <R> R accept(V<R> x) { return x.pair(l, r); } }
class Depth implements V<Integer> {
    public Integer leaf(int v) { return 1; }
    public Integer pair(T l, T r) { return 1 + Math.max(l.accept(this), r.accept(this)); }
}
class Mirror implements V<T> {
    public T leaf(int v) { return new L(v); }
    public T pair(T l, T r) { return new P(r.accept(this), l.accept(this)); }
}
public class Main {
    public static void main(String[] args) {
        T t = new P(new L(1), new P(new L(2), new L(3)));
        System.out.println(t.accept(new Depth()) + " " + t.accept(new Mirror()));
    }
}`, ['3 P[l=L[v=3], r=P[l=L[v=2], r=L[v=1]]]', '2 P[l=P[l=L[v=3], r=L[v=2]], r=L[v=1]]', '3 P[l=P[l=L[v=2], r=L[v=3]], r=L[v=1]]', '3 P[l=P[l=L[v=3], r=L[v=2]], r=L[v=1]]'], 3, 'A visitor may return a new tree; every pair is swapped on every level.'],
  ['o', `abstract class Walker {
    void number(int n) {}
    void text(String s) {}
    final void walk(Object... xs) {
        for (Object x : xs) {
            if (x instanceof Integer i) number(i);
            else if (x instanceof String s) text(s);
            else if (x instanceof Object[] a) walk(a);
        }
    }
}
public class Main {
    public static void main(String[] args) {
        int[] sum = {0};
        new Walker() { void number(int n) { sum[0] += n; } }.walk(1, "2", new Object[]{3, "x", new Object[]{4}}, 5L);
        System.out.println(sum[0]);
    }
}`, ['8', '10', '13', '1'], 0, '1 + 3 + 4; the text is ignored by the empty default and a Long is not an Integer.'],
  ['t', 'Explain the Visitor pattern and when it is worth it.', 'Visitor collects an operation over a set of element types in one class. The visitor interface has a method per element type, and each element has an accept method that calls the matching one with itself as argument. A new operation, for instance an export, is a new visitor, and the elements stay unchanged.\nIt is worth it if the types are stable and the operations are many, varied and foreign to the types: syntax trees, documents, file trees. If on the other hand new types are added often, each of them forces a change in every visitor, and ordinary polymorphic methods are the better choice.'],
  ['t', 'What is double dispatch, and why does Java need the detour via `accept`?', 'Java determines at run time only the implementation for the object before the dot. The arguments take part with their declared types when the compiler selects an overload. If I have an Expr variable and call visitor.visit(expr), then visit(Expr) is chosen, no matter which node it is.\nWith accept there are two virtual calls. The first, node.accept(visitor), leads to the class of the node. There this has the exact static type, so the call visitor.visitAdd(this) is unambiguous, and it leads virtually to the class of the visitor. Together the code depends on both run-time types. Therefore accept has to be written in every element class and cannot be inherited.'],
  ['t', 'How do sealed types and pattern matching change the pattern?', 'With a sealed interface the compiler knows all implementations. An operation can be written as a method with a switch over the types, and without a default the compiler demands that all are handled. This is the same safety as with the visitor interface, but without accept methods, without a visitor class, and the code of an operation is in one place. Record patterns also take the nodes apart, even nested.\nI still use the classic visitor if the hierarchy is not sealed or comes from a library for older Java versions, or if a framework walks a structure and users override only some callbacks. The trade-off of the expression problem remains the same in both forms.'],
  ['t', 'What is the expression problem?', 'It is the question of how to extend a program by new data types as well as new operations without changing existing code and without losing type safety. Think of a table with types as rows and operations as columns. Object-oriented code groups by rows: a new type is a new class, but a new operation touches all classes. Visitor and functional code group by columns: a new operation is one piece of code, a new type touches all operations.\nIn practice I decide by the expected growth. Payment methods grow as types, evaluations over a syntax tree grow as operations. In both cases the compiler should show me the places I need to edit, which is why I avoid default branches.'],
  ['t', 'Who should walk through the structure, the visitor or the elements?', 'If the elements do it, accept calls accept of all children and then the visit method. The visitors become very short, and the order is the same for all. That suits counting and collecting. The visitor cannot, however, skip branches or use the results of the children.\nFor evaluation, printing with brackets or transformations I let the visitor call accept on the children, because it has to combine their results. If many visitors only need a few types, a base visitor with a standard walk is useful, and each subclass overrides what it needs. SimpleFileVisitor works like this, with return values that additionally control the walk.'],
  ['t', 'Describe `Files.walkFileTree` as an example of the pattern.', 'The method walks through a directory tree and calls a FileVisitor. There are four callbacks: before a directory, for each file, for a file that could not be read, and after a directory. SimpleFileVisitor implements all with sensible defaults, so that one overrides only what is needed. Compared with the book there is no accept, because the walk is done by the method and there are only files and directories.\nThe result controls the walk: CONTINUE, SKIP_SUBTREE, SKIP_SIBLINGS or TERMINATE. For deleting a tree, files are removed in visitFile and directories in postVisitDirectory. Files.walk is shorter for simple searches, but it cannot skip a subtree or handle single errors.'],
  ['t', 'You add a type `Neg` to an expression tree that has ten visitors. What happens, and is that good or bad?', 'The visitor interface gets the method visitNeg, and all ten visitors stop compiling until they have implemented it. Within one project this is good: the compiler gives me a complete list of the places where I must decide what negation means, and none is forgotten. With a sealed interface and exhaustive switches the effect is the same.\nFor a published library it is bad, since the visitors of all users break. Therefore such libraries give the method a default, for example a call to visitOther, or publish a new base class per version, as javax.lang.model does. Then the code still compiles, but an unhandled type is discovered only at run time.'],
  ['t', 'What are the disadvantages of Visitor?', 'It is hard to read for people who do not know it: the control flow jumps between accept and visit. It couples all visitors to the list of types, so new types are expensive. Elements must expose their data so that visitors can work, which weakens encapsulation. A void visitor with fields has state and must not be reused or shared.\nThere are also technical points. Deep structures can overflow the stack, graphs with shared nodes or cycles need a set of visited nodes, and generic exceptions make the signatures complicated. For two operations on three types all this effort is not justified; there I take a switch or simple methods.'],
  ['t', 'How would you refactor a long `instanceof` chain?', 'First I look whether the types are mine and whether the set is closed. If so, I make the common interface sealed and convert the chain into a switch with type patterns. The final else that throws an exception disappears, since the compiler checks completeness. If the operation belongs to the core of the types, I move it into them as a polymorphic method instead.\nIf the types come from somewhere else and cannot be sealed, a switch with patterns and a deliberate default is still clearer than casts. The order needs care: specific types before general ones; for patterns the compiler reports a dominated case. Before the change I write tests with one object of each type.'],
  ['t', 'Compare Visitor with Iterator and Strategy.', 'An Iterator delivers the elements of a structure one after another and does not care about their class or what is done with them. The client has the loop. A Visitor distinguishes the types and contains the operation; the walk is done by the structure or by the visitor itself.\nA Strategy is an interchangeable algorithm for one kind of input. One could call a visitor a strategy with a method per element type, chosen by double dispatch. In Java 21 the three can be combined simply: a stream or iterator supplies the nodes, and a switch over the sealed type is the operation that is passed as a function.'],
  ['c', 'Shopping cart visitor', 'Given are `interface Item { <R> R accept(ItemVisitor<R> v); }`, `interface ItemVisitor<R> { R book(String title, int cents); R fruit(String name, int centsPerKg, int grams); }`. Write the records `Book(String title, int cents)` and `Fruit(String name, int centsPerKg, int grams)`, the visitor `Price` (`Integer`; fruit rounded down) and `Label` (`String`: `"title: 12.50"`, for fruit `"name 250 g: 1.00"`), and `class Cart` with `static int total(List<Item> items)`. Amounts: euros with two decimals and a point.',
    `import java.util.*;

interface ItemVisitor<R> { R book(String title, int cents); R fruit(String name, int centsPerKg, int grams); }
interface Item { <R> R accept(ItemVisitor<R> v); }
record Book(String title, int cents) implements Item { public <R> R accept(ItemVisitor<R> v) { return null; } }
record Fruit(String name, int centsPerKg, int grams) implements Item { public <R> R accept(ItemVisitor<R> v) { return null; } }
class Price implements ItemVisitor<Integer> {
    public Integer book(String title, int cents) { return cents; }
    public Integer fruit(String name, int centsPerKg, int grams) { return centsPerKg; }
}
class Label implements ItemVisitor<String> {
    public String book(String title, int cents) { return title; }
    public String fruit(String name, int centsPerKg, int grams) { return name; }
}
class Cart { static int total(List<Item> items) { return 0; } }`,
    `Item java = new Book("Java", 1250), kiwi = new Fruit("Kiwi", 400, 250), nut = new Fruit("Nut", 999, 1500);
checkEq(1250, java.accept(new Price()), "book price");
checkEq(100, kiwi.accept(new Price()), "fruit price");
checkEq(1498, nut.accept(new Price()), "rounded down");
checkEq("Java: 12.50", java.accept(new Label()), "book label");
checkEq("Kiwi 250 g: 1.00", kiwi.accept(new Label()), "fruit label");
checkEq("Pen: 0.05", new Book("Pen", 5).accept(new Label()), "leading zeros");
checkEq(2848, Cart.total(List.of(java, kiwi, nut)), "total");
checkEq(0, Cart.total(List.of()), "empty cart");
checkEq(2, java.<Integer>accept(new ItemVisitor<>() {
    public Integer book(String t, int c) { return 2; }
    public Integer fruit(String n, int c, int g) { return 3; }
}), "a visitor of the user");`,
    `import java.util.*;

interface ItemVisitor<R> { R book(String title, int cents); R fruit(String name, int centsPerKg, int grams); }
interface Item { <R> R accept(ItemVisitor<R> v); }

record Book(String title, int cents) implements Item {
    public <R> R accept(ItemVisitor<R> v) { return v.book(title, cents); }
}
record Fruit(String name, int centsPerKg, int grams) implements Item {
    public <R> R accept(ItemVisitor<R> v) { return v.fruit(name, centsPerKg, grams); }
}

class Price implements ItemVisitor<Integer> {
    public Integer book(String title, int cents) { return cents; }
    public Integer fruit(String name, int centsPerKg, int grams) { return (int) ((long) centsPerKg * grams / 1000); }
}
class Label implements ItemVisitor<String> {
    private static String euros(int cents) { return cents / 100 + "." + (cents % 100 < 10 ? "0" : "") + cents % 100; }
    public String book(String title, int cents) { return title + ": " + euros(cents); }
    public String fruit(String name, int centsPerKg, int grams) {
        return name + " " + grams + " g: " + euros(new Price().fruit(name, centsPerKg, grams));
    }
}
class Cart {
    static int total(List<Item> items) {
        Price price = new Price();
        return items.stream().mapToInt(i -> i.accept(price)).sum();
    }
}`],
  ['c', 'Derivative of an expression', 'Given is `sealed interface Expr permits Num, X, Add, Mul` with the records `Num(int v)`, `X()`, `Add(Expr l, Expr r)`, `Mul(Expr l, Expr r)`. Write `class Calc` with `static int eval(Expr e, int x)` and `static Expr derive(Expr e)`: number → 0, x → 1, sum rule, product rule `l’·r + l·r’`. No simplification is needed.',
    `sealed interface Expr permits Num, X, Add, Mul {}
record Num(int v) implements Expr {}
record X() implements Expr {}
record Add(Expr l, Expr r) implements Expr {}
record Mul(Expr l, Expr r) implements Expr {}
class Calc {
    static int eval(Expr e, int x) { return 0; }
    static Expr derive(Expr e) { return e; }
}`,
    `Expr x = new X();
Expr square = new Mul(x, x);
Expr p = new Add(new Mul(new Num(3), square), new Add(x, new Num(7)));   // 3x² + x + 7
checkEq(21, Calc.eval(p, 2), "p(2)");
checkEq(7, Calc.eval(p, 0), "p(0)");
Expr d = Calc.derive(p);                                                  // 6x + 1
checkEq(13, Calc.eval(d, 2), "p'(2)");
checkEq(1, Calc.eval(d, 0), "p'(0)");
checkEq(6, Calc.eval(Calc.derive(d), 99), "second derivative is constant");
checkEq(0, Calc.eval(Calc.derive(Calc.derive(d)), 5), "third derivative");
checkEq(12, Calc.eval(Calc.derive(new Mul(square, x)), 2), "x³ → 3x²");
checkEq(new Num(0), Calc.derive(new Num(8)), "constant");`,
    `sealed interface Expr permits Num, X, Add, Mul {}
record Num(int v) implements Expr {}
record X() implements Expr {}
record Add(Expr l, Expr r) implements Expr {}
record Mul(Expr l, Expr r) implements Expr {}

class Calc {
    static int eval(Expr e, int x) {
        return switch (e) {
            case Num(int v) -> v;
            case X() -> x;
            case Add(Expr l, Expr r) -> eval(l, x) + eval(r, x);
            case Mul(Expr l, Expr r) -> eval(l, x) * eval(r, x);
        };
    }
    static Expr derive(Expr e) {
        return switch (e) {
            case Num n -> new Num(0);
            case X() -> new Num(1);
            case Add(Expr l, Expr r) -> new Add(derive(l), derive(r));
            case Mul(Expr l, Expr r) -> new Add(new Mul(derive(l), r), new Mul(l, derive(r)));
        };
    }
}`],
  ['c', 'JSON writer', 'Write `class Json` with `static String write(Object o)`: `null` → `null`, `Boolean` and `Number` → as text, `CharSequence` → in double quotes with `"` and `\\` escaped and a newline as `\\n`, `Map<?, ?>` → `{"key":value,…}` in the order of the map (keys via `String.valueOf`), `Iterable<?>` → `[…]`. Anything else → `IllegalArgumentException("cannot write CLASSNAME")` (simple name). No blanks in the output. An object that contains **itself** → `IllegalArgumentException("cycle")`; using the same object twice side by side is allowed.',
    `import java.util.*;

class Json {
    static String write(Object o) { return String.valueOf(o); }
}`,
    `Map<String, Object> m = new LinkedHashMap<>();
m.put("id", 7); m.put("ok", true); m.put("none", null); m.put("tags", List.of("a", "b\\"c"));
checkEq("{\\"id\\":7,\\"ok\\":true,\\"none\\":null,\\"tags\\":[\\"a\\",\\"b\\\\\\"c\\"]}", Json.write(m), "object");
checkEq("\\"a\\\\nb\\\\\\\\\\"", Json.write("a\\nb\\\\"), "escapes");
checkEq("[]", Json.write(Set.of()), "empty array");
checkEq("{\\"1\\":2.5}", Json.write(Map.of(1, 2.5)), "number keys");
List<Integer> shared = List.of(1);
checkEq("[[1],[1]]", Json.write(List.of(shared, shared)), "shared but no cycle");
List<Object> self = new ArrayList<>();
self.add(List.of(1)); self.add(self);
String msg = null;
try { Json.write(self); } catch (IllegalArgumentException e) { msg = e.getMessage(); }
checkEq("cycle", msg, "cycle");
msg = null;
try { Json.write(List.of('c')); } catch (IllegalArgumentException e) { msg = e.getMessage(); }
checkEq("cannot write Character", msg, "unknown type");`,
    `import java.util.*;

class Json {
    static String write(Object o) {
        StringBuilder sb = new StringBuilder();
        write(o, sb, Collections.newSetFromMap(new IdentityHashMap<>()));
        return sb.toString();
    }

    private static void write(Object o, StringBuilder sb, Set<Object> path) {
        switch (o) {
            case null -> sb.append("null");
            case Boolean b -> sb.append(b);
            case Number n -> sb.append(n);
            case CharSequence s -> quote(s, sb);
            case Map<?, ?> m -> {
                enter(m, path);
                sb.append('{');
                String sep = "";
                for (Map.Entry<?, ?> e : m.entrySet()) {
                    sb.append(sep);
                    quote(String.valueOf(e.getKey()), sb);
                    sb.append(':');
                    write(e.getValue(), sb, path);
                    sep = ",";
                }
                sb.append('}');
                path.remove(m);
            }
            case Iterable<?> it -> {
                enter(it, path);
                sb.append('[');
                String sep = "";
                for (Object x : it) { sb.append(sep); write(x, sb, path); sep = ","; }
                sb.append(']');
                path.remove(it);
            }
            default -> throw new IllegalArgumentException("cannot write " + o.getClass().getSimpleName());
        }
    }

    private static void enter(Object o, Set<Object> path) {
        if (!path.add(o)) throw new IllegalArgumentException("cycle");
    }

    private static void quote(CharSequence s, StringBuilder sb) {
        sb.append('"');
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            switch (c) {
                case '"' -> sb.append("\\\\\\"");
                case '\\\\' -> sb.append("\\\\\\\\");
                case '\\n' -> sb.append("\\\\n");
                default -> sb.append(c);
            }
        }
        sb.append('"');
    }
}`],
],
};
