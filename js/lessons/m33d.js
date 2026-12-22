import { lesson } from '../mk.js';
export default {
'dp-observer': lesson({
  min: 20,
  learn: ['State the intent of Observer and name subject, observer and subscription', 'Write a typed subject with safe registration and removal', 'Choose between push and pull, and between synchronous and asynchronous delivery', 'Avoid the four classic bugs: leaks, modification during notification, throwing observers, update loops', 'Explain why `java.util.Observable` is deprecated and what replaced it', 'Find the pattern in Spring events, `Flow`, Swing listeners and message brokers'],
  met: ['Observers', 'Calls per change', 'Classes edited'],
  boxes: [['subject', 'Subject', 'server', 'owns the state'], ['o1', 'Observer 1', 'eye', 'updates the display'], ['o2', 'Observer 2', 'chart', 'writes statistics'], ['o3', 'Observer 3', 'chat', 'sends an alert']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'SUBSCRIBERS', c: ['[ ]', 'price = 100'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Who has to know that something changed?',
      p: ['A stock price changes. The chart must be redrawn, the statistics updated, and an alert sent if the price falls below 90. The first version puts it all into the setter: `price = p; chart.redraw(); stats.add(p); alerts.check(p);`. The price class now knows three foreign classes, cannot be tested without them, and is opened again for the fourth interested party.',
        'The other way round is no better: if every interested party asks once per second “has it changed?”, most questions are wasted and the answer still comes late. **Observer** turns the direction of the dependency around. The interested parties register at the source, and the source calls everyone on its list without knowing who they are.'],
      c: ['key', 'The source keeps a list of listeners. It knows that they exist, not what they do.'], bad: ['subject'], f: [['subject', 'o1', 'bad', 'redraw()'], ['subject', 'o2', 'bad', 'add()'], ['subject', 'o3', 'bad', 'check()']], note: 'void setPrice(int p) { price = p; chart.redraw(); stats.add(p); alerts.check(p); }', m: ['3 hard-wired', '3', '1 per listener'], hub: [['py', 'dp-observer'], ['sys', 'behavioral-patterns']] },
    { tag: 'THEORY', n: 'Roles', h: 'Theory: subject, observer, subscription',
      p: ['The book’s definition: *define a one-to-many dependency between objects so that when one object changes state, all its dependents are notified and updated automatically*. The **subject** holds the state and the list, and offers `subscribe` and `unsubscribe`. The **observer** is an interface with one method. **Concrete observers** implement it and decide on their own what the news means to them.',
        'The coupling that is left is small: the subject depends on one interface with one method. Observers come and go at run time, and none of them knows the others. The price is that the flow of control becomes invisible. Reading `setPrice` no longer tells you what happens after a change; you have to search for everyone who subscribed.'],
      c: ['key', 'One subject, many observers, one small interface in between.'], on: ['subject', 'o1', 'o2', 'o3'], f: [['o1', 'subject', 'good', 'subscribe'], ['subject', 'o2', 'good', 'onChange()']], o: { mem: { c: ['[chart, stats, alerts]', 'price = 100'], hl: [0] } }, note: 'interface PriceListener { void onPrice(int oldPrice, int newPrice); }', m: ['0…n', 'n', '0'] },
    { tag: 'SOLUTION', n: 'Modern form', h: 'A list of `Consumer`s and a subscription you can close',
      p: ['In Java the observer interface often exists already: `Consumer<T>`. The subject has `private final List<Consumer<Integer>> listeners = new CopyOnWriteArrayList<>()` and a loop. A named interface such as `PriceListener` is worth the line if there are several parameters or if the name helps the reader.',
        'Removal is the part that people get wrong. `unsubscribe(p -> show(p))` removes nothing, because each evaluation of the lambda expression may create another object, and `List.remove` compares with `equals`. So let `subscribe` return a **handle**: `Runnable` or `AutoCloseable`, whose call removes exactly this listener. The caller stores the handle and does not need to keep the lambda itself.'],
      c: ['tip', 'Return a subscription object from `subscribe`. Lambdas have no useful `equals`.'], on: ['subject', 'o1'], v: 'Java 8', note: 'Runnable subscribe(Consumer<Integer> l) { listeners.add(l); return () -> listeners.remove(l); }', m: ['0…n', 'n', '0'] },
    { tag: 'CONCEPT', n: 'Push or pull', h: 'Push the news, or let observers ask for it',
      p: ['**Push**: the subject sends the data along, `onPrice(100, 95)`. The observer is independent of the subject and gets precisely the state that belongs to this event. **Pull**: the subject only says “something changed” and passes itself, `update(this)`; the observer fetches what it needs. That is flexible when observers want very different parts of a large state.',
        'Pull has a trap. Between the event and the question the state may have changed again, above all with asynchronous delivery, and the observer sees the newer value twice and the older one never. The usual answer today is push with an **immutable event record**: `record PriceChanged(String symbol, int oldPrice, int newPrice) {}`. New fields can be added to it later without changing the interface.'],
      table: [['', 'Push', 'Pull'], ['Data', 'in the event', 'fetched from the subject'], ['Coupling', 'to the event type', 'to the subject'], ['Asynchronous', 'safe', 'may read newer state'], ['Fits', 'most cases', 'large state, few readers']],
      c: ['key', 'Push an immutable event record unless you have a reason to pull.'], on: ['subject', 'o1', 'o2'], v: 'Java 16', note: 'record PriceChanged(String symbol, int oldPrice, int newPrice) {}', m: ['n', 'n', '0'] },
    { tag: 'PROBLEM', n: 'Changing the list', h: 'Unsubscribing during the notification',
      p: ['An observer that wants only the first event removes itself inside its own callback. With an `ArrayList` and a for-each loop the next step of the iterator notices the change and throws `ConcurrentModificationException`. Worse, if the removed element was the second to last, `hasNext()` returns false and the last observer is silently skipped, with no exception at all.',
        'Two cures. **Copy before the loop**: `for (var l : List.copyOf(listeners))`. Or use `CopyOnWriteArrayList`, whose iterator works on a snapshot of the array; adding and removing copy the array, which is fine because listeners change rarely and are called often. It also makes the list safe for several threads. In both cases a listener removed during the round may still be called once.'],
      c: ['warn', 'With an `ArrayList`, a listener that removes itself causes an exception or skips a neighbour.'], bad: ['subject', 'o2'], o: { mem: { c: ['[chart, once, alerts]', 'once removes itself', 'alerts is skipped'], hl: [2] } }, note: 'private final List<Consumer<E>> listeners = new CopyOnWriteArrayList<>();', m: ['3', '2 of 3', '0'] },
    { tag: 'PROBLEM', n: 'Leaks', h: 'The lapsed listener: a memory leak by design',
      p: ['The subject holds strong references. A dialog that subscribes to an application-wide settings object and is then closed stays reachable through the listener list, with its whole tree of components. The garbage collector cannot help: from its point of view the dialog is in use. After a hundred openings there are a hundred dead dialogs that all still react to each event.',
        'The rule: whoever subscribes must also unsubscribe, at a **defined moment**, for example in `close()` or `@PreDestroy`. `WeakReference` lists are sometimes recommended, but a lambda that nobody else holds can be collected immediately, and the listener stops working at a random time. In a heap dump the bug shows as a listener list that keeps growing.'],
      c: ['warn', 'A long-lived subject keeps every short-lived observer alive until it unsubscribes.'], bad: ['o1', 'o2'], on: ['subject'], f: [['subject', 'o1', 'bad', 'strong reference'], ['subject', 'o2', 'bad', 'strong reference']], o: { mem: { c: ['[dialog#1, dialog#2, … dialog#100]', 'only #100 is visible'], hl: [0] } }, note: 'try (Subscription s = prices.subscribe(view::show)) { … }   // removed at the end', m: ['100', '100', '0'] },
    { tag: 'PROBLEM', n: 'Failing observer', h: 'One observer throws, and the others hear nothing',
      p: ['Notification is an ordinary loop of method calls. If the second of five observers throws a `RuntimeException`, the loop ends, observers three to five are not informed, and the exception lands in `setPrice`, whose caller has nothing to do with e-mail alerts. The state has already changed, so the system is now half updated.',
        'Decide on a policy and write it down. **Isolate**: catch per observer, log, go on. This is right for side effects such as statistics. **Fail fast**: let the exception through, if the observer is part of the business operation. **Collect**: run all, then throw one exception with the others as `addSuppressed`. An empty `catch` block is not a policy.'],
      c: ['key', 'Decide what a failing observer means: isolate, fail fast or collect.'], bad: ['o2', 'o3'], on: ['o1'], f: [['subject', 'o1', 'good', 'ok'], ['subject', 'o2', 'bad', 'throws']], note: 'for (var l : listeners) try { l.accept(e); } catch (RuntimeException x) { log.warn("listener failed", x); }', m: ['3', '1 of 3', '0'] },
    { tag: 'CONCEPT', n: 'Sync or async', h: 'In whose thread does the observer run?',
      p: ['By default everything happens **synchronously in the caller’s thread**. `setPrice` returns after the last observer is finished; a slow one makes the setter slow, and all run in the same transaction. That is easy to understand and to debug, and for many programs it is exactly right.',
        'Asynchronous delivery hands each event to an `Executor`. The subject is quick again, but new questions appear: events may overtake each other, exceptions have no caller, and after a crash queued events are lost. One single-threaded executor per observer keeps the order. And never call observers **while holding a lock**: a foreign method that takes a second lock is a ready-made deadlock. Copy the list inside the lock, notify outside.'],
      c: ['warn', 'Never notify while holding a lock. You are calling code you do not know.'], on: ['subject', 'o1', 'o2'], note: 'synchronized (this) { price = p; copy = List.copyOf(listeners); }  copy.forEach(l -> l.accept(e));', m: ['n', 'n', '0'] },
    { tag: 'CASE', n: 'Observable', h: 'Why `java.util.Observable` is deprecated',
      p: ['The JDK had the pattern since 1.0: a class `Observable` and an interface `Observer` with `update(Observable o, Object arg)`. They have been deprecated since **Java 9**, and interviewers like to ask why. `Observable` is a **class**, so the subject has used up its only superclass. `arg` is an `Object`, so every observer casts. `setChanged()` is protected and easily forgotten: without it `notifyObservers` does nothing.',
        'The documentation also names what is missing: the order of notification is unspecified, and events say only that something changed and not what. It points to `java.beans` for a richer event model (`PropertyChangeSupport`), to `java.util.concurrent` for reliable messaging between threads, and to the `Flow` API for reactive streams.'],
      c: ['key', 'Deprecated since 9: a class instead of an interface, untyped argument, no guaranteed order.'], bad: ['subject'], v: 'Java 9', note: 'class Price extends Observable { void set(int p) { setChanged(); notifyObservers(p); } }   // do not', m: ['n', 'n', 'extends used up'] },
    { tag: 'CASE', n: 'Beans and Swing', h: '`PropertyChangeSupport` and listener interfaces',
      p: ['`PropertyChangeSupport` is a helper that a bean **owns** instead of extending it: `pcs.firePropertyChange("price", old, now)`. It sends an event with name, old and new value, and it stays silent if the two are equal and not null. That built-in check already prevents many needless rounds. It lives in the module `java.desktop`, which is a drawback on small server images.',
        'Swing uses the pattern everywhere: `button.addActionListener(e -> save())`. Its convention `addXListener`, `removeXListener`, `XEvent extends EventObject` comes from JavaBeans. Note that all Swing listeners run on the event dispatch thread, so a listener that loads a file for three seconds freezes the entire window.'],
      c: ['tip', 'Composition: the bean owns a support object, so its superclass stays free.'], on: ['subject', 'o1'], note: 'private final PropertyChangeSupport pcs = new PropertyChangeSupport(this);', m: ['n', '0 if equal', '0'] },
    { tag: 'CASE', n: 'Flow', h: '`Flow`: an observer with a brake',
      p: ['A plain observer cannot say “not so fast”. If the subject produces 100 000 events per second and the observer handles 1 000, a queue grows until the memory is full. `java.util.concurrent.Flow` adds **back-pressure**: the subscriber receives a `Subscription` and calls `request(n)`; the publisher may send at most that many `onNext`.',
        'There are four methods: `onSubscribe`, `onNext`, `onError`, `onComplete`. In contrast to the classic pattern, the end and an error are part of the protocol. `SubmissionPublisher` is the JDK’s ready-made publisher: asynchronous, with a buffer of 256 per subscriber, and `submit` blocks when it is full. Reactor and RxJava implement the same rules with hundreds of operators on top.'],
      c: ['key', 'Reactive streams = Observer + end + error + back-pressure.'], on: ['subject', 'o1'], v: 'Java 9', f: [['o1', 'subject', 'good', 'request(10)'], ['subject', 'o1', 'good', 'onNext × 10']], note: 'subscription.request(1);   // “I am ready for one more”', m: ['n', '≤ requested', '0'] },
    { tag: 'CASE', n: 'Spring and Kafka', h: 'Events in Spring, and the step to a broker',
      p: ['In Spring neither side registers by hand. A bean calls `publisher.publishEvent(new OrderPlaced(id))`, and each method with `@EventListener` that takes this type is called, **synchronously by default**. `@TransactionalEventListener` waits for the commit, so no confirmation mail goes out for an order that was rolled back. `@Async` moves a listener to another thread.',
        'Between processes the list of observers lives in a **broker** such as Kafka or RabbitMQ, and the pattern is called publish/subscribe. The difference is worth a sentence in an interview: with Observer the subject holds its observers directly; with pub/sub there is an intermediary, and sender and receiver do not even need to run at the same time.'],
      c: ['key', 'Observer: the subject knows the list. Pub/sub: a broker stands in between.'], on: ['subject', 'o1', 'o2', 'o3'], note: '@TransactionalEventListener void on(OrderPlaced e) { mail.confirm(e.id()); }   // after commit', m: ['n', 'n', '0'], hub: [['sys', 'lld-pubsub'], ['kafka', 'event-driven']] },
    { tag: 'TRADE-OFF', n: 'When not', h: 'Loops, cascades, and when a direct call is better',
      p: ['Observer A changes B, B notifies C, C changes A: an endless loop, or a `StackOverflowError`. The first defence is to notify only on a **real** change: `if (newPrice == price) return;`. If the network of events is still hard to follow, a Mediator that contains the interplay in one place is the better design.',
        'Use the pattern if the number of listeners varies or if the subject must not know them. If there is exactly one receiver and the operation needs its result, a method call is clearer: the IDE finds it, the stack trace shows it, and the compiler checks it. “Reserve stock” is not a notification. “Stock was reserved” is one.'],
      table: [['Pattern', 'Direction'], ['Observer', 'one source → many unknown listeners'], ['Mediator', 'many ↔ one coordinator with rules'], ['Chain', 'one request → one of many handlers'], ['Direct call', 'one caller → one known receiver']],
      c: ['tip', 'Events are named in the past tense: `OrderPlaced`. A command such as “place order” is a method call.'], on: ['subject'], bad: ['o1'], note: 'void setPrice(int p) { if (p == price) return; … }   // no change, no event', m: ['n', '0 if equal', '0'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'What interviewers ask, and the coding task',
      p: ['The standard task is a weather station or a stock ticker, followed by three questions: how do you unsubscribe, what if a listener throws, is it thread-safe? Answer with a returned subscription, a stated policy and `CopyOnWriteArrayList`. The extended task is a small **event bus**: `Map<Class<?>, List<Consumer<?>>>`, with `on(OrderPlaced.class, handler)` and `publish(event)`.',
        'Know one detail of the bus: `map.get(event.getClass())` finds only listeners of the exact class. If someone registered for an interface or superclass, you have to test `type.isInstance(event)` over all entries. For the unchecked cast inside, `Class<E>` as key is the justification: `on` guarantees that the handler fits the key.'],
      c: ['tip', 'Mention leaks, exceptions and threads before you are asked. This separates experience from book knowledge.'], on: ['subject', 'o1', 'o2', 'o3'], note: '<E> Runnable on(Class<E> type, Consumer<? super E> handler)', m: ['n per type', 'n', '0'] },
    { tag: 'RECAP', n: 'Rules', h: 'Observer: the rules to remember',
      p: ['Register at the source, push an immutable event, return a handle for unsubscribing. Notify only after a real change, outside any lock, and over a snapshot of the list. Decide what a failing listener means.',
        'Use the pattern for “something has happened, whoever is interested may react”. If the caller needs an answer or a guarantee, call a method.'],
      table: [['Question', 'Answer'], ['Intent', 'one change informs many, loosely coupled'], ['Listener type', '`Consumer<Event>` or a small interface'], ['List', '`CopyOnWriteArrayList`'], ['Remove', 'handle returned by `subscribe`'], ['Typical bugs', 'leak, skipped neighbour, throwing listener, loop'], ['Deprecated', '`java.util.Observable` since 9'], ['JDK / Spring', '`Flow`, `PropertyChangeSupport`, `@EventListener`']],
      c: ['key', 'Subscribe, push, isolate, unsubscribe.'], on: ['subject', 'o1', 'o2', 'o3'], note: 'Runnable stop = prices.subscribe(e -> …);   …   stop.run();', m: ['0…n', 'n', '0'] },
  ],
  code: { title: 'JAVA', name: 'Ticker.java', note: 'Typed subject: push events, a handle for removal, isolated failures, no event without a change.', src: `import java.util.*;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.function.Consumer;

record PriceChanged(String symbol, int oldPrice, int newPrice) {}

class Stock {
    private final String symbol;
    private int price;
    private final List<Consumer<PriceChanged>> listeners = new CopyOnWriteArrayList<>();

    Stock(String symbol, int price) { this.symbol = symbol; this.price = price; }

    Runnable subscribe(Consumer<PriceChanged> l) {
        listeners.add(l);
        return () -> listeners.remove(l);                  // the handle remembers the lambda
    }
    void setPrice(int p) {
        if (p == price) return;                            // no change, no event
        PriceChanged e = new PriceChanged(symbol, price, p);
        price = p;
        for (Consumer<PriceChanged> l : listeners) {       // iterates over a snapshot
            try { l.accept(e); }
            catch (RuntimeException x) { System.out.println("  ! listener failed: " + x.getMessage()); }
        }
    }
}

public class Ticker {
    public static void main(String[] args) {
        Stock acme = new Stock("ACME", 100);
        List<Integer> history = new ArrayList<>();

        Runnable stopDisplay = acme.subscribe(e -> System.out.println("display: " + e.symbol() + " " + e.newPrice()));
        acme.subscribe(e -> { if (e.newPrice() < 90) throw new IllegalStateException("mail server down"); });
        acme.subscribe(e -> history.add(e.newPrice()));

        acme.setPrice(95);
        acme.setPrice(95);                                 // same value: silence
        acme.setPrice(80);                                 // the alert fails, history still gets it
        stopDisplay.run();
        acme.setPrice(120);
        System.out.println("history: " + history);
    }
}
`, out: `display: ACME 95
display: ACME 80
  ! listener failed: mail server down
history: [95, 80, 120]` },
  codes: [{ title: 'JAVA', name: 'SelfRemoval.java', note: 'A listener that removes itself: ArrayList skips a neighbour or throws, a snapshot does not.', src: `import java.util.*;
import java.util.concurrent.CopyOnWriteArrayList;

public class SelfRemoval {
    static void round(String title, List<Runnable> listeners, int position) {
        StringBuilder called = new StringBuilder();
        for (String name : List.of("A", "B", "C")) listeners.add(() -> called.append(name));
        Runnable[] once = new Runnable[1];
        once[0] = () -> { called.append("*"); listeners.remove(once[0]); };
        listeners.add(position, once[0]);
        try {
            for (Runnable l : listeners) l.run();
        } catch (ConcurrentModificationException e) {
            called.append(" ConcurrentModificationException");
        }
        System.out.println(title + ": " + called);
    }
    public static void main(String[] args) {
        round("ArrayList, first       ", new ArrayList<>(), 0);
        round("ArrayList, second last ", new ArrayList<>(), 2);
        round("CopyOnWrite, first     ", new CopyOnWriteArrayList<>(), 0);
        round("CopyOnWrite, 2nd last  ", new CopyOnWriteArrayList<>(), 2);
    }
}
`, out: `ArrayList, first       : * ConcurrentModificationException
ArrayList, second last : AB*
CopyOnWrite, first     : *ABC
CopyOnWrite, 2nd last  : AB*C` },
  { title: 'JAVA', name: 'EventBus.java', note: 'A small event bus: listeners registered by type, supertypes included.', src: `import java.util.*;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.function.Consumer;

interface OrderEvent { String id(); }
record OrderPlaced(String id, int total) implements OrderEvent {}
record OrderCancelled(String id) implements OrderEvent {}

class Bus {
    private record Entry<E>(Class<E> type, Consumer<? super E> handler) {
        void offer(Object event) {
            if (type.isInstance(event)) handler.accept(type.cast(event));   // no unchecked cast needed
        }
    }
    private final List<Entry<?>> entries = new CopyOnWriteArrayList<>();

    <E> Runnable on(Class<E> type, Consumer<? super E> handler) {
        Entry<E> entry = new Entry<>(type, handler);
        entries.add(entry);
        return () -> entries.remove(entry);
    }
    void publish(Object event) { entries.forEach(e -> e.offer(event)); }
}

public class EventBus {
    public static void main(String[] args) {
        Bus bus = new Bus();
        bus.on(OrderPlaced.class, e -> System.out.println("mail: order " + e.id() + " costs " + e.total()));
        Runnable stopAudit = bus.on(OrderEvent.class, e -> System.out.println("audit: " + e));

        bus.publish(new OrderPlaced("A-1", 40));
        bus.publish(new OrderCancelled("A-1"));
        stopAudit.run();
        bus.publish(new OrderCancelled("A-2"));            // nobody is interested any more
        System.out.println("done");
    }
}
`, out: `mail: order A-1 costs 40
audit: OrderPlaced[id=A-1, total=40]
audit: OrderCancelled[id=A-1]
done` }],
  quiz: [['Why should `subscribe` return a handle?', ['Two evaluations of a lambda need not be equal, so remove(lambda) may find nothing', 'It makes the subject immutable', 'Because Consumer has no accept method'], 0, 'The handle remembers the exact object that was added.'], ['A listener removes itself during a for-each loop over an ArrayList. What can happen?', ['Nothing special', 'An exception or a skipped neighbour', 'The list is copied automatically'], 1, 'Use CopyOnWriteArrayList or iterate over a copy.'], ['What does `Flow` add to the plain Observer pattern?', ['Inheritance from Observable', 'Guaranteed delivery after a crash', 'Back-pressure, completion and errors'], 2, 'The subscriber requests how many items it can take.']],
  cheat: ['Intent: one-to-many dependency; a change informs all subscribers.', 'Form: `List<Consumer<Event>>` + `subscribe` returning a `Runnable` or `AutoCloseable`.', 'Push an immutable event record; pull may read newer state.', '`CopyOnWriteArrayList`: safe for self-removal and threads.', 'Bugs: lapsed listener leak, throwing listener, update loop, notifying under a lock.', '`java.util.Observable`: deprecated since 9 (class, untyped, no order).', '`Flow` = Observer + back-pressure + error + completion.', 'Spring: `@EventListener` is synchronous; `@TransactionalEventListener` runs after commit.'],
}),
'dp-state': lesson({
  min: 20,
  learn: ['State the intent of State and name context, state and transition', 'Write a state machine as classes, as an enum and with sealed records', 'Decide where the transitions live: in the states, in the context or in a table', 'Reject illegal events explicitly and test the transition table completely', 'Tell State from Strategy although the class diagram is the same', 'Persist a state and protect a transition against two threads'],
  met: ['States', '`switch` blocks', 'Illegal calls'],
  boxes: [['client', 'Client', 'user', 'sends events'], ['context', 'Context', 'server', 'delegates to its state'], ['s1', 'Current state', 'check', 'knows what is allowed'], ['s2', 'Next state', 'route', 'after the transition']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'ORDER', c: ['NEW', 'PAID', 'SHIPPED', 'CANCELLED'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'May a shipped order still be cancelled?',
      p: ['An order can be paid, shipped and cancelled, but not in every situation. The usual beginning is three flags: `boolean paid, shipped, cancelled`. Three flags have eight combinations, and only four of them make sense. Each method starts with a condition: `if (paid && !shipped && !cancelled) …`. One day an order is shipped *and* cancelled, and nobody knows how it got there.',
        'An enum field is better, since an object is in exactly one state. But if `pay()`, `ship()` and `cancel()` each contain a `switch` over all states, a new state such as `RETURNED` must be added in every method. **State** turns the table by ninety degrees: one object per state that knows how to react to all events.'],
      c: ['key', 'Several booleans that exclude one another are one state field in disguise.'], bad: ['context'], dim: ['s1', 's2'], o: { mem: { c: ['paid=true', 'shipped=true', 'cancelled=true  ← impossible?'], hl: [2] } }, note: 'if (paid && !shipped && !cancelled) { … }   // in every method', m: ['8 combinations', '3', 'possible'], hub: [['py', 'dp-state'], ['sys', 'behavioral-patterns']] },
    { tag: 'THEORY', n: 'Roles', h: 'Theory: context, state, concrete states',
      p: ['The book’s definition: *allow an object to alter its behavior when its internal state changes. The object will appear to change its class*. The **context** (`Order`) is what clients use. It holds a reference to a **state** object and forwards calls to it. Each **concrete state** implements the full interface: what does `ship()` mean while I am `NEW`?',
        'The second sentence of the definition is meant seriously. For the client it looks as if the same object had suddenly become another class, since the same call does something else. A Java object cannot change its class, but it can exchange the object to which it delegates. A **transition** is just the assignment of another state object to one field.'],
      c: ['key', 'The context delegates; a transition replaces the delegate.'], on: ['client', 'context', 's1'], f: [['client', 'context', 'good', 'ship()'], ['context', 's1', 'good', 'state.ship(this)'], ['s1', 's2', 'good', 'transition']], note: 'class Order { private State state = new New(); void ship() { state = state.ship(); } }', m: ['4', '0', 'rejected'] },
    { tag: 'CONCEPT', n: 'The table', h: 'First draw the table, then write code',
      p: ['Every state machine is a table: rows are states, columns are events, a cell holds the next state or “not allowed”. With four states and three events there are twelve cells. The diagram with circles and arrows shows only the allowed ones; the table also forces you to think about the empty cells, and that is where the bugs live.',
        'Talk the empty cells through with the business side. What happens on a second `pay()`? Three answers exist: an **error**, **ignore it** (useful if a payment provider sends its message twice), or an action of its own. Mark **final states**, from which no arrow leads away. If the table shows two rows that are identical, you probably have one state too many.'],
      table: [['State', 'pay', 'ship', 'cancel'], ['NEW', 'PAID', '✗', 'CANCELLED'], ['PAID', 'ignore', 'SHIPPED', 'CANCELLED + refund'], ['SHIPPED', '✗', '✗', '✗'], ['CANCELLED', '✗', '✗', 'ignore']],
      c: ['tip', 'States × events = cells. Each cell needs a decision, also the empty ones.'], on: ['context', 's1', 's2'], note: '4 states × 3 events = 12 cells = 12 test cases', m: ['4', '1 table', '6 of 12'] },
    { tag: 'SOLUTION', n: 'Classic form', h: 'One class per state',
      p: ['`interface State { default State pay(Order o) { throw illegal("pay"); } … }`. The **default methods refuse**. A concrete state overrides only what is allowed: `Paid` has `ship` and `cancel`, `Shipped` has nothing at all. A new state is a new class, and the other states stay closed.',
        'Let the methods **return** the next state instead of calling `order.setState(…)`. Then the states need no write access to the context, a test needs no `Order`, and the assignment stands at one place, where you can also log or publish an event. States without fields can be shared constants; a state with its own data, such as `Shipped(trackingNo)`, is created for each transition.'],
      c: ['key', 'Defaults that throw: a forgotten cell is an error message, not silent nonsense.'], on: ['context', 's1', 's2'], f: [['context', 's1', 'good', 'ship()'], ['s1', 'context', 'good', 'returns Shipped']], note: 'final class Paid implements State { public State ship(Order o) { return new Shipped(o.track()); } }', m: ['4', '0', 'exception'] },
    { tag: 'SOLUTION', n: 'Enum form', h: 'An enum whose constants have behaviour',
      p: ['If the set of states is fixed and they have no data of their own, an enum is the shortest form: `NEW { @Override Status pay() { return PAID; } }`. Each constant with a body is a small subclass. The base methods throw again. You get names for the log, `valueOf` for the database, `EnumMap` and `switch` for free, and every state exists exactly once.',
        'Often it is enough to store the **allowed successors**: `boolean canGoTo(Status next)`. One caveat: a constant cannot name a later one in its constructor arguments (`NEW(PAID)` gives “illegal forward reference”). Use a method with a `switch`, or fill an `EnumMap` in a static block. A method body may refer to later constants, because it runs only afterwards.'],
      c: ['warn', '`NEW(PAID), PAID(SHIPPED)` does not compile: illegal forward reference. Use a method.'], on: ['context', 's1', 's2'], note: 'Set<Status> next() { return switch (this) { case NEW -> EnumSet.of(PAID, CANCELLED); … }; }', m: ['4', '1', 'exception'] },
    { tag: 'SOLUTION', n: 'Sealed form', h: 'Sealed records: each state carries its own data',
      p: ['With an enum, the order needs fields that are valid only sometimes: `trackingNo` is null until shipping, `cancelReason` is null unless cancelled. Sealed records put the data where it belongs: `sealed interface State permits New, Paid, Shipped, Cancelled`, `record Shipped(String trackingNo) implements State {}`. A tracking number without shipping can no longer be expressed.',
        'The transitions become one function: `static State next(State s, Event e)` with a `switch` over both. The compiler checks completeness, and because nothing is mutated, testing is a comparison of two records. Compared with the classic form the axis has turned: a new *event* is one new method, a new *state* must be considered in every `switch`, and the compiler lists all those places.'],
      c: ['key', 'Make illegal states unrepresentable: the data of a state lives in its record.'], on: ['s1', 's2'], v: 'Java 21', o: { mem: { c: ['New[]', 'Paid[amount=40]', 'Shipped[trackingNo=T-9]', 'Cancelled[reason=…]'], hl: [2] } }, note: 'case Paid p when e instanceof Ship(String no) -> new Shipped(no);', m: ['4', '1', 'exception'] },
    { tag: 'SOLUTION', n: 'Table form', h: 'Transitions as data',
      p: ['A larger machine with little behaviour per state is best written as a map: `Map<Status, Map<Event, Status>>`, filled with lines such as `on(NEW, PAY, PAID)`. The table can be printed, drawn as a diagram, loaded from a file and checked by a test: is each state reachable, does each non-final state have a way out?',
        'Behaviour hangs on the transition as an action, `on(PAID, CANCEL, CANCELLED, order -> refund(order))`, and conditions are called **guards**. This is the model of libraries such as Spring Statemachine. For four states a library is too much; for sixty states with nesting, timers and persistence it, or a workflow engine such as Temporal or Camunda, saves you from building a bad copy.'],
      c: ['tip', 'Many states, little behaviour: table. Few states, much behaviour: classes.'], on: ['context'], note: 'var next = table.getOrDefault(state, Map.of()).get(event);  if (next == null) throw …', m: ['n', '0', 'no entry'] },
    { tag: 'CONCEPT', n: 'Who decides', h: 'Who knows the next state?',
      p: ['**The states** decide in the classic form. That distributes the machine over the classes: every one is small, but nobody sees the whole, and the states know each other. **The context** or a table decides in the other forms: the overall picture is in one place, and that place changes with every new state.',
        'Entry and exit actions belong to the transition, not to the caller. If each caller has to remember that a mail must be sent on shipping, one will forget it. Put it into the one method through which all transitions pass: `private void moveTo(State next) { log(state, next); state = next; next.onEnter(this); }`. A **public** `setState` destroys all of this, because anyone can bypass the rules.'],
      c: ['warn', 'No public `setState`. Clients send events, the machine chooses the state.'], on: ['context', 's1', 's2'], bad: ['client'], f: [['client', 'context', 'bad', 'setState(SHIPPED)']], note: 'order.setStatus(SHIPPED)  ✗    order.ship("T-9")  ✓', m: ['4', '0', 'bypassed'] },
    { tag: 'TRADE-OFF', n: 'Vs Strategy', h: 'State and Strategy: same diagram, different story',
      p: ['Draw the classes, and both patterns look alike: a context with a reference to an interface with several implementations. This is why the question is so popular. In **Strategy** the client chooses the algorithm from outside, it usually stays for the whole life of the context, and the strategies do not know each other. They all do the *same job* in another way.',
        'In **State** the object itself changes its delegate, often many times, as a result of the calls. The client normally does not even see the state classes. States know their successors, and one method does *different things*, up to refusing. A test question: does somebody select it (Strategy), or does it come about (State)?'],
      table: [['', 'Strategy', 'State'], ['Chosen by', 'the client', 'the machine itself'], ['Changes', 'rarely', 'with each event'], ['Know each other', 'no', 'yes, the successors'], ['Example', 'sort order, tariff', 'order, connection, player']],
      c: ['key', 'A strategy is selected. A state happens.'], on: ['context', 's1'], note: 'list.sort(byName)  → Strategy     socket.close()  → State', m: ['4', '0', 'refused'] },
    { tag: 'CASE', n: 'JDK', h: 'State machines you use every day',
      p: ['`Thread.State` is an enum with six values, and `start()` is allowed only in `NEW`: a second call throws `IllegalThreadStateException`. `Iterator.remove()` is legal only after `next()`, otherwise `IllegalStateException`. A `Matcher` before `find()`, a closed `Scanner`, a `Stream` that has already been consumed: all are objects whose methods depend on their state.',
        'The exception `IllegalStateException` exists for exactly this case: the argument is right, but the moment is wrong. (`IllegalArgumentException` means that the value itself is wrong.) `CompletableFuture`, `ExecutorService` (running, shut down, terminated) and JPA entities (transient, managed, detached, removed) are documented as state machines too.'],
      c: ['tip', '`IllegalStateException`: right call, wrong moment. Name the state and the event in the message.'], on: ['context', 's1'], note: 'throw new IllegalStateException("cannot ship an order that is " + status);', m: ['6 (Thread)', '0', 'IllegalStateException'] },
    { tag: 'PROBLEM', n: 'Two threads', h: 'Two events at the same moment',
      p: ['Customer service clicks “cancel” while the warehouse scans “ship”. Both threads read `PAID`, both find their transition legal, both write. The parcel is on its way *and* the money is refunded. The check and the write must be **one step**: `synchronized`, or `AtomicReference<Status>` with `compareAndSet(PAID, SHIPPED)`, which succeeds for only one of them.',
        'With several servers a lock in the JVM does not help, but the database does: `update orders set status = \'SHIPPED\' where id = ? and status = \'PAID\'`. If zero rows were changed, somebody else was faster. A JPA `@Version` column does the same for the whole row. Carry out external actions such as the refund only **after** the transition was won.'],
      c: ['warn', 'Check and transition must be atomic: `compareAndSet`, a conditional UPDATE or a version column.'], bad: ['client', 's2'], on: ['context'], o: { mem: { c: ['A reads PAID', 'B reads PAID', 'A writes SHIPPED', 'B writes CANCELLED'], hl: [3] } }, note: 'if (!status.compareAndSet(PAID, SHIPPED)) throw new IllegalStateException(…);', m: ['1 winner', '0', 'the loser'] },
    { tag: 'CONCEPT', n: 'Saving', h: 'Storing the state in a database',
      p: ['Store the **name**, not the position. `@Enumerated(EnumType.ORDINAL)`, the JPA default, writes 0, 1, 2; if somebody inserts a constant in the middle, all old rows change their meaning. With `EnumType.STRING` renaming a constant is still a migration, but reordering is harmless. State objects themselves are not stored; a small factory builds them from the name.',
        'Ask whether the history is interesting too: who cancelled, and when? A table `order_transition(order_id, from, to, at, by)` answers this and costs one insert per event. If the history becomes the truth and the current state is only computed from it, the design is called event sourcing. The function `next(state, event)` is then exactly the fold that is needed.'],
      c: ['warn', 'Never store enum ordinals: inserting a constant changes the meaning of old rows.'], on: ['context'], note: '@Enumerated(EnumType.STRING) private Status status;', m: ['4', '0', '0'], hub: [['kafka', 'event-sourcing-cqrs']] },
    { tag: 'TRADE-OFF', n: 'When not', h: 'When a simple `switch` is enough',
      p: ['Two states and one method do not need four classes: `if (closed) throw …` is honest and clear. A `switch` expression over an enum in *one* place is fine as well, and the compiler reports a missing constant. The pattern starts to pay when the same distinction returns in a **third method**, or when a state brings along data and rules of its own.',
        'The cost of the classic form is many small classes and a machine that no one sees as a whole. Compensate with a diagram in the Javadoc and a test over the entire table. And beware of states that are really two independent dimensions: “paid/unpaid” and “shipped/not shipped” in a shop that delivers on account are two machines, not four combined states.'],
      c: ['tip', 'The same `switch` over a status in three methods is the signal to introduce State.'], on: ['context'], dim: ['s1', 's2'], note: 'one switch: fine   ·   three switches over the same field: State', m: ['2', '1', '1 check'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'The vending machine and its relatives',
      p: ['The classic task: a vending machine with the states *idle*, *has money*, *dispensing*, *sold out*. Proceed visibly: list the events (insert, select, refund), draw the table, name the illegal cells, and only then write code. Interviewers look at how you deal with `select()` without money and with the last item. Relatives are the turnstile, the traffic light, the media player, the ATM and the TCP connection.',
        'Follow-up questions: how do you add a state without touching the others, where do the transitions live, how does it differ from Strategy, what about two threads? A short answer to the last one, `compareAndSet` or a conditional `UPDATE`, makes the difference between a pattern learnt by heart and one that has been in production.'],
      c: ['tip', 'Draw the transition table first. It is the specification, the test plan and half of the answer.'], on: ['client', 'context', 's1', 's2'], note: 'IDLE –insert→ HAS_MONEY –select→ DISPENSING → IDLE | SOLD_OUT', m: ['4', '0', 'explicit'], hub: [['sys', 'lld-vending-machine'], ['sys', 'lld-atm']] },
    { tag: 'RECAP', n: 'Rules', h: 'State: the rules to remember',
      p: ['One object is in one state. Clients send events; the machine decides on the state. Everything that is not allowed is refused with a message that names the state and the event.',
        'Pick the form by content: enum for fixed states without data, sealed records for states with data, classes for much behaviour, a table for many states.'],
      table: [['Question', 'Answer'], ['Intent', 'behaviour changes with the internal state'], ['Transition', 'exchange of the state object, in one place'], ['Refusal', 'default methods that throw `IllegalStateException`'], ['Vs Strategy', 'the machine changes it, not the client'], ['Threads', '`compareAndSet` / conditional UPDATE / `@Version`'], ['Database', 'name, never ordinal'], ['Test', 'all states × events']],
      c: ['key', 'Table first, no public setter, refuse by default.'], on: ['client', 'context', 's1', 's2'], note: 'state = state.on(event);', m: ['n', '0', 'refused'] },
  ],
  code: { title: 'JAVA', name: 'Orders.java', note: 'The classic form: refusing defaults, states return their successor, one place for the transition.', src: `import java.util.*;

interface State {
    default State pay(int amount)     { throw illegal("pay"); }
    default State ship(String no)     { throw illegal("ship"); }
    default State cancel()            { throw illegal("cancel"); }
    default RuntimeException illegal(String event) {
        return new IllegalStateException("cannot " + event + " when " + this);
    }
}
record New() implements State {
    public State pay(int amount) { return new Paid(amount); }
    public State cancel()        { return new Cancelled("nothing to refund"); }
}
record Paid(int amount) implements State {
    public State pay(int again)  { return this; }                 // provider sends it twice: ignore
    public State ship(String no) { return new Shipped(no); }
    public State cancel()        { return new Cancelled("refund " + amount); }
}
record Shipped(String trackingNo) implements State {}             // final: everything is refused
record Cancelled(String reason) implements State {
    public State cancel() { return this; }
}

class Order {
    private State state = new New();
    void pay(int amount) { moveTo(state.pay(amount)); }
    void ship(String no) { moveTo(state.ship(no)); }
    void cancel()        { moveTo(state.cancel()); }

    private void moveTo(State next) {                             // the only assignment
        if (next == state) { System.out.println("  (unchanged)"); return; }
        System.out.println("  " + state + " -> " + next);
        state = next;
    }
}

public class Orders {
    static void attempt(Runnable r) {
        try { r.run(); } catch (IllegalStateException e) { System.out.println("  refused: " + e.getMessage()); }
    }
    public static void main(String[] args) {
        System.out.println("order 1");
        Order a = new Order();
        attempt(() -> a.ship("T-1"));
        attempt(() -> a.pay(40));
        attempt(() -> a.pay(40));
        attempt(() -> a.ship("T-9"));
        attempt(a::cancel);
        System.out.println("order 2");
        Order b = new Order();
        attempt(() -> b.pay(25));
        attempt(b::cancel);
        attempt(b::cancel);
    }
}
`, out: `order 1
  refused: cannot ship when New[]
  New[] -> Paid[amount=40]
  (unchanged)
  Paid[amount=40] -> Shipped[trackingNo=T-9]
  refused: cannot cancel when Shipped[trackingNo=T-9]
order 2
  New[] -> Paid[amount=25]
  Paid[amount=25] -> Cancelled[reason=refund 25]
  (unchanged)` },
  codes: [{ title: 'JAVA', name: 'Turnstile.java', note: 'Enum form plus a printed transition table: every cell is visible.', src: `import java.util.*;

enum Gate {
    LOCKED {
        @Override Gate coin() { return OPEN; }              // a later constant is fine inside a method
    },
    OPEN {
        @Override Gate push() { return LOCKED; }
        @Override Gate coin() { return OPEN; }
    },
    BROKEN {
        @Override Gate repair() { return LOCKED; }
        @Override Gate kick() { return this; }
    };
    Gate coin()   { throw refuse("coin"); }
    Gate push()   { throw refuse("push"); }
    Gate repair() { throw refuse("repair"); }
    Gate kick()   { return BROKEN; }                        // possible in every state
    private IllegalStateException refuse(String e) { return new IllegalStateException(e + " in " + this); }
}

public class Turnstile {
    interface Event { Gate on(Gate g); }

    public static void main(String[] args) {
        Map<String, Event> events = new LinkedHashMap<>();
        events.put("coin", Gate::coin);
        events.put("push", Gate::push);
        events.put("kick", Gate::kick);
        events.put("repair", Gate::repair);

        System.out.printf("%-8s", "");
        events.keySet().forEach(n -> System.out.printf("%-8s", n));
        System.out.println();
        for (Gate g : Gate.values()) {
            System.out.printf("%-8s", g);
            for (Event e : events.values()) {
                String cell;
                try { cell = e.on(g).name(); } catch (IllegalStateException x) { cell = "-"; }
                System.out.printf("%-8s", cell);
            }
            System.out.println();
        }
    }
}
`, out: `        coin    push    kick    repair  
LOCKED  OPEN    -       BROKEN  -       
OPEN    OPEN    LOCKED  BROKEN  -       
BROKEN  -       -       BROKEN  LOCKED` },
  { title: 'JAVA', name: 'Player.java', note: 'Sealed form: a pure function (state, event) → state; the history is a fold.', src: `import java.util.*;

sealed interface Mode permits Stopped, Playing, Paused {}
record Stopped() implements Mode {}
record Playing(String song, int second) implements Mode {}
record Paused(String song, int second) implements Mode {}

sealed interface Event permits Play, Pause, Tick, Stop {}
record Play(String song) implements Event {}
record Pause() implements Event {}
record Tick(int seconds) implements Event {}
record Stop() implements Event {}

public class Player {
    static Mode next(Mode m, Event e) {
        return switch (e) {
            case Stop s -> new Stopped();
            case Play(String song) -> m instanceof Paused p && p.song().equals(song)
                    ? new Playing(p.song(), p.second())             // resume where it stopped
                    : new Playing(song, 0);
            case Pause x -> m instanceof Playing p ? new Paused(p.song(), p.second()) : m;
            case Tick(int s) -> m instanceof Playing p ? new Playing(p.song(), p.second() + s) : m;
        };
    }
    public static void main(String[] args) {
        Mode mode = new Stopped();
        List<Event> events = List.of(new Pause(), new Play("Blue"), new Tick(30), new Pause(),
                new Tick(99), new Play("Blue"), new Tick(5), new Play("Red"), new Stop());
        for (Event e : events) {
            mode = next(mode, e);
            System.out.println(e + " => " + mode);
        }
    }
}
`, out: `Pause[] => Stopped[]
Play[song=Blue] => Playing[song=Blue, second=0]
Tick[seconds=30] => Playing[song=Blue, second=30]
Pause[] => Paused[song=Blue, second=30]
Tick[seconds=99] => Paused[song=Blue, second=30]
Play[song=Blue] => Playing[song=Blue, second=30]
Tick[seconds=5] => Playing[song=Blue, second=35]
Play[song=Red] => Playing[song=Red, second=0]
Stop[] => Stopped[]` }],
  quiz: [['Who normally changes the delegate in the State pattern?', ['The client with a setter', 'The machine itself, as a result of an event', 'The garbage collector'], 1, 'In Strategy the client chooses, in State it comes about.'], ['Why do the default methods of the state interface throw?', ['A cell that nobody thought about is refused loudly', 'Interfaces require it', 'To make them faster'], 0, 'Concrete states override only what is allowed.'], ['How do you store the state in a database?', ['As ordinal', 'As serialised state object', 'As a name'], 2, 'Ordinals change their meaning when a constant is inserted.']],
  cheat: ['Intent: behaviour depends on the internal state; the object seems to change its class.', 'Table first: states × events; each empty cell is a decision.', 'Forms: classes, enum with bodies, sealed records, transition table.', 'Default methods throw `IllegalStateException` with state and event.', 'States return the successor; one private `moveTo`; no public setter.', 'State vs Strategy: happens inside vs chosen from outside.', 'Two threads: `compareAndSet`, `UPDATE … WHERE status = ?`, `@Version`.', 'Store names, not ordinals.'],
}),
'dp-strategy': lesson({
  min: 20,
  learn: ['State the intent of Strategy and name context, strategy and client', 'Replace strategy classes by lambdas, method references and functional interfaces', 'Choose a strategy by key with a map, an enum or injected Spring beans', 'Combine strategies with `andThen`, `reduce` and higher-order functions', 'Tell Strategy from Template Method, State and Decorator', 'Recognise it in `Comparator`, executors, class loaders and Spring'],
  met: ['Algorithms', 'Edits per new one', 'Classes needed'],
  boxes: [['client', 'Client', 'user', 'chooses the strategy'], ['context', 'Context', 'server', 'checkout, sorter'], ['a', 'Strategy A', 'gear', 'one way to do it'], ['b', 'Strategy B', 'bolt', 'another way']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'TARIFFS', c: ['STANDARD', 'EXPRESS', 'PICKUP'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'One task, three ways to do it, and soon a fourth',
      p: ['Shipping costs depend on the tariff. The method `cost(String type, int grams)` contains `if (type.equals("standard")) … else if (type.equals("express")) … else if (type.equals("pickup")) …`. The same ladder appears in the delivery-time method and in the invoice text. A new tariff has to be added in three places, and whoever forgets one gets a wrong invoice instead of an error.',
        'The tariffs are variants of one task. **Strategy** gives each variant an object of its own with a common interface. The code that needs the result holds a reference to the interface and calls it. It no longer asks *which* tariff it is; that was decided earlier, by somebody who knows it.'],
      c: ['key', 'If the same `if` on a type returns in several methods, the variants want to be objects.'], bad: ['context'], dim: ['a', 'b'], note: 'if (type.equals("standard")) … else if (type.equals("express")) … else …', m: ['3', '3 places', '1 large'], hub: [['py', 'dp-strategy'], ['sys', 'behavioral-patterns']] },
    { tag: 'THEORY', n: 'Roles', h: 'Theory: strategy, concrete strategies, context',
      p: ['The definition: *define a family of algorithms, encapsulate each one, and make them interchangeable. Strategy lets the algorithm vary independently from clients that use it*. The **strategy** interface describes the task, the **concrete strategies** solve it, the **context** uses one of them, and the **client** decides which.',
        'Behind it stands the most useful rule of the book: *favour composition over inheritance*. If you made subclasses `ExpressCheckout` and `PickupCheckout`, the tariff would be fixed for the life of the object, and with a second dimension such as the payment method you would need a class for each combination. A field with an interface type can be exchanged at run time and tested with a fake.'],
      c: ['key', 'The context has a strategy; it is not one. Composition instead of inheritance.'], on: ['client', 'context', 'a', 'b'], f: [['client', 'context', 'good', 'new Checkout(express)'], ['context', 'b', 'good', 'cost(grams)']], note: 'interface Shipping { int cost(int grams); }   class Checkout { private final Shipping shipping; }', m: ['3', '0', '1 each'], hub: [['py', 'composition-solid']] },
    { tag: 'SOLUTION', n: 'Lambdas', h: 'Since Java 8 a strategy is usually a lambda',
      p: ['A strategy interface with one method is a functional interface. The class `ExpressShipping` with eight lines becomes `g -> 900 + g / 100 * 20`, and a method that already exists fits as a method reference, `Tariffs::express`. The context does not change at all, since a parameter of type `Shipping` accepts classes and lambdas alike.',
        'Do you need an interface of your own, or is `IntUnaryOperator` enough? The JDK type saves a file and brings methods such as `andThen`. A type of your own has a **name**: `Shipping shipping` says what it is for, while `IntUnaryOperator op` could be anything, and a tax function would fit by accident. For concepts of the domain, spend the three lines and add `@FunctionalInterface`.'],
      c: ['tip', 'Technical detail: `Function`, `Predicate`. Domain concept: an interface with a name.'], on: ['context', 'a', 'b'], v: 'Java 8', note: 'Shipping express = grams -> 900 + grams / 100 * 20;', m: ['3', '0', '0'] },
    { tag: 'CASE', n: 'Comparator', h: 'The strategy you have used most often',
      p: ['`list.sort(comparator)`: `sort` is the context, it knows merging and runs; the `Comparator` is the strategy that knows what “smaller” means. Without this division there would be `sortByName`, `sortByAge` and `sortByNameDescending`. `Comparator.comparing(Person::age).reversed().thenComparing(Person::name)` even builds new strategies out of existing ones.',
        'The interface has a contract that no compiler checks: the sign must reverse when the arguments are swapped, and the relation must be transitive. A comparator such as `(a, b) -> a - b` breaks it by overflow, and `sort` may then throw “Comparison method violates its general contract!”. Every strategy interface has such rules. Write them into the Javadoc and into **one shared test** that runs against all implementations.'],
      c: ['key', '`sort` = context, `Comparator` = strategy. Name this example first in an interview.'], on: ['client', 'context', 'a'], f: [['client', 'context', 'good', 'sort(byAge)'], ['context', 'a', 'good', 'compare(x, y)']], note: 'people.sort(Comparator.comparing(Person::age).reversed().thenComparing(Person::name));', m: ['∞', '0', '0'] },
    { tag: 'SOLUTION', n: 'Choosing', h: 'Who picks the strategy? A map by key',
      p: ['Somewhere the text `"express"` from the request must become the object. The honest place is a **registry**: `Map<String, Shipping> tariffs = Map.of("standard", …, "express", …)`. The `if` ladder does not reappear, because the selection is now a lookup. A new tariff is one line in the map, and the map can be listed, for instance to fill a select box.',
        'Take care of the missing key. `tariffs.get("exprss")` returns `null`, and the `NullPointerException` occurs later in the context, far from the cause. Check at the lookup and throw an `IllegalArgumentException` that names the wrong key **and** the known ones. `Map.of(…).get(null)` throws a `NullPointerException` itself, which can surprise you with an empty request parameter.'],
      c: ['warn', '`map.get(key)` gives `null` for a typo. Fail at the lookup, with the list of known keys.'], on: ['client', 'a', 'b'], o: { mem: { c: ['"standard" → g -> 400', '"express" → g -> 900 + …', '"pickup" → g -> 0'], hl: [1] } }, note: 'Shipping s = tariffs.get(key); if (s == null) throw new IllegalArgumentException(key + ", known: " + tariffs.keySet());', m: ['3', '1 line', '0'] },
    { tag: 'SOLUTION', n: 'Enum strategy', h: 'A closed family: strategies as enum constants',
      p: ['If the variants are fixed and part of your own code, let an enum carry them: `enum Tariff { STANDARD(g -> 400), EXPRESS(g -> 900 + g / 100 * 20); … int cost(int grams) { return rule.applyAsInt(grams); } }`. A constant without a rule does not compile, so nothing can be forgotten. Name, `values()`, `valueOf` and `EnumMap` come for free. Effective Java calls it the *strategy enum*.',
        'The limits: an enum cannot be extended by other modules, its constants are singletons without injected services, and tests cannot add a fake. If the tariff needs a database or an HTTP client, prefer an interface with beans. A middle way is common: the enum is the **key**, and an `EnumMap<Tariff, Shipping>` leads to the implementation.'],
      c: ['key', 'Closed and simple: enum with lambdas. Open or with dependencies: interface and beans.'], on: ['a', 'b'], note: 'EXPRESS(g -> 900 + g / 100 * 20) { … }     Tariff.valueOf("EXPRESS").cost(250)', m: ['3', '1 constant', '1 enum'] },
    { tag: 'CASE', n: 'Spring', h: 'Spring collects the strategies for you',
      p: ['Declare each tariff as `@Component("express") class ExpressShipping implements Shipping`. If the context asks for `Map<String, Shipping>` in its constructor, Spring injects **all beans of the type, with the bean name as key**. A `List<Shipping>` works as well, sorted by `@Order`. A new tariff is then one new class, and no existing line is edited: the open/closed principle in its purest form.',
        'If the bean name feels too fragile as a key, give the interface a method `Tariff key()` and build the map in the constructor: `list.stream().collect(toMap(Shipping::key, identity()))`. `toMap` throws on a duplicate key, so two beans for the same tariff are noticed at start-up. Compare the result with `Tariff.values()` as well, and a missing one is noticed too.'],
      c: ['tip', 'A constructor parameter `Map<String, Shipping>` receives every bean of the type, keyed by bean name.'], on: ['client', 'context', 'a', 'b'], note: 'Checkout(List<Shipping> all) { byKey = all.stream().collect(toMap(Shipping::key, identity())); }', m: ['n', '0', '1 each'] },
    { tag: 'CONCEPT', n: 'Data', h: 'How does the strategy get its data?',
      p: ['Three ways. **As parameters**: `cost(int grams)`; the strategy stays free of state and can be shared by all threads. **The context itself**: `cost(Order order)`; new strategies can use any field, but they now depend on `Order`. **In the constructor**: `new PercentOff(10)`, for values that configure the strategy and do not change per call.',
        'The interface grows with its most demanding implementation. If one of five tariffs needs the postcode, all five get the parameter, and four ignore it. Up to a point this is normal; a parameter **record** `ShippingRequest(grams, postcode, express)` keeps the signature stable. If most implementations ignore most of the parameters, the family is not one, and you should split the interface.'],
      c: ['warn', 'Strategies are shared between calls and threads: configuration in final fields, call data as parameters.'], on: ['context', 'a'], note: 'record PercentOff(int percent) implements Discount { public int apply(int cents) { … } }', m: ['3', '0', '1 each'] },
    { tag: 'SOLUTION', n: 'Combining', h: 'Strategies as building blocks',
      p: ['Functions can be composed. Three discounts one after another: `discounts.stream().reduce(UnaryOperator.identity(), (f, g) -> x -> g.apply(f.apply(x)))`. The cheapest of all: `c -> all.stream().mapToInt(d -> d.apply(c)).min().orElse(c)`. Both results are again a discount, and the context does not notice that it has got a combination. That is Composite, for free.',
        'Functions that **return** strategies replace small class hierarchies: `static Discount percent(int p) { return c -> c - c * p / 100; }`, `static Discount atLeast(int limit, Discount d) { return c -> c >= limit ? d.apply(c) : c; }`. Read `atLeast(5000, percent(10))` aloud, and you have the sentence of the marketing department. Mind the order: 10 % and then 5 euros off is not 5 euros off and then 10 %.'],
      c: ['key', 'A combination of strategies is a strategy again. The order of combination matters.'], on: ['a', 'b'], f: [['a', 'b', 'good', 'andThen']], note: 'Discount d = best(percent(10), atLeast(5_000, minus(700)));', m: ['n', '0', '0'] },
    { tag: 'TRADE-OFF', n: 'Vs others', h: 'Strategy, Template Method, State, Decorator',
      p: ['**Template Method** varies steps of an algorithm by **inheritance**: the frame is in the superclass, fixed at compile time. Strategy replaces the whole algorithm, or a step, by **composition**, at run time. With lambdas the border has become narrow: a template method that takes its varying steps as parameters is Strategy.',
        '**State** has the same class diagram, but the object changes its delegate itself. **Decorator** keeps the same interface and adds something *around*; it changes the skin, Strategy the core. **Command** encapsulates *what* is to be done, later; Strategy *how* something is done, now. A quick test: does exchanging the object change the result of the task, or only the way to it?'],
      table: [['Pattern', 'What varies', 'By'], ['Strategy', 'the algorithm', 'composition, chosen outside'], ['Template Method', 'some steps', 'inheritance'], ['State', 'the behaviour per phase', 'composition, changes itself'], ['Decorator', 'additions around the call', 'wrapping']],
      c: ['key', 'Strategy changes the guts of an object, Decorator changes its skin.'], on: ['context', 'a', 'b'], note: 'abstract class Report { abstract String body(); }   vs   new Report(bodyFunction)', m: ['n', '0', '0'] },
    { tag: 'CASE', n: 'More examples', h: 'Strategies in the JDK and the frameworks',
      p: ['`ThreadPoolExecutor` takes a `RejectedExecutionHandler`: abort, run in the caller, discard. That is a strategy for overload, delivered in four versions. `ThreadFactory`, `Collector`, `HttpClient.Redirect`, a `Charset`, and the `LayoutManager` of Swing are others. `Map.computeIfAbsent(k, f)` and `Collectors.toMap(…, merge)` take tiny strategies as parameters.',
        'In Spring: `PasswordEncoder` (bcrypt, Argon2), `PlatformTransactionManager` (JDBC, JPA), `CacheManager`, `ResourceLoader`, `HandlerMapping`. That is why the change from JDBC to JPA transactions is one bean and `@Transactional` stays as it is. Whenever a constructor or builder accepts an interface with one important method, you are looking at this pattern.'],
      c: ['tip', '`RejectedExecutionHandler` is a good second example: overload behaviour as an exchangeable object.'], on: ['context', 'a', 'b'], note: 'new ThreadPoolExecutor(4, 4, 0, SECONDS, queue, new ThreadPoolExecutor.CallerRunsPolicy());', m: ['4', '0', '0'] },
    { tag: 'PROBLEM', n: 'Pitfalls', h: 'What goes wrong with strategies',
      p: ['**The selection returns.** The classes are clean, but three controllers contain the `switch` that chooses one. Do the choice once, at the edge. **`instanceof` in the context**: `if (shipping instanceof Pickup) hideAddress()`. The context wants to know something about the strategy, so the interface lacks a method, `needsAddress()`.',
        '**State in a shared strategy**: a field `total` in a Spring bean mixes up customers. **A null strategy**: do not check for null in the context; use a neutral object, `Discount.NONE = c -> c` (the *Null Object* pattern). **Debugging lambdas**: the stack trace says `lambda$static$0`. For important variants a named class or a method reference gives a readable name.'],
      c: ['warn', '`instanceof` on a strategy means that the interface lacks a method.'], bad: ['context'], on: ['a'], f: [['context', 'a', 'bad', 'instanceof Pickup?']], note: 'Discount NONE = cents -> cents;   // Null Object instead of null checks', m: ['n', 'n switches', '0'] },
    { tag: 'TRADE-OFF', n: 'When not', h: 'When a parameter or a `switch` is better',
      p: ['Two tariffs that differ only in a number are not two algorithms. A field `centsPer100g` does it, and the numbers belong into a table or a configuration file. A `switch` expression over an enum in **one** place with four short cases is easier to read than an interface with four classes in four files, and the compiler even reports a missing constant.',
        'The pattern pays when variants are long, are tested separately, need different collaborators, come from different teams, or have to be chosen at run time. Do not introduce it for a second variant that somebody might want one day. The step from a `switch` to Strategy is a small, safe refactoring; you can take it when the second place appears.'],
      c: ['tip', 'Different numbers: data. Different steps: Strategy.'], on: ['context'], dim: ['a', 'b'], note: 'int cost = switch (tariff) { case STANDARD -> 400; case PICKUP -> 0; … };   // one place: fine', m: ['2', '1 place', '0'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'How to present it, and the refactoring task',
      p: ['Typical task: “Here is a method with a chain of `if`s for payment types. Improve it.” Proceed in small steps: extract each branch into a method, introduce the interface, turn the branches into lambdas in a map, look up the key, handle the unknown key, and delete the ladder. Say after each step that the tests are still green.',
        'Follow-ups: how do you add a type without changing existing code (a new bean, collected by Spring)? Which principle is that (open/closed, dependency inversion)? How does it differ from State and Template Method? How do you test it? One test per strategy, one contract test for all, and the context with the lambda `g -> 42`.'],
      c: ['tip', 'Open with `Comparator`, then show the map of lambdas, then Spring’s injected `Map`.'], on: ['client', 'context', 'a', 'b'], note: 'new Checkout(grams -> 42)   // the simplest possible test double', m: ['n', '0', '0'], hub: [['sys', 'solid-principles']] },
    { tag: 'RECAP', n: 'Rules', h: 'Strategy: the rules to remember',
      p: ['One interface for the task, one object per way, the choice in one place. Lambdas for short variants, an enum for a closed family, beans for variants with dependencies.',
        'Strategies have no state per call. An unknown key is an error with a good message, and “no strategy” is an object that does nothing.'],
      table: [['Question', 'Answer'], ['Intent', 'interchangeable algorithms behind one interface'], ['Modern form', 'functional interface + lambda'], ['Selection', '`Map`, enum, injected `Map<String, T>`'], ['Combine', '`andThen`, `reduce`, functions that return strategies'], ['Vs State', 'chosen from outside'], ['Vs Template Method', 'composition instead of inheritance'], ['JDK / Spring', '`Comparator`, `RejectedExecutionHandler`, `PasswordEncoder`']],
      c: ['key', 'Choose once at the edge, use everywhere without asking.'], on: ['client', 'context', 'a', 'b'], note: 'int cost = tariffs.get(key).cost(grams);', m: ['n', '1 line', '0'] },
  ],
  code: { title: 'JAVA', name: 'Shop.java', note: 'Strategies as class, lambda and method reference; selected by key; combined to new strategies.', src: `import java.util.*;

@FunctionalInterface
interface Shipping { int cost(int grams); }

@FunctionalInterface
interface Discount {
    Discount NONE = cents -> cents;                                   // Null Object
    int apply(int cents);

    static Discount percent(int p)                  { return c -> c - c * p / 100; }
    static Discount minus(int cents)                { return c -> Math.max(0, c - cents); }
    static Discount atLeast(int limit, Discount d)  { return c -> c >= limit ? d.apply(c) : c; }
    static Discount best(Discount... all) {
        return c -> Arrays.stream(all).mapToInt(d -> d.apply(c)).min().orElse(c);
    }
    default Discount then(Discount next)            { return c -> next.apply(apply(c)); }
}

class StandardShipping implements Shipping {                          // the book's form: a class
    public int cost(int grams) { return grams <= 1_000 ? 400 : 700; }
}

public class Shop {
    static int express(int grams) { return 900 + grams / 100 * 20; }

    static final Map<String, Shipping> TARIFFS = new TreeMap<>(Map.<String, Shipping>of(
            "standard", new StandardShipping(),
            "express", Shop::express,                                 // a method reference
            "pickup", grams -> 0));                                   // a lambda

    static Shipping tariff(String key) {
        Shipping s = TARIFFS.get(key);
        if (s == null) throw new IllegalArgumentException("unknown tariff " + key + ", known: " + TARIFFS.keySet());
        return s;
    }
    public static void main(String[] args) {
        for (String key : List.of("standard", "express", "pickup", "drone")) {
            try { System.out.println(key + " 1500 g: " + tariff(key).cost(1_500)); }
            catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }
        }
        Discount ten = Discount.percent(10), five = Discount.minus(500);
        System.out.println("10% then -500: " + ten.then(five).apply(6_000));
        System.out.println("-500 then 10%: " + five.then(ten).apply(6_000));
        Discount campaign = Discount.best(ten, Discount.atLeast(5_000, Discount.minus(700)));
        for (int cents : new int[]{4_000, 6_000, 9_000})
            System.out.println("campaign " + cents + " -> " + campaign.apply(cents));
        System.out.println("none: " + Discount.NONE.apply(4_000));
    }
}
`, out: `standard 1500 g: 700
express 1500 g: 1200
pickup 1500 g: 0
unknown tariff drone, known: [express, pickup, standard]
10% then -500: 4900
-500 then 10%: 4950
campaign 4000 -> 3600
campaign 6000 -> 5300
campaign 9000 -> 8100
none: 4000` },
  codes: [{ title: 'JAVA', name: 'StrategyEnum.java', note: 'A closed family: no constant without a rule, selection by valueOf, completeness by the compiler.', src: `import java.util.*;
import java.util.function.*;

enum Tariff {
    STANDARD(g -> g <= 1_000 ? 400 : 700, 3),
    EXPRESS(g -> 900 + g / 100 * 20, 1),
    PICKUP(g -> 0, 0);

    private final IntUnaryOperator rule;
    private final int days;
    Tariff(IntUnaryOperator rule, int days) { this.rule = rule; this.days = days; }

    int cost(int grams) { return rule.applyAsInt(grams); }
    int days() { return days; }

    static Tariff cheapest(int grams, int maxDays, Set<Tariff> allowed) {
        return allowed.stream().filter(t -> t.days <= maxDays)
                .min(Comparator.comparingInt(t -> t.cost(grams))).orElseThrow();
    }
}

public class StrategyEnum {
    public static void main(String[] args) {
        for (Tariff t : Tariff.values())
            System.out.printf("%-9s %4d cents, %d day(s)%n", t, t.cost(1_500), t.days());
        Set<Tariff> delivery = EnumSet.complementOf(EnumSet.of(Tariff.PICKUP));
        System.out.println("within 5 days: " + Tariff.cheapest(1_500, 5, delivery));
        System.out.println("within 1 day:  " + Tariff.cheapest(1_500, 1, delivery));
        System.out.println(Tariff.valueOf("EXPRESS").cost(250));
        try { Tariff.valueOf("express"); }
        catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }
    }
}
`, out: `STANDARD   700 cents, 3 day(s)
EXPRESS   1200 cents, 1 day(s)
PICKUP       0 cents, 0 day(s)
within 5 days: STANDARD
within 1 day:  EXPRESS
940
No enum constant Tariff.express` },
  { title: 'JAVA', name: 'SpringStrategies.java', lib: 'Spring Framework 7.1', note: 'Spring injects all beans of the type: the map uses bean names, the list follows @Order.', src: `import java.util.*;
import org.springframework.context.annotation.*;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

interface Shipping { int cost(int grams); }

@Component("standard")
@Order(2)
class Standard implements Shipping { public int cost(int g) { return g <= 1_000 ? 400 : 700; } }

@Component("express")
@Order(1)
class Express implements Shipping { public int cost(int g) { return 900 + g / 100 * 20; } }

@Component
class Checkout {
    private final Map<String, Shipping> byName;
    private final List<Shipping> ordered;
    Checkout(Map<String, Shipping> byName, List<Shipping> ordered) { this.byName = byName; this.ordered = ordered; }

    int cost(String tariff, int grams) {
        Shipping s = byName.get(tariff);
        if (s == null) throw new IllegalArgumentException("unknown " + tariff + ", known: " + new TreeSet<>(byName.keySet()));
        return s.cost(grams);
    }
    List<String> order() { return ordered.stream().map(s -> s.getClass().getSimpleName()).toList(); }
}

public class SpringStrategies {
    public static void main(String[] args) {
        try (var ctx = new AnnotationConfigApplicationContext(Checkout.class, Standard.class, Express.class)) {
            Checkout c = ctx.getBean(Checkout.class);
            System.out.println(c.cost("express", 250));
            System.out.println(c.order());
            try { c.cost("drone", 1); } catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }
        }
    }
}
`, out: `940
[Express, Standard]
unknown drone, known: [express, standard]` }],
  quiz: [['What is the strategy in `list.sort(byAge)`?', ['The list', 'The Comparator', 'The sort method'], 1, 'sort is the context, the comparator is the exchangeable part.'], ['What does Spring inject for a constructor parameter `Map<String, Shipping>`?', ['All Shipping beans keyed by bean name', 'An empty map', 'A bean named shipping'], 0, 'New strategies are picked up without editing the context.'], ['The context contains `shipping instanceof Pickup`. What is missing?', ['A cast', 'A subclass of the context', 'A method in the strategy interface'], 2, 'Ask the strategy, for example needsAddress().']],
  cheat: ['Intent: a family of interchangeable algorithms behind one interface.', 'Java 8+: functional interface + lambda or method reference.', 'Selection in one place: `Map` by key, enum constant, Spring `Map<String, T>`.', 'Unknown key: throw with the list of known keys.', 'Combine: `then`, `best`, `atLeast` return strategies again.', 'No per-call state in fields; Null Object instead of null.', 'Vs State: chosen outside. Vs Template Method: composition. Vs Decorator: core, not skin.', 'Examples: `Comparator`, `RejectedExecutionHandler`, `PasswordEncoder`.'],
}),
'dp-template-method': lesson({
  min: 20,
  learn: ['State the intent of Template Method and name template, primitive operations and hooks', 'Write the frame as a `final` method with abstract steps and optional hooks', 'Avoid the constructor trap and the fragile base class', 'Turn a template method into a callback version with functional interfaces', 'Tell it from Strategy and Factory Method', 'Recognise it in `AbstractList`, `HttpServlet`, JUnit and Spring’s `…Template` classes'],
  met: ['Copies of the frame', 'Steps to write', 'Superclass used up'],
  boxes: [['client', 'Client', 'user', 'calls the frame'], ['frame', 'Abstract class', 'layers', 'fixed order of steps'], ['a', 'Subclass A', 'doc', 'fills in the steps'], ['b', 'Subclass B', 'chart', 'fills in the steps']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'STEPS', c: ['open', 'read', 'convert', 'write', 'close'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Two imports, the same skeleton, one forgotten `close`',
      p: ['`CsvImport` opens a file, reads the lines, converts them, saves the rows, writes a log entry and closes. `XmlImport` was made by copy and paste: the same order, only reading and converting differ. Then a bug is found: if a row is wrong, the file is not closed. It is repaired in the CSV class. In the XML class it is still there half a year later.',
        'What is the same should exist once. The **order of the steps** is the common part, two of the steps are different. **Template Method** puts the order into a method of a superclass and leaves the differing steps to subclasses. There is then one place where `finally` stands, and nobody can forget it.'],
      c: ['key', 'The skeleton is written once; subclasses fill in the gaps.'], bad: ['a', 'b'], dim: ['frame'], o: { mem: { c: ['open', 'read ≠', 'convert ≠', 'write', 'close (forgotten in one copy)'], hl: [4] } }, note: 'class CsvImport { void run() { … } }   class XmlImport { void run() { … } }   // 80 % identical', m: ['2', 'all 5', 'no'], hub: [['py', 'dp-template-method'], ['sys', 'behavioral-patterns']] },
    { tag: 'THEORY', n: 'Roles', h: 'Theory: template method, primitive operations, hooks',
      p: ['The definition: *define the skeleton of an algorithm in an operation, deferring some steps to subclasses. Template Method lets subclasses redefine certain steps of an algorithm without changing the algorithm’s structure*. The superclass contains the **template method**, which calls **primitive operations**: abstract methods that a subclass must supply.',
        'There is a second kind of step. A **hook** has a default implementation, often an empty one, and *may* be overridden: `protected void afterSave(int rows) {}`. The distinction matters for the reader of the class. Abstract means “I cannot work without you”, a hook means “tell me if you want something special”. Everything else is `private` or `final` and nobody’s business.'],
      c: ['key', 'Abstract step: must. Hook: may. Template method: must not be changed.'], on: ['frame', 'a', 'b'], f: [['frame', 'a', 'good', 'parse()'], ['frame', 'b', 'good', 'parse()']], note: 'public final int run() { open(); try { … parse(line) … } finally { close(); } }', m: ['1', '1–2', 'yes'] },
    { tag: 'CONCEPT', n: 'Hollywood', h: '“Don’t call us, we’ll call you”',
      p: ['With an ordinary library your code calls the library. Here it is the other way round: the superclass calls *your* method, at a moment that it determines. This is known as the **Hollywood principle** or inversion of control, and it is what separates a framework from a library. A servlet never calls `doGet` itself; it is called.',
        'For the implementer this is comfortable and dangerous. Comfortable, because he need not think about order, transactions and closing. Dangerous, because he must know what he is allowed to do in his step: is the connection already open, may the method return `null`, is it called once or per row? This belongs into the Javadoc of the abstract method, or everyone finds out by trial and error.'],
      c: ['tip', 'Document for each step: when it is called, how often, and what it may return.'], on: ['client', 'frame', 'a'], f: [['client', 'frame', 'good', 'run()'], ['frame', 'a', 'good', 'calls you']], note: '/** Called once per non-blank line, never with null. Return null to skip the line. */', m: ['1', '1–2', 'yes'] },
    { tag: 'SOLUTION', n: 'Writing it', h: 'Access modifiers do the talking',
      p: ['Four decisions make a good frame. The template method is `public final`: called by all, changed by no one. The steps are `protected abstract`: visible to subclasses, but not part of the API for callers. Hooks are `protected` with an empty or sensible body. Helper methods of the frame are `private`.',
        'Keep the number of abstract steps small, two or three. A superclass with nine abstract methods has no algorithm, only an order. Pass values as **parameters and return values** instead of protected fields: `protected abstract Row parse(String line)` can be tested by itself, while `protected abstract void parse()` that reads `this.currentLine` and sets `this.row` ties every subclass to the internals of the frame.'],
      c: ['key', '`public final` frame, `protected abstract` steps, `protected` hooks, `private` rest.'], on: ['frame'], note: 'protected abstract Row parse(String line);     protected boolean skip(String line) { return line.isBlank(); }', m: ['1', '2 + hooks', 'yes'] },
    { tag: 'PROBLEM', n: 'Constructor trap', h: 'Never call an overridable step from the constructor',
      p: ['A frame that calls `init()` in its constructor looks practical. But the superclass constructor runs **before** the field initialisers of the subclass. If the overridden `init()` uses `private final List<String> rows = new ArrayList<>()`, it finds `null` and dies with a `NullPointerException`. With an `int size = 10` it is worse: the method sees 0, writes its value, and the initialiser then overwrites it.',
        'The cure is to separate construction from running: the constructor stores parameters, and the template method starts the work. Since Java 25 a constructor may execute statements **before** `super(…)` and set fields there (flexible constructor bodies), which softens the problem but does not remove it: the author of the frame cannot force subclasses to do so. `javac -Xlint:this-escape` warns about it since Java 21.'],
      c: ['warn', 'In the superclass constructor the fields of the subclass are still 0 or null.'], bad: ['frame', 'a'], o: { mem: { c: ['1. Super() runs', '2. calls overridden init()', '3. rows == null → NPE', '4. initialiser rows = … (never reached)'], hl: [2] } }, note: 'abstract class Frame { Frame() { init(); } protected abstract void init(); }   // do not', m: ['1', '1', 'yes'] },
    { tag: 'PROBLEM', n: 'Fragile base', h: 'The fragile base class',
      p: ['The superclass and its subclasses are more closely tied than any other two classes. If you add a hook `protected boolean isValid(Row r)` to the frame, and a subclass in another project already has a method of that name by chance, it is now called by the frame without anyone having intended it. `@Override` helps only in the other direction: it reports a method that overrides nothing.',
        'Another classic: a subclass overrides a hook and must call `super.hook()`, but nobody says so. If the call is forgotten, a part of the frame is missing. Better: do the obligatory part in a private method of the frame and call an **empty** hook after it. Then there is nothing to forget. Effective Java’s advice: design and document for inheritance, or prohibit it.'],
      c: ['warn', 'If an override “must call super”, the design is wrong. Give the subclass an empty hook.'], bad: ['frame', 'b'], note: 'final void save() { writeAudit(); afterSave(); }    protected void afterSave() {}', m: ['1', '1–2', 'yes'] },
    { tag: 'SOLUTION', n: 'With functions', h: 'The modern variant: pass the steps as functions',
      p: ['The varying steps can also be **parameters**: `static <T> int run(Path file, Function<String, T> parse, Consumer<T> save)`. The frame stays a single method with its `try`/`finally`, but no subclass is needed; a lambda is enough. This is called *execute around* or the template/callback style, and strictly speaking it is Strategy with a fixed frame.',
        'The benefits: no superclass is used up, two varying steps can be combined freely instead of requiring a class for each combination, and a test calls the method with two lambdas. The limits: from four functions on, the call becomes unreadable, and steps that share state would have to pass it around. Then a small interface with named methods, or the classic form, is better.'],
      c: ['key', 'One or two varying steps: lambdas. Many related steps with common state: subclass.'], on: ['client', 'frame'], v: 'Java 8', f: [['client', 'frame', 'good', 'run(file, parse, save)']], note: 'int n = Imports.run(lines, Row::parse, repo::save);', m: ['1', '1–2 lambdas', 'no'] },
    { tag: 'CASE', n: 'JDK', h: 'The JDK: implement two methods, get twenty',
      p: ['`AbstractList` needs `get(int)` and `size()`, and gives you `iterator`, `contains`, `indexOf`, `equals`, `hashCode`, `subList` and `toString`. `AbstractMap` needs only `entrySet()`. Writing methods throw `UnsupportedOperationException` by default: `set` and `add` are hooks for mutable lists. These are called *skeletal implementations*.',
        '`InputStream` builds `read(byte[], int, int)` upon the abstract `read()`. That works, but one byte at a time, so real streams override the bulk method too, for speed. `ThreadPoolExecutor` has the empty hooks `beforeExecute`, `afterExecute` and `terminated`; `LinkedHashMap.removeEldestEntry` returns `false`, and overriding it makes an LRU cache in a single line.'],
      c: ['tip', '`removeEldestEntry` in `LinkedHashMap` is the most famous hook of the JDK: an LRU cache in one line.'], on: ['frame', 'a'], note: 'protected boolean removeEldestEntry(Map.Entry<K, V> e) { return size() > 100; }', m: ['1', '2 of 25', 'yes'], hub: [['sys', 'lld-lru-cache']] },
    { tag: 'CASE', n: 'Servlets, JUnit', h: '`HttpServlet.service()` and the life of a test',
      p: ['The container calls `service(req, res)`. `HttpServlet` implements it: it looks at the HTTP method and calls `doGet`, `doPost`, `doPut` or `doDelete`. All of them have a default that answers 405 (Method Not Allowed). A servlet overrides only what it offers. If you override `service` itself, you lose this distribution and the handling of `HEAD` and `If-Modified-Since`.',
        'JUnit 3 was the example of the book’s authors themselves: `TestCase.runBare()` calls `setUp()`, `runTest()` and in `finally` `tearDown()`. Since JUnit 4 annotations do the same without a superclass: `@BeforeEach`, `@Test`, `@AfterEach`. The frame has moved from a superclass to a runner. The pattern is the same, the coupling has gone.'],
      c: ['key', 'Annotations replaced the superclass; the fixed frame with free steps has remained.'], on: ['client', 'frame', 'a'], f: [['client', 'frame', 'good', 'service()'], ['frame', 'a', 'good', 'doGet()']], note: 'protected void doGet(HttpServletRequest req, HttpServletResponse res) { … }', m: ['1', '1', 'yes'] },
    { tag: 'CASE', n: 'Spring', h: 'Why `JdbcTemplate` is called a template',
      p: ['`JdbcTemplate.query(sql, rowMapper)` fetches a connection, prepares the statement, sets parameters, executes, iterates, calls **your** `RowMapper` per row, translates exceptions and closes everything in `finally`. You supply the one step that differs. It is the callback form of the pattern, and the same idea is behind `TransactionTemplate`, `RestTemplate`, `JmsTemplate` and `KafkaTemplate`.',
        'Spring uses the classic form internally as well: `AbstractApplicationContext.refresh()` is a template method of a dozen steps with the hooks `postProcessBeanFactory` and `onRefresh`, and Spring Boot’s web context starts the embedded Tomcat in `onRefresh`. `OncePerRequestFilter` has a final `doFilter` and leaves `doFilterInternal` to you, with the hook `shouldNotFilter`.'],
      c: ['key', '`JdbcTemplate`: resources, loop and exceptions belong to the frame, the mapping belongs to you.'], on: ['client', 'frame'], note: 'jdbc.query("select id, name from item", (rs, i) -> new Item(rs.getLong(1), rs.getString(2)));', m: ['1', '1 lambda', 'no'], hub: [['sql', 'jdbc']] },
    { tag: 'TRADE-OFF', n: 'Vs Strategy', h: 'Inheritance or composition',
      p: ['The rule of thumb: Template Method varies **parts** of an algorithm, Strategy usually the **whole**. The technical difference is more important. A subclass is fixed at `new`, sees `protected` members, uses up the only superclass and can be tested only together with the frame. A strategy object is exchangeable, sees only what it is given and can be tested alone.',
        '**Factory Method** is a relative: a primitive operation whose task is to create an object (`protected abstract Connection open()`). It often appears as a step inside a template method. If you have two dimensions that vary, say format and target, inheritance gives you `CsvToDb`, `CsvToFile`, `XmlToDb`, … Two strategies give you 2 + 2 instead of 2 × 2 classes.'],
      table: [['', 'Template Method', 'Strategy'], ['Technique', 'inheritance', 'composition'], ['Varies', 'some steps', 'the whole algorithm'], ['Chosen', 'at `new`', 'at any time'], ['Two dimensions', 'm × n classes', 'm + n objects'], ['Shared state', '`protected`, easy', 'must be passed']],
      c: ['tip', 'Start with functions as parameters. Move to a superclass only if steps share state.'], on: ['frame', 'a', 'b'], note: 'm formats × n targets: inheritance m·n classes, composition m + n', m: ['1', 'm + n', 'no'] },
    { tag: 'CONCEPT', n: 'Default methods', h: 'Interfaces can carry the frame too',
      p: ['Since Java 8 an interface may contain a template: `interface Shape { double area(); default String describe() { return name() + " with " + area(); } }`. `Comparator.reversed()`, `Iterator.forEachRemaining` and `Collection.removeIf` are built like this. The implementing class keeps its superclass, and one abstract method remains, so that a lambda fits.',
        'But three things are missing. A default method cannot be `final`, so anyone may override the frame. There are no fields, so no shared state. And there is no `protected`: every step becomes `public`. Private interface methods (Java 9) help with internal helpers only. Hence: an interface for small derived methods, an abstract class for a frame that must be protected.'],
      c: ['warn', 'A default method cannot be `final`. The order of the steps is not protected.'], on: ['frame'], v: 'Java 8', table: [['', 'Abstract class', 'Interface with defaults'], ['Frame `final`', 'yes', 'no'], ['Fields', 'yes', 'no'], ['Steps `protected`', 'yes', 'no, public'], ['Several supertypes', 'no', 'yes']], note: 'interface Import<T> { T parse(String line); default int run(List<String> lines) { … } }', m: ['1', '1', 'no'] },
    { tag: 'TRADE-OFF', n: 'When not', h: 'When common code is not a common algorithm',
      p: ['Two classes with three similar lines are not yet a family. A superclass that exists only to share helper methods is better replaced by a plain helper object. A clear sign of trouble is a hook that exists for **one** subclass: `protected boolean isXmlSpecialCase()`. The frame then knows its children, and with every special case a boolean is added.',
        'Deep hierarchies are the other sign: `AbstractImport` → `AbstractFileImport` → `AbstractCsvImport` → `CustomerCsvImport`. To understand one run, you jump between four files. Two levels are enough: one frame, concrete classes that are `final`. If you need more variation, split the steps into objects.'],
      c: ['warn', 'A hook that only one subclass needs means the frame does not fit that subclass.'], bad: ['frame'], on: ['a'], note: 'AbstractImport → AbstractFileImport → AbstractCsvImport → CustomerCsvImport   // too deep', m: ['1', '9', 'yes'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Typical questions and the live task',
      p: ['Live task: “a beverage maker for tea and coffee” or “export a report as CSV and HTML”. Write the `final` method first, then the abstract steps, then one hook such as `wantsSugar()`. After that, show the functional variant and say when you would choose which. That comparison is what the interviewer is waiting for.',
        'Questions with a short answer: Why `final`? So that the order cannot be changed. Why `protected`? The steps are not for callers. Example in the JDK? `AbstractList`, `HttpServlet.service`, `removeEldestEntry`. Danger? Calls from the constructor, required `super` calls, deep hierarchies. Relation to Spring? `JdbcTemplate` is the callback form.'],
      c: ['tip', 'Show both forms, subclass and lambda, and give a reason for your choice.'], on: ['client', 'frame', 'a', 'b'], note: 'final void prepare() { boil(); brew(); pour(); if (wantsExtras()) addExtras(); }', m: ['1', '2 + hook', 'depends'] },
    { tag: 'RECAP', n: 'Rules', h: 'Template Method: the rules to remember',
      p: ['One `final` method holds the order. Two or three abstract steps are obligatory, hooks are optional and empty. Steps receive parameters and return results.',
        'Construct first, run later: no overridable call in a constructor. If a lambda is enough for the step, take the callback form and save the superclass.'],
      table: [['Question', 'Answer'], ['Intent', 'fixed skeleton, variable steps'], ['Frame', '`public final`'], ['Steps', '`protected abstract`; hooks with a default'], ['Principle', 'Hollywood: the frame calls you'], ['Traps', 'constructor call, “must call super”, deep hierarchy'], ['Modern form', 'execute around with lambdas'], ['Examples', '`AbstractList`, `HttpServlet`, `JdbcTemplate`']],
      c: ['key', 'Fix the order, open the steps, hide the rest.'], on: ['client', 'frame', 'a', 'b'], note: 'public final int run(List<String> lines) { … parse(line) … }', m: ['1', '1–3', 'yes / no'] },
  ],
  code: { title: 'JAVA', name: 'Imports.java', note: 'The frame owns order, error handling and closing; the subclasses own parsing and one hook.', src: `import java.util.*;

record Item(String name, int qty) {}

abstract class Import {
    private final List<Item> saved = new ArrayList<>();

    public final int run(List<String> lines) {              // the template method: order is fixed
        System.out.println(getClass().getSimpleName() + ": open");
        int errors = 0;
        try {
            for (String line : lines) {
                if (skip(line)) continue;                   // hook
                try { saved.add(parse(line)); }             // abstract step
                catch (RuntimeException e) { errors++; System.out.println("  bad line: " + line); }
            }
            afterSave(saved);                               // hook
        } finally {
            System.out.println("  close");                  // nobody can forget it
        }
        System.out.println("  " + saved.size() + " saved, " + errors + " errors");
        return saved.size();
    }
    protected abstract Item parse(String line);
    protected boolean skip(String line) { return line.isBlank(); }
    protected void afterSave(List<Item> items) {}
}

final class CsvImport extends Import {
    @Override protected Item parse(String line) {
        String[] p = line.split(";");
        return new Item(p[0], Integer.parseInt(p[1]));
    }
    @Override protected boolean skip(String line) { return super.skip(line) || line.startsWith("#"); }
}
final class KeyValueImport extends Import {
    @Override protected Item parse(String line) {
        int eq = line.indexOf('=');
        return new Item(line.substring(0, eq).trim(), Integer.parseInt(line.substring(eq + 1).trim()));
    }
    @Override protected void afterSave(List<Item> items) { System.out.println("  first: " + items.get(0)); }
}

public class Imports {
    public static void main(String[] args) {
        new CsvImport().run(List.of("# name;qty", "pen;3", "", "ink;x", "cup;2"));
        new KeyValueImport().run(List.of("pen = 3", "cup"));
        try { new KeyValueImport().run(List.of("cup")); }
        catch (RuntimeException e) { System.out.println("after close: " + e.getClass().getSimpleName()); }
    }
}
`, out: `CsvImport: open
  bad line: ink;x
  close
  2 saved, 1 errors
KeyValueImport: open
  bad line: cup
  first: Item[name=pen, qty=3]
  close
  1 saved, 1 errors
KeyValueImport: open
  bad line: cup
  close
after close: IndexOutOfBoundsException` },
  codes: [{ title: 'JAVA', name: 'ConstructorTrap.java', note: 'An overridable call in the constructor sees fields that are not initialised yet.', src: `import java.util.*;

abstract class Eager {
    Eager() { init(); }                                     // runs before the subclass fields exist
    protected abstract void init();
}
class Broken extends Eager {
    private int size = 10;
    private List<String> rows = new ArrayList<>();
    int seen;
    @Override protected void init() {
        System.out.println("in init: size=" + size + ", rows=" + rows);
        size = 99;
        seen = 7;                                           // no initialiser: this value survives
    }
    void show() { System.out.println("afterwards: size=" + size + ", rows=" + rows + ", seen=" + seen); }
}

abstract class Lazy {                                       // construct first, run later
    public final void start() { init(); }
    protected abstract void init();
}
class Fine extends Lazy {
    private final List<String> rows = new ArrayList<>();
    @Override protected void init() { rows.add("ready"); System.out.println("rows=" + rows); }
}

public class ConstructorTrap {
    public static void main(String[] args) {
        new Broken().show();
        new Fine().start();
    }
}
`, out: `in init: size=0, rows=null
afterwards: size=10, rows=[], seen=7
rows=[ready]` },
  { title: 'JAVA', name: 'ExecuteAround.java', note: 'The callback form: the frame is one method, the steps are lambdas, no superclass is used up.', src: `import java.util.*;
import java.util.function.*;

class Connection implements AutoCloseable {
    void begin()    { System.out.println("begin"); }
    void commit()   { System.out.println("commit"); }
    void rollback() { System.out.println("rollback"); }
    String query(String sql) {
        if (sql.isEmpty()) throw new IllegalArgumentException("empty sql");
        return "result of " + sql;
    }
    public void close() { System.out.println("close"); }
}

class Tx {
    static <T> T inTransaction(Function<Connection, T> work) {      // the frame
        try (Connection c = new Connection()) {
            c.begin();
            try {
                T result = work.apply(c);                           // the one step that varies
                c.commit();
                return result;
            } catch (RuntimeException e) {
                c.rollback();
                throw e;
            }
        }
    }
}

public class ExecuteAround {
    public static void main(String[] args) {
        int length = Tx.inTransaction(c -> c.query("select 1").length());
        System.out.println("length " + length);
        try { Tx.inTransaction(c -> c.query("")); }
        catch (IllegalArgumentException e) { System.out.println("caller sees: " + e.getMessage()); }

        Map<String, Integer> lru = new LinkedHashMap<>(16, 0.75f, true) {   // a hook of the JDK
            @Override protected boolean removeEldestEntry(Map.Entry<String, Integer> e) { return size() > 2; }
        };
        lru.put("a", 1); lru.put("b", 2); lru.get("a"); lru.put("c", 3);
        System.out.println(lru.keySet());
    }
}
`, out: `begin
commit
close
length 18
begin
rollback
close
caller sees: empty sql
[a, c]` }],
  quiz: [['Why is the template method `final`?', ['It becomes faster', 'Subclasses must not change the order of the steps', 'Abstract classes require it'], 1, 'Only the steps are open for change.'], ['What is a hook?', ['An optional step with a default implementation', 'An abstract method', 'A private helper'], 0, 'A subclass may override it but need not.'], ['What does `JdbcTemplate.query` leave to you?', ['Closing the connection', 'The iteration over the result', 'Mapping a row to an object'], 2, 'The frame owns resources, loop and exceptions.']],
  cheat: ['Intent: fixed skeleton in the superclass, steps in subclasses.', '`public final` frame, `protected abstract` steps, `protected` hooks.', 'Hollywood principle: the frame calls your code.', 'Never call an overridable method from a constructor.', 'No “must call super”: use an empty hook.', 'Callback form: pass the steps as lambdas (execute around).', 'Vs Strategy: inheritance and parts vs composition and the whole.', 'Examples: `AbstractList`, `HttpServlet`, `removeEldestEntry`, `JdbcTemplate`, `OncePerRequestFilter`.'],
}),
'dp-visitor': lesson({
  min: 20,
  learn: ['State the intent of Visitor and name element, visitor and double dispatch', 'Explain why overloading alone does not find the right method', 'Write a generic visitor `<R> R accept(Visitor<R> v)` for a tree', 'Replace a visitor by a sealed interface and pattern matching, and know when not to', 'Use the expression problem to decide where new code belongs', 'Recognise visitors in `Files.walkFileTree`, annotation processing and ASM'],
  met: ['Node types', 'Files per operation', 'Files per new type'],
  boxes: [['client', 'Client', 'user', 'starts the visit'], ['visitor', 'Visitor', 'eye', 'one operation, all types'], ['num', 'Num', 'doc', 'accept(v)'], ['add', 'Add', 'graph', 'accept(v)']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'TREE  (2 + 3) * 4', c: ['Mul', 'Add', '2', '3', '4'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'A stable tree, and every month a new operation',
      p: ['An expression tree has the node types `Num`, `Add` and `Mul`. At first there is `eval()` in every node. Then come `print()`, `toLatex()`, `simplify()` and `countOperators()`. Each operation is spread over all node classes, and each node class contains five subjects that have nothing to do with one another. A change to LaTeX output touches the classes of the arithmetic.',
        'The types hardly ever change, the operations do so all the time. **Visitor** therefore gathers an operation in *one* class, with one method per node type: `visitNum`, `visitAdd`, `visitMul`. The nodes get a single method, `accept(visitor)`, and are left in peace from then on.'],
      c: ['key', 'Types stable, operations growing: put the operation in one class and let it visit the nodes.'], bad: ['num', 'add'], dim: ['visitor'], note: 'class Add { int eval(); String print(); String toLatex(); Expr simplify(); int countOperators(); }', m: ['3', '3', '1'], hub: [['py', 'dp-visitor'], ['sys', 'behavioral-patterns']] },
    { tag: 'THEORY', n: 'Roles', h: 'Theory: element, visitor, `accept`',
      p: ['The definition: *represent an operation to be performed on the elements of an object structure. Visitor lets you define a new operation without changing the classes of the elements on which it operates*. An **element** (`Num`, `Add`) has `accept(Visitor v)`. The **visitor** interface has one method per element class. A **concrete visitor** is one operation. The **object structure** is the tree or list.',
        '`accept` is the same line in every element, and it looks strange: `v.visitAdd(this)`. The node does not work, it only says *what it is*. For exactly this information the whole apparatus exists. The next step shows why Java needs the detour.'],
      c: ['key', 'A node answers the visitor with its own type: `v.visitAdd(this)`.'], on: ['client', 'visitor', 'num', 'add'], f: [['client', 'add', 'good', 'accept(v)'], ['add', 'visitor', 'good', 'visitAdd(this)']], note: 'interface Visitor<R> { R visitNum(Num n); R visitAdd(Add a); R visitMul(Mul m); }', m: ['3', '1', 'all visitors'] },
    { tag: 'PROBLEM', n: 'Overloading', h: 'Why simple overloading does not work',
      p: ['The obvious idea: a class with `print(Num n)`, `print(Add a)`, `print(Expr e)` and the call `print(node)`. But Java selects an overloaded method **at compile time** by the *declared* type. If the variable is an `Expr`, `print(Expr)` is always called, whatever object is in it. Without an `Expr` variant it does not compile at all.',
        'Only one thing is chosen at run time: the implementation of a method on the object **before the dot**. This is called *single dispatch*. We need a decision on two things, the kind of the node and the kind of the operation, hence *double dispatch*. Languages such as Julia or Common Lisp have it built in. Java imitates it with two calls one after the other.'],
      c: ['warn', 'Overload: compile time, declared type. Override: run time, real type of the receiver.'], bad: ['client', 'visitor'], o: { mem: { c: ['Expr e = new Add(…)', 'print(e) → print(Expr)', 'not print(Add)!'], hl: [2] } }, note: 'void print(Expr e) { … }  void print(Add a) { … }   Expr e = new Add(…);  print(e);   // → Expr', m: ['3', '1', '–'] },
    { tag: 'CONCEPT', n: 'Double dispatch', h: 'Two calls, two decisions',
      p: ['`node.accept(visitor)`: the first dynamic call goes to the class of the **node**, and `Add.accept` is executed. Inside it `this` has the static type `Add`, no longer `Expr`. So the call `visitor.visitAdd(this)` is certain at compile time, and its implementation is found by the class of the **visitor**. After two calls the pair (Add, PrettyPrinter) is determined.',
        'That is also why `accept` cannot be inherited. If it stood once in the superclass, `this` would have the type `Expr` there, and the information would be lost again. Each element class must repeat the line. With methods named `visitNum` and `visitAdd` instead of overloaded `visit` methods, the compiler reports a copy-and-paste error, because `visitNum(this)` does not accept an `Add`.'],
      c: ['key', 'First dispatch: which node. Second dispatch: which operation.'], on: ['client', 'add', 'visitor'], f: [['client', 'add', 'good', '1. accept'], ['add', 'visitor', 'good', '2. visitAdd']], note: 'final class Add implements Expr { public <R> R accept(Visitor<R> v) { return v.visitAdd(this); } }', m: ['3', '1', 'all visitors'] },
    { tag: 'SOLUTION', n: 'Generic result', h: '`<R> R accept(Visitor<R> v)`',
      p: ['In the book `visit` returns nothing, and the visitor collects its result in fields. With generics it is nicer: `interface Visitor<R>`, and `<R> R accept(Visitor<R> v)` in the element. `Eval implements Visitor<Integer>` returns a number, `Print implements Visitor<String>` a text. The visitor has no state, can be shared and reused, and nobody forgets to reset it.',
        'Fields still make sense if the visitor gathers something along the way: all variable names in a `Set`, an indentation depth, a count. Then create **a new visitor for each walk**. If an operation has no result, use `Visitor<Void>` and `return null`; this is not pretty, but usual. Checked exceptions need a second type parameter, `<R, X extends Exception>`.'],
      c: ['tip', 'Result as return value: stateless visitor. Result in a field: one new visitor per walk.'], on: ['visitor', 'num', 'add'], v: 'Java 5', note: 'int result = tree.accept(new Eval());     String text = tree.accept(new Print());', m: ['3', '1', 'all visitors'] },
    { tag: 'CONCEPT', n: 'Traversal', h: 'Who walks through the tree?',
      p: ['Someone has to go to the children. Variant one: **the visitor** does it, `return a.left().accept(this) + a.right().accept(this)`. It determines the order and can omit a branch, which is necessary for evaluating, printing with brackets or short-circuiting `&&`. The disadvantage is that each visitor repeats the walk.',
        'Variant two: **the structure** does it. `accept` visits all children and then the node itself. The visitor is then very small, but cannot influence the order. A compromise is a base class `TreeWalker` that visits all children by default; concrete visitors override only the types that interest them. `SimpleFileVisitor` and the `TreeScanner` of the compiler API are made in this way.'],
      table: [['Who walks', 'Good for', 'Weakness'], ['the visitor', 'evaluate, print, stop early', 'walk is repeated'], ['the structure', 'count, collect', 'fixed order'], ['a base visitor', 'many visitors, few interests', 'inheritance']],
      c: ['key', 'If the result of the children matters, the visitor must control the walk.'], on: ['visitor', 'add'], o: { mem: { c: ['Mul → visit left', 'Add → 2 + 3 = 5', 'Mul → visit right', '4', '5 * 4 = 20'], hl: [4] } }, note: 'public Integer visitMul(Mul m) { return m.left().accept(this) * m.right().accept(this); }', m: ['3', '1', 'all visitors'] },
    { tag: 'SOLUTION', n: 'Sealed + switch', h: 'Java 21: the visitor without `accept`',
      p: ['`sealed interface Expr permits Num, Add, Mul` tells the compiler all types. An operation is then a method with a `switch`: `static int eval(Expr e) { return switch (e) { case Num(int v) -> v; case Add(var l, var r) -> eval(l) + eval(r); case Mul(var l, var r) -> eval(l) * eval(r); }; }`. No `accept`, no visitor interface, and all code of the operation stands on one screen.',
        'The most important property is retained: if a type `Neg` is added, **every** such `switch` stops compiling until the case is written, as long as nobody has added a `default`. Record patterns take the node apart at the same time, and guards (`case Mul(Num(var a), var r) when a == 0`) look several levels deep, which a visitor can do only awkwardly.'],
      c: ['key', 'Sealed types + pattern switch = Visitor by the language. Leave out `default`.'], on: ['client', 'num', 'add'], dim: ['visitor'], v: 'Java 21', note: 'case Mul(Num(int a), Expr r) when a == 1 -> simplify(r);   // 1 * x → x', m: ['3', '1 method', 'all switches'] },
    { tag: 'TRADE-OFF', n: 'Which one', h: 'When the classic Visitor is still right',
      p: ['Take the `switch` if the types are yours, are sealed, and the project runs on Java 21 or later. Take the visitor if the hierarchy **is not sealed** or belongs to a library that must also run on Java 8 or 17, or if users should supply operations as objects with many overridable default methods. A framework that walks a large structure and calls you at each point is almost always a visitor.',
        'There is also a middle way without any pattern: if an operation belongs to the core of the type, such as `area()` of a shape, let it be an ordinary **polymorphic method**. Visitor and switch are for operations that are foreign to the type: export, statistics, drawing. Do not remove every method from your classes just because `switch` has become so handy.'],
      table: [['Situation', 'Form'], ['Own closed types, Java 21+', 'sealed + `switch`'], ['Library, old Java versions', 'Visitor'], ['Users supply operations', 'Visitor with defaults'], ['Core behaviour of the type', 'normal method']],
      c: ['tip', 'Core behaviour: method. Foreign operation: `switch` or Visitor.'], on: ['visitor'], note: 'shape.area()   ·   switch (shape) { … }   ·   shape.accept(new SvgExport())', m: ['3', '1', 'n'] },
    { tag: 'THEORY', n: 'Expression problem', h: 'New type or new operation: you cannot have both for free',
      p: ['Imagine a table: rows are types, columns are operations. **Object orientation** stores it by row: a new type is one new class, a new operation is an edit in every class. **Visitor** and `switch` store it by column: a new operation is one new class, a new type is an edit in every visitor. This is the *expression problem*, named by Philip Wadler in 1998.',
        'So the choice of pattern is a forecast: what will grow? Syntax trees, HTML, JSON and tax forms have fixed types and ever new evaluations: columns. Plugins, payment methods and widgets get new types with the same operations: rows. If you guess wrongly, you will notice it because each small extension touches ten files.'],
      table: [['', 'New type', 'New operation'], ['Methods in classes', '1 new class', 'edit all classes'], ['Visitor / `switch`', 'edit all operations', '1 new class']],
      c: ['key', 'Ask what grows, types or operations. The answer selects the design.'], on: ['visitor', 'num', 'add'], note: 'rows = types, columns = operations, each cell = a piece of code', m: ['n', '1', 'n'] },
    { tag: 'CASE', n: 'Files', h: '`Files.walkFileTree`: a visitor with steering',
      p: ['`Files.walkFileTree(start, visitor)` walks through a directory tree. `FileVisitor<Path>` has four methods: `preVisitDirectory`, `visitFile`, `visitFileFailed` and `postVisitDirectory`. The return value steers the walk: `CONTINUE`, `SKIP_SUBTREE` (do not enter `node_modules`), `SKIP_SIBLINGS` or `TERMINATE`. `SimpleFileVisitor` has defaults for all four.',
        'The standard example is deleting a directory: files in `visitFile`, the directory itself in `postVisitDirectory`, when it is empty. `Files.walk` returns a stream and is shorter, but it cannot skip a branch and throws an `UncheckedIOException` in the middle of the stream if one directory is not readable. With the visitor, `visitFileFailed` decides that.'],
      c: ['tip', '`Files.walk` for simple searches, `walkFileTree` for skipping, deleting and handling errors.'], on: ['client', 'visitor'], v: 'Java 7', note: 'return dir.endsWith("node_modules") ? SKIP_SUBTREE : CONTINUE;', m: ['4 callbacks', '1', '–'] },
    { tag: 'CASE', n: 'Compilers', h: 'Bytecode, annotations and query trees',
      p: ['The library **ASM** reads a class file and calls `visitMethod`, `visitField`, `visitInsn`. Nothing is held in memory; the visitor sees the class as a flow of events, and a `ClassWriter` is itself a visitor, so that transformations can be connected one after another. Since Java 24 the JDK has its own **Class-File API**, and it deliberately uses sealed types with pattern matching instead of visitors.',
        'Annotation processors use `ElementVisitor` and `TypeVisitor`. Parser generators such as ANTLR generate a `BaseVisitor` for each grammar. Hibernate and Calcite transform query trees with visitors. The names with version numbers, `ElementKindVisitor14`, show the price: for every new kind of element a new base class was necessary, so as not to break old visitors.'],
      c: ['key', 'JEP 484 (Class-File API, Java 24) chose sealed types and patterns where ASM uses visitors.'], on: ['client', 'visitor', 'num', 'add'], v: 'Java 24', note: 'cv = new ClassWriter(0);  reader.accept(new AddTiming(cv), 0);   // ASM', m: ['many', '1', 'new base class'] },
    { tag: 'PROBLEM', n: 'Pitfalls', h: 'What hurts with visitors',
      p: ['**A new type breaks all visitors.** Inside a project that is a feature: the compiler shows you the places. For a published library it is a catastrophe, which is why visitor interfaces get `default` methods, often `visitOther(node)`, and lose the check again. **Open data**: the visitor needs access to the inside of the elements. With records this is natural, with encapsulated objects it is a leak.',
        '**Deep trees** overflow the stack, with a visitor just as with recursion. For degenerate trees with 100 000 levels use a loop with an `ArrayDeque`. **Shared nodes** (the graph is not a tree) are visited several times, and cycles forever; keep an identity set of visited nodes. And **the name**: `accept` and `visit` say nothing. Offer a speaking method, `Exprs.print(tree)`, that hides the pattern.'],
      c: ['warn', 'In a graph with shared nodes or cycles a visitor needs a set of visited nodes.'], bad: ['visitor'], on: ['num', 'add'], note: 'Set<Node> seen = Collections.newSetFromMap(new IdentityHashMap<>());', m: ['3', '1', 'all visitors'] },
    { tag: 'TRADE-OFF', n: 'Neighbours', h: 'Visitor, Iterator, Interpreter, Composite',
      p: ['**Composite** builds the tree, **Visitor** runs over it: the two often appear together. **Iterator** also goes through a structure, but delivers elements of one type and has no idea what is done with them; Visitor distinguishes the types. **Interpreter** puts `eval` in the nodes. As soon as a second and third operation join, one changes to Visitor or to a sealed type with `switch`.',
        '**Strategy** encapsulates an algorithm for *one* kind of input. A visitor is, so to speak, a strategy with one method per type. And a chain of `instanceof` with casts is the poor relation of all of them: it works, but nobody tells you which type is missing. If you find one in old code over a closed set of types, convert it to a `switch` over a sealed interface.'],
      c: ['tip', 'An `instanceof` chain over your own types is a Visitor that the compiler cannot check.'], on: ['visitor', 'add'], note: 'if (e instanceof Num n) … else if (e instanceof Add a) … else throw new AssertionError(e);', m: ['3', '1', 'found at run time'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'The question behind the question: dispatch',
      p: ['Visitor is considered the most difficult of the 23 patterns, and interviewers use it to check whether you understand **overloading against overriding**. Begin there: “Java chooses overloads by static type, so I need two virtual calls.” Then the generic `accept`, then the sealed alternative with the words “since Java 21 I would write this as an exhaustive switch”.',
        'Tasks: a shopping cart with `Book` and `Fruit` and a price visitor, an expression tree with evaluation and printing, the size of a directory tree. Follow-up: “add a type” (all visitors must be changed; explain the expression problem) and “add an operation” (one class). Who can say both sentences without hesitation has understood the pattern.'],
      c: ['tip', 'Say both: the classic double dispatch, and the exhaustive `switch` over sealed types.'], on: ['client', 'visitor', 'num', 'add'], note: 'e.accept(v)  →  v.visitAdd(this)   ≙   switch (e) { case Add(var l, var r) -> … }', m: ['3', '1', 'all visitors'] },
    { tag: 'RECAP', n: 'Rules', h: 'Visitor: the rules to remember',
      p: ['Use it for a stable set of types with a growing number of operations that are foreign to the types. In your own code on Java 21 or later, a sealed interface with an exhaustive `switch` is the shorter form of the same idea.',
        'Give results back as return values, create a new visitor if it must collect something, and let the visitor control the walk if the results of the children are needed.'],
      table: [['Question', 'Answer'], ['Intent', 'new operations without changing the element classes'], ['Mechanism', 'double dispatch: `accept` + `visitX(this)`'], ['Why not overload', 'chosen by the static type'], ['New operation', 'one class'], ['New type', 'every visitor'], ['Java 21', 'sealed + pattern `switch`, no `default`'], ['Examples', '`FileVisitor`, `ElementVisitor`, ASM, ANTLR']],
      c: ['key', 'Operations grow: Visitor or switch. Types grow: ordinary methods.'], on: ['client', 'visitor', 'num', 'add'], note: '<R> R accept(Visitor<R> v)', m: ['stable', '1', 'n'] },
  ],
  code: { title: 'JAVA', name: 'Expressions.java', note: 'Double dispatch with a generic result; two operations, and the node classes know neither of them.', src: `import java.util.*;

interface Expr { <R> R accept(Visitor<R> v); }

interface Visitor<R> {
    R visitNum(Num n);
    R visitAdd(Add a);
    R visitMul(Mul m);
}
record Num(int value) implements Expr {
    public <R> R accept(Visitor<R> v) { return v.visitNum(this); }
}
record Add(Expr left, Expr right) implements Expr {
    public <R> R accept(Visitor<R> v) { return v.visitAdd(this); }      // here "this" is an Add
}
record Mul(Expr left, Expr right) implements Expr {
    public <R> R accept(Visitor<R> v) { return v.visitMul(this); }
}

class Eval implements Visitor<Integer> {
    public Integer visitNum(Num n) { return n.value(); }
    public Integer visitAdd(Add a) { return a.left().accept(this) + a.right().accept(this); }
    public Integer visitMul(Mul m) { return m.left().accept(this) * m.right().accept(this); }
}
class Print implements Visitor<String> {
    public String visitNum(Num n) { return "" + n.value(); }
    public String visitAdd(Add a) { return "(" + a.left().accept(this) + " + " + a.right().accept(this) + ")"; }
    public String visitMul(Mul m) { return m.left().accept(this) + " * " + m.right().accept(this); }
}

public class Expressions {
    static String kind(Expr e) { return "Expr"; }
    static String kind(Add a)  { return "Add"; }

    public static void main(String[] args) {
        Expr tree = new Mul(new Add(new Num(2), new Num(3)), new Num(4));
        System.out.println(tree.accept(new Print()) + " = " + tree.accept(new Eval()));

        Expr sum = new Add(new Num(1), new Num(1));
        System.out.println("overload by static type: " + kind(sum) + ", " + kind((Add) sum));
        System.out.println("double dispatch:         " + sum.accept(new Print()));
    }
}
`, out: `(2 + 3) * 4 = 20
overload by static type: Expr, Add
double dispatch:         (1 + 1)` },
  codes: [{ title: 'JAVA', name: 'SealedExpressions.java', note: 'The same idea in Java 21: no accept, exhaustive switches, nested patterns for simplifying.', src: `sealed interface Expr permits Num, Var, Add, Mul {}
record Num(int value) implements Expr {}
record Var(String name) implements Expr {}
record Add(Expr left, Expr right) implements Expr {}
record Mul(Expr left, Expr right) implements Expr {}

public class SealedExpressions {
    static String print(Expr e) {
        return switch (e) {                                  // no default: a new type breaks the build
            case Num(int v) -> "" + v;
            case Var(String n) -> n;
            case Add(Expr l, Expr r) -> "(" + print(l) + " + " + print(r) + ")";
            case Mul(Expr l, Expr r) -> print(l) + " * " + print(r);
        };
    }
    static Expr simplify(Expr e) {
        return switch (e) {
            case Add(Expr l, Expr r) -> {
                Expr a = simplify(l), b = simplify(r);
                yield a instanceof Num(int x) && b instanceof Num(int y) ? new Num(x + y)
                    : a.equals(new Num(0)) ? b : b.equals(new Num(0)) ? a : new Add(a, b);
            }
            case Mul(Expr l, Expr r) -> {
                Expr a = simplify(l), b = simplify(r);
                yield a instanceof Num(int x) && b instanceof Num(int y) ? new Num(x * y)
                    : a.equals(new Num(0)) || b.equals(new Num(0)) ? new Num(0)
                    : a.equals(new Num(1)) ? b : b.equals(new Num(1)) ? a : new Mul(a, b);
            }
            case Num n -> n;
            case Var v -> v;
        };
    }
    public static void main(String[] args) {
        Expr x = new Var("x");
        Expr[] all = {
            new Mul(new Add(new Num(2), new Num(3)), new Num(4)),
            new Add(new Mul(new Num(1), x), new Num(0)),
            new Mul(new Add(x, new Num(1)), new Add(new Num(2), new Num(-2)))
        };
        for (Expr e : all) System.out.println(print(e) + "  ->  " + print(simplify(e)));
    }
}
`, out: `(2 + 3) * 4  ->  20
(1 * x + 0)  ->  x
(x + 1) * (2 + -2)  ->  0` },
  { title: 'JAVA', name: 'FileWalk.java', local: 'It reads and deletes a directory in the temp folder of a real file system.', noviz: true, note: 'FileVisitor: the return value steers the walk; directories are deleted on the way back.', src: `import java.io.IOException;
import java.nio.file.*;
import java.nio.file.attribute.BasicFileAttributes;
import java.util.*;

public class FileWalk {
    public static void main(String[] args) throws IOException {
        Path root = Files.createTempDirectory("walk");
        for (String f : List.of("src/Main.java", "src/util/Text.java", "node_modules/big/index.js", "README.md")) {
            Path p = root.resolve(f);
            Files.createDirectories(p.getParent());
            Files.writeString(p, "x".repeat(10));
        }
        TreeSet<String> found = new TreeSet<>();
        Files.walkFileTree(root, new SimpleFileVisitor<>() {
            @Override public FileVisitResult preVisitDirectory(Path dir, BasicFileAttributes a) {
                return dir.endsWith("node_modules") ? FileVisitResult.SKIP_SUBTREE : FileVisitResult.CONTINUE;
            }
            @Override public FileVisitResult visitFile(Path file, BasicFileAttributes a) {
                found.add(root.relativize(file).toString().replace('\\\\', '/') + " " + a.size());
                return FileVisitResult.CONTINUE;
            }
        });
        found.forEach(System.out::println);

        int[] deleted = {0, 0};
        Files.walkFileTree(root, new SimpleFileVisitor<>() {
            @Override public FileVisitResult visitFile(Path f, BasicFileAttributes a) throws IOException {
                Files.delete(f); deleted[0]++; return FileVisitResult.CONTINUE;
            }
            @Override public FileVisitResult postVisitDirectory(Path d, IOException e) throws IOException {
                Files.delete(d); deleted[1]++; return FileVisitResult.CONTINUE;      // empty by now
            }
        });
        System.out.println("deleted " + deleted[0] + " files, " + deleted[1] + " directories, exists: " + Files.exists(root));
    }
}
`, out: `README.md 10
src/Main.java 10
src/util/Text.java 10
deleted 4 files, 5 directories, exists: false` }],
  quiz: [['How does Java choose among overloaded methods?', ['By the run-time class of the argument', 'By the declared type at compile time', 'By the order in the file'], 1, 'Therefore Visitor needs a second virtual call.'], ['What must be changed for a new **operation** with Visitor?', ['Every element class', 'Every existing visitor', 'Nothing existing; one new visitor is added'], 2, 'A new type, however, changes every visitor.'], ['What is the Java 21 alternative for your own closed types?', ['A sealed interface and an exhaustive switch', 'Reflection', 'An instanceof chain with default'], 0, 'Without default the compiler reports a missing type.']],
  cheat: ['Intent: add operations to a stable set of types without touching them.', '`<R> R accept(Visitor<R> v) { return v.visitAdd(this); }` in every element.', 'Double dispatch: node class, then visitor class. Overloads use the static type.', 'New operation: one class. New type: all visitors (expression problem).', 'Java 21: sealed interface + `switch` with record patterns, no `default`.', 'Visitor controls the walk if results of children matter.', 'New visitor object per walk if it has fields.', 'Seen in: `FileVisitor`, `ElementVisitor`, ASM, ANTLR; the JDK Class-File API uses patterns.'],
}),
};
